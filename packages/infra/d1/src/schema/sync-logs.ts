import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — 수집 동기화 로그 */
export const syncLogs = sqliteTable('sync_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  syncType: text('sync_type').notNull(),
  accountId: text('account_id'),
  status: text('status', { enum: ['running', 'completed', 'failed'] }).notNull(),
  rowsSynced: integer('rows_synced').default(0),
  errorCode: integer('error_code'),
  errorMessage: text('error_message'),
  startedAt: text('started_at').notNull(),
  finishedAt: text('finished_at').default(sql`(datetime('now'))`),
}, (table) => ({
  typeFinishedIdx: index('idx_sl_type').on(table.syncType, table.finishedAt),
}))

export type SyncLog = typeof syncLogs.$inferSelect
export type NewSyncLog = typeof syncLogs.$inferInsert
