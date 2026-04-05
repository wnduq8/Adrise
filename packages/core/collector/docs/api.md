# API Reference — @adrise/core-collector

## `createDispatcher(jobs: CollectorJob[]): Dispatcher`

Creates a dispatcher that routes cron events to matching jobs.

**Parameters:**
- `jobs` — Array of `CollectorJob` instances to register

**Returns:** `Dispatcher` instance

## `Dispatcher.dispatch(cron: string, deps: CollectorDeps): Promise<JobResult[]>`

Executes all jobs whose `crons` array includes the given cron expression. Jobs run sequentially. A single job failure does not prevent other jobs from running.

## `withRetry<T>(fn: () => Promise<T>, options?: RetryOptions): Promise<T>`

Executes a function with exponential backoff retry.

**Default schedule:** 1s → 4s → 16s (3 attempts)

**Options:**
- `maxAttempts` — Maximum attempts (default: 3)
- `baseDelayMs` — Base delay in ms (default: 1000)
- `multiplier` — Backoff multiplier (default: 4)
- `isRetryable` — Predicate to filter retryable errors

## Types

### `CollectorJob`
- `name: string` — Unique job identifier
- `crons: string[]` — Cron expressions that trigger this job
- `execute(deps: CollectorDeps): Promise<JobResult>` — Job execution function

### `CollectorDeps`
- `d1: D1Client` — Typed Drizzle D1 client
- `kv: KVClient` — Typed KV client
- `env: Record<string, string>` — Flat env key-value map

### `JobResult`
- `success: boolean`
- `recordsProcessed: number`
- `error?: string`

## Error Classes

### `CollectorError`
Base error with `jobName` and optional `cause`.

### `RateLimitError` (extends CollectorError)
Includes optional `retryAfterMs`.

### `AuthError` (extends CollectorError)
Authentication failure with external APIs.
