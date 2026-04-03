import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — 경쟁사 수집 광고 (영상 중심) */
export const competitorAds = sqliteTable('competitor_ads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  libraryId: text('library_id').notNull().unique(),
  brandId: integer('brand_id').notNull(),
  accountId: text('account_id').notNull(),

  // 광고주 정보
  brandName: text('brand_name').notNull(),
  brandImg: text('brand_img'),

  // 소재 내용
  body: text('body'),
  ctaLink: text('cta_link'),
  platforms: text('platforms'),
  images: text('images'),
  videos: text('videos'),
  mediaType: text('media_type'),

  // R2 캐싱 URL (Meta CDN 만료 대응)
  r2VideoUrl: text('r2_video_url'),
  r2PosterUrl: text('r2_poster_url'),

  // 상태 & 날짜 (생명주기 추적)
  adStartDate: text('ad_start_date'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  firstSeenAt: text('first_seen_at').default(sql`(datetime('now'))`),
  lastSeenAt: text('last_seen_at').default(sql`(datetime('now'))`),
  becameInactiveAt: text('became_inactive_at'),

  // 노출 순위 (Apify sortBy=total_impressions 결과의 브랜드별 인덱스, 0 = 최다 노출)
  impressionRank: integer('impression_rank'),
}, (table) => ({
  libraryUniq: uniqueIndex('idx_ca_library').on(table.libraryId),
  brandIdx: index('idx_ca_brand').on(table.brandId),
  accountIdx: index('idx_ca_account').on(table.accountId),
  activeIdx: index('idx_ca_active').on(table.accountId, table.isActive),
  startDateIdx: index('idx_ca_start').on(table.accountId, table.adStartDate),
  impressionRankIdx: index('idx_ca_impression_rank').on(table.brandId, table.impressionRank),
}))

export type CompetitorAd = typeof competitorAds.$inferSelect
export type NewCompetitorAd = typeof competitorAds.$inferInsert
