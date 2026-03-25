import { drizzle, type DrizzleD1Database } from 'drizzle-orm/d1'
import * as schema from './schema/index'

/**
 * Creates a typed Drizzle ORM client bound to a Cloudflare D1 database.
 * @see docs/api.md
 */
export function createD1Client(binding: D1Database): DrizzleD1Database<typeof schema> {
  return drizzle(binding, { schema })
}

export type D1Client = ReturnType<typeof createD1Client>
