import { eq, sql } from 'drizzle-orm'
import {
  metaAdAccounts, campaigns, adsets, ads, adCreatives,
} from '@adrise/infra-d1'
import { withRetry, type CollectorJob, type CollectorDeps } from '@adrise/core-collector'
import { MetaClient, isRetryableMetaError } from '../client'

const CAMPAIGN_FIELDS = 'id,account_id,name,status,effective_status,configured_status,objective,buying_type,bid_strategy,daily_budget,lifetime_budget,budget_remaining,spend_cap,special_ad_categories,start_time,stop_time,created_time,updated_time'
const ADSET_FIELDS = 'id,account_id,campaign_id,name,status,effective_status,daily_budget,lifetime_budget,budget_remaining,optimization_goal,billing_event,bid_strategy,bid_amount,attribution_spec,start_time,end_time,created_time,updated_time'
const AD_FIELDS = 'id,account_id,adset_id,campaign_id,name,status,effective_status,creative{id},created_time,updated_time'
const CREATIVE_FIELDS = 'id,name,body,title,image_url,image_hash,thumbnail_url,link_url,call_to_action_type,object_story_id,effective_object_story_id,actor_id,asset_feed_spec,object_story_spec'
const ACTIVE_PAUSED_FILTER = JSON.stringify([{ field: 'effective_status', operator: 'IN', value: ['ACTIVE', 'PAUSED'] }])

// OPT-1: Creative 배치 조회 크기
const CREATIVE_BATCH_SIZE = 50
// OPT-7: KV 키 — 마지막 creative sync 시점
const KV_CREATIVE_SYNC_PREFIX = 'sync:meta:creative:'

/**
 * 단일 계정의 광고 객체 수집 — Workflow Step에서 호출.
 */
