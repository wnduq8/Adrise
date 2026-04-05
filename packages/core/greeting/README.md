# @adrise/core-greeting

Framework-agnostic greeting domain logic, schemas, and types.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

This package contains the core greeting domain logic used across the application. It provides Zod schemas for input validation and pure functions for creating greeting messages.

## Architecture

```
src/
  schema.ts    - Zod schemas and TypeScript types
  greeting.ts  - Pure domain logic functions
  index.ts     - Public API exports
```

No framework dependencies. No runtime-specific code. Can be used by `trpc`, `ui`, and `apps` packages.
