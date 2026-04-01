import { sqliteTable, text, real, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { metaAdAccounts } from './meta-ad-accounts'

/** @see docs/api.md — Meta 캠페인 */
export const campaigns = sqliteTable('campaigns', {
  campaignId: text('campaign_id').primaryKey(),
  accountId: text('account_id').notNull().references(() => metaAdAccounts.accountId),
  name: text('name').notNull(),
  status: text('status'),
  effectiveStatus: text('effective_status'),
  configuredStatus: text('configured_status'),
  objective: text('objective'),
  buyingType: text('buying_type'),
  bidStrategy: text('bid_strategy'),
  dailyBudget: real('daily_budget'),
  lifetimeBudget: real('lifetime_budget'),
  budgetRemaining: real('budget_remaining'),
  spendCap: real('spend_cap'),
  specialAdCategories: text('special_ad_categories'),
  startTime: text('start_time'),
  stopTime: text('stop_time'),
  createdTime: text('created_time'),
  updatedTime: text('updated_time'),
  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
}, (table) => ({
  idx_camp_account: index('idx_camp_account').on(table.accountId),
}))

export type Campaign = typeof campaigns.$inferSelect
export type NewCampaign = typeof campaigns.$inferInsert
