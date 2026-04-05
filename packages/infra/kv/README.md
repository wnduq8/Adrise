# @adrise/infra-kv

Typed access layer for Cloudflare KV namespaces.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

This package wraps raw KV namespace bindings behind a typed client with Zod validation on reads. All KV access in the application should go through this package.

## Architecture

```
src/
  client.ts   - createKVClient() factory
  types.ts    - KVClient interface, KVSetOptions
  index.ts    - Public API exports
```
