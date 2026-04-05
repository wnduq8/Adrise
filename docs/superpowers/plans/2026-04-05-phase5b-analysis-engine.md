# Phase 5b: LLM 분석 엔진 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Claude API를 호출하여 마케팅 성과를 분석하는 엔진을 구축한다 — 프롬프트 + API 클라이언트 + 크레딧 차감 + KV 캐싱 + D1 영구 저장.

**Architecture:** packages/core/ai-analysis에서 프롬프트/클라이언트/스키마 제공 → packages/trpc/analysis에서 4개 프로시저(daily/weekly/creative/history) + 크레딧 체크/차감/캐싱 통합 → TRPCContext에 anthropicApiKey 추가.

**Tech Stack:** Workers fetch (Anthropic REST API), Zod, Drizzle ORM, KV 캐싱

**Spec:** `docs/superpowers/specs/2026-04-05-phase5-llm-analysis-design.md` (Section 4-5)

---

### Task 1: packages/core/ai-analysis 패키지

**Files:**
- Create: `packages/core/ai-analysis/package.json`
- Create: `packages/core/ai-analysis/tsconfig.json`
- Create: `packages/core/ai-analysis/src/client.ts`
- Create: `packages/core/ai-analysis/src/schemas.ts`
- Create: `packages/core/ai-analysis/src/prompts/daily-report.ts`
- Create: `packages/core/ai-analysis/src/prompts/weekly-report.ts`
- Create: `packages/core/ai-analysis/src/prompts/creative-analysis.ts`
- Create: `packages/core/ai-analysis/src/index.ts`

- [ ] **Step 1: package.json**

```json
{
  "name": "@adrise/core-ai-analysis",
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

- [ ] **Step 3: client.ts — Claude API fetch 래퍼**

```typescript
// packages/core/ai-analysis/src/client.ts
import type { AiModel } from '@adrise/core-ai-credits'

export interface ClaudeResponse {
  content: string
  inputTokens: number
  outputTokens: number
  model: string
}

/**
 * Call Claude API via Workers fetch.
 * Returns parsed response with token usage.
 */
