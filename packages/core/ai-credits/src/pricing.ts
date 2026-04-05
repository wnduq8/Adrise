// packages/core/ai-credits/src/pricing.ts
import { z } from 'zod'

/** Supported Claude models */
export const aiModelSchema = z.enum([
  'claude-sonnet-4-20250514',
  'claude-opus-4-20250514',
  'claude-haiku-4-5-20251001',
])
export type AiModel = z.infer<typeof aiModelSchema>

/** Model display names */
export const AI_MODEL_LABELS: Record<AiModel, string> = {
  'claude-sonnet-4-20250514': 'Sonnet (기본)',
  'claude-opus-4-20250514': 'Opus (심층)',
  'claude-haiku-4-5-20251001': 'Haiku (빠른)',
}

/** Default model */
export const DEFAULT_AI_MODEL: AiModel = 'claude-sonnet-4-20250514'

/**
 * Credit pricing per 1K tokens (KRW).
 * Includes ~50% margin over Anthropic list price.
 */
const MODEL_PRICING: Record<AiModel, { input: number; output: number }> = {
  'claude-sonnet-4-20250514':  { input: 5, output: 25 },
  'claude-opus-4-20250514':    { input: 20, output: 100 },
  'claude-haiku-4-5-20251001': { input: 1.5, output: 10 },
}

/**
 * Calculate credits to deduct for a given API call.
 * Returns integer (rounded up — never undercharge).
 */
export function calculateCredits(
  model: AiModel,
  inputTokens: number,
  outputTokens: number,
): number {
  const pricing = MODEL_PRICING[model]
  const cost = (inputTokens / 1000) * pricing.input + (outputTokens / 1000) * pricing.output
  return Math.ceil(cost)
}

/** Minimum balance required to make a request */
export const MIN_BALANCE_FOR_REQUEST = 100
