import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — Meta 광고 계정 */
export const metaAdAccounts = sqliteTable('meta_ad_accounts', {
  accountId: text('account_id').primaryKey(),
  name: text('name').notNull(),
  currency: text('currency').default('KRW'),
  timezoneName: text('timezone_name').default('Asia/Seoul'),
  accountStatus: integer('account_status'),
  amountSpent: real('amount_spent'),
  spendCap: real('spend_cap'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(false),
  metaAccessToken: text('meta_access_token'),
  metaAccessTokenIv: text('meta_access_token_iv'),
  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
})

export type MetaAdAccount = typeof metaAdAccounts.$inferSelect
export type NewMetaAdAccount = typeof metaAdAccounts.$inferInsert
