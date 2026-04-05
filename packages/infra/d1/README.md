# @adrise/infra-d1

Drizzle ORM client wrapper and schema definitions for Cloudflare D1.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

This package provides a typed Drizzle ORM client for Cloudflare D1 and serves as the single source of truth for all relational schema definitions. Both `apps/web` and `apps/collector` depend on this package.

## Architecture

```
src/
  client.ts          - createD1Client() factory
  schema/
    index.ts         - Barrel export for all table definitions
    (add tables here)
  index.ts           - Public API exports
drizzle.config.ts    - Drizzle Kit migration config
migrations/          - Generated migration files
```

## Adding a New Table

1. Create `src/schema/<table-name>.ts` with Drizzle table definition
2. Export from `src/schema/index.ts`
3. Run `pnpm --filter @adrise/infra-d1 generate` to create migration
4. Apply with `wrangler d1 migrations apply adrise-marketing-db`
