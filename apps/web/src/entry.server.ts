import { Hono } from 'hono'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'
import { eq } from 'drizzle-orm'
import { createD1Client, emaUsers } from '@egnis/infra-d1'
import {
  isAllowedDomain,
  computeSessionExpiry,
  SESSION_TTL_SECONDS,
  OAUTH_STATE_TTL_SECONDS,
} from '@egnis/core-auth'
import { appRouter } from './trpc/app-router'
import {
  parseCookie,
  decodeJwtPayload,
  resolveSessionUser,
  setSessionCookie,
  clearSessionCookie,
} from './auth/helpers'

/**
 * Custom server entry point.
 * Hono handles auth + tRPC routes; TanStack Start handles SSR.
 */
const startHandler = createStartHandler(defaultStreamHandler)

type Bindings = {
  DB: D1Database
  KV: KVNamespace
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
}

const app = new Hono<{ Bindings: Bindings }>()

const isLocal = (c: { req: { url: string } }) =>
  new URL(c.req.url).hostname === 'localhost'

/* ──── Auth Routes ──── */

/** Step 1: Redirect to Google OAuth consent */
app.get('/api/auth/login', async (c) => {
  const state = crypto.randomUUID()
  await c.env.KV.put(`oauth-state:${state}`, '1', { expirationTtl: OAUTH_STATE_TTL_SECONDS })

  const redirectUri = `${new URL(c.req.url).origin}/api/auth/callback/google`
  const params = new URLSearchParams({
    client_id: c.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    hd: 'egnis.kr',
    prompt: 'select_account',
  })

  return c.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
})

/** Step 2: Google callback — exchange code, validate, create session */
app.get('/api/auth/callback/google', async (c) => {
  const code = c.req.query('code')
  const state = c.req.query('state')

  if (!code || !state) {
    return c.text('Missing code or state', 400)
  }

  // Validate state (CSRF protection)
  const storedState = await c.env.KV.get(`oauth-state:${state}`)
  if (!storedState) {
    return c.text('Invalid or expired state', 403)
  }
  await c.env.KV.delete(`oauth-state:${state}`)

  // Exchange code for tokens
  const redirectUri = `${new URL(c.req.url).origin}/api/auth/callback/google`
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: c.env.GOOGLE_CLIENT_ID,
      client_secret: c.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  if (!tokenRes.ok) {
    return c.text('Token exchange failed', 500)
  }

  const tokenData = await tokenRes.json<{ id_token?: string }>()
  if (!tokenData.id_token) {
    return c.text('No id_token in response', 500)
  }

  // Decode id_token payload
  const payload = decodeJwtPayload(tokenData.id_token)
  const email = payload.email as string | undefined
  const name = payload.name as string | undefined
  const sub = payload.sub as string | undefined
  const hd = payload.hd as string | undefined

  if (!email || !sub) {
    return c.text('Invalid token payload', 400)
  }

  // Domain check
  if (hd !== 'egnis.kr' || !isAllowedDomain(email)) {
    return c.html(
      '<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>접근 불가</h2><p>@egnis.kr 워크스페이스 계정만 사용 가능합니다.</p><a href="/login">돌아가기</a></body></html>',
      403,
    )
  }

  // Upsert user in D1
  const d1 = createD1Client(c.env.DB)
  const existing = await d1
    .select()
    .from(emaUsers)
    .where(eq(emaUsers.email, email))
    .limit(1)

  let userRole: string = 'viewer'

  if (existing.length === 0) {
    // First login — create user
    await d1.insert(emaUsers).values({
      userId: sub,
      email,
      name: name ?? email.split('@')[0],
      role: 'viewer',
      isActive: true,
    })
  } else {
    const user = existing[0]
    if (!user.isActive) {
      return c.html(
        '<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>계정 비활성화</h2><p>계정이 비활성화되었습니다. 관리자에게 문의하세요.</p><a href="/login">돌아가기</a></body></html>',
        403,
      )
    }
    userRole = user.role
    // Update name on login
    await d1
      .update(emaUsers)
      .set({ name: name ?? user.name, updatedAt: new Date().toISOString() })
      .where(eq(emaUsers.email, email))
  }

  // Create KV session
  const sessionId = crypto.randomUUID()
  const sessionData = JSON.stringify({
    userId: existing.length > 0 ? existing[0].userId : sub,
    email,
    name: name ?? email.split('@')[0],
    role: userRole,
    expiresAt: computeSessionExpiry(),
  })

  await c.env.KV.put(`session:${sessionId}`, sessionData, {
    expirationTtl: SESSION_TTL_SECONDS,
  })

  // Set cookie and redirect
  return new Response(null, {
    status: 302,
    headers: {
      Location: '/dashboard',
      'Set-Cookie': setSessionCookie(sessionId, isLocal(c)),
    },
  })
})

/** Logout — delete session */
app.post('/api/auth/logout', async (c) => {
  const cookies = parseCookie(c.req.raw.headers.get('Cookie'))
  const sessionId = cookies['session']

  if (sessionId) {
    await c.env.KV.delete(`session:${sessionId}`)
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': clearSessionCookie(isLocal(c)),
    },
  })
})

/** Get current user */
app.get('/api/auth/me', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  return c.json({ user })
})

/* ──── tRPC Routes ──── */

app.all('/api/trpc/*', async (c) => {
  const d1 = createD1Client(c.env.DB)
  const user = await resolveSessionUser(c.env.KV, c.req.raw)

  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({ d1, kv: c.env.KV, user }),
  })
})

/* ──── SSR Catch-all ──── */

app.all('*', (c) => {
  return startHandler(c.req.raw)
})

export default {
  fetch: app.fetch,
}
