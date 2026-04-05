# API Reference — @adrise/collector

## Worker Export

### `scheduled(event: ScheduledEvent, rawEnv: unknown, ctx: ExecutionContext): Promise<void>`

Cloudflare Workers scheduled handler. Parses env bindings, creates D1/KV clients, and dispatches to registered collector jobs.

## Environment Bindings

| Binding | Type          | Description           |
| ------- | ------------- | --------------------- |
| `DB`    | D1Database    | Cloudflare D1 binding |
| `KV`    | KVNamespace   | Cloudflare KV binding |

Additional secrets will be added as jobs are implemented.
