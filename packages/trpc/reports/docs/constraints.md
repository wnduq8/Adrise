# Constraints — @adrise/trpc-reports

- Daily report uses `today_spend` for real-time today data, falling back to `daily_insights` if available.
- Weekly starts on Monday (dayjs startOf('week') + 1 day adjustment for Monday-based weeks).
- Monthly compares partial current month (1st to today) against full previous month.
- ROAS is computed as sum(revenue) / sum(spend), not averaged from per-row ROAS.
- Percentage change returns 100 when previous is 0 and current is positive, 0 when both are 0.
- Campaign breakdown in daily detail comes from `today_spend` (real-time), not `daily_insights`.
