import { initTRPC, TRPCError } from '@trpc/server'
import { adriseUserAdAccounts, type D1Client } from '@adrise/infra-d1'
import { eq, and } from 'drizzle-orm'
import { hasMinRole } from '@adrise/core-auth'
import type { UserRole } from '@adrise/core-auth'

/**
 * Authenticated user injected from KV session.
 * null when unauthenticated.
 */
export interface AuthUser {
  userId: string
  email: string
  name: string
  role: UserRole
  ownerId: string | null
}

/**
 * Shared tRPC context — injected at Worker bootstrap via Hono env.
 * @see docs/api.md
 */
export interface TRPCContext {
  d1: D1Client
  kv?: KVNamespace
  user: AuthUser | null
  encryptionSecret?: string
  anthropicApiKey?: string
}

const t = initTRPC.context<TRPCContext>().create()

/** Middleware: require authenticated user */
const isAuthed = t.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })
  }
  return next({ ctx: { ...ctx, user: ctx.user } })
})

/** Middleware factory: require minimum role */
function requireRole(minRole: UserRole, message: string) {
  return t.middleware(async ({ ctx, next }) => {
    if (!ctx.user) {
      throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })
    }
    if (!hasMinRole(ctx.user.role, minRole)) {
      throw new TRPCError({ code: 'FORBIDDEN', message })
    }
    return next({ ctx: { ...ctx, user: ctx.user } })
  })
}

const isAdminRole = requireRole('admin', '관리자 권한이 필요합니다')
const isMasterRole = requireRole('master', '마스터 권한이 필요합니다')
const isSuperAdminRole = requireRole('superadmin', '최고 관리자 권한이 필요합니다')

/** Middleware: verify user's master has access to the requested accountId */
const accountAccessMiddleware = t.middleware(async ({ ctx, getRawInput, next }) => {
  const input = (await getRawInput()) as { accountId?: string }
  if (!input?.accountId) return next()

  const user = ctx.user
  if (!user) throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })

  // superadmin bypasses
  if (user.role === 'superadmin') return next()

  // Determine master ID
  const masterId = user.role === 'master' ? user.userId : user.ownerId
  if (!masterId) throw new TRPCError({ code: 'FORBIDDEN', message: '계정 접근 권한이 없습니다' })

  // Check master has this account assigned
  const access = await ctx.d1
    .select()
    .from(adriseUserAdAccounts)
    .where(and(
      eq(adriseUserAdAccounts.userId, masterId),
      eq(adriseUserAdAccounts.accountId, input.accountId)
    ))
    .limit(1)

  if (access.length === 0) {
    throw new TRPCError({ code: 'FORBIDDEN', message: '이 광고계정에 접근 권한이 없습니다' })
  }

  return next()
})

export const router = t.router
export const publicProcedure = t.procedure
export const protectedProcedure: typeof t.procedure = t.procedure.use(isAuthed) as typeof t.procedure
export const adminProcedure: typeof t.procedure = t.procedure.use(isAdminRole) as typeof t.procedure
export const masterProcedure: typeof t.procedure = t.procedure.use(isMasterRole) as typeof t.procedure
export const superadminProcedure: typeof t.procedure = t.procedure.use(isSuperAdminRole) as typeof t.procedure
export const accountProcedure: typeof t.procedure = t.procedure.use(isAuthed).use(accountAccessMiddleware) as typeof t.procedure
export const middleware = t.middleware
