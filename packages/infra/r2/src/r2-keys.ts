/** Media asset types stored in R2. */
export type AssetType = 'image' | 'thumbnail' | 'poster' | 'video'

/** Content-Type → file extension mapping. */
const EXT_MAP: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
}

/**
 * Extract file extension from Content-Type header.
 * Falls back to 'bin' for unknown types.
 */
export function extFromContentType(contentType: string | null): string {
  if (!contentType) return 'bin'
  const mime = contentType.split(';')[0].trim().toLowerCase()
  return EXT_MAP[mime] ?? 'bin'
}

/**
 * Build R2 object key for a media asset.
 * Format: media/{accountId}/{type}/{assetId}.{ext}
 */
export function buildR2Key(
  accountId: string,
  type: AssetType,
  assetId: string,
  ext: string,
): string {
  return `media/${accountId}/${type}/${assetId}.${ext}`
}

/**
 * Build public URL from R2 key using custom domain.
 */
export function buildR2PublicUrl(r2PublicBase: string, key: string): string {
  const base = r2PublicBase.endsWith('/') ? r2PublicBase.slice(0, -1) : r2PublicBase
  return `${base}/${key}`
}
