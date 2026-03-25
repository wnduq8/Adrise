# Egnis Marketing

Meta Ads 데이터 수집 및 마케팅 분석 SaaS 플랫폼.

Cloudflare Workers 기반으로 Meta Marketing API에서 광고 데이터를 자동 수집하고, 대시보드에서 성과를 분석한다.

## 기술 스택

| 영역 | 기술 |
|------|------|
| 런타임 | Cloudflare Workers |
| 프론트엔드 | TanStack Start, React 19, TanStack Query |
| 백엔드 | Hono, tRPC 11 |
| 데이터베이스 | Cloudflare D1 (SQLite), Drizzle ORM |
| 캐시/상태 | Cloudflare KV |
| 검증 | Zod |
| 폼 | react-hook-form |
| 스타일 | Tailwind CSS 4 |
| 날짜 | dayjs |
| 빌드 | Vite 7, TypeScript 5.7 |
| 패키지 매니저 | pnpm 9 |

## 프로젝트 구조

```
egnis-marketing/
├── apps/
│   ├── web/                  # 프론트엔드 + API (Hono + TanStack Start + tRPC)
│   └── collector/            # 크론 기반 데이터 수집 Worker
├── packages/
│   ├── core/
│   │   ├── collector/        # Job 디스패처 프레임워크 (재시도, 에러 타입)
│   │   ├── meta-ads/         # Meta Marketing API 클라이언트 + 수집 Job들
│   │   └── greeting/         # (예제) 도메인 로직
│   ├── infra/
│   │   ├── d1/               # Drizzle 스키마 + D1 클라이언트 래퍼
│   │   └── kv/               # 타입 안전 KV 접근 레이어
│   ├── trpc/
│   │   └── greeting/         # (예제) tRPC 라우터
│   └── ui/
│       └── greeting/         # (예제) React 컴포넌트
├── docs/                     # 프로젝트 설계 문서
├── CLAUDE.md                 # AI 코딩 가이드라인
└── pnpm-workspace.yaml
```

### 의존 방향

```
core  →  (어디서든 사용 가능)
infra →  core
trpc  →  core + infra
ui    →  core
apps  →  core + infra + trpc + ui
```

역방향 의존 금지. `apps/`에 비즈니스 로직 금지.

## 시작하기

### 사전 요구사항

- Node.js >= 20
- pnpm 9
- Cloudflare 계정 (wrangler 로그인)

### 1. 클론 및 의존성 설치

```bash
git clone <repository-url>
cd egnis-marketing
pnpm install
```

### 2. Cloudflare 로그인

```bash
npx wrangler login
```

### 3. 환경 변수 설정

`apps/collector/.dev.vars` 파일을 생성한다 (`.gitignore`에 포함되어 커밋되지 않음):

```
META_ACCESS_TOKEN=your_meta_system_user_token
META_API_VERSION=v25.0
META_API_BASE_URL=https://graph.facebook.com/v25.0
```

