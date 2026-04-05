# Phase 5a: 크레딧 시스템 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** LLM 분석의 크레딧 기반 과금 인프라를 구축한다 — D1 스키마 3개 + 크레딧 계산 패키지 + tRPC credits 라우터.

**Architecture:** D1에 ai_credits/ai_credit_transactions/ai_conversations 테이블 추가 → packages/core/ai-credits에서 모델별 단가 계산 → packages/trpc/credits에서 충전/잔액/이력 API 제공 → app-router에 등록.

**Tech Stack:** Drizzle ORM (D1), tRPC, Zod

**Spec:** `docs/superpowers/specs/2026-04-05-phase5-llm-analysis-design.md`

---

### Task 1: D1 스키마 — 3개 테이블

**Files:**
- Create: `packages/infra/d1/src/schema/ai-credits.ts`
- Create: `packages/infra/d1/src/schema/ai-credit-transactions.ts`
- Create: `packages/infra/d1/src/schema/ai-conversations.ts`
- Modify: `packages/infra/d1/src/schema/index.ts`

- [ ] **Step 1: ai-credits.ts**

```typescript
// packages/infra/d1/src/schema/ai-credits.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adriseUsers } from './adrise-users'

/** @see docs/api.md — 마스터별 AI 크레딧 잔액 */
export const aiCredits = sqliteTable('ai_credits', {
  masterId: text('master_id').primaryKey().references(() => adriseUsers.userId),
  balance: integer('balance').notNull().default(0),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
})

export type AiCredit = typeof aiCredits.$inferSelect
export type NewAiCredit = typeof aiCredits.$inferInsert
```

- [ ] **Step 2: ai-credit-transactions.ts**

```typescript
// packages/infra/d1/src/schema/ai-credit-transactions.ts
import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adriseUsers } from './adrise-users'

/** @see docs/api.md — 크레딧 충전/차감 이력 */
export const aiCreditTransactions = sqliteTable('ai_credit_transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  masterId: text('master_id').notNull().references(() => adriseUsers.userId),
  type: text('type', { enum: ['charge', 'usage', 'refund'] }).notNull(),
  amount: integer('amount').notNull(),
  description: text('description'),
  tokensUsed: integer('tokens_used'),
  model: text('model'),
  conversationId: integer('conversation_id'),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
}, (table) => ({
  masterIdx: index('idx_act_master').on(table.masterId),
}))

export type AiCreditTransaction = typeof aiCreditTransactions.$inferSelect
export type NewAiCreditTransaction = typeof aiCreditTransactions.$inferInsert
```

- [ ] **Step 3: ai-conversations.ts**

```typescript
// packages/infra/d1/src/schema/ai-conversations.ts
import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
import { adriseUsers } from './adrise-users'

/** @see docs/api.md — LLM 대화 영구 기록 */
export const aiConversations = sqliteTable('ai_conversations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  masterId: text('master_id').notNull().references(() => adriseUsers.userId),
  userId: text('user_id').notNull().references(() => adriseUsers.userId),
  accountId: text('account_id').notNull(),
  type: text('type', { enum: ['daily_report', 'weekly_report', 'creative_analysis', 'custom'] }).notNull(),
  requestSummary: text('request_summary'),
  prompt: text('prompt').notNull(),
  response: text('response').notNull(),
  model: text('model').notNull(),
  inputTokens: integer('input_tokens').notNull(),
  outputTokens: integer('output_tokens').notNull(),
  costCredits: integer('cost_credits').notNull(),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
}, (table) => ({
  masterIdx: index('idx_ac_master').on(table.masterId),
  accountIdx: index('idx_ac_account').on(table.accountId),
}))

export type AiConversation = typeof aiConversations.$inferSelect
export type NewAiConversation = typeof aiConversations.$inferInsert
```

- [ ] **Step 4: schema/index.ts에 export 추가**

`packages/infra/d1/src/schema/index.ts` 하단에 추가:

```typescript
// AI 크레딧 + 대화
export * from './ai-credits'
export * from './ai-credit-transactions'
export * from './ai-conversations'
```

- [ ] **Step 5: D1 마이그레이션**

`packages/infra/d1/migrations/0014_ai_credits.sql` 생성:

