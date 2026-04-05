# Constraints — @adrise/trpc-settings

- `toggleAccount` is the only mutation in the settings router.
- `is_active` controls whether the collector syncs data for this account.
- `listAccounts` returns all accounts regardless of `is_active` status.
- The mutation returns the updated account to confirm the change.
- Account list is ordered by name for consistent display.
