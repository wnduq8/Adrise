import type { MetaClient } from '../client'
import { withRetry } from '@adrise/core-collector'
import { isRetryableMetaError } from '../client'

/**
 * Graph API ?ids= 배치 조회 + upsert 공통 유틸.
 * ad-objects-sync (creatives), video-sync에서 사용.
 */
export async function batchFetchByIds<T extends Record<string, any>>(
  client: MetaClient,
  ids: string[],
  fields: string,
  batchSize: number,
  onItem: (item: T) => Promise<void>,
  jobName: string,
): Promise<number> {
  let processed = 0

  for (let i = 0; i < ids.length; i += batchSize) {
    if (i > 0) await new Promise((r) => setTimeout(r, 1000))

    const batch = ids.slice(i, i + batchSize)
    try {
      const idsParam = batch.join(',')
      const batchResult = await withRetry(
        () => client.fetchJson<Record<string, T>>('/', { ids: idsParam, fields }),
        { isRetryable: isRetryableMetaError },
      )

      const items = Object.values(batchResult)
      for (const item of items) {
        if (!item.id) continue
        await onItem(item)
        processed++
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      console.warn(`[${jobName}] Batch ${i}-${i + batch.length} failed: ${msg}`)
    }
  }

  return processed
}
