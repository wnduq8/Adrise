# Phase 1: 인증 시스템 교체 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Google OAuth를 email/password 인증으로 교체하고, 역할 체계를 5단계(superadmin/master/admin/manager/viewer)로 확장한다.

**Architecture:** Big Bang 접근 — 기존 데이터 없으므로 ema 테이블 DROP + adrise 테이블 CREATE, OAuth 라우트 제거 + POST login 구현, 전체 import 일괄 교체를 한번에 수행.

**Tech Stack:** bcryptjs (Workers 호환 해싱), Zod (validation), react-hook-form (로그인 폼), Drizzle ORM (D1 스키마), nanoid (userId 생성)

**Spec:** `docs/superpowers/specs/2026-04-05-phase1-auth-system-design.md`

---

### Task 1: 의존성 설치

**Files:**
- Modify: `packages/core/auth/package.json`

- [ ] **Step 1: bcryptjs + nanoid 설치**

```bash
cd /Users/jyp/Desktop/ad-rise
pnpm --filter @adrise/core-auth add bcryptjs
pnpm --filter @adrise/core-auth add -D @types/bcryptjs
```

- [ ] **Step 2: 설치 확인**

Run: `pnpm --filter @adrise/core-auth exec -- node -e "require('bcryptjs')"`
Expected: 에러 없이 종료

---

### Task 2: D1 스키마 — adrise_users 테이블

**Files:**
- Create: `packages/infra/d1/src/schema/adrise-users.ts`
- Delete: `packages/infra/d1/src/schema/ema-users.ts`

- [ ] **Step 1: adrise-users.ts 생성**

```typescript
// packages/infra/d1/src/schema/adrise-users.ts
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
```

- [ ] **Step 2: ema-users.ts 삭제**

```bash
rm /Users/jyp/Desktop/ad-rise/packages/infra/d1/src/schema/ema-users.ts
```

---

### Task 3: D1 스키마 — adrise_user_ad_accounts 테이블

**Files:**
- Create: `packages/infra/d1/src/schema/adrise-user-ad-accounts.ts`
- Delete: `packages/infra/d1/src/schema/ema-user-ad-accounts.ts`

- [ ] **Step 1: adrise-user-ad-accounts.ts 생성**

```typescript
// packages/infra/d1/src/schema/adrise-user-ad-accounts.ts
import { sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adriseUsers } from './adrise-users'
import { metaAdAccounts } from './meta-ad-accounts'

/** @see docs/api.md — 사용자-광고계정 매핑 + 메뉴 권한 */
export const adriseUserAdAccounts = sqliteTable('adrise_user_ad_accounts', {
  userId: text('user_id').notNull().references(() => adriseUsers.userId),
  accountId: text('account_id').notNull().references(() => metaAdAccounts.accountId),
  permissions: text('permissions').notNull().default('["dashboard"]'),
  grantedAt: text('granted_at').default(sql`(datetime('now'))`),
}, (table) => ({
  pk: primaryKey({ columns: [table.userId, table.accountId] }),
}))

export type AdriseUserAdAccount = typeof adriseUserAdAccounts.$inferSelect
export type NewAdriseUserAdAccount = typeof adriseUserAdAccounts.$inferInsert
```

- [ ] **Step 2: ema-user-ad-accounts.ts 삭제**

```bash
rm /Users/jyp/Desktop/ad-rise/packages/infra/d1/src/schema/ema-user-ad-accounts.ts
```

---

### Task 4: D1 스키마 — index.ts export 교체

**Files:**
- Modify: `packages/infra/d1/src/schema/index.ts`

- [ ] **Step 1: export 교체**

`packages/infra/d1/src/schema/index.ts`에서:

```typescript
// 변경 전
export * from './ema-users'
export * from './ema-user-ad-accounts'

// 변경 후
export * from './adrise-users'
export * from './adrise-user-ad-accounts'
```

나머지 export는 그대로 유지.

---

### Task 5: Auth 패키지 — schemas.ts

**Files:**
- Modify: `packages/core/auth/src/schemas.ts`

- [ ] **Step 1: 전체 교체**

