// packages/infra/d1/src/schema/ai-credit-transactions.ts
import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adriseUsers } from './adrise-users'

/** @see docs/api.md — 크레딧 충전/차감 이력 */
export const aiCreditTransactions = sqliteTable('ai_credit_transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  masterId: text('master_id').notNull().references(() => adriseUsers.userId),
  type: text('type', { enum: ['charge', 'usage', 'refund'] }).notNull(),
  amount: integer('amount').notNull(),
  description: text('description'),
  tokensUsed: integer('tokens_used'),
  model: text('model'),
  conversationId: integer('conversation_id'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
}, (table) => ({
  masterIdx: index('idx_act_master').on(table.masterId),
}))

export type AiCreditTransaction = typeof aiCreditTransactions.$inferSelect
export type NewAiCreditTransaction = typeof aiCreditTransactions.$inferInsert
