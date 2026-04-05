# API Reference — @adrise/trpc-reports

## Router: `reportsRouter`

### `reports.getDaily` (query)

Today vs yesterday KPI report.

**Input:** `{ accountId: string }`
**Response:** `{ current: PeriodKpis, previous: PeriodKpis, change: { spendChange, impressionsChange, ... } }`

### `reports.getDailyDetail` (query)

Today vs yesterday with per-campaign breakdown from `today_spend`.

**Input:** `{ accountId: string }`
**Response:** `{ current, previous, change, campaigns: [{ campaignId, campaignName, spend, impressions, clicks, dailyBudget, budgetRemaining, spendRatio }] }`

### `reports.getWeekly` (query)

This week (Mon-today) vs last week (Mon-Sun).

**Input:** `{ accountId: string }`
**Response:** `{ current, previous, change, campaigns: [...], period: { currentStart, currentEnd, previousStart, previousEnd } }`

### `reports.getMonthly` (query)

This month (1st-today) vs last month (full).

**Input:** `{ accountId: string }`
**Response:** `{ current, previous, change, campaigns: [...], period: { currentStart, currentEnd, previousStart, previousEnd } }`

## Shared Types

### `PeriodKpis`
`{ spend, impressions, clicks, conversions, revenue, roas, ctr, cpc, cpm }`

### `CampaignKpis`
Extends `PeriodKpis` with `{ campaignId, campaignName }`.
