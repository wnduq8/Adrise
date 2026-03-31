import { eq, and, isNull, isNotNull, sql, inArray } from 'drizzle-orm'
import { type D1Client, adCreatives, adVideos, ads } from '@egnis/infra-d1'
import { cacheAssetToR2, type FreshUrlFetcher } from './cache-asset'

/** Small delay between R2 puts to avoid concurrent request rate limit (error 10058). */
const R2_PUT_DELAY_MS = 200
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export interface CacheAccountOpts {
  bucket: R2Bucket
  d1: D1Client
  r2PublicBase: string
  accountId: string
  /** Optional: fetch fresh URL from Meta API when stored URL is expired. */
  fetchFreshUrl?: FreshUrlFetcher
  /** Max assets to process per call. Defaults to all. */
  batchSize?: number
}

export interface CacheResult {
  images: number
  thumbnails: number
  posters: number
  videos: number
  skipped: number
  errors: string[]
}

/**
 * 광고에 연결된 creativeId 목록 조회.
 * ads 테이블에 creativeId가 있는 크리에이티브만 캐싱 대상.
 */
async function getActiveCreativeIds(d1: D1Client, accountId: string): Promise<Set<string>> {
  const rows = await d1
    .select({ creativeId: ads.creativeId })
    .from(ads)
    .where(eq(ads.accountId, accountId))
  return new Set(rows.map((r) => r.creativeId).filter(Boolean) as string[])
}

/**
 * 광고에 연결된 videoId 목록 조회.
 * ads → ad_creatives.videoId 체인으로 실제 사용 중인 영상만.
 */
async function getActiveVideoIds(d1: D1Client, accountId: string): Promise<Set<string>> {
  const creativeIds = await getActiveCreativeIds(d1, accountId)
  if (creativeIds.size === 0) return new Set()

  const rows = await d1
    .select({ videoId: adCreatives.videoId })
    .from(adCreatives)
    .where(
      and(
        eq(adCreatives.accountId, accountId),
        isNotNull(adCreatives.videoId),
        sql`${adCreatives.creativeId} IN (${sql.join([...creativeIds].map((id) => sql`${id}`), sql`, `)})`,
      ),
    )
  return new Set(rows.map((r) => r.videoId).filter(Boolean) as string[])
}

/**
 * Count uncached assets linked to actual ads.
 * Used by Workflow to determine batch step count.
 */
export async function countUncachedAssets(d1: D1Client, accountId: string): Promise<{
  images: number; thumbnails: number; posters: number; videos: number
}> {
  const activeCreativeIds = await getActiveCreativeIds(d1, accountId)
  const activeVideoIds = await getActiveVideoIds(d1, accountId)

  const imageRows = await d1
    .select({ creativeId: adCreatives.creativeId })
    .from(adCreatives)
    .where(and(eq(adCreatives.accountId, accountId), isNotNull(adCreatives.imageUrl), isNull(adCreatives.r2ImageUrl)))
  const images = imageRows.filter((r) => activeCreativeIds.has(r.creativeId)).length

  const thumbRows = await d1
    .select({ creativeId: adCreatives.creativeId })
    .from(adCreatives)
    .where(and(eq(adCreatives.accountId, accountId), isNotNull(adCreatives.thumbnailUrl), isNull(adCreatives.r2ThumbnailUrl)))
  const thumbnails = thumbRows.filter((r) => activeCreativeIds.has(r.creativeId)).length

  const posterRows = await d1
    .select({ videoId: adVideos.videoId })
    .from(adVideos)
    .where(and(eq(adVideos.accountId, accountId), isNotNull(adVideos.pictureUrl), isNull(adVideos.r2PictureUrl)))
  const posters = posterRows.filter((r) => activeVideoIds.has(r.videoId)).length

  const videoRows = await d1
    .select({ videoId: adVideos.videoId })
    .from(adVideos)
    .where(and(eq(adVideos.accountId, accountId), isNotNull(adVideos.sourceUrl), isNull(adVideos.r2SourceUrl)))
  const videos = videoRows.filter((r) => activeVideoIds.has(r.videoId)).length

  return { images, thumbnails, posters, videos }
}

/**
 * Cache uncached image assets for an account.
 * Only caches creatives that are linked to actual ads.
 */
export async function cacheImages(opts: CacheAccountOpts): Promise<{ cached: number; skipped: number }> {
  const { bucket, d1, r2PublicBase, accountId, fetchFreshUrl, batchSize } = opts

  const activeCreativeIds = await getActiveCreativeIds(d1, accountId)

  const allRows = await d1
    .select({ creativeId: adCreatives.creativeId, imageUrl: adCreatives.imageUrl })
    .from(adCreatives)
    .where(
      and(
        eq(adCreatives.accountId, accountId),
        isNotNull(adCreatives.imageUrl),
        isNull(adCreatives.r2ImageUrl),
      ),
    )

  // 광고에 연결된 크리에이티브만 필터
  const rows = allRows.filter((r) => activeCreativeIds.has(r.creativeId))
  const limited = batchSize ? rows.slice(0, batchSize) : rows

  let cached = 0
  let skipped = 0

  for (const row of limited) {
    const result = await cacheAssetToR2({
      bucket, r2PublicBase, accountId,
      assetType: 'image',
      assetId: row.creativeId,
      originalUrl: row.imageUrl!,
      fetchFreshUrl,
    })

    if (result.skipped) {
      skipped++
      continue
    }

    await d1
      .update(adCreatives)
      .set({ r2ImageUrl: result.r2Url })
      .where(eq(adCreatives.creativeId, row.creativeId))
    cached++
    await delay(R2_PUT_DELAY_MS)
  }

  return { cached, skipped }
}

