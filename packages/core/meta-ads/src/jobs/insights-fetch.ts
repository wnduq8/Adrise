import {dayjs} from '@adrise/core-datetime'
import { sql } from 'drizzle-orm'
import { dailyInsights } from '@adrise/infra-d1'
import { withRetry, type CollectorJob, type CollectorDeps } from '@adrise/core-collector'
import { isRetryableMetaError } from '../client'
import { createMetaClientFromDeps, executeJobForAllAccounts, daysAgoForTz } from '../utils'

const INSIGHT_FIELDS = 'account_id,campaign_id,adset_id,ad_id,impressions,reach,frequency,clicks,inline_link_clicks,outbound_clicks,spend,cpc,cpm,cpp,ctr,inline_link_click_ctr,cost_per_inline_link_click,cost_per_unique_click,actions,action_values,conversions,conversion_values,cost_per_action_type,cost_per_unique_action_type,purchase_roas,website_purchase_roas,video_play_actions,video_p25_watched_actions,video_p50_watched_actions,video_p75_watched_actions,video_p95_watched_actions,video_p100_watched_actions,video_avg_time_watched_actions,cost_per_thruplay,inline_post_engagement,cost_per_outbound_click,results,cost_per_result,objective,optimization_goal'

const LEVELS = ['campaign', 'adset', 'ad'] as const
const ACTIVE_PAUSED_FILTER = JSON.stringify([{ field: 'campaign.effective_status', operator: 'IN', value: ['ACTIVE', 'PAUSED'] }])

