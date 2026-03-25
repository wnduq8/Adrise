import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — Meta Breakdown 인사이트 */
export const dailyInsightsBreakdowns = sqliteTable('daily_insights_breakdowns', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  accountId: text('account_id').notNull(),
  campaignId: text('campaign_id'),
  adsetId: text('adset_id'),
  adId: text('ad_id'),
  dateStart: text('date_start').notNull(),
  level: text('level', { enum: ['account', 'campaign', 'adset', 'ad'] }).notNull(),
  breakdownType: text('breakdown_type').notNull(),

  // Breakdown 차원
  age: text('age'),
  gender: text('gender'),
  publisherPlatform: text('publisher_platform'),
  platformPosition: text('platform_position'),
  devicePlatform: text('device_platform'),
  country: text('country'),

  // 지표
  impressions: integer('impressions').default(0),
  reach: integer('reach').default(0),
  clicks: integer('clicks').default(0),
  spend: real('spend').default(0),
  cpc: real('cpc').default(0),
  cpm: real('cpm').default(0),
  ctr: real('ctr').default(0),
  actions: text('actions'),
  actionValues: text('action_values'),

  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
}, (table) => ({
  uniq: uniqueIndex('bd_composite_uniq')
    .on(
      table.accountId, table.campaignId, table.adsetId, table.adId,
      table.dateStart, table.level, table.breakdownType,
      table.age, table.gender, table.publisherPlatform,
      table.platformPosition, table.devicePlatform, table.country,
    ),
  dateTypeIdx: index('idx_bd_date').on(table.dateStart, table.breakdownType),
  accountDateIdx: index('idx_bd_account').on(table.accountId, table.dateStart),
}))

export type DailyInsightBreakdown = typeof dailyInsightsBreakdowns.$inferSelect
export type NewDailyInsightBreakdown = typeof dailyInsightsBreakdowns.$inferInsert
