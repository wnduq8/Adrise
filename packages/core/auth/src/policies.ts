/** Allowed email domain for Google OAuth */
const ALLOWED_DOMAIN = 'egnis.kr'

/** Session TTL in seconds (7 days) */
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60

/** OAuth state TTL in seconds (10 minutes) */
export const OAUTH_STATE_TTL_SECONDS = 10 * 60

/** Check if email belongs to the allowed workspace domain */
export function isAllowedDomain(email: string): boolean {
  return email.endsWith(`@${ALLOWED_DOMAIN}`)
}

/** Check if a session has expired */
export function isSessionExpired(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() < Date.now()
}

/** Compute session expiry timestamp from now */
export function computeSessionExpiry(): string {
  return new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString()
}

/** Super admin emails — /admin 메뉴 접근 가능 */
const SUPER_ADMIN_EMAILS: ReadonlySet<string> = new Set([
  'juyeoppark@egnis.kr',
])

/** Check if email is a super admin (admin role + email whitelist) */
export function isSuperAdmin(email: string | undefined | null): boolean {
  return !!email && SUPER_ADMIN_EMAILS.has(email)
}