```typescript
// packages/core/auth/src/schemas.ts
import { z } from 'zod'

export const userRoleSchema = z.enum(['superadmin', 'master', 'admin', 'manager', 'viewer'])
export type UserRole = z.infer<typeof userRoleSchema>

export const sessionDataSchema = z.object({
  userId: z.string(),
  email: z.string(),
  name: z.string(),
  role: userRoleSchema,
  ownerId: z.string().nullable(),
  expiresAt: z.string(),
})
export type SessionData = z.infer<typeof sessionDataSchema>

export const authUserSchema = z.object({
  userId: z.string(),
  email: z.string(),
  name: z.string(),
  role: userRoleSchema,
  ownerId: z.string().nullable(),
})
export type AuthUser = z.infer<typeof authUserSchema>
```

---

### Task 6: Auth 패키지 — permissions.ts

**Files:**
- Modify: `packages/core/auth/src/permissions.ts`

- [ ] **Step 1: 전체 교체**

```typescript
// packages/core/auth/src/permissions.ts
import type { UserRole } from './schemas'

const ROLE_HIERARCHY: Record<UserRole, number> = {
  superadmin: 5,
  master: 4,
  admin: 3,
  manager: 2,
  viewer: 1,
}

/** Check if user has at least the required role level */
export function hasMinRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

/** Check if role is superadmin */
export function isSuperAdmin(role: UserRole): boolean {
  return role === 'superadmin'
}

/** Check if role is master or above */
export function isMasterOrAbove(role: UserRole): boolean {
  return hasMinRole(role, 'master')
}

/** Check if role is admin or above */
export function isAdmin(role: UserRole): boolean {
  return hasMinRole(role, 'admin')
}
```

---

### Task 7: Auth 패키지 — policies.ts

**Files:**
- Modify: `packages/core/auth/src/policies.ts`

- [ ] **Step 1: 전체 교체**

```typescript
// packages/core/auth/src/policies.ts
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
```

---

### Task 8: Auth 패키지 — index.ts export 업데이트

**Files:**
- Modify: `packages/core/auth/src/index.ts`

- [ ] **Step 1: 전체 교체**

```typescript
// packages/core/auth/src/index.ts
export { userRoleSchema, sessionDataSchema, authUserSchema } from './schemas'
export type { UserRole, SessionData, AuthUser } from './schemas'
export {
  SESSION_TTL_SECONDS,
  LOGIN_MAX_ATTEMPTS,
  LOGIN_LOCKOUT_SECONDS,
  isSessionExpired,
  computeSessionExpiry,
  hashPassword,
  verifyPassword,
  passwordSchema,
} from './policies'
export { hasMinRole, isSuperAdmin, isMasterOrAbove, isAdmin } from './permissions'
```

---

### Task 9: tRPC Context — 미들웨어 확장

**Files:**
- Modify: `packages/trpc/context/src/index.ts`

- [ ] **Step 1: 전체 교체**

```typescript
// packages/trpc/context/src/index.ts
import { initTRPC, TRPCError } from '@trpc/server'
import type { D1Client } from '@adrise/infra-d1'
import { hasMinRole } from '@adrise/core-auth'
import type { UserRole } from '@adrise/core-auth'

/**
 * Authenticated user injected from KV session.
 * null when unauthenticated.
 */
export interface AuthUser {
  userId: string
  email: string
  name: string
  role: UserRole
  ownerId: string | null
}

/**
 * Shared tRPC context — injected at Worker bootstrap via Hono env.
 * @see docs/api.md
 */
export interface TRPCContext {
  d1: D1Client
  kv?: KVNamespace
  user: AuthUser | null
  encryptionSecret?: string
}

const t = initTRPC.context<TRPCContext>().create()

/** Middleware: require authenticated user */
const isAuthed = t.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })
  }
  return next({ ctx: { ...ctx, user: ctx.user } })
})

/** Middleware factory: require minimum role */
function requireRole(minRole: UserRole, message: string) {
  return t.middleware(async ({ ctx, next }) => {
    if (!ctx.user) {
      throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })
    }
    if (!hasMinRole(ctx.user.role, minRole)) {
      throw new TRPCError({ code: 'FORBIDDEN', message })
    }
    return next({ ctx: { ...ctx, user: ctx.user } })
  })
}

const isAdminRole = requireRole('admin', '관리자 권한이 필요합니다')
const isMasterRole = requireRole('master', '마스터 권한이 필요합니다')
const isSuperAdminRole = requireRole('superadmin', '최고 관리자 권한이 필요합니다')

export const router = t.router
export const publicProcedure = t.procedure
export const protectedProcedure: typeof t.procedure = t.procedure.use(isAuthed) as typeof t.procedure
export const adminProcedure: typeof t.procedure = t.procedure.use(isAdminRole) as typeof t.procedure
export const masterProcedure: typeof t.procedure = t.procedure.use(isMasterRole) as typeof t.procedure
export const superadminProcedure: typeof t.procedure = t.procedure.use(isSuperAdminRole) as typeof t.procedure
export const middleware = t.middleware
```

