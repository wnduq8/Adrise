import { router, protectedProcedure } from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, and, sql, desc, sum } from 'drizzle-orm'
import { getAccountTimezone, tzNow } from '@adrise/core-datetime'
import { extractActionValue } from '@adrise/core-meta-ads'
import {
  adVideos,
  adCreatives,
  ads,
  adsets,
  campaigns,
  dailyInsights,
} from '@adrise/infra-d1'

/**
 * tRPC router for creative/video management and performance analysis.
 * Provides video grid, detail, funnel, and trend views.
 * @see docs/api.md
 */

/** Extract link URL from object_story_spec JSON (video_data or link_data) */
function extractLinkFromSpec(spec: string | null | undefined): string | null {
  if (!spec) return null
  try {
    const parsed = JSON.parse(spec)
    return (
      parsed?.video_data?.call_to_action?.value?.link ??
      parsed?.link_data?.link ??
      parsed?.link_data?.call_to_action?.value?.link ??
      null
    )
  } catch {
    return null
  }
}

/** D1 has a 100 bound parameter limit. Batch IN queries to stay under it. */
const BATCH_SIZE = 90

async function batchQuery<T>(
  ids: string[],
  queryFn: (batch: string[]) => Promise<T[]>,
): Promise<T[]> {
  if (ids.length === 0) return []
  const results: T[] = []
  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const batch = ids.slice(i, i + BATCH_SIZE)
    const rows = await queryFn(batch)
    results.push(...rows)
  }
  return results
}

/** @see docs/api.md — extract first value from Meta video metric JSON */
function extractVideoMetric(json: string | null): number {
  if (!json) return 0
  try {
    const entries = JSON.parse(json) as Array<{
      action_type: string
      value: string
    }>
    return entries.length > 0 ? parseFloat(entries[0].value) : 0
  } catch {
    return 0
  }
}

