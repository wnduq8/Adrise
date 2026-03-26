import { z } from 'zod'

export const userRoleSchema = z.enum(['admin', 'manager', 'viewer'])
export type UserRole = z.infer<typeof userRoleSchema>

export const sessionDataSchema = z.object({
  userId: z.string(),
  email: z.string(),
  name: z.string(),
  role: userRoleSchema,
  expiresAt: z.string(),
})
export type SessionData = z.infer<typeof sessionDataSchema>

export const authUserSchema = z.object({
  userId: z.string(),
  email: z.string(),
  name: z.string(),
  role: userRoleSchema,
})
export type AuthUser = z.infer<typeof authUserSchema>