- [ ] **Step 2: @adrise/core-auth 의존성 추가**

`packages/trpc/context/package.json`에 `"@adrise/core-auth": "workspace:*"` 의존성 추가. 이후:

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

---

### Task 10: Auth helpers — OAuth 제거 + ownerId 추가

**Files:**
- Modify: `apps/web/src/auth/helpers.ts`

- [ ] **Step 1: 전체 교체**

```typescript
// apps/web/src/auth/helpers.ts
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
```

제거된 것: `decodeJwtPayload()` 함수 전체.
추가된 것: `resolveSessionUser`의 반환값에 `ownerId` 포함.

---

### Task 11: AuthContext — 역할 타입 + ownerId 추가

**Files:**
- Modify: `apps/web/src/auth/AuthContext.tsx`

- [ ] **Step 1: 전체 교체**

```typescript
// apps/web/src/auth/AuthContext.tsx
import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import type { UserRole } from '@adrise/core-auth'

interface AuthUser {
  userId: string
  email: string
  name: string
  role: UserRole
  ownerId: string | null
}

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  logout: async () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        setUser((data as { user: AuthUser | null }).user)
      })
      .catch(() => {
        setUser(null)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    window.location.href = '/login'
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
```

---

### Task 12: entry.server.ts — OAuth 제거 + POST login 구현

**Files:**
- Modify: `apps/web/src/entry.server.ts`

- [ ] **Step 1: import 변경**

`entry.server.ts` 상단에서:

변경 전:
```typescript
import { createD1Client, emaUsers, ads, adsets, adCreatives, adVideos, campaigns as campaignsTable, dailyInsights, slackConfig, competitorAds, encrypt, decrypt } from '@adrise/infra-d1'
import {
  computeSessionExpiry,
  SESSION_TTL_SECONDS,
  OAUTH_STATE_TTL_SECONDS,
} from '@adrise/core-auth'
import {
  parseCookie,
  decodeJwtPayload,
  resolveSessionUser,
  setSessionCookie,
  clearSessionCookie,
} from './auth/helpers'
```

변경 후:
```typescript
import { createD1Client, adriseUsers, ads, adsets, adCreatives, adVideos, campaigns as campaignsTable, dailyInsights, slackConfig, competitorAds, encrypt, decrypt } from '@adrise/infra-d1'
import {
  computeSessionExpiry,
  SESSION_TTL_SECONDS,
  LOGIN_MAX_ATTEMPTS,
  LOGIN_LOCKOUT_SECONDS,
  verifyPassword,
} from '@adrise/core-auth'
import {
  parseCookie,
  resolveSessionUser,
  setSessionCookie,
  clearSessionCookie,
} from './auth/helpers'
```

- [ ] **Step 2: Bindings 타입에서 Google 제거**

변경 전:
```typescript
type Bindings = {
  DB: D1Database
  KV: KVNamespace
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  ENCRYPTION_SECRET: string
}
```

변경 후:
```typescript
type Bindings = {
  DB: D1Database
  KV: KVNamespace
  ENCRYPTION_SECRET: string
}
```

- [ ] **Step 3: OAuth 라우트 제거 + POST login 구현**

`app.get('/api/auth/login', ...)` (line 46~60)과 `app.get('/api/auth/callback/google', ...)` (line 64~170) 전체를 삭제하고, 다음으로 교체:

