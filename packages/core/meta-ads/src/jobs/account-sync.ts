import { eq, sql } from 'drizzle-orm'
import { metaAdAccounts } from '@egnis/infra-d1'
import { withRetry, type CollectorJob, type CollectorDeps } from '@egnis/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'

const ACCOUNT_FIELDS = 'account_id,name,currency,timezone_name,account_status,amount_spent,spend_cap'

/**
 * 단일 계정 동기화 — Workflow Step에서 호출.
 * 비활성 계정(status 2,100,101) 자동 비활성화.
 */
export async function syncAccount(deps: CollectorDeps, accountId: string): Promise<number> {
  const client = new MetaClient({
    token: deps.env.META_ACCESS_TOKEN,
    apiVersion: deps.env.META_API_VERSION,
  })

  await client.verifyToken()

  const data = await withRetry(
    () => client.fetchJson<Record<string, unknown>>(
      `/act_${accountId}`,
      { fields: ACCOUNT_FIELDS },
    ),
    { isRetryable: isRetryableMetaError },
  )

  const status = data.account_status as number

  if ([2, 100, 101].includes(status)) {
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

/** Cron Job — 전체 활성 계정 대상 (하위 호환). */
export const accountSyncJob: CollectorJob = {
  name: 'meta-account-sync',
  crons: ['0 18 * * *'],
  async execute(deps) {
    const activeAccounts = await deps.d1
      .select({ accountId: metaAdAccounts.accountId })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.isActive, true))

    let processed = 0
    for (const { accountId } of activeAccounts) {
      try {
        processed += await syncAccount(deps, accountId)
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-account-sync] Account ${accountId} failed: ${msg}`)
      }
    }
    return { success: true, recordsProcessed: processed }
  },
}
