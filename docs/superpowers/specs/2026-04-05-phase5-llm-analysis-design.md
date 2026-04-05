# Phase 5: LLM 성과 분석 설계

> **작성일**: 2026-04-05
> **범위**: 크레딧 시스템 + LLM 분석 엔진 + 분석 UI
> **구현 순서**: 5a (크레딧 + DB) → 5b (분석 엔진) → 5c (UI)

---

## 1. 비즈니스 모델

- 운영자(superadmin)가 Anthropic API 키 1개 등록 (Worker Secret)
- 고객(master)에게 돈을 받고 크레딧 충전
- 크레딧 단가에 마진 포함 (원가 대비 ~50%)
- 크레딧 0 이하 → LLM 기능 즉시 비활성화 (후불 없음)
- API 호출 후 실제 토큰 수로 차감 (추정 아닌 실측)

---

## 2. DB 스키마 (신규 3개 테이블)

### ai_credits

```sql
CREATE TABLE ai_credits (
  master_id TEXT PRIMARY KEY,
  balance INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id)
);
```

### ai_credit_transactions

```sql
CREATE TABLE ai_credit_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  master_id TEXT NOT NULL,
  type TEXT NOT NULL,       -- 'charge' | 'usage' | 'refund'
  amount INTEGER NOT NULL,  -- 양수: 충전, 음수: 사용
  description TEXT,
  tokens_used INTEGER,
  model TEXT,
  conversation_id INTEGER,  -- usage 시 ai_conversations FK
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id)
);
CREATE INDEX idx_act_master ON ai_credit_transactions(master_id);
```

### ai_conversations

```sql
CREATE TABLE ai_conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  master_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  type TEXT NOT NULL,       -- 'daily_report' | 'weekly_report' | 'creative_analysis' | 'custom'
  request_summary TEXT,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INTEGER NOT NULL,
  output_tokens INTEGER NOT NULL,
  cost_credits INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id),
  FOREIGN KEY (user_id) REFERENCES adrise_users(user_id)
);
CREATE INDEX idx_ac_master ON ai_conversations(master_id);
CREATE INDEX idx_ac_account ON ai_conversations(account_id);
```

---

## 3. 크레딧 시스템 (`packages/core/ai-credits/`)

### 모델별 크레딧 단가

```typescript
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'claude-sonnet-4-20250514':  { input: 5, output: 25 },
  'claude-opus-4-20250514':    { input: 20, output: 100 },
  'claude-haiku-4-5-20251001': { input: 1.5, output: 10 },
}
```

단위: 원/1K tokens. 마진 ~50% 포함.

### 핵심 함수

- `calculateCredits(model, inputTokens, outputTokens)` → 크레딧 (정수)
- `hasEnoughCredits(balance, minRequired)` → boolean
- `MIN_BALANCE_FOR_REQUEST = 100` — ₩100 이하면 요청 차단

### tRPC credits 라우터

| 프로시저 | 권한 | 설명 |
|---------|------|------|
| `getBalance` | protectedProcedure | 자기 마스터의 잔액 조회 |
| `charge` | superadminProcedure | 마스터에 크레딧 충전 |
| `getTransactions` | protectedProcedure | 충전/사용 이력 (마스터 스코프) |
| `getUsageSummary` | superadminProcedure | 전체 사용량 대시보드 (마스터별 합계) |

---

## 4. LLM 분석 엔진 (`packages/core/ai-analysis/`)

### 패키지 구조

```
packages/core/ai-analysis/
├── src/
│   ├── prompts/
│   │   ├── daily-report.ts
│   │   ├── weekly-report.ts
│   │   └── creative-analysis.ts
│   ├── client.ts        — Claude API fetch 래퍼
│   ├── pricing.ts       — 모델 단가 + 크레딧 계산
│   ├── schemas.ts       — 분석 결과 Zod 스키마
│   └── index.ts
```

### API 호출 흐름

```
1. tRPC analysis.analyze 호출
2. 마스터 ID 결정 (user.role === 'master' ? userId : ownerId)
3. 크레딧 잔액 체크 → balance < MIN_BALANCE → 403
4. KV 캐시 체크 → 히트 → 캐시 반환 (크레딧 0, D1 조회만)
5. D1에서 지표 데이터 수집 (해당 기간/계정)
6. 프롬프트 구성
7. Claude API 호출 (Workers fetch)
8. 응답 파싱 + usage.input_tokens, output_tokens 추출
9. 크레딧 계산 + 차감 (D1 ai_credits UPDATE + ai_credit_transactions INSERT)
10. D1 ai_conversations에 영구 저장
11. KV에 1시간 캐시 저장
12. 응답 반환
```

### Claude API 호출 (Workers fetch)

```typescript
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'x-api-key': env.ANTHROPIC_API_KEY,
    'anthropic-version': '2023-06-01',
    'content-type': 'application/json',
  },
  body: JSON.stringify({
    model,
    max_tokens: 4096,
    messages: [{ role: 'user', content: prompt }],
  }),
})

// 응답에서 토큰 사용량 추출
const data = await response.json()
const inputTokens = data.usage.input_tokens
const outputTokens = data.usage.output_tokens
const content = data.content[0].text
```

### 모델 선택