```typescript
/* ──── Auth Routes ──── */

/** Login — email/password 인증 */
app.post('/api/auth/login', async (c) => {
  const body = await c.req.json<{ email?: string; password?: string }>()
  const { email, password } = body

  if (!email || !password) {
    return c.json({ error: '이메일과 비밀번호를 입력하세요' }, 400)
  }

  // Rate limit check
  const rateLimitKey = `login-fail:${email}`
  const rateLimitRaw = await c.env.KV.get(rateLimitKey)

  if (rateLimitRaw) {
    const rateLimit = JSON.parse(rateLimitRaw) as { count: number; lockedUntil?: string }
    if (rateLimit.lockedUntil && new Date(rateLimit.lockedUntil).getTime() > Date.now()) {
      return c.json({ error: '너무 많은 시도입니다. 15분 후 다시 시도하세요' }, 429)
    }
  }

  // Find user by email
  const d1 = createD1Client(c.env.DB)
  const rows = await d1
    .select()
    .from(adriseUsers)
    .where(eq(adriseUsers.email, email))
    .limit(1)

  if (rows.length === 0) {
    await incrementLoginFail(c.env.KV, rateLimitKey, rateLimitRaw)
    return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다' }, 401)
  }

  const user = rows[0]

  if (!user.isActive) {
    return c.json({ error: '비활성화된 계정입니다. 관리자에게 문의하세요' }, 403)
  }

  // Verify password
  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) {
    await incrementLoginFail(c.env.KV, rateLimitKey, rateLimitRaw)
    return c.json({ error: '이메일 또는 비밀번호가 올바르지 않습니다' }, 401)
  }

  // Success — clear rate limit
  await c.env.KV.delete(rateLimitKey)

  // Create KV session
  const sessionId = crypto.randomUUID()
  const sessionData = JSON.stringify({
    userId: user.userId,
    email: user.email,
    name: user.name,
    role: user.role,
    ownerId: user.ownerId,
    expiresAt: computeSessionExpiry(),
  })

  await c.env.KV.put(`session:${sessionId}`, sessionData, {
    expirationTtl: SESSION_TTL_SECONDS,
  })

  return new Response(
    JSON.stringify({ success: true, redirectTo: '/dashboard' }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': setSessionCookie(sessionId, isLocal(c)),
      },
    },
  )
})
```

- [ ] **Step 4: rate limit 헬퍼 함수 추가**

`entry.server.ts`에서 auth 라우트 바로 위에 추가:

```typescript
/** Increment login failure counter in KV */
async function incrementLoginFail(kv: KVNamespace, key: string, existingRaw: string | null) {
  const existing = existingRaw ? JSON.parse(existingRaw) as { count: number } : { count: 0 }
  const newCount = existing.count + 1

  const value: { count: number; lockedUntil?: string } = { count: newCount }
  if (newCount >= LOGIN_MAX_ATTEMPTS) {
    value.lockedUntil = new Date(Date.now() + LOGIN_LOCKOUT_SECONDS * 1000).toISOString()
  }

  await kv.put(key, JSON.stringify(value), { expirationTtl: LOGIN_LOCKOUT_SECONDS })
}
```

- [ ] **Step 5: logout, me 라우트 유지 확인**

기존 `app.post('/api/auth/logout', ...)` 와 `app.get('/api/auth/me', ...)` 는 그대로 유지. 변경 불필요.

- [ ] **Step 6: Admin API 라우트의 role 체크 업데이트**

`entry.server.ts`의 admin API 라우트들에서 `user.role !== 'admin'` 체크는 그대로 유지 (superadmin > admin이므로 hasMinRole 사용도 가능하지만, 이 라우트들은 향후 Phase 2에서 리팩토링할 예정이므로 현재는 최소 변경).

단, `emaUsers` import이 제거되었으므로 entry.server.ts에서 `emaUsers` 참조가 없는지 확인. OAuth callback에서만 사용했으므로 OAuth 제거 후 참조 없음.

---

### Task 13: 로그인 UI 교체

**Files:**
- Modify: `apps/web/src/routes/login.tsx`

- [ ] **Step 1: 전체 교체**

