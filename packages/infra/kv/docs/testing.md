# Testing — @adrise/infra-kv

## Strategy

- Integration tests using Miniflare KV simulator
- Test get/set/delete operations
- Test Zod validation on reads (valid and invalid data)
- Test TTL behavior

## Running Tests

```bash
pnpm --filter @adrise/infra-kv test
```
