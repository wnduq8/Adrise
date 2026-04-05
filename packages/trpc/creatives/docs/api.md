# API Reference — @adrise/trpc-creatives

## Router: `creativesRouter`

### `creatives.listVideos` (query)

Video grid data for creative library with aggregated performance.

**Input:** `{ accountId, sortBy?, dateStart?, dateEnd? }`
**Response:** `[{ videoId, title, length, sourceUrl, pictureUrl, spend, impressions, ctr, roas, completionRate }]`

### `creatives.getVideoDetail` (query)

Video detail page: metadata, aggregated insights, and watch funnel.

**Input:** `{ videoId, dateStart?, dateEnd? }`
**Response:** `{ video, insights: { spend, impressions, clicks, ctr, roas, conversions }, funnel: { plays, p25, p50, p75, p100, avgWatchTime } }`

### `creatives.getVideoFunnel` (query)

Watch completion funnel for a specific video.

**Input:** `{ videoId, dateStart?, dateEnd? }`
**Response:** `{ plays, p25, p50, p75, p100, avgWatchTime }`

### `creatives.getVideoAds` (query)

All ads using a specific video creative with campaign context.

**Input:** `{ videoId }`
**Response:** `[{ adId, adName, campaignName, spend, impressions, ctr, roas }]`

### `creatives.getVideoTrend` (query)

Daily trend for a video's plays, completion rate, and spend.

**Input:** `{ videoId, dateStart, dateEnd }`
**Response:** `[{ date, plays, completionRate, spend }]`

## Helper functions

### `extractVideoMetric(json)`

Parses Meta video metric JSON array and returns the first entry's value. Used for `video_play_actions`, `video_p25_watched_actions`, etc.
