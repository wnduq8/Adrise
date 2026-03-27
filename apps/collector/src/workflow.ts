import { WorkflowEntrypoint, type WorkflowStep, type WorkflowEvent } from 'cloudflare:workers'
import { getAccountTimezone, kstNow } from '@egnis/core-datetime'
import { createD1Client, metaAdAccounts } from '@egnis/infra-d1'
import { createKVClient } from '@egnis/infra-kv'
import { sendItSlackMessage } from '@egnis/infra-slack'
import { eq } from 'drizzle-orm'
import {
  syncAccount,
  syncAdObjectsForAccount,
  syncVideosForAccount,
  fetchDailyInsightsForAccount,
  fetchInsightsChunk,
  buildBackfillChunks,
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
    const isBackfill = event.payload.backfill === true
    const workflowType = isBackfill ? 'Backfill(D-30)' : 'Daily(D-5)'

    const deps = {
      d1: createD1Client(this.env.DB),
      kv: createKVClient(this.env.KV),
      env: {
        META_ACCESS_TOKEN: this.env.META_ACCESS_TOKEN,
        META_API_VERSION: this.env.META_API_VERSION,
        META_API_BASE_URL: this.env.META_API_BASE_URL,
      },
    }

    // 계정 타임존 조회 (5분 캐시)
    const tz = await getAccountTimezone(deps.d1, accountId)

    // 계정 이름 조회 (Slack 알림용)
    const accountRow = await deps.d1
      .select({ name: metaAdAccounts.name })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.accountId, accountId))
      .limit(1)
    const accountLabel = accountRow[0]?.name
      ? `${accountRow[0].name}(\`${accountId}\`)`
      : `\`${accountId}\``

    const stepResults: { step: string; records: number; error?: string }[] = []
    const start = Date.now()

    try {
      // Step 1: 계정 동기화 (토큰 확인 + 상세 정보 갱신)
      const syncResult = await step.do(
        'account-sync',
        { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const result = await syncAccount(deps, accountId)
          console.log(`[workflow:${accountId}] account-sync: ${result} records`)
          return result
        },
      )
      stepResults.push({ step: 'account-sync', records: syncResult })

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
      stepResults.push({ step: 'ad-objects-sync', records: adObjectsResult })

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
      stepResults.push({ step: 'video-sync', records: videoResult })

      // 영상 백필 쿨다운
      if (videoResult > 50) {
        console.log(`[workflow:${accountId}] Video backfill detected (${videoResult} records), cooling down 1 min`)
        await step.sleep('cooldown-after-videos', '1 minute')
      }

      // Step 4: 인사이트 수집
      if (isBackfill) {
        // Backfill: 7일 청크별로 별도 step 실행 (timeout 방지)
        const chunks = buildBackfillChunks(tz, 30)
        let totalInsights = 0

        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i]
          const chunkResult = await step.do(
            `insights-backfill-${i + 1}-${chunk.since}`,
            { retries: { limit: 3, delay: '30 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
            async () => {
              const result = await fetchInsightsChunk(deps, accountId, chunk.since, chunk.until)
              console.log(`[workflow:${accountId}] backfill chunk ${chunk.since}~${chunk.until}: ${result} records`)
              return result
            },
          )
          totalInsights += chunkResult
        }

        stepResults.push({ step: `backfill-insights(D-30, ${chunks.length} chunks)`, records: totalInsights })
      } else {
        // Daily: D-5~D-1 한 번에 (범위가 작아서 timeout 안 걸림)
        const insightsResult = await step.do(
          'insights-fetch',
          { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
          async () => {
            const result = await fetchDailyInsightsForAccount(deps, accountId, tz)
            console.log(`[workflow:${accountId}] daily-insights(D-5): ${result} records`)
            return result
          },
        )
        stepResults.push({ step: 'daily-insights(D-5)', records: insightsResult })
      }

      // Step 5: Breakdown 수집 (4개 조합)
      const breakdownsResult = await step.do(
        'breakdowns-fetch',
        { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
        async () => {
          const result = await fetchBreakdownsForAccount(deps, accountId, tz)
          console.log(`[workflow:${accountId}] breakdowns-fetch: ${result} records`)
          return result
        },
      )
      stepResults.push({ step: 'breakdowns-fetch', records: breakdownsResult })

      // Step 6: Workflow 완료 Slack 알림 (step.do 안에서 fetch 실행)
      await step.do(
        'notify-complete',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const elapsed = ((Date.now() - start) / 1000).toFixed(1)
          const totalRecords = stepResults.reduce((sum, s) => sum + s.records, 0)
          const stepSummary = stepResults.map((s) => `${s.step}: ${s.records}건`).join('\n')

          await sendItSlackMessage({
            text: `[Collector] *${workflowType} Workflow* 완료`,
            attachments: [{
              color: '#36a64f',
              fields: [
                { title: '계정', value: accountLabel, short: true },
                { title: 'Duration', value: `${elapsed}s`, short: true },
                { title: 'Total Records', value: `${totalRecords}`, short: true },
                { title: 'Step별 결과', value: stepSummary, short: false },
              ],
              footer: `egnis-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
          return 0
        },
      )
    } catch (error) {
      // Workflow 실패 Slack 알림 (step.do로 감싸서 fetch 보장)
      const msg = error instanceof Error ? error.message : String(error)
      const elapsed = ((Date.now() - start) / 1000).toFixed(1)
      const completedSteps = stepResults.map((s) => `${s.step}: ${s.records}건`).join('\n') || '없음'

      await step.do(
        'notify-failure',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          await sendItSlackMessage({
            text: `[Collector] *${workflowType} Workflow* 실패`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '계정', value: accountLabel, short: true },
                { title: 'Duration', value: `${elapsed}s`, short: true },
                { title: 'Error', value: msg, short: false },
                { title: '완료된 Step', value: completedSteps, short: false },
              ],
              footer: `egnis-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
          return 0
        },
      )
      throw error
    }
  }
}
