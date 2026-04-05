# Constraints — @adrise/trpc-creatives

- Video performance requires a multi-hop join: `ad_videos` -> `ad_creatives` (via videoId) -> `ads` (via creativeId) -> `daily_insights` (via adId).
- Multiple ads may reference the same video; insights are aggregated across all ads using that video.
- Completion rate = `video_p100_watched_actions` / `video_play_actions` * 100.
- Average watch time is the mean of per-row averages (weighted average would require play counts per row).
- Video metric JSON fields follow Meta's `[{ action_type, value }]` format.
- Default date range is last 30 days if not specified.
