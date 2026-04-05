import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { dailyInsights } from '@adrise/infra-d1'
import { withRetry, type CollectorJob, type CollectorDeps, type AccountResult } from '@adrise/core-collector'
import { isRetryableMetaError } from '../client'
import { createMetaClientFromDeps, getActiveAccounts, getAllAccountTokens, todayForTz } from '../utils'

/**
 * 실시간 수집용 핵심 필드 21개.
 * 전체 39개 중 대시보드 소재 분석에 필요한 필드만 선별.
 * @see docs/realtime-insights-plan.md §4
 */
const REALTIME_INSIGHT_FIELDS = 'account_id,campaign_id,adset_id,ad_id,impressions,reach,clicks,inline_link_clicks,spend,cpc,cpm,ctr,actions,action_values,purchase_roas,video_play_actions,video_p25_watched_actions,video_p50_watched_actions,video_p75_watched_actions,video_p100_watched_actions,video_avg_time_watched_actions'

const ACTIVE_PAUSED_FILTER = JSON.stringify([{ field: 'campaign.effective_status', operator: 'IN', value: ['ACTIVE', 'PAUSED'] }])

/** KV dedup 최소 간격 (ms). 30분 크론 대비 5분 버퍼. */
const DEDUP_INTERVAL_MS = 25 * 60 * 1000

/** 계정 간 쿨다운 (ms). rate limit 보호. */
const INTER_ACCOUNT_DELAY_MS = 2_000

/** D1 write batch 간격. */
const BATCH_SIZE = 50
const BATCH_DELAY_MS = 1_000

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Realtime insight row → D1 values 변환 (21개 필드만). */
function mapRealtimeInsightRow(row: Record<string, any>, now: ReturnType<typeof sql>) {
  const jsonOrNull = (v: unknown) => v ? JSON.stringify(v) : null
  return {
    accountId: row.account_id,
    campaignId: row.campaign_id ?? null,
    adsetId: row.adset_id ?? null,
    adId: row.ad_id ?? null,
    dateStart: row.date_start,
    dateStop: row.date_stop,
    level: 'ad' as const,
    impressions: Number(row.impressions ?? 0),
    reach: Number(row.reach ?? 0),
    clicks: Number(row.clicks ?? 0),
    inlineLinkClicks: Number(row.inline_link_clicks ?? 0),
    spend: Number(row.spend ?? 0),
    cpc: Number(row.cpc ?? 0),
    cpm: Number(row.cpm ?? 0),
    ctr: Number(row.ctr ?? 0),
    actions: jsonOrNull(row.actions),
    actionValues: jsonOrNull(row.action_values),
    purchaseRoas: jsonOrNull(row.purchase_roas),
    videoPlayActions: jsonOrNull(row.video_play_actions),
    videoP25WatchedActions: jsonOrNull(row.video_p25_watched_actions),
    videoP50WatchedActions: jsonOrNull(row.video_p50_watched_actions),
    videoP75WatchedActions: jsonOrNull(row.video_p75_watched_actions),
    videoP100WatchedActions: jsonOrNull(row.video_p100_watched_actions),
    videoAvgTimeWatchedActions: jsonOrNull(row.video_avg_time_watched_actions),
    syncedAt: now,
  }
}