/** Meta insight row → D1 values 변환. */
function mapInsightRow(row: Record<string, any>, level: 'account' | 'campaign' | 'adset' | 'ad', now: ReturnType<typeof sql>) {
  const jsonOrNull = (v: unknown) => v ? JSON.stringify(v) : null
  return {
    accountId: row.account_id,
    campaignId: row.campaign_id ?? null,
    adsetId: row.adset_id ?? null,
    adId: row.ad_id ?? null,
    dateStart: row.date_start,
    dateStop: row.date_stop,
    level,
    impressions: Number(row.impressions ?? 0),
    reach: Number(row.reach ?? 0),
    frequency: Number(row.frequency ?? 0),
    clicks: Number(row.clicks ?? 0),
    inlineLinkClicks: Number(row.inline_link_clicks ?? 0),
    outboundClicks: jsonOrNull(row.outbound_clicks),
    spend: Number(row.spend ?? 0),
    cpc: Number(row.cpc ?? 0),
    cpm: Number(row.cpm ?? 0),
    cpp: Number(row.cpp ?? 0),
    costPerInlineLinkClick: Number(row.cost_per_inline_link_click ?? 0),
    costPerUniqueClick: Number(row.cost_per_unique_click ?? 0),
    ctr: Number(row.ctr ?? 0),
    inlineLinkClickCtr: Number(row.inline_link_click_ctr ?? 0),
    actions: jsonOrNull(row.actions),
    actionValues: jsonOrNull(row.action_values),
    conversions: jsonOrNull(row.conversions),
    conversionValues: jsonOrNull(row.conversion_values),
    costPerActionType: jsonOrNull(row.cost_per_action_type),
    costPerUniqueActionType: jsonOrNull(row.cost_per_unique_action_type),
    purchaseRoas: jsonOrNull(row.purchase_roas),
    websitePurchaseRoas: jsonOrNull(row.website_purchase_roas),
    videoPlayActions: jsonOrNull(row.video_play_actions),
    videoP25WatchedActions: jsonOrNull(row.video_p25_watched_actions),
    videoP50WatchedActions: jsonOrNull(row.video_p50_watched_actions),
    videoP75WatchedActions: jsonOrNull(row.video_p75_watched_actions),
    videoP95WatchedActions: jsonOrNull(row.video_p95_watched_actions),
    videoP100WatchedActions: jsonOrNull(row.video_p100_watched_actions),
    videoAvgTimeWatchedActions: jsonOrNull(row.video_avg_time_watched_actions),
    costPerThruplay: jsonOrNull(row.cost_per_thruplay),
    inlinePostEngagement: Number(row.inline_post_engagement ?? 0),
    costPerOutboundClick: jsonOrNull(row.cost_per_outbound_click),
    results: jsonOrNull(row.results),
    costPerResult: jsonOrNull(row.cost_per_result),
    objective: row.objective ?? null,
    optimizationGoal: row.optimization_goal ?? null,
    syncedAt: now,
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** 레벨 간 쿨다운 (ms). Meta API 부하 분산. */
const LEVEL_DELAY_MS = 2_000
/** 일 단위 청크 간 쿨다운 (ms). */
const CHUNK_DELAY_MS = 3_000
/** 한 번에 요청하는 최대 일수. Meta API가 큰 범위에서 에러를 반환하므로 분할. */
const MAX_DAYS_PER_CHUNK = 7

/** 공통: 지정 기간 인사이트 수집. 긴 범위는 7일 단위로 분할하여 Meta API 안정성 확보. */
async function fetchInsightsForRange(deps: CollectorDeps, accountId: string, since: string, until: string): Promise<number> {
  const client = createMetaClientFromDeps(deps.env)
  const now = sql`datetime('now')`

  // 날짜 범위를 MAX_DAYS_PER_CHUNK일 단위 청크로 분할
  const chunks: { since: string; until: string }[] = []
  let cursor = dayjs(since)
  const end = dayjs(until)

  while (cursor.isBefore(end) || cursor.isSame(end)) {
    const chunkEnd = cursor.add(MAX_DAYS_PER_CHUNK - 1, 'day')
    const actualEnd = chunkEnd.isAfter(end) ? end : chunkEnd
    chunks.push({ since: cursor.format('YYYY-MM-DD'), until: actualEnd.format('YYYY-MM-DD') })
    cursor = actualEnd.add(1, 'day')
  }

  let processed = 0
  const failedChunks: string[] = []

  for (const chunk of chunks) {
    const timeRange = JSON.stringify(chunk)

    try {
      for (const level of LEVELS) {
        const rows = await withRetry(
          () => client.fetchAllPages<Record<string, any>>(
            `/act_${accountId}/insights`,
            { fields: INSIGHT_FIELDS, level, time_range: timeRange, time_increment: '1', use_unified_attribution_setting: 'true', filtering: ACTIVE_PAUSED_FILTER, limit: '500' },
          ),
          { maxAttempts: 4, baseDelayMs: 10_000, multiplier: 3, isRetryable: isRetryableMetaError },
        )

        for (const row of rows) {
          const values = mapInsightRow(row, level, now)
          await deps.d1.insert(dailyInsights).values(values).onConflictDoUpdate({
            target: [dailyInsights.accountId, dailyInsights.campaignId, dailyInsights.adsetId, dailyInsights.adId, dailyInsights.dateStart, dailyInsights.level],
            set: { ...values, syncedAt: now },
          })
          processed++
        }

        // 레벨 간 쿨다운
        await sleep(LEVEL_DELAY_MS)
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error)
      console.error(`[insights-fetch] Account ${accountId} chunk ${chunk.since}~${chunk.until} failed: ${msg}`)
      failedChunks.push(`${chunk.since}~${chunk.until}`)
      // 실패한 청크는 skip하고 다음 청크로 진행
      await sleep(CHUNK_DELAY_MS)
      continue
    }

    console.log(`[insights-fetch] Account ${accountId} chunk ${chunk.since}~${chunk.until}: ${processed} records so far`)

    // 청크 간 쿨다운 (마지막 청크 제외)
    if (chunk !== chunks[chunks.length - 1]) {
      await sleep(CHUNK_DELAY_MS)
    }
  }

  if (failedChunks.length > 0) {
    console.warn(`[insights-fetch] Account ${accountId}: ${failedChunks.length} chunks failed: ${failedChunks.join(', ')}`)
  }

  return processed
}

/** 계정 추가 시 1회 백필 (D-30~D-1). */
export async function fetchBackfillInsightsForAccount(deps: CollectorDeps, accountId: string, tz: string = 'Asia/Seoul'): Promise<number> {
  const since = daysAgoForTz(tz, 30)
  const until = daysAgoForTz(tz, 1)
  return fetchInsightsForRange(deps, accountId, since, until)
}

/** 단일 청크(since~until) 인사이트 수집. Workflow step에서 청크별 호출용. */
export async function fetchInsightsChunk(deps: CollectorDeps, accountId: string, since: string, until: string): Promise<number> {
  const client = createMetaClientFromDeps(deps.env)
  const now = sql`datetime('now')`
  const timeRange = JSON.stringify({ since, until })
  let processed = 0

  for (const level of LEVELS) {
    const rows = await withRetry(
      () => client.fetchAllPages<Record<string, any>>(
        `/act_${accountId}/insights`,
        { fields: INSIGHT_FIELDS, level, time_range: timeRange, time_increment: '1', use_unified_attribution_setting: 'true', filtering: ACTIVE_PAUSED_FILTER, limit: '500' },
      ),
      { maxAttempts: 4, baseDelayMs: 10_000, multiplier: 3, isRetryable: isRetryableMetaError },
    )

    for (const row of rows) {
      const values = mapInsightRow(row, level, now)
      await deps.d1.insert(dailyInsights).values(values).onConflictDoUpdate({
        target: [dailyInsights.accountId, dailyInsights.campaignId, dailyInsights.adsetId, dailyInsights.adId, dailyInsights.dateStart, dailyInsights.level],
        set: { ...values, syncedAt: now },
      })
      processed++
    }

    await sleep(LEVEL_DELAY_MS)
  }

  return processed
}

/** Backfill용 7일 청크 목록 생성. */
export function buildBackfillChunks(tz: string = 'Asia/Seoul', days: number = 30): { since: string; until: string }[] {
  const chunks: { since: string; until: string }[] = []
  let cursor = dayjs(daysAgoForTz(tz, days))
  const end = dayjs(daysAgoForTz(tz, 1))

  while (cursor.isBefore(end) || cursor.isSame(end)) {
    const chunkEnd = cursor.add(MAX_DAYS_PER_CHUNK - 1, 'day')
    const actualEnd = chunkEnd.isAfter(end) ? end : chunkEnd
    chunks.push({ since: cursor.format('YYYY-MM-DD'), until: actualEnd.format('YYYY-MM-DD') })
    cursor = actualEnd.add(1, 'day')
  }

  return chunks
}

/** 매일 어트리뷰션 보정 (D-5~D-1) — daily workflow Step에서 호출. */
export async function fetchDailyInsightsForAccount(deps: CollectorDeps, accountId: string, tz: string = 'Asia/Seoul'): Promise<number> {
  const since = daysAgoForTz(tz, 5)
  const until = daysAgoForTz(tz, 1)
  return fetchInsightsForRange(deps, accountId, since, until)
}

/** Backfill Cron Job — 최근 30일 전체 필드 수집. */
export const backfillInsightsFetchJob: CollectorJob = {
  name: 'meta-backfill-insights',
  crons: ['0 19 * * *'],
  execute: (deps) => executeJobForAllAccounts('meta-backfill-insights', fetchBackfillInsightsForAccount, deps),
}
