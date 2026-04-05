import type { D1Client } from '@adrise/infra-d1'
import type { KVClient } from '@adrise/infra-kv'

/**
 * Dependencies injected into every collector job.
 * @see docs/api.md
 */
export interface CollectorDeps {
  /** Typed Drizzle D1 client. */
  d1: D1Client
  /** Typed KV client. */
  kv: KVClient
  /** Flat env key-value map for secrets/config. */
  env: Record<string, string>
}

/** 계정별 수집 결과. */
export interface AccountResult {
  accountId: string
  accountName?: string
  status: 'ok' | 'failed' | 'skipped'
  records: number
  error?: string
}

/**
 * Result returned by a collector job after execution.
 * @see docs/api.md
 */
export interface JobResult {
  /** Whether the job completed without errors. */
  success: boolean
  /** Number of records processed (inserted/updated). */
  recordsProcessed: number
  /** Error message if the job failed. */
  error?: string
  /** 계정별 상세 결과 (선택). */
  accounts?: AccountResult[]
}

/**
 * Interface for a collector job.
 * Implement this to add a new data collection pipeline.
 * @see docs/api.md
 *
 * Example:
 * ```typescript
 * const metaCampaignSyncJob: CollectorJob = {
 *   name: 'meta-campaign-sync',
 *   crons: ['0 0 * * *'],
 *   async execute(deps) {
 *     // fetch campaigns, transform, upsert into D1
 *     return { success: true, recordsProcessed: 42 }
 *   },
 * }
 * ```
 */
export interface CollectorJob {
  /** Unique job identifier. */
  name: string
  /** Cron expressions that trigger this job. */
  crons: string[]
  /** Execute the collection job. */
  execute(deps: CollectorDeps): Promise<JobResult>
}

/**
 * Dispatcher instance returned by createDispatcher.
 * @see docs/api.md
 */
export interface Dispatcher {
  /** Dispatch jobs matching the given cron expression. */
  dispatch(cron: string, deps: CollectorDeps): Promise<JobResult[]>
  /** Returns the names of all registered jobs. */
  getJobNames(): string[]
}