```typescript
// apps/web/src/routes/login.tsx
import { createFileRoute } from '@tanstack/react-router'
import { Box, Button, Card, Typography, TextField, Alert } from '@mui/material'
import { useAuth } from '../auth/AuthContext'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email('올바른 이메일 형식을 입력하세요'),
  password: z.string().min(1, '비밀번호를 입력하세요'),
})

type LoginForm = z.infer<typeof loginSchema>

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      window.location.href = '/dashboard'
    }
  }, [isLoading, isAuthenticated])

  async function onSubmit(data: LoginForm) {
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json() as { success?: boolean; redirectTo?: string; error?: string }

      if (!res.ok || !result.success) {
        setError(result.error ?? '로그인에 실패했습니다')
        return
      }

      window.location.href = result.redirectTo ?? '/dashboard'
    } catch {
      setError('서버에 연결할 수 없습니다')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: 2,
      }}
    >
      <Card sx={{ maxWidth: 380, width: '100%' }}>
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ p: 4 }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              color: 'primary.main',
              letterSpacing: -0.5,
              mb: 0.5,
              fontSize: '1.5rem',
              textAlign: 'center',
            }}
          >
            Adrise
          </Typography>
          <Typography
            sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 3, textAlign: 'center' }}
          >
            Meta 광고 성과를 한눈에 관리하세요
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2, fontSize: '0.8125rem' }}>
              {error}
            </Alert>
          )}

          <TextField
            {...register('email')}
            label="이메일"
            type="email"
            fullWidth
            size="small"
            error={!!errors.email}
            helperText={errors.email?.message}
            sx={{ mb: 2 }}
          />

          <TextField
            {...register('password')}
            label="비밀번호"
            type="password"
            fullWidth
            size="small"
            error={!!errors.password}
            helperText={errors.password?.message}
            sx={{ mb: 3 }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            sx={{ py: 1.25, fontSize: '0.8125rem' }}
          >
            {submitting ? '로그인 중...' : '로그인'}
          </Button>

          <Typography
            sx={{
              display: 'block',
              mt: 2,
              fontSize: '0.6875rem',
              color: 'text.secondary',
              textAlign: 'center',
            }}
          >
            비밀번호를 잊으셨나요? 관리자에게 문의하세요.
          </Typography>
        </Box>
      </Card>
    </Box>
  )
}
```

