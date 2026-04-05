// packages/infra/d1/src/schema/ai-conversations.ts
import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adriseUsers } from './adrise-users'

/** @see docs/api.md — LLM 대화 영구 기록 */
export const aiConversations = sqliteTable('ai_conversations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  masterId: text('master_id').notNull().references(() => adriseUsers.userId),
  userId: text('user_id').notNull().references(() => adriseUsers.userId),
  accountId: text('account_id').notNull(),
  type: text('type', { enum: ['daily_report', 'weekly_report', 'creative_analysis', 'custom'] }).notNull(),
  requestSummary: text('request_summary'),
  prompt: text('prompt').notNull(),
  response: text('response').notNull(),
  model: text('model').notNull(),
  inputTokens: integer('input_tokens').notNull(),
  outputTokens: integer('output_tokens').notNull(),
  costCredits: integer('cost_credits').notNull(),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
}, (table) => ({
  masterIdx: index('idx_aconv_master').on(table.masterId),
  accountIdx: index('idx_aconv_account').on(table.accountId),
}))

export type AiConversation = typeof aiConversations.$inferSelect
export type NewAiConversation = typeof aiConversations.$inferInsert
