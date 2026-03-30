import { type AssetType, buildR2Key, buildR2PublicUrl, extFromContentType } from './r2-keys'

export interface CacheAssetOpts {
  bucket: R2Bucket
  r2PublicBase: string
  accountId: string
  assetType: AssetType
  assetId: string
  originalUrl: string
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
  const { bucket, r2PublicBase, accountId, assetType, assetId, originalUrl } = opts

  if (!originalUrl) {
    return { skipped: true, reason: 'no-url' }
  }

  // Fetch from Meta CDN
  let response: Response
  try {
    response = await fetch(originalUrl)
  } catch {
    return { skipped: true, reason: 'fetch-error' }
  }

  if (!response.ok) {
    return { skipped: true, reason: `http-${response.status}` }
  }

  if (!response.body) {
    return { skipped: true, reason: 'no-body' }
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
