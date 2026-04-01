import { sqliteTable, text, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { metaAdAccounts } from './meta-ad-accounts'

/** @see docs/api.md — Meta 광고 소재 */
export const adCreatives = sqliteTable('ad_creatives', {
  creativeId: text('creative_id').primaryKey(),
  accountId: text('account_id').notNull().references(() => metaAdAccounts.accountId),
  name: text('name'),
  body: text('body'),
  title: text('title'),
  imageUrl: text('image_url'),
  imageHash: text('image_hash'),
  thumbnailUrl: text('thumbnail_url'),
  linkUrl: text('link_url'),
  callToActionType: text('call_to_action_type'),
  objectStoryId: text('object_story_id'),
  effectiveObjectStoryId: text('effective_object_story_id'),
  actorId: text('actor_id'),
  videoId: text('video_id'),
  assetFeedSpec: text('asset_feed_spec'),
  objectStorySpec: text('object_story_spec'),
  r2ImageUrl: text('r2_image_url'),
  r2ThumbnailUrl: text('r2_thumbnail_url'),
  syncedAt: text('synced_at').default(sql`(datetime('now'))`),
}, (table) => ({
  idx_ac_video: index('idx_ac_video').on(table.videoId),
  idx_ac_account: index('idx_ac_account').on(table.accountId),
}))

export type AdCreative = typeof adCreatives.$inferSelect
export type NewAdCreative = typeof adCreatives.$inferInsert
