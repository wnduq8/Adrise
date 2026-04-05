import {
  sessionDataSchema,
  isSessionExpired,
  type AuthUser,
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
      ownerId: session.ownerId,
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
