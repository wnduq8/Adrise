import { router, protectedProcedure } from '@egnis/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { metaAdAccounts } from '@egnis/infra-d1'

/**
 * tRPC router for account settings management.
 * Provides listing and toggling of Meta ad accounts.
 * @see docs/api.md
 */

export const settingsRouter = router({
  /**
   * List all Meta ad accounts with their sync status.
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
      syncedAt: row.syncedAt,
    }))
  }),

  /**
   * Toggle an ad account's is_active status.
   * Controls whether the account is synced and visible in the dashboard.
   */
  toggleAccount: protectedProcedure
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

      // Return the updated account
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
})
