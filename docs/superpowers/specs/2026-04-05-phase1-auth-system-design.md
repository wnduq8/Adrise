# Phase 1: 인증 시스템 교체 설계

> **작성일**: 2026-04-05
> **접근 방식**: Big Bang (스키마 + 인증 + 역할 한번에 교체)
> **전제 조건**: 기존 사용자 데이터 없음, 클린 스타트

---

## 1. DB 스키마

### 1.1 adrise_users (기존 ema_users 교체)

```sql
CREATE TABLE adrise_users (
  user_id TEXT PRIMARY KEY,           -- nanoid
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,         -- bcryptjs (10 rounds)
  role TEXT NOT NULL DEFAULT 'viewer', -- superadmin|master|admin|manager|viewer
  owner_id TEXT,                       -- master의 user_id (하위 계정용)
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES adrise_users(user_id)
);
CREATE INDEX idx_au_owner ON adrise_users(owner_id);
CREATE INDEX idx_au_email ON adrise_users(email);
```

- superadmin/master: `owner_id = NULL`
- admin/manager/viewer: `owner_id = 소속 master의 user_id`

### 1.2 adrise_user_ad_accounts (기존 ema_user_ad_accounts 교체)

```sql
CREATE TABLE adrise_user_ad_accounts (
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  permissions TEXT DEFAULT '["dashboard"]',
  granted_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, account_id),
  FOREIGN KEY (user_id) REFERENCES adrise_users(user_id),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);
```

### 1.3 Drizzle 파일 변경

| 현재 파일 | 변경 후 | export명 |
|-----------|---------|----------|
| `schema/ema-users.ts` | `schema/adrise-users.ts` | `adriseUsers` |
| `schema/ema-user-ad-accounts.ts` | `schema/adrise-user-ad-accounts.ts` | `adriseUserAdAccounts` |
| `schema/index.ts` | export 교체 | |

모든 import 사용처 (~15개 파일) 일괄 변경.

### 1.4 초기 superadmin 시드

마이그레이션 또는 시드 스크립트에서 superadmin 계정 1개 INSERT.

---

## 2. Auth 패키지 (`packages/core/auth`)

### 2.1 schemas.ts

```typescript
export const userRoleSchema = z.enum(['superadmin', 'master', 'admin', 'manager', 'viewer'])
export type UserRole = z.infer<typeof userRoleSchema>

export const authUserSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  name: z.string(),
  role: userRoleSchema,
  ownerId: z.string().nullable(),
})
export type AuthUser = z.infer<typeof authUserSchema>

// 세션 데이터도 ownerId 포함
export const sessionDataSchema = z.object({
  userId: z.string(),
  email: z.string(),
  name: z.string(),
  role: userRoleSchema,
  ownerId: z.string().nullable(),
  expiresAt: z.string(),
})
```

### 2.2 permissions.ts

```typescript
const ROLE_LEVEL: Record<UserRole, number> = {
  superadmin: 5,
  master: 4,
  admin: 3,
  manager: 2,
  viewer: 1,
}

export const hasMinRole = (userRole: UserRole, required: UserRole): boolean =>
  ROLE_LEVEL[userRole] >= ROLE_LEVEL[required]

export const isSuperAdmin = (role: UserRole) => role === 'superadmin'
export const isMasterOrAbove = (role: UserRole) => hasMinRole(role, 'master')
```

### 2.3 policies.ts

```typescript
import bcrypt from 'bcryptjs'

const BCRYPT_ROUNDS = 10

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS)
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

// 비밀번호 Zod 스키마
export const passwordSchema = z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다')
```

이메일 화이트리스트(`SUPER_ADMIN_EMAILS`) 제거.

### 2.4 의존성 추가

`bcryptjs` (pure JS, Workers 호환) → `packages/core/auth/package.json`

---

## 3. Auth 라우트 (`apps/web/src/entry.server.ts`)

### 3.1 제거

- `GET /api/auth/login` (Google OAuth redirect)
- `GET /api/auth/callback/google` (OAuth callback)
- `decodeJwtPayload()`, OAuth state KV 로직
- Google Client ID/Secret 환경변수 참조

### 3.2 신규: POST /api/auth/login

```
Input: { email, password }
Flow:
  1. Rate limit 체크 — KV `login-fail:{email}` 조회
     - count >= 5 && lockedUntil > now → 429 "너무 많은 시도입니다. 15분 후 다시 시도하세요"
  2. D1에서 email로 adriseUsers 조회
     - 미존재 → 401 "이메일 또는 비밀번호가 올바르지 않습니다"
  3. is_active 체크
     - false → 403 "비활성화된 계정입니다"
  4. verifyPassword(password, user.passwordHash)
     - 실패 → KV 카운터 증가 (5회 도달 시 lockedUntil 설정, TTL 15분) → 401
  5. 성공 → KV 카운터 삭제
  6. KV 세션 생성 (sessionId, userId, email, name, role, ownerId, expiresAt)
  7. HttpOnly 쿠키 설정
  8. JSON { success: true, redirectTo: '/dashboard' }
```

### 3.3 유지

- `POST /api/auth/logout` — 그대로
- `GET /api/auth/me` — resolveSessionUser()에 ownerId 추가

### 3.4 helpers.ts 변경

- `decodeJwtPayload()` 제거
- OAuth 관련 유틸 제거
- `resolveSessionUser()` — AuthUser에 ownerId 포함

---

