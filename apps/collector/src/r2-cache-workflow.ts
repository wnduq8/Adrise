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
 */
export class R2CacheWorkflow extends WorkflowEntrypoint<Env, R2CacheParams> {
  async run(event: WorkflowEvent<R2CacheParams>, step: WorkflowStep) {
    const { accountId } = event.payload
    const immediate = event.payload.immediate === true

    const d1 = createD1Client(this.env.DB)
    const bucket = this.env.MEDIA_BUCKET
    const r2PublicBase = this.env.R2_PUBLIC_URL || 'https://marketing-cdn.egnis.net'
    // MetaClient 사용 — X-App-Usage 헤더 기반 rate limit throttle 적용
    const metaClient = createMetaClientFromDeps({
      META_ACCESS_TOKEN: this.env.META_ACCESS_TOKEN,
      META_API_VERSION: this.env.META_API_VERSION || 'v25.0',
    })

    /**
     * Meta API로 fresh URL을 가져오는 콜백.
     * 저장된 CDN URL이 만료(403)됐을 때 호출됨.
     * MetaClient.fetchJson()을 사용하여 rate limit throttle 자동 적용.
     */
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

    const cacheOpts = { bucket, d1, r2PublicBase, accountId, fetchFreshUrl }

    // 계정 이름 조회 (Slack 알림용)
    const accountRow = await d1
      .select({ name: metaAdAccounts.name })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.accountId, accountId))
      .limit(1)
    const accountLabel = accountRow[0]?.name
      ? `${accountRow[0].name}(\`${accountId}\`)`
      : `\`${accountId}\``

    const start = Date.now()
    let totalCached = 0
    let totalSkipped = 0

    try {
      // Step 0: Daily Workflow 완료 대기 (수동 트리거 시 skip)
      if (!immediate) {
        await step.sleep('wait-for-collection', '30 minutes')
      }

      // Step 1: 썸네일 캐싱
      const thumbResult = await step.do(
        'cache-thumbnails',
        { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '5 minutes' },
        async () => cacheThumbnails(cacheOpts),
      )
      totalCached += thumbResult.cached
      totalSkipped += thumbResult.skipped
      console.log(`[r2-cache:${accountId}] thumbnails: ${thumbResult.cached} cached, ${thumbResult.skipped} skipped`)

      // Step 2: 이미지 캐싱
      const imgResult = await step.do(
        'cache-images',
        { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '5 minutes' },
        async () => cacheImages(cacheOpts),
      )
      totalCached += imgResult.cached
      totalSkipped += imgResult.skipped
      console.log(`[r2-cache:${accountId}] images: ${imgResult.cached} cached, ${imgResult.skipped} skipped`)

      // Step 3: 영상 포스터 캐싱
      const posterResult = await step.do(
        'cache-posters',
        { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '5 minutes' },
        async () => cachePosters(cacheOpts),
      )
      totalCached += posterResult.cached
      totalSkipped += posterResult.skipped
      console.log(`[r2-cache:${accountId}] posters: ${posterResult.cached} cached, ${posterResult.skipped} skipped`)

      // Step 4: 영상 파일 캐싱 (청크 분할)
      const uncachedVideos = await step.do(
        'query-uncached-videos',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => queryUncachedVideos({ d1, accountId }),
      )

      if (uncachedVideos.length > 0) {
        const chunks: { videoId: string; sourceUrl: string }[][] = []
        for (let i = 0; i < uncachedVideos.length; i += VIDEO_CHUNK_SIZE) {
          chunks.push(uncachedVideos.slice(i, i + VIDEO_CHUNK_SIZE))
        }

        for (let i = 0; i < chunks.length; i++) {
          const chunkResult = await step.do(
            `cache-videos-${i + 1}`,
            { retries: { limit: 2, delay: '10 seconds', backoff: 'exponential' }, timeout: '10 minutes' },
            async () => cacheVideoBatch(cacheOpts, chunks[i]),
          )
          totalCached += chunkResult.cached
          totalSkipped += chunkResult.skipped
          console.log(`[r2-cache:${accountId}] videos chunk ${i + 1}/${chunks.length}: ${chunkResult.cached} cached, ${chunkResult.skipped} skipped`)
        }
      }

      // Step 5: Slack 완료 알림
      await step.do(
        'notify-complete',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          if (totalCached === 0 && totalSkipped === 0) return 0 // 캐싱할 것 없으면 알림 skip

          const elapsed = ((Date.now() - start) / 1000).toFixed(1)
          await sendItSlackMessage({
            text: `[Collector] *R2 Media Cache* 완료`,
            attachments: [{
              color: '#36a64f',
              fields: [
                { title: '계정', value: accountLabel, short: true },
                { title: 'Duration', value: `${elapsed}s`, short: true },
                { title: 'Cached', value: `${totalCached}`, short: true },
                { title: 'Skipped', value: `${totalSkipped}`, short: true },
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

      await step.do(
        'notify-failure',
        { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          await sendItSlackMessage({
            text: `[Collector] *R2 Media Cache* 실패`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '계정', value: accountLabel, short: true },
                { title: 'Duration', value: `${elapsed}s`, short: true },
                { title: 'Cached so far', value: `${totalCached}`, short: true },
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
}
