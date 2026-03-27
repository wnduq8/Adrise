import { z } from 'zod'
import { eq, and, sql, desc, sum } from 'drizzle-orm'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
dayjs.extend(utc)
dayjs.extend(timezone)
import type { D1Client } from '@egnis/infra-d1'
import {
  todaySpend,
  dailyInsights,
  campaigns,
  ads,
  adCreatives,
  metaAdAccounts,
} from '@egnis/infra-d1'

async function getAccountTz(d1: D1Client, accountId: string): Promise<string> {
  const row = (await d1.select({ tz: metaAdAccounts.timezoneName }).from(metaAdAccounts).where(eq(metaAdAccounts.accountId, accountId)).limit(1))[0]
  return row?.tz ?? 'Asia/Seoul'
}
import { router, protectedProcedure } from '@egnis/trpc-context'

/**
 * tRPC router for the main dashboard overview.
 * Provides KPI cards, daily trends, campaign share, and top performers.
 * @see docs/api.md
 */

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

/** D1 has a 100 bound parameter limit. Batch IN queries. */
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

export const dashboardRouter = router({
  /**
   * Returns distinct dates that have insights data for the given account.
   * Used by DateRangePicker to highlight available dates in the calendar.
   * Lightweight query — uses idx_di_account index.
   */
  getAvailableDates: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.d1
        .select({ date: dailyInsights.dateStart })
        .from(dailyInsights)
        .where(eq(dailyInsights.accountId, input.accountId))
        .groupBy(dailyInsights.dateStart)
        .orderBy(dailyInsights.dateStart)

      return rows.map((r) => r.date)
    }),

  /**
   * Today vs yesterday KPIs with percentage change.
   * Uses today_spend for real-time today data, daily_insights for yesterday.
   */
  /**
   * Campaign IDs that have spend today (from today_spend).
   * Used to identify currently running ads.
   */
  getTodayActiveCampaigns: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.d1
        .select({ campaignId: todaySpend.campaignId })
        .from(todaySpend)
        .where(eq(todaySpend.accountId, input.accountId))

      return rows.map((r) => r.campaignId)
    }),

  /**
   * 30-day (configurable) daily trend for spend, impressions, clicks, conversions.
   * Uses account-level daily_insights.
   */
  getDailyTrend: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        dateStart: z.string(),
        dateEnd: z.string(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const startDate = input.dateStart
      const endDate = input.dateEnd

      // Try account-level first
      let rows = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'account'),
            sql`${dailyInsights.dateStart} >= ${startDate}`,
            sql`${dailyInsights.dateStart} <= ${endDate}`,
          ),
        )
        .orderBy(dailyInsights.dateStart)

      // Fallback: aggregate lower-level data by date if no account-level data
      if (rows.length === 0) {
        // Try campaign level, then ad level
        for (const fallbackLevel of ['ad', 'campaign'] as const) {
          const fallbackRows = await ctx.d1
            .select()
            .from(dailyInsights)
            .where(
              and(
                eq(dailyInsights.accountId, input.accountId),
                eq(dailyInsights.level, fallbackLevel),
                sql`${dailyInsights.dateStart} >= ${startDate}`,
                sql`${dailyInsights.dateStart} <= ${endDate}`,
              ),
            )
            .orderBy(dailyInsights.dateStart)

          if (fallbackRows.length === 0) continue

          // Group by date to avoid double-counting
          const dateMap = new Map<string, {
            spend: number; impressions: number; clicks: number; conversions: number; revenue: number
            adIds: Set<string>
          }>()
          for (const row of fallbackRows) {
            const d = row.dateStart
            const key = fallbackLevel === 'ad' ? (row.adId ?? '') : (row.campaignId ?? '')
            const existing = dateMap.get(d) ?? { spend: 0, impressions: 0, clicks: 0, conversions: 0, revenue: 0, adIds: new Set() }
            // Skip duplicates for ad level (same ad can appear multiple times if data overlaps)
            if (fallbackLevel === 'ad' && existing.adIds.has(key)) continue
            existing.adIds.add(key)
            existing.spend += row.spend ?? 0
            existing.impressions += row.impressions ?? 0
            existing.clicks += row.clicks ?? 0
            existing.conversions += extractActionValue(row.actions, 'omni_purchase')
            existing.revenue += extractActionValue(row.actionValues, 'omni_purchase')
            dateMap.set(d, existing)
          }

          return [...dateMap.entries()]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, stats]) => ({
              date,
              spend: stats.spend,
              impressions: stats.impressions,
              clicks: stats.clicks,
              conversions: stats.conversions,
              roas: stats.spend > 0 ? stats.revenue / stats.spend : 0,
            }))
        }

        return []
      }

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
  getCampaignShare: protectedProcedure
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

      const campaignRows = await batchQuery(campaignIds, (batch) =>
        ctx.d1.select({ campaignId: campaigns.campaignId, name: campaigns.name })
          .from(campaigns).where(sql`${campaigns.campaignId} IN ${batch}`),
      )
      for (const c of campaignRows) {
        campaignMap.set(c.campaignId, c.name)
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
  getTopCampaigns: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        limit: z.number().min(1).max(50).optional().default(5),
      }),
    )
    .query(async ({ ctx, input }) => {
      const tz = await getAccountTz(ctx.d1, input.accountId)
      const last7 = dayjs().tz(tz).subtract(7, 'day').format('YYYY-MM-DD')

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
      const cRows = await batchQuery(campaignIds, (batch) =>
        ctx.d1.select({ campaignId: campaigns.campaignId, name: campaigns.name })
          .from(campaigns).where(sql`${campaigns.campaignId} IN ${batch}`),
      )
      for (const c of cRows) {
        campaignMap.set(c.campaignId, c.name)
      }

      // Get ROAS by aggregating the raw rows per campaign
      const roasMap = new Map<string, number>()
      const insightRows = await batchQuery(campaignIds, (batch) =>
        ctx.d1.select().from(dailyInsights).where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'campaign'),
            sql`${dailyInsights.dateStart} >= ${last7}`,
            sql`${dailyInsights.campaignId} IN ${batch}`,
          ),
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
  getTopCreatives: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        limit: z.number().min(1).max(50).optional().default(5),
      }),
    )
    .query(async ({ ctx, input }) => {
      const tz = await getAccountTz(ctx.d1, input.accountId)
      const last7 = dayjs().tz(tz).subtract(7, 'day').format('YYYY-MM-DD')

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
      const adRows = await batchQuery(adIds, (batch) =>
        ctx.d1.select({
          adId: ads.adId,
          adName: ads.name,
          thumbnailUrl: adCreatives.thumbnailUrl,
        }).from(ads)
          .leftJoin(adCreatives, eq(ads.creativeId, adCreatives.creativeId))
          .where(sql`${ads.adId} IN ${batch}`),
      )
      for (const a of adRows) {
        adMap.set(a.adId, {
          name: a.adName,
          thumbnailUrl: a.thumbnailUrl,
        })
      }

      // Get ROAS per ad
      const roasMap = new Map<string, number>()
      const insightRows = await batchQuery(adIds, (batch) =>
        ctx.d1.select().from(dailyInsights).where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'ad'),
            sql`${dailyInsights.dateStart} >= ${last7}`,
            sql`${dailyInsights.adId} IN ${batch}`,
          ),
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
