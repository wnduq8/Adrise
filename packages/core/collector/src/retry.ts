/**
 * Retry options for withRetry.
 * @see docs/api.md
 */
export interface RetryOptions {
  /** Maximum number of attempts (default: 3). */
  maxAttempts?: number
  /** Base delay in milliseconds (default: 1000). */
  baseDelayMs?: number
  /** Multiplier for exponential backoff (default: 4). */
  multiplier?: number
  /** Optional predicate to decide if the error is retryable. */
  isRetryable?: (error: unknown) => boolean
}

const DEFAULT_OPTIONS: Required<Omit<RetryOptions, 'isRetryable'>> = {
  maxAttempts: 3,
  baseDelayMs: 1000,
  multiplier: 4,
}

/**
 * Executes a function with exponential backoff retry.
 * Default schedule: 1s, 4s, 16s.
 * @see docs/api.md
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options?: RetryOptions,
): Promise<T> {
  const { maxAttempts, baseDelayMs, multiplier } = { ...DEFAULT_OPTIONS, ...options }
  const isRetryable = options?.isRetryable ?? (() => true)

  let lastError: unknown

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      if (attempt === maxAttempts || !isRetryable(error)) {
        throw error
      }

      const delay = baseDelayMs * Math.pow(multiplier, attempt - 1)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }

  throw lastError
}
