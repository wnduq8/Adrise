import dayjs from 'dayjs'
import { eq, sql } from 'drizzle-orm'
import { metaAdAccounts, dailyInsights } from '@egnis/infra-d1'
import { withRetry, type CollectorJob, type CollectorDeps } from '@egnis/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'

const INSIGHT_FIELDS = 'account_id,campaign_id,adset_id,ad_id,impressions,reach,frequency,clicks,inline_link_clicks,outbound_clicks,spend,cpc,cpm,cpp,ctr,inline_link_click_ctr,cost_per_inline_link_click,cost_per_unique_click,actions,action_values,conversions,conversion_values,cost_per_action_type,cost_per_unique_action_type,purchase_roas,website_purchase_roas,video_play_actions,video_p25_watched_actions,video_p50_watched_actions,video_p75_watched_actions,video_p95_watched_actions,video_p100_watched_actions,video_avg_time_watched_actions,cost_per_thruplay,inline_post_engagement,cost_per_outbound_click,results,cost_per_result,objective,optimization_goal'

const LEVELS = ['campaign', 'adset', 'ad'] as const
const ACTIVE_PAUSED_FILTER = JSON.stringify([{ field: 'campaign.effective_status', operator: 'IN', value: ['ACTIVE', 'PAUSED'] }])

/**
 * 단일 계정 인사이트 수집 — Workflow Step에서 호출.
 */
export async function fetchInsightsForAccount(deps: CollectorDeps, accountId: string): Promise<number> {
  const client = new MetaClient({
    token: deps.env.META_ACCESS_TOKEN,
    apiVersion: deps.env.META_API_VERSION,
  })

  const d1 = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
  const d2 = dayjs().subtract(2, 'day').format('YYYY-MM-DD')
  const timeRange = JSON.stringify({ since: d2, until: d1 })
  const now = sql`datetime('now')`

  let processed = 0

  for (const level of LEVELS) {
        const rows = await withRetry(
          () => client.fetchAllPages<Record<string, any>>(
            `/act_${accountId}/insights`,
            {
              fields: INSIGHT_FIELDS,
              level,
              time_range: timeRange,
              time_increment: '1',
              use_unified_attribution_setting: 'true',
              filtering: ACTIVE_PAUSED_FILTER,
              limit: '500',
            },
          ),
          { isRetryable: isRetryableMetaError },
        )

        for (const row of rows) {
          const values = {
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
            outboundClicks: row.outbound_clicks ? JSON.stringify(row.outbound_clicks) : null,
            spend: Number(row.spend ?? 0),
            cpc: Number(row.cpc ?? 0),
            cpm: Number(row.cpm ?? 0),
            cpp: Number(row.cpp ?? 0),
            costPerInlineLinkClick: Number(row.cost_per_inline_link_click ?? 0),
            costPerUniqueClick: Number(row.cost_per_unique_click ?? 0),
            ctr: Number(row.ctr ?? 0),
            inlineLinkClickCtr: Number(row.inline_link_click_ctr ?? 0),
            actions: row.actions ? JSON.stringify(row.actions) : null,
            actionValues: row.action_values ? JSON.stringify(row.action_values) : null,
            conversions: row.conversions ? JSON.stringify(row.conversions) : null,
            conversionValues: row.conversion_values ? JSON.stringify(row.conversion_values) : null,
            costPerActionType: row.cost_per_action_type ? JSON.stringify(row.cost_per_action_type) : null,
            costPerUniqueActionType: row.cost_per_unique_action_type ? JSON.stringify(row.cost_per_unique_action_type) : null,
            purchaseRoas: row.purchase_roas ? JSON.stringify(row.purchase_roas) : null,
            websitePurchaseRoas: row.website_purchase_roas ? JSON.stringify(row.website_purchase_roas) : null,
            videoPlayActions: row.video_play_actions ? JSON.stringify(row.video_play_actions) : null,
            videoP25WatchedActions: row.video_p25_watched_actions ? JSON.stringify(row.video_p25_watched_actions) : null,
            videoP50WatchedActions: row.video_p50_watched_actions ? JSON.stringify(row.video_p50_watched_actions) : null,
            videoP75WatchedActions: row.video_p75_watched_actions ? JSON.stringify(row.video_p75_watched_actions) : null,
            videoP95WatchedActions: row.video_p95_watched_actions ? JSON.stringify(row.video_p95_watched_actions) : null,
            videoP100WatchedActions: row.video_p100_watched_actions ? JSON.stringify(row.video_p100_watched_actions) : null,
            videoAvgTimeWatchedActions: row.video_avg_time_watched_actions ? JSON.stringify(row.video_avg_time_watched_actions) : null,
            costPerThruplay: row.cost_per_thruplay ? JSON.stringify(row.cost_per_thruplay) : null,
            inlinePostEngagement: Number(row.inline_post_engagement ?? 0),
            costPerOutboundClick: row.cost_per_outbound_click ? JSON.stringify(row.cost_per_outbound_click) : null,
            results: row.results ? JSON.stringify(row.results) : null,
            costPerResult: row.cost_per_result ? JSON.stringify(row.cost_per_result) : null,
            objective: row.objective ?? null,
            optimizationGoal: row.optimization_goal ?? null,
            syncedAt: now,
          }

          await deps.d1.insert(dailyInsights).values(values).onConflictDoUpdate({
            target: [dailyInsights.accountId, dailyInsights.campaignId, dailyInsights.adsetId, dailyInsights.adId, dailyInsights.dateStart, dailyInsights.level],
            set: { ...values, syncedAt: now },
          })
          processed++
        }
      }


  return processed
}

/** Cron Job — 전체 활성 계정 대상 (하위 호환). */
export const insightsFetchJob: CollectorJob = {
  name: 'meta-insights-fetch',
  crons: ['0 19 * * *'],
  async execute(deps) {
    const activeAccounts = await deps.d1
      .select({ accountId: metaAdAccounts.accountId })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.isActive, true))

    let processed = 0
    for (const { accountId } of activeAccounts) {
      try {
        processed += await fetchInsightsForAccount(deps, accountId)
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-insights-fetch] Account ${accountId} failed: ${msg}`)
      }
    }
    return { success: true, recordsProcessed: processed }
  },
}