export const creativesRouter = router({
  /**
   * Video grid data for creative library.
   * Joins ad_videos -> ad_creatives -> ads -> daily_insights.
   * Supports sorting by spend, ctr, roas, completionRate.
   */
  listVideos: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        sortBy: z
          .enum(['spend', 'impressions', 'ctr', 'roas', 'completionRate'])
          .optional()
          .default('spend'),
        dateStart: z.string().optional(),
        dateEnd: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const tz = await getAccountTimezone(ctx.d1, input.accountId)
      const dateStart =
        input.dateStart ?? tzNow(tz).subtract(30, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? tzNow(tz).format('YYYY-MM-DD')

      // Get all videos for this account
      const videoRows = await ctx.d1
        .select()
        .from(adVideos)
        .where(eq(adVideos.accountId, input.accountId))

      if (videoRows.length === 0) return []

      // Find ads using these videos via ad_creatives
      const videoIds = videoRows.map((v) => v.videoId)
      const creativeRows = await ctx.d1
        .select({
          creativeId: adCreatives.creativeId,
          videoId: adCreatives.videoId,
        })
        .from(adCreatives)
        .where(
          and(
            eq(adCreatives.accountId, input.accountId),
            sql`${adCreatives.videoId} IN ${videoIds}`,
          ),
        )

      const creativeIds = creativeRows.map((c) => c.creativeId)
      if (creativeIds.length === 0) {
        return videoRows.map((v) => ({
          videoId: v.videoId,
          title: v.title,
          length: v.length,
          sourceUrl: v.r2SourceUrl ?? v.sourceUrl,
          pictureUrl: v.r2PictureUrl ?? v.pictureUrl,
          spend: 0,
          impressions: 0,
          ctr: 0,
          roas: 0,
          completionRate: 0,
        }))
      }

      // Map creative -> video
      const creativeToVideo = new Map<string, string>()
      for (const c of creativeRows) {
        if (c.videoId) creativeToVideo.set(c.creativeId, c.videoId)
      }

      // Get ad IDs using these creatives
      const adRows = await ctx.d1
        .select({ adId: ads.adId, creativeId: ads.creativeId })
        .from(ads)
        .where(
          and(
            eq(ads.accountId, input.accountId),
            sql`${ads.creativeId} IN ${creativeIds}`,
          ),
        )

      const adToVideo = new Map<string, string>()
      for (const a of adRows) {
        const vid = creativeToVideo.get(a.creativeId ?? '')
        if (vid) adToVideo.set(a.adId, vid)
      }

      const adIds = adRows.map((a) => a.adId)
      if (adIds.length === 0) {
        return videoRows.map((v) => ({
          videoId: v.videoId,
          title: v.title,
          length: v.length,
          sourceUrl: v.r2SourceUrl ?? v.sourceUrl,
          pictureUrl: v.r2PictureUrl ?? v.pictureUrl,
          spend: 0,
          impressions: 0,
          ctr: 0,
          roas: 0,
          completionRate: 0,
        }))
      }

      // Get ad-level insights for these ads
      const insightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${dateStart}`,
            sql`${dailyInsights.dateStart} <= ${dateEnd}`,
            sql`${dailyInsights.adId} IN ${adIds}`,
          ),
        )

      // Aggregate per video
      const videoStats = new Map<
        string,
        {
          spend: number
          impressions: number
          clicks: number
          revenue: number
          plays: number
          p100: number
        }
      >()

      for (const row of insightRows) {
        const vid = adToVideo.get(row.adId ?? '')
        if (!vid) continue

        const existing = videoStats.get(vid) ?? {
          spend: 0,
          impressions: 0,
          clicks: 0,
          revenue: 0,
          plays: 0,
          p100: 0,
        }

        existing.spend += row.spend ?? 0
        existing.impressions += row.impressions ?? 0
        existing.clicks += row.clicks ?? 0
        existing.revenue += extractActionValue(
          row.actionValues,
          'omni_purchase',
        )
        existing.plays += extractVideoMetric(row.videoPlayActions)
        existing.p100 += extractVideoMetric(row.videoP100WatchedActions)

        videoStats.set(vid, existing)
      }

      // Build result
      let results = videoRows.map((v) => {
        const stats = videoStats.get(v.videoId)
        const spend = stats?.spend ?? 0
        const impressions = stats?.impressions ?? 0
        const clicks = stats?.clicks ?? 0
        const revenue = stats?.revenue ?? 0
        const plays = stats?.plays ?? 0
        const p100 = stats?.p100 ?? 0

        return {
          videoId: v.videoId,
          title: v.title,
          length: v.length,
          sourceUrl: v.r2SourceUrl ?? v.sourceUrl,
          pictureUrl: v.r2PictureUrl ?? v.pictureUrl,
          spend,
          impressions,
          ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
          roas: spend > 0 ? revenue / spend : 0,
          completionRate: plays > 0 ? (p100 / plays) * 100 : 0,
        }
      })

      // Sort
      results.sort((a, b) => {
        const key = input.sortBy
        return (b[key] ?? 0) - (a[key] ?? 0)
      })

      return results
    }),

  /**
   * Video detail page data: metadata + aggregated insights + funnel.
   */
  getVideoDetail: protectedProcedure
    .input(
      z.object({
        videoId: z.string(),
        dateStart: z.string().optional(),
        dateEnd: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const tz = "Asia/Seoul" // TODO: accountId 추가 시 getAccountTimezone으로 교체
      const dateStart =
        input.dateStart ?? tzNow(tz).subtract(30, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? tzNow(tz).format('YYYY-MM-DD')

      // Video metadata
      const videoRows = await ctx.d1
        .select()
        .from(adVideos)
        .where(eq(adVideos.videoId, input.videoId))
        .limit(1)

      const rawVideo = videoRows[0]
      if (!rawVideo) {
        throw new TRPCError({ code: 'NOT_FOUND', message: `Video ${input.videoId} not found` })
      }
      // R2 URL 우선 매핑
      const video = { ...rawVideo, sourceUrl: rawVideo.r2SourceUrl ?? rawVideo.sourceUrl, pictureUrl: rawVideo.r2PictureUrl ?? rawVideo.pictureUrl }

      // Find ads using this video
      const creativeRows = await ctx.d1
        .select({ creativeId: adCreatives.creativeId })
        .from(adCreatives)
        .where(eq(adCreatives.videoId, input.videoId))

      const creativeIds = creativeRows.map((c) => c.creativeId)
      if (creativeIds.length === 0) {
        return {
          video,
          insights: {
            spend: 0,
            impressions: 0,
            clicks: 0,
            ctr: 0,
            roas: 0,
            conversions: 0,
          },
          funnel: {
            plays: 0,
            p25: 0,
            p50: 0,
            p75: 0,
            p100: 0,
            avgWatchTime: 0,
          },
        }
      }

      const adRows = await ctx.d1
        .select({ adId: ads.adId })
        .from(ads)
        .where(sql`${ads.creativeId} IN ${creativeIds}`)

      const adIds = adRows.map((a) => a.adId)
      if (adIds.length === 0) {
        return {
          video,
          insights: {
            spend: 0,
            impressions: 0,
            clicks: 0,
            ctr: 0,
            roas: 0,
            conversions: 0,
          },
          funnel: {
            plays: 0,
            p25: 0,
            p50: 0,
            p75: 0,
            p100: 0,
            avgWatchTime: 0,
          },
        }
      }

      // Aggregate insights
      const insightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${dateStart}`,
            sql`${dailyInsights.dateStart} <= ${dateEnd}`,
            sql`${dailyInsights.adId} IN ${adIds}`,
          ),
        )

      let totalSpend = 0
      let totalImpressions = 0
      let totalClicks = 0
      let totalRevenue = 0
      let totalConversions = 0
      let totalPlays = 0
      let totalP25 = 0
      let totalP50 = 0
      let totalP75 = 0
      let totalP100 = 0
      let totalAvgWatchTime = 0
      let watchTimeCount = 0

      for (const row of insightRows) {
        totalSpend += row.spend ?? 0
        totalImpressions += row.impressions ?? 0
        totalClicks += row.clicks ?? 0
        totalRevenue += extractActionValue(row.actionValues, 'omni_purchase')
        totalConversions += extractActionValue(row.actions, 'omni_purchase')
        totalPlays += extractVideoMetric(row.videoPlayActions)
        totalP25 += extractVideoMetric(row.videoP25WatchedActions)
        totalP50 += extractVideoMetric(row.videoP50WatchedActions)
        totalP75 += extractVideoMetric(row.videoP75WatchedActions)
        totalP100 += extractVideoMetric(row.videoP100WatchedActions)
        const avgWatch = extractVideoMetric(row.videoAvgTimeWatchedActions)
        if (avgWatch > 0) {
          totalAvgWatchTime += avgWatch
          watchTimeCount++
        }
      }

      return {
        video,
        insights: {
          spend: totalSpend,
          impressions: totalImpressions,
          clicks: totalClicks,
          ctr:
            totalImpressions > 0
              ? (totalClicks / totalImpressions) * 100
              : 0,
          roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
          conversions: totalConversions,
        },
        funnel: {
          plays: totalPlays,
          p25: totalP25,
          p50: totalP50,
          p75: totalP75,
          p100: totalP100,
          avgWatchTime:
            watchTimeCount > 0 ? totalAvgWatchTime / watchTimeCount : 0,
        },
      }
    }),

  /**
   * Video watch completion funnel for a specific video.
   */
  getVideoFunnel: protectedProcedure
    .input(
      z.object({
        videoId: z.string(),
        dateStart: z.string().optional(),
        dateEnd: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const tz = "Asia/Seoul" // TODO: accountId 추가 시 getAccountTimezone으로 교체
      const dateStart =
        input.dateStart ?? tzNow(tz).subtract(30, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? tzNow(tz).format('YYYY-MM-DD')

      // Resolve video -> ads
      const creativeRows = await ctx.d1
        .select({ creativeId: adCreatives.creativeId })
        .from(adCreatives)
        .where(eq(adCreatives.videoId, input.videoId))

      const creativeIds = creativeRows.map((c) => c.creativeId)
      if (creativeIds.length === 0) {
        return { plays: 0, p25: 0, p50: 0, p75: 0, p100: 0, avgWatchTime: 0 }
      }

      const adRows = await ctx.d1
        .select({ adId: ads.adId })
        .from(ads)
        .where(sql`${ads.creativeId} IN ${creativeIds}`)

      const adIds = adRows.map((a) => a.adId)
      if (adIds.length === 0) {
        return { plays: 0, p25: 0, p50: 0, p75: 0, p100: 0, avgWatchTime: 0 }
      }

      const insightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${dateStart}`,
            sql`${dailyInsights.dateStart} <= ${dateEnd}`,
            sql`${dailyInsights.adId} IN ${adIds}`,
          ),
        )

      let plays = 0
      let p25 = 0
      let p50 = 0
      let p75 = 0
      let p100 = 0
      let avgWatchTimeSum = 0
      let avgWatchTimeCount = 0

      for (const row of insightRows) {
        plays += extractVideoMetric(row.videoPlayActions)
        p25 += extractVideoMetric(row.videoP25WatchedActions)
        p50 += extractVideoMetric(row.videoP50WatchedActions)
        p75 += extractVideoMetric(row.videoP75WatchedActions)
        p100 += extractVideoMetric(row.videoP100WatchedActions)
        const avgWatch = extractVideoMetric(row.videoAvgTimeWatchedActions)
        if (avgWatch > 0) {
          avgWatchTimeSum += avgWatch
          avgWatchTimeCount++
        }
      }

      return {
        plays,
        p25,
        p50,
        p75,
        p100,
        avgWatchTime:
          avgWatchTimeCount > 0 ? avgWatchTimeSum / avgWatchTimeCount : 0,
      }
    }),

  /**
   * All ads using a specific video creative.
   * Returns ad performance data with campaign context.
   */
  getVideoAds: protectedProcedure
    .input(z.object({ videoId: z.string() }))
    .query(async ({ ctx, input }) => {
      const tz = "Asia/Seoul" // TODO: accountId 추가 시 getAccountTimezone으로 교체
      const last30 = tzNow(tz).subtract(30, 'day').format('YYYY-MM-DD')

      // Find ads via creatives
      const creativeRows = await ctx.d1
        .select({ creativeId: adCreatives.creativeId })
        .from(adCreatives)
        .where(eq(adCreatives.videoId, input.videoId))

      const creativeIds = creativeRows.map((c) => c.creativeId)
      if (creativeIds.length === 0) return []

      const adRows = await ctx.d1
        .select({
          adId: ads.adId,
          adName: ads.name,
          campaignId: ads.campaignId,
        })
        .from(ads)
        .where(sql`${ads.creativeId} IN ${creativeIds}`)

      if (adRows.length === 0) return []

      // Fetch campaign names
      const campaignIds = [
        ...new Set(adRows.map((a) => a.campaignId)),
      ]
      const campaignMap = new Map<string, string>()
      if (campaignIds.length > 0) {
        const cRows = await ctx.d1
          .select({ campaignId: campaigns.campaignId, name: campaigns.name })
          .from(campaigns)
          .where(sql`${campaigns.campaignId} IN ${campaignIds}`)
        for (const c of cRows) {
          campaignMap.set(c.campaignId, c.name)
        }
      }

      // Get insights per ad
      const adIds = adRows.map((a) => a.adId)
      const insightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${last30}`,
            sql`${dailyInsights.adId} IN ${adIds}`,
          ),
        )

      // Aggregate per ad
      const adStatsMap = new Map<
        string,
        { spend: number; impressions: number; clicks: number; revenue: number }
      >()
      for (const row of insightRows) {
        const aid = row.adId ?? ''
        const existing = adStatsMap.get(aid) ?? {
          spend: 0,
          impressions: 0,
          clicks: 0,
          revenue: 0,
        }
        existing.spend += row.spend ?? 0
        existing.impressions += row.impressions ?? 0
        existing.clicks += row.clicks ?? 0
        existing.revenue += extractActionValue(
          row.actionValues,
          'omni_purchase',
        )
        adStatsMap.set(aid, existing)
      }

      return adRows.map((a) => {
        const stats = adStatsMap.get(a.adId)
        const spend = stats?.spend ?? 0
        const impressions = stats?.impressions ?? 0
        const clicks = stats?.clicks ?? 0
        const revenue = stats?.revenue ?? 0
        return {
          adId: a.adId,
          adName: a.adName,
          campaignName: campaignMap.get(a.campaignId) ?? 'Unknown',
          spend,
          impressions,
          ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
          roas: spend > 0 ? revenue / spend : 0,
        }
      })
    }),

  /**
   * Ads with impressions — starts from daily_insights, enriches with ad/creative/video metadata.
   * Only returns ads that actually had impressions (no dead creatives).
   */
  listAllAds: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        dateStart: z.string().optional(),
        dateEnd: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const tz = await getAccountTimezone(ctx.d1, input.accountId)
      const dateStart =
        input.dateStart ?? tzNow(tz).subtract(7, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? tzNow(tz).format('YYYY-MM-DD')

      // 1. Start from insights — only ads with actual data
      const insightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${dateStart}`,
            sql`${dailyInsights.dateStart} <= ${dateEnd}`,
          ),
        )

      if (insightRows.length === 0) return []

      // 2. Aggregate per ad
      const statsMap = new Map<string, {
        spend: number; impressions: number; clicks: number; revenue: number; conversions: number
      }>()
      for (const row of insightRows) {
        const aid = row.adId ?? ''
        if (!aid) continue
        const existing = statsMap.get(aid) ?? {
          spend: 0, impressions: 0, clicks: 0, revenue: 0, conversions: 0,
        }
        existing.spend += row.spend ?? 0
        existing.impressions += row.impressions ?? 0
        existing.clicks += row.clicks ?? 0
        existing.revenue += extractActionValue(row.actionValues, 'omni_purchase')
        existing.conversions += extractActionValue(row.actions, 'omni_purchase')
        statsMap.set(aid, existing)
      }

      // 3. Fetch ad metadata only for ads with insights
      const adIds = [...statsMap.keys()]
      const adMap = new Map<string, {
        name: string; creativeId: string | null; effectiveStatus: string | null; adsetId: string | null; campaignId: string | null; createdTime: string | null
      }>()
      const adResults = await batchQuery(adIds, (batch) =>
        ctx.d1.select({
          adId: ads.adId, name: ads.name, creativeId: ads.creativeId, effectiveStatus: ads.effectiveStatus,
          adsetId: ads.adsetId, campaignId: ads.campaignId, createdTime: ads.createdTime,
        }).from(ads).where(sql`${ads.adId} IN ${batch}`),
      )
      for (const r of adResults) {
        adMap.set(r.adId, { name: r.name, creativeId: r.creativeId, effectiveStatus: r.effectiveStatus, adsetId: r.adsetId, campaignId: r.campaignId, createdTime: r.createdTime })
      }

      // 4. Fetch adset names
      const adsetIds = [...new Set([...adMap.values()].map((a) => a.adsetId).filter(Boolean))] as string[]
      const adsetMap = new Map<string, string>()
      const adsetResults = await batchQuery(adsetIds, (batch) =>
        ctx.d1.select({ adsetId: adsets.adsetId, name: adsets.name }).from(adsets).where(sql`${adsets.adsetId} IN ${batch}`),
      )
      for (const r of adsetResults) adsetMap.set(r.adsetId, r.name)

      // 5. Fetch campaign names
      const campaignIds = [...new Set([...adMap.values()].map((a) => a.campaignId).filter(Boolean))] as string[]
      const campaignMap = new Map<string, string>()
      const campaignResults = await batchQuery(campaignIds, (batch) =>
        ctx.d1.select({ campaignId: campaigns.campaignId, name: campaigns.name }).from(campaigns).where(sql`${campaigns.campaignId} IN ${batch}`),
      )
      for (const r of campaignResults) campaignMap.set(r.campaignId, r.name)

      // 6. Fetch creative info
      const creativeIds = [...new Set([...adMap.values()].map((a) => a.creativeId).filter(Boolean))] as string[]
      const creativeMap = new Map<string, { title: string | null; body: string | null; imageUrl: string | null; thumbnailUrl: string | null; r2ImageUrl: string | null; r2ThumbnailUrl: string | null; videoId: string | null }>()
      const creativeResults = await batchQuery(creativeIds, (batch) =>
        ctx.d1.select({ creativeId: adCreatives.creativeId, title: adCreatives.title, body: adCreatives.body, imageUrl: adCreatives.imageUrl, thumbnailUrl: adCreatives.thumbnailUrl, r2ImageUrl: adCreatives.r2ImageUrl, r2ThumbnailUrl: adCreatives.r2ThumbnailUrl, videoId: adCreatives.videoId }).from(adCreatives).where(sql`${adCreatives.creativeId} IN ${batch}`),
      )
      for (const r of creativeResults) {
        creativeMap.set(r.creativeId, { title: r.title, body: r.body, imageUrl: r.imageUrl, thumbnailUrl: r.thumbnailUrl, r2ImageUrl: r.r2ImageUrl, r2ThumbnailUrl: r.r2ThumbnailUrl, videoId: r.videoId })
      }

      // 7. Fetch video source URLs
      const videoIds = [...new Set([...creativeMap.values()].map((c) => c.videoId).filter(Boolean))] as string[]
      const videoMap = new Map<string, { sourceUrl: string | null; pictureUrl: string | null; r2SourceUrl: string | null; r2PictureUrl: string | null }>()
      const videoResults = await batchQuery(videoIds, (batch) =>
        ctx.d1.select({ videoId: adVideos.videoId, sourceUrl: adVideos.sourceUrl, pictureUrl: adVideos.pictureUrl, r2SourceUrl: adVideos.r2SourceUrl, r2PictureUrl: adVideos.r2PictureUrl }).from(adVideos).where(sql`${adVideos.videoId} IN ${batch}`),
      )
      for (const r of videoResults) {
        videoMap.set(r.videoId, { sourceUrl: r.sourceUrl, pictureUrl: r.pictureUrl, r2SourceUrl: r.r2SourceUrl, r2PictureUrl: r.r2PictureUrl })
      }

      // 8. Build result — only ads with impressions AND existing in ads table
      return adIds.filter((adId) => adMap.has(adId)).map((adId) => {
        const stats = statsMap.get(adId)!
        const ad = adMap.get(adId)!
        const creative = ad?.creativeId ? creativeMap.get(ad.creativeId) : null
        const video = creative?.videoId ? videoMap.get(creative.videoId) : null
        const isVideo = !!creative?.videoId

        const displayName = creative?.title?.trim()
          || creative?.body?.trim()?.split('\n')[0]
          || ad.name
          || 'Unknown'

        return {
          adId,
          name: displayName,
          type: isVideo ? 'video' as const : 'image' as const,
          thumbnailUrl: creative?.r2ImageUrl ?? creative?.imageUrl ?? video?.r2PictureUrl ?? video?.pictureUrl ?? creative?.r2ThumbnailUrl ?? creative?.thumbnailUrl ?? '',
          videoId: creative?.videoId ?? null,
          videoSourceUrl: video?.r2SourceUrl ?? video?.sourceUrl ?? null,
          adsetName: ad?.adsetId ? adsetMap.get(ad.adsetId) ?? '' : '',
          campaignId: ad?.campaignId ?? null,
          campaignName: ad?.campaignId ? campaignMap.get(ad.campaignId) ?? '' : '',
          impressions: stats.impressions,
          linkClicks: stats.clicks,
          spend: stats.spend,
          ctr: stats.impressions > 0 ? (stats.clicks / stats.impressions) * 100 : 0,
          cpc: stats.clicks > 0 ? stats.spend / stats.clicks : 0,
          cpm: stats.impressions > 0 ? (stats.spend / stats.impressions) * 1000 : 0,
          roas: stats.spend > 0 ? stats.revenue / stats.spend : 0,
          conversions: stats.conversions,
          createdTime: ad?.createdTime ?? null,
          effectiveStatus: ad?.effectiveStatus ?? null,
        }
      })
    }),

  /**
   * Full ad detail for the side panel.
   * Returns ad metadata + aggregated metrics + video funnel + 7-day trend.
   */
  getAdDetail: protectedProcedure
    .input(
      z.object({
        adId: z.string(),
        dateStart: z.string().optional(),
        dateEnd: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const tz = "Asia/Seoul" // TODO: accountId 추가 시 getAccountTimezone으로 교체
      const dateStart =
        input.dateStart ?? tzNow(tz).subtract(30, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? tzNow(tz).format('YYYY-MM-DD')
      const trendStart = tzNow(tz).subtract(7, 'day').format('YYYY-MM-DD')

      // Ad metadata
      const adRow = (await ctx.d1
        .select()
        .from(ads)
        .where(eq(ads.adId, input.adId))
        .limit(1))[0]
      if (!adRow) throw new TRPCError({ code: 'NOT_FOUND', message: `Ad ${input.adId} not found` })

      // Creative + video
      const creative = adRow.creativeId
        ? (await ctx.d1
            .select()
            .from(adCreatives)
            .where(eq(adCreatives.creativeId, adRow.creativeId))
            .limit(1))[0]
        : null

      const video = creative?.videoId
        ? (await ctx.d1
            .select()
            .from(adVideos)
            .where(eq(adVideos.videoId, creative.videoId))
            .limit(1))[0]
        : null

      // Adset + campaign names
      const adsetRow = adRow.adsetId
        ? (await ctx.d1.select({ name: adsets.name }).from(adsets).where(eq(adsets.adsetId, adRow.adsetId)).limit(1))[0]
        : null
      const campaignRow = adRow.campaignId
        ? (await ctx.d1.select({ name: campaigns.name, objective: campaigns.objective }).from(campaigns).where(eq(campaigns.campaignId, adRow.campaignId)).limit(1))[0]
        : null
      const adsetDetail = adRow.adsetId
        ? (await ctx.d1.select({ optimizationGoal: adsets.optimizationGoal }).from(adsets).where(eq(adsets.adsetId, adRow.adsetId)).limit(1))[0]
        : null

      // Aggregate insights
      const insightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.adId, input.adId),
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${dateStart}`,
            sql`${dailyInsights.dateStart} <= ${dateEnd}`,
          ),
        )

      let totalSpend = 0, totalImpressions = 0, totalClicks = 0
      let totalConversions = 0, totalRevenue = 0
      let totalReach = 0, totalPlays = 0
      let totalP25 = 0, totalP50 = 0, totalP75 = 0, totalP100 = 0
      let avgWatchSum = 0, avgWatchCount = 0
      let totalEngagement = 0, totalCostPerThruplay = 0, thruplayCount = 0

      for (const row of insightRows) {
        totalSpend += row.spend ?? 0
        totalImpressions += row.impressions ?? 0
        totalClicks += row.clicks ?? 0
        totalReach += row.reach ?? 0
        totalConversions += extractActionValue(row.actions, 'omni_purchase')
        totalRevenue += extractActionValue(row.actionValues, 'omni_purchase')
        totalPlays += extractVideoMetric(row.videoPlayActions)
        totalP25 += extractVideoMetric(row.videoP25WatchedActions)
        totalP50 += extractVideoMetric(row.videoP50WatchedActions)
        totalP75 += extractVideoMetric(row.videoP75WatchedActions)
        totalP100 += extractVideoMetric(row.videoP100WatchedActions)
        totalEngagement += row.inlinePostEngagement ?? 0
        const avgW = extractVideoMetric(row.videoAvgTimeWatchedActions)
        if (avgW > 0) { avgWatchSum += avgW; avgWatchCount++ }
        const cpt = extractVideoMetric(row.costPerThruplay)
        if (cpt > 0) { totalCostPerThruplay += cpt; thruplayCount++ }
      }

      // Daily trend (선택 기간 전체)
      const trendMap = new Map<string, {
        impressions: number; reach: number; linkClicks: number; spend: number; conversions: number; revenue: number
      }>()
      for (const row of insightRows) {
        const d = row.dateStart
        const existing = trendMap.get(d) ?? { impressions: 0, reach: 0, linkClicks: 0, spend: 0, conversions: 0, revenue: 0 }
        existing.impressions += row.impressions ?? 0
        existing.reach += row.reach ?? 0
        existing.linkClicks += row.clicks ?? 0
        existing.spend += row.spend ?? 0
        existing.conversions += extractActionValue(row.actions, 'omni_purchase')
        existing.revenue += extractActionValue(row.actionValues, 'omni_purchase')
        trendMap.set(d, existing)
      }
      const dailyTrend = [...trendMap.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, stats]) => ({ date, ...stats }))

      const isVideo = !!creative?.videoId
      const frequency = totalReach > 0 ? totalImpressions / totalReach : 0

      return {
        id: adRow.adId,
        name: adRow.name,
        type: isVideo ? 'video' as const : 'image' as const,
        thumbnailUrl: creative?.r2ImageUrl ?? creative?.r2ThumbnailUrl ?? video?.r2PictureUrl ?? creative?.imageUrl ?? video?.pictureUrl ?? creative?.thumbnailUrl ?? '',
        videoSourceUrl: video?.r2SourceUrl ?? video?.sourceUrl ?? undefined,
        campaignName: campaignRow?.name ?? '',
        adsetName: adsetRow?.name ?? '',
        title: creative?.title ?? undefined,
        body: creative?.body ?? undefined,
        callToAction: creative?.callToActionType ?? undefined,
        linkUrl: creative?.linkUrl ?? extractLinkFromSpec(creative?.objectStorySpec) ?? undefined,
        impressions: totalImpressions,
        ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
        linkClicks: totalClicks,
        cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
        spend: totalSpend,
        cpm: totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0,
        reach: totalReach || undefined,
        frequency: frequency || undefined,
        conversions: totalConversions,
        roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
        videoPlays: totalPlays || undefined,
        videoP25: totalP25 || undefined,
        videoP50: totalP50 || undefined,
        videoP75: totalP75 || undefined,
        videoP100: totalP100 || undefined,
        avgWatchTime: avgWatchCount > 0 ? avgWatchSum / avgWatchCount : undefined,
        costPerThruplay: thruplayCount > 0 ? totalCostPerThruplay / thruplayCount : undefined,
        engagement: totalEngagement || undefined,
        effectiveStatus: adRow.effectiveStatus ?? undefined,
        createdTime: adRow.createdTime ?? undefined,
        videoLength: video?.length ?? undefined,
        objective: campaignRow?.objective ?? undefined,
        optimizationGoal: adsetDetail?.optimizationGoal ?? undefined,
        dailyTrend: dailyTrend.length > 0 ? dailyTrend : undefined,
      }
    }),

  /**
   * Daily trend for a specific video's performance.
   */
  getVideoTrend: protectedProcedure
    .input(
      z.object({
        videoId: z.string(),
        dateStart: z.string(),
        dateEnd: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      // Resolve video -> ad IDs
      const creativeRows = await ctx.d1
        .select({ creativeId: adCreatives.creativeId })
        .from(adCreatives)
        .where(eq(adCreatives.videoId, input.videoId))

      const creativeIds = creativeRows.map((c) => c.creativeId)
      if (creativeIds.length === 0) return []

      const adRows = await ctx.d1
        .select({ adId: ads.adId })
        .from(ads)
        .where(sql`${ads.creativeId} IN ${creativeIds}`)

      const adIds = adRows.map((a) => a.adId)
      if (adIds.length === 0) return []

      const insightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${input.dateStart}`,
            sql`${dailyInsights.dateStart} <= ${input.dateEnd}`,
            sql`${dailyInsights.adId} IN ${adIds}`,
          ),
        )
        .orderBy(dailyInsights.dateStart)

      // Group by date
      const dateMap = new Map<
        string,
        { plays: number; p100: number; spend: number }
      >()

      for (const row of insightRows) {
        const date = row.dateStart
        const existing = dateMap.get(date) ?? {
          plays: 0,
          p100: 0,
          spend: 0,
        }
        existing.plays += extractVideoMetric(row.videoPlayActions)
        existing.p100 += extractVideoMetric(row.videoP100WatchedActions)
        existing.spend += row.spend ?? 0
        dateMap.set(date, existing)
      }

      return [...dateMap.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, stats]) => ({
          date,
          plays: stats.plays,
          completionRate:
            stats.plays > 0 ? (stats.p100 / stats.plays) * 100 : 0,
          spend: stats.spend,
        }))
    }),
})
