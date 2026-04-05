# @adrise/trpc-settings

tRPC router for account settings management.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides listing and toggling of Meta ad accounts. Controls which accounts are synced and visible in the dashboard.

## Architecture

```
src/
  router.ts  - tRPC router with settings procedures
  index.ts   - Public API exports
```

### Dependencies

- `@adrise/infra-d1` — Drizzle schema and D1 client type
