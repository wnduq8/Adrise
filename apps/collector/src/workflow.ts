import { WorkflowEntrypoint, type WorkflowStep, type WorkflowEvent } from 'cloudflare:workers'
import { createD1Client } from '@egnis/infra-d1'
import { createKVClient } from '@egnis/infra-kv'
import {
  syncAccount,
  syncAdObjectsForAccount,
  syncVideosForAccount,
  fetchBackfillInsightsForAccount,
  fetchDailyInsightsForAccount,
  fetchBreakdownsForAccount,
} from '@egnis/core-meta-ads'

interface AccountWorkflowParams {
  accountId: string
  backfill?: boolean
}

interface Env {
  DB: D1Database
  KV: KVNamespace
  META_ACCESS_TOKEN: string
  META_API_VERSION: string
  META_API_BASE_URL: string
}

/**
 * 계정별 독립 수집 Workflow.
 * 각 Step은 독립적으로 재시도되며, 실패 시 해당 Step부터 재개.
 * @see docs/Meta_data_pipeline.md
 */
export class MetaAccountWorkflow extends WorkflowEntrypoint<Env, AccountWorkflowParams> {
  async run(event: WorkflowEvent<AccountWorkflowParams>, step: WorkflowStep) {
    const { accountId } = event.payload

    const deps = {
      d1: createD1Client(this.env.DB),
      kv: createKVClient(this.env.KV),
      env: {
        META_ACCESS_TOKEN: this.env.META_ACCESS_TOKEN,
        META_API_VERSION: this.env.META_API_VERSION,
        META_API_BASE_URL: this.env.META_API_BASE_URL,
      },
    }

    // Step 1: 계정 동기화 (토큰 확인 + 상세 정보 갱신)
    await step.do(
      'account-sync',
      { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
      async () => {
        const result = await syncAccount(deps, accountId)
        console.log(`[workflow:${accountId}] account-sync: ${result} records`)
        return result
      },
    )

    // Step 2: 광고 객체 수집 (캠페인/광고세트/광고/소재)
    const adObjectsResult = await step.do(
      'ad-objects-sync',
      { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
      async () => {
        const result = await syncAdObjectsForAccount(deps, accountId)
        console.log(`[workflow:${accountId}] ad-objects-sync: ${result} records`)
        return result
      },
    )

    // 백필 판정: ad-objects-sync가 대량 처리(100건 이상)했으면 rate limit 쿨다운
    if (adObjectsResult > 100) {
      console.log(`[workflow:${accountId}] Backfill detected (${adObjectsResult} records), cooling down 2 min`)
      await step.sleep('cooldown-after-objects', '2 minutes')
    }

    // Step 3: 영상 수집 (활성 광고 참조 영상만)
    const videoResult = await step.do(
      'video-sync',
      { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
      async () => {
        const result = await syncVideosForAccount(deps, accountId)
        console.log(`[workflow:${accountId}] video-sync: ${result} records`)
        return result
      },
    )

    // 영상 백필 쿨다운
    if (videoResult > 50) {
      console.log(`[workflow:${accountId}] Video backfill detected (${videoResult} records), cooling down 1 min`)
      await step.sleep('cooldown-after-videos', '1 minute')
    }

    // Step 4: 인사이트 수집
    // backfill=true (계정 추가 시): D-30~D-1 / 기본 (daily 크론): D-5~D-1
    const insightsFn = event.payload.backfill
      ? fetchBackfillInsightsForAccount
      : fetchDailyInsightsForAccount
    const insightsLabel = event.payload.backfill ? 'backfill-insights(D-30)' : 'daily-insights(D-5)'

    await step.do(
      'insights-fetch',
      { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
      async () => {
        const result = await insightsFn(deps, accountId)
        console.log(`[workflow:${accountId}] ${insightsLabel}: ${result} records`)
        return result
      },
    )

    // Step 5: Breakdown 수집 (4개 조합)
    await step.do(
      'breakdowns-fetch',
      { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
      async () => {
        const result = await fetchBreakdownsForAccount(deps, accountId)
        console.log(`[workflow:${accountId}] breakdowns-fetch: ${result} records`)
        return result
      },
    )
  }
}
