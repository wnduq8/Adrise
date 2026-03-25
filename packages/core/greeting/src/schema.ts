import { z } from 'zod'

/**
 * Input schema for greeting.
 * @see docs/api.md
 */
export const greetingSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(50, 'Name must be 50 characters or less'),
})

export type GreetingInput = z.infer<typeof greetingSchema>

export type GreetingOutput = {
  message: string
  timestamp: string
}
