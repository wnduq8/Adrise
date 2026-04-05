import { router, protectedProcedure, accountProcedure, adminProcedure } from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { metaAdAccounts, encrypt } from '@adrise/infra-d1'

/**
 * tRPC router for account settings management.
 * Provides listing, toggling, and per-account token management.
 * @see docs/api.md
 */

export const settingsRouter = router({
  /**
   * List all Meta ad accounts with sync status and token status.
   * Token value is never returned — only hasToken boolean.
   */
  listAccounts: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.d1
      .select()
      .from(metaAdAccounts)
      .orderBy(metaAdAccounts.name)

    return rows.map((row) => ({
      accountId: row.accountId,
      name: row.name,
      currency: row.currency,
      timezoneName: row.timezoneName,
      accountStatus: row.accountStatus,
      amountSpent: row.amountSpent,
      spendCap: row.spendCap,
      isActive: row.isActive,
      hasToken: !!row.metaAccessToken,
      syncedAt: row.syncedAt,
    }))
  }),

  /**
   * Toggle an ad account's is_active status.
   */
  toggleAccount: accountProcedure
    .input(
      z.object({
        accountId: z.string(),
        isActive: z.boolean(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .update(metaAdAccounts)
        .set({ isActive: input.isActive })
        .where(eq(metaAdAccounts.accountId, input.accountId))

      const rows = await ctx.d1
        .select()
        .from(metaAdAccounts)
        .where(eq(metaAdAccounts.accountId, input.accountId))
        .limit(1)

      const account = rows[0]
      if (!account) {
        throw new TRPCError({ code: 'NOT_FOUND', message: `Account ${input.accountId} not found` })
      }

      return {
        accountId: account.accountId,
        name: account.name,
        isActive: account.isActive,
      }
    }),

  /**
   * Save encrypted Meta Access Token for an account.
   * Admin only. Token is AES-GCM encrypted with ENCRYPTION_SECRET.
   */
  saveToken: adminProcedure
    .input(z.object({
      accountId: z.string(),
      token: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: '관리자 권한이 필요합니다' })
      }

      const encSecret = ctx.encryptionSecret
      if (!encSecret) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'ENCRYPTION_SECRET not configured' })
      }

      const { encrypted, iv } = await encrypt(input.token, encSecret)

      await ctx.d1
        .update(metaAdAccounts)
        .set({ metaAccessToken: encrypted, metaAccessTokenIv: iv })
        .where(eq(metaAdAccounts.accountId, input.accountId))

      return { success: true }
    }),

  /**
   * Delete Meta Access Token for an account.
   * Admin only.
   */
  deleteToken: adminProcedure
    .input(z.object({ accountId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== 'admin') {
        throw new TRPCError({ code: 'FORBIDDEN', message: '관리자 권한이 필요합니다' })
      }

      await ctx.d1
        .update(metaAdAccounts)
        .set({ metaAccessToken: null, metaAccessTokenIv: null })
        .where(eq(metaAdAccounts.accountId, input.accountId))

      return { success: true }
    }),
})
