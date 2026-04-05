// packages/trpc/analysis/src/router.ts
import type { D1Client } from '@adrise/infra-d1'
import { router, accountProcedure } from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, and, sql, desc } from 'drizzle-orm'
import {
  aiCredits,
  aiCreditTransactions,
  aiConversations,
  dailyInsights,
  metaAdAccounts,
  campaigns,
  ads,
} from '@adrise/infra-d1'
import {
  aiModelSchema,
  DEFAULT_AI_MODEL,
  calculateCredits,
  MIN_BALANCE_FOR_REQUEST,
} from '@adrise/core-ai-credits'
import type { AiModel } from '@adrise/core-ai-credits'
import {
  callClaude,
  dailyReportSchema,
  creativeAnalysisSchema,
  DAILY_REPORT_SYSTEM,
  buildDailyReportPrompt,
  WEEKLY_REPORT_SYSTEM,
  buildWeeklyReportPrompt,
  CREATIVE_ANALYSIS_SYSTEM,
  buildCreativeAnalysisPrompt,
} from '@adrise/core-ai-analysis'
import { extractActionValue } from '@adrise/core-meta-ads'

/** Resolve master ID from user context */
function getMasterId(user: { role: string; userId: string; ownerId: string | null }): string {
  const masterId = user.role === 'master' ? user.userId : user.ownerId
  if (!masterId) throw new TRPCError({ code: 'BAD_REQUEST', message: '마스터 계정을 확인할 수 없습니다' })
  return masterId
}

/** Check credit balance and throw if insufficient */
async function checkCredits(d1: D1Client, masterId: string) {
  const row = (await d1.select().from(aiCredits).where(eq(aiCredits.masterId, masterId)).limit(1))[0]
  const balance = row?.balance ?? 0
  if (balance < MIN_BALANCE_FOR_REQUEST) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: `크레딧이 부족합니다. 잔액: ₩${balance} (최소 ₩${MIN_BALANCE_FOR_REQUEST} 필요)`,
    })
  }
  return balance
}

/** Deduct credits after successful API call */
async function deductCredits(
  d1: D1Client,
  masterId: string,
  credits: number,
  model: string,
  tokensUsed: number,
  conversationId: number,
) {
  // Atomic deduction with floor check — prevents negative balance
  const updated = await d1
    .update(aiCredits)
    .set({
      balance: sql`${aiCredits.balance} - ${credits}`,
      updatedAt: new Date().toISOString(),
    })
    .where(and(
      eq(aiCredits.masterId, masterId),
      sql`${aiCredits.balance} >= ${credits}`
    ))

  // Note: if no rows updated, balance was insufficient (race condition caught)

  await d1.insert(aiCreditTransactions).values({
    masterId,
    type: 'usage',
    amount: -credits,
    description: `AI 분석 (${model})`,
    tokensUsed,
    model,
    conversationId,
  })
}