## 4. 로그인 UI (`apps/web/src/routes/login.tsx`)

### 4.1 UI 구조

```
┌─────────────────────────┐
│         Adrise           │
│  Meta 광고 성과를 한눈에   │
│                         │
│  이메일                   │
│  ┌─────────────────────┐ │
│  │ email@example.com   │ │
│  └─────────────────────┘ │
│                         │
│  비밀번호                 │
│  ┌─────────────────────┐ │
│  │ ********            │ │
│  └─────────────────────┘ │
│                         │
│  ┌─────────────────────┐ │
│  │       로그인          │ │
│  └─────────────────────┘ │
│                         │
│  비밀번호를 잊으셨나요?    │
│  → 관리자에게 문의하세요   │
└─────────────────────────┘
```

### 4.2 구현

- `react-hook-form` + `zodResolver` + Zod 스키마
- `POST /api/auth/login` fetch → 성공 시 `/dashboard` 리다이렉트
- 에러 표시: 잠금 상태면 "너무 많은 시도입니다. 15분 후 다시 시도하세요"
- 기존 MUI Card 레이아웃 재사용
- Google 버튼/아이콘 제거

---

## 5. tRPC Context + Users Router

### 5.1 tRPC Context 미들웨어 확장

```typescript
// packages/trpc/context/src/index.ts

isAuthed         → 기존 유지 (로그인 필수)
isAdmin          → hasMinRole(ctx.user.role, 'admin')
isMaster         → hasMinRole(ctx.user.role, 'master')
isSuperAdmin     → hasMinRole(ctx.user.role, 'superadmin')

// Procedure 내보내기
publicProcedure       → 인증 불필요
protectedProcedure    → 로그인 필수
adminProcedure        → admin 이상
masterProcedure       → master 이상 (신규)
superadminProcedure   → superadmin 전용 (신규)
```

### 5.2 Users Router 기존 프로시저 수정

| 프로시저 | 변경 |
|---------|------|
| `getMyAccounts` | `emaUserAdAccounts` → `adriseUserAdAccounts`, superadmin 전체 조회 |
| `list` | `emaUsers` → `adriseUsers`, 5단계 역할 포함 |
| `assignAccount` | 테이블명 변경 |
| `removeAccount` | 테이블명 변경 |
| `updateRole` | 5단계 역할 허용, 상위→하위만 변경 가능 |
| `deactivate` | 테이블명 변경 |

### 5.3 Users Router 신규 프로시저

| 프로시저 | 권한 | 설명 |
|---------|------|------|
| `createMaster` | superadminProcedure | email+password+name → 마스터 생성 |
| `createSubUser` | masterProcedure | owner_id=자신으로 하위 계정 생성 |
| `resetPassword` | masterProcedure+ | 하위 계정 비밀번호 리셋 (superadmin은 누구든) |

### 5.4 역할 변경 제약

- 자신의 역할보다 높은 역할 부여 불가
- 자신과 같거나 높은 사용자의 역할 변경 불가
- 자기 자신 비활성화/역할변경 불가

---

## 6. 보안

### 6.1 이미 커버된 항목

- 비밀번호 해싱: bcryptjs 10 rounds
- 타이밍 공격: bcrypt.compare constant-time
- 쿠키 보안: HttpOnly + Secure + SameSite=Lax
- 세션 고정 공격: 로그인 시 새 세션 생성
- 사용자 열거 방지: 동일 에러 메시지
- HTTPS: Cloudflare Workers 필수

### 6.2 Phase 1에서 추가 구현

- **로그인 시도 제한**: KV `login-fail:{email}`, 5회 실패 → 15분 잠금, TTL 15분 자동 만료
- **비밀번호 최소 요건**: 최소 8자 (Zod validation)
- **비밀번호 리셋 시 세션 무효화**: 해당 유저의 KV 세션 삭제

---

## 7. 영향 범위 (수정 파일 목록)

### 패키지 변경

| 파일 | 변경 |
|------|------|
| `packages/core/auth/src/schemas.ts` | UserRole 5단계, AuthUser에 ownerId |
| `packages/core/auth/src/permissions.ts` | ROLE_LEVEL 5단계, isSuperAdmin role 기반 |
| `packages/core/auth/src/policies.ts` | 화이트리스트 제거, hashPassword/verifyPassword 추가 |
| `packages/core/auth/package.json` | bcryptjs 의존성 추가 |
| `packages/infra/d1/src/schema/ema-users.ts` | → `adrise-users.ts` |
| `packages/infra/d1/src/schema/ema-user-ad-accounts.ts` | → `adrise-user-ad-accounts.ts` |
| `packages/infra/d1/src/schema/index.ts` | export 교체 |
| `packages/trpc/context/src/index.ts` | masterProcedure, superadminProcedure 추가 |
| `packages/trpc/users/src/router.ts` | 테이블명 교체, 신규 프로시저 3개 |

### 앱 변경

| 파일 | 변경 |
|------|------|
| `apps/web/src/entry.server.ts` | OAuth 제거, POST login 구현, rate limit |
| `apps/web/src/auth/helpers.ts` | OAuth 유틸 제거, ownerId 추가 |
| `apps/web/src/routes/login.tsx` | email/password 폼 교체 |
| `apps/web/src/auth/AuthContext.tsx` | login 함수 추가 |

### import 변경 (~15개 파일)

`emaUsers` / `emaUserAdAccounts` → `adriseUsers` / `adriseUserAdAccounts` 전수 교체.
