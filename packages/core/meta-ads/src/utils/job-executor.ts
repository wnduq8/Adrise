import type { CollectorDeps, JobResult } from '@adrise/core-collector'
import { getActiveAccountIds } from './account-queries'

/**
 * 전체 활성 계정에 대해 단일 계정 함수를 실행하는 표준 래퍼.
 * 계정별 try-catch로 격리. 하나 실패해도 나머지 계속 진행.
 */
export async function executeJobForAllAccounts(
  jobName: string,
  fn: (deps: CollectorDeps, accountId: string) => Promise<number>,
  deps: CollectorDeps,
): Promise<JobResult> {
  const accountIds = await getActiveAccountIds(deps.d1)

  let processed = 0
  for (const accountId of accountIds) {
    try {
      processed += await fn(deps, accountId)
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      console.error(`[${jobName}] Account ${accountId} failed: ${msg}`)
    }
  }

  return { success: true, recordsProcessed: processed }
}
