import { sqliteTable, text, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adsets } from './adsets'
import { campaigns } from './campaigns'
import { metaAdAccounts } from './meta-ad-accounts'

/** @see docs/api.md — Meta 광고 */
export const ads = sqliteTable('ads', {
  adId: text('ad_id').primaryKey(),
  adsetId: text('adset_id').notNull().references(() => adsets.adsetId),
  campaignId: text('campaign_id').notNull().references(() => campaigns.campaignId),
  accountId: text('account_id').notNull().references(() => metaAdAccounts.accountId),
  name: text('name').notNull(),
  status: text('status'),
  effectiveStatus: text('effective_status'),
  creativeId: text('creative_id'),
  createdTime: text('created_time'),
  updatedTime: text('updated_time'),
  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
}, (table) => ({
  idx_ad_account: index('idx_ad_account').on(table.accountId),
  idx_ad_campaign: index('idx_ad_campaign').on(table.campaignId),
  idx_ad_creative: index('idx_ad_creative').on(table.creativeId),
}))

export type Ad = typeof ads.$inferSelect
export type NewAd = typeof ads.$inferInsert
