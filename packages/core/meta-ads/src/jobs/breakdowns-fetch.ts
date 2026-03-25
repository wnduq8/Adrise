import dayjs from 'dayjs'
import { eq, sql } from 'drizzle-orm'
import { metaAdAccounts, dailyInsightsBreakdowns } from '@egnis/infra-d1'
import { withRetry, type CollectorJob } from '@egnis/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'

const BREAKDOWN_FIELDS = 'account_id,campaign_id,adset_id,ad_id,impressions,reach,clicks,spend,cpc,cpm,ctr,actions,action_values'

const BREAKDOWN_CONFIGS = [
  { breakdowns: 'age,gender', type: 'age_gender' },
  { breakdowns: 'publisher_platform', type: 'publisher_platform' },
  { breakdowns: 'publisher_platform,platform_position', type: 'platform_position' },
  { breakdowns: 'country', type: 'country' },
] as const

const ACTIVE_CAMPAIGN_FILTER = JSON.stringify([{ field: 'campaign.effective_status', operator: 'IN', value: ['ACTIVE', 'PAUSED'] }])

/**
 * Step 3-5: Breakdown 인사이트 수집 (D-1)
 * Cron: 문서 §6 — 매일 05:00 KST (0 20 * * * UTC)
 * @see docs/Meta_data_pipeline.md §4 Step 3-5
 */
export const breakdownsFetchJob: CollectorJob = {
  name: 'meta-breakdowns-fetch',
  crons: ['0 20 * * *'],

  async execute(deps) {
    const client = new MetaClient({
      token: deps.env.META_ACCESS_TOKEN,
      apiVersion: deps.env.META_API_VERSION,
    })

    const activeAccounts = await deps.d1
      .select({ accountId: metaAdAccounts.accountId })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.isActive, true))

    const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
    const timeRange = JSON.stringify({ since: yesterday, until: yesterday })
    const now = sql`datetime('now')`

    let processed = 0

    for (const { accountId } of activeAccounts) {
      try {
      for (const config of BREAKDOWN_CONFIGS) {
        const rows = await withRetry(
          () => client.fetchAllPages<Record<string, any>>(
            `/act_${accountId}/insights`,
            {
              fields: BREAKDOWN_FIELDS,
              level: 'ad',
              time_range: timeRange,
              time_increment: '1',
              breakdowns: config.breakdowns,
              filtering: ACTIVE_CAMPAIGN_FILTER,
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
            level: 'ad' as const,
            breakdownType: config.type,
            age: row.age ?? '',
            gender: row.gender ?? '',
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
            actions: row.actions ? JSON.stringify(row.actions) : null,
            actionValues: row.action_values ? JSON.stringify(row.action_values) : null,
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
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-breakdowns-fetch] Account ${accountId} failed: ${msg}`)
      }
    }

    return { success: true, recordsProcessed: processed }
  },
}
