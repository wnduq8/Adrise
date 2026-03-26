import { greetingSchema, createGreeting } from '@egnis/core-greeting'
import { router, publicProcedure } from '@egnis/trpc-context'

/**
 * tRPC router for greeting procedures.
 * Procedures are kept thin; logic lives in @egnis/core-greeting.
 * @see docs/api.md
 */

export const greetingRouter = router({
  /** Returns a greeting for the default name. */
  hello: publicProcedure.query(() => {
    return createGreeting({ name: 'World' })
  }),

  /** Returns a greeting for a given name. Input validated with shared Zod schema. */
  greet: publicProcedure
    .input(greetingSchema)
    .query(({ input }) => {
      return createGreeting(input)
    }),
})
