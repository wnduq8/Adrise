import type { CollectorJob, CollectorDeps, Dispatcher, JobResult } from './types'

/**
 * Creates a dispatcher that routes cron events to registered jobs.
 *
 * Jobs are matched by their `crons` array — a job runs if the incoming
 * cron expression appears in its list. Each matched job executes sequentially.
 * A single job failure does not prevent other jobs from running.
 *
 * @see docs/api.md
 *
 * Usage:
 * ```typescript
 * const dispatcher = createDispatcher([
 *   metaCampaignSyncJob,
 *   metaInsightsFetchJob,
 * ])
 *
 * await dispatcher.dispatch('0 * * * *', deps)
 * ```
 */
export function createDispatcher(jobs: CollectorJob[]): Dispatcher {
  return {
    getJobNames(): string[] {
      return jobs.map((job) => job.name)
    },

    async dispatch(cron: string, deps: CollectorDeps): Promise<JobResult[]> {
      const matched = jobs.filter((job) => job.crons.includes(cron))

      if (matched.length === 0) {
        console.log(`[collector] No jobs registered for cron: ${cron}`)
        return []
      }

      const results: JobResult[] = []

      for (const job of matched) {
        console.log(`[collector] Starting job: ${job.name}`)
        try {
          const result = await job.execute(deps)
          results.push(result)
          console.log(
            `[collector] Job ${job.name} completed: ${result.recordsProcessed} records`,
          )
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          console.error(`[collector] Job ${job.name} failed: ${message}`)
          results.push({
            success: false,
            recordsProcessed: 0,
            error: message,
          })
        }
      }

      return results
    },
  }
}
