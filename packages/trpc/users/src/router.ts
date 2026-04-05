import {
  router,
  protectedProcedure,
  adminProcedure,
  masterProcedure,
  superadminProcedure,
} from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'
import { adriseUsers, adriseUserAdAccounts, metaAdAccounts } from '@adrise/infra-d1'
import { hashPassword, hasMinRole, passwordSchema, userRoleSchema } from '@adrise/core-auth'
import type { UserRole } from '@adrise/core-auth'
import { nanoid } from 'nanoid'

/**
 * tRPC router for user management and account access control.
 * @see docs/api.md
 */
export const usersRouter = router({
  /** Get ad accounts the current user has access to */
  getMyAccounts: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!

    // superadmin sees all active accounts
    if (user.role === 'superadmin') {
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

    // All other roles: only assigned accounts
    const assignments = await ctx.d1
      .select({
        accountId: adriseUserAdAccounts.accountId,
        permissions: adriseUserAdAccounts.permissions,
      })
      .from(adriseUserAdAccounts)
      .where(eq(adriseUserAdAccounts.userId, user.userId))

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

  /** List users (superadmin: all; master: self + sub-users; admin: same owner scope) */
  list: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!

    if (!hasMinRole(user.role, 'admin')) {
      throw new TRPCError({ code: 'FORBIDDEN', message: '관리자 이상 권한이 필요합니다' })
    }

    let usersQuery

    if (user.role === 'superadmin') {
      usersQuery = ctx.d1.select().from(adriseUsers).orderBy(adriseUsers.name)
    } else if (user.role === 'master') {
      usersQuery = ctx.d1
        .select()
        .from(adriseUsers)
        .where(sql`${adriseUsers.userId} = ${user.userId} OR ${adriseUsers.ownerId} = ${user.userId}`)
        .orderBy(adriseUsers.name)
    } else {
      usersQuery = ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.ownerId, user.ownerId!))
        .orderBy(adriseUsers.name)
    }

    const users = await usersQuery

    const userIds = users.map((u) => u.userId)
    let assignments: { userId: string; accountId: string }[] = []
    if (userIds.length > 0) {
      // Batch to avoid D1 100-param limit
      for (let i = 0; i < userIds.length; i += 90) {
        const batch = userIds.slice(i, i + 90)
        const rows = await ctx.d1
          .select({ userId: adriseUserAdAccounts.userId, accountId: adriseUserAdAccounts.accountId })
          .from(adriseUserAdAccounts)
          .where(sql`${adriseUserAdAccounts.userId} IN (${sql.join(batch.map(id => sql`${id}`), sql`, `)})`)
        assignments.push(...rows)
      }
    }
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
      ownerId: u.ownerId,
      createdAt: u.createdAt,
      accountIds: assignmentMap.get(u.userId) ?? [],
    }))
  }),

  /** Assign an ad account to a user */
  assignAccount: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        accountId: z.string(),
        permissions: z.array(z.string()).optional().default(['dashboard']),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .insert(adriseUserAdAccounts)
        .values({
          userId: input.userId,
          accountId: input.accountId,
          permissions: JSON.stringify(input.permissions),
        })
        .onConflictDoUpdate({
          target: [adriseUserAdAccounts.userId, adriseUserAdAccounts.accountId],
          set: { permissions: JSON.stringify(input.permissions) },
        })

      return { success: true }
    }),

  /** Remove an ad account from a user */
  removeAccount: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        accountId: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .delete(adriseUserAdAccounts)
        .where(
          sql`${adriseUserAdAccounts.userId} = ${input.userId} AND ${adriseUserAdAccounts.accountId} = ${input.accountId}`,
        )

      return { success: true }
    }),

  /** Update user role (cannot assign role >= own, cannot modify user with role >= own) */
  updateRole: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        role: userRoleSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!

      if (actor.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인의 역할은 변경할 수 없습니다' })
      }

      if (hasMinRole(input.role, actor.role as UserRole)) {
        throw new TRPCError({ code: 'FORBIDDEN', message: '자신보다 높거나 같은 역할을 부여할 수 없습니다' })
      }

      const target = (await ctx.d1.select().from(adriseUsers).where(eq(adriseUsers.userId, input.userId)).limit(1))[0]
      if (!target) throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다' })
      if (hasMinRole(target.role as UserRole, actor.role as UserRole)) {
        throw new TRPCError({ code: 'FORBIDDEN', message: '자신과 같거나 높은 역할의 사용자를 수정할 수 없습니다' })
      }

      await ctx.d1
        .update(adriseUsers)
        .set({ role: input.role, updatedAt: new Date().toISOString() })
        .where(eq(adriseUsers.userId, input.userId))

      return { success: true }
    }),

  /** Deactivate a user (cannot deactivate self or user with role >= own) */
  deactivate: adminProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!

      if (actor.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인을 비활성화할 수 없습니다' })
      }

      const target = (await ctx.d1.select().from(adriseUsers).where(eq(adriseUsers.userId, input.userId)).limit(1))[0]
      if (!target) throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다' })
      if (hasMinRole(target.role as UserRole, actor.role as UserRole)) {
        throw new TRPCError({ code: 'FORBIDDEN', message: '자신과 같거나 높은 역할의 사용자를 비활성화할 수 없습니다' })
      }

      await ctx.d1
        .update(adriseUsers)
        .set({ isActive: false, updatedAt: new Date().toISOString() })
        .where(eq(adriseUsers.userId, input.userId))

      return { success: true }
    }),

  /** Create a master account (superadmin only) */
  createMaster: superadminProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: passwordSchema,
        name: z.string().min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.email, input.email))
        .limit(1)
      if (existing.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: '이미 등록된 이메일입니다' })
      }

      const userId = nanoid()
      const passwordHash = await hashPassword(input.password)

      await ctx.d1.insert(adriseUsers).values({
        userId,
        email: input.email,
        name: input.name,
        passwordHash,
        role: 'master',
        ownerId: null,
        isActive: true,
      })

      return { userId }
    }),

  /** Create a sub-user under the current master */
  createSubUser: masterProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: passwordSchema,
        name: z.string().min(1),
        role: z.enum(['admin', 'manager', 'viewer']),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!
      const masterId = actor.role === 'master' ? actor.userId : actor.ownerId

      if (!masterId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '마스터 계정을 확인할 수 없습니다' })
      }

      const existing = await ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.email, input.email))
        .limit(1)
      if (existing.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: '이미 등록된 이메일입니다' })
      }

      const userId = nanoid()
      const passwordHash = await hashPassword(input.password)

      await ctx.d1.insert(adriseUsers).values({
        userId,
        email: input.email,
        name: input.name,
        passwordHash,
        role: input.role,
        ownerId: masterId,
        isActive: true,
      })

      return { userId }
    }),

  /** Reset a user's password */
  resetPassword: masterProcedure
    .input(
      z.object({
        userId: z.string(),
        newPassword: passwordSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!

      if (actor.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인의 비밀번호는 이 API로 변경할 수 없습니다' })
      }

      const target = (await ctx.d1.select().from(adriseUsers).where(eq(adriseUsers.userId, input.userId)).limit(1))[0]
      if (!target) throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다' })

      if (actor.role !== 'superadmin') {
        const masterId = actor.role === 'master' ? actor.userId : actor.ownerId
        if (target.ownerId !== masterId) {
          throw new TRPCError({ code: 'FORBIDDEN', message: '해당 사용자의 비밀번호를 리셋할 권한이 없습니다' })
        }
      }

      const passwordHash = await hashPassword(input.newPassword)

      await ctx.d1
        .update(adriseUsers)
        .set({ passwordHash, updatedAt: new Date().toISOString() })
        .where(eq(adriseUsers.userId, input.userId))

      return { success: true }
    }),

  /** List all master accounts with their assigned ad accounts (superadmin only) */
  listMasters: superadminProcedure.query(async ({ ctx }) => {
    const masters = await ctx.d1
      .select()
      .from(adriseUsers)
      .where(eq(adriseUsers.role, 'master'))
      .orderBy(adriseUsers.name)

    const masterIds = masters.map((m) => m.userId)
    let assignmentRows: { userId: string; accountId: string }[] = []
    if (masterIds.length > 0) {
      for (let i = 0; i < masterIds.length; i += 90) {
        const batch = masterIds.slice(i, i + 90)
        const rows = await ctx.d1
          .select({ userId: adriseUserAdAccounts.userId, accountId: adriseUserAdAccounts.accountId })
          .from(adriseUserAdAccounts)
          .where(sql`${adriseUserAdAccounts.userId} IN (${sql.join(batch.map(id => sql`${id}`), sql`, `)})`)
        assignmentRows.push(...rows)
      }
    }
    const assignmentMap = new Map<string, string[]>()
    for (const a of assignmentRows) {
      const list = assignmentMap.get(a.userId) ?? []
      list.push(a.accountId)
      assignmentMap.set(a.userId, list)
    }

    const subUserCountRows = await ctx.d1
      .select({
        ownerId: adriseUsers.ownerId,
        count: sql<number>`COUNT(*)`,
      })
      .from(adriseUsers)
      .where(sql`${adriseUsers.ownerId} IS NOT NULL`)
      .groupBy(adriseUsers.ownerId)
    const subUserCounts = new Map<string, number>()
    for (const row of subUserCountRows) {
      if (row.ownerId) subUserCounts.set(row.ownerId, Number(row.count))
    }

    const accounts = await ctx.d1.select().from(metaAdAccounts).orderBy(metaAdAccounts.name)
    const accountNameMap = new Map<string, string>()
    for (const a of accounts) {
      accountNameMap.set(a.accountId, a.name)
    }

    return masters.map((m) => ({
      userId: m.userId,
      email: m.email,
      name: m.name,
      isActive: m.isActive,
      createdAt: m.createdAt,
      accounts: (assignmentMap.get(m.userId) ?? []).map((id) => ({
        accountId: id,
        name: accountNameMap.get(id) ?? id,
      })),
      subUserCount: subUserCounts.get(m.userId) ?? 0,
    }))
  }),

  /** Assign an ad account to a master (superadmin only) */
  assignAccountToMaster: superadminProcedure
    .input(z.object({
      masterId: z.string(),
      accountId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .insert(adriseUserAdAccounts)
        .values({
          userId: input.masterId,
          accountId: input.accountId,
          permissions: '["dashboard"]',
        })
        .onConflictDoUpdate({
          target: [adriseUserAdAccounts.userId, adriseUserAdAccounts.accountId],
          set: { permissions: '["dashboard"]' },
        })

      return { success: true }
    }),

  /** Remove an ad account from a master (superadmin only) */
  removeAccountFromMaster: superadminProcedure
    .input(z.object({
      masterId: z.string(),
      accountId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .delete(adriseUserAdAccounts)
        .where(
          sql`${adriseUserAdAccounts.userId} = ${input.masterId} AND ${adriseUserAdAccounts.accountId} = ${input.accountId}`,
        )

      return { success: true }
    }),
})
