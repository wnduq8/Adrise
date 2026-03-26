import { initTRPC } from '@trpc/server'
import type { D1Client } from '@egnis/infra-d1'

/**
 * Shared tRPC context — injected at Worker bootstrap via Hono env.
 * All routers receive this context through the shared `t` instance.
 *
 * @see docs/api.md
 */
export interface TRPCContext {
  d1: D1Client
  kv?: KVNamespace
}

const t = initTRPC.context<TRPCContext>().create()

export const router = t.router
export const publicProcedure = t.procedure
export const middleware = t.middleware
