# @adrise/trpc-breakdowns

tRPC router for breakdown analysis (demographics, platforms, placements, geography).

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides breakdown data grouped by age/gender, publisher platform, platform position, or country. Each breakdown type aggregates metrics from `daily_insights_breakdowns` and returns spend share percentages.

## Architecture

```
src/
  router.ts  - tRPC router with breakdown procedures
  index.ts   - Public API exports
```

### Dependencies

- `@adrise/infra-d1` — Drizzle schema and D1 client type
- `dayjs` — date arithmetic