- [ ] **Step 2: react-hook-form + zod resolver 의존성 확인**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm --filter @adrise/web add @hookform/resolvers
```

(`react-hook-form`과 `zod`는 CLAUDE.md에 필수 스택으로 이미 설치되어 있을 것이나, 없으면 추가)

---

### Task 14: isSuperAdmin 호출부 업데이트

**Files:**
- Modify: `apps/web/src/components/layout/DashboardLayout.tsx`
- Modify: `apps/web/src/routes/admin/slack.tsx`
- Modify: `apps/web/src/routes/admin/tokens.tsx`

`isSuperAdmin(email)` → `isSuperAdmin(role)` 시그니처 변경 반영.

- [ ] **Step 1: DashboardLayout.tsx**

변경 전 (line 187):
```typescript
{user?.role === "admin" && isSuperAdmin(user?.email) && (
```

변경 후:
```typescript
{user && isSuperAdmin(user.role) && (
```

- [ ] **Step 2: admin/slack.tsx**

변경 전 (line 78):
```typescript
if (user?.role !== 'admin' || !isSuperAdmin(user?.email)) {
```

변경 후:
```typescript
if (!user || !isSuperAdmin(user.role)) {
```

- [ ] **Step 3: admin/tokens.tsx**

변경 전 (line 82):
```typescript
if (user?.role !== "admin" || !isSuperAdmin(user?.email)) {
```

변경 후:
```typescript
if (!user || !isSuperAdmin(user.role)) {
```

---

### Task 15: Users Router — 테이블 교체 + 신규 프로시저

**Files:**
- Modify: `packages/trpc/users/src/router.ts`

- [ ] **Step 1: 전체 교체**

```typescript
// packages/trpc/users/src/router.ts
import {
  router,
  protectedProcedure,
  adminProcedure,
  masterProcedure,
  superadminProcedure,
} from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'
import { adriseUsers, adriseUserAdAccounts, metaAdAccounts } from '@adrise/infra-d1'
import { hashPassword, hasMinRole, passwordSchema, userRoleSchema } from '@adrise/core-auth'
import type { UserRole } from '@adrise/core-auth'
import { nanoid } from 'nanoid'

/**
 * tRPC router for user management and account access control.
 * @see docs/api.md
 */
export const usersRouter = router({
  /** Get ad accounts the current user has access to */
  getMyAccounts: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!

    // superadmin sees all active accounts
    if (user.role === 'superadmin') {
      const rows = await ctx.d1
        .select()
        .from(metaAdAccounts)
        .where(eq(metaAdAccounts.isActive, true))
        .orderBy(metaAdAccounts.name)

      return rows.map((r) => ({
        accountId: r.accountId,
        name: r.name,
        currency: r.currency,
        isActive: r.isActive,
      }))
    }

    // master sees accounts assigned to self
    // admin/manager/viewer sees accounts assigned to self
    const targetUserId = user.role === 'master' ? user.userId : user.userId
    const assignments = await ctx.d1
      .select({
        accountId: adriseUserAdAccounts.accountId,
        permissions: adriseUserAdAccounts.permissions,
      })
      .from(adriseUserAdAccounts)
      .where(eq(adriseUserAdAccounts.userId, targetUserId))

    if (assignments.length === 0) return []

    const accountIds = assignments.map((a) => a.accountId)
    const accounts = await ctx.d1
      .select()
      .from(metaAdAccounts)
      .where(sql`${metaAdAccounts.accountId} IN ${accountIds}`)
      .orderBy(metaAdAccounts.name)

    return accounts.map((r) => ({
      accountId: r.accountId,
      name: r.name,
      currency: r.currency,
      isActive: r.isActive,
    }))
  }),

  /** List users (admin+: sees all; master: sees own sub-users) */
  list: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!

    if (!hasMinRole(user.role, 'admin')) {
      throw new TRPCError({ code: 'FORBIDDEN', message: '관리자 이상 권한이 필요합니다' })
    }

    let usersQuery

    if (user.role === 'superadmin') {
      // superadmin sees all
      usersQuery = ctx.d1.select().from(adriseUsers).orderBy(adriseUsers.name)
    } else if (user.role === 'master') {
      // master sees self + own sub-users
      usersQuery = ctx.d1
        .select()
        .from(adriseUsers)
        .where(sql`${adriseUsers.userId} = ${user.userId} OR ${adriseUsers.ownerId} = ${user.userId}`)
        .orderBy(adriseUsers.name)
    } else {
      // admin sees own master's scope
      usersQuery = ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.ownerId, user.ownerId!))
        .orderBy(adriseUsers.name)
    }

    const users = await usersQuery

    const assignments = await ctx.d1.select().from(adriseUserAdAccounts)
    const assignmentMap = new Map<string, string[]>()
    for (const a of assignments) {
      const list = assignmentMap.get(a.userId) ?? []
      list.push(a.accountId)
      assignmentMap.set(a.userId, list)
    }

    return users.map((u) => ({
      userId: u.userId,
      email: u.email,
      name: u.name,
      role: u.role,
      isActive: u.isActive,
      ownerId: u.ownerId,
      createdAt: u.createdAt,
      accountIds: assignmentMap.get(u.userId) ?? [],
    }))
  }),

  /** Assign an ad account to a user */
  assignAccount: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        accountId: z.string(),
        permissions: z.array(z.string()).optional().default(['dashboard']),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .insert(adriseUserAdAccounts)
        .values({
          userId: input.userId,
          accountId: input.accountId,
          permissions: JSON.stringify(input.permissions),
        })
        .onConflictDoUpdate({
          target: [adriseUserAdAccounts.userId, adriseUserAdAccounts.accountId],
          set: { permissions: JSON.stringify(input.permissions) },
        })

      return { success: true }
    }),

  /** Remove an ad account from a user */
  removeAccount: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        accountId: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .delete(adriseUserAdAccounts)
        .where(
          sql`${adriseUserAdAccounts.userId} = ${input.userId} AND ${adriseUserAdAccounts.accountId} = ${input.accountId}`,
        )

      return { success: true }
    }),

  /** Update user role (cannot assign role >= own, cannot modify user with role >= own) */
  updateRole: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        role: userRoleSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!

      if (actor.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인의 역할은 변경할 수 없습니다' })
      }

      // Cannot assign a role >= own level
      if (hasMinRole(input.role, actor.role as UserRole)) {
        throw new TRPCError({ code: 'FORBIDDEN', message: '자신보다 높거나 같은 역할을 부여할 수 없습니다' })
      }

      // Cannot modify a user with role >= own level
      const target = (await ctx.d1.select().from(adriseUsers).where(eq(adriseUsers.userId, input.userId)).limit(1))[0]
      if (!target) throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다' })
      if (hasMinRole(target.role as UserRole, actor.role as UserRole)) {
        throw new TRPCError({ code: 'FORBIDDEN', message: '자신과 같거나 높은 역할의 사용자를 수정할 수 없습니다' })
      }

      await ctx.d1
        .update(adriseUsers)
        .set({ role: input.role, updatedAt: new Date().toISOString() })
        .where(eq(adriseUsers.userId, input.userId))

      return { success: true }
    }),

  /** Deactivate a user (cannot deactivate self or user with role >= own) */
  deactivate: adminProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!

      if (actor.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인을 비활성화할 수 없습니다' })
      }

      const target = (await ctx.d1.select().from(adriseUsers).where(eq(adriseUsers.userId, input.userId)).limit(1))[0]
      if (!target) throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다' })
      if (hasMinRole(target.role as UserRole, actor.role as UserRole)) {
        throw new TRPCError({ code: 'FORBIDDEN', message: '자신과 같거나 높은 역할의 사용자를 비활성화할 수 없습니다' })
      }

      await ctx.d1
        .update(adriseUsers)
        .set({ isActive: false, updatedAt: new Date().toISOString() })
        .where(eq(adriseUsers.userId, input.userId))

      return { success: true }
    }),

  /** Create a master account (superadmin only) */
  createMaster: superadminProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: passwordSchema,
        name: z.string().min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Check duplicate email
      const existing = await ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.email, input.email))
        .limit(1)
      if (existing.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: '이미 등록된 이메일입니다' })
      }

      const userId = nanoid()
      const passwordHash = await hashPassword(input.password)

      await ctx.d1.insert(adriseUsers).values({
        userId,
        email: input.email,
        name: input.name,
        passwordHash,
        role: 'master',
        ownerId: null,
        isActive: true,
      })

      return { userId }
    }),

  /** Create a sub-user under the current master */
  createSubUser: masterProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: passwordSchema,
        name: z.string().min(1),
        role: z.enum(['admin', 'manager', 'viewer']),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!
      const masterId = actor.role === 'master' ? actor.userId : actor.ownerId

      if (!masterId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '마스터 계정을 확인할 수 없습니다' })
      }

      // Check duplicate email
      const existing = await ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.email, input.email))
        .limit(1)
      if (existing.length > 0) {
        throw new TRPCError({ code: 'CONFLICT', message: '이미 등록된 이메일입니다' })
      }

      const userId = nanoid()
      const passwordHash = await hashPassword(input.password)

      await ctx.d1.insert(adriseUsers).values({
        userId,
        email: input.email,
        name: input.name,
        passwordHash,
        role: input.role,
        ownerId: masterId,
        isActive: true,
      })

      return { userId }
    }),

  /** Reset a user's password (master resets own sub-users, superadmin resets anyone) */
  resetPassword: masterProcedure
    .input(
      z.object({
        userId: z.string(),
        newPassword: passwordSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const actor = ctx.user!

      if (actor.userId === input.userId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: '본인의 비밀번호는 이 API로 변경할 수 없습니다' })
      }

      const target = (await ctx.d1.select().from(adriseUsers).where(eq(adriseUsers.userId, input.userId)).limit(1))[0]
      if (!target) throw new TRPCError({ code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다' })

      // superadmin can reset anyone; master can only reset own sub-users
      if (actor.role !== 'superadmin') {
        const masterId = actor.role === 'master' ? actor.userId : actor.ownerId
        if (target.ownerId !== masterId) {
          throw new TRPCError({ code: 'FORBIDDEN', message: '해당 사용자의 비밀번호를 리셋할 권한이 없습니다' })
        }
      }

      const passwordHash = await hashPassword(input.newPassword)

      await ctx.d1
        .update(adriseUsers)
        .set({ passwordHash, updatedAt: new Date().toISOString() })
        .where(eq(adriseUsers.userId, input.userId))

      // Invalidate all sessions for this user (KV doesn't support prefix delete,
      // so we rely on session expiry — immediate invalidation would require
      // storing sessionId per user. Acceptable for now.)

      return { success: true }
    }),
})
```

- [ ] **Step 2: package.json에 @adrise/core-auth 의존성 추가**

`packages/trpc/users/package.json`에 추가:
```json
"@adrise/core-auth": "workspace:*"
```

그리고 nanoid도 추가:
```bash
cd /Users/jyp/Desktop/ad-rise && pnpm --filter @adrise/trpc-users add nanoid
```

---

### Task 16: D1 마이그레이션 생성

**Files:**
- Generated: `packages/infra/d1/drizzle/` (migration files)

- [ ] **Step 1: 마이그레이션 생성**

```bash
cd /Users/jyp/Desktop/ad-rise/packages/infra/d1
pnpm drizzle-kit generate
```

Expected: `drizzle/` 디렉토리에 새 마이그레이션 SQL 파일 생성. 기존 ema 테이블 DROP + adrise 테이블 CREATE 포함.

- [ ] **Step 2: 마이그레이션 내용 확인**

생성된 SQL을 읽고:
- `adrise_users` 테이블에 `password_hash`, `owner_id`, 5단계 role enum 포함 확인
- `adrise_user_ad_accounts` FK가 `adrise_users.user_id` 참조 확인
- 인덱스 `idx_au_owner`, `idx_au_email` 포함 확인

- [ ] **Step 3: 로컬 마이그레이션 적용**

```bash
pnpm drizzle-kit migrate
```

---

### Task 17: Superadmin 시드 스크립트

**Files:**
- Create: `packages/infra/d1/scripts/seed-superadmin.ts`

- [ ] **Step 1: 시드 스크립트 생성**

```typescript
// packages/infra/d1/scripts/seed-superadmin.ts
/**
 * Superadmin 시드 스크립트.
 * 사용법: wrangler d1 execute adrise-marketing-db --command "INSERT INTO ..."
 *
 * bcryptjs로 해시를 미리 생성 후 SQL에 삽입:
 *   node -e "require('bcryptjs').hash('YOUR_PASSWORD', 10).then(console.log)"
 *
 * 예시 (비밀번호를 변경 후 실행):
 */

