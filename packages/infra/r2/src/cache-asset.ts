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
 * Flow:
 * 1. Determine R2 key (without ext — will refine after fetch)
 * 2. Check R2 dedup FIRST (avoid unnecessary download)
 * 3. Try stored URL → if expired, fetch fresh URL via Meta API
 * 4. Stream to R2 with retry on concurrent rate limit (10058)
 */
export async function cacheAssetToR2(opts: CacheAssetOpts): Promise<CacheAssetResult> {
  const { bucket, r2PublicBase, accountId, assetType, assetId, originalUrl, fetchFreshUrl } = opts

  if (!originalUrl) {
    return { skipped: true, reason: 'no-url' }
  }

  // Step 1: Check common extensions for dedup BEFORE downloading
  // Try common exts to avoid unnecessary fetch
  for (const ext of ['jpg', 'png', 'mp4', 'webp']) {
    const candidateKey = buildR2Key(accountId, assetType, assetId, ext)
    const existing = await bucket.head(candidateKey)
    if (existing) {
      return { r2Url: buildR2PublicUrl(r2PublicBase, candidateKey), key: candidateKey, skipped: false }
    }
  }

  // Step 2: Fetch the asset — try stored URL first, then fresh URL
  let response: Response | null = null
  let fetchedUrl: string = originalUrl

  try {
    const res = await fetch(originalUrl)
    if (res.ok && res.body) {
      response = res
      fetchedUrl = originalUrl
    }
  } catch {
    // stored URL failed
  }

  if (!response && fetchFreshUrl) {
    const freshUrl = await fetchFreshUrl(assetId, assetType)
    if (freshUrl) {
      try {
        const res = await fetch(freshUrl)
        if (res.ok && res.body) {
          response = res
          fetchedUrl = freshUrl
        }
      } catch {
        // fresh URL also failed
      }
    }
  }

  if (!response || !response.body) {
    return { skipped: true, reason: 'expired' }
  }

  // Step 3: Determine key from content-type
  const contentType = response.headers.get('content-type')
  const ext = extFromContentType(contentType)
  const key = buildR2Key(accountId, assetType, assetId, ext)

  // Step 4: Stream to R2 with retry on concurrent rate limit
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (attempt > 0) {
        // Re-fetch from the URL that worked (not response.url which may be a redirect)
        const retryRes = await fetch(fetchedUrl)
        if (!retryRes.ok || !retryRes.body) {
          return { skipped: true, reason: `retry-fetch-${retryRes.status}` }
        }
        response = retryRes
      }

      await bucket.put(key, response.body!, {
        httpMetadata: { contentType: contentType ?? undefined },
      })

      return { r2Url: buildR2PublicUrl(r2PublicBase, key), key, skipped: false }
    } catch (e) {
      lastError = e
      const msg = e instanceof Error ? e.message : String(e)
      if (msg.includes('10058') || msg.includes('concurrent')) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
        continue
      }
      // Non-retryable R2 error — skip this asset instead of crashing the batch
      return { skipped: true, reason: `r2-error: ${msg}` }
    }
  }

  // All retries exhausted — skip instead of throwing
  const errMsg = lastError instanceof Error ? lastError.message : String(lastError)
  return { skipped: true, reason: `r2-retry-exhausted: ${errMsg}` }
}
