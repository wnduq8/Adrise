# @adrise/trpc-creatives

tRPC router for creative/video management and performance analysis.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides video grid listing, detail views, watch-completion funnels, per-video ad listings, and daily performance trends. Resolves the video -> creative -> ad -> insights join chain.

## Architecture

```
src/
  router.ts  - tRPC router with creative/video procedures
  index.ts   - Public API exports
```

### Dependencies

- `@adrise/infra-d1` — Drizzle schema and D1 client type
- `dayjs` — date arithmetic
