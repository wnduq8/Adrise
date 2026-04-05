# @adrise/trpc-reports

tRPC router for periodic reports (daily, weekly, monthly).

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides period-over-period comparison reports. Each report returns current KPIs, previous KPIs, percentage changes, and a campaign-level breakdown. Daily report uses `today_spend` for real-time data.

## Architecture

```
src/
  router.ts  - tRPC router with report procedures
  index.ts   - Public API exports
```

### Dependencies

- `@adrise/infra-d1` — Drizzle schema and D1 client type
- `dayjs` — date arithmetic for period boundaries