```sql
-- Migration: AI 크레딧 시스템
-- Phase 5a: 크레딧 잔액 + 충전/차감 이력 + 대화 기록

CREATE TABLE ai_credits (
  master_id TEXT PRIMARY KEY,
  balance INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id)
);

CREATE TABLE ai_credit_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  master_id TEXT NOT NULL,
  type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  description TEXT,
  tokens_used INTEGER,
  model TEXT,
  conversation_id INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (master_id) REFERENCES adrise_users(user_id)
);
CREATE INDEX idx_act_master ON ai_credit_transactions(master_id);

CREATE TABLE ai_conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  master_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  type TEXT NOT NULL,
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

### Task 2: packages/core/ai-credits 패키지

**Files:**
- Create: `packages/core/ai-credits/package.json`
- Create: `packages/core/ai-credits/tsconfig.json`
- Create: `packages/core/ai-credits/src/index.ts`
- Create: `packages/core/ai-credits/src/pricing.ts`

- [ ] **Step 1: package.json**

```json
{
  "name": "@adrise/core-ai-credits",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0"
  }
}
```

- [ ] **Step 2: tsconfig.json**

```json
{
  "extends": "../../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 3: pricing.ts**

```typescript
// packages/core/ai-credits/src/pricing.ts
import { z } from 'zod'

/** Supported Claude models */
export const aiModelSchema = z.enum([
  'claude-sonnet-4-20250514',
  'claude-opus-4-20250514',
  'claude-haiku-4-5-20251001',
])
export type AiModel = z.infer<typeof aiModelSchema>

/** Model display names */
export const AI_MODEL_LABELS: Record<AiModel, string> = {
  'claude-sonnet-4-20250514': 'Sonnet (기본)',
  'claude-opus-4-20250514': 'Opus (심층)',
  'claude-haiku-4-5-20251001': 'Haiku (빠른)',
}

/** Default model */
export const DEFAULT_AI_MODEL: AiModel = 'claude-sonnet-4-20250514'

/**
 * Credit pricing per 1K tokens (KRW).
 * Includes ~50% margin over Anthropic list price.
 */
const MODEL_PRICING: Record<AiModel, { input: number; output: number }> = {
  'claude-sonnet-4-20250514':  { input: 5, output: 25 },
  'claude-opus-4-20250514':    { input: 20, output: 100 },
  'claude-haiku-4-5-20251001': { input: 1.5, output: 10 },
}

/**
 * Calculate credits to deduct for a given API call.
 * Returns integer (rounded up — never undercharge).
 */
export function calculateCredits(
  model: AiModel,
  inputTokens: number,
  outputTokens: number,
): number {
  const pricing = MODEL_PRICING[model]
  const cost = (inputTokens / 1000) * pricing.input + (outputTokens / 1000) * pricing.output
  return Math.ceil(cost)
}

/** Minimum balance required to make a request */
export const MIN_BALANCE_FOR_REQUEST = 100
```

- [ ] **Step 4: index.ts**

```typescript
// packages/core/ai-credits/src/index.ts
export {
  aiModelSchema,
  AI_MODEL_LABELS,
  DEFAULT_AI_MODEL,
  calculateCredits,
  MIN_BALANCE_FOR_REQUEST,
} from './pricing'
export type { AiModel } from './pricing'
```

- [ ] **Step 5: pnpm install**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

---

### Task 3: packages/trpc/credits 라우터

**Files:**
- Create: `packages/trpc/credits/package.json`
- Create: `packages/trpc/credits/tsconfig.json`
- Create: `packages/trpc/credits/src/index.ts`
- Create: `packages/trpc/credits/src/router.ts`

- [ ] **Step 1: package.json**

```json
{
  "name": "@adrise/trpc-credits",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@adrise/core-ai-credits": "workspace:*",
    "@adrise/infra-d1": "workspace:*",
    "@adrise/trpc-context": "workspace:*",
    "@trpc/server": "^11.0.0",
    "drizzle-orm": "^0.39.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@cloudflare/workers-types": "^4.0.0",
    "typescript": "^5.7.0"
  }
}
```

- [ ] **Step 2: tsconfig.json**

```json
{
  "extends": "../../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "types": ["@cloudflare/workers-types"]
  },
  "include": ["src"]
}
```

- [ ] **Step 3: router.ts**

```typescript
// packages/trpc/credits/src/router.ts
import { router, protectedProcedure, superadminProcedure } from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, sql, desc } from 'drizzle-orm'
import { aiCredits, aiCreditTransactions, adriseUsers } from '@adrise/infra-d1'
import { MIN_BALANCE_FOR_REQUEST } from '@adrise/core-ai-credits'

export const creditsRouter = router({
  /** Get credit balance for current user's master */
  getBalance: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!
    const masterId = user.role === 'master' ? user.userId : user.ownerId

    if (!masterId) return { balance: 0, canUseAi: false }

    const row = (await ctx.d1
      .select()
      .from(aiCredits)
      .where(eq(aiCredits.masterId, masterId))
      .limit(1)
    )[0]

    const balance = row?.balance ?? 0
    return {
      balance,
      canUseAi: balance >= MIN_BALANCE_FOR_REQUEST,
    }
  }),

  /** Charge credits to a master (superadmin only) */
  charge: superadminProcedure
    .input(z.object({
      masterId: z.string(),
      amount: z.number().int().positive('충전 금액은 양수여야 합니다'),
      description: z.string().optional().default('크레딧 충전'),
    }))
    .mutation(async ({ ctx, input }) => {
      // Verify master exists
      const master = (await ctx.d1
        .select()
        .from(adriseUsers)
        .where(eq(adriseUsers.userId, input.masterId))
        .limit(1)
      )[0]

      if (!master || master.role !== 'master') {
        throw new TRPCError({ code: 'NOT_FOUND', message: '마스터 계정을 찾을 수 없습니다' })
      }

      // Upsert credit balance
      const existing = (await ctx.d1
        .select()
        .from(aiCredits)
        .where(eq(aiCredits.masterId, input.masterId))
        .limit(1)
      )[0]

      if (existing) {
        await ctx.d1
          .update(aiCredits)
          .set({
            balance: existing.balance + input.amount,
            updatedAt: new Date().toISOString(),
          })
          .where(eq(aiCredits.masterId, input.masterId))
      } else {
        await ctx.d1.insert(aiCredits).values({
          masterId: input.masterId,
          balance: input.amount,
        })
      }

      // Record transaction
      await ctx.d1.insert(aiCreditTransactions).values({
        masterId: input.masterId,
        type: 'charge',
        amount: input.amount,
        description: input.description,
      })

      return { success: true, newBalance: (existing?.balance ?? 0) + input.amount }
    }),

  /** Get credit transactions for current user's master */
  getTransactions: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).optional().default(20),
      offset: z.number().min(0).optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = user.role === 'master' ? user.userId : user.ownerId

      if (!masterId) return []

      return ctx.d1
        .select()
        .from(aiCreditTransactions)
        .where(eq(aiCreditTransactions.masterId, masterId))
        .orderBy(desc(aiCreditTransactions.createdAt))
        .limit(input.limit)
        .offset(input.offset)
    }),

  /** Usage summary across all masters (superadmin only) */
  getUsageSummary: superadminProcedure.query(async ({ ctx }) => {
    // All masters with credits
    const credits = await ctx.d1.select().from(aiCredits)
    const masters = await ctx.d1
      .select()
      .from(adriseUsers)
      .where(eq(adriseUsers.role, 'master'))

    const masterNameMap = new Map<string, string>()
    for (const m of masters) {
      masterNameMap.set(m.userId, m.name)
    }

    // Aggregate usage per master
    const usageTotals = await ctx.d1
      .select({
        masterId: aiCreditTransactions.masterId,
        totalUsage: sql<number>`SUM(CASE WHEN type = 'usage' THEN ABS(amount) ELSE 0 END)`,
        totalCharged: sql<number>`SUM(CASE WHEN type = 'charge' THEN amount ELSE 0 END)`,
        requestCount: sql<number>`SUM(CASE WHEN type = 'usage' THEN 1 ELSE 0 END)`,
      })
      .from(aiCreditTransactions)
      .groupBy(aiCreditTransactions.masterId)

    const usageMap = new Map(usageTotals.map((u) => [u.masterId, u]))

    return credits.map((c) => {
      const usage = usageMap.get(c.masterId)
      return {
        masterId: c.masterId,
        masterName: masterNameMap.get(c.masterId) ?? c.masterId,
        balance: c.balance,
        totalCharged: usage?.totalCharged ?? 0,
        totalUsage: usage?.totalUsage ?? 0,
        requestCount: usage?.requestCount ?? 0,
        margin: (usage?.totalCharged ?? 0) - (usage?.totalUsage ?? 0),
      }
    })
  }),
})
```

- [ ] **Step 4: index.ts**

```typescript
// packages/trpc/credits/src/index.ts
export { creditsRouter } from './router'
```

- [ ] **Step 5: pnpm install**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

---

### Task 4: app-router에 credits 등록

**Files:**
- Modify: `apps/web/src/trpc/app-router.ts`
- Modify: `apps/web/package.json`

- [ ] **Step 1: app-router.ts에 import + 등록**

import 추가:
```typescript
import { creditsRouter } from '@adrise/trpc-credits'
```

router 객체에 추가:
```typescript
  credits: creditsRouter,
```

- [ ] **Step 2: apps/web/package.json에 의존성 추가**

dependencies에 추가:
```json
"@adrise/trpc-credits": "workspace:*"
```

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

---

### Task 5: 마이그레이션 적용 + 타입체크 + 커밋

- [ ] **Step 1: 로컬 마이그레이션 적용**

```bash
cd /Users/jyp/Desktop/ad-rise/apps/web && npx wrangler d1 migrations apply adrise-marketing-db --local
```

- [ ] **Step 2: 타입체크**

```bash
pnpm --filter @adrise/core-ai-credits exec tsc --noEmit
pnpm --filter @adrise/trpc-credits exec tsc --noEmit
pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 모든 에러 0.

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat(credits): AI 크레딧 시스템 인프라

Phase 5a: 크레딧 시스템

DB:
- ai_credits: 마스터별 크레딧 잔액
- ai_credit_transactions: 충전/차감/환불 이력
- ai_conversations: LLM 대화 영구 기록

패키지:
- @adrise/core-ai-credits: 모델별 단가, 크레딧 계산, 최소 잔액
- @adrise/trpc-credits: getBalance, charge, getTransactions, getUsageSummary

모델 단가 (₩/1K tokens, 마진 ~50%):
- Haiku: input ₩1.5, output ₩10
- Sonnet: input ₩5, output ₩25
- Opus: input ₩20, output ₩100"
```
