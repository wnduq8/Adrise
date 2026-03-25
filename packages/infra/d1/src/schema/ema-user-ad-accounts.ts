import { sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { emaUsers } from './ema-users'
import { metaAdAccounts } from './meta-ad-accounts'

/** @see docs/api.md — 사용자-광고계정 매핑 + 메뉴 권한 */
export const emaUserAdAccounts = sqliteTable('ema_user_ad_accounts', {
  userId: text('user_id').notNull().references(() => emaUsers.userId),
  accountId: text('account_id').notNull().references(() => metaAdAccounts.accountId),
  permissions: text('permissions').notNull().default('["dashboard"]'),
  grantedAt: text('granted_at').default(sql`(datetime('now'))`),
}, (table) => ({
  pk: primaryKey({ columns: [table.userId, table.accountId] }),
}))

export type EmaUserAdAccount = typeof emaUserAdAccounts.$inferSelect
export type NewEmaUserAdAccount = typeof emaUserAdAccounts.$inferInsert
