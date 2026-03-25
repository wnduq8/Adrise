import type { ZodType } from 'zod'
import type { KVClient, KVSetOptions } from './types'

/**
 * Creates a typed KV client wrapping a Cloudflare KV namespace binding.
 * All values are stored as JSON strings.
 * @see docs/api.md
 */
export function createKVClient(binding: KVNamespace): KVClient {
  return {
    async get<T>(key: string, schema: ZodType<T>): Promise<T | null> {
      const raw = await binding.get(key, 'text')
      if (raw === null) return null

      try {
        const parsed = JSON.parse(raw)
        const result = schema.safeParse(parsed)
        return result.success ? result.data : null
      } catch {
        return null
      }
    },

    async set(key: string, value: unknown, options?: KVSetOptions): Promise<void> {
      const serialized = JSON.stringify(value)
      await binding.put(key, serialized, options?.ttl ? { expirationTtl: options.ttl } : undefined)
    },

    async delete(key: string): Promise<void> {
      await binding.delete(key)
    },
  }
}
