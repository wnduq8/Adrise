import { WorkflowEntrypoint, type WorkflowStep, type WorkflowEvent } from 'cloudflare:workers'
import { getAccountTimezone, kstNow } from '@adrise/core-datetime'
import { createD1Client, metaAdAccounts } from '@adrise/infra-d1'
import { createKVClient } from '@adrise/infra-kv'
import { sendItSlackMessage } from '@adrise/infra-slack'
import { eq } from 'drizzle-orm'
import {
  syncAccount,
  syncAdObjectsForAccount,
  syncVideosForAccount,
  fetchDailyInsightsForAccount,
  fetchInsightsChunk,
  buildBackfillChunks,
  fetchBreakdownsForAccount,
  getAccountToken,
} from '@adrise/core-meta-ads'

interface AccountWorkflowParams {
  /** 다중 계정 순차 처리 (Daily 크론). */
  accountIds?: string[]
  /** 단일 계정 처리 (Backfill). */
  accountId?: string
  backfill?: boolean
}

interface Env {
  DB: D1Database
  KV: KVNamespace
  META_API_VERSION: string
  META_API_BASE_URL: string
  ENCRYPTION_SECRET: string
  IT_SLACK_WEBHOOK_URL: string
}

/**
 * Meta 데이터 수집 Workflow.
 * Daily 크론: 전체 활성 계정을 1개 인스턴스에서 순차 처리 (rate limit 방지).
 * Backfill: 단일 계정 처리.
 * @see docs/Meta_data_pipeline.md
 */
export class MetaAccountWorkflow extends WorkflowEntrypoint<Env, AccountWorkflowParams> {
  async run(event: WorkflowEvent<AccountWorkflowParams>, step: WorkflowStep) {
    const { accountIds, accountId, backfill } = event.payload ?? {}

    // 단일 계정 (Backfill / 수동) — 실패 시 throw
    if (accountId) {
      await this.processAccount(step, accountId, backfill === true, true)
      return
    }

    // 다중 계정 (Daily) → 순차 처리, 실패해도 다음 계정 진행
    for (const id of accountIds ?? []) {
      await this.processAccount(step, id, false, false)
      await step.sleep(`cooldown-${id}`, '1 second')
    }
  }

  private async processAccount(step: WorkflowStep, accountId: string, isBackfill: boolean, throwOnError: boolean) {
    const workflowType = isBackfill ? 'Backfill(D-30)' : 'Daily(D-5)'

    const d1 = createD1Client(this.env.DB)
    const token = await getAccountToken(d1, accountId, this.env.ENCRYPTION_SECRET)
    if (!token) {
      const msg = `No access token found for account ${accountId}`
      console.error(`[workflow:${accountId}] ${msg}, skipping`)
      if (throwOnError) throw new Error(msg)
      return
    }

    const deps = {
      d1,
      kv: createKVClient(this.env.KV),
      env: {
        META_ACCESS_TOKEN: token,
        META_API_VERSION: this.env.META_API_VERSION,
        META_API_BASE_URL: this.env.META_API_BASE_URL,
      },
    }

    const tz = await getAccountTimezone(deps.d1, accountId)

    const accountRow = await deps.d1
      .select({ name: metaAdAccounts.name })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.accountId, accountId))
      .limit(1)
    const accountLabel = accountRow[0]?.name
      ? `${accountRow[0].name}(\`${accountId}\`)`
      : `\`${accountId}\``

    const stepResults: { step: string; records: number }[] = []
    const start = Date.now()

    try {
      // Step 1: 계정 동기화
      const syncResult = await step.do(
        `account-sync-${accountId}`,
        { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const result = await syncAccount(deps, accountId)
          console.log(`[workflow:${accountId}] account-sync: ${result} records`)
          return result
        },
      )
      stepResults.push({ step: 'account-sync', records: syncResult })

      // Step 2: 광고 객체 수집
      const adObjectsResult = await step.do(
        `ad-objects-sync-${accountId}`,
        { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
        async () => {
          const result = await syncAdObjectsForAccount(deps, accountId)
          console.log(`[workflow:${accountId}] ad-objects-sync: ${result} records`)
          return result
        },
      )
      stepResults.push({ step: 'ad-objects-sync', records: adObjectsResult })

      if (adObjectsResult > 100) {
        await step.sleep(`cooldown-after-objects-${accountId}`, '2 minutes')
      }

      // Step 3: 영상 수집
      const videoResult = await step.do(
        `video-sync-${accountId}`,
        { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const result = await syncVideosForAccount(deps, accountId)
          console.log(`[workflow:${accountId}] video-sync: ${result} records`)
          return result
        },
      )
      stepResults.push({ step: 'video-sync', records: videoResult })

      if (videoResult > 50) {
        await step.sleep(`cooldown-after-videos-${accountId}`, '1 minute')
      }

      // Step 4: 인사이트 수집
      if (isBackfill) {
        const chunks = buildBackfillChunks(tz, 30)
        let totalInsights = 0

        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i]
          const chunkResult = await step.do(
            `insights-backfill-${i + 1}-${chunk.since}-${accountId}`,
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
        const insightsResult = await step.do(
          `insights-fetch-${accountId}`,
          { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
          async () => {
            const result = await fetchDailyInsightsForAccount(deps, accountId, tz)
            console.log(`[workflow:${accountId}] daily-insights(D-5): ${result} records`)
            return result
          },
        )
        stepResults.push({ step: 'daily-insights(D-5)', records: insightsResult })
      }

      // Step 5: Breakdown 수집
      const breakdownsResult = await step.do(
        `breakdowns-fetch-${accountId}`,
        { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
        async () => {
          const result = await fetchBreakdownsForAccount(deps, accountId, tz)
          console.log(`[workflow:${accountId}] breakdowns-fetch: ${result} records`)
          return result
        },
      )
      stepResults.push({ step: 'breakdowns-fetch', records: breakdownsResult })

    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      const stack = error instanceof Error ? error.stack?.slice(0, 500) ?? '' : ''
      const elapsed = ((Date.now() - start) / 1000).toFixed(1)
      const completedSteps = stepResults.map((s) => `${s.step}: ${s.records}건`).join('\n') || '없음'

      await step.do(
        `notify-failure-${accountId}`,
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          await sendItSlackMessage(this.env.IT_SLACK_WEBHOOK_URL, {
            text: `[Collector] *${workflowType} Workflow* 실패`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '계정', value: accountLabel, short: true },
                { title: 'Duration', value: `${elapsed}s`, short: true },
                { title: 'Error', value: msg, short: false },
                ...(stack ? [{ title: 'Stack Trace', value: `\`\`\`${stack}\`\`\``, short: false }] : []),
                { title: '완료된 Step', value: completedSteps, short: false },
              ],
              footer: `adrise-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
          return 0
        },
      )
      if (throwOnError) throw error
      // 다중 계정 모드에서는 다음 계정으로 진행
      console.error(`[workflow:${accountId}] Failed, continuing to next account: ${msg}`)
    }
  }
}
