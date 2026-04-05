import { eq, sql, inArray } from 'drizzle-orm'
import { metaAdAccounts, todaySpend, campaigns } from '@adrise/infra-d1'
import { withRetry, type CollectorJob, type AccountResult } from '@adrise/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'
import { todayForTz, getAllAccountTokens } from '../utils'

const TODAY_FIELDS = 'campaign_id,campaign_name,spend,impressions,clicks'
const INTER_ACCOUNT_DELAY_MS = 1_000
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * 15분 단위 실시간 당일 지출 수집
 * OPT-2: campaigns 테이블 N+1 쿼리 제거 (inArray로 1회 조회)
 * @see docs/Meta_data_pipeline.md §6
 */
export const todaySpendFetchJob: CollectorJob = {
  name: 'meta-today-spend',
  crons: ['*/15 * * * *'],

  async execute(deps) {
    const tokenMap = await getAllAccountTokens(deps.d1, deps.env.ENCRYPTION_SECRET ?? '')

    const activeAccounts = await deps.d1
      .select({ accountId: metaAdAccounts.accountId, name: metaAdAccounts.name, timezoneName: metaAdAccounts.timezoneName })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.isActive, true))

    const now = sql`datetime('now')`

    let processed = 0
    const accountResults: AccountResult[] = []

    for (const { accountId, name, timezoneName } of activeAccounts) {
      const token = tokenMap.get(accountId)
      if (!token) {
        accountResults.push({ accountId, accountName: name ?? undefined, status: 'failed', records: 0, error: 'No access token' })
        continue
      }
      const client = new MetaClient({ token, apiVersion: deps.env.META_API_VERSION })
      const today = todayForTz(timezoneName ?? 'Asia/Seoul')
      const timeRange = JSON.stringify({ since: today, until: today })
      const accountName = name ?? undefined
      try {
        const rows = await withRetry(
          () => client.fetchAllPages<Record<string, any>>(
            `/act_${accountId}/insights`,
            {
              fields: TODAY_FIELDS,
              level: 'campaign',
              time_range: timeRange,
              limit: '500',
            },
          ),
          { isRetryable: isRetryableMetaError },
        )

        if (rows.length === 0) {
          accountResults.push({ accountId, accountName, status: 'ok', records: 0 })
          continue
        }

        // OPT-2: 캠페인 daily_budget/budget_remaining을 1회 조회로 가져옴
        const campaignIds = rows.map((r) => r.campaign_id).filter(Boolean)
        const campaignMap = new Map<string, { dailyBudget: number | null; budgetRemaining: number | null }>()

        if (campaignIds.length > 0) {
          const campaignRows = await deps.d1
            .select({
              campaignId: campaigns.campaignId,
              dailyBudget: campaigns.dailyBudget,
              budgetRemaining: campaigns.budgetRemaining,
            })
            .from(campaigns)
            .where(inArray(campaigns.campaignId, campaignIds))

          for (const c of campaignRows) {
            campaignMap.set(c.campaignId, { dailyBudget: c.dailyBudget, budgetRemaining: c.budgetRemaining })
          }
        }

        let accountProcessed = 0
        for (const row of rows) {
          const spend = Number(row.spend ?? 0)
          // spend가 0인 캠페인은 today_spend에 기록하지 않음
          if (spend === 0) continue
          const campaign = campaignMap.get(row.campaign_id)
          const dailyBudget = campaign?.dailyBudget ?? null
          const budgetRemaining = campaign?.budgetRemaining ?? null
          const spendRatio = dailyBudget && dailyBudget > 0 ? spend / dailyBudget : null

          await deps.d1.insert(todaySpend).values({
            accountId,
            campaignId: row.campaign_id,
            campaignName: row.campaign_name ?? null,
            spend,
            impressions: Number(row.impressions ?? 0),
            clicks: Number(row.clicks ?? 0),
            dailyBudget,
            budgetRemaining,
            spendRatio,
            syncedAt: now,
          }).onConflictDoUpdate({
            target: [todaySpend.accountId, todaySpend.campaignId],
            set: {
              campaignName: row.campaign_name ?? null,
              spend,
              impressions: Number(row.impressions ?? 0),
              clicks: Number(row.clicks ?? 0),
              dailyBudget,
              budgetRemaining,
              spendRatio,
              syncedAt: now,
            },
          })
          accountProcessed++
        }
        processed += accountProcessed
        accountResults.push({ accountId, accountName, status: 'ok', records: accountProcessed })
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-today-spend] Account ${accountId} failed: ${msg}`)
        accountResults.push({ accountId, accountName, status: 'failed', records: 0, error: msg })
      }

      // 계정 간 쿨다운 (rate limit 보호)
      await sleep(INTER_ACCOUNT_DELAY_MS)
    }

    return { success: true, recordsProcessed: processed, accounts: accountResults }
  },
}

/**
 * 매일 00:05 KST today_spend 테이블 초기화
 * Cron: 5 15 * * * UTC
 */
export const todaySpendResetJob: CollectorJob = {
  name: 'meta-today-spend-reset',
  crons: ['5 15 * * *'],

  async execute(deps) {
    await deps.d1.delete(todaySpend)
    return { success: true, recordsProcessed: 0 }
  },
}
