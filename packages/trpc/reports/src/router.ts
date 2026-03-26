import { router, protectedProcedure } from '@egnis/trpc-context'
import { z } from 'zod'
import { eq, and, sql, sum } from 'drizzle-orm'
import dayjs from 'dayjs'
import type { D1Client } from '@egnis/infra-d1'
import {
  dailyInsights,
  todaySpend,
  campaigns,
} from '@egnis/infra-d1'

/**
 * tRPC router for periodic reports (daily, weekly, monthly).
 * Compares current vs previous period KPIs with campaign-level breakdown.
 * @see docs/api.md
 */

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

export interface PeriodKpis {
  spend: number
  impressions: number
  clicks: number
  conversions: number
  revenue: number
  roas: number
  ctr: number
  cpc: number
  cpm: number
}

export interface CampaignKpis extends PeriodKpis {
  campaignId: string
  campaignName: string
}

/** Aggregate account-level insights across a date range into KPIs */
async function aggregateAccountKpis(
  d1: D1Client,
  accountId: string,
  dateStart: string,
  dateEnd: string,
): Promise<PeriodKpis> {
  const rows = await d1
    .select()
    .from(dailyInsights)
    .where(
      and(
        eq(dailyInsights.accountId, accountId),
        eq(dailyInsights.level, 'account'),
        sql`${dailyInsights.dateStart} >= ${dateStart}`,
        sql`${dailyInsights.dateStart} <= ${dateEnd}`,
      ),
    )

  let spend = 0
  let impressions = 0
  let clicks = 0
  let conversions = 0
  let revenue = 0

  for (const row of rows) {
    spend += row.spend ?? 0
    impressions += row.impressions ?? 0
    clicks += row.clicks ?? 0
    conversions += extractActionValue(row.actions, 'omni_purchase')
    revenue += extractActionValue(row.actionValues, 'omni_purchase')
  }

  return {
    spend,
    impressions,
    clicks,
    conversions,
    revenue,
    roas: spend > 0 ? revenue / spend : 0,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
    cpc: clicks > 0 ? spend / clicks : 0,
    cpm: impressions > 0 ? (spend / impressions) * 1000 : 0,
  }
}

/** Aggregate campaign-level insights for a date range */
async function aggregateCampaignKpis(
  d1: D1Client,
  accountId: string,
  dateStart: string,
  dateEnd: string,
): Promise<CampaignKpis[]> {
  const rows = await d1
    .select()
    .from(dailyInsights)
    .where(
      and(
        eq(dailyInsights.accountId, accountId),
        eq(dailyInsights.level, 'campaign'),
        sql`${dailyInsights.dateStart} >= ${dateStart}`,
        sql`${dailyInsights.dateStart} <= ${dateEnd}`,
      ),
    )

  // Group by campaignId
  const groups = new Map<
    string,
    {
      spend: number
      impressions: number
      clicks: number
      conversions: number
      revenue: number
    }
  >()

  for (const row of rows) {
    const cid = row.campaignId ?? ''
    const existing = groups.get(cid) ?? {
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      revenue: 0,
    }
    existing.spend += row.spend ?? 0
    existing.impressions += row.impressions ?? 0
    existing.clicks += row.clicks ?? 0
    existing.conversions += extractActionValue(row.actions, 'omni_purchase')
    existing.revenue += extractActionValue(row.actionValues, 'omni_purchase')
    groups.set(cid, existing)
  }

  // Fetch campaign names
  const campaignIds = [...groups.keys()].filter((id) => id !== '')
  const campaignMap = new Map<string, string>()
  if (campaignIds.length > 0) {
    const cRows = await d1
      .select({ campaignId: campaigns.campaignId, name: campaigns.name })
      .from(campaigns)
      .where(sql`${campaigns.campaignId} IN ${campaignIds}`)
    for (const c of cRows) {
      campaignMap.set(c.campaignId, c.name)
    }
  }

  return [...groups.entries()]
    .map(([cid, stats]) => ({
      campaignId: cid,
      campaignName: campaignMap.get(cid) ?? 'Unknown',
      spend: stats.spend,
      impressions: stats.impressions,
      clicks: stats.clicks,
      conversions: stats.conversions,
      revenue: stats.revenue,
      roas: stats.spend > 0 ? stats.revenue / stats.spend : 0,
      ctr:
        stats.impressions > 0
          ? (stats.clicks / stats.impressions) * 100
          : 0,
      cpc: stats.clicks > 0 ? stats.spend / stats.clicks : 0,
      cpm:
        stats.impressions > 0
          ? (stats.spend / stats.impressions) * 1000
          : 0,
    }))
    .sort((a, b) => b.spend - a.spend)
}

