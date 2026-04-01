import { sqliteTable, text, integer, real, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { campaigns } from './campaigns'
import { metaAdAccounts } from './meta-ad-accounts'

/** @see docs/api.md — Meta 광고세트 */
export const adsets = sqliteTable('adsets', {
  adsetId: text('adset_id').primaryKey(),
  campaignId: text('campaign_id').notNull().references(() => campaigns.campaignId),
  accountId: text('account_id').notNull().references(() => metaAdAccounts.accountId),
  name: text('name').notNull(),
  status: text('status'),
  effectiveStatus: text('effective_status'),
  dailyBudget: real('daily_budget'),
  lifetimeBudget: real('lifetime_budget'),
  budgetRemaining: real('budget_remaining'),
  optimizationGoal: text('optimization_goal'),
  billingEvent: text('billing_event'),
  bidStrategy: text('bid_strategy'),
  bidAmount: integer('bid_amount'),
  attributionSpec: text('attribution_spec'),
  startTime: text('start_time'),
  endTime: text('end_time'),
  createdTime: text('created_time'),
  updatedTime: text('updated_time'),
  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
}, (table) => ({
  idx_adset_campaign: index('idx_adset_campaign').on(table.campaignId),
}))

export type Adset = typeof adsets.$inferSelect
export type NewAdset = typeof adsets.$inferInsert
