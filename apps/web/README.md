# @adrise/web (Adrise)

Cloudflare Worker application — Meta 광고 성과 대시보드.

**도메인**: `adrise.aijylab.com`

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

TanStack Start (SSR React) + tRPC + Hono를 단일 Cloudflare Worker로 구성. 비즈니스 로직은 `packages/`에, 이 앱은 런타임 조합만 담당.

## Architecture

```
src/
  auth/
    AuthContext.tsx      - React 인증 상태 관리 (useAuth)
    helpers.ts           - 쿠키 파싱, KV 세션 조회, JWT 디코딩
  hooks/
    useActiveAccount.ts  - 사용자별 허용 광고 계정 조회
  routes/
    __root.tsx           - Root layout + 라우트 보호 (인증/권한 체크)
    index.tsx            - / → /dashboard redirect
    login.tsx            - Google OAuth 로그인
    no-permission.tsx    - 권한 없음 안내 페이지
    dashboard.tsx        - 메타 광고 대시보드 (메인)
    budget.tsx           - 예산 모니터링
    alerts.tsx           - 알림 설정
    admin.tsx            - 사용자 관리 (admin 전용)
  components/
    layout/
      DashboardLayout.tsx - 사이드바 + 앱바 + 계정 스위처
    creative/            - 캐러셀, 테이블, 산점도, 상세패널, 영상 호버
    charts/              - ECharts 래퍼
    common/              - KpiCard, DateRangePicker, ThemeToggle 등
  trpc/
    app-router.ts        - Root tRPC 라우터 (9개 패키지 라우터 병합)
    client.ts            - tRPC 클라이언트 + TanStack Query
  entry.server.ts        - Hono 서버 진입점 (인증 라우트 + tRPC + SSR)
  theme/                 - MUI 테마 (다크/라이트/시스템)
```

## Authentication

- **Google OAuth** — `@aijylab.com` 워크스페이스 계정만 허용
- **KV 세션** — 쿠키에 sessionId → KV에 사용자 데이터 (7일 TTL)
- **역할**: admin (전체 접근), manager, viewer
- **접근 제어**: admin이 사용자별 광고 계정 할당 → `ema_user_ad_accounts` 테이블

### Auth Flow

```
1. /login → GET /api/auth/login → Google OAuth 리다이렉트
2. Google → GET /api/auth/callback/google → 토큰 교환 → @aijylab.com 검증
3. ema_users upsert → KV 세션 생성 → 쿠키 설정 → /dashboard
4. 이후 요청: 쿠키 → KV 세션 조회 → tRPC context에 user 주입
```

### Route Protection

| 경로 | 접근 조건 |
|------|-----------|
| `/login` | 공개 |
| `/no-permission` | 공개 |
| `/dashboard`, `/budget`, `/alerts` | 로그인 + 광고 계정 1개 이상 |
| `/admin` | 로그인 + admin 역할 |

## tRPC Routers

| 라우터 | 패키지 | 프로시저 권한 |
|--------|--------|--------------|
| `greeting` | `@adrise/trpc-greeting` | public |
| `dashboard` | `@adrise/trpc-dashboard` | protected |
| `campaigns` | `@adrise/trpc-campaigns` | protected |
| `creatives` | `@adrise/trpc-creatives` | protected |
| `breakdowns` | `@adrise/trpc-breakdowns` | protected |
| `reports` | `@adrise/trpc-reports` | protected |
| `settings` | `@adrise/trpc-settings` | protected |
| `alerts` | `@adrise/trpc-alerts` | protected |
| `users` | `@adrise/trpc-users` | protected / admin |

## Environment Variables

### Local (`.dev.vars`)

```
GOOGLE_CLIENT_ID=<Google Cloud Console>
GOOGLE_CLIENT_SECRET=<Google Cloud Console>
```

### Production (Cloudflare Secrets)

```bash
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET
```

### Google Cloud Console 설정

- OAuth 2.0 Client ID (Web application)
- Authorized redirect URIs:
  - `http://localhost:3000/api/auth/callback/google` (로컬)
  - `https://adrise.aijylab.com/api/auth/callback/google` (프로덕션)

## Drizzle Studio (로컬 D1 조회)

```bash
cd packages/infra/d1

# web D1 조회 (기본값)
npx drizzle-kit studio

# collector D1 조회
D1_TARGET=collector npx drizzle-kit studio
```

## Development

```bash
pnpm dev:web    # Start dev server on port 3000
pnpm build      # Build for production
pnpm deploy     # Build and deploy to Cloudflare
```

## Admin 초기 설정

최초 로그인 후 admin 권한 부여:

```bash
cd apps/web

# 로컬
npx wrangler d1 execute adrise-marketing-db --local \
  --command "UPDATE ema_users SET role = 'admin' WHERE email = 'your@aijylab.com'"

# 리모트
npx wrangler d1 execute adrise-marketing-db --remote \
  --command "UPDATE ema_users SET role = 'admin' WHERE email = 'your@aijylab.com'"
```
