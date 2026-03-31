import { WorkflowEntrypoint, type WorkflowStep, type WorkflowEvent } from 'cloudflare:workers'
import { kstNow } from '@egnis/core-datetime'
import { createD1Client, competitorBrands, metaAdAccounts } from '@egnis/infra-d1'
import { sendItSlackMessage } from '@egnis/infra-slack'
import { eq, and } from 'drizzle-orm'
import {
  startApifyRun,
  getRunStatus,
  getRunResults,
  upsertCompetitorAds,
  markMissingAsInactive,
  type ApifyInput,
  type PendingRun,
} from '@egnis/core-competitors'

interface CompetitorWorkflowParams {}

interface Env {
  DB: D1Database
  APIFY_API_TOKEN: string
}

/**
 * 경쟁사 광고 수집 Workflow.
 * Daily 크론에서 1개 인스턴스로 실행.
 * Apify Actor를 비동기 실행 → polling → D1 적재.
 */
export class CompetitorAdWorkflow extends WorkflowEntrypoint<Env, CompetitorWorkflowParams> {
  async run(event: WorkflowEvent<CompetitorWorkflowParams>, step: WorkflowStep) {
    const d1 = createD1Client(this.env.DB)
    const token = this.env.APIFY_API_TOKEN

    // Step 1: 수집 대상 조회 + Apify run 시작
    const pendingRuns = await step.do(
      'start-all-apify-runs',
      { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
      async () => {
        // 활성 계정 조회
        const accounts = await d1
          .select({ accountId: metaAdAccounts.accountId })
          .from(metaAdAccounts)
          .where(eq(metaAdAccounts.isActive, true))

        const runs: PendingRun[] = []

        for (const account of accounts) {
          // 활성 브랜드 조회
          const brands = await d1
            .select()
            .from(competitorBrands)
            .where(
              and(
                eq(competitorBrands.accountId, account.accountId),
                eq(competitorBrands.isActive, true),
              ),
            )

          if (brands.length === 0) continue

          // 같은 수집 설정(국가+sortBy+mediaType+activeStatus+날짜) 브랜드끼리 그룹핑
          const groupKey = (b: typeof brands[number]) =>
            `${b.country}|${b.sortBy}|${b.mediaType}|${b.activeStatus}|${b.startDateMin ?? ''}|${b.startDateMax ?? ''}`

          const byGroup = new Map<string, typeof brands>()
          for (const b of brands) {
            const key = groupKey(b)
            const list = byGroup.get(key) ?? []
            list.push(b)
            byGroup.set(key, list)
          }

          // 그룹별 + 5개씩 청크 → Apify run 생성
          for (const groupBrands of byGroup.values()) {
            const sample = groupBrands[0]
            for (let i = 0; i < groupBrands.length; i += 5) {
              const chunk = groupBrands.slice(i, i + 5)
              const input: ApifyInput = {
                keywords: chunk.map((b) => b.keyword),
                pageIds: chunk.map((b) => b.pageId ?? ''),
                country: sample.country,
                adType: 'all',
                activeStatus: sample.activeStatus,
                mediaType: sample.mediaType,
                sortBy: sample.sortBy,
                maxResults: Math.max(...chunk.map((b) => b.maxResults)),
                ...(sample.startDateMin ? { startDateMin: sample.startDateMin } : {}),
                ...(sample.startDateMax ? { startDateMax: sample.startDateMax } : {}),
              }

              const runId = await startApifyRun(token, input)
              runs.push({ runId, accountId: account.accountId, brands: chunk, country: sample.country })
            }
          }
        }

        return runs
      },
    )

    if (pendingRuns.length === 0) return

    // Step 2: Apify 실행 대기 (CPU 소비 없이 sleep)
    await step.sleep('wait-apify-execution', '3 minutes')

    // Step 3: 각 run 결과 수거 + D1 적재
    const failures: { runId: string; keywords: string[]; error: string }[] = []
    let totalInserted = 0
    let totalUpdated = 0

    for (const pending of pendingRuns) {
      try {
        const result = await step.do(
          `collect-${pending.runId}`,
          { retries: { limit: 3, delay: '30 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
          async () => {
            // polling: 최대 7분 대기 (step timeout 10분 내)
            let status = 'RUNNING'
            for (let i = 0; i < 28; i++) {
              status = await getRunStatus(token, pending.runId)
              if (status === 'SUCCEEDED') break
              if (status === 'FAILED' || status === 'ABORTED') {
                throw new Error(`Apify run ${pending.runId} ${status}`)
              }
              await new Promise((r) => setTimeout(r, 15_000))
            }
            if (status !== 'SUCCEEDED') {
              throw new Error(`Apify run ${pending.runId} timeout after polling`)
            }

            // 결과 수거 → D1 적재
            const items = await getRunResults(token, pending.runId)
            const { inserted, updated } = await upsertCompetitorAds(d1, items, pending.brands, pending.accountId)
            const marked = await markMissingAsInactive(d1, pending.brands, items)

            return { count: items.length, inserted, updated, marked }
          },
        )
        totalInserted += result.inserted
        totalUpdated += result.updated
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        failures.push({
          runId: pending.runId,
          keywords: pending.brands.map((b) => b.keyword),
          error: msg,
        })
        console.error(`[competitor-workflow] collect-${pending.runId} failed: ${msg}`)
      }
    }

    // Step 4: 실패 시에만 Slack 알림
    if (failures.length > 0) {
      await step.do(
        'notify-failure',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const failDetail = failures
            .map((f) => `• \`${f.keywords.join(', ')}\` — ${f.error}`)
            .join('\n')
          const stack = failures.map((f) => f.error).join('\n').slice(0, 500)

          await sendItSlackMessage({
            text: `[Competitor] 경쟁사 광고 수집 *일부 실패*`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '성공', value: `${pendingRuns.length - failures.length}건`, short: true },
                { title: '실패', value: `${failures.length}건`, short: true },
                { title: '실패 상세', value: failDetail, short: false },
              ],
              footer: `egnis-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
          return 0
        },
      )
    }
  }
}
