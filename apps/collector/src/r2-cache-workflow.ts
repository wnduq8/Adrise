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
  /** 다중 계정 순차 처리 (Daily 크론). */
  accountIds?: string[]
  /** 단일 계정 처리 (수동 트리거). */
  accountId?: string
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

/**
 * 배치 사이즈. 만료 URL → Meta API fresh URL + R2 put ≈ 2초/개.
 * MetaClient throttle(30~60초 대기) 누적 고려.
 * 5개 × 2초 + throttle 1~2회 = 최악 ~3분으로 step 10분 timeout 내 안전.
 */
const BATCH_SIZE = 5
const VIDEO_BATCH_SIZE = 5

/**
 * R2 미디어 캐싱 Workflow.
 * Daily 크론: 전체 활성 계정을 1개 인스턴스에서 순차 처리 (rate limit 방지).
 * 수동 트리거: 단일 계정 처리.
 */
export class R2CacheWorkflow extends WorkflowEntrypoint<Env, R2CacheParams> {
  async run(event: WorkflowEvent<R2CacheParams>, step: WorkflowStep) {
    const { accountIds, accountId, immediate } = event.payload

    if (!immediate) {
      await step.sleep('wait-for-collection', '30 minutes')
    }

    // 순차 처리할 계정 목록
    const targets = accountId ? [accountId] : (accountIds ?? [])

    for (const id of targets) {
      await this.processAccount(step, id)
    }
  }

  private async processAccount(step: WorkflowStep, accountId: string) {
    // 클라이언트를 1회 생성하여 전체 배치에서 재사용 (객체 생성은 I/O가 아니므로 step 바깥 안전)
    const cacheOpts = this.buildCacheOpts(accountId, BATCH_SIZE)
    const d1 = createD1Client(this.env.DB)

    try {
      // 이미지 캐싱 (배치 분할)
      const imageCount = await step.do(
        `count-images-${accountId}`,
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const rows = await d1
            .select({ creativeId: adCreatives.creativeId })
            .from(adCreatives)
            .where(and(eq(adCreatives.accountId, accountId), isNotNull(adCreatives.imageUrl), isNull(adCreatives.r2ImageUrl)))
          return rows.length
        },
      )

      for (let offset = 0; offset < imageCount; offset += BATCH_SIZE) {
        const batchNum = Math.floor(offset / BATCH_SIZE) + 1
        await step.do(
          `images-${batchNum}-${accountId}`,
          { retries: { limit: 5, delay: '30 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
          async () => cacheImages(cacheOpts),
        )
      }

      // 썸네일 캐싱
      const thumbCount = await step.do(
        `count-thumbs-${accountId}`,
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const rows = await d1
            .select({ creativeId: adCreatives.creativeId })
            .from(adCreatives)
            .where(and(eq(adCreatives.accountId, accountId), isNotNull(adCreatives.thumbnailUrl), isNull(adCreatives.r2ThumbnailUrl)))
          return rows.length
        },
      )

      for (let offset = 0; offset < thumbCount; offset += BATCH_SIZE) {
        const batchNum = Math.floor(offset / BATCH_SIZE) + 1
        await step.do(
          `thumbs-${batchNum}-${accountId}`,
          { retries: { limit: 5, delay: '30 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
          async () => cacheThumbnails(cacheOpts),
        )
      }

      // 영상 포스터 캐싱
      const posterCount = await step.do(
        `count-posters-${accountId}`,
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const rows = await d1
            .select({ videoId: adVideos.videoId })
            .from(adVideos)
            .where(and(eq(adVideos.accountId, accountId), isNotNull(adVideos.pictureUrl), isNull(adVideos.r2PictureUrl)))
          return rows.length
        },
      )

      for (let offset = 0; offset < posterCount; offset += BATCH_SIZE) {
        const batchNum = Math.floor(offset / BATCH_SIZE) + 1
        await step.do(
          `posters-${batchNum}-${accountId}`,
          { retries: { limit: 5, delay: '30 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
          async () => cachePosters(cacheOpts),
        )
      }

      // 영상 파일 캐싱
      const uncachedVideos = await step.do(
        `query-videos-${accountId}`,
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => queryUncachedVideos({ d1, accountId }),
      )

      if (uncachedVideos.length > 0) {
        const chunks: { videoId: string; sourceUrl: string }[][] = []
        for (let i = 0; i < uncachedVideos.length; i += VIDEO_BATCH_SIZE) {
          chunks.push(uncachedVideos.slice(i, i + VIDEO_BATCH_SIZE))
        }

        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i]
          await step.do(
            `videos-${i + 1}-${accountId}`,
            { retries: { limit: 5, delay: '30 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
            async () => cacheVideoBatch(cacheOpts, chunk),
          )
        }
      }

    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      const stack = error instanceof Error ? error.stack?.slice(0, 500) ?? '' : ''
      console.error(`[r2-cache:${accountId}] Failed: ${msg}`)

      await step.do(
        `notify-failure-${accountId}`,
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          await sendItSlackMessage({
            text: `[Collector] *R2 Media Cache* 실패`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '계정', value: `\`${accountId}\``, short: true },
                { title: 'Error', value: msg, short: false },
                ...(stack ? [{ title: 'Stack Trace', value: `\`\`\`${stack}\`\`\``, short: false }] : []),
              ],
              footer: `egnis-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
          return 0
        },
      )
      // 다음 계정으로 진행 (throw하지 않음)
    }
  }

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
