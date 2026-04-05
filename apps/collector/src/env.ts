import { z } from 'zod'

/**
 * Zod schema for Cloudflare Worker env/bindings validation.
 * @see docs/constraints.md
 */
export const envSchema = z.object({
  /** Cloudflare D1 database binding. */
  DB: z.custom<D1Database>(),
  /** Cloudflare KV namespace binding. */
  KV: z.custom<KVNamespace>(),
  /** Meta Account Workflow binding. */
  META_ACCOUNT_WORKFLOW: z.custom<any>(),
  /** R2 Cache Workflow binding. */
  R2_CACHE_WORKFLOW: z.custom<any>(),
  /** R2 media bucket binding. */
  MEDIA_BUCKET: z.custom<R2Bucket>(),
  /** R2 public URL base (custom domain). */
  R2_PUBLIC_URL: z.string().default('https://adrise-cdn.aijylab.com'),
  /** Competitor Ad Workflow binding. */
  COMPETITOR_AD_WORKFLOW: z.custom<any>(),
  /** Apify API token for competitor ad scraping. */
  APIFY_API_TOKEN: z.string().min(1),
  /** Meta Graph API version (e.g., "v25.0"). */
  META_API_VERSION: z.string().default('v25.0'),
  /** Meta Graph API base URL. */
  META_API_BASE_URL: z.string().default('https://graph.facebook.com/v25.0'),
  /** IT Slack webhook URL for system notifications. */
  IT_SLACK_WEBHOOK_URL: z.string().default(''),
  /** Encryption secret for sensitive data (Slack bot token). */
  ENCRYPTION_SECRET: z.string().default(''),
})

export type Env = z.infer<typeof envSchema>