export async function syncAdObjectsForAccount(deps: CollectorDeps, accountId: string): Promise<number> {
  const client = new MetaClient({
    token: deps.env.META_ACCESS_TOKEN,
    apiVersion: deps.env.META_API_VERSION,
  })

  let processed = 0
  const now = sql`datetime('now')`

        // 2-1. Campaigns — updatedTime 비교로 변경분만 upsert
        const rawCampaigns = await withRetry(
          () => client.fetchAllPages<Record<string, any>>(
            `/act_${accountId}/campaigns`,
            { fields: CAMPAIGN_FIELDS, filtering: ACTIVE_PAUSED_FILTER, limit: '500' },
          ),
          { isRetryable: isRetryableMetaError },
        )

        const existingCampaigns = await deps.d1
          .select({ campaignId: campaigns.campaignId, updatedTime: campaigns.updatedTime })
          .from(campaigns).where(eq(campaigns.accountId, accountId))
        const campaignUpdateMap = new Map(existingCampaigns.map(c => [c.campaignId, c.updatedTime]))

        for (const c of rawCampaigns) {
          if (campaignUpdateMap.get(c.id) === c.updated_time) continue
          await deps.d1.insert(campaigns).values({
            campaignId: c.id, accountId: c.account_id, name: c.name,
            status: c.status, effectiveStatus: c.effective_status, configuredStatus: c.configured_status,
            objective: c.objective, buyingType: c.buying_type, bidStrategy: c.bid_strategy,
            dailyBudget: c.daily_budget ? Number(c.daily_budget) : null,
            lifetimeBudget: c.lifetime_budget ? Number(c.lifetime_budget) : null,
            budgetRemaining: c.budget_remaining ? Number(c.budget_remaining) : null,
            spendCap: c.spend_cap ? Number(c.spend_cap) : null,
            specialAdCategories: c.special_ad_categories ? JSON.stringify(c.special_ad_categories) : null,
            startTime: c.start_time, stopTime: c.stop_time,
            createdTime: c.created_time, updatedTime: c.updated_time, syncedAt: now,
          }).onConflictDoUpdate({
            target: campaigns.campaignId,
            set: {
              name: c.name, status: c.status, effectiveStatus: c.effective_status,
              configuredStatus: c.configured_status, objective: c.objective,
              buyingType: c.buying_type, bidStrategy: c.bid_strategy,
              dailyBudget: c.daily_budget ? Number(c.daily_budget) : null,
              lifetimeBudget: c.lifetime_budget ? Number(c.lifetime_budget) : null,
              budgetRemaining: c.budget_remaining ? Number(c.budget_remaining) : null,
              spendCap: c.spend_cap ? Number(c.spend_cap) : null,
              specialAdCategories: c.special_ad_categories ? JSON.stringify(c.special_ad_categories) : null,
              startTime: c.start_time, stopTime: c.stop_time,
              updatedTime: c.updated_time, syncedAt: now,
            },
          })
          processed++
        }

        // 2-2. Ad Sets — updatedTime 비교로 변경분만 upsert
        const rawAdsets = await withRetry(
          () => client.fetchAllPages<Record<string, any>>(
            `/act_${accountId}/adsets`,
            { fields: ADSET_FIELDS, filtering: ACTIVE_PAUSED_FILTER, limit: '500' },
          ),
          { isRetryable: isRetryableMetaError },
        )

        const existingAdsets = await deps.d1
          .select({ adsetId: adsets.adsetId, updatedTime: adsets.updatedTime })
          .from(adsets).where(eq(adsets.accountId, accountId))
        const adsetUpdateMap = new Map(existingAdsets.map(a => [a.adsetId, a.updatedTime]))

        for (const a of rawAdsets) {
          if (adsetUpdateMap.get(a.id) === a.updated_time) continue
          await deps.d1.insert(adsets).values({
            adsetId: a.id, campaignId: a.campaign_id, accountId: a.account_id,
            name: a.name, status: a.status, effectiveStatus: a.effective_status,
            dailyBudget: a.daily_budget ? Number(a.daily_budget) : null,
            lifetimeBudget: a.lifetime_budget ? Number(a.lifetime_budget) : null,
            budgetRemaining: a.budget_remaining ? Number(a.budget_remaining) : null,
            optimizationGoal: a.optimization_goal, billingEvent: a.billing_event,
            bidStrategy: a.bid_strategy, bidAmount: a.bid_amount ?? null,
            attributionSpec: a.attribution_spec ? JSON.stringify(a.attribution_spec) : null,
            startTime: a.start_time, endTime: a.end_time,
            createdTime: a.created_time, updatedTime: a.updated_time, syncedAt: now,
          }).onConflictDoUpdate({
            target: adsets.adsetId,
            set: {
              name: a.name, status: a.status, effectiveStatus: a.effective_status,
              dailyBudget: a.daily_budget ? Number(a.daily_budget) : null,
              lifetimeBudget: a.lifetime_budget ? Number(a.lifetime_budget) : null,
              budgetRemaining: a.budget_remaining ? Number(a.budget_remaining) : null,
              optimizationGoal: a.optimization_goal, billingEvent: a.billing_event,
              bidStrategy: a.bid_strategy, bidAmount: a.bid_amount ?? null,
              attributionSpec: a.attribution_spec ? JSON.stringify(a.attribution_spec) : null,
              startTime: a.start_time, endTime: a.end_time,
              updatedTime: a.updated_time, syncedAt: now,
            },
          })
          processed++
        }

        // 2-3. Ads — updatedTime 비교로 변경분만 upsert
        const rawAds = await withRetry(
          () => client.fetchAllPages<Record<string, any>>(
            `/act_${accountId}/ads`,
            { fields: AD_FIELDS, filtering: ACTIVE_PAUSED_FILTER, limit: '500' },
          ),
          { isRetryable: isRetryableMetaError },
        )

        const existingAds = await deps.d1
          .select({ adId: ads.adId, updatedTime: ads.updatedTime })
          .from(ads).where(eq(ads.accountId, accountId))
        const adUpdateMap = new Map(existingAds.map(a => [a.adId, a.updatedTime]))

        const creativeIds: Set<string> = new Set()

        for (const ad of rawAds) {
          try {
            const creativeId = ad.creative?.id ?? null
            if (creativeId) creativeIds.add(creativeId)

            if (adUpdateMap.get(ad.id) === ad.updated_time) continue

            await deps.d1.insert(ads).values({
              adId: ad.id, adsetId: ad.adset_id, campaignId: ad.campaign_id,
              accountId: ad.account_id, name: ad.name, status: ad.status,
              effectiveStatus: ad.effective_status, creativeId,
              createdTime: ad.created_time, updatedTime: ad.updated_time, syncedAt: now,
            }).onConflictDoUpdate({
              target: ads.adId,
              set: {
                name: ad.name, status: ad.status, effectiveStatus: ad.effective_status,
                creativeId, updatedTime: ad.updated_time, syncedAt: now,
              },
            })
            processed++
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error)
            console.warn(`[meta-ad-objects-sync] Ad ${ad.id} skipped: ${msg}`)
          }
        }

        // 2-4. Creatives — 신규분만 배치 조회 (FIX-1)
        const existingCreativeRows = await deps.d1
          .select({ creativeId: adCreatives.creativeId })
          .from(adCreatives)
          .where(eq(adCreatives.accountId, accountId))
        const existingCreativeSet = new Set(existingCreativeRows.map(c => c.creativeId))

        const creativeIdArray = Array.from(creativeIds).filter(id => !existingCreativeSet.has(id))
        console.log(`[meta-ad-objects-sync] ${creativeIds.size} total creatives, ${creativeIdArray.length} new to fetch`)

        for (let i = 0; i < creativeIdArray.length; i += CREATIVE_BATCH_SIZE) {
          if (i > 0) await new Promise(r => setTimeout(r, 1000))  // 배치 간 1초 딜레이
          const batch = creativeIdArray.slice(i, i + CREATIVE_BATCH_SIZE)
          try {
            // Graph API ?ids=id1,id2,... 형태로 배치 조회
            const idsParam = batch.join(',')
            const batchResult = await withRetry(
              () => client.fetchJson<Record<string, Record<string, any>>>(
                '/',
                { ids: idsParam, fields: CREATIVE_FIELDS },
              ),
              { isRetryable: isRetryableMetaError },
            )

            // ?ids= 응답은 { "id1": {...}, "id2": {...} } 형태
            const creatives = Object.values(batchResult)

            for (const creative of creatives) {
              if (!creative.id) continue

              // object_story_spec에서 video_id 추출
              const videoId = creative.object_story_spec?.video_data?.video_id ?? null

              await deps.d1.insert(adCreatives).values({
                creativeId: creative.id, accountId,
                name: creative.name ?? null, body: creative.body ?? null,
                title: creative.title ?? null, imageUrl: creative.image_url ?? null,
                imageHash: creative.image_hash ?? null, thumbnailUrl: creative.thumbnail_url ?? null,
                linkUrl: creative.link_url ?? null, callToActionType: creative.call_to_action_type ?? null,
                objectStoryId: creative.object_story_id ?? null,
                effectiveObjectStoryId: creative.effective_object_story_id ?? null,
                actorId: creative.actor_id ?? null,
                videoId,
                assetFeedSpec: creative.asset_feed_spec ? JSON.stringify(creative.asset_feed_spec) : null,
                objectStorySpec: creative.object_story_spec ? JSON.stringify(creative.object_story_spec) : null,
                syncedAt: now,
              }).onConflictDoUpdate({
                target: adCreatives.creativeId,
                set: {
                  name: creative.name ?? null, body: creative.body ?? null,
                  title: creative.title ?? null, imageUrl: creative.image_url ?? null,
                  imageHash: creative.image_hash ?? null, thumbnailUrl: creative.thumbnail_url ?? null,
                  linkUrl: creative.link_url ?? null, callToActionType: creative.call_to_action_type ?? null,
                  objectStoryId: creative.object_story_id ?? null,
                  effectiveObjectStoryId: creative.effective_object_story_id ?? null,
                  actorId: creative.actor_id ?? null,
                  videoId,
                  assetFeedSpec: creative.asset_feed_spec ? JSON.stringify(creative.asset_feed_spec) : null,
                  objectStorySpec: creative.object_story_spec ? JSON.stringify(creative.object_story_spec) : null,
                  syncedAt: now,
                },
              })
              processed++
            }
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error)
            console.warn(`[meta-ad-objects-sync] Creative batch ${i}-${i + batch.length} failed: ${msg}`)
          }
        }

  return processed
}

/** Cron Job — 전체 활성 계정 대상 (하위 호환). */
export const adObjectsSyncJob: CollectorJob = {
  name: 'meta-ad-objects-sync',
  crons: ['0 18 * * *'],
  async execute(deps) {
    const activeAccounts = await deps.d1
      .select({ accountId: metaAdAccounts.accountId })
      .from(metaAdAccounts)
      .where(eq(metaAdAccounts.isActive, true))

    let processed = 0
    for (const { accountId } of activeAccounts) {
      try {
        processed += await syncAdObjectsForAccount(deps, accountId)
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error)
        console.error(`[meta-ad-objects-sync] Account ${accountId} failed: ${msg}`)
      }
    }
    return { success: true, recordsProcessed: processed }
  },
}
