import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import { eq, and, sql, desc, sum } from 'drizzle-orm'
import dayjs from 'dayjs'
import type { D1Client } from '@egnis/infra-d1'
import {
  todaySpend,
  dailyInsights,
  campaigns,
  ads,
  adCreatives,
} from '@egnis/infra-d1'

/**
 * tRPC router for the main dashboard overview.
 * Provides KPI cards, daily trends, campaign share, and top performers.
 * @see docs/api.md
 */

interface Context {
  d1: D1Client
}

const t = initTRPC.context<Context>().create()

/** @see docs/api.md — extract numeric value from Meta actions JSON array */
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

/** @see docs/api.md — extract ROAS from purchase_roas JSON array */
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

export const dashboardRouter = t.router({
  /**
   * Today vs yesterday KPIs with percentage change.
   * Uses today_spend for real-time today data, daily_insights for yesterday.
   */
  getKpiCards: t.procedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const today = dayjs().format('YYYY-MM-DD')
      const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

      // Today totals from today_spend
      const todayRows = await ctx.d1
        .select({
          totalSpend: sum(todaySpend.spend).mapWith(Number),
          totalImpressions: sum(todaySpend.impressions).mapWith(Number),
          totalClicks: sum(todaySpend.clicks).mapWith(Number),
        })
        .from(todaySpend)
        .where(eq(todaySpend.accountId, input.accountId))

      const todayData = todayRows[0] ?? {
        totalSpend: 0,
        totalImpressions: 0,
        totalClicks: 0,
      }

      // Yesterday from daily_insights at account level
      const yesterdayRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'account'),
            eq(dailyInsights.dateStart, yesterday),
          ),
        )

      const yd = yesterdayRows[0]
      const yesterdaySpend = yd?.spend ?? 0
      const yesterdayImpressions = yd?.impressions ?? 0
      const yesterdayClicks = yd?.clicks ?? 0
      const yesterdayConversions = extractActionValue(
        yd?.actions ?? null,
        'omni_purchase',
      )
      const yesterdayRoas = extractRoas(yd?.purchaseRoas ?? null)

      // Today conversions: sum from ad-level today insights (same day)
      const todayInsightRows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'account'),
            eq(dailyInsights.dateStart, today),
          ),
        )

      const todayInsight = todayInsightRows[0]
      const todayConversions = extractActionValue(
        todayInsight?.actions ?? null,
        'omni_purchase',
      )
      const todayRoas = extractRoas(todayInsight?.purchaseRoas ?? null)

      const pctChange = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0
        return ((current - previous) / previous) * 100
      }

      return {
        todaySpend: todayData.totalSpend ?? 0,
        yesterdaySpend,
        spendChange: pctChange(todayData.totalSpend ?? 0, yesterdaySpend),
        todayImpressions: todayData.totalImpressions ?? 0,
        yesterdayImpressions,
        impressionsChange: pctChange(
          todayData.totalImpressions ?? 0,
          yesterdayImpressions,
        ),
        todayClicks: todayData.totalClicks ?? 0,
        yesterdayClicks,
        clicksChange: pctChange(todayData.totalClicks ?? 0, yesterdayClicks),
        todayConversions,
        yesterdayConversions,
        conversionsChange: pctChange(todayConversions, yesterdayConversions),
        todayRoas,
        yesterdayRoas,
        roasChange: pctChange(todayRoas, yesterdayRoas),
      }
    }),

  /**
   * 30-day (configurable) daily trend for spend, impressions, clicks, conversions.
   * Uses account-level daily_insights.
   */
  getDailyTrend: t.procedure
    .input(
      z.object({
        accountId: z.string(),
        days: z.number().min(1).max(365).optional().default(30),
      }),
    )
    .query(async ({ ctx, input }) => {
      const startDate = dayjs()
        .subtract(input.days, 'day')
        .format('YYYY-MM-DD')

      const rows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'account'),
            sql`${dailyInsights.dateStart} >= ${startDate}`,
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
      }))
    }),

  /**
   * Campaign spend distribution for a date range.
   * Groups campaign-level insights by campaign, returns spend share.
   */
  getCampaignShare: t.procedure
    .input(
      z.object({
        accountId: z.string(),
        dateStart: z.string(),
        dateEnd: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const rows = await ctx.d1
        .select({
          campaignId: dailyInsights.campaignId,
          totalSpend: sum(dailyInsights.spend).mapWith(Number),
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
        .orderBy(desc(sum(dailyInsights.spend)))

      const totalSpend = rows.reduce((s, r) => s + (r.totalSpend ?? 0), 0)

      // Fetch campaign names
      const campaignIds = rows
        .map((r) => r.campaignId)
        .filter((id): id is string => id !== null)
      const campaignMap = new Map<string, string>()

      if (campaignIds.length > 0) {
        const campaignRows = await ctx.d1
          .select({ campaignId: campaigns.campaignId, name: campaigns.name })
          .from(campaigns)
          .where(sql`${campaigns.campaignId} IN ${campaignIds}`)
        for (const c of campaignRows) {
          campaignMap.set(c.campaignId, c.name)
        }
      }

      return rows.map((row) => ({
        campaignId: row.campaignId,
        campaignName: campaignMap.get(row.campaignId ?? '') ?? 'Unknown',
        spend: row.totalSpend ?? 0,
        percentage:
          totalSpend > 0
            ? ((row.totalSpend ?? 0) / totalSpend) * 100
            : 0,
      }))
    }),

  /**
   * Top campaigns by spend for today (from today_spend).
   * Falls back to recent daily_insights if today_spend is empty.
   */
  getTopCampaigns: t.procedure
    .input(
      z.object({
        accountId: z.string(),
        limit: z.number().min(1).max(50).optional().default(5),
      }),
    )
    .query(async ({ ctx, input }) => {
      const last7 = dayjs().subtract(7, 'day').format('YYYY-MM-DD')

      const rows = await ctx.d1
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
            sql`${dailyInsights.dateStart} >= ${last7}`,
          ),
        )
        .groupBy(dailyInsights.campaignId)
        .orderBy(desc(sum(dailyInsights.spend)))
        .limit(input.limit)

      // Fetch full rows for ROAS calculation (need JSON fields)
      const campaignIds = rows
        .map((r) => r.campaignId)
        .filter((id): id is string => id !== null)

      // Get campaign names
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

      // Get ROAS by aggregating the raw rows per campaign
      const roasMap = new Map<string, number>()
      if (campaignIds.length > 0) {
        const insightRows = await ctx.d1
          .select()
          .from(dailyInsights)
          .where(
            and(
              eq(dailyInsights.accountId, input.accountId),
              eq(dailyInsights.level, 'campaign'),
              sql`${dailyInsights.dateStart} >= ${last7}`,
              sql`${dailyInsights.campaignId} IN ${campaignIds}`,
            ),
          )

        // Aggregate ROAS as revenue/spend per campaign
        const revenueMap = new Map<string, number>()
        const spendMap = new Map<string, number>()
        for (const row of insightRows) {
          const cid = row.campaignId ?? ''
          const revenue = extractActionValue(row.actionValues, 'omni_purchase')
          revenueMap.set(cid, (revenueMap.get(cid) ?? 0) + revenue)
          spendMap.set(cid, (spendMap.get(cid) ?? 0) + (row.spend ?? 0))
        }
        for (const cid of campaignIds) {
          const rev = revenueMap.get(cid) ?? 0
          const sp = spendMap.get(cid) ?? 0
          roasMap.set(cid, sp > 0 ? rev / sp : 0)
        }
      }

      return rows.map((row) => {
        const imp = row.totalImpressions ?? 0
        const clicks = row.totalClicks ?? 0
        return {
          campaignId: row.campaignId,
          name: campaignMap.get(row.campaignId ?? '') ?? 'Unknown',
          spend: row.totalSpend ?? 0,
          impressions: imp,
          clicks,
          ctr: imp > 0 ? (clicks / imp) * 100 : 0,
          roas: roasMap.get(row.campaignId ?? '') ?? 0,
        }
      })
    }),

  /**
   * Top creatives by CTR (last 7 days).
   * Joins ads -> ad_creatives -> daily_insights.
   */
  getTopCreatives: t.procedure
    .input(
      z.object({
        accountId: z.string(),
        limit: z.number().min(1).max(50).optional().default(5),
      }),
    )
    .query(async ({ ctx, input }) => {
      const last7 = dayjs().subtract(7, 'day').format('YYYY-MM-DD')

      // Aggregate ad-level insights
      const rows = await ctx.d1
        .select({
          adId: dailyInsights.adId,
          totalSpend: sum(dailyInsights.spend).mapWith(Number),
          totalImpressions: sum(dailyInsights.impressions).mapWith(Number),
          totalClicks: sum(dailyInsights.clicks).mapWith(Number),
        })
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${last7}`,
          ),
        )
        .groupBy(dailyInsights.adId)

      // Calculate CTR and sort
      const withCtr = rows
        .map((r) => ({
          ...r,
          ctr:
            (r.totalImpressions ?? 0) > 0
              ? ((r.totalClicks ?? 0) / (r.totalImpressions ?? 0)) * 100
              : 0,
        }))
        .sort((a, b) => b.ctr - a.ctr)
        .slice(0, input.limit)

      const adIds = withCtr
        .map((r) => r.adId)
        .filter((id): id is string => id !== null)

      // Fetch ad name + creative thumbnail
      const adMap = new Map<
        string,
        { name: string; thumbnailUrl: string | null }
      >()
      if (adIds.length > 0) {
        const adRows = await ctx.d1
          .select({
            adId: ads.adId,
            adName: ads.name,
            thumbnailUrl: adCreatives.thumbnailUrl,
          })
          .from(ads)
          .leftJoin(adCreatives, eq(ads.creativeId, adCreatives.creativeId))
          .where(sql`${ads.adId} IN ${adIds}`)
        for (const a of adRows) {
          adMap.set(a.adId, {
            name: a.adName,
            thumbnailUrl: a.thumbnailUrl,
          })
        }
      }

      // Get ROAS per ad
      const roasMap = new Map<string, number>()
      if (adIds.length > 0) {
        const insightRows = await ctx.d1
          .select()
          .from(dailyInsights)
          .where(
            and(
              eq(dailyInsights.accountId, input.accountId),
              eq(dailyInsights.level, 'ad'),
              sql`${dailyInsights.dateStart} >= ${last7}`,
              sql`${dailyInsights.adId} IN ${adIds}`,
            ),
          )
        const revenueMap = new Map<string, number>()
        const spendMap = new Map<string, number>()
        for (const row of insightRows) {
          const aid = row.adId ?? ''
          const revenue = extractActionValue(row.actionValues, 'omni_purchase')
          revenueMap.set(aid, (revenueMap.get(aid) ?? 0) + revenue)
          spendMap.set(aid, (spendMap.get(aid) ?? 0) + (row.spend ?? 0))
        }
        for (const aid of adIds) {
          const rev = revenueMap.get(aid) ?? 0
          const sp = spendMap.get(aid) ?? 0
          roasMap.set(aid, sp > 0 ? rev / sp : 0)
        }
      }

      return withCtr.map((row) => {
        const info = adMap.get(row.adId ?? '')
        const spend = row.totalSpend ?? 0
        const clicks = row.totalClicks ?? 0
        return {
          adId: row.adId,
          name: info?.name ?? 'Unknown',
          thumbnailUrl: info?.thumbnailUrl ?? null,
          spend,
          ctr: row.ctr,
          cpc: clicks > 0 ? spend / clicks : 0,
          roas: roasMap.get(row.adId ?? '') ?? 0,
        }
      })
    }),
})
