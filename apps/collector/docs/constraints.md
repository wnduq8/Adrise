# Constraints — @adrise/collector

## Entry Point Rules (CLAUDE.md §5)

- This Worker must not contain reusable business logic
- Only runtime composition: env parsing, client creation, dispatcher wiring
- All domain logic belongs in `packages/`

## Bindings

- D1 and KV bindings share the same resources as `apps/web`
- Database IDs in `wrangler.jsonc` must match across Workers
- Secrets are managed via `wrangler secret put`

## Adding a New Job

1. Implement `CollectorJob` in a core package
2. Import and register in `src/index.ts` dispatcher array
3. Add required secrets to `src/env.ts` schema
4. Run `wrangler secret put <SECRET_NAME>` for new secrets
