# Adrise SaaS 플랫폼 전환 계획서

> **작성일**: 2026-04-05
> **목적**: 내부용 Meta Ads 대시보드 → 유료 SaaS 서비스 전환
> **핵심 가치**: 영상 소재 중심 인사이트 + LLM 기반 성과 분석

---

## 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [Phase 1: 인증 시스템 교체](#2-phase-1-인증-시스템-교체)
3. [Phase 2: DB 스키마 재설계 + 멀티테넌트](#3-phase-2-db-스키마-재설계--멀티테넌트)
4. [Phase 3: 디자인 리뉴얼](#4-phase-3-디자인-리뉴얼)
5. [Phase 4: 영상 소재 중심 인사이트](#5-phase-4-영상-소재-중심-인사이트)
6. [Phase 5: LLM 성과 분석](#6-phase-5-llm-성과-분석)
7. [Phase 6: Cloudflare 인프라 + D1 용량 전략](#7-phase-6-cloudflare-인프라--d1-용량-전략)
8. [실행 순서 및 마일스톤](#8-실행-순서-및-마일스톤)

---

## 1. 프로젝트 개요

### 1.1 현재 상태

- **apps/collector**: 크론 기반 Meta Ads 데이터 수집 워커 (Cloudflare Worker + Workflow)
- **apps/web**: 대시보드 웹앱 (Hono + TanStack Start + tRPC)
- **인증**: Google OAuth (@aijylab.com 도메인 제한 → 제거됨)
- **DB**: Cloudflare D1 (18 테이블, Drizzle ORM)
- **대상**: 내부 팀 전용

### 1.2 전환 목표

| 항목 | 현재 | 목표 |
|------|------|------|
| 대상 사용자 | 내부 팀 | 외부 고객 (SaaS) |
| 인증 | Google OAuth | ID/PW + 계정 계층 |
| 결제 | 없음 | 없음 (수동 운영) |
| 계정 관리 | 단일 조직 | 마스터별 독립 운영 |
| 디자인 | 기능 중심 | 프리미엄 SaaS |
| 분석 | 수동 | LLM 기반 자동 분석 |
| 핵심 UX | 지표 테이블 | 영상 소재 중심 |

### 1.3 운영 모델

```
운영자(superadmin)
  │
  ├── 고객 A → master 계정 생성
  │   ├── 광고계정 토큰 등록 + 수집 시작
  │   ├── 하위 계정(admin/manager/viewer) 생성 허용
  │   └── 할당된 광고계정 데이터만 조회 가능
  │
  ├── 고객 B → master 계정 생성
  │   └── ...
  │
  └── 고객 C → ...
```

---

## 2. Phase 1: 인증 시스템 교체

### 2.1 Google OAuth → ID/PW 전환

**제거 대상:**
- `apps/web/src/entry.server.ts` — Google OAuth 라우트 (`/api/auth/login`, `/api/auth/callback/google`)
- Google Client ID/Secret 환경변수
- `hd` 파라미터, `isAllowedDomain` (이미 제거됨)

**신규 구현:**

```
POST /api/auth/login
  Input: { email, password }
  Process:
    1. Rate limit 체크 — KV `login-fail:{email}` 조회
       - count >= 5 && lockedUntil > now → 429
    2. D1에서 email로 사용자 조회
    3. is_active 체크 → false면 403
    4. verifyPassword(password, user.passwordHash)
       - 실패 → KV 카운터 증가 (5회 시 15분 잠금) → 401
    5. 성공 → KV 카운터 삭제
    6. KV 세션 생성 (기존 로직 재사용 + ownerId 추가)
    7. HttpOnly 쿠키 설정
    8. JSON { success: true, redirectTo: '/dashboard' }

POST /api/auth/logout — 기존 유지
GET  /api/auth/me     — 기존 유지 (ownerId 추가)
```

**보안:**
- 로그인 시도 제한: KV `login-fail:{email}`, 5회 실패 → 15분 잠금 (TTL 자동 만료)
- 비밀번호 최소 요건: 8자 이상 (Zod validation)
- 비밀번호 리셋 시 해당 유저 KV 세션 무효화
- 비밀번호 분실: superadmin/master 수동 리셋 (이메일 기반 리셋은 추후 추가)

**비밀번호 해싱:**
- Workers 호환 라이브러리: `bcryptjs` (pure JS, no native deps)
- 라운드: 10 (Workers CPU 제한 고려)

**수정 파일:**

| 파일 | 변경 내용 |
|------|----------|
| `packages/core/auth/src/policies.ts` | `hashPassword()`, `verifyPassword()` 추가 |
| `packages/core/auth/src/schemas.ts` | `UserRole`에 `'master'` 추가 |
| `packages/core/auth/src/permissions.ts` | `hasMinRole` 역할 계층 확장 |
| `apps/web/src/entry.server.ts` | OAuth 라우트 → login API로 교체 |
| `apps/web/src/routes/login.tsx` | Google 버튼 → email/password 폼 |
| `apps/web/src/auth/AuthContext.tsx` | login 함수 추가 |
| `apps/web/src/auth/helpers.ts` | OAuth 유틸 제거, 불필요 함수 정리 |

### 2.2 역할 계층 확장

**현재:** `admin > manager > viewer` (3단계)

**변경:** `superadmin > master > admin > manager > viewer` (5단계)

```typescript
// packages/core/auth/src/permissions.ts
const ROLE_LEVEL: Record<UserRole, number> = {
  superadmin: 5,  // 운영자 (DB role로 관리)
  master: 4,      // SaaS 고객 대표
  admin: 3,       // 마스터의 관리자
  manager: 2,     // 매니저
  viewer: 1,      // 뷰어
}
```

**superadmin 처리:**
- DB role 컬럼에 `'superadmin'` 값으로 저장 (이메일 화이트리스트 제거)
- `isSuperAdmin()` → `user.role === 'superadmin'`으로 판별
- 초기 superadmin 계정은 시드 스크립트 또는 마이그레이션에서 INSERT
- 모든 마스터/계정에 접근 가능
- 마스터 계정 생성/삭제 권한

### 2.3 로그인 UI

**변경 후 login.tsx:**
```
┌────────────────────────┐
│        Adrise          │
│                        │
│  이메일                 │
│  ┌──────────────────┐  │
│  │                  │  │
│  └──────────────────┘  │
│                        │
│  비밀번호               │
│  ┌──────────────────┐  │
│  │                  │  │
│  └──────────────────┘  │
│                        │
│  ┌──────────────────┐  │
│  │    로그인          │  │
│  └──────────────────┘  │
│                        │
│  비밀번호를 잊으셨나요?   │
└────────────────────────┘
```

---

## 3. Phase 2: DB 스키마 재설계 + 멀티테넌트

### 3.1 테이블 리네이밍

| 현재 | 변경 후 | Drizzle export명 |
|------|---------|-----------------|
| `ema_users` | `adrise_users` | `adriseUsers` |
| `ema_user_ad_accounts` | `adrise_user_ad_accounts` | `adriseUserAdAccounts` |

**영향 범위:**
- `packages/infra/d1/src/schema/ema-users.ts` → `adrise-users.ts`
- `packages/infra/d1/src/schema/ema-user-ad-accounts.ts` → `adrise-user-ad-accounts.ts`
- `packages/infra/d1/src/schema/index.ts` — export 변경
- 모든 import 사용처 (~15개 파일)

### 3.2 스키마 변경 (D1 마이그레이션)

**adrise_users 테이블 수정:**

```sql
-- Migration: 0013_rename_ema_to_adrise.sql

-- 1. 새 테이블 생성 (D1은 ALTER TABLE RENAME 미지원)
CREATE TABLE adrise_users (
  user_id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT,                      -- 신규: bcrypt 해시
  role TEXT NOT NULL DEFAULT 'viewer',     -- 확장: master 추가
  owner_id TEXT,                           -- 신규: 마스터 계정 FK
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES adrise_users(user_id)
);

-- 2. 기존 데이터 마이그레이션
INSERT INTO adrise_users (user_id, email, name, role, is_active, created_at, updated_at)
SELECT user_id, email, name, role, is_active, created_at, updated_at
FROM ema_users;

-- 3. 기존 테이블 삭제
DROP TABLE ema_users;

-- 4. adrise_user_ad_accounts 동일 패턴
CREATE TABLE adrise_user_ad_accounts (
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  permissions TEXT DEFAULT '["dashboard"]',
  granted_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, account_id),
  FOREIGN KEY (user_id) REFERENCES adrise_users(user_id),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);

INSERT INTO adrise_user_ad_accounts SELECT * FROM ema_user_ad_accounts;
DROP TABLE ema_user_ad_accounts;

-- 5. 인덱스
CREATE INDEX idx_au_owner ON adrise_users(owner_id);
CREATE INDEX idx_au_role ON adrise_users(role);
```

### 3.3 멀티테넌트 접근 제어

**새 미들웨어:** `packages/trpc/context/src/index.ts`

```typescript
// accountId를 입력으로 받는 모든 프로시저에 적용
const accountAccessMiddleware = t.middleware(async ({ ctx, rawInput, next }) => {
  const input = rawInput as { accountId?: string }
  if (!input?.accountId) return next()
  
  // superadmin은 모든 계정 접근 가능
  if (isSuperAdmin(ctx.user.email)) return next()
  
  // 사용자의 마스터 ID 결정
  const masterId = ctx.user.role === 'master' 
    ? ctx.user.userId 
    : ctx.user.ownerId  // 하위 계정의 경우 owner_id
  
  if (!masterId) throw new TRPCError({ code: 'FORBIDDEN' })
  
  // 마스터에 할당된 광고계정 확인
  const access = await ctx.d1
    .select()
    .from(adriseUserAdAccounts)
    .where(and(
      eq(adriseUserAdAccounts.userId, masterId),
      eq(adriseUserAdAccounts.accountId, input.accountId)
    ))
    .limit(1)
  
  if (access.length === 0) throw new TRPCError({ code: 'FORBIDDEN' })
  return next()
})
```

### 3.4 계정 관리 API (tRPC users router 확장)

**superadmin 전용:**

| 프로시저 | 입력 | 설명 |
|---------|------|------|
| `createMaster` | `{ email, password, name }` | 마스터 계정 생성 |
| `listMasters` | — | 모든 마스터 목록 |
| `assignAccountToMaster` | `{ masterId, accountId }` | 마스터에 광고계정 할당 |
| `removeAccountFromMaster` | `{ masterId, accountId }` | 광고계정 할당 해제 |
| `resetPassword` | `{ userId, newPassword }` | 비밀번호 리셋 |

**master 전용:**

| 프로시저 | 입력 | 설명 |
|---------|------|------|
| `createSubUser` | `{ email, password, name, role }` | 하위 계정 생성 |
| `listMyUsers` | — | 내 하위 계정 목록 |
| `updateSubUser` | `{ userId, role?, isActive? }` | 하위 계정 수정 |
| `assignAccountToUser` | `{ userId, accountId }` | 하위에 광고계정 할당 |
| `removeAccountFromUser` | `{ userId, accountId }` | 할당 해제 |
| `resetSubUserPassword` | `{ userId, newPassword }` | 하위 비밀번호 리셋 |

---

## 4. Phase 3: 디자인 리뉴얼

### 4.1 디자인 시스템

**테마 방향: Premium Dark Dashboard**

```
배경: #0B0F19 (딥 네이비)
카드: #111827 (다크 그레이) + rgba(255,255,255,0.05) border
Primary: #22D3EE (시안) — 핵심 액센트
Success: #10B981 (에메랄드) — 상승/긍정
Error: #EF4444 (레드) — 하락/부정
Warning: #F59E0B (앰버) — 주의
Text Primary: #F1F5F9 (밝은 그레이)
Text Secondary: #94A3B8 (중간 그레이)
```

**타이포그래피:**

| 요소 | 크기 | 용도 |
|------|------|------|
| KPI 숫자 | 2rem, bold | 핵심 지표 값 |
| KPI 라벨 | 0.75rem | 지표 이름 |
| 증감 표시 | 0.875rem, semibold | +12.3% ▲ |
| 본문 | 0.8125rem | 일반 텍스트 |
| 캡션 | 0.6875rem | 보조 정보 |

**컴포넌트 스타일:**

| 컴포넌트 | 스타일 |
|---------|--------|
| 카드 | border-radius: 12px, 1px border rgba(255,255,255,0.08), backdrop-blur |
| 버튼 | border-radius: 8px, 그라데이션 or 아웃라인 |
| 테이블 | 스트라이프 없음, 호버 시 행 하이라이트, 셀 패딩 12px 16px |
| 차트 | 네온 컬러, 그라데이션 fill, 부드러운 곡선 |
| 사이드바 | 60px 아이콘 모드 기본, 호버 시 200px 확장 |

### 4.2 레이아웃 변경

**현재:**
```
[사이드바 200px] [콘텐츠]
```

**변경:**
```
[아이콘바 60px] [콘텐츠 (더 넓은 공간)]
```

- 사이드바: 아이콘 + 툴팁, 호버 시 라벨 노출
- 상단바: 계정 선택기 + 날짜 범위 + 사용자 메뉴
- 모바일: 하단 탭 바

### 4.3 KPI 카드 리디자인

**현재:**
```
┌─────────────┐
│ 지출         │
│ ₩12,345,678 │ ← 작은 숫자
│ +5.2%       │
└─────────────┘
```

**변경:**
```
┌──────────────────┐
│ 💰 지출           │
│                  │
│ ₩12.3M          │ ← 큰 숫자 (2rem)
│ ▲ 5.2%  vs 전주  │ ← 컬러 증감
│ ▁▂▃▄▅▆▇ 스파크라인│
└──────────────────┘
```

### 4.4 수정 파일

| 파일 | 변경 |
|------|------|
| `apps/web/src/theme/index.ts` | 전면 재설계 |
| `apps/web/src/index.css` | 글로벌 스타일, 폰트 |
| `apps/web/src/components/layout/DashboardLayout.tsx` | 아이콘바 + 하단탭 |
| `apps/web/src/components/common/KpiCard.tsx` | 대형화, 스파크라인, 아이콘 |
| `apps/web/src/components/common/EChartWrapper.tsx` | 차트 기본 테마 변경 |
| 모든 route 파일 | 레이아웃/스타일 적용 |

---

## 5. Phase 4: 영상 소재 중심 인사이트

### 5.1 대시보드 재구성

**현재 구조:** KPI → 퍼널 → 캐러셀 → 차트 → 테이블 (수평 나열)

**변경 구조:** 영상이 먼저 눈에 들어오는 레이아웃

```
┌─ KPI 서머리 바 ──────────────────────────────────────┐
│ 지출 ₩12.3M ▲5%  | 매출 ₩45M ▲12% | ROAS 365% | ... │
├──────────────────────┬───────────────────────────────┤
│  🏆 Top 소재          │  📈 일별 추이 (지출/ROAS 토글) │
│  ┌──────┐ ┌──────┐  │  ┌─────────────────────────┐  │
│  │ 영상1 │ │ 영상2 │  │  │    📊 차트              │  │
│  │ CTR  │ │ CTR  │  │  │                         │  │
│  │ ROAS │ │ ROAS │  │  └─────────────────────────┘  │
│  └──────┘ └──────┘  │                               │
├──────────────────────┴───────────────────────────────┤
│  소재 성과 그리드 (카드형)                               │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐  │
│  │ 📹  │ │ 📹  │ │ 📹  │ │ 📹  │ │ 📹  │ │ 📹  │  │
│  │지표  │ │지표  │ │지표  │ │지표  │ │지표  │ │지표  │  │
│  └─────┘ └─────┘ └─────┘ └─────┘ └─────┘ └─────┘  │
└─────────────────────────────────────────────────────┘
```

### 5.2 소재 카드 디자인

```
┌────────────────────┐
│  ┌──────────────┐  │
│  │              │  │
│  │   영상 썸네일   │  ← 16:9, 호버 시 자동 재생
│  │   ▶ 3:45     │  ← 재생 시간
│  │              │  │
│  └──────────────┘  │
│  캠페인: 브랜드 인지  │ ← 캡션
│                    │
│  CTR 2.3%  ▲ 0.5% │ ← 핵심 지표 2개
│  ROAS 450% ▼ 20%  │
│                    │
│  ₩2.5M 지출        │ ← 부가 정보
└────────────────────┘
```

### 5.3 소재 상세 페이지 강화

**현재 데이터 (이미 수집 중):**
- 기본 지표: impressions, clicks, spend, CTR, CPC, CPM, ROAS, conversions
- 영상 지표: videoPlays, videoP25/P50/P75/P100, avgWatchTime, costPerThruplay
- 일별 추이: dailyTrend (date, impressions, reach, linkClicks, spend, conversions, revenue)

**추가 시각화:**

| 시각화 | 데이터 소스 | 설명 |
|--------|-----------|------|
| **시청 잔존율 곡선** | P25→P50→P75→P100 | 영상 시청 이탈 포인트 파악 |
| **퍼널 차트** | impressions→clicks→conversions | 전환 경로 시각화 |
| **생명주기 추이** | dailyTrend | 소재 피로도/성장 트렌드 |
| **비용 효율 게이지** | CPC, CPM, CPA vs 평균 | 벤치마크 대비 효율 |
| **A/B 비교** | 두 소재의 지표 나란히 | 소재 간 성과 비교 |

**시청 잔존율 곡선 설계:**

```
100% ─┐
      │╲
 75% ─│  ╲─────
      │        ╲
 50% ─│          ╲────
      │                ╲
 25% ─│                  ╲───
      │
  0% ─┼──────┼──────┼──────┼──
      시작    25%    50%   75%   끝
      
핵심 인사이트:
- 초반 이탈 높음 → 훅(도입부) 개선 필요
- 50-75% 구간 급락 → 중반 콘텐츠 보강
- 75% 이후 유지 → 강한 CTA 위치
```

### 5.4 수정 파일

| 파일 | 변경 |
|------|------|
| `apps/web/src/routes/dashboard.tsx` | 영상 중심 레이아웃으로 재구성 |
| `apps/web/src/components/creative/CreativeDetailPanel.tsx` | 잔존율, A/B, 생명주기 추가 |
| `apps/web/src/components/creative/CreativeTable.tsx` | 카드 그리드 뷰 추가 |
| `apps/web/src/components/creative/CreativeCarousel.tsx` | 디자인 리뉴얼 |
| 신규: `apps/web/src/components/creative/RetentionChart.tsx` | 시청 잔존율 곡선 |
| 신규: `apps/web/src/components/creative/CreativeCompare.tsx` | A/B 비교 |

---

## 6. Phase 5: LLM 성과 분석

### 6.1 아키텍처

```
사용자 요청 (기간/대상 지정) 또는 자동 스케줄
  ↓
tRPC analysis.analyze 프로시저
  ↓
D1에서 지표 데이터 수집 (해당 기간/계정)
  ↓
마케팅 분석 프롬프트 구성 (@adrise/core-ai-analysis)
  ↓
Claude API 호출 (Anthropic SDK, Workers fetch)
  ↓
구조화된 JSON 응답 파싱
  ↓
KV 캐싱 (1시간 TTL) + 프론트엔드 렌더링
```

### 6.2 새 패키지

**`packages/core/ai-analysis/`**

```
packages/core/ai-analysis/
├── src/
│   ├── prompts/
│   │   ├── daily-report.ts      — 일일 리포트 프롬프트
│   │   ├── weekly-report.ts     — 주간 리포트 프롬프트
│   │   ├── creative-analysis.ts — 소재 분석 프롬프트
│   │   └── custom-analysis.ts   — 커스텀 분석 프롬프트
│   ├── formatters/
│   │   └── metrics-formatter.ts — D1 데이터 → 프롬프트용 텍스트 변환
│   ├── schemas/
│   │   └── analysis-output.ts   — 분석 결과 Zod 스키마
│   └── index.ts
├── package.json
├── tsconfig.json
└── README.md
```

**`packages/trpc/analysis/`**

```
packages/trpc/analysis/
├── src/
│   ├── router.ts   — analyze, getDailyReport, getWeeklyReport, getCreativeAnalysis
│   └── index.ts
├── package.json
└── tsconfig.json
```

### 6.3 분석 유형 상세

#### 6.3.1 일일 성과 리포트

**입력 데이터:**
- 전일 daily_insights (account/campaign/ad 레벨)
- 전전일 대비 증감
- 주간 평균 대비 변동

**출력 구조:**

```typescript
interface DailyReport {
  summary: string              // 한 줄 요약
  overallVerdict: 'good' | 'warning' | 'critical'
  
  kpiAnalysis: {
    metric: string             // e.g., "ROAS"
    value: number
    change: number             // 전일 대비 %
    weeklyAvg: number
    interpretation: string     // "ROAS가 전일 대비 15% 하락했습니다. 주간 평균(380%) 대비로도 낮은 수준입니다."
  }[]
  
  funnelAnalysis: {
    stage: string              // "노출→클릭", "클릭→전환"
    conversionRate: number
    change: number
    insight: string            // "CTR이 하락한 원인은 CPM 상승으로 인한 노출 품질 저하로 추정됩니다."
  }[]
  
  topPerformers: {
    campaignName: string
    highlight: string          // "ROAS 520%, 전환단가 ₩8,500으로 최고 효율"
  }[]
  
  actionItems: {
    priority: 'high' | 'medium' | 'low'
    action: string             // "캠페인 X의 일예산을 20% 증액하세요"
    reason: string             // "ROAS 520%로 효율이 높고 예산 소진율이 95%입니다"
    expectedImpact: string     // "일 매출 ₩500,000 추가 기대"
  }[]
}
```

#### 6.3.2 주간 성과 리포트

**추가 분석:**
- 7일 트렌드 분석 (상승/하락/횡보 판단)
- 캠페인별 성과 순위 변동
- 예산 재배분 제안 (마케팅 믹스 최적화)
- 소재 피로도 감지 (CTR 하락 추세인 소재)

#### 6.3.3 소재 분석

**입력 데이터:**
- 해당 소재의 전체 기간 daily_insights
- 영상 메트릭 (P25-P100, avgWatchTime)
- 같은 캠페인의 다른 소재 성과 (벤치마크)

**출력 구조:**

```typescript
interface CreativeAnalysis {
  summary: string
  
  performanceScore: number     // 0-100 점수
  
  videoRetention: {
    hookStrength: 'strong' | 'moderate' | 'weak'  // 0-3초 이탈률 기반
    dropOffPoint: string       // "영상 50% 지점에서 급격한 이탈"
    completionInsight: string  // "시청 완료율 12%는 업종 평균(8%) 대비 우수"
  }
  
  efficiency: {
    cpmVsAvg: string           // "CPM ₩15,000은 계정 평균 대비 20% 높음"
    ctrVsAvg: string
    roasVsAvg: string
    verdict: string            // "비용은 높지만 전환율이 우수하여 총 효율은 양호"
  }
  
  lifecycle: {
    phase: 'growth' | 'peak' | 'decline' | 'fatigue'
    daysSinceCreation: number
    recommendation: string     // "소재 피로도가 높아 신규 소재 투입을 권장합니다"
  }
  
  actionItems: {
    action: string
    reason: string
  }[]
}
```

### 6.4 프롬프트 설계 원칙

**마케팅 데이터 리터러시 프레임워크:**

```
Meta Ads 퍼널 관계:
  CPM (노출 비용) → CTR (클릭률) → CVR (전환률) → CPA (전환 단가) → ROAS (광고 수익률)

각 지표 간 관계:
  - CPM ↑ + CTR 유지 → CPC ↑ → 노출 품질/경쟁 심화
  - CTR ↓ → 소재 피로도 또는 타겟 미스매치
  - CVR ↓ → 랜딩페이지 이슈 또는 오디언스 품질
  - CPA ↑ + 전환수 유지 → 스케일링 단계
  - ROAS ↓ → 전환 가치 하락 또는 비용 상승

분석 시 반드시 포함:
  1. "왜" — 지표 변동의 원인 추론
  2. "그래서" — 비즈니스 임팩트 해석
  3. "다음에" — 구체적 액션 아이템
```

### 6.5 Cloudflare Workers 연동

```typescript
// Claude API 호출 (Workers에서 직접)
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'x-api-key': env.ANTHROPIC_API_KEY,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
  },
  body: JSON.stringify({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    messages: [{ role: 'user', content: prompt }],
  }),
})
```

**환경변수:** `ANTHROPIC_API_KEY` (Worker Secret)

**캐싱:**
- KV 키: `ai-analysis:{accountId}:{type}:{dateStart}:{dateEnd}`
- TTL: 3600초 (1시간)
- 같은 기간 재요청 시 캐시 반환

### 6.6 수정 파일

| 파일 | 변경 |
|------|------|
| 신규: `packages/core/ai-analysis/` | 프롬프트 + 포매터 + 스키마 |
| 신규: `packages/trpc/analysis/` | 분석 tRPC 라우터 |
| `apps/web/src/trpc/app-router.ts` | analysis 라우터 등록 |
| 신규: `apps/web/src/routes/ai-insights.tsx` | AI 인사이트 페이지 |
| `apps/web/src/components/creative/CreativeDetailPanel.tsx` | AI 분석 섹션 추가 |
| `apps/web/wrangler.jsonc` | ANTHROPIC_API_KEY secret |

---

## 7. Phase 6: Cloudflare 인프라 + D1 용량 전략

### 7.1 D1 용량 분석

**테이블별 연간 행 수 (광고계정 1개, 캠페인 5개, 광고 100개 기준):**

| 테이블 | 30일 | 365일 | 비고 |
|--------|------|-------|------|
| daily_insights | 3,780 | 45,990 | 4 레벨 × 일별 |
| daily_insights_breakdowns | 864,000 | 10,512,000 | 4 breakdown × 다차원 |
| campaigns/adsets/ads | ~125 | ~125 | 레퍼런스 (정적) |
| ad_creatives/ad_videos | ~420 | ~420 | 레퍼런스 (정적) |
| today_spend | ~5 | ~5 | 실시간 (일일 리셋) |

**멀티 계정 스케일링:**

| 계정 수 | daily_insights (연) | breakdowns (연) | 예상 DB 크기 |
|---------|-------------------|--------------------|------------|
| 5 | 230K | 52.5M | ~2-3 GB |
| 10 | 460K | 105M | ~5-6 GB |
| 20 | 920K | 210M | **~10 GB (한계)** |
| 50 | 2.3M | 525M | **초과** |

### 7.2 용량 관리 전략

**D1 10GB 한계 대응:**

#### 전략 1: Breakdowns 보존 기간 제한 (90일)

```typescript
// 크론 job: 매일 00:10 KST
async function cleanupOldBreakdowns(d1: D1Client) {
  const cutoff = daysAgoForTz('Asia/Seoul', 90)
  await d1.delete(dailyInsightsBreakdowns)
    .where(lt(dailyInsightsBreakdowns.dateStart, cutoff))
}
```

- breakdowns: 90일만 유지 → 계정당 ~216K 행 (연 1050만 → 23만)
- daily_insights: 전체 보존 (관리 가능한 크기)

#### 전략 2: Breakdowns 주간 롤업

```sql
-- weekly_breakdowns_rollup 테이블 (신규)
CREATE TABLE weekly_breakdowns_rollup (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  week_start TEXT NOT NULL,  -- YYYY-MM-DD (월요일)
  breakdown_type TEXT NOT NULL,
  dimension_key TEXT NOT NULL,  -- "25-34_male", "facebook", etc.
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  spend REAL DEFAULT 0,
  conversions INTEGER DEFAULT 0,
  UNIQUE(account_id, week_start, breakdown_type, dimension_key)
);
```

#### 전략 3: R2 아카이브 (장기 보관)

```
R2 버킷 구조:
archive/
  {accountId}/
    breakdowns/
      {year}/{month}/
        {date}.json.gz  — 일별 breakdowns 원본
    insights/
      {year}/{month}/
        {date}.json.gz  — 일별 insights 원본
```

- 90일 초과 데이터 → R2에 gzip JSON으로 아카이브
- 필요 시 R2에서 조회 가능 (실시간은 아님)

### 7.3 새 Cloudflare 리소스

| 리소스 | 이름 | 용도 |
|--------|------|------|
| D1 Database | `adrise-marketing-db` | 메인 DB |
| KV Namespace | `adrise-kv` | 세션, 캐시, AI 응답 캐시 |
| R2 Bucket | `adrise-marketing` | 미디어 에셋 + 데이터 아카이브 |
| Worker Secret | `ENCRYPTION_SECRET` | 토큰 암호화 |
| Worker Secret | `IT_SLACK_WEBHOOK_URL` | Slack 알림 |
| Worker Secret | `ANTHROPIC_API_KEY` | Claude API |

### 7.4 D1 쿼리 성능 가이드

| 제약 | 값 | 대응 |
|------|---|------|
| 바운드 파라미터 | 100개 | batchQuery(BATCH_SIZE=90) 유지 |
| 쿼리 타임아웃 | 30초 | breakdowns 집계 시 LIMIT + 페이지네이션 |
| 동시성 | 단일 스레드 | Read Replica 활용 (지원 시) |
| 스토리지 | 10GB (Paid) | 보존 정책 + 롤업 + R2 아카이브 |

---

## 8. 실행 순서 및 마일스톤

```
Phase 0: 인프라 (Day 1)
├── Cloudflare D1/KV/R2 생성
├── wrangler.jsonc 업데이트 (database_id, kv id)
├── Worker Secrets 설정
└── 로컬 개발 환경 구성

Phase 1: 인증 시스템 교체 (Day 2-4)
├── DB 마이그레이션 (ema→adrise, 스키마 확장)
├── bcrypt 로그인 구현
├── 역할 계층 확장 (superadmin/master)
├── 로그인 UI 교체
└── 검증: 로그인/로그아웃, 역할별 접근

Phase 2: 멀티테넌트 접근 제어 (Day 5-7)
├── accountAccess 미들웨어 구현
├── 계정 관리 API (createMaster, createSubUser 등)
├── 계정 관리 UI (superadmin/master 대시보드)
└── 검증: 마스터 A ↔ 마스터 B 데이터 격리

Phase 3: 디자인 리뉴얼 (Day 8-12)
├── 테마 시스템 재설계
├── 레이아웃 변경 (아이콘 사이드바)
├── KPI 카드 리디자인
├── 모든 페이지 스타일 적용
└── 검증: 다크/라이트, 반응형

Phase 4: 영상 소재 중심 인사이트 (Day 13-16)
├── 대시보드 재구성 (영상 중심)
├── 소재 카드 그리드 뷰
├── 시청 잔존율 곡선
├── A/B 비교 기능
└── 검증: 영상 재생, 차트, 비교

Phase 5: LLM 성과 분석 (Day 17-20)
├── ai-analysis 패키지 생성
├── analysis tRPC 라우터
├── 프롬프트 설계 및 테스트
├── AI 인사이트 페이지
├── 소재 상세 AI 분석 섹션
└── 검증: Claude API 호출, 캐싱, UI 렌더링

Phase 6: 마무리 (Day 21-23)
├── D1 용량 관리 크론 (breakdowns 정리)
├── 전체 타입체크 + 테스트
├── 배포 파이프라인 재구성
└── 운영 가이드 문서
```

---

## 부록: 네비게이션 구조

| 메뉴 | 라우트 | 접근 권한 | 비고 |
|------|--------|----------|------|
| 대시보드 | `/dashboard` | 전체 | 영상 중심 재구성 |
| 성과 분석 | `/analytics` | 전체 | 기존 + LLM 탭 |
| 예산 관리 | `/budget` | manager+ | 기존 유지 |
| 경쟁사 | `/competitors` | manager+ | 기존 유지 |
| AI 인사이트 | `/ai-insights` | 전체 | **신규** |
| 계정 관리 | `/accounts` | master+ | **신규** (하위 계정 관리) |
| 시스템 설정 | `/admin/*` | superadmin | 마스터/토큰/Slack 관리 |
