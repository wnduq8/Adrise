# API Reference — @adrise/trpc-breakdowns

## Router: `breakdownsRouter`

### `breakdowns.getByType` (query)

Get breakdown data grouped by the specified dimension(s).

**Input:** `{ accountId, breakdownType: 'age_gender' | 'publisher_platform' | 'platform_position' | 'country', dateStart, dateEnd, campaignId?, level? }`

**Response varies by breakdownType:**

#### `age_gender`
`[{ age, gender, impressions, reach, clicks, spend, conversions, ctr, cpc, spendShare }]`

#### `publisher_platform`
`[{ platform, impressions, reach, clicks, spend, conversions, ctr, cpc, spendShare }]`

#### `platform_position`
`[{ publisherPlatform, platformPosition, impressions, reach, clicks, spend, conversions, ctr, cpc, spendShare }]`

#### `country`
`[{ country, impressions, reach, clicks, spend, conversions, ctr, cpc, spendShare }]`

All results are sorted by spend descending.