/**
 * Cache uncached thumbnail assets for an account.
 * Only caches creatives that are linked to actual ads.
 */
export async function cacheThumbnails(opts: CacheAccountOpts): Promise<{ cached: number; skipped: number }> {
  const { bucket, d1, r2PublicBase, accountId, fetchFreshUrl, batchSize } = opts

  const activeCreativeIds = await getActiveCreativeIds(d1, accountId)

  const allRows = await d1
    .select({ creativeId: adCreatives.creativeId, thumbnailUrl: adCreatives.thumbnailUrl })
    .from(adCreatives)
    .where(
      and(
        eq(adCreatives.accountId, accountId),
        isNotNull(adCreatives.thumbnailUrl),
        isNull(adCreatives.r2ThumbnailUrl),
      ),
    )

  const rows = allRows.filter((r) => activeCreativeIds.has(r.creativeId))
  const limited = batchSize ? rows.slice(0, batchSize) : rows

  let cached = 0
  let skipped = 0

  for (const row of limited) {
    const result = await cacheAssetToR2({
      bucket, r2PublicBase, accountId,
      assetType: 'thumbnail',
      assetId: row.creativeId,
      originalUrl: row.thumbnailUrl!,
      fetchFreshUrl,
    })

    if (result.skipped) {
      skipped++
      continue
    }

    await d1
      .update(adCreatives)
      .set({ r2ThumbnailUrl: result.r2Url })
      .where(eq(adCreatives.creativeId, row.creativeId))
    cached++
    await delay(R2_PUT_DELAY_MS)
  }

  return { cached, skipped }
}

/**
 * Cache uncached poster images for an account.
 * Only caches videos that are linked to actual ads.
 */
export async function cachePosters(opts: CacheAccountOpts): Promise<{ cached: number; skipped: number }> {
  const { bucket, d1, r2PublicBase, accountId, fetchFreshUrl, batchSize } = opts

  const activeVideoIds = await getActiveVideoIds(d1, accountId)

  const allRows = await d1
    .select({ videoId: adVideos.videoId, pictureUrl: adVideos.pictureUrl })
    .from(adVideos)
    .where(
      and(
        eq(adVideos.accountId, accountId),
        isNotNull(adVideos.pictureUrl),
        isNull(adVideos.r2PictureUrl),
      ),
    )

  const rows = allRows.filter((r) => activeVideoIds.has(r.videoId))
  const limited = batchSize ? rows.slice(0, batchSize) : rows

  let cached = 0
  let skipped = 0

  for (const row of limited) {
    const result = await cacheAssetToR2({
      bucket, r2PublicBase, accountId,
      assetType: 'poster',
      assetId: row.videoId,
      originalUrl: row.pictureUrl!,
      fetchFreshUrl,
    })

    if (result.skipped) {
      skipped++
      continue
    }

    await d1
      .update(adVideos)
      .set({ r2PictureUrl: result.r2Url })
      .where(eq(adVideos.videoId, row.videoId))
    cached++
    await delay(R2_PUT_DELAY_MS)
  }

  return { cached, skipped }
}

/**
 * Query uncached video IDs and source URLs for an account.
 * Only includes videos that are linked to actual ads.
 */
export async function queryUncachedVideos(opts: Pick<CacheAccountOpts, 'd1' | 'accountId'>): Promise<{ videoId: string; sourceUrl: string }[]> {
  const { d1, accountId } = opts

  const activeVideoIds = await getActiveVideoIds(d1, accountId)

  const allRows = await d1
    .select({ videoId: adVideos.videoId, sourceUrl: adVideos.sourceUrl })
    .from(adVideos)
    .where(
      and(
        eq(adVideos.accountId, accountId),
        isNotNull(adVideos.sourceUrl),
        isNull(adVideos.r2SourceUrl),
      ),
    )

  return allRows
    .filter((r): r is { videoId: string; sourceUrl: string } => !!r.sourceUrl && activeVideoIds.has(r.videoId))
}

/**
 * Cache a batch of video files to R2.
 * Each video is streamed directly (no memory buffering).
 */
export async function cacheVideoBatch(
  opts: CacheAccountOpts,
  videos: { videoId: string; sourceUrl: string }[],
): Promise<{ cached: number; skipped: number }> {
  const { bucket, d1, r2PublicBase, accountId, fetchFreshUrl } = opts

  let cached = 0
  let skipped = 0

  for (const v of videos) {
    const result = await cacheAssetToR2({
      bucket, r2PublicBase, accountId,
      assetType: 'video',
      assetId: v.videoId,
      originalUrl: v.sourceUrl,
      fetchFreshUrl,
    })

    if (result.skipped) {
      skipped++
      continue
    }

    await d1
      .update(adVideos)
      .set({ r2SourceUrl: result.r2Url })
      .where(eq(adVideos.videoId, v.videoId))
    cached++
    await delay(R2_PUT_DELAY_MS)
  }

  return { cached, skipped }
}
