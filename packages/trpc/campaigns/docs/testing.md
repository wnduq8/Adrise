# Testing — @adrise/trpc-campaigns

## Strategy

- Integration tests with seeded campaigns, adsets, ads, and daily_insights.
- Verify sorting, pagination, and status filtering.
- Verify ROAS calculation accuracy across multi-day aggregation.

## Running Tests

```bash
pnpm --filter @adrise/trpc-campaigns test
```