/** Calculate percentage changes between current and previous KPIs */
function calculateChanges(
  current: PeriodKpis,
  previous: PeriodKpis,
): Record<string, number> {
  const pct = (cur: number, prev: number): number => {
    if (prev === 0) return cur > 0 ? 100 : 0
    return ((cur - prev) / prev) * 100
  }
  return {
    spendChange: pct(current.spend, previous.spend),
    impressionsChange: pct(current.impressions, previous.impressions),
    clicksChange: pct(current.clicks, previous.clicks),
    conversionsChange: pct(current.conversions, previous.conversions),
    revenueChange: pct(current.revenue, previous.revenue),
    roasChange: pct(current.roas, previous.roas),
    ctrChange: pct(current.ctr, previous.ctr),
    cpcChange: pct(current.cpc, previous.cpc),
    cpmChange: pct(current.cpm, previous.cpm),
  }
}

export const reportsRouter = router({
  /**
   * Daily report: today vs yesterday.
   * Uses today_spend for real-time today data, daily_insights for yesterday.
   */
  getDaily: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const today = dayjs().format('YYYY-MM-DD')
      const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

      // Today from today_spend (real-time)
      const todayRows = await ctx.d1
        .select()
        .from(todaySpend)
        .where(eq(todaySpend.accountId, input.accountId))

      let todaySpendTotal = 0
      let todayImpressions = 0
      let todayClicks = 0
      for (const row of todayRows) {
        todaySpendTotal += row.spend ?? 0
        todayImpressions += row.impressions ?? 0
        todayClicks += row.clicks ?? 0
      }

      // Also check daily_insights for today if available (for conversions)
      const todayInsights = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        today,
        today,
      )

      const currentKpis: PeriodKpis = {
        spend: todaySpendTotal || todayInsights.spend,
        impressions: todayImpressions || todayInsights.impressions,
        clicks: todayClicks || todayInsights.clicks,
        conversions: todayInsights.conversions,
        revenue: todayInsights.revenue,
        roas:
          todaySpendTotal > 0
            ? todayInsights.revenue / todaySpendTotal
            : todayInsights.roas,
        ctr:
          todayImpressions > 0
            ? (todayClicks / todayImpressions) * 100
            : todayInsights.ctr,
        cpc:
          todayClicks > 0
            ? todaySpendTotal / todayClicks
            : todayInsights.cpc,
        cpm:
          todayImpressions > 0
            ? (todaySpendTotal / todayImpressions) * 1000
            : todayInsights.cpm,
      }

      const previousKpis = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        yesterday,
        yesterday,
      )

      return {
        current: currentKpis,
        previous: previousKpis,
        change: calculateChanges(currentKpis, previousKpis),
      }
    }),

  /**
   * Daily detail with campaign-level breakdown.
   * Shows today's per-campaign performance from today_spend.
   */
  getDailyDetail: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const today = dayjs().format('YYYY-MM-DD')
      const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

      const currentKpis = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        today,
        today,
      )
      const previousKpis = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        yesterday,
        yesterday,
      )

      // Campaign breakdown from today_spend
      const todayCampaigns = await ctx.d1
        .select()
        .from(todaySpend)
        .where(eq(todaySpend.accountId, input.accountId))

      const campaignBreakdown = todayCampaigns.map((c) => ({
        campaignId: c.campaignId,
        campaignName: c.campaignName ?? 'Unknown',
        spend: c.spend ?? 0,
        impressions: c.impressions ?? 0,
        clicks: c.clicks ?? 0,
        dailyBudget: c.dailyBudget ?? 0,
        budgetRemaining: c.budgetRemaining ?? 0,
        spendRatio: c.spendRatio ?? 0,
      }))

      return {
        current: currentKpis,
        previous: previousKpis,
        change: calculateChanges(currentKpis, previousKpis),
        campaigns: campaignBreakdown.sort((a, b) => b.spend - a.spend),
      }
    }),

  /**
   * Weekly report: this week (Mon-Sun) vs last week.
   */
  getWeekly: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const thisWeekStart = dayjs().startOf('week').add(1, 'day').format('YYYY-MM-DD') // Monday
      const thisWeekEnd = dayjs().format('YYYY-MM-DD')
      const lastWeekStart = dayjs()
        .startOf('week')
        .add(1, 'day')
        .subtract(7, 'day')
        .format('YYYY-MM-DD')
      const lastWeekEnd = dayjs()
        .startOf('week')
        .format('YYYY-MM-DD') // Last Sunday

      const currentKpis = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        thisWeekStart,
        thisWeekEnd,
      )
      const previousKpis = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        lastWeekStart,
        lastWeekEnd,
      )
      const currentCampaigns = await aggregateCampaignKpis(
        ctx.d1,
        input.accountId,
        thisWeekStart,
        thisWeekEnd,
      )

      return {
        current: currentKpis,
        previous: previousKpis,
        change: calculateChanges(currentKpis, previousKpis),
        campaigns: currentCampaigns,
        period: {
          currentStart: thisWeekStart,
          currentEnd: thisWeekEnd,
          previousStart: lastWeekStart,
          previousEnd: lastWeekEnd,
        },
      }
    }),

  /**
   * Monthly report: this month vs last month.
   */
  getMonthly: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const thisMonthStart = dayjs().startOf('month').format('YYYY-MM-DD')
      const thisMonthEnd = dayjs().format('YYYY-MM-DD')
      const lastMonthStart = dayjs()
        .subtract(1, 'month')
        .startOf('month')
        .format('YYYY-MM-DD')
      const lastMonthEnd = dayjs()
        .subtract(1, 'month')
        .endOf('month')
        .format('YYYY-MM-DD')

      const currentKpis = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        thisMonthStart,
        thisMonthEnd,
      )
      const previousKpis = await aggregateAccountKpis(
        ctx.d1,
        input.accountId,
        lastMonthStart,
        lastMonthEnd,
      )
      const currentCampaigns = await aggregateCampaignKpis(
        ctx.d1,
        input.accountId,
        thisMonthStart,
        thisMonthEnd,
      )

      return {
        current: currentKpis,
        previous: previousKpis,
        change: calculateChanges(currentKpis, previousKpis),
        campaigns: currentCampaigns,
        period: {
          currentStart: thisMonthStart,
          currentEnd: thisMonthEnd,
          previousStart: lastMonthStart,
          previousEnd: lastMonthEnd,
        },
      }
    }),

  /**
   * Spend pace for the budget page chart.
   * Returns daily actual spend vs budget pace line.
   */
  getSpendPace: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        days: z.number().min(1).max(30).optional().default(7),
      }),
    )
    .query(async ({ ctx, input }) => {
      const startDate = dayjs().subtract(input.days, 'day').format('YYYY-MM-DD')

      // Daily spend from daily_insights
      const rows = await ctx.d1
        .select({
          date: dailyInsights.dateStart,
          totalSpend: sum(dailyInsights.spend).mapWith(Number),
        })
        .from(dailyInsights)
        .where(
          and(
            eq(dailyInsights.accountId, input.accountId),
            eq(dailyInsights.level, 'account'),
            sql`${dailyInsights.dateStart} >= ${startDate}`,
          ),
        )
        .groupBy(dailyInsights.dateStart)
        .orderBy(dailyInsights.dateStart)

      // Budget pace = sum of active campaign daily budgets
      const campaignRows = await ctx.d1
        .select({ dailyBudget: campaigns.dailyBudget })
        .from(campaigns)
        .where(
          and(
            eq(campaigns.accountId, input.accountId),
            eq(campaigns.effectiveStatus, 'ACTIVE'),
          ),
        )

      const budgetPace = campaignRows.reduce(
        (s, c) => s + (c.dailyBudget ?? 0),
        0,
      )

      return rows.map((r) => ({
        date: r.date,
        actualSpend: r.totalSpend ?? 0,
        budgetPace,
      }))
    }),
})
