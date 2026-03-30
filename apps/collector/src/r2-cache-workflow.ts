import { WorkflowEntrypoint, type WorkflowStep, type WorkflowEvent } from 'cloudflare:workers'
import { kstNow } from '@egnis/core-datetime'
import { createMetaClientFromDeps } from '@egnis/core-meta-ads'
import { createD1Client, metaAdAccounts } from '@egnis/infra-d1'
import { sendItSlackMessage } from '@egnis/infra-slack'
import { eq } from 'drizzle-orm'
import {
  cacheImages,
  cacheThumbnails,
  cachePosters,
  queryUncachedVideos,
  cacheVideoBatch,
  type FreshUrlFetcher,
} from '@egnis/infra-r2'

interface R2CacheParams {
  accountId: string
  /** Skip the 30-min wait (for manual triggers). */
  immediate?: boolean
}

interface Env {
  DB: D1Database
  MEDIA_BUCKET: R2Bucket
  R2_PUBLIC_URL: string
  META_ACCESS_TOKEN: string
  META_API_VERSION: string
}

const VIDEO_CHUNK_SIZE = 25

/**
 * R2 미디어 캐싱 Workflow.
 * 계정별 독립 실행. Daily Workflow 완료 후 미캐싱 에셋을 R2에 업로드.
 * MetaAccountWorkflow와 완전히 독립 — 기존 수집 속도에 영향 없음.
 *
 * 주의: Cloudflare Workflow에서 step.do() 바깥의 I/O는 보장되지 않으므로,
 * 모든 D1/R2/fetch 호출은 step.do() 안에서 실행.
 */
export class R2CacheWorkflow extends WorkflowEntrypoint<Env, R2CacheParams> {
  async run(event: WorkflowEvent<R2CacheParams>, step: WorkflowStep) {
    const { accountId } = event.payload
    const immediate = event.payload.immediate === true

    const start = Date.now()
    let totalCached = 0
    let totalSkipped = 0
    let accountLabel = `\`${accountId}\``

    try {
      // Step 0: 계정 이름 조회 (step.do 안에서 D1 쿼리)
      accountLabel = await step.do(
        'resolve-account',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const d1 = createD1Client(this.env.DB)
          const row = await d1
            .select({ name: metaAdAccounts.name })
            .from(metaAdAccounts)
            .where(eq(metaAdAccounts.accountId, accountId))
            .limit(1)
          return row[0]?.name
            ? `${row[0].name}(\`${accountId}\`)`
            : `\`${accountId}\``
        },
      )

      // Step 1: Daily Workflow 완료 대기 (수동 트리거 시 skip)
      if (!immediate) {
        await step.sleep('wait-for-collection', '30 minutes')
      }

      // Step 2: 썸네일 캐싱
      const thumbResult = await step.do(
        'cache-thumbnails',
        { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '5 minutes' },
        async () => cacheThumbnails(this.buildCacheOpts(accountId)),
      )
      totalCached += thumbResult.cached
      totalSkipped += thumbResult.skipped

      // Step 3: 이미지 캐싱
      const imgResult = await step.do(
        'cache-images',
        { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '5 minutes' },
        async () => cacheImages(this.buildCacheOpts(accountId)),
      )
      totalCached += imgResult.cached
      totalSkipped += imgResult.skipped

      // Step 4: 영상 포스터 캐싱
      const posterResult = await step.do(
        'cache-posters',
        { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '5 minutes' },
        async () => cachePosters(this.buildCacheOpts(accountId)),
      )
      totalCached += posterResult.cached
      totalSkipped += posterResult.skipped

      // Step 5: 영상 파일 캐싱 (청크 분할)
      const uncachedVideos = await step.do(
        'query-uncached-videos',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const d1 = createD1Client(this.env.DB)
          return queryUncachedVideos({ d1, accountId })
        },
      )

      if (uncachedVideos.length > 0) {
        const chunks: { videoId: string; sourceUrl: string }[][] = []
        for (let i = 0; i < uncachedVideos.length; i += VIDEO_CHUNK_SIZE) {
          chunks.push(uncachedVideos.slice(i, i + VIDEO_CHUNK_SIZE))
        }

        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i]
          const chunkResult = await step.do(
            `cache-videos-${i + 1}`,
            { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
            async () => cacheVideoBatch(this.buildCacheOpts(accountId), chunk),
          )
          totalCached += chunkResult.cached
          totalSkipped += chunkResult.skipped
        }
      }

      // Step 6: Slack 완료 알림
      const finalCached = totalCached
      const finalSkipped = totalSkipped
      const finalLabel = accountLabel
      await step.do(
        'notify-complete',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          if (finalCached === 0 && finalSkipped === 0) return 0

          const elapsed = ((Date.now() - start) / 1000).toFixed(1)
          await sendItSlackMessage({
            text: `[Collector] *R2 Media Cache* 완료`,
            attachments: [{
              color: '#36a64f',
              fields: [
                { title: '계정', value: finalLabel, short: true },
                { title: 'Duration', value: `${elapsed}s`, short: true },
                { title: 'Cached', value: `${finalCached}`, short: true },
                { title: 'Skipped', value: `${finalSkipped}`, short: true },
              ],
              footer: `egnis-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
          return 0
        },
      )
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      const elapsed = ((Date.now() - start) / 1000).toFixed(1)
      const failLabel = accountLabel
      const failCached = totalCached

      await step.do(
        'notify-failure',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          await sendItSlackMessage({
            text: `[Collector] *R2 Media Cache* 실패`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '계정', value: failLabel, short: true },
                { title: 'Duration', value: `${elapsed}s`, short: true },
                { title: 'Cached so far', value: `${failCached}`, short: true },
                { title: 'Error', value: msg, short: false },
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

  /** step.do() 안에서 호출할 캐시 옵션 빌더. 매번 새 D1 클라이언트 + MetaClient 생성. */
  private buildCacheOpts(accountId: string) {
    const d1 = createD1Client(this.env.DB)
    const bucket = this.env.MEDIA_BUCKET
    const r2PublicBase = this.env.R2_PUBLIC_URL || 'https://marketing-cdn.egnis.net'

    const metaClient = createMetaClientFromDeps({
      META_ACCESS_TOKEN: this.env.META_ACCESS_TOKEN,
      META_API_VERSION: this.env.META_API_VERSION || 'v25.0',
    })

    const fetchFreshUrl: FreshUrlFetcher = async (assetId, assetType) => {
      try {
        const fields = assetType === 'video' ? 'source'
          : assetType === 'poster' ? 'picture'
          : assetType === 'image' ? 'image_url'
          : 'thumbnail_url'

        const data = await metaClient.fetchJson<Record<string, string>>(
          `/${assetId}`,
          { fields },
        )
        return data[fields] ?? null
      } catch {
        return null
      }
    }

    return { bucket, d1, r2PublicBase, accountId, fetchFreshUrl }
  }
}
