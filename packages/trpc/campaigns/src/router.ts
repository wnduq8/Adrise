import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import { eq, and, sql, desc, asc, sum } from 'drizzle-orm'
import dayjs from 'dayjs'
import type { D1Client } from '@egnis/infra-d1'
import {
  campaigns,
  adsets,
  ads,
  adCreatives,
  dailyInsights,
} from '@egnis/infra-d1'

/**
 * tRPC router for campaign management and insights.
 * Provides campaign listing, detail views, and performance trends.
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

/** @see docs/api.md — extract ROAS from purchase_roas JSON */
function extractRoas(roasJson: string | null): number {
  if (!roasJson) return 0
  try {
    const entries = JSON.parse(roasJson) as Array<{
      action_type: string
      value: string
    }>
    const found = entries.find(
      (e) =>
        e.action_type === 'omni_purchase' ||
        e.action_type === 'offsite_conversion.fb_pixel_purchase',
    )
    return found ? parseFloat(found.value) : 0
  } catch {
    return 0
  }
}

const sortBySchema = z
  .enum(['spend', 'impressions', 'clicks', 'ctr', 'roas', 'name'])
  .optional()
  .default('spend')

export const campaignsRouter = t.router({
  /**
   * Campaign list with aggregated insights for a date range.
   * Supports filtering by status and sorting.
   */
  list: t.procedure
    .input(
      z.object({
        accountId: z.string(),
        dateStart: z.string(),
        dateEnd: z.string(),
        status: z.string().optional(),
        sortBy: sortBySchema,
        order: z.enum(['asc', 'desc']).optional().default('desc'),
        limit: z.number().min(1).max(100).optional().default(50),
        offset: z.number().min(0).optional().default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      // Fetch campaigns for this account
      const campaignConditions = [eq(campaigns.accountId, input.accountId)]
      if (input.status) {
        campaignConditions.push(
          eq(campaigns.effectiveStatus, input.status),
        )
      }

      const campaignRows = await ctx.d1
        .select()
        .from(campaigns)
        .where(and(...campaignConditions))

      // Aggregate insights per campaign
      const insightRows = await ctx.d1
        .select({
          campaignId: dailyInsights.campaignId,
          totalSpend: sum(dailyInsights.spend).mapWith(Number),
          totalImpressions: sum(dailyInsights.impressions).mapWith(Number),
          totalClicks: sum(dailyInsights.clicks).mapWith(Number),
        })
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'campaign'),
            sql`${dailyInsights.dateStart} >= ${input.dateStart}`,
            sql`${dailyInsights.dateStart} <= ${input.dateEnd}`,
          ),
        )
        .groupBy(dailyInsights.campaignId)

      const insightMap = new Map(
        insightRows.map((r) => [r.campaignId, r]),
      )

      // Get ROAS per campaign from raw rows
      const rawInsights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'campaign'),
            sql`${dailyInsights.dateStart} >= ${input.dateStart}`,
            sql`${dailyInsights.dateStart} <= ${input.dateEnd}`,
          ),
        )

      const revenueMap = new Map<string, number>()
      const spendMapForRoas = new Map<string, number>()
      for (const row of rawInsights) {
        const cid = row.campaignId ?? ''
        const revenue = extractActionValue(row.actionValues, 'omni_purchase')
        revenueMap.set(cid, (revenueMap.get(cid) ?? 0) + revenue)
        spendMapForRoas.set(
          cid,
          (spendMapForRoas.get(cid) ?? 0) + (row.spend ?? 0),
        )
      }

      // Merge campaigns with insights
      let results = campaignRows.map((c) => {
        const insight = insightMap.get(c.campaignId)
        const spend = insight?.totalSpend ?? 0
        const impressions = insight?.totalImpressions ?? 0
        const clicks = insight?.totalClicks ?? 0
        const rev = revenueMap.get(c.campaignId) ?? 0
        const sp = spendMapForRoas.get(c.campaignId) ?? 0

        return {
          campaignId: c.campaignId,
          name: c.name,
          status: c.status,
          effectiveStatus: c.effectiveStatus,
          objective: c.objective,
          dailyBudget: c.dailyBudget,
          lifetimeBudget: c.lifetimeBudget,
          budgetRemaining: c.budgetRemaining,
          spend,
          impressions,
          clicks,
          ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
          roas: sp > 0 ? rev / sp : 0,
          startTime: c.startTime,
          stopTime: c.stopTime,
        }
      })

      // Sort
      const sortKey = input.sortBy
      results.sort((a, b) => {
        let cmp: number
        if (sortKey === 'name') {
          cmp = a.name.localeCompare(b.name)
        } else {
          cmp = (a[sortKey] ?? 0) - (b[sortKey] ?? 0)
        }
        return input.order === 'desc' ? -cmp : cmp
      })

      const total = results.length
      results = results.slice(input.offset, input.offset + input.limit)

      return { items: results, total }
    }),

  /**
   * Campaign detail with child adsets and ads.
   * Includes creative thumbnail for each ad.
   */
  getById: t.procedure
    .input(z.object({ campaignId: z.string() }))
    .query(async ({ ctx, input }) => {
      // Campaign
      const campaignRows = await ctx.d1
        .select()
        .from(campaigns)
        .where(eq(campaigns.campaignId, input.campaignId))
        .limit(1)

      const campaign = campaignRows[0]
      if (!campaign) {
        throw new Error(`Campaign ${input.campaignId} not found`)
      }

      // Adsets
      const adsetRows = await ctx.d1
        .select()
        .from(adsets)
        .where(eq(adsets.campaignId, input.campaignId))

      // Ads with creative thumbnails
      const adRows = await ctx.d1
        .select({
          adId: ads.adId,
          adName: ads.name,
          status: ads.status,
          effectiveStatus: ads.effectiveStatus,
          adsetId: ads.adsetId,
          creativeId: ads.creativeId,
          thumbnailUrl: adCreatives.thumbnailUrl,
          creativeName: adCreatives.name,
          creativeTitle: adCreatives.title,
          creativeBody: adCreatives.body,
          imageUrl: adCreatives.imageUrl,
          videoId: adCreatives.videoId,
        })
        .from(ads)
        .leftJoin(adCreatives, eq(ads.creativeId, adCreatives.creativeId))
        .where(eq(ads.campaignId, input.campaignId))

      return {
        campaign,
        adsets: adsetRows,
        ads: adRows.map((a) => ({
          adId: a.adId,
          name: a.adName,
          status: a.status,
          effectiveStatus: a.effectiveStatus,
          adsetId: a.adsetId,
          creativeId: a.creativeId,
          creative: {
            name: a.creativeName,
            title: a.creativeTitle,
            body: a.creativeBody,
            thumbnailUrl: a.thumbnailUrl,
            imageUrl: a.imageUrl,
            videoId: a.videoId,
          },
        })),
      }
    }),

  /**
   * Daily insight trend for a specific campaign.
   */
  getInsightsTrend: t.procedure
    .input(
      z.object({
        campaignId: z.string(),
        dateStart: z.string(),
        dateEnd: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const rows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.campaignId, input.campaignId),
            eq(dailyInsights.level, 'campaign'),
            sql`${dailyInsights.dateStart} >= ${input.dateStart}`,
            sql`${dailyInsights.dateStart} <= ${input.dateEnd}`,
          ),
        )
        .orderBy(dailyInsights.dateStart)

      return rows.map((row) => ({
        date: row.dateStart,
        spend: row.spend ?? 0,
        impressions: row.impressions ?? 0,
        clicks: row.clicks ?? 0,
        conversions: extractActionValue(row.actions, 'omni_purchase'),
        roas: extractRoas(row.purchaseRoas),
        ctr: row.ctr ?? 0,
        cpc: row.cpc ?? 0,
        cpm: row.cpm ?? 0,
      }))
    }),
})
