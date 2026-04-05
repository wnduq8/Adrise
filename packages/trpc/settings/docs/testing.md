# Testing — @adrise/trpc-settings

## Strategy

- Integration tests with seeded `meta_ad_accounts`.
- Verify `listAccounts` returns all accounts ordered by name.
- Verify `toggleAccount` updates `is_active` and returns correct state.
- Verify error when toggling non-existent account.

## Running Tests

```bash
pnpm --filter @adrise/trpc-settings test
```
