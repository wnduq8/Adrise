import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { metaAdAccounts } from './meta-ad-accounts'

/** @see docs/api.md — Meta 광고 영상 */
export const adVideos = sqliteTable('ad_videos', {
  videoId: text('video_id').primaryKey(),
  accountId: text('account_id').notNull().references(() => metaAdAccounts.accountId),
  title: text('title'),
  length: real('length'),
  sourceUrl: text('source_url'),
  pictureUrl: text('picture_url'),
  r2SourceUrl: text('r2_source_url'),
  r2PictureUrl: text('r2_picture_url'),
  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
})

export type AdVideo = typeof adVideos.$inferSelect
export type NewAdVideo = typeof adVideos.$inferInsert
