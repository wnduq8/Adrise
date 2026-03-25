import dayjs from 'dayjs'
import { sql } from 'drizzle-orm'
import { dailyInsightsBreakdowns } from '@egnis/infra-d1'
import { withRetry, type CollectorJob, type CollectorDeps } from '@egnis/core-collector'
import { isRetryableMetaError } from '../client'
import { createMetaClientFromDeps, executeJobForAllAccounts } from '../utils'

const BREAKDOWN_FIELDS = 'account_id,campaign_id,adset_id,ad_id,impressions,reach,clicks,spend,cpc,cpm,ctr,actions,action_values'

const BREAKDOWN_CONFIGS = [
  { breakdowns: 'age,gender', type: 'age_gender' },
  { breakdowns: 'publisher_platform', type: 'publisher_platform' },
  { breakdowns: 'publisher_platform,platform_position', type: 'platform_position' },
  { breakdowns: 'country', type: 'country' },
] as const

const ACTIVE_CAMPAIGN_FILTER = JSON.stringify([{ field: 'campaign.effective_status', operator: 'IN', value: ['ACTIVE', 'PAUSED'] }])

/** 단일 계정 Breakdown 수집 — Workflow Step에서 호출. */
export async function fetchBreakdownsForAccount(deps: CollectorDeps, accountId: string): Promise<number> {
  const client = createMetaClientFromDeps(deps.env)

  const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
  const timeRange = JSON.stringify({ since: yesterday, until: yesterday })
  const now = sql`datetime('now')`

  let processed = 0

  for (const config of BREAKDOWN_CONFIGS) {
    const rows = await withRetry(
      () => client.fetchAllPages<Record<string, any>>(
        `/act_${accountId}/insights`,
        { fields: BREAKDOWN_FIELDS, level: 'ad', time_range: timeRange, time_increment: '1', breakdowns: config.breakdowns, filtering: ACTIVE_CAMPAIGN_FILTER, limit: '500' },
      ),
      { isRetryable: isRetryableMetaError },
    )

    for (const row of rows) {
      const jsonOrNull = (v: unknown) => v ? JSON.stringify(v) : null
      const values = {
        accountId: row.account_id,
        campaignId: row.campaign_id ?? null,
        adsetId: row.adset_id ?? null,
        adId: row.ad_id ?? null,
        dateStart: row.date_start,
        level: 'ad' as const,
        breakdownType: config.type,
        age: row.age ?? '', gender: row.gender ?? '',
        publisherPlatform: row.publisher_platform ?? '',
        platformPosition: row.platform_position ?? '',
        devicePlatform: row.device_platform ?? '',
        country: row.country ?? '',
        impressions: Number(row.impressions ?? 0),
        reach: Number(row.reach ?? 0),
        clicks: Number(row.clicks ?? 0),
        spend: Number(row.spend ?? 0),
        cpc: Number(row.cpc ?? 0),
        cpm: Number(row.cpm ?? 0),
        ctr: Number(row.ctr ?? 0),
        actions: jsonOrNull(row.actions),
        actionValues: jsonOrNull(row.action_values),
        syncedAt: now,
      }

      await deps.d1.insert(dailyInsightsBreakdowns).values(values).onConflictDoUpdate({
        target: [
          dailyInsightsBreakdowns.accountId, dailyInsightsBreakdowns.campaignId,
          dailyInsightsBreakdowns.adsetId, dailyInsightsBreakdowns.adId,
          dailyInsightsBreakdowns.dateStart, dailyInsightsBreakdowns.level,
          dailyInsightsBreakdowns.breakdownType, dailyInsightsBreakdowns.age,
          dailyInsightsBreakdowns.gender, dailyInsightsBreakdowns.publisherPlatform,
          dailyInsightsBreakdowns.platformPosition, dailyInsightsBreakdowns.devicePlatform,
          dailyInsightsBreakdowns.country,
        ],
        set: { ...values, syncedAt: now },
      })
      processed++
    }
  }

  return processed
}

/** Cron Job. */
export const breakdownsFetchJob: CollectorJob = {
  name: 'meta-breakdowns-fetch',
  crons: ['0 20 * * *'],
  execute: (deps) => executeJobForAllAccounts('meta-breakdowns-fetch', fetchBreakdownsForAccount, deps),
}
