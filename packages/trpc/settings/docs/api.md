# API Reference — @adrise/trpc-settings

## Router: `settingsRouter`

### `settings.listAccounts` (query)

List all Meta ad accounts with sync status.

**Input:** none
**Response:** `[{ accountId, name, currency, timezoneName, accountStatus, amountSpent, spendCap, isActive, syncedAt }]`

### `settings.toggleAccount` (mutation)

Toggle an ad account's active status.

**Input:** `{ accountId: string, isActive: boolean }`
**Response:** `{ accountId, name, isActive }`
