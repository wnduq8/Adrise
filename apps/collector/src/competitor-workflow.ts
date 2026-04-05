import { WorkflowEntrypoint, type WorkflowStep, type WorkflowEvent } from 'cloudflare:workers'
import { kstNow } from '@adrise/core-datetime'
import { createD1Client, competitorBrands, competitorAds, metaAdAccounts } from '@adrise/infra-d1'
import { sendItSlackMessage } from '@adrise/infra-slack'
import { eq, and, isNull, isNotNull } from 'drizzle-orm'
import {
  startApifyRun,
  getRunStatus,
  getRunResults,
  upsertCompetitorAds,
  markMissingAsInactive,
  type ApifyInput,
  type PendingRun,
} from '@adrise/core-competitors'
import { buildR2Key, buildR2PublicUrl, extFromContentType } from '@adrise/infra-r2'

interface CompetitorWorkflowParams {
  /** true: 첫 수집 (maxResults=200, 전체 기간). false/생략: Daily (maxResults=50, 최근 7일). */
  backfill?: boolean
  /** 특정 브랜드 1개만 수집 (수동 트리거). */
  brandId?: number
}

interface Env {
  DB: D1Database
  APIFY_API_TOKEN: string
  MEDIA_BUCKET: R2Bucket
  R2_PUBLIC_URL: string
  IT_SLACK_WEBHOOK_URL: string
}

const R2_CACHE_BATCH = 10

function groupByCountry<T extends { country: string }>(brands: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const b of brands) {
    const list = map.get(b.country) ?? []
    list.push(b)
    map.set(b.country, list)
  }
  return map
}

/**
 * 경쟁사 광고 수집 Workflow.
 * - 백필: maxResults=200, 전체 기간 (첫 수집 또는 수동 트리거)
 * - Daily: maxResults=50, 최근 7일만 (크론)
 * 수집 → D1 적재 → R2 영상/포스터 캐싱.
 */
