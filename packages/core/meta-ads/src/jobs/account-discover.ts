import { eq, sql } from 'drizzle-orm'
import { metaAdAccounts } from '@adrise/infra-d1'
import { withRetry, type CollectorJob } from '@adrise/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'
import { getAllAccountTokens } from '../utils'

const ACCOUNT_FIELDS = 'account_id,name,currency,timezone_name,account_status,amount_spent,spend_cap'

/**
 * 토큰에 연결된 모든 광고 계정을 D1에 자동 등록.
 * 신규 계정은 is_active=false로 등록 (web에서 수동 활성화).
 * 기존 계정은 메타 정보만 업데이트 (is_active는 건드리지 않음).
 * @see docs/Meta_data_pipeline.md §4 Step 1
 */
export const accountDiscoverJob: CollectorJob = {
  name: 'meta-account-discover',
  crons: ['0 18 * * *'],

  async execute(deps) {
    // 첫 번째 활성 계정의 토큰으로 /me/adaccounts 호출
    const tokenMap = await getAllAccountTokens(deps.d1, deps.env.ENCRYPTION_SECRET ?? '')
    const firstToken = tokenMap.values().next().value
    if (!firstToken) {
      console.error('[account-discover] No account tokens found in D1, skipping')
      return { success: false, recordsProcessed: 0 }
    }

    const client = new MetaClient({
      token: firstToken,
      apiVersion: deps.env.META_API_VERSION,
    })

    await client.verifyToken()

    // /me/adaccounts 로 접근 가능한 전체 계정 조회
    const allAccounts = await withRetry(
      () => client.fetchAllPages<Record<string, any>>(
        '/me/adaccounts',
        { fields: ACCOUNT_FIELDS },
      ),
      { isRetryable: isRetryableMetaError },
    )

    const now = sql`datetime('now')`
    let processed = 0

    for (const account of allAccounts) {
      await deps.d1.insert(metaAdAccounts).values({
        accountId: account.account_id,
        name: account.name,
        currency: account.currency ?? 'KRW',
        timezoneName: account.timezone_name ?? 'Asia/Seoul',
        accountStatus: account.account_status ?? null,
        amountSpent: account.amount_spent ? Number(account.amount_spent) : null,
        spendCap: account.spend_cap ? Number(account.spend_cap) : null,
        isActive: false,
        syncedAt: now,
      }).onConflictDoUpdate({
        target: metaAdAccounts.accountId,
        set: {
          // is_active는 업데이트하지 않음 — web에서 관리
          name: account.name,
          currency: account.currency ?? 'KRW',
          timezoneName: account.timezone_name ?? 'Asia/Seoul',
          accountStatus: account.account_status ?? null,
          amountSpent: account.amount_spent ? Number(account.amount_spent) : null,
          spendCap: account.spend_cap ? Number(account.spend_cap) : null,
          syncedAt: now,
        },
      })
      processed++
    }

    return { success: true, recordsProcessed: processed }
  },
}
