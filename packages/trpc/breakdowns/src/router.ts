import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import { eq, and, sql, sum } from 'drizzle-orm'
import type { D1Client } from '@egnis/infra-d1'
import { dailyInsightsBreakdowns } from '@egnis/infra-d1'

/**
 * tRPC router for breakdown analysis.
 * Provides demographic, platform, placement, and geographic breakdowns.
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

const breakdownTypeSchema = z.enum([
  'age_gender',
  'publisher_platform',
  'platform_position',
  'country',
])

export const breakdownsRouter = t.router({
  /**
   * Get breakdown data by type for a date range.
   * Groups by the relevant dimensions for each breakdown type.
   * Returns aggregated metrics per dimension group.
   */
  getByType: t.procedure
    .input(
      z.object({
        accountId: z.string(),
        breakdownType: breakdownTypeSchema,
        dateStart: z.string(),
        dateEnd: z.string(),
        campaignId: z.string().optional(),
        level: z
          .enum(['account', 'campaign', 'adset', 'ad'])
          .optional()
          .default('account'),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [
        eq(dailyInsightsBreakdowns.accountId, input.accountId),
        eq(dailyInsightsBreakdowns.breakdownType, input.breakdownType),
        eq(dailyInsightsBreakdowns.level, input.level),
        sql`${dailyInsightsBreakdowns.dateStart} >= ${input.dateStart}`,
        sql`${dailyInsightsBreakdowns.dateStart} <= ${input.dateEnd}`,
      ]

      if (input.campaignId) {
        conditions.push(
          eq(dailyInsightsBreakdowns.campaignId, input.campaignId),
        )
      }

      const rows = await ctx.d1
        .select()
        .from(dailyInsightsBreakdowns)
        .where(and(...conditions))

      // Group by breakdown dimensions based on type
      switch (input.breakdownType) {
        case 'age_gender':
          return aggregateAgeGender(rows)
        case 'publisher_platform':
          return aggregatePublisherPlatform(rows)
        case 'platform_position':
          return aggregatePlatformPosition(rows)
        case 'country':
          return aggregateCountry(rows)
      }
    }),
})

type BreakdownRow = typeof dailyInsightsBreakdowns.$inferSelect

/** @see docs/api.md — aggregate by age + gender */
function aggregateAgeGender(rows: BreakdownRow[]) {
  const groups = new Map<
    string,
    {
      age: string
      gender: string
      impressions: number
      reach: number
      clicks: number
      spend: number
      conversions: number
    }
  >()

  for (const row of rows) {
    const key = `${row.age ?? 'unknown'}|${row.gender ?? 'unknown'}`
    const existing = groups.get(key) ?? {
      age: row.age ?? 'unknown',
      gender: row.gender ?? 'unknown',
      impressions: 0,
      reach: 0,
      clicks: 0,
      spend: 0,
      conversions: 0,
    }
    existing.impressions += row.impressions ?? 0
    existing.reach += row.reach ?? 0
    existing.clicks += row.clicks ?? 0
    existing.spend += row.spend ?? 0
    existing.conversions += extractActionValue(row.actions, 'omni_purchase')
    groups.set(key, existing)
  }

  const totalSpend = [...groups.values()].reduce(
    (sum, g) => sum + g.spend,
    0,
  )

  return [...groups.values()]
    .map((g) => ({
      ...g,
      ctr: g.impressions > 0 ? (g.clicks / g.impressions) * 100 : 0,
      cpc: g.clicks > 0 ? g.spend / g.clicks : 0,
      spendShare: totalSpend > 0 ? (g.spend / totalSpend) * 100 : 0,
    }))
    .sort((a, b) => b.spend - a.spend)
}

