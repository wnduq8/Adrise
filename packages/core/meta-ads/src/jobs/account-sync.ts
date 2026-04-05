import { eq, sql } from 'drizzle-orm'
import { metaAdAccounts } from '@adrise/infra-d1'
import { withRetry, type CollectorJob, type CollectorDeps } from '@adrise/core-collector'
import { isRetryableMetaError } from '../client'
import { createMetaClientFromDeps, executeJobForAllAccounts } from '../utils'

const ACCOUNT_FIELDS = 'account_id,name,currency,timezone_name,account_status,amount_spent,spend_cap'
const INACTIVE_STATUSES = [2, 100, 101] // DISABLED, PENDING_CLOSURE, CLOSED

/** 단일 계정 동기화 — Workflow Step에서 호출. */
export async function syncAccount(deps: CollectorDeps, accountId: string): Promise<number> {
  const client = createMetaClientFromDeps(deps.env)
  await client.verifyToken()

  const data = await withRetry(
    () => client.fetchJson<Record<string, unknown>>(`/act_${accountId}`, { fields: ACCOUNT_FIELDS }),
    { isRetryable: isRetryableMetaError },
  )

  const status = data.account_status as number

  if (INACTIVE_STATUSES.includes(status)) {
    await deps.d1.update(metaAdAccounts)
      .set({ accountStatus: status, isActive: false, syncedAt: sql`datetime('now')` })
      .where(eq(metaAdAccounts.accountId, accountId))
    console.log(`[meta-account-sync] Account ${accountId} auto-disabled (status=${status})`)
    return 0
  }

  await deps.d1.update(metaAdAccounts).set({
    name: data.name as string,
    currency: data.currency as string ?? 'KRW',
    timezoneName: data.timezone_name as string ?? 'Asia/Seoul',
    accountStatus: status,
    amountSpent: data.amount_spent ? Number(data.amount_spent) : null,
    spendCap: data.spend_cap ? Number(data.spend_cap) : null,
    syncedAt: sql`datetime('now')`,
  }).where(eq(metaAdAccounts.accountId, accountId))

  return 1
}

/** Cron Job. */
export const accountSyncJob: CollectorJob = {
  name: 'meta-account-sync',
  crons: ['0 18 * * *'],
  execute: (deps) => executeJobForAllAccounts('meta-account-sync', syncAccount, deps),
}
