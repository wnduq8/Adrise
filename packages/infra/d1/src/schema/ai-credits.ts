// packages/infra/d1/src/schema/ai-credits.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adriseUsers } from './adrise-users'

/** @see docs/api.md — 마스터별 AI 크레딧 잔액 */
export const aiCredits = sqliteTable('ai_credits', {
  masterId: text('master_id').primaryKey().references(() => adriseUsers.userId),
  balance: integer('balance').notNull().default(0),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
})

export type AiCredit = typeof aiCredits.$inferSelect
export type NewAiCredit = typeof aiCredits.$inferInsert
