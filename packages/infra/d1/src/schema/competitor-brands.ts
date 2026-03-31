import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — 경쟁사 브랜드 등록 */
export const competitorBrands = sqliteTable('competitor_brands', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  accountId: text('account_id').notNull(),
  keyword: text('keyword').notNull(),
  pageId: text('page_id'),
  displayName: text('display_name').notNull(),
  country: text('country').notNull().default('KR'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  maxResults: integer('max_results').notNull().default(200),
  sortBy: text('sort_by').notNull().default('relevancy_monthly_grouped'),
  mediaType: text('media_type').notNull().default('all'),
  activeStatus: text('active_status').notNull().default('active'),
  startDateMin: text('start_date_min'),
  startDateMax: text('start_date_max'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
}, (table) => ({
  accountIdx: index('idx_cb_account').on(table.accountId),
  activeIdx: index('idx_cb_active').on(table.accountId, table.isActive),
}))

export type CompetitorBrand = typeof competitorBrands.$inferSelect
export type NewCompetitorBrand = typeof competitorBrands.$inferInsert
