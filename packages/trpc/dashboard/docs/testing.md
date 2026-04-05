# Testing — @adrise/trpc-dashboard

## Strategy

- Integration tests calling procedures via tRPC caller with D1 miniflare bindings.
- Seed `today_spend` and `daily_insights` with known data.
- Verify KPI calculation accuracy, especially percentage changes and ROAS.

## Running Tests

```bash
pnpm --filter @adrise/trpc-dashboard test
```
