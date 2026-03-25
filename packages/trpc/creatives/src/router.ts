import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import { eq, and, sql, desc, sum } from 'drizzle-orm'
import dayjs from 'dayjs'
import type { D1Client } from '@egnis/infra-d1'
import {
  adVideos,
  adCreatives,
  ads,
  campaigns,
  dailyInsights,
} from '@egnis/infra-d1'

/**
 * tRPC router for creative/video management and performance analysis.
 * Provides video grid, detail, funnel, and trend views.
 * @see docs/api.md
 */

interface Context {
  d1: D1Client
}

const t = initTRPC.context<Context>().create()

/** @see docs/api.md — extract action value from Meta JSON array */
function extractActionValue(
  actionsJson: string | null,
  actionType: string,
): number {
  if (!actionsJson) return 0
  try {
    const actions = JSON.parse(actionsJson) as Array<{
      action_type: string
      value: string
    }>
    const found = actions.find((a) => a.action_type === actionType)
    return found ? parseFloat(found.value) : 0
  } catch {
    return 0
  }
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

export const creativesRouter = t.router({
  /**
   * Video grid data for creative library.
   * Joins ad_videos -> ad_creatives -> ads -> daily_insights.
   * Supports sorting by spend, ctr, roas, completionRate.
   */
  listVideos: t.procedure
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
      const dateStart =
        input.dateStart ?? dayjs().subtract(30, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? dayjs().format('YYYY-MM-DD')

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
          sourceUrl: v.sourceUrl,
          pictureUrl: v.pictureUrl,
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
          sourceUrl: v.sourceUrl,
          pictureUrl: v.pictureUrl,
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
          sourceUrl: v.sourceUrl,
          pictureUrl: v.pictureUrl,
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
  getVideoDetail: t.procedure
    .input(
      z.object({
        videoId: z.string(),
        dateStart: z.string().optional(),
        dateEnd: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const dateStart =
        input.dateStart ?? dayjs().subtract(30, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? dayjs().format('YYYY-MM-DD')

      // Video metadata
      const videoRows = await ctx.d1
        .select()
        .from(adVideos)
        .where(eq(adVideos.videoId, input.videoId))
        .limit(1)

      const video = videoRows[0]
      if (!video) {
        throw new Error(`Video ${input.videoId} not found`)
      }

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
  getVideoFunnel: t.procedure
    .input(
      z.object({
        videoId: z.string(),
        dateStart: z.string().optional(),
        dateEnd: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const dateStart =
        input.dateStart ?? dayjs().subtract(30, 'day').format('YYYY-MM-DD')
      const dateEnd = input.dateEnd ?? dayjs().format('YYYY-MM-DD')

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
  getVideoAds: t.procedure
    .input(z.object({ videoId: z.string() }))
    .query(async ({ ctx, input }) => {
      const last30 = dayjs().subtract(30, 'day').format('YYYY-MM-DD')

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
   * Daily trend for a specific video's performance.
   */
  getVideoTrend: t.procedure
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
