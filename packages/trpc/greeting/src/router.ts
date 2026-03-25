import { initTRPC } from '@trpc/server'
import { greetingSchema, createGreeting } from '@egnis/core-greeting'

/**
 * tRPC router for greeting procedures.
 * Procedures are kept thin; logic lives in @egnis/core-greeting.
 * @see docs/api.md
 */
const t = initTRPC.create()

export const greetingRouter = t.router({
  /** Returns a greeting for the default name. */
  hello: t.procedure.query(() => {
    return createGreeting({ name: 'World' })
  }),

  /** Returns a greeting for a given name. Input validated with shared Zod schema. */
  greet: t.procedure
    .input(greetingSchema)
    .query(({ input }) => {
      return createGreeting(input)
    }),
})
