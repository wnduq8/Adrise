import bcrypt from 'bcryptjs'
import { z } from 'zod'

/** Session TTL in seconds (7 days) */
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60

/** Login rate limit: max attempts before lockout */
export const LOGIN_MAX_ATTEMPTS = 5

/** Login rate limit: lockout duration in seconds (15 minutes) */
export const LOGIN_LOCKOUT_SECONDS = 15 * 60

/** Check if a session has expired */
export function isSessionExpired(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() < Date.now()
}

/** Compute session expiry timestamp from now */
export function computeSessionExpiry(): string {
  return new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString()
}

/** bcrypt rounds — Workers CPU 제한 고려 */
const BCRYPT_ROUNDS = 10

/** Hash a plaintext password */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS)
}

/** Verify a plaintext password against a hash */
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

/** Password validation schema — 최소 8자 */
export const passwordSchema = z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다')
