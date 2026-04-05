# API Reference — @adrise/trpc-dashboard

## Router: `dashboardRouter`

### `dashboard.getKpiCards` (query)

Today vs yesterday KPI comparison with percentage change.

**Input:** `{ accountId: string }`
**Response:** `{ todaySpend, yesterdaySpend, spendChange, todayImpressions, yesterdayImpressions, impressionsChange, todayClicks, yesterdayClicks, clicksChange, todayConversions, yesterdayConversions, conversionsChange, todayRoas, yesterdayRoas, roasChange }`

### `dashboard.getDailyTrend` (query)

N-day spend/clicks/conversions trend at account level.

**Input:** `{ accountId: string, days?: number }`
**Response:** `[{ date, spend, impressions, clicks, conversions, roas }]`

### `dashboard.getCampaignShare` (query)

Campaign spend distribution for a date range.

**Input:** `{ accountId: string, dateStart: string, dateEnd: string }`
**Response:** `[{ campaignId, campaignName, spend, percentage }]`

### `dashboard.getTopCampaigns` (query)

Top campaigns by spend (last 7 days).

**Input:** `{ accountId: string, limit?: number }`
**Response:** `[{ campaignId, name, spend, impressions, clicks, ctr, roas }]`

### `dashboard.getTopCreatives` (query)

Top creatives by CTR (last 7 days).

**Input:** `{ accountId: string, limit?: number }`
**Response:** `[{ adId, name, thumbnailUrl, spend, ctr, cpc, roas }]`

## Helper functions

### `extractActionValue(actionsJson, actionType)`

Parses Meta actions JSON array and returns the numeric value for a given action type.

### `extractRoas(roasJson)`

Parses Meta purchase_roas JSON array and returns the ROAS value, checking both `omni_purchase` and `offsite_conversion.fb_pixel_purchase` action types.
