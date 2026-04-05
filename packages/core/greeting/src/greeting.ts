import type { GreetingInput, GreetingOutput } from './schema'

/**
 * Creates a greeting message from validated input.
 * @see docs/api.md
 */
export function createGreeting(input: GreetingInput): GreetingOutput {
  return {
    message: `Hello, ${input.name}! Welcome to Adrise.`,
    timestamp: new Date().toISOString(),
  }
}
