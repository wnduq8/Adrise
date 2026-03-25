/**
 * KV value types and client interface.
 * Add domain-specific value types as needed.
 * @see docs/api.md
 */

/** Options for KV set operations. */
export interface KVSetOptions {
  /** Time-to-live in seconds. */
  ttl?: number
}

/** Typed KV client interface. */
export interface KVClient {
  /**
   * Get a value by key, validated against a Zod schema.
   * Returns null if the key does not exist or validation fails.
   */
  get<T>(key: string, schema: import('zod').ZodType<T>): Promise<T | null>

  /** Set a value by key with optional TTL. */
  set(key: string, value: unknown, options?: KVSetOptions): Promise<void>

  /** Delete a key. */
  delete(key: string): Promise<void>
}
