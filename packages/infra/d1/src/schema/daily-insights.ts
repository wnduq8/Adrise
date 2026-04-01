import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — Meta 일별 인사이트 */
export const dailyInsights = sqliteTable('daily_insights', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  accountId: text('account_id').notNull(),
  campaignId: text('campaign_id'),
  adsetId: text('adset_id'),
  adId: text('ad_id'),
  dateStart: text('date_start').notNull(),
  dateStop: text('date_stop').notNull(),
  level: text('level', { enum: ['account', 'campaign', 'adset', 'ad'] }).notNull(),

  // 기본 지표
  impressions: integer('impressions').default(0),
  reach: integer('reach').default(0),
  frequency: real('frequency').default(0),
  clicks: integer('clicks').default(0),
  inlineLinkClicks: integer('inline_link_clicks').default(0),
  outboundClicks: text('outbound_clicks'),
  spend: real('spend').default(0),
  cpc: real('cpc').default(0),
  cpm: real('cpm').default(0),
  cpp: real('cpp').default(0),
  costPerInlineLinkClick: real('cost_per_inline_link_click').default(0),
  costPerUniqueClick: real('cost_per_unique_click').default(0),
  ctr: real('ctr').default(0),
  inlineLinkClickCtr: real('inline_link_click_ctr').default(0),

  // 전환/액션 (JSON TEXT)
  actions: text('actions'),
  actionValues: text('action_values'),
  conversions: text('conversions'),
  conversionValues: text('conversion_values'),
  costPerActionType: text('cost_per_action_type'),
  costPerUniqueActionType: text('cost_per_unique_action_type'),
  purchaseRoas: text('purchase_roas'),
  websitePurchaseRoas: text('website_purchase_roas'),

  // 영상 지표 (JSON TEXT)
  videoPlayActions: text('video_play_actions'),
  videoP25WatchedActions: text('video_p25_watched_actions'),
  videoP50WatchedActions: text('video_p50_watched_actions'),
  videoP75WatchedActions: text('video_p75_watched_actions'),
  videoP95WatchedActions: text('video_p95_watched_actions'),
  videoP100WatchedActions: text('video_p100_watched_actions'),
  videoAvgTimeWatchedActions: text('video_avg_time_watched_actions'),
  costPerThruplay: text('cost_per_thruplay'),

  // 기타
  inlinePostEngagement: integer('inline_post_engagement').default(0),
  costPerOutboundClick: text('cost_per_outbound_click'),
  results: text('results'),
  costPerResult: text('cost_per_result'),
  objective: text('objective'),
  optimizationGoal: text('optimization_goal'),

  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
}, (table) => ({
  uniq: uniqueIndex('di_account_campaign_adset_ad_date_level_uniq')
    .on(table.accountId, table.campaignId, table.adsetId, table.adId, table.dateStart, table.level),
  dateIdx: index('idx_di_date').on(table.dateStart),
  accountDateIdx: index('idx_di_account').on(table.accountId, table.dateStart),
  campaignDateIdx: index('idx_di_campaign').on(table.campaignId, table.dateStart),
  levelDateIdx: index('idx_di_level').on(table.level, table.dateStart),
  adLevelDateIdx: index('idx_di_ad_level_date').on(table.adId, table.level, table.dateStart),
}))

export type DailyInsight = typeof dailyInsights.$inferSelect
export type NewDailyInsight = typeof dailyInsights.$inferInsert
