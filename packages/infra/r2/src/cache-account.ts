import { eq, and, isNull, isNotNull } from 'drizzle-orm'
import { type D1Client, adCreatives, adVideos } from '@egnis/infra-d1'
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
 * Cache uncached image assets (ad_creatives.imageUrl) for an account.
 */
export async function cacheImages(opts: CacheAccountOpts): Promise<{ cached: number; skipped: number }> {
  const { bucket, d1, r2PublicBase, accountId, fetchFreshUrl, batchSize } = opts

  let query = d1
    .select({ creativeId: adCreatives.creativeId, imageUrl: adCreatives.imageUrl })
    .from(adCreatives)
    .where(
      and(
        eq(adCreatives.accountId, accountId),
        isNotNull(adCreatives.imageUrl),
        isNull(adCreatives.r2ImageUrl),
      ),
    )

  const rows = batchSize ? await query.limit(batchSize) : await query

  let cached = 0
  let skipped = 0

  for (const row of rows) {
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
 * Cache uncached thumbnail assets (ad_creatives.thumbnailUrl) for an account.
 */
export async function cacheThumbnails(opts: CacheAccountOpts): Promise<{ cached: number; skipped: number }> {
  const { bucket, d1, r2PublicBase, accountId, fetchFreshUrl, batchSize } = opts

  let query = d1
    .select({ creativeId: adCreatives.creativeId, thumbnailUrl: adCreatives.thumbnailUrl })
    .from(adCreatives)
    .where(
      and(
        eq(adCreatives.accountId, accountId),
        isNotNull(adCreatives.thumbnailUrl),
        isNull(adCreatives.r2ThumbnailUrl),
      ),
    )

  const rows = batchSize ? await query.limit(batchSize) : await query

  let cached = 0
  let skipped = 0

  for (const row of rows) {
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
 * Cache uncached poster images (ad_videos.pictureUrl) for an account.
 */
export async function cachePosters(opts: CacheAccountOpts): Promise<{ cached: number; skipped: number }> {
  const { bucket, d1, r2PublicBase, accountId, fetchFreshUrl, batchSize } = opts

  let query = d1
    .select({ videoId: adVideos.videoId, pictureUrl: adVideos.pictureUrl })
    .from(adVideos)
    .where(
      and(
        eq(adVideos.accountId, accountId),
        isNotNull(adVideos.pictureUrl),
        isNull(adVideos.r2PictureUrl),
      ),
    )

  const rows = batchSize ? await query.limit(batchSize) : await query

  let cached = 0
  let skipped = 0

  for (const row of rows) {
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
 */
export async function queryUncachedVideos(opts: Pick<CacheAccountOpts, 'd1' | 'accountId'>): Promise<{ videoId: string; sourceUrl: string }[]> {
  const { d1, accountId } = opts

  const rows = await d1
    .select({ videoId: adVideos.videoId, sourceUrl: adVideos.sourceUrl })
    .from(adVideos)
    .where(
      and(
        eq(adVideos.accountId, accountId),
        isNotNull(adVideos.sourceUrl),
        isNull(adVideos.r2SourceUrl),
      ),
    )

  return rows.filter((r): r is { videoId: string; sourceUrl: string } => !!r.sourceUrl)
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
