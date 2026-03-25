import { eq, sql } from 'drizzle-orm'
import { metaAdAccounts } from '@egnis/infra-d1'
import { withRetry, type CollectorJob } from '@egnis/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'

const ACCOUNT_FIELDS = 'account_id,name,currency,timezone_name,account_status,amount_spent,spend_cap'

/**
 * Step 1: Token 확인 + 활성 광고 계정 정보 동기화
 * Cron: 문서 §6 — 매일 03:00 KST (0 18 * * * UTC)
 * @see docs/Meta_data_pipeline.md §4 Step 1
 */
export const accountSyncJob: CollectorJob = {
  name: 'meta-account-sync',
  crons: ['0 18 * * *'],

  async execute(deps) {
    const client = new MetaClient({
      token: deps.env.META_ACCESS_TOKEN,
      apiVersion: deps.env.META_API_VERSION,
    })

    // 1-1. 토큰 유효성 확인
    await client.verifyToken()

    // 1-2. 활성 계정 목록 조회
    const activeAccounts = await deps.d1
      .select({ accountId: metaAdAccounts.accountId })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.isActive, true))

    let processed = 0

    for (const { accountId } of activeAccounts) {
      try {
        const data = await withRetry(
          () => client.fetchJson<Record<string, unknown>>(
            `/act_${accountId}`,
            { fields: ACCOUNT_FIELDS },
          ),
          { isRetryable: isRetryableMetaError },
        )

        const status = data.account_status as number

        // 비활성 계정 자동 비활성화 (DISABLED=2, PENDING_CLOSURE=100, CLOSED=101)
        if ([2, 100, 101].includes(status)) {
          await deps.d1.update(metaAdAccounts)
            .set({ accountStatus: status, isActive: false, syncedAt: sql`datetime('now')` })
            .where(eq(metaAdAccounts.accountId, accountId))
          console.log(`[meta-account-sync] Account ${accountId} auto-disabled (status=${status})`)
          continue
        }

        await deps.d1
          .update(metaAdAccounts)
          .set({
            name: data.name as string,
            currency: data.currency as string ?? 'KRW',
            timezoneName: data.timezone_name as string ?? 'Asia/Seoul',
            accountStatus: status,
            amountSpent: data.amount_spent ? Number(data.amount_spent) : null,
            spendCap: data.spend_cap ? Number(data.spend_cap) : null,
            syncedAt: sql`datetime('now')`,
          })
          .where(eq(metaAdAccounts.accountId, accountId))

        processed++
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-account-sync] Account ${accountId} failed: ${msg}`)
      }
    }

    return { success: true, recordsProcessed: processed }
  },
}
