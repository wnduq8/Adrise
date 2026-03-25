import { eq, sql, and, inArray, isNotNull } from 'drizzle-orm'
import { metaAdAccounts, adVideos, adCreatives, ads } from '@egnis/infra-d1'
import { withRetry, type CollectorJob } from '@egnis/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'

const VIDEO_FIELDS = 'id,title,length,source,picture'

/**
 * 광고 영상 메타데이터 수집.
 * 활성 광고가 참조하는 영상만 선별 수집.
 * 이미 DB에 있는 영상은 스킵.
 * @see docs/Meta_data_pipeline.md
 */
export const videoSyncJob: CollectorJob = {
  name: 'meta-video-sync',
  crons: ['0 18 * * *'],

  async execute(deps) {
    const client = new MetaClient({
      token: deps.env.META_ACCESS_TOKEN,
      apiVersion: deps.env.META_API_VERSION,
    })

    const activeAccounts = await deps.d1
      .select({ accountId: metaAdAccounts.accountId })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.isActive, true))

    let processed = 0
    const now = sql`datetime('now')`

    for (const { accountId } of activeAccounts) {
      try {
        // 활성 광고가 참조하는 video_id 목록
        const activeVideoRows = await deps.d1
          .selectDistinct({ videoId: adCreatives.videoId })
          .from(adCreatives)
          .innerJoin(ads, eq(ads.creativeId, adCreatives.creativeId))
          .where(and(
            eq(ads.accountId, accountId),
            inArray(ads.effectiveStatus, ['ACTIVE', 'PAUSED']),
            isNotNull(adCreatives.videoId),
          ))

        const activeVideoIds = new Set(activeVideoRows.map(r => r.videoId).filter(Boolean))
        if (activeVideoIds.size === 0) continue

        // 이미 DB에 있는 video_id 조회
        const existingVideoRows = await deps.d1
          .select({ videoId: adVideos.videoId })
          .from(adVideos)
          .where(eq(adVideos.accountId, accountId))
        const existingVideoIds = new Set(existingVideoRows.map(r => r.videoId))

        // 새로 수집해야 할 video_id (활성 참조 중이지만 DB에 없는 것)
        const newVideoIds = [...activeVideoIds].filter(id => !existingVideoIds.has(id!))

        if (newVideoIds.length === 0) {
          console.log(`[meta-video-sync] Account ${accountId}: no new videos to sync`)
          continue
        }

        console.log(`[meta-video-sync] Account ${accountId}: syncing ${newVideoIds.length} new videos`)

        // 새 video만 개별 조회 (배치)
        const BATCH_SIZE = 20
        for (let i = 0; i < newVideoIds.length; i += BATCH_SIZE) {
          const batch = newVideoIds.slice(i, i + BATCH_SIZE)
          try {
            const idsParam = batch.join(',')
            const batchResult = await withRetry(
              () => client.fetchJson<Record<string, Record<string, any>>>(
                '/',
                { ids: idsParam, fields: VIDEO_FIELDS },
              ),
              { isRetryable: isRetryableMetaError },
            )

            const videos = Object.values(batchResult)
            for (const v of videos) {
              if (!v.id) continue
              await deps.d1.insert(adVideos).values({
                videoId: v.id, accountId,
                title: v.title ?? null,
                length: v.length ? Number(v.length) : null,
                sourceUrl: v.source ?? null,
                pictureUrl: v.picture ?? null,
                syncedAt: now,
              }).onConflictDoUpdate({
                target: adVideos.videoId,
                set: {
                  title: v.title ?? null,
                  length: v.length ? Number(v.length) : null,
                  sourceUrl: v.source ?? null,
                  pictureUrl: v.picture ?? null,
                  syncedAt: now,
                },
              })
              processed++
            }
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error)
            console.warn(`[meta-video-sync] Video batch ${i}-${i + batch.length} failed: ${msg}`)
          }
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-video-sync] Account ${accountId} failed: ${msg}`)
      }
    }

    return { success: true, recordsProcessed: processed }
  },
}
