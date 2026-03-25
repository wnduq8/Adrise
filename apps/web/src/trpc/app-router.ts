import { initTRPC } from '@trpc/server'
import { greetingRouter } from '@egnis/trpc-greeting'

/**
 * Root tRPC application router.
 * Assembles routers from packages — no business logic here.
 */
const t = initTRPC.create()

export const appRouter = t.router({
  greeting: greetingRouter,
})

export type AppRouter = typeof appRouter
