# @adrise/trpc-dashboard

tRPC router for the main dashboard overview.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides dashboard KPI cards, daily trends, campaign spend share, and top-performer rankings. Combines real-time `today_spend` data with historical `daily_insights` for comparison.

## Architecture

```
src/
  router.ts  - tRPC router with dashboard procedures
  index.ts   - Public API exports
```

### Dependencies

- `@adrise/infra-d1` — Drizzle schema and D1 client type
- `dayjs` — date arithmetic for period calculations
