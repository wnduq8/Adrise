# Constraints — @adrise/trpc-dashboard

- Procedures must be thin — aggregation logic is inline but domain-specific.
- All monetary values are in KRW (account currency).
- `today_spend` provides real-time spend; `daily_insights` provides historical data.
- JSON fields (`actions`, `actionValues`, `purchaseRoas`) require runtime parsing with `JSON.parse()`.
- ROAS is computed as revenue / spend, not from the pre-computed `purchase_roas` field (which is per-row).
- Percentage change returns 100 when previous value is 0 and current is positive.
