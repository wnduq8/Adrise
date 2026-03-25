# Testing — @egnis/trpc-dashboard

## Strategy

- Integration tests calling procedures via tRPC caller with D1 miniflare bindings.
- Seed `today_spend` and `daily_insights` with known data.
- Verify KPI calculation accuracy, especially percentage changes and ROAS.

## Running Tests

```bash
pnpm --filter @egnis/trpc-dashboard test
```
