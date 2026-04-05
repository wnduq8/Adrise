# Testing — @adrise/trpc-creatives

## Strategy

- Integration tests with seeded ad_videos, ad_creatives, ads, and daily_insights.
- Verify video -> ad resolution chain.
- Verify funnel metric aggregation (plays, p25, p50, p75, p100).
- Verify completion rate calculation.

## Running Tests

```bash
pnpm --filter @adrise/trpc-creatives test
```
