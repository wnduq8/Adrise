# Testing — @adrise/trpc-reports

## Strategy

- Integration tests with seeded multi-day `daily_insights` and `today_spend`.
- Verify period boundary calculations (week start, month start).
- Verify percentage change edge cases (zero denominators).
- Verify campaign-level aggregation accuracy.

## Running Tests

```bash
pnpm --filter @adrise/trpc-reports test
```
