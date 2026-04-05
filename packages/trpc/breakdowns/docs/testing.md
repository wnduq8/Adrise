# Testing — @adrise/trpc-breakdowns

## Strategy

- Integration tests with seeded `daily_insights_breakdowns` rows.
- Verify each breakdown type returns correctly grouped data.
- Verify spend share percentages sum to 100%.
- Verify conversion extraction from JSON.

## Running Tests

```bash
pnpm --filter @adrise/trpc-breakdowns test
```
