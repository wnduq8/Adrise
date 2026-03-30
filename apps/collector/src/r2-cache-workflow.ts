import { WorkflowEntrypoint, type WorkflowStep, type WorkflowEvent } from 'cloudflare:workers'
import { kstNow } from '@egnis/core-datetime'
import { createMetaClientFromDeps } from '@egnis/core-meta-ads'
import { createD1Client, metaAdAccounts, adCreatives, adVideos } from '@egnis/infra-d1'
import { sendItSlackMessage } from '@egnis/infra-slack'
import { eq, and, isNull, isNotNull } from 'drizzle-orm'
import {
  cacheImages,
  cacheThumbnails,
  cachePosters,
  queryUncachedVideos,
  cacheVideoBatch,
  type FreshUrlFetcher,
  type CacheAccountOpts,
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

/** 각 step에서 처리할 에셋 수. step timeout(15분) 안에 완료 + Workflow step 수 최소화. */
const BATCH_SIZE = 500
const VIDEO_BATCH_SIZE = 50

/**
 * R2 미디어 캐싱 Workflow.
 * 계정별 독립 실행. 모든 I/O는 step.do() 안에서 실행.
 * 대량 에셋은 배치 분할하여 step timeout 방지.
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
      // Step 0: 계정 이름 조회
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

      // Step 2: 이미지 캐싱 (배치 분할)
      const imageCount = await step.do(
        'count-uncached-images',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const d1 = createD1Client(this.env.DB)
          const rows = await d1
            .select({ creativeId: adCreatives.creativeId })
            .from(adCreatives)
            .where(and(eq(adCreatives.accountId, accountId), isNotNull(adCreatives.imageUrl), isNull(adCreatives.r2ImageUrl)))
          return rows.length
        },
      )

      for (let offset = 0; offset < imageCount; offset += BATCH_SIZE) {
        const batchNum = Math.floor(offset / BATCH_SIZE) + 1
        const result = await step.do(
          `cache-images-${batchNum}`,
          { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '15 minutes' },
          async () => cacheImages(this.buildCacheOpts(accountId, BATCH_SIZE)),
        )
        totalCached += result.cached
        totalSkipped += result.skipped
      }

      // Step 3: 썸네일 캐싱 (배치 분할)
      const thumbCount = await step.do(
        'count-uncached-thumbs',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const d1 = createD1Client(this.env.DB)
          const rows = await d1
            .select({ creativeId: adCreatives.creativeId })
            .from(adCreatives)
            .where(and(eq(adCreatives.accountId, accountId), isNotNull(adCreatives.thumbnailUrl), isNull(adCreatives.r2ThumbnailUrl)))
          return rows.length
        },
      )

      for (let offset = 0; offset < thumbCount; offset += BATCH_SIZE) {
        const batchNum = Math.floor(offset / BATCH_SIZE) + 1
        const result = await step.do(
          `cache-thumbs-${batchNum}`,
          { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '15 minutes' },
          async () => cacheThumbnails(this.buildCacheOpts(accountId, BATCH_SIZE)),
        )
        totalCached += result.cached
        totalSkipped += result.skipped
      }

      // Step 4: 영상 포스터 캐싱 (배치 분할)
      const posterCount = await step.do(
        'count-uncached-posters',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const d1 = createD1Client(this.env.DB)
          const rows = await d1
            .select({ videoId: adVideos.videoId })
            .from(adVideos)
            .where(and(eq(adVideos.accountId, accountId), isNotNull(adVideos.pictureUrl), isNull(adVideos.r2PictureUrl)))
          return rows.length
        },
      )

      for (let offset = 0; offset < posterCount; offset += BATCH_SIZE) {
        const batchNum = Math.floor(offset / BATCH_SIZE) + 1
        const result = await step.do(
          `cache-posters-${batchNum}`,
          { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '15 minutes' },
          async () => cachePosters(this.buildCacheOpts(accountId, BATCH_SIZE)),
        )
        totalCached += result.cached
        totalSkipped += result.skipped
      }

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
        for (let i = 0; i < uncachedVideos.length; i += VIDEO_BATCH_SIZE) {
          chunks.push(uncachedVideos.slice(i, i + VIDEO_BATCH_SIZE))
        }

        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i]
          const chunkResult = await step.do(
            `cache-videos-${i + 1}`,
            { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '15 minutes' },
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

  /** step.do() 안에서 호출할 캐시 옵션 빌더. */
  private buildCacheOpts(accountId: string, batchSize?: number): CacheAccountOpts {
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

    return { bucket, d1, r2PublicBase, accountId, fetchFreshUrl, batchSize }
  }
}