export async function callClaude(params: {
  apiKey: string
  model: AiModel
  prompt: string
  maxTokens?: number
  systemPrompt?: string
}): Promise<ClaudeResponse> {
  const { apiKey, model, prompt, maxTokens = 4096, systemPrompt } = params

  const messages: { role: string; content: string }[] = [
    { role: 'user', content: prompt },
  ]

  const body: Record<string, unknown> = {
    model,
    max_tokens: maxTokens,
    messages,
  }

  if (systemPrompt) {
    body.system = systemPrompt
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Claude API error ${response.status}: ${errorText}`)
  }

  const data = await response.json() as {
    content: { type: string; text: string }[]
    usage: { input_tokens: number; output_tokens: number }
    model: string
  }

  return {
    content: data.content[0]?.text ?? '',
    inputTokens: data.usage.input_tokens,
    outputTokens: data.usage.output_tokens,
    model: data.model,
  }
}
```

- [ ] **Step 4: schemas.ts — 분석 결과 Zod 스키마**

```typescript
// packages/core/ai-analysis/src/schemas.ts
import { z } from 'zod'

export const dailyReportSchema = z.object({
  summary: z.string(),
  overallVerdict: z.enum(['good', 'warning', 'critical']),
  kpiAnalysis: z.array(z.object({
    metric: z.string(),
    value: z.number(),
    change: z.number(),
    interpretation: z.string(),
  })),
  topPerformers: z.array(z.object({
    campaignName: z.string(),
    highlight: z.string(),
  })),
  actionItems: z.array(z.object({
    priority: z.enum(['high', 'medium', 'low']),
    action: z.string(),
    reason: z.string(),
  })),
})
export type DailyReport = z.infer<typeof dailyReportSchema>

export const creativeAnalysisSchema = z.object({
  summary: z.string(),
  performanceScore: z.number(),
  videoRetention: z.object({
    hookStrength: z.enum(['strong', 'moderate', 'weak']),
    dropOffPoint: z.string(),
    completionInsight: z.string(),
  }).optional(),
  lifecycle: z.object({
    phase: z.enum(['growth', 'peak', 'decline', 'fatigue']),
    recommendation: z.string(),
  }),
  actionItems: z.array(z.object({
    action: z.string(),
    reason: z.string(),
  })),
})
export type CreativeAnalysis = z.infer<typeof creativeAnalysisSchema>

/** Analysis type enum */
export const analysisTypeSchema = z.enum(['daily_report', 'weekly_report', 'creative_analysis'])
export type AnalysisType = z.infer<typeof analysisTypeSchema>
```

- [ ] **Step 5: prompts/daily-report.ts**

```typescript
// packages/core/ai-analysis/src/prompts/daily-report.ts

export const DAILY_REPORT_SYSTEM = `당신은 Meta Ads 마케팅 성과를 분석하는 전문 분석가입니다.
데이터를 기반으로 정확하고 실행 가능한 인사이트를 제공하세요.

분석 시 반드시 포함:
1. "왜" — 지표 변동의 원인 추론
2. "그래서" — 비즈니스 임팩트 해석
3. "다음에" — 구체적 액션 아이템

응답은 반드시 유효한 JSON 형식으로 반환하세요.`

export function buildDailyReportPrompt(data: {
  accountName: string
  date: string
  spend: number
  revenue: number
  roas: number
  impressions: number
  clicks: number
  conversions: number
  ctr: number
  cpc: number
  cpm: number
  campaigns: { name: string; spend: number; roas: number; conversions: number }[]
}): string {
  const campaignList = data.campaigns
    .map((c) => `  - ${c.name}: 지출 ₩${c.spend.toLocaleString()}, ROAS ${(c.roas * 100).toFixed(0)}%, 전환 ${c.conversions}건`)
    .join('\n')

  return `다음 Meta Ads 광고 계정의 일일 성과 데이터를 분석해주세요.

## 계정: ${data.accountName}
## 날짜: ${data.date}

### 핵심 지표
- 지출: ₩${data.spend.toLocaleString()}
- 매출: ₩${data.revenue.toLocaleString()}
- ROAS: ${(data.roas * 100).toFixed(0)}%
- 노출: ${data.impressions.toLocaleString()}
- 클릭: ${data.clicks.toLocaleString()}
- 전환: ${data.conversions}건
- CTR: ${data.ctr.toFixed(2)}%
- CPC: ₩${data.cpc.toLocaleString()}
- CPM: ₩${data.cpm.toLocaleString()}

### 캠페인별 성과
${campaignList}

다음 JSON 형식으로 응답하세요:
{
  "summary": "한 줄 요약",
  "overallVerdict": "good|warning|critical",
  "kpiAnalysis": [{"metric": "지표명", "value": 숫자, "change": 전일대비%, "interpretation": "해석"}],
  "topPerformers": [{"campaignName": "캠페인명", "highlight": "성과 하이라이트"}],
  "actionItems": [{"priority": "high|medium|low", "action": "구체적 액션", "reason": "이유"}]
}`
}
```

- [ ] **Step 6: prompts/weekly-report.ts**

```typescript
// packages/core/ai-analysis/src/prompts/weekly-report.ts

export const WEEKLY_REPORT_SYSTEM = `당신은 Meta Ads 마케팅 성과를 분석하는 전문 분석가입니다.
주간 트렌드를 분석하고 예산 재배분, 소재 피로도 감지 등 전략적 제안을 제공하세요.
응답은 반드시 유효한 JSON 형식으로 반환하세요.`

export function buildWeeklyReportPrompt(data: {
  accountName: string
  dateStart: string
  dateEnd: string
  dailyData: { date: string; spend: number; revenue: number; roas: number; conversions: number }[]
  campaigns: { name: string; spend: number; roas: number; conversions: number }[]
}): string {
  const dailyList = data.dailyData
    .map((d) => `  ${d.date}: 지출 ₩${d.spend.toLocaleString()}, 매출 ₩${d.revenue.toLocaleString()}, ROAS ${(d.roas * 100).toFixed(0)}%, 전환 ${d.conversions}건`)
    .join('\n')

  const campaignList = data.campaigns
    .map((c) => `  - ${c.name}: 지출 ₩${c.spend.toLocaleString()}, ROAS ${(c.roas * 100).toFixed(0)}%, 전환 ${c.conversions}건`)
    .join('\n')

  return `다음 Meta Ads 광고 계정의 주간 성과 데이터를 분석해주세요.

## 계정: ${data.accountName}
## 기간: ${data.dateStart} ~ ${data.dateEnd}

### 일별 추이
${dailyList}

### 캠페인별 성과
${campaignList}

다음 JSON 형식으로 응답하세요:
{
  "summary": "한 줄 요약",
  "overallVerdict": "good|warning|critical",
  "kpiAnalysis": [{"metric": "지표명", "value": 숫자, "change": 주간변동%, "interpretation": "해석"}],
  "topPerformers": [{"campaignName": "캠페인명", "highlight": "성과 하이라이트"}],
  "actionItems": [{"priority": "high|medium|low", "action": "구체적 액션", "reason": "이유"}]
}`
}
```

- [ ] **Step 7: prompts/creative-analysis.ts**

```typescript
// packages/core/ai-analysis/src/prompts/creative-analysis.ts

export const CREATIVE_ANALYSIS_SYSTEM = `당신은 Meta Ads 영상 소재를 분석하는 전문 분석가입니다.
영상 소재의 성과, 시청 잔존율, 생명주기를 분석하고 구체적인 개선 방향을 제시하세요.
응답은 반드시 유효한 JSON 형식으로 반환하세요.`

export function buildCreativeAnalysisPrompt(data: {
  adName: string
  campaignName: string
  type: string
  impressions: number
  clicks: number
  spend: number
  ctr: number
  cpc: number
  cpm: number
  roas: number
  conversions: number
  videoPlays?: number | null
  videoP25?: number | null
  videoP50?: number | null
  videoP75?: number | null
  videoP100?: number | null
  avgWatchTime?: number | null
  videoLength?: number | null
  dailyTrend?: { date: string; impressions: number; spend: number; conversions: number }[]
}): string {
  let videoSection = ''
  if (data.videoPlays) {
    const p25Pct = data.videoP25 ? ((data.videoP25 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    const p50Pct = data.videoP50 ? ((data.videoP50 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    const p75Pct = data.videoP75 ? ((data.videoP75 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    const p100Pct = data.videoP100 ? ((data.videoP100 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    videoSection = `
### 영상 시청 지표
- 재생시작: ${data.videoPlays.toLocaleString()}
- 25% 잔존율: ${p25Pct}%
- 50% 잔존율: ${p50Pct}%
- 75% 잔존율: ${p75Pct}%
- 완료율: ${p100Pct}%
- 평균 시청시간: ${data.avgWatchTime?.toFixed(1) ?? 'N/A'}초
- 영상 길이: ${data.videoLength ? `${data.videoLength}초` : 'N/A'}`
  }

  let trendSection = ''
  if (data.dailyTrend && data.dailyTrend.length > 0) {
    const trendList = data.dailyTrend
      .map((d) => `  ${d.date}: 노출 ${d.impressions.toLocaleString()}, 지출 ₩${d.spend.toLocaleString()}, 전환 ${d.conversions}건`)
      .join('\n')
    trendSection = `
### 일별 추이
${trendList}`
  }

  return `다음 Meta Ads 소재의 성과를 분석해주세요.

## 소재: ${data.adName}
## 캠페인: ${data.campaignName}
## 유형: ${data.type}

### 성과 지표
- 노출: ${data.impressions.toLocaleString()}
- 클릭: ${data.clicks.toLocaleString()}
- 지출: ₩${data.spend.toLocaleString()}
- CTR: ${data.ctr.toFixed(2)}%
- CPC: ₩${data.cpc.toLocaleString()}
- CPM: ₩${data.cpm.toLocaleString()}
- ROAS: ${(data.roas * 100).toFixed(0)}%
- 전환: ${data.conversions}건
${videoSection}
${trendSection}

다음 JSON 형식으로 응답하세요:
{
  "summary": "한 줄 요약",
  "performanceScore": 0~100점,
  "videoRetention": {"hookStrength": "strong|moderate|weak", "dropOffPoint": "이탈 포인트", "completionInsight": "완료율 인사이트"},
  "lifecycle": {"phase": "growth|peak|decline|fatigue", "recommendation": "권장사항"},
  "actionItems": [{"action": "구체적 액션", "reason": "이유"}]
}`
}
```

- [ ] **Step 8: index.ts**

```typescript
// packages/core/ai-analysis/src/index.ts
export { callClaude } from './client'
export type { ClaudeResponse } from './client'
export { dailyReportSchema, creativeAnalysisSchema, analysisTypeSchema } from './schemas'
export type { DailyReport, CreativeAnalysis, AnalysisType } from './schemas'
export { DAILY_REPORT_SYSTEM, buildDailyReportPrompt } from './prompts/daily-report'
export { WEEKLY_REPORT_SYSTEM, buildWeeklyReportPrompt } from './prompts/weekly-report'
export { CREATIVE_ANALYSIS_SYSTEM, buildCreativeAnalysisPrompt } from './prompts/creative-analysis'
```

- [ ] **Step 9: pnpm install**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

---

### Task 2: TRPCContext에 anthropicApiKey 추가

**Files:**
- Modify: `packages/trpc/context/src/index.ts`
- Modify: `apps/web/src/entry.server.ts`

- [ ] **Step 1: TRPCContext interface 확장**

`packages/trpc/context/src/index.ts`의 `TRPCContext` interface에 추가:

```typescript
export interface TRPCContext {
  d1: D1Client
  kv?: KVNamespace
  user: AuthUser | null
  encryptionSecret?: string
  anthropicApiKey?: string  // 추가
}
```

- [ ] **Step 2: entry.server.ts Bindings + context 전달**

`apps/web/src/entry.server.ts`에서:

Bindings 타입에 추가:
```typescript
type Bindings = {
  DB: D1Database
  KV: KVNamespace
  ENCRYPTION_SECRET: string
  ANTHROPIC_API_KEY?: string  // 추가
}
```

tRPC context 생성부 (app.all('/api/trpc/*')) 에서:
```typescript
createContext: () => ({
  d1,
  kv: c.env.KV,
  user,
  encryptionSecret: c.env.ENCRYPTION_SECRET,
  anthropicApiKey: c.env.ANTHROPIC_API_KEY,  // 추가
}),
```

---

### Task 3: packages/trpc/analysis 라우터

**Files:**
- Create: `packages/trpc/analysis/package.json`
- Create: `packages/trpc/analysis/tsconfig.json`
- Create: `packages/trpc/analysis/src/router.ts`
- Create: `packages/trpc/analysis/src/index.ts`

- [ ] **Step 1: package.json**

```json
{
  "name": "@adrise/trpc-analysis",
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
    "@adrise/core-ai-analysis": "workspace:*",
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
// packages/trpc/analysis/src/router.ts
import { router, accountProcedure } from '@adrise/trpc-context'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { eq, and, sql, desc } from 'drizzle-orm'
import {
  aiCredits,
  aiCreditTransactions,
  aiConversations,
  dailyInsights,
  metaAdAccounts,
  campaigns,
} from '@adrise/infra-d1'
import {
  aiModelSchema,
  DEFAULT_AI_MODEL,
  calculateCredits,
  MIN_BALANCE_FOR_REQUEST,
} from '@adrise/core-ai-credits'
import type { AiModel } from '@adrise/core-ai-credits'
import {
  callClaude,
  dailyReportSchema,
  creativeAnalysisSchema,
  DAILY_REPORT_SYSTEM,
  buildDailyReportPrompt,
  WEEKLY_REPORT_SYSTEM,
  buildWeeklyReportPrompt,
  CREATIVE_ANALYSIS_SYSTEM,
  buildCreativeAnalysisPrompt,
} from '@adrise/core-ai-analysis'

/** Resolve master ID from user context */
function getMasterId(user: { role: string; userId: string; ownerId: string | null }): string {
  const masterId = user.role === 'master' ? user.userId : user.ownerId
  if (!masterId) throw new TRPCError({ code: 'BAD_REQUEST', message: '마스터 계정을 확인할 수 없습니다' })
  return masterId
}

/** Check credit balance and throw if insufficient */
async function checkCredits(d1: any, masterId: string) {
  const row = (await d1.select().from(aiCredits).where(eq(aiCredits.masterId, masterId)).limit(1))[0]
  const balance = row?.balance ?? 0
  if (balance < MIN_BALANCE_FOR_REQUEST) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: `크레딧이 부족합니다. 잔액: ₩${balance} (최소 ₩${MIN_BALANCE_FOR_REQUEST} 필요)`,
    })
  }
  return balance
}

/** Deduct credits after successful API call */
async function deductCredits(
  d1: any,
  masterId: string,
  credits: number,
  model: string,
  tokensUsed: number,
  conversationId: number,
) {
  await d1
    .update(aiCredits)
    .set({
      balance: sql`${aiCredits.balance} - ${credits}`,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(aiCredits.masterId, masterId))

  await d1.insert(aiCreditTransactions).values({
    masterId,
    type: 'usage',
    amount: -credits,
    description: `AI 분석 (${model})`,
    tokensUsed,
    model,
    conversationId,
  })
}

export const analysisRouter = router({
  /** 일일 성과 분석 */
  getDailyReport: accountProcedure
    .input(z.object({
      accountId: z.string(),
      model: aiModelSchema.optional().default(DEFAULT_AI_MODEL),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)
      const apiKey = ctx.anthropicApiKey
      if (!apiKey) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'API 키가 설정되지 않았습니다' })

      await checkCredits(ctx.d1, masterId)

      // KV cache check
      const today = new Date().toISOString().split('T')[0]
      const cacheKey = `ai-analysis:${input.accountId}:daily_report:${input.model}:${today}`
      if (ctx.kv) {
        const cached = await ctx.kv.get(cacheKey)
        if (cached) return JSON.parse(cached)
      }

      // Gather data
      const account = (await ctx.d1.select().from(metaAdAccounts).where(eq(metaAdAccounts.accountId, input.accountId)).limit(1))[0]
      if (!account) throw new TRPCError({ code: 'NOT_FOUND', message: '광고 계정을 찾을 수 없습니다' })

      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
      const insights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'account'),
          eq(dailyInsights.dateStart, yesterday),
        ))

      const totalSpend = insights.reduce((s, r) => s + (r.spend ?? 0), 0)
      const totalImpressions = insights.reduce((s, r) => s + (r.impressions ?? 0), 0)
      const totalClicks = insights.reduce((s, r) => s + (r.clicks ?? 0), 0)
      const totalConversions = insights.reduce((s, r) => s + (r.purchases ?? 0), 0)
      const totalRevenue = insights.reduce((s, r) => s + (r.purchaseValue ?? 0), 0)

      // Campaign-level data
      const campaignInsights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'campaign'),
          eq(dailyInsights.dateStart, yesterday),
        ))

      const campaignData = await ctx.d1.select().from(campaigns).where(eq(campaigns.accountId, input.accountId))
      const campaignNameMap = new Map(campaignData.map((c) => [c.campaignId, c.name]))

      const campaignList = campaignInsights.map((ci) => ({
        name: campaignNameMap.get(ci.campaignId ?? '') ?? 'Unknown',
        spend: ci.spend ?? 0,
        roas: (ci.spend ?? 0) > 0 ? (ci.purchaseValue ?? 0) / (ci.spend ?? 0) : 0,
        conversions: ci.purchases ?? 0,
      }))

      // Build prompt
      const prompt = buildDailyReportPrompt({
        accountName: account.name,
        date: yesterday,
        spend: totalSpend,
        revenue: totalRevenue,
        roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
        impressions: totalImpressions,
        clicks: totalClicks,
        conversions: totalConversions,
        ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
        cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
        cpm: totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0,
        campaigns: campaignList,
      })

      // Call Claude
      const response = await callClaude({
        apiKey,
        model: input.model,
        prompt,
        systemPrompt: DAILY_REPORT_SYSTEM,
      })

      // Parse response
      let parsed
      try {
        parsed = dailyReportSchema.parse(JSON.parse(response.content))
      } catch {
        parsed = { summary: response.content, overallVerdict: 'warning' as const, kpiAnalysis: [], topPerformers: [], actionItems: [] }
      }

      // Save conversation
      const [conversation] = await ctx.d1.insert(aiConversations).values({
        masterId,
        userId: user.userId,
        accountId: input.accountId,
        type: 'daily_report',
        requestSummary: `일일 리포트 ${yesterday}`,
        prompt,
        response: response.content,
        model: input.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        costCredits: calculateCredits(input.model, response.inputTokens, response.outputTokens),
      }).returning({ id: aiConversations.id })

      // Deduct credits
      const credits = calculateCredits(input.model, response.inputTokens, response.outputTokens)
      await deductCredits(ctx.d1, masterId, credits, input.model, response.inputTokens + response.outputTokens, conversation.id)

      // Cache result
      const result = { ...parsed, model: input.model, credits, tokens: response.inputTokens + response.outputTokens }
      if (ctx.kv) {
        await ctx.kv.put(cacheKey, JSON.stringify(result), { expirationTtl: 3600 })
      }

      return result
    }),

  /** 주간 성과 분석 */
  getWeeklyReport: accountProcedure
    .input(z.object({
      accountId: z.string(),
      model: aiModelSchema.optional().default(DEFAULT_AI_MODEL),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)
      const apiKey = ctx.anthropicApiKey
      if (!apiKey) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'API 키가 설정되지 않았습니다' })

      await checkCredits(ctx.d1, masterId)

      const today = new Date().toISOString().split('T')[0]
      const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]
      const cacheKey = `ai-analysis:${input.accountId}:weekly_report:${input.model}:${weekAgo}:${today}`
      if (ctx.kv) {
        const cached = await ctx.kv.get(cacheKey)
        if (cached) return JSON.parse(cached)
      }

      const account = (await ctx.d1.select().from(metaAdAccounts).where(eq(metaAdAccounts.accountId, input.accountId)).limit(1))[0]
      if (!account) throw new TRPCError({ code: 'NOT_FOUND', message: '광고 계정을 찾을 수 없습니다' })

      // Daily data for the week
      const insights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'account'),
          sql`${dailyInsights.dateStart} >= ${weekAgo}`,
          sql`${dailyInsights.dateStart} <= ${today}`,
        ))

      const dailyData = insights.map((r) => ({
        date: r.dateStart,
        spend: r.spend ?? 0,
        revenue: r.purchaseValue ?? 0,
        roas: (r.spend ?? 0) > 0 ? (r.purchaseValue ?? 0) / (r.spend ?? 0) : 0,
        conversions: r.purchases ?? 0,
      }))

      // Campaign aggregates
      const campaignInsights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.accountId, input.accountId),
          eq(dailyInsights.level, 'campaign'),
          sql`${dailyInsights.dateStart} >= ${weekAgo}`,
        ))

      const campaignAgg = new Map<string, { spend: number; revenue: number; conversions: number }>()
      for (const ci of campaignInsights) {
        const key = ci.campaignId ?? 'unknown'
        const existing = campaignAgg.get(key) ?? { spend: 0, revenue: 0, conversions: 0 }
        existing.spend += ci.spend ?? 0
        existing.revenue += ci.purchaseValue ?? 0
        existing.conversions += ci.purchases ?? 0
        campaignAgg.set(key, existing)
      }

      const campaignData = await ctx.d1.select().from(campaigns).where(eq(campaigns.accountId, input.accountId))
      const campaignNameMap = new Map(campaignData.map((c) => [c.campaignId, c.name]))

      const campaignList = [...campaignAgg.entries()].map(([id, agg]) => ({
        name: campaignNameMap.get(id) ?? 'Unknown',
        spend: agg.spend,
        roas: agg.spend > 0 ? agg.revenue / agg.spend : 0,
        conversions: agg.conversions,
      }))

      const prompt = buildWeeklyReportPrompt({
        accountName: account.name,
        dateStart: weekAgo,
        dateEnd: today,
        dailyData,
        campaigns: campaignList,
      })

      const response = await callClaude({
        apiKey,
        model: input.model,
        prompt,
        systemPrompt: WEEKLY_REPORT_SYSTEM,
      })

      let parsed
      try {
        parsed = dailyReportSchema.parse(JSON.parse(response.content))
      } catch {
        parsed = { summary: response.content, overallVerdict: 'warning' as const, kpiAnalysis: [], topPerformers: [], actionItems: [] }
      }

      const [conversation] = await ctx.d1.insert(aiConversations).values({
        masterId,
        userId: user.userId,
        accountId: input.accountId,
        type: 'weekly_report',
        requestSummary: `주간 리포트 ${weekAgo}~${today}`,
        prompt,
        response: response.content,
        model: input.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        costCredits: calculateCredits(input.model, response.inputTokens, response.outputTokens),
      }).returning({ id: aiConversations.id })

      const credits = calculateCredits(input.model, response.inputTokens, response.outputTokens)
      await deductCredits(ctx.d1, masterId, credits, input.model, response.inputTokens + response.outputTokens, conversation.id)

      const result = { ...parsed, model: input.model, credits, tokens: response.inputTokens + response.outputTokens }
      if (ctx.kv) {
        await ctx.kv.put(cacheKey, JSON.stringify(result), { expirationTtl: 3600 })
      }

      return result
    }),

  /** 소재 분석 */
  getCreativeAnalysis: accountProcedure
    .input(z.object({
      accountId: z.string(),
      adId: z.string(),
      model: aiModelSchema.optional().default(DEFAULT_AI_MODEL),
    }))
    .mutation(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)
      const apiKey = ctx.anthropicApiKey
      if (!apiKey) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'API 키가 설정되지 않았습니다' })

      await checkCredits(ctx.d1, masterId)

      const cacheKey = `ai-analysis:${input.accountId}:creative:${input.adId}:${input.model}`
      if (ctx.kv) {
        const cached = await ctx.kv.get(cacheKey)
        if (cached) return JSON.parse(cached)
      }

      // Get ad detail via creatives.getAdDetail pattern
      // For simplicity, gather data directly
      const adInsights = await ctx.d1
        .select()
        .from(dailyInsights)
        .where(and(
          eq(dailyInsights.adId, input.adId),
          eq(dailyInsights.level, 'ad'),
        ))

      if (adInsights.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: '소재 데이터를 찾을 수 없습니다' })
      }

      const totalSpend = adInsights.reduce((s, r) => s + (r.spend ?? 0), 0)
      const totalImpressions = adInsights.reduce((s, r) => s + (r.impressions ?? 0), 0)
      const totalClicks = adInsights.reduce((s, r) => s + (r.clicks ?? 0), 0)
      const totalConversions = adInsights.reduce((s, r) => s + (r.purchases ?? 0), 0)
      const totalRevenue = adInsights.reduce((s, r) => s + (r.purchaseValue ?? 0), 0)

      const prompt = buildCreativeAnalysisPrompt({
        adName: adInsights[0].adName ?? input.adId,
        campaignName: adInsights[0].campaignName ?? 'Unknown',
        type: 'ad',
        impressions: totalImpressions,
        clicks: totalClicks,
        spend: totalSpend,
        ctr: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
        cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
        cpm: totalImpressions > 0 ? (totalSpend / totalImpressions) * 1000 : 0,
        roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
        conversions: totalConversions,
        dailyTrend: adInsights.map((r) => ({
          date: r.dateStart,
          impressions: r.impressions ?? 0,
          spend: r.spend ?? 0,
          conversions: r.purchases ?? 0,
        })),
      })

      const response = await callClaude({
        apiKey,
        model: input.model,
        prompt,
        systemPrompt: CREATIVE_ANALYSIS_SYSTEM,
      })

      let parsed
      try {
        parsed = creativeAnalysisSchema.parse(JSON.parse(response.content))
      } catch {
        parsed = {
          summary: response.content,
          performanceScore: 50,
          lifecycle: { phase: 'peak' as const, recommendation: response.content.slice(0, 200) },
          actionItems: [],
        }
      }

      const [conversation] = await ctx.d1.insert(aiConversations).values({
        masterId,
        userId: user.userId,
        accountId: input.accountId,
        type: 'creative_analysis',
        requestSummary: `소재 분석: ${adInsights[0].adName ?? input.adId}`,
        prompt,
        response: response.content,
        model: input.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
        costCredits: calculateCredits(input.model, response.inputTokens, response.outputTokens),
      }).returning({ id: aiConversations.id })

      const credits = calculateCredits(input.model, response.inputTokens, response.outputTokens)
      await deductCredits(ctx.d1, masterId, credits, input.model, response.inputTokens + response.outputTokens, conversation.id)

      const result = { ...parsed, model: input.model, credits, tokens: response.inputTokens + response.outputTokens }
      if (ctx.kv) {
        await ctx.kv.put(cacheKey, JSON.stringify(result), { expirationTtl: 3600 })
      }

      return result
    }),

  /** 과거 분석 이력 조회 */
  getHistory: accountProcedure
    .input(z.object({
      accountId: z.string(),
      limit: z.number().min(1).max(50).optional().default(20),
      offset: z.number().min(0).optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)

      return ctx.d1
        .select({
          id: aiConversations.id,
          type: aiConversations.type,
          requestSummary: aiConversations.requestSummary,
          model: aiConversations.model,
          inputTokens: aiConversations.inputTokens,
          outputTokens: aiConversations.outputTokens,
          costCredits: aiConversations.costCredits,
          createdAt: aiConversations.createdAt,
        })
        .from(aiConversations)
        .where(and(
          eq(aiConversations.masterId, masterId),
          eq(aiConversations.accountId, input.accountId),
        ))
        .orderBy(desc(aiConversations.createdAt))
        .limit(input.limit)
        .offset(input.offset)
    }),

  /** 단일 분석 상세 조회 (전체 응답 포함) */
  getConversation: accountProcedure
    .input(z.object({
      accountId: z.string(),
      conversationId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      const user = ctx.user!
      const masterId = getMasterId(user)

      const row = (await ctx.d1
        .select()
        .from(aiConversations)
        .where(and(
          eq(aiConversations.id, input.conversationId),
          eq(aiConversations.masterId, masterId),
        ))
        .limit(1)
      )[0]

      if (!row) throw new TRPCError({ code: 'NOT_FOUND', message: '분석 기록을 찾을 수 없습니다' })
      return row
    }),
})
```

- [ ] **Step 4: index.ts**

```typescript
// packages/trpc/analysis/src/index.ts
export { analysisRouter } from './router'
```

- [ ] **Step 5: pnpm install**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

---

### Task 4: app-router에 analysis 등록

**Files:**
- Modify: `apps/web/src/trpc/app-router.ts`
- Modify: `apps/web/package.json`

- [ ] **Step 1: app-router.ts에 import + 등록**

import 추가:
```typescript
import { analysisRouter } from '@adrise/trpc-analysis'
```

router 객체에 추가:
```typescript
  analysis: analysisRouter,
```

- [ ] **Step 2: apps/web/package.json에 의존성 추가**

dependencies에 추가:
```json
"@adrise/trpc-analysis": "workspace:*"
```

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

---

### Task 5: 타입체크 + 커밋

- [ ] **Step 1: 타입체크**

```bash
pnpm --filter @adrise/core-ai-analysis exec tsc --noEmit
pnpm --filter @adrise/trpc-analysis exec tsc --noEmit
pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 모든 에러 0.

- [ ] **Step 2: 커밋**

```bash
git add -A
git commit -m "feat(analysis): LLM 분석 엔진 — Claude API + 크레딧 차감 + KV 캐싱

Phase 5b: LLM 분석 엔진

패키지:
- @adrise/core-ai-analysis: Claude API 클라이언트, 프롬프트 (일일/주간/소재), 결과 스키마
- @adrise/trpc-analysis: getDailyReport, getWeeklyReport, getCreativeAnalysis, getHistory, getConversation

분석 흐름:
1. 크레딧 잔액 체크 → 부족 시 403
2. KV 캐시 체크 → 히트 시 크레딧 0
3. D1 지표 수집 → 프롬프트 구성 → Claude API 호출
4. 실제 토큰 기반 크레딧 차감
5. D1 대화 영구 저장 + KV 1시간 캐시

모델 선택: Haiku / Sonnet(기본) / Opus"
```
