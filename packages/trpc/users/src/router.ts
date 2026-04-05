import { router, protectedProcedure, adminProcedure } from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'
import { emaUsers, emaUserAdAccounts, metaAdAccounts } from '@adrise/infra-d1'

/**
 * tRPC router for user management and account access control.
 * @see docs/api.md
 */
export const usersRouter = router({
  /** Get ad accounts the current user has access to. Admin sees all active accounts. */
  getMyAccounts: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!

    // Admin sees all active accounts
    if (user.role === 'admin') {
      const rows = await ctx.d1
        .select()
        .from(metaAdAccounts)
        .where(eq(metaAdAccounts.isActive, true))
        .orderBy(metaAdAccounts.name)

      return rows.map((r) => ({
        accountId: r.accountId,
        name: r.name,
        currency: r.currency,
        isActive: r.isActive,
      }))
    }

    // Non-admin: only assigned accounts
    const assignments = await ctx.d1
      .select({
        accountId: emaUserAdAccounts.accountId,
        permissions: emaUserAdAccounts.permissions,
      })
      .from(emaUserAdAccounts)
      .where(eq(emaUserAdAccounts.userId, user.userId))

    if (assignments.length === 0) return []

    const accountIds = assignments.map((a) => a.accountId)
    const accounts = await ctx.d1
      .select()
      .from(metaAdAccounts)
      .where(sql`${metaAdAccounts.accountId} IN ${accountIds}`)
      .orderBy(metaAdAccounts.name)

    return accounts.map((r) => ({
      accountId: r.accountId,
      name: r.name,
      currency: r.currency,
      isActive: r.isActive,
    }))
  }),

  /** List all users with their account assignments (admin + manager) */
  list: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user!.role !== 'admin' && ctx.user!.role !== 'manager') {
      throw new TRPCError({ code: 'FORBIDDEN', message: '매니저 이상 권한이 필요합니다' })
    }
    const users = await ctx.d1
      .select()
      .from(emaUsers)
      .orderBy(emaUsers.name)

    const assignments = await ctx.d1
      .select()
      .from(emaUserAdAccounts)

    const assignmentMap = new Map<string, string[]>()
    for (const a of assignments) {
      const list = assignmentMap.get(a.userId) ?? []
      list.push(a.accountId)
      assignmentMap.set(a.userId, list)
    }

    return users.map((u) => ({
      userId: u.userId,
      email: u.email,
      name: u.name,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt,
      accountIds: assignmentMap.get(u.userId) ?? [],
    }))
  }),

  /** Assign an ad account to a user (admin + manager) */
  assignAccount: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        accountId: z.string(),
        permissions: z.array(z.string()).optional().default(['dashboard']),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user!.role !== 'admin' && ctx.user!.role !== 'manager') {
        throw new TRPCError({ code: 'FORBIDDEN', message: '매니저 이상 권한이 필요합니다' })
      }
      await ctx.d1
        .insert(emaUserAdAccounts)
        .values({
          userId: input.userId,
          accountId: input.accountId,
          permissions: JSON.stringify(input.permissions),
        })
        .onConflictDoUpdate({
          target: [emaUserAdAccounts.userId, emaUserAdAccounts.accountId],
          set: { permissions: JSON.stringify(input.permissions) },
        })

      return { success: true }
    }),

  /** Remove an ad account from a user (admin + manager) */
  removeAccount: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        accountId: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user!.role !== 'admin' && ctx.user!.role !== 'manager') {
        throw new TRPCError({ code: 'FORBIDDEN', message: '매니저 이상 권한이 필요합니다' })
      }
      await ctx.d1
        .delete(emaUserAdAccounts)
        .where(
          sql`${emaUserAdAccounts.userId} = ${input.userId} AND ${emaUserAdAccounts.accountId} = ${input.accountId}`,
        )

      return { success: true }
    }),

  /** Update user role (admin only, cannot change own role) */
  updateRole: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        role: z.enum(['admin', 'manager', 'viewer']),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user!.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인의 역할은 변경할 수 없습니다' })
      }

      await ctx.d1
        .update(emaUsers)
        .set({ role: input.role, updatedAt: new Date().toISOString() })
        .where(eq(emaUsers.userId, input.userId))

      return { success: true }
    }),

  /** Deactivate a user (admin only, cannot deactivate self) */
  deactivate: adminProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user!.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인을 비활성화할 수 없습니다' })
      }

      await ctx.d1
        .update(emaUsers)
        .set({ isActive: false, updatedAt: new Date().toISOString() })
        .where(eq(emaUsers.userId, input.userId))

      return { success: true }
    }),
})