마스터별 분석 시 모델 선택 가능:
- **Haiku**: 빠르고 저렴 (간단 요약) — 크레딧 최소
- **Sonnet**: 기본 (일일/주간 리포트) — 기본값
- **Opus**: 심층 분석 (전략 제안) — 프리미엄 크레딧

### KV 캐싱

- 키: `ai-analysis:{accountId}:{type}:{model}:{dateStart}:{dateEnd}`
- TTL: 3600초 (1시간)
- 캐시 히트 시: 크레딧 차감 0, D1 대화 기록에서 기존 응답 반환
- 캐시 미스 시: API 호출 + 크레딧 차감 + D1 저장 + KV 저장

### tRPC analysis 라우터

| 프로시저 | 권한 | input | 설명 |
|---------|------|-------|------|
| `getDailyReport` | accountProcedure | `{ accountId, model? }` | 일일 성과 분석 |
| `getWeeklyReport` | accountProcedure | `{ accountId, model? }` | 주간 성과 분석 |
| `getCreativeAnalysis` | accountProcedure | `{ accountId, adId, model? }` | 소재 분석 |
| `getHistory` | accountProcedure | `{ accountId, limit?, offset? }` | 과거 분석 이력 |

---

## 5. 분석 결과 스키마

### DailyReport

```typescript
interface DailyReport {
  summary: string
  overallVerdict: 'good' | 'warning' | 'critical'
  kpiAnalysis: {
    metric: string
    value: number
    change: number
    interpretation: string
  }[]
  topPerformers: {
    campaignName: string
    highlight: string
  }[]
  actionItems: {
    priority: 'high' | 'medium' | 'low'
    action: string
    reason: string
  }[]
}
```

### CreativeAnalysis

```typescript
interface CreativeAnalysis {
  summary: string
  performanceScore: number  // 0-100
  videoRetention: {
    hookStrength: 'strong' | 'moderate' | 'weak'
    dropOffPoint: string
    completionInsight: string
  }
  lifecycle: {
    phase: 'growth' | 'peak' | 'decline' | 'fatigue'
    recommendation: string
  }
  actionItems: { action: string; reason: string }[]
}
```

---

## 6. UI

### /ai-insights 페이지

- 분석 유형 선택 (일일/주간/소재)
- 모델 선택 (Haiku/Sonnet/Opus)
- 크레딧 잔액 표시
- 분석 결과 렌더링 (구조화된 카드)
- 과거 분석 이력 목록

### /admin/credits 페이지 (superadmin)

- 마스터별 잔액 목록
- 크레딧 충전 다이얼로그
- 전체 사용량 대시보드 (원가 vs 수입, 마진)

### CreativeDetailPanel

- "AI 분석" 버튼 추가
- 클릭 → 소재 분석 요청 → 결과 인라인 표시

### 사이드바

- "AI 인사이트" 메뉴 추가 (전체 사용자)
- "크레딧 관리" 메뉴 추가 (superadmin)

---

## 7. 수정 파일 전체 범위

### Phase 5a: 크레딧 + DB

| 파일 | 변경 |
|------|------|
| 신규: `packages/infra/d1/src/schema/ai-credits.ts` | ai_credits 테이블 |
| 신규: `packages/infra/d1/src/schema/ai-credit-transactions.ts` | ai_credit_transactions |
| 신규: `packages/infra/d1/src/schema/ai-conversations.ts` | ai_conversations |
| `packages/infra/d1/src/schema/index.ts` | 3개 export 추가 |
| 신규: `packages/core/ai-credits/` | 크레딧 계산 + 단가 |
| 신규: `packages/trpc/credits/` | credits 라우터 |
| `apps/web/src/trpc/app-router.ts` | credits 등록 |
| D1 마이그레이션 | 0014 |

### Phase 5b: 분석 엔진

| 파일 | 변경 |
|------|------|
| 신규: `packages/core/ai-analysis/` | 프롬프트 + client + schemas |
| 신규: `packages/trpc/analysis/` | analysis 라우터 |
| `apps/web/src/trpc/app-router.ts` | analysis 등록 |
| `apps/web/wrangler.jsonc` | ANTHROPIC_API_KEY |

### Phase 5c: UI

| 파일 | 변경 |
|------|------|
| 신규: `apps/web/src/routes/ai-insights.tsx` | AI 인사이트 페이지 |
| 신규: `apps/web/src/routes/admin/credits.tsx` | 크레딧 관리 |
| `apps/web/src/components/creative/CreativeDetailPanel.tsx` | AI 분석 버튼 |
| `apps/web/src/components/layout/DashboardLayout.tsx` | 메뉴 추가 |
| `apps/web/src/routeTree.gen.ts` | 라우트 등록 |

---

## 8. 구현 순서

```
Phase 5a (크레딧 인프라)
├── D1 스키마 3개 테이블 + 마이그레이션
├── packages/core/ai-credits (단가, 계산)
├── packages/trpc/credits (충전, 잔액, 이력)
└── app-router 등록

Phase 5b (분석 엔진)
├── packages/core/ai-analysis (프롬프트, client, schemas)
├── packages/trpc/analysis (분석 요청 + 캐싱 + 크레딧 차감)
└── app-router 등록

Phase 5c (UI)
├── /ai-insights 페이지
├── /admin/credits 페이지
├── CreativeDetailPanel AI 분석 버튼
└── 사이드바 메뉴
```
