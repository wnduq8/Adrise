# Constraints — @adrise/core-collector

## Job Execution Rules

- Jobs run sequentially within a single cron invocation
- A failed job does not block other jobs from running
- Each job should handle its own error recovery
- Jobs must be idempotent — running the same job twice should not corrupt data

## Retry Policy

- Default: 3 attempts with exponential backoff (1s, 4s, 16s)
- Use `isRetryable` to skip retries for non-transient errors (e.g., auth failures)
- Rate limit errors should respect the `retryAfterMs` value

## Worker Execution Limits

- Scheduled Workers: 15 min CPU time (paid plan), 10ms (free plan)
- Use `ctx.waitUntil()` in the Worker entry to extend lifetime
- For long-running jobs, implement checkpointing via KV