/** 단일 계정 실시간 인사이트 수집 (오늘, ad 레벨). */
export async function fetchRealtimeInsightsForAccount(deps: CollectorDeps, accountId: string, tz: string = 'Asia/Seoul'): Promise<number> {
  const client = createMetaClientFromDeps(deps.env)

  const today = todayForTz(tz)
  const timeRange = JSON.stringify({ since: today, until: today })
  const now = sql`datetime('now')`

  const rows = await withRetry(
    () => client.fetchAllPages<Record<string, any>>(
      `/act_${accountId}/insights`,
      { fields: REALTIME_INSIGHT_FIELDS, level: 'ad', time_range: timeRange, time_increment: '1', filtering: ACTIVE_PAUSED_FILTER, limit: '500' },
    ),
    { isRetryable: isRetryableMetaError },
  )

  let processed = 0

  for (const row of rows) {
    const values = mapRealtimeInsightRow(row, now)

    await deps.d1.insert(dailyInsights).values(values).onConflictDoUpdate({
      target: [dailyInsights.accountId, dailyInsights.campaignId, dailyInsights.adsetId, dailyInsights.adId, dailyInsights.dateStart, dailyInsights.level],
      set: {
        impressions: values.impressions,
        reach: values.reach,
        clicks: values.clicks,
        inlineLinkClicks: values.inlineLinkClicks,
        spend: values.spend,
        cpc: values.cpc,
        cpm: values.cpm,
        ctr: values.ctr,
        actions: values.actions,
        actionValues: values.actionValues,
        purchaseRoas: values.purchaseRoas,
        videoPlayActions: values.videoPlayActions,
        videoP25WatchedActions: values.videoP25WatchedActions,
        videoP50WatchedActions: values.videoP50WatchedActions,
        videoP75WatchedActions: values.videoP75WatchedActions,
        videoP100WatchedActions: values.videoP100WatchedActions,
        videoAvgTimeWatchedActions: values.videoAvgTimeWatchedActions,
        syncedAt: now,
      },
    })
    processed++

    if (processed % BATCH_SIZE === 0) await sleep(BATCH_DELAY_MS)
  }

  return processed
}

/**
 * 실시간 Ad 레벨 인사이트 수집 (30분 주기).
 * - 오늘 날짜만 수집 (백필 불필요)
 * - 다중 계정 순차 처리 + KV dedup + 계정 간 쿨다운
 * - 21개 핵심 필드만 fetch → backfill이 수집한 나머지 필드 보존
 * @see docs/realtime-insights-plan.md
 */
export const realtimeInsightsFetchJob: CollectorJob = {
  name: 'meta-realtime-insights',
  crons: ['*/30 * * * *'],

  async execute(deps) {
    const tokenMap = await getAllAccountTokens(deps.d1, deps.env.ENCRYPTION_SECRET ?? '')

    const activeAccounts = await getActiveAccounts(deps.d1)
    let totalProcessed = 0
    const accounts: AccountResult[] = []

    for (const { accountId, name, timezoneName } of activeAccounts) {
      const accountName = name ?? undefined

      const token = tokenMap.get(accountId)
      if (!token) {
        accounts.push({ accountId, accountName, status: 'failed', records: 0, error: 'No access token' })
        continue
      }

      // KV dedup: 25분 이내 수집 완료 → skip
      const lastSync = await deps.kv.get(`realtime-insights-last:${accountId}`, z.number())
      if (lastSync && Date.now() - lastSync < DEDUP_INTERVAL_MS) {
        console.log(`[meta-realtime-insights] Account ${accountId} skipped (dedup)`)
        accounts.push({ accountId, accountName, status: 'skipped', records: 0 })
        continue
      }

      // per-account deps with account-specific token
      const accountDeps = { ...deps, env: { ...deps.env, META_ACCESS_TOKEN: token } }

      try {
        const processed = await fetchRealtimeInsightsForAccount(accountDeps, accountId, timezoneName)
        totalProcessed += processed

        // KV에 마지막 수집 시간 기록 (TTL 1시간 자동 정리)
        await deps.kv.set(`realtime-insights-last:${accountId}`, Date.now(), { ttl: 3600 })
        console.log(`[meta-realtime-insights] Account ${accountId}: ${processed} records`)
        accounts.push({ accountId, accountName, status: 'ok', records: processed })
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-realtime-insights] Account ${accountId} failed: ${msg}`)
        accounts.push({ accountId, accountName, status: 'failed', records: 0, error: msg })
      }

      // 계정 간 쿨다운 (rate limit 보호)
      await sleep(INTER_ACCOUNT_DELAY_MS)
    }

    return { success: true, recordsProcessed: totalProcessed, accounts }
  },
}