export const analysisRouter = router({
  /** 일일 성과 분석 */
  getDailyReport: accountProcedure
    .input(z.object({
      accountId: z.string(),
      model: aiModelSchema.optional().default(DEFAULT_AI_MODEL),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)
      const apiKey = ctx.anthropicApiKey
      if (!apiKey) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'API 키가 설정되지 않았습니다' })

      await checkCredits(ctx.d1, masterId)

      // KV cache check
      const today = new Date().toISOString().split('T')[0]
      const cacheKey = `ai-analysis:${input.accountId}:daily_report:${input.model}:${today}`
      if (ctx.kv) {
        const cached = await ctx.kv.get(cacheKey)
        if (cached) return JSON.parse(cached)
      }

      // Gather data
      const account = (await ctx.d1.select().from(metaAdAccounts).where(eq(metaAdAccounts.accountId, input.accountId)).limit(1))[0]
      if (!account) throw new TRPCError({ code: 'NOT_FOUND', message: '광고 계정을 찾을 수 없습니다' })

      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
      const insights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'account'),
          eq(dailyInsights.dateStart, yesterday),
        ))

      const totalSpend = insights.reduce((s, r) => s + (r.spend ?? 0), 0)
      const totalImpressions = insights.reduce((s, r) => s + (r.impressions ?? 0), 0)
      const totalClicks = insights.reduce((s, r) => s + (r.clicks ?? 0), 0)
      const totalConversions = insights.reduce((s, r) => s + extractActionValue(r.actions, 'omni_purchase'), 0)
      const totalRevenue = insights.reduce((s, r) => s + extractActionValue(r.actionValues, 'omni_purchase'), 0)

      // Campaign-level data
      const campaignInsights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'campaign'),
          eq(dailyInsights.dateStart, yesterday),
        ))

      const campaignData = await ctx.d1.select().from(campaigns).where(eq(campaigns.accountId, input.accountId))
      const campaignNameMap = new Map(campaignData.map((c) => [c.campaignId, c.name]))

      const campaignList = campaignInsights.map((ci) => ({
        name: campaignNameMap.get(ci.campaignId ?? '') ?? 'Unknown',
        spend: ci.spend ?? 0,
        roas: (ci.spend ?? 0) > 0 ? extractActionValue(ci.actionValues, 'omni_purchase') / (ci.spend ?? 0) : 0,
        conversions: extractActionValue(ci.actions, 'omni_purchase'),
      }))

      // Build prompt
      const prompt = buildDailyReportPrompt({
        accountName: account.name,
        date: yesterday,
        spend: totalSpend,
        revenue: totalRevenue,
        roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
        impressions: totalImpressions,
        clicks: totalClicks,
        conversions: totalConversions,
        ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
        cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
        cpm: totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0,
        campaigns: campaignList,
      })

      // Call Claude
      const response = await callClaude({
        apiKey,
        model: input.model,
        prompt,
        systemPrompt: DAILY_REPORT_SYSTEM,
      })

      // Parse response
      let parsed
      try {
        parsed = dailyReportSchema.parse(JSON.parse(response.content))
      } catch {
        parsed = { summary: response.content, overallVerdict: 'warning' as const, kpiAnalysis: [], topPerformers: [], actionItems: [] }
      }

      // Save conversation
      const [conversation] = await ctx.d1.insert(aiConversations).values({
        masterId,
        userId: user.userId,
        accountId: input.accountId,
        type: 'daily_report',
        requestSummary: `일일 리포트 ${yesterday}`,
        prompt,
        response: response.content,
        model: input.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        costCredits: calculateCredits(input.model, response.inputTokens, response.outputTokens),
      }).returning({ id: aiConversations.id })

      // Deduct credits
      const credits = calculateCredits(input.model, response.inputTokens, response.outputTokens)
      await deductCredits(ctx.d1, masterId, credits, input.model, response.inputTokens + response.outputTokens, conversation.id)

      // Cache result
      const result = { ...parsed, model: input.model, credits, tokens: response.inputTokens + response.outputTokens }
      if (ctx.kv) {
        await ctx.kv.put(cacheKey, JSON.stringify(result), { expirationTtl: 3600 })
      }

      return result
    }),

  /** 주간 성과 분석 */
  getWeeklyReport: accountProcedure
    .input(z.object({
      accountId: z.string(),
      model: aiModelSchema.optional().default(DEFAULT_AI_MODEL),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)
      const apiKey = ctx.anthropicApiKey
      if (!apiKey) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'API 키가 설정되지 않았습니다' })

      await checkCredits(ctx.d1, masterId)

      const today = new Date().toISOString().split('T')[0]
      const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]
      const cacheKey = `ai-analysis:${input.accountId}:weekly_report:${input.model}:${weekAgo}:${today}`
      if (ctx.kv) {
        const cached = await ctx.kv.get(cacheKey)
        if (cached) return JSON.parse(cached)
      }

      const account = (await ctx.d1.select().from(metaAdAccounts).where(eq(metaAdAccounts.accountId, input.accountId)).limit(1))[0]
      if (!account) throw new TRPCError({ code: 'NOT_FOUND', message: '광고 계정을 찾을 수 없습니다' })

      // Daily data for the week
      const insights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'account'),
          sql`${dailyInsights.dateStart} >= ${weekAgo}`,
          sql`${dailyInsights.dateStart} <= ${today}`,
        ))

      const dailyData = insights.map((r) => ({
        date: r.dateStart,
        spend: r.spend ?? 0,
        revenue: extractActionValue(r.actionValues, 'omni_purchase'),
        roas: (r.spend ?? 0) > 0 ? extractActionValue(r.actionValues, 'omni_purchase') / (r.spend ?? 0) : 0,
        conversions: extractActionValue(r.actions, 'omni_purchase'),
      }))

      // Campaign aggregates
      const campaignInsights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'campaign'),
          sql`${dailyInsights.dateStart} >= ${weekAgo}`,
        ))

      const campaignAgg = new Map<string, { spend: number; revenue: number; conversions: number }>()
      for (const ci of campaignInsights) {
        const key = ci.campaignId ?? 'unknown'
        const existing = campaignAgg.get(key) ?? { spend: 0, revenue: 0, conversions: 0 }
        existing.spend += ci.spend ?? 0
        existing.revenue += extractActionValue(ci.actionValues, 'omni_purchase')
        existing.conversions += extractActionValue(ci.actions, 'omni_purchase')
        campaignAgg.set(key, existing)
      }

      const campaignData = await ctx.d1.select().from(campaigns).where(eq(campaigns.accountId, input.accountId))
      const campaignNameMap = new Map(campaignData.map((c) => [c.campaignId, c.name]))

      const campaignList = [...campaignAgg.entries()].map(([id, agg]) => ({
        name: campaignNameMap.get(id) ?? 'Unknown',
        spend: agg.spend,
        roas: agg.spend > 0 ? agg.revenue / agg.spend : 0,
        conversions: agg.conversions,
      }))

      const prompt = buildWeeklyReportPrompt({
        accountName: account.name,
        dateStart: weekAgo,
        dateEnd: today,
        dailyData,
        campaigns: campaignList,
      })

      const response = await callClaude({
        apiKey,
        model: input.model,
        prompt,
        systemPrompt: WEEKLY_REPORT_SYSTEM,
      })

      let parsed
      try {
        parsed = dailyReportSchema.parse(JSON.parse(response.content))
      } catch {
        parsed = { summary: response.content, overallVerdict: 'warning' as const, kpiAnalysis: [], topPerformers: [], actionItems: [] }
      }

      const [conversation] = await ctx.d1.insert(aiConversations).values({
        masterId,
        userId: user.userId,
        accountId: input.accountId,
        type: 'weekly_report',
        requestSummary: `주간 리포트 ${weekAgo}~${today}`,
        prompt,
        response: response.content,
        model: input.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        costCredits: calculateCredits(input.model, response.inputTokens, response.outputTokens),
      }).returning({ id: aiConversations.id })

      const credits = calculateCredits(input.model, response.inputTokens, response.outputTokens)
      await deductCredits(ctx.d1, masterId, credits, input.model, response.inputTokens + response.outputTokens, conversation.id)

      const result = { ...parsed, model: input.model, credits, tokens: response.inputTokens + response.outputTokens }
      if (ctx.kv) {
        await ctx.kv.put(cacheKey, JSON.stringify(result), { expirationTtl: 3600 })
      }

      return result
    }),

  /** 소재 분석 */
  getCreativeAnalysis: accountProcedure
    .input(z.object({
      accountId: z.string(),
      adId: z.string(),
      model: aiModelSchema.optional().default(DEFAULT_AI_MODEL),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)
      const apiKey = ctx.anthropicApiKey
      if (!apiKey) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'API 키가 설정되지 않았습니다' })

      await checkCredits(ctx.d1, masterId)

      const cacheKey = `ai-analysis:${input.accountId}:creative:${input.adId}:${input.model}`
      if (ctx.kv) {
        const cached = await ctx.kv.get(cacheKey)
        if (cached) return JSON.parse(cached)
      }

      // Get ad detail via creatives.getAdDetail pattern
      // For simplicity, gather data directly
      const ninetyDaysAgo = new Date(Date.now() - 90 * 86400000).toISOString().split('T')[0]
      const adInsights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.adId, input.adId),
          eq(dailyInsights.level, 'ad'),
          sql`${dailyInsights.dateStart} >= ${ninetyDaysAgo}`,
        ))

      if (adInsights.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: '소재 데이터를 찾을 수 없습니다' })
      }

      // Get ad name and campaign name from their respective tables
      const adRow = (await ctx.d1.select().from(ads).where(eq(ads.adId, input.adId)).limit(1))[0]
      const campaignRow = adRow?.campaignId
        ? (await ctx.d1.select().from(campaigns).where(eq(campaigns.campaignId, adRow.campaignId)).limit(1))[0]
        : null

      const adName = adRow?.name ?? input.adId
      const campaignName = campaignRow?.name ?? 'Unknown'

      const totalSpend = adInsights.reduce((s, r) => s + (r.spend ?? 0), 0)
      const totalImpressions = adInsights.reduce((s, r) => s + (r.impressions ?? 0), 0)
      const totalClicks = adInsights.reduce((s, r) => s + (r.clicks ?? 0), 0)
      const totalConversions = adInsights.reduce((s, r) => s + extractActionValue(r.actions, 'omni_purchase'), 0)
      const totalRevenue = adInsights.reduce((s, r) => s + extractActionValue(r.actionValues, 'omni_purchase'), 0)

      const prompt = buildCreativeAnalysisPrompt({
        adName,
        campaignName,
        type: 'ad',
        impressions: totalImpressions,
        clicks: totalClicks,
        spend: totalSpend,
        ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
        cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
        cpm: totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0,
        roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
        conversions: totalConversions,
        dailyTrend: adInsights.map((r) => ({
          date: r.dateStart,
          impressions: r.impressions ?? 0,
          spend: r.spend ?? 0,
          conversions: extractActionValue(r.actions, 'omni_purchase'),
        })),
      })

      const response = await callClaude({
        apiKey,
        model: input.model,
        prompt,
        systemPrompt: CREATIVE_ANALYSIS_SYSTEM,
      })

      let parsed
      try {
        parsed = creativeAnalysisSchema.parse(JSON.parse(response.content))
      } catch {
        parsed = {
          summary: response.content,
          performanceScore: 50,
          lifecycle: { phase: 'peak' as const, recommendation: response.content.slice(0, 200) },
          actionItems: [],
        }
      }

      const [conversation] = await ctx.d1.insert(aiConversations).values({
        masterId,
        userId: user.userId,
        accountId: input.accountId,
        type: 'creative_analysis',
        requestSummary: `소재 분석: ${adName}`,
        prompt,
        response: response.content,
        model: input.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        costCredits: calculateCredits(input.model, response.inputTokens, response.outputTokens),
      }).returning({ id: aiConversations.id })

      const credits = calculateCredits(input.model, response.inputTokens, response.outputTokens)
      await deductCredits(ctx.d1, masterId, credits, input.model, response.inputTokens + response.outputTokens, conversation.id)

      const result = { ...parsed, model: input.model, credits, tokens: response.inputTokens + response.outputTokens }
      if (ctx.kv) {
        await ctx.kv.put(cacheKey, JSON.stringify(result), { expirationTtl: 3600 })
      }

      return result
    }),

  /** 과거 분석 이력 조회 */
  getHistory: accountProcedure
    .input(z.object({
      accountId: z.string(),
      limit: z.number().min(1).max(50).optional().default(20),
      offset: z.number().min(0).optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)

      return ctx.d1
        .select({
          id: aiConversations.id,
          type: aiConversations.type,
          requestSummary: aiConversations.requestSummary,
          model: aiConversations.model,
          inputTokens: aiConversations.inputTokens,
          outputTokens: aiConversations.outputTokens,
          costCredits: aiConversations.costCredits,
          createdAt: aiConversations.createdAt,
        })
        .from(aiConversations)
        .where(and(
          eq(aiConversations.masterId, masterId),
          eq(aiConversations.accountId, input.accountId),
        ))
        .orderBy(desc(aiConversations.createdAt))
        .limit(input.limit)
        .offset(input.offset)
    }),

  /** 단일 분석 상세 조회 (전체 응답 포함) */
  getConversation: accountProcedure
    .input(z.object({
      accountId: z.string(),
      conversationId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)

      const row = (await ctx.d1
        .select()
        .from(aiConversations)
        .where(and(
          eq(aiConversations.id, input.conversationId),
          eq(aiConversations.masterId, masterId),
        ))
        .limit(1)
      )[0]

      if (!row) throw new TRPCError({ code: 'NOT_FOUND', message: '분석 기록을 찾을 수 없습니다' })
      return row
    }),
})
