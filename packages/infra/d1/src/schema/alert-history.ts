import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'

/** @see docs/api.md — Alert history for triggered alerts */
export const alertHistory = sqliteTable(
  'alert_history',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    accountId: text('account_id').notNull(),
    alertType: text('alert_type').notNull(),
    severity: text('severity', { enum: ['info', 'warning', 'critical'] }).notNull(),
    title: text('title').notNull(),
    description: text('description'),
    metadata: text('metadata'),
    triggeredAt: text('triggered_at').notNull(),
    readAt: text('read_at'),
  },
  (table) => ({
    accountIdx: index('idx_ah_account').on(table.accountId, table.triggeredAt),
  }),
)
