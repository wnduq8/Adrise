import { eq, sql, and, inArray, isNotNull } from 'drizzle-orm'
import { adVideos, adCreatives, ads } from '@adrise/infra-d1'
import { type CollectorJob, type CollectorDeps } from '@adrise/core-collector'
import { createMetaClientFromDeps, executeJobForAllAccounts, batchFetchByIds } from '../utils'

const VIDEO_FIELDS = 'id,title,length,source,picture'
const BATCH_SIZE = 50

/** 단일 계정 영상 수집 — 활성 광고 참조 + DB에 없는 신규만. */
export async function syncVideosForAccount(deps: CollectorDeps, accountId: string): Promise<number> {
  const now = sql`datetime('now')`

  // 활성 광고가 참조하는 video_id
  const activeVideoRows = await deps.d1
    .selectDistinct({ videoId: adCreatives.videoId })
    .from(adCreatives)
    .innerJoin(ads, eq(ads.creativeId, adCreatives.creativeId))
    .where(and(
      eq(ads.accountId, accountId),
      inArray(ads.effectiveStatus, ['ACTIVE', 'PAUSED']),
      isNotNull(adCreatives.videoId),
    ))

  const activeVideoIds = new Set(activeVideoRows.map((r) => r.videoId).filter(Boolean))
  if (activeVideoIds.size === 0) return 0

  // DB에 이미 있는 video_id 제외
  const existingRows = await deps.d1
    .select({ videoId: adVideos.videoId })
    .from(adVideos)
    .where(eq(adVideos.accountId, accountId))
  const existingIds = new Set(existingRows.map((r) => r.videoId))

  const newVideoIds = [...activeVideoIds].filter((id) => !existingIds.has(id!)) as string[]
  if (newVideoIds.length === 0) {
    console.log(`[meta-video-sync] Account ${accountId}: no new videos`)
    return 0
  }

  console.log(`[meta-video-sync] Account ${accountId}: ${newVideoIds.length} new videos`)

  const client = createMetaClientFromDeps(deps.env)

  return batchFetchByIds(
    client,
    newVideoIds,
    VIDEO_FIELDS,
    BATCH_SIZE,
    async (v) => {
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
    },
    'meta-video-sync',
  )
}

/** Cron Job. */
export const videoSyncJob: CollectorJob = {
  name: 'meta-video-sync',
  crons: ['0 18 * * *'],
  execute: (deps) => executeJobForAllAccounts('meta-video-sync', syncVideosForAccount, deps),
}
