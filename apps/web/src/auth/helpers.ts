import {
  sessionDataSchema,
  isSessionExpired,
  type AuthUser,
  type SessionData,
} from '@adrise/core-auth'

/** Parse Cookie header into key-value map */
export function parseCookie(header: string | null): Record<string, string> {
  if (!header) return {}
  const cookies: Record<string, string> = {}
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key) cookies[key] = rest.join('=')
  }
  return cookies
}

/** Decode JWT payload without signature verification (safe when received directly from Google) */
export function decodeJwtPayload(idToken: string): Record<string, unknown> {
  const parts = idToken.split('.')
  if (parts.length !== 3) throw new Error('Invalid JWT format')

  const payload = parts[1]
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4)
  const binary = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
  const decoded = new TextDecoder().decode(binary)

  return JSON.parse(decoded)
}

/** Resolve authenticated user from request cookie + KV session */
export async function resolveSessionUser(
  kv: KVNamespace,
  req: Request,
): Promise<AuthUser | null> {
  const cookies = parseCookie(req.headers.get('Cookie'))
  const sessionId = cookies['session']
  if (!sessionId) return null

  const raw = await kv.get(`session:${sessionId}`)
  if (!raw) return null

  try {
    const session = sessionDataSchema.parse(JSON.parse(raw))
    if (isSessionExpired(session.expiresAt)) {
      await kv.delete(`session:${sessionId}`)
      return null
    }
    return {
      userId: session.userId,
      email: session.email,
      name: session.name,
      role: session.role,
    }
  } catch {
    return null
  }
}

/** Build Set-Cookie header for session */
export function setSessionCookie(sessionId: string, isLocal: boolean): string {
  const secure = isLocal ? '' : ' Secure;'
  return `session=${sessionId}; HttpOnly;${secure} SameSite=Lax; Path=/; Max-Age=604800`
}

/** Build Set-Cookie header to clear session */
export function clearSessionCookie(isLocal: boolean): string {
  const secure = isLocal ? '' : ' Secure;'
  return `session=; HttpOnly;${secure} SameSite=Lax; Path=/; Max-Age=0`
}
