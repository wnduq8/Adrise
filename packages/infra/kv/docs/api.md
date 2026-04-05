# API Reference — @adrise/infra-kv

## `createKVClient(binding: KVNamespace): KVClient`

Creates a typed KV client wrapping a Cloudflare KV namespace binding.

**Parameters:**
- `binding` — KV namespace binding from Worker env

**Returns:** `KVClient` instance

## `KVClient` (interface)

### `get<T>(key: string, schema: ZodType<T>): Promise<T | null>`

Reads and validates a value from KV. Returns `null` if the key does not exist or validation fails.

### `set(key: string, value: unknown, options?: KVSetOptions): Promise<void>`

Writes a JSON-serialized value to KV. Supports optional TTL.

### `delete(key: string): Promise<void>`

Deletes a key from KV.

## `KVSetOptions` (interface)

- `ttl?: number` — Time-to-live in seconds
