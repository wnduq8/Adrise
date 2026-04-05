# Constraints — @adrise/trpc-campaigns

- Campaign list joins `campaigns` table with aggregated `daily_insights` at campaign level.
- ROAS is computed as sum(revenue) / sum(spend) across the date range, not averaged from per-row ROAS.
- Sorting is done in-memory after aggregation since D1/SQLite cannot sort by computed JOIN columns.
- `getById` performs three queries: campaign, adsets, ads+creatives via LEFT JOIN.
- Status filter applies to `effective_status`, not `status` (Meta distinguishes configured vs effective).