const SEED_SQL = `
INSERT INTO adrise_users (user_id, email, name, password_hash, role, owner_id, is_active)
VALUES (
  'superadmin-001',
  'wnduq8@gmail.com',
  'Super Admin',
  -- 아래 해시는 반드시 실제 비밀번호로 교체할 것
  '$2a$10$PLACEHOLDER_HASH',
  'superadmin',
  NULL,
  1
)
ON CONFLICT (email) DO NOTHING;
`

console.log('Run this SQL via wrangler:')
console.log('wrangler d1 execute adrise-marketing-db --local --command "' + SEED_SQL.replace(/\n/g, ' ').trim() + '"')
```

- [ ] **Step 2: 실제 superadmin 시드 실행**

```bash
cd /Users/jyp/Desktop/ad-rise
# 1. 비밀번호 해시 생성
node -e "require('bcryptjs').hash('changeme123', 10).then(h => console.log(h))"

# 2. 출력된 해시로 SQL 실행 (로컬)
# wrangler d1 execute adrise-marketing-db --local --command "INSERT INTO adrise_users ..."
```

---

### Task 18: 타입체크 + 전체 검증

- [ ] **Step 1: pnpm install**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

- [ ] **Step 2: 전체 타입체크**

```bash
pnpm --filter @adrise/core-auth exec tsc --noEmit
pnpm --filter @adrise/trpc-context exec tsc --noEmit
pnpm --filter @adrise/trpc-users exec tsc --noEmit
pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 모든 패키지 에러 0.

