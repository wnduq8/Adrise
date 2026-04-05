# API Reference — @adrise/trpc-campaigns

## Router: `campaignsRouter`

### `campaigns.list` (query)

Paginated campaign list with aggregated insights for a date range.

**Input:** `{ accountId, dateStart, dateEnd, status?, sortBy?, order?, limit?, offset? }`
**Response:** `{ items: [{ campaignId, name, status, effectiveStatus, objective, dailyBudget, lifetimeBudget, budgetRemaining, spend, impressions, clicks, ctr, roas, startTime, stopTime }], total: number }`

### `campaigns.getById` (query)

Campaign detail with child adsets and ads (including creative thumbnails).

**Input:** `{ campaignId: string }`
**Response:** `{ campaign, adsets: [...], ads: [{ adId, name, status, effectiveStatus, adsetId, creativeId, creative: { name, title, body, thumbnailUrl, imageUrl, videoId } }] }`

### `campaigns.getInsightsTrend` (query)

Daily insight trend for a specific campaign.

**Input:** `{ campaignId, dateStart, dateEnd }`
**Response:** `[{ date, spend, impressions, clicks, conversions, roas, ctr, cpc, cpm }]`
