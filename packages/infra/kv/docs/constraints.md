# Constraints — @adrise/infra-kv

## KV Characteristics

- Eventually consistent reads (may take up to 60s to propagate globally)
- Maximum value size: 25 MiB
- Maximum key size: 512 bytes
- Optimized for read-heavy workloads
- Not suitable for strong consistency requirements

## Usage Guidelines

- Use for: cache, sync timestamps, idempotency markers, token storage
- Do not use for: relational data, transactional writes, financial records
- Always validate reads with Zod schemas
- Set TTL for ephemeral data (tokens, idempotency keys)
