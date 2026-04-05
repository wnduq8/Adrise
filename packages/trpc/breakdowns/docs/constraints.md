# Constraints — @adrise/trpc-breakdowns

- Breakdown data comes from `daily_insights_breakdowns`, not `daily_insights`.
- Each breakdown type uses different grouping dimensions (age+gender, publisher_platform, etc.).
- Aggregation is done in-memory after fetching filtered rows from D1.
- Spend share is calculated as group spend / total spend across all groups.
- Conversion extraction requires parsing the `actions` JSON field.
- Default level is `account` but can be filtered to `campaign`, `adset`, or `ad`.
- Optional `campaignId` filter narrows results to a single campaign.
