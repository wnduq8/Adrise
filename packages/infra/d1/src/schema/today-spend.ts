import { sqliteTable, text, integer, real, primaryKey, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — 실시간 당일 지출 현황 */
export const todaySpend = sqliteTable('today_spend', {
  accountId: text('account_id').notNull(),
  campaignId: text('campaign_id').notNull(),
  campaignName: text('campaign_name'),
  spend: real('spend').default(0),
  impressions: integer('impressions').default(0),
  clicks: integer('clicks').default(0),
  dailyBudget: real('daily_budget'),
  budgetRemaining: real('budget_remaining'),
  spendRatio: real('spend_ratio'),
  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
}, (table) => ({
  pk: primaryKey({ columns: [table.accountId, table.campaignId] }),
  idx_ts_account: index('idx_ts_account').on(table.accountId),
}))

export type TodaySpend = typeof todaySpend.$inferSelect
export type NewTodaySpend = typeof todaySpend.$inferInsert
