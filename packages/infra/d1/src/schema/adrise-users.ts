import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** @see docs/api.md — Adrise 사용자 관리 */
export const adriseUsers = sqliteTable('adrise_users', {
  userId: text('user_id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['superadmin', 'master', 'admin', 'manager', 'viewer'] }).notNull().default('viewer'),
  ownerId: text('owner_id').references((): any => adriseUsers.userId),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
}, (table) => ({
  ownerIdx: index('idx_au_owner').on(table.ownerId),
  emailIdx: index('idx_au_email').on(table.email),
}))

export type AdriseUser = typeof adriseUsers.$inferSelect
export type NewAdriseUser = typeof adriseUsers.$inferInsert
