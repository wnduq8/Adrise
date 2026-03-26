import { initTRPC, TRPCError } from '@trpc/server'
import type { D1Client } from '@egnis/infra-d1'

/**
 * Authenticated user injected from KV session.
 * null when unauthenticated.
 */
export interface AuthUser {
  userId: string
  email: string
  name: string
  role: 'admin' | 'manager' | 'viewer'
}

/**
 * Shared tRPC context — injected at Worker bootstrap via Hono env.
 * All routers receive this context through the shared `t` instance.
 *
 * @see docs/api.md
 */
export interface TRPCContext {
  d1: D1Client
  kv?: KVNamespace
  user: AuthUser | null
}

const t = initTRPC.context<TRPCContext>().create()

/** Middleware: require authenticated user */
const isAuthed = t.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })
  }
  return next({ ctx: { ...ctx, user: ctx.user } })
})

/** Middleware: require admin role */
const isAdmin = t.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })
  }
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: '관리자 권한이 필요합니다' })
  }
  return next({ ctx: { ...ctx, user: ctx.user } })
})

export const router = t.router
export const publicProcedure = t.procedure
export const protectedProcedure = t.procedure.use(isAuthed)
export const adminProcedure = t.procedure.use(isAdmin)
export const middleware = t.middleware
