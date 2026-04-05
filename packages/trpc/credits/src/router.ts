// packages/trpc/credits/src/router.ts
import { router, protectedProcedure, superadminProcedure } from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, sql, desc } from 'drizzle-orm'
import { aiCredits, aiCreditTransactions, adriseUsers } from '@adrise/infra-d1'
import { MIN_BALANCE_FOR_REQUEST } from '@adrise/core-ai-credits'

export const creditsRouter = router({
  /** Get credit balance for current user's master */
  getBalance: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!
    const masterId = user.role === 'master' ? user.userId : user.ownerId

    if (!masterId) return { balance: 0, canUseAi: false }

    const row = (await ctx.d1
      .select()
      .from(aiCredits)
      .where(eq(aiCredits.masterId, masterId))
      .limit(1)
    )[0]

    const balance = row?.balance ?? 0
    return {
      balance,
      canUseAi: balance >= MIN_BALANCE_FOR_REQUEST,
    }
  }),

  /** Charge credits to a master (superadmin only) */
  charge: superadminProcedure
    .input(z.object({
      masterId: z.string(),
      amount: z.number().int().positive('충전 금액은 양수여야 합니다'),
      description: z.string().optional().default('크레딧 충전'),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify master exists
      const master = (await ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.userId, input.masterId))
        .limit(1)
      )[0]

      if (!master || master.role !== 'master') {
        throw new TRPCError({ code: 'NOT_FOUND', message: '마스터 계정을 찾을 수 없습니다' })
      }

      // Upsert credit balance
      const existing = (await ctx.d1
        .select()
        .from(aiCredits)
        .where(eq(aiCredits.masterId, input.masterId))
        .limit(1)
      )[0]

      if (existing) {
        await ctx.d1
          .update(aiCredits)
          .set({
            balance: existing.balance + input.amount,
            updatedAt: new Date().toISOString(),
          })
          .where(eq(aiCredits.masterId, input.masterId))
      } else {
        await ctx.d1.insert(aiCredits).values({
          masterId: input.masterId,
          balance: input.amount,
        })
      }

      // Record transaction
      await ctx.d1.insert(aiCreditTransactions).values({
        masterId: input.masterId,
        type: 'charge',
        amount: input.amount,
        description: input.description,
      })

      return { success: true, newBalance: (existing?.balance ?? 0) + input.amount }
    }),

  /** Get credit transactions for current user's master */
  getTransactions: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).optional().default(20),
      offset: z.number().min(0).optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = user.role === 'master' ? user.userId : user.ownerId

      if (!masterId) return []

      return ctx.d1
        .select()
        .from(aiCreditTransactions)
        .where(eq(aiCreditTransactions.masterId, masterId))
        .orderBy(desc(aiCreditTransactions.createdAt))
        .limit(input.limit)
        .offset(input.offset)
    }),

  /** Usage summary across all masters (superadmin only) */
  getUsageSummary: superadminProcedure.query(async ({ ctx }) => {
    // All masters with credits
    const credits = await ctx.d1.select().from(aiCredits)
    const masters = await ctx.d1
      .select()
      .from(adriseUsers)
      .where(eq(adriseUsers.role, 'master'))

    const masterNameMap = new Map<string, string>()
    for (const m of masters) {
      masterNameMap.set(m.userId, m.name)
    }

    // Aggregate usage per master
    const usageTotals = await ctx.d1
      .select({
        masterId: aiCreditTransactions.masterId,
        totalUsage: sql<number>`SUM(CASE WHEN type = 'usage' THEN ABS(amount) ELSE 0 END)`,
        totalCharged: sql<number>`SUM(CASE WHEN type = 'charge' THEN amount ELSE 0 END)`,
        requestCount: sql<number>`SUM(CASE WHEN type = 'usage' THEN 1 ELSE 0 END)`,
      })
      .from(aiCreditTransactions)
      .groupBy(aiCreditTransactions.masterId)

    const usageMap = new Map(usageTotals.map((u) => [u.masterId, u]))

    return credits.map((c) => {
      const usage = usageMap.get(c.masterId)
      return {
        masterId: c.masterId,
        masterName: masterNameMap.get(c.masterId) ?? c.masterId,
        balance: c.balance,
        totalCharged: usage?.totalCharged ?? 0,
        totalUsage: usage?.totalUsage ?? 0,
        requestCount: usage?.requestCount ?? 0,
        margin: (usage?.totalCharged ?? 0) - (usage?.totalUsage ?? 0),
      }
    })
  }),
})
