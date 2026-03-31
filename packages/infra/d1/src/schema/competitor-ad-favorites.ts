import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — 경쟁사 광고 즐겨찾기 */
export const competitorAdFavorites = sqliteTable('competitor_ad_favorites', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  adId: integer('ad_id').notNull(),
  accountId: text('account_id').notNull(),
  memo: text('memo'),
  savedAt: text('saved_at').default(sql`(datetime('now'))`),
}, (table) => ({
  userAccountIdx: index('idx_caf_user_account').on(table.userId, table.accountId),
  adUserUniq: uniqueIndex('idx_caf_ad_user').on(table.adId, table.userId),
}))

export type CompetitorAdFavorite = typeof competitorAdFavorites.$inferSelect
export type NewCompetitorAdFavorite = typeof competitorAdFavorites.$inferInsert