- [ ] **Step 3: ema 참조 잔존 확인**

```bash
grep -r "emaUsers\|emaUserAdAccounts\|ema_users\|ema_user_ad_accounts\|EmaUser\|NewEmaUser" --include="*.ts" --include="*.tsx" packages/ apps/ | grep -v node_modules | grep -v ".d.ts"
```

Expected: 결과 없음 (docs 파일 제외).

- [ ] **Step 4: isSuperAdmin(email) 잔존 확인**

```bash
grep -r "isSuperAdmin.*email\|SUPER_ADMIN_EMAILS" --include="*.ts" --include="*.tsx" packages/ apps/ | grep -v node_modules
```

Expected: 결과 없음.

- [ ] **Step 5: 커밋**

```bash
git add -A
git commit -m "feat(auth): Google OAuth → email/password 인증 교체 + 5단계 역할 체계

- ema_users/ema_user_ad_accounts → adrise_users/adrise_user_ad_accounts 리네이밍
- bcryptjs 기반 비밀번호 해싱 (10 rounds)
- superadmin > master > admin > manager > viewer 역할 계층
- 로그인 시도 제한 (5회/15분 잠금)
- tRPC masterProcedure, superadminProcedure 추가
- createMaster, createSubUser, resetPassword 프로시저 추가
- 로그인 UI: email/password 폼 (react-hook-form + Zod)"
```
