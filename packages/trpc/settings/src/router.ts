import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import type { D1Client } from '@egnis/infra-d1'
import { metaAdAccounts } from '@egnis/infra-d1'

/**
 * tRPC router for account settings management.
 * Provides listing and toggling of Meta ad accounts.
 * @see docs/api.md
 */

interface Context {
  d1: D1Client
}

const t = initTRPC.context<Context>().create()

export const settingsRouter = t.router({
  /**
   * List all Meta ad accounts with their sync status.
   */
  listAccounts: t.procedure.query(async ({ ctx }) => {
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
  toggleAccount: t.procedure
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
        throw new Error(`Account ${input.accountId} not found`)
      }

      return {
        accountId: account.accountId,
        name: account.name,
        isActive: account.isActive,
      }
    }),
})