export class CompetitorAdWorkflow extends WorkflowEntrypoint<Env, CompetitorWorkflowParams> {
  async run(event: WorkflowEvent<CompetitorWorkflowParams>, step: WorkflowStep) {
    const d1 = createD1Client(this.env.DB)
    const token = this.env.APIFY_API_TOKEN
    const forceBackfill = event.payload?.backfill === true
    const targetBrandId = event.payload?.brandId

    // Step 1: 수집 대상 조회 + 브랜드별 백필 여부 판단 + Apify run 시작
    const pendingRuns = await step.do(
      'start-all-apify-runs',
      { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
      async () => {
        const runs: PendingRun[] = []

        // 특정 브랜드 1개만 수집
        if (targetBrandId) {
          const brand = await d1
            .select()
            .from(competitorBrands)
            .where(eq(competitorBrands.id, targetBrandId))
            .limit(1)

          if (brand.length === 0) return runs

          const b = brand[0]
          const hasHistory = await d1
            .select({ id: competitorAds.id })
            .from(competitorAds)
            .where(eq(competitorAds.brandId, b.id))
            .limit(1)

          const isBackfill = forceBackfill || hasHistory.length === 0
          const startDateMin = isBackfill ? undefined : kstNow().subtract(7, 'day').format('YYYY-MM-DD')

          const input: ApifyInput = {
            keywords: [b.keyword],
            pageIds: [b.pageId ?? ''],
            country: b.country,
            adType: 'all',
            activeStatus: 'all',
            mediaType: 'video',
            sortBy: 'total_impressions',
            maxResults: isBackfill ? 200 : 50,
            ...(startDateMin ? { startDateMin } : {}),
          }

          const runId = await startApifyRun(token, input)
          runs.push({ runId, accountId: b.accountId, brands: [b], country: b.country })
          return runs
        }

        // 전체 브랜드 수집 (Daily/백필)
        const accounts = await d1
          .select({ accountId: metaAdAccounts.accountId })
          .from(metaAdAccounts)
          .where(eq(metaAdAccounts.isActive, true))

        for (const account of accounts) {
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

          // 브랜드별 수집 이력 체크 → 백필/Daily 분리
          const backfillBrands: typeof brands = []
          const dailyBrands: typeof brands = []

          for (const brand of brands) {
            if (forceBackfill) {
              backfillBrands.push(brand)
              continue
            }
            const history = await d1
              .select({ id: competitorAds.id })
              .from(competitorAds)
              .where(eq(competitorAds.brandId, brand.id))
              .limit(1)
            if (history.length === 0) {
              backfillBrands.push(brand)
            } else {
              dailyBrands.push(brand)
            }
          }

          // 백필 브랜드 run 생성 (전체 기간, 200개)
          const backfillByCountry = groupByCountry(backfillBrands)
          for (const [country, countryBrands] of backfillByCountry) {
            for (let i = 0; i < countryBrands.length; i += 5) {
              const chunk = countryBrands.slice(i, i + 5)
              const input: ApifyInput = {
                keywords: chunk.map((b) => b.keyword),
                pageIds: chunk.map((b) => b.pageId ?? ''),
                country,
                adType: 'all',
                activeStatus: 'all',
                mediaType: 'video',
                sortBy: 'total_impressions',
                maxResults: 200,
              }
              const runId = await startApifyRun(token, input)
              runs.push({ runId, accountId: account.accountId, brands: chunk, country })
            }
          }

          // Daily 브랜드 run 생성 (최근 7일, 50개)
          const dailyByCountry = groupByCountry(dailyBrands)
          const startDateMin = kstNow().subtract(7, 'day').format('YYYY-MM-DD')
          for (const [country, countryBrands] of dailyByCountry) {
            for (let i = 0; i < countryBrands.length; i += 5) {
              const chunk = countryBrands.slice(i, i + 5)
              const input: ApifyInput = {
                keywords: chunk.map((b) => b.keyword),
                pageIds: chunk.map((b) => b.pageId ?? ''),
                country,
                adType: 'all',
                activeStatus: 'all',
                mediaType: 'video',
                sortBy: 'total_impressions',
                maxResults: 50,
                startDateMin,
              }
              const runId = await startApifyRun(token, input)
              runs.push({ runId, accountId: account.accountId, brands: chunk, country })
            }
          }
        }

        return runs
      },
    )

    if (pendingRuns.length === 0) return

    // Step 2: Apify 실행 대기
    await step.sleep('wait-apify-execution', '3 minutes')

    // Step 3: 각 run 결과 수거 + D1 적재
    const failures: { runId: string; keywords: string[]; error: string }[] = []

    for (const pending of pendingRuns) {
      try {
        await step.do(
          `collect-${pending.runId}`,
          { retries: { limit: 3, delay: '30 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
          async () => {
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

            const items = await getRunResults(token, pending.runId)
            await upsertCompetitorAds(d1, items, pending.brands, pending.accountId)
            await markMissingAsInactive(d1, pending.brands, items)
            return items.length
          },
        )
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

    // Step 4: R2 영상/포스터 캐싱 (미캐싱 에셋만)
    await this.cacheCompetitorMedia(step, d1)

    // Step 5: 실패 시에만 Slack 알림
    if (failures.length > 0) {
      await step.do(
        'notify-failure',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const failDetail = failures
            .map((f) => `• \`${f.keywords.join(', ')}\` — ${f.error}`)
            .join('\n')

          await sendItSlackMessage(this.env.IT_SLACK_WEBHOOK_URL, {
            text: `[Competitor] 경쟁사 광고 수집 *일부 실패*`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '성공', value: `${pendingRuns.length - failures.length}건`, short: true },
                { title: '실패', value: `${failures.length}건`, short: true },
                { title: '실패 상세', value: failDetail, short: false },
              ],
              footer: `adrise-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
          return 0
        },
      )
    }
  }

  /** 경쟁사 광고의 영상/포스터를 R2에 캐싱. */
  private async cacheCompetitorMedia(step: WorkflowStep, d1: ReturnType<typeof createD1Client>) {
    const bucket = this.env.MEDIA_BUCKET
    const r2PublicBase = this.env.R2_PUBLIC_URL || 'https://adrise-cdn.aijylab.com'

    // 미캐싱 영상 조회
    const uncached = await step.do(
      'count-uncached-competitor-media',
      { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
      async () => {
        const rows = await d1
          .select({ id: competitorAds.id })
          .from(competitorAds)
          .where(
            and(
              isNotNull(competitorAds.videos),
              isNull(competitorAds.r2VideoUrl),
            ),
          )
        return rows.length
      },
    )

    if (uncached === 0) return

    // 배치로 R2 업로드
    for (let offset = 0; offset < uncached; offset += R2_CACHE_BATCH) {
      const batchNum = Math.floor(offset / R2_CACHE_BATCH) + 1
      await step.do(
        `cache-competitor-media-${batchNum}`,
        { retries: { limit: 3, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
        async () => {
          const rows = await d1
            .select({
              id: competitorAds.id,
              libraryId: competitorAds.libraryId,
              accountId: competitorAds.accountId,
              videos: competitorAds.videos,
            })
            .from(competitorAds)
            .where(
              and(
                isNotNull(competitorAds.videos),
                isNull(competitorAds.r2VideoUrl),
              ),
            )
            .limit(R2_CACHE_BATCH)

          let cached = 0
          for (const row of rows) {
            try {
              const videoList = JSON.parse(row.videos ?? '[]') as { url: string; posterUrl?: string }[]
              if (videoList.length === 0) continue

              const video = videoList[0]
              const r2Updates: Record<string, string> = {}

              // 영상 업로드
              if (video.url) {
                const videoRes = await fetch(video.url)
                if (videoRes.ok && videoRes.body) {
                  const ct = videoRes.headers.get('content-type')
                  const ext = extFromContentType(ct)
                  const key = `competitor/${row.accountId}/video/${row.libraryId}.${ext}`
                  await bucket.put(key, videoRes.body, {
                    httpMetadata: { contentType: ct ?? undefined },
                  })
                  r2Updates.r2VideoUrl = buildR2PublicUrl(r2PublicBase, key)
                }
              }

              // 포스터 업로드
              if (video.posterUrl) {
                const posterRes = await fetch(video.posterUrl)
                if (posterRes.ok && posterRes.body) {
                  const ct = posterRes.headers.get('content-type')
                  const ext = extFromContentType(ct)
                  const key = `competitor/${row.accountId}/poster/${row.libraryId}.${ext}`
                  await bucket.put(key, posterRes.body, {
                    httpMetadata: { contentType: ct ?? undefined },
                  })
                  r2Updates.r2PosterUrl = buildR2PublicUrl(r2PublicBase, key)
                }
              }

              if (Object.keys(r2Updates).length > 0) {
                await d1
                  .update(competitorAds)
                  .set(r2Updates)
                  .where(eq(competitorAds.id, row.id))
                cached++
              }
            } catch (e) {
              console.error(`[competitor-r2] Failed to cache ${row.libraryId}: ${e}`)
            }

            // R2 rate limit 방지
            await new Promise((r) => setTimeout(r, 200))
          }

          return cached
        },
      )
    }
  }
}
