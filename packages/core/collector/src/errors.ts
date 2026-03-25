/**
 * Base error class for collector failures.
 * @see docs/api.md
 */
export class CollectorError extends Error {
  constructor(
    message: string,
    public readonly jobName: string,
    public readonly cause?: unknown,
  ) {
    super(message)
    this.name = 'CollectorError'
  }
}

/**
 * Thrown when an external API rate limit is hit.
 * @see docs/api.md
 */
export class RateLimitError extends CollectorError {
  constructor(
    jobName: string,
    public readonly retryAfterMs?: number,
  ) {
    super(`Rate limit exceeded for job: ${jobName}`, jobName)
    this.name = 'RateLimitError'
  }
}

/**
 * Thrown when authentication with an external API fails.
 * @see docs/api.md
 */
export class AuthError extends CollectorError {
  constructor(jobName: string, cause?: unknown) {
    super(`Authentication failed for job: ${jobName}`, jobName, cause)
    this.name = 'AuthError'
  }
}