/** @see docs/api.md — aggregate by publisher platform */
function aggregatePublisherPlatform(rows: BreakdownRow[]) {
  const groups = new Map<
    string,
    {
      platform: string
      impressions: number
      reach: number
      clicks: number
      spend: number
      conversions: number
    }
  >()

  for (const row of rows) {
    const key = row.publisherPlatform ?? 'unknown'
    const existing = groups.get(key) ?? {
      platform: key,
      impressions: 0,
      reach: 0,
      clicks: 0,
      spend: 0,
      conversions: 0,
    }
    existing.impressions += row.impressions ?? 0
    existing.reach += row.reach ?? 0
    existing.clicks += row.clicks ?? 0
    existing.spend += row.spend ?? 0
    existing.conversions += extractActionValue(row.actions, 'omni_purchase')
    groups.set(key, existing)
  }

  const totalSpend = [...groups.values()].reduce(
    (sum, g) => sum + g.spend,
    0,
  )

  return [...groups.values()]
    .map((g) => ({
      ...g,
      ctr: g.impressions > 0 ? (g.clicks / g.impressions) * 100 : 0,
      cpc: g.clicks > 0 ? g.spend / g.clicks : 0,
      spendShare: totalSpend > 0 ? (g.spend / totalSpend) * 100 : 0,
    }))
    .sort((a, b) => b.spend - a.spend)
}

/** @see docs/api.md — aggregate by platform position */
function aggregatePlatformPosition(rows: BreakdownRow[]) {
  const groups = new Map<
    string,
    {
      publisherPlatform: string
      platformPosition: string
      impressions: number
      reach: number
      clicks: number
      spend: number
      conversions: number
    }
  >()

  for (const row of rows) {
    const pub = row.publisherPlatform ?? 'unknown'
    const pos = row.platformPosition ?? 'unknown'
    const key = `${pub}|${pos}`
    const existing = groups.get(key) ?? {
      publisherPlatform: pub,
      platformPosition: pos,
      impressions: 0,
      reach: 0,
      clicks: 0,
      spend: 0,
      conversions: 0,
    }
    existing.impressions += row.impressions ?? 0
    existing.reach += row.reach ?? 0
    existing.clicks += row.clicks ?? 0
    existing.spend += row.spend ?? 0
    existing.conversions += extractActionValue(row.actions, 'omni_purchase')
    groups.set(key, existing)
  }

  const totalSpend = [...groups.values()].reduce(
    (sum, g) => sum + g.spend,
    0,
  )

  return [...groups.values()]
    .map((g) => ({
      ...g,
      ctr: g.impressions > 0 ? (g.clicks / g.impressions) * 100 : 0,
      cpc: g.clicks > 0 ? g.spend / g.clicks : 0,
      spendShare: totalSpend > 0 ? (g.spend / totalSpend) * 100 : 0,
    }))
    .sort((a, b) => b.spend - a.spend)
}

/** @see docs/api.md — aggregate by country */
function aggregateCountry(rows: BreakdownRow[]) {
  const groups = new Map<
    string,
    {
      country: string
      impressions: number
      reach: number
      clicks: number
      spend: number
      conversions: number
    }
  >()

  for (const row of rows) {
    const key = row.country ?? 'unknown'
    const existing = groups.get(key) ?? {
      country: key,
      impressions: 0,
      reach: 0,
      clicks: 0,
      spend: 0,
      conversions: 0,
    }
    existing.impressions += row.impressions ?? 0
    existing.reach += row.reach ?? 0
    existing.clicks += row.clicks ?? 0
    existing.spend += row.spend ?? 0
    existing.conversions += extractActionValue(row.actions, 'omni_purchase')
    groups.set(key, existing)
  }

  const totalSpend = [...groups.values()].reduce(
    (sum, g) => sum + g.spend,
    0,
  )

  return [...groups.values()]
    .map((g) => ({
      ...g,
      ctr: g.impressions > 0 ? (g.clicks / g.impressions) * 100 : 0,
      cpc: g.clicks > 0 ? g.spend / g.clicks : 0,
      spendShare: totalSpend > 0 ? (g.spend / totalSpend) * 100 : 0,
    }))
    .sort((a, b) => b.spend - a.spend)
}
