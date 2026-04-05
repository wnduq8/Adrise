# @adrise/trpc-greeting

tRPC router for the greeting domain.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides tRPC procedures for the greeting feature. All business logic is delegated to `@adrise/core-greeting`.

## Architecture

```
src/
  router.ts  - tRPC router with greeting procedures
  index.ts   - Public API exports
```

### Dependencies

- `@adrise/core-greeting` — domain logic and validation schemas
