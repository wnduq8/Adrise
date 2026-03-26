import { z } from 'zod'

/**
 * Alert configuration schema — stored in KV per account.
 * Key pattern: `alert-config:{accountId}`
 * @see docs/constraints.md
 */
export const alertConfigSchema = z.object({
  slackChannel: z.string().default(''),
  reportAlerts: z.object({
    daily: z.boolean().default(false),
    weekly: z.boolean().default(false),
    monthly: z.boolean().default(false),
  }).default({}),
  budgetAlerts: z.object({
    spend70: z.boolean().default(false),
    spend90: z.boolean().default(false),
    spend100: z.boolean().default(false),
  }).default({}),
  performanceAlerts: z.object({
    roasDrop30: z.boolean().default(false),
    ctrDrop50: z.boolean().default(false),
    cpcSpike50: z.boolean().default(false),
    impressionsDrop70: z.boolean().default(false),
  }).default({}),
})

export type AlertConfig = z.infer<typeof alertConfigSchema>

export const DEFAULT_ALERT_CONFIG: AlertConfig = alertConfigSchema.parse({})