**Meta Access Token 발급 방법:**
1. [Meta Business Suite](https://business.facebook.com/) > 비즈니스 설정 > 시스템 사용자
2. System User 생성 또는 기존 사용자 선택
3. 토큰 생성 — 필요 권한: `ads_read`, `read_insights`
4. 광고 계정 접근 권한 할당

### 4. 로컬 D1 마이그레이션 적용

```bash
cd apps/collector
npx wrangler d1 migrations apply egnis-agent-marketing-db --local
```

### 5. 실행

```bash
# 프로젝트 루트에서
pnpm dev:web        # web Worker (프론트엔드 + API)
pnpm dev:collector  # collector Worker (데이터 수집)
pnpm dev:all        # 둘 다 동시 실행
```

## 주요 커맨드

| 커맨드 | 설명 |
|--------|------|
| `pnpm dev:web` | web Worker 로컬 실행 |
| `pnpm dev:collector` | collector Worker 로컬 실행 |
| `pnpm dev:all` | 전체 Worker 동시 실행 |
| `pnpm build:web` | web 빌드 |
| `pnpm deploy:web` | web 프로덕션 배포 |
| `pnpm deploy:collector` | collector 프로덕션 배포 |
| `pnpm deploy:all` | 전체 배포 |
| `pnpm typecheck` | 전 패키지 타입 체크 |

### D1 관련

```bash
# 스키마 변경 후 마이그레이션 생성
cd packages/infra/d1
npx drizzle-kit generate

# 로컬 D1에 마이그레이션 적용
cd apps/collector
npx wrangler d1 migrations apply egnis-agent-marketing-db --local

# 프로덕션 D1에 마이그레이션 적용
npx wrangler d1 migrations apply egnis-agent-marketing-db --remote

# 로컬 D1 쿼리
npx wrangler d1 execute egnis-agent-marketing-db --local --command "SELECT * FROM meta_ad_accounts"

# Drizzle Studio (GUI) — 아래 섹션 참고
cd packages/infra/d1
LOCAL_D1_PATH=<your-sqlite-path> npx drizzle-kit studio
```

### Drizzle Studio 설정

Drizzle Studio로 로컬 D1 데이터를 GUI로 탐색할 수 있다. 로컬 SQLite 파일 경로는 팀원마다 다르므로 환경변수로 전달한다.

**1단계: SQLite 파일 경로 찾기**

collector를 한 번 이상 실행(`pnpm dev:collector`)하면 `.wrangler/` 디렉토리에 SQLite 파일이 생성된다:

```bash
find apps/collector/.wrangler -name "*.sqlite"
```

출력 예시:
```
apps/collector/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/179f3347bb42...sqlite
```

**2단계: 환경변수로 경로 전달**

```bash
cd packages/infra/d1
LOCAL_D1_PATH=/절대경로/apps/collector/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/xxxx.sqlite npx drizzle-kit studio
```

매번 입력이 번거로우면 쉘 프로필(`~/.zshrc`)에 export하거나, 스크립트를 만들어 사용한다:

```bash
# 예시: 프로젝트 루트에서
export LOCAL_D1_PATH=$(find apps/collector/.wrangler -name "*.sqlite" | head -1)
cd packages/infra/d1 && npx drizzle-kit studio
```

브라우저에서 `https://local.drizzle.studio`로 접속하면 모든 테이블을 확인할 수 있다.

### Collector 테스트

```bash
# collector 실행 후
pnpm dev:collector

# 헬스체크
curl http://localhost:8787/health

# 크론 수동 트리거
curl http://localhost:8787/cdn-cgi/handler/scheduled
curl "http://localhost:8787/cdn-cgi/handler/scheduled?cron=0+18+*+*+*"
```

## Cloudflare 리소스

| 리소스 | 이름 | 용도 |
|--------|------|------|
| D1 Database | `egnis-agent-marketing-db` | 캠페인, 인사이트 등 관계형 데이터 |
| KV Namespace | `egnis-agent-marketing-kv` | 동기화 시점, 토큰 캐시, 멱등성 마커 |

두 Worker(`web`, `collector`)가 동일한 D1/KV를 공유한다.

## 데이터 수집 파이프라인

Collector Worker가 크론 스케줄로 Meta Marketing API 데이터를 수집한다.

| Job | Cron (UTC) | KST | 수집 대상 |
|-----|-----------|-----|----------|
| `meta-account-discover` | `0 18 * * *` | 03:00 | 전체 광고 계정 자동 등록 (is_active=false) |
| `meta-account-sync` | `0 18 * * *` | 03:00 | 활성 계정 상세 정보 갱신 |
| `meta-ad-objects-sync` | `0 18 * * *` | 03:00 | 캠페인 + 광고세트 + 광고 + 소재 |
| `meta-insights-fetch` | `0 19 * * *` | 04:00 | 인사이트 D-1, D-2 |
| `meta-breakdowns-fetch` | `0 20 * * *` | 05:00 | Breakdown (연령/성별, 플랫폼, 국가) |
| `meta-today-spend` | `*/15 * * * *` | 매 15분 | 당일 실시간 지출 |
| `meta-today-spend-reset` | `5 15 * * *` | 00:05 | today_spend 초기화 |

### 수집 흐름

```
1. account-discover → Meta API에서 전체 계정 D1에 등록 (is_active=false)
2. web 관리자가 수집할 계정의 is_active를 true로 토글
3. account-sync → is_active=true 계정만 상세 정보 갱신
4. ad-objects-sync, insights-fetch, breakdowns-fetch, today-spend
   → 모두 is_active=true 계정만 대상
```

## D1 스키마 (11 테이블)

| 테이블 | 설명 |
|--------|------|
| `ema_users` | EMA 사용자 |
| `meta_ad_accounts` | Meta 광고 계정 (is_active로 수집 제어) |
| `ema_user_ad_accounts` | 사용자-계정 매핑 + 메뉴 권한 |
| `campaigns` | Meta 캠페인 |
| `adsets` | Meta 광고세트 |
| `ads` | Meta 광고 |
| `ad_creatives` | Meta 광고 소재 |
| `daily_insights` | 일별 인사이트 (campaign/adset/ad 레벨) |
| `daily_insights_breakdowns` | Breakdown 인사이트 (연령, 성별, 플랫폼, 국가) |
| `today_spend` | 당일 실시간 지출 |
| `sync_logs` | 동기화 실행 로그 |

스키마 정의: `packages/infra/d1/src/schema/`

## 프로덕션 배포 체크리스트

1. Cloudflare 리소스 확인 (D1, KV)
2. D1 마이그레이션 적용: `npx wrangler d1 migrations apply egnis-agent-marketing-db --remote`
3. Secrets 설정: `cd apps/collector && npx wrangler secret put META_ACCESS_TOKEN`
4. 배포: `pnpm deploy:all`
