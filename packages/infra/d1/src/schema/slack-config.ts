import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'

/**
 * Slack 설정 테이블.
 * - type='bot_token': 워크스페이스 전체 Bot Token (1개, account_id = '_global')
 * - type='channel': 광고 계정별 채널 ID 매핑
 * value는 AES-GCM 암호화 저장 (bot_token만).
 */
export const slackConfig = sqliteTable(
  'slack_config',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    type: text('type', { enum: ['bot_token', 'channel'] }).notNull(),
    accountId: text('account_id').notNull(),
    value: text('value').notNull(),
    iv: text('iv'),
    createdAt: text('created_at').default("datetime('now')"),
    updatedAt: text('updated_at').default("datetime('now')"),
  },
  (table) => ({
    typeAccountIdx: index('idx_sc_type_account').on(table.type, table.accountId),
  }),
)
