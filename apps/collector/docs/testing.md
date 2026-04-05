# Testing — @adrise/collector

## Strategy

- Local testing via `wrangler dev --test-scheduled`
- Trigger cron manually: `curl http://localhost:8787/__scheduled?cron=0+*+*+*+*`
- Verify D1 writes: `wrangler d1 execute adrise-marketing-db --local --command "SELECT * FROM ..."`
- Verify KV writes: `wrangler kv key list --binding KV --local`

## Running

```bash
pnpm dev:collector
```
