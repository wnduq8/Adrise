# API Reference — @adrise/infra-d1

## `createD1Client(binding: D1Database): DrizzleD1Database`

Creates a typed Drizzle ORM client bound to a Cloudflare D1 database.

**Parameters:**
- `binding` — D1 database binding from Worker env

**Returns:** Drizzle D1 client instance with schema awareness

**Usage:**
```typescript
import { createD1Client } from '@adrise/infra-d1'

const d1 = createD1Client(env.DB)
```

## `D1Client` (type)

Type alias for the return type of `createD1Client`.

## Schema Exports

All table definitions from `src/schema/` are re-exported from the package root.
