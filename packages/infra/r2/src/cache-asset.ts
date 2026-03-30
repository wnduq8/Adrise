import { type AssetType, buildR2Key, buildR2PublicUrl, extFromContentType } from './r2-keys'

/**
 * Callback to fetch a fresh URL from Meta API when the stored URL has expired.
 * Returns the new URL, or null if unavailable.
 */
export type FreshUrlFetcher = (assetId: string, assetType: AssetType) => Promise<string | null>

export interface CacheAssetOpts {
  bucket: R2Bucket
  r2PublicBase: string
  accountId: string
  assetType: AssetType
  assetId: string
  originalUrl: string
  /** Optional: fetch fresh URL from Meta API when originalUrl is expired. */
  fetchFreshUrl?: FreshUrlFetcher
}

export type CacheAssetResult =
  | { r2Url: string; key: string; skipped: false }
  | { skipped: true; reason: string }

/**
 * Download a single asset from Meta CDN and upload to R2.
 * Streams directly without buffering (safe for large videos).
 *
 * Returns the R2 public URL on success, or a skip reason on failure.
 */
export async function cacheAssetToR2(opts: CacheAssetOpts): Promise<CacheAssetResult> {
  const { bucket, r2PublicBase, accountId, assetType, assetId, originalUrl, fetchFreshUrl } = opts

  if (!originalUrl) {
    return { skipped: true, reason: 'no-url' }
  }

  // Try fetching from stored Meta CDN URL
  let response: Response | null = null
  try {
    const res = await fetch(originalUrl)
    if (res.ok && res.body) {
      response = res
    }
  } catch {
    // stored URL failed — will try fresh URL below
  }

  // If stored URL expired/failed, try fetching fresh URL from Meta API
  if (!response && fetchFreshUrl) {
    const freshUrl = await fetchFreshUrl(assetId, assetType)
    if (freshUrl) {
      try {
        const res = await fetch(freshUrl)
        if (res.ok && res.body) {
          response = res
        }
      } catch {
        // fresh URL also failed
      }
    }
  }

  if (!response || !response.body) {
    return { skipped: true, reason: 'expired' }
  }

  const contentType = response.headers.get('content-type')
  const ext = extFromContentType(contentType)
  const key = buildR2Key(accountId, assetType, assetId, ext)

  // Check if already exists in R2 (dedup)
  const existing = await bucket.head(key)
  if (existing) {
    return { r2Url: buildR2PublicUrl(r2PublicBase, key), key, skipped: false }
  }

  // Stream directly to R2 — never buffers in memory
  await bucket.put(key, response.body, {
    httpMetadata: { contentType: contentType ?? undefined },
  })

  return {
    r2Url: buildR2PublicUrl(r2PublicBase, key),
    key,
    skipped: false,
  }
}
