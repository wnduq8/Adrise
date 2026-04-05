# @adrise/trpc-campaigns

tRPC router for campaign management and insights.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides campaign listing with aggregated insights, detail views with child adsets/ads, and per-campaign daily trends. Supports filtering by status and multi-column sorting.

## Architecture

```
src/
  router.ts  - tRPC router with campaign procedures
  index.ts   - Public API exports
```

### Dependencies

- `@adrise/infra-d1` — Drizzle schema and D1 client type
- `dayjs` — date arithmetic
