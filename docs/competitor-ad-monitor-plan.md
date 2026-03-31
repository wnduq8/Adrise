# 경쟁사 광고 모니터링 구현 계획

> Apify Meta Ad Library Scraper를 활용한 경쟁사 소재 수집 및 분석 기능

---

## 1. 개요

### 배경

마케팅 실무자는 경쟁사의 광고 소재, 카피 전략, CTA 패턴, 소재 교체 주기를 파악해야 한다.
현재 Meta Ad Library 웹에서 수동 검색만 가능하고, 체계적 추적이 불가능하다.

### 목표

- 경쟁사 브랜드를 등록하면 **광고계정별 설정된 주기에 자동 수집**
- 수집된 광고 소재를 **광고계정 단위로 묶어** 관리
- **중복 없이** 신규 소재만 적재
- Web UI에서 경쟁사 소재 갤러리, 트렌드, 신규 소재 알림 제공

### 데이터 소스

**Apify Actor**: `meta-ad-library-multi-search-scraper`

- REST API: `https://api.apify.com/v2/acts/{actorId}/runs`
- 한국(KR) 상업 광고 지원
- 비용: 광고 1건 $0.015 + 실행당 $0.02 + 프록시 ~$0.10-0.50/회
- 수집 필드: libraryID, brand, brandImg, body, startDate, isActive, platforms, images, videos, ctaLink

### 수집 불가 데이터 (Meta 비공개)

CTR, CPC, CPM, CPA, 지출액, 노출수, 전환수, ROAS — 상업 광고는 성과 지표 없음

---

## 2. 아키텍처

```
[Web UI] 경쟁 브랜드 설정
    ↓ tRPC mutation
[D1] competitor_brands 테이블
    ↓
[Collector Cron] 매일 0 21 * * * (KST 06:00)
    ↓ CompetitorAdWorkflow.create()
[Workflow Step 1] 전체 Apify run 병렬 시작 → runId 수집
    ↓
[Workflow Step 2] step.sleep('3 minutes') — Apify 실행 대기 (CPU 0)
    ↓
[Workflow Step 3] run별 독립 step — polling → 결과 수거 → D1 upsert
    ↓ (step별 retry 3회, timeout 10분)
[D1] competitor_ads 테이블 (libraryId unique — 중복 방지)
    ↓
[Workflow Step 4] Slack 완료 알림
    ↓ tRPC query
[Web UI] 경쟁사 소재 갤러리 / 트렌드 / 신규 알림
```

---

## 3. D1 스키마

### 3-1. `competitor_brands` — 경쟁 브랜드 등록

```typescript
// packages/infra/d1/src/schema/competitor-brands.ts

export const competitorBrands = sqliteTable('competitor_brands', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  accountId: text('account_id').notNull(),       // 어느 광고계정에 묶이는지
  keyword: text('keyword').notNull(),             // Apify 검색 키워드 (브랜드명)
  pageId: text('page_id'),                        // Facebook Page ID (선택, 정확도 향상)
  displayName: text('display_name').notNull(),    // UI 표시명
  country: text('country').notNull().default('KR'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  maxResults: integer('max_results').notNull().default(50),
  createdAt: text('created_at').default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`),
}, (table) => ({
  accountIdx: index('idx_cb_account').on(table.accountId),
  activeIdx: index('idx_cb_active').on(table.accountId, table.isActive),
}))
```

**설계 근거**:
- `accountId`로 광고계정에 묶임 → 계정별 경쟁사 관리
- `keyword` + `pageId`는 Apify input의 `keywords[]` / `pageIds[]`에 1:1 매핑
- `maxResults`로 브랜드별 수집량 제어 (비용 관리)
- `country` 기본값 KR이지만 해외 경쟁사도 추적 가능

### 3-2. `competitor_ads` — 수집된 경쟁사 광고

```typescript
// packages/infra/d1/src/schema/competitor-ads.ts

export const competitorAds = sqliteTable('competitor_ads', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  libraryId: text('library_id').notNull().unique(),   // Meta Ad Library 고유 ID (중복 방지 핵심)
  brandId: integer('brand_id').notNull(),              // competitor_brands.id 참조
  accountId: text('account_id').notNull(),             // 비정규화 (조회 성능)

  // 광고주 정보
  brandName: text('brand_name').notNull(),
  brandImg: text('brand_img'),

  // 소재 내용
  body: text('body'),                                   // 광고 카피
  ctaLink: text('cta_link'),                            // CTA 랜딩 URL
  platforms: text('platforms'),                          // JSON: ["Facebook", "Instagram"]
  images: text('images'),                                // JSON: [{ url: "..." }]
  videos: text('videos'),                                // JSON: [{ url: "...", posterUrl: "..." }]
  mediaType: text('media_type', {                        // 빠른 필터용
    enum: ['image', 'video', 'carousel', 'text']
  }),

  // 상태 & 날짜
  adStartDate: text('ad_start_date'),                    // 광고 시작일 (YYYY-MM-DD)
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  firstSeenAt: text('first_seen_at').default(sql`(datetime('now'))`),  // 최초 수집 시점
  lastSeenAt: text('last_seen_at').default(sql`(datetime('now'))`),    // 마지막 확인 시점
  becameInactiveAt: text('became_inactive_at'),          // 비활성 전환 시점 (소재 수명 추적)
}, (table) => ({
  libraryUniq: uniqueIndex('idx_ca_library').on(table.libraryId),
  brandIdx: index('idx_ca_brand').on(table.brandId),
  accountIdx: index('idx_ca_account').on(table.accountId),
  activeIdx: index('idx_ca_active').on(table.accountId, table.isActive),
  startDateIdx: index('idx_ca_start').on(table.accountId, table.adStartDate),
}))
```

**중복 방지 전략**:
- `libraryId`에 `unique()` 제약 → 동일 광고 재수집 시 INSERT 실패
- 수집 시 `INSERT OR IGNORE` 또는 코드에서 존재 여부 체크 후 UPDATE(`lastSeenAt`)
- 기존 active 광고가 다음 수집에서 사라지면 → `isActive = false`, `becameInactiveAt` 기록

**소재 수명 추적**:
- `firstSeenAt`: 최초 발견 시점
- `lastSeenAt`: 마지막으로 active 확인된 시점
- `becameInactiveAt`: 비활성 전환 시점
- 소재 수명 = `becameInactiveAt - adStartDate`

---

## 4. Apify 연동 (Collector)

### 4-1. 환경 변수

```
APIFY_API_TOKEN=apify_api_xxxx    # Apify API 토큰 (Worker Secret)
```

`apps/collector/wrangler.jsonc`에 별도 바인딩 불필요 — 환경변수로 충분.

### 4-2. Cloudflare Workflow: `CompetitorAdWorkflow`

Scheduled Worker의 CPU 15분 제한과 Apify Actor의 비동기 특성을 고려하여 **Cloudflare Workflow**로 구현한다.
기존 `MetaAccountWorkflow` 패턴을 따른다.

#### Workflow를 사용하는 이유

| 제약 | Scheduled Worker (cron) | Workflow |
|------|------------------------|----------|
| CPU 시간 | 최대 15분 | step별 독립 (각 10분) |
| 총 실행 시간 | 15분 제한 | 무제한 (step.sleep 가능) |
| 재시도 | 수동 구현 | step별 자동 retry + backoff |
| 멱등성 | 없음 | step ID 기반 자동 보장 |
| 실패 복구 | 전체 재실행 | 실패 step부터 재개 |

Apify 5개 브랜드 × 50개씩 = 5~10분 소요. polling 대기까지 합치면 cron 15분 제한에 빠듯하다.
Workflow는 step.sleep()으로 polling 대기를 CPU 소비 없이 처리할 수 있다.

#### wrangler.jsonc 바인딩

```jsonc
// apps/collector/wrangler.jsonc — workflows 배열에 추가
{
  "name": "competitor-ad-workflow",
  "binding": "COMPETITOR_AD_WORKFLOW",
  "class_name": "CompetitorAdWorkflow"
}
```

`apps/collector/src/env.ts`에 `COMPETITOR_AD_WORKFLOW: z.custom<any>()` 추가.

#### Cron에서 Workflow 인스턴스 생성

```typescript
// apps/collector/src/index.ts — "0 21 * * *" 케이스에 추가

case "0 21 * * *": {
  // 기존 Daily Workflow (Meta API) ...

  // 경쟁사 광고 수집 Workflow 생성
  const today = kstNow().format("YYYY-MM-DD")
  try {
    await (env as any).COMPETITOR_AD_WORKFLOW.create({
      id: `competitor-daily-${today}`,  // 일 1회 방어 (중복 생성 방지)
      params: {},
    })
  } catch (error) {
    console.error(`[orchestrator] Competitor Workflow creation failed: ${error}`)
  }
  break
}
```

#### Workflow 클래스 구현

```typescript
// apps/collector/src/competitor-workflow.ts

interface CompetitorWorkflowParams {}

interface PendingRun {
  runId: string
  accountId: string
  brands: CompetitorBrand[]
  country: string
}

export class CompetitorAdWorkflow
  extends WorkflowEntrypoint<Env, CompetitorWorkflowParams>
{
  async run(event: WorkflowEvent<CompetitorWorkflowParams>, step: WorkflowStep) {
    const d1 = createD1Client(this.env.DB)
    const token = this.env.APIFY_API_TOKEN

    // ── Step 1: 수집 대상 조회 + 모든 Apify run 병렬 시작 ──
    const pendingRuns = await step.do(
      'start-all-apify-runs',
      { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
      async () => {
        const accounts = await getActiveAccounts(d1)
        const runs: PendingRun[] = []

        for (const account of accounts) {
          const brands = await getActiveBrands(d1, account.accountId)
          if (brands.length === 0) continue

          const byCountry = groupBy(brands, 'country')
          for (const [country, countryBrands] of Object.entries(byCountry)) {
            for (const chunk of chunkArray(countryBrands, 5)) {
              const input: ApifyInput = {
                keywords: chunk.map(b => b.keyword),
                pageIds: chunk.map(b => b.pageId || ''),
                country,
                adType: 'all',
                activeStatus: 'active',
                mediaType: 'all',
                maxResults: Math.max(...chunk.map(b => b.maxResults)),
              }
              const runId = await startApifyRun(token, input)
              runs.push({ runId, accountId: account.accountId, brands: chunk, country })
            }
          }
        }
        return runs
      },
    )

    if (pendingRuns.length === 0) return

    // ── Step 2: Apify 실행 대기 (CPU 소비 없이 sleep) ──
    await step.sleep('wait-apify-execution', '3 minutes')

    // ── Step 3: 각 run 결과 수거 + D1 적재 (run별 독립 step) ──
    const failures: { runId: string; keywords: string[]; error: string }[] = []

    for (const pending of pendingRuns) {
      try {
        await step.do(
          `collect-${pending.runId}`,
          {
            retries: { limit: 3, delay: '30 seconds', backoff: 'exponential' },
            timeout: '10 minutes',
          },
          async () => {
            // polling: 최대 7분 대기 (step timeout 10분 내)
            let status = 'RUNNING'
            for (let i = 0; i < 28; i++) {  // 28 × 15초 = 7분
              status = await getRunStatus(token, pending.runId)
              if (status === 'SUCCEEDED') break
              if (status === 'FAILED' || status === 'ABORTED') {
                throw new Error(`Apify run ${pending.runId} ${status}`)
              }
              await sleep(15_000)
            }
            if (status !== 'SUCCEEDED') {
              throw new Error(`Apify run ${pending.runId} timeout`)
            }

            // 결과 수거 → D1 적재
            const items = await getRunResults(token, pending.runId)
            await upsertCompetitorAds(d1, items, pending.brands, pending.accountId)
            await markMissingAsInactive(d1, pending.brands, items)
            return items.length
          },
        )
      } catch (error) {
        // 실패해도 다음 run 계속 진행 (MetaAccountWorkflow 패턴)
        const msg = error instanceof Error ? error.message : String(error)
        failures.push({
          runId: pending.runId,
          keywords: pending.brands.map(b => b.keyword),
          error: msg,
        })
        console.error(`[competitor-workflow] collect-${pending.runId} failed: ${msg}`)
      }
    }

    // ── Step 4: 결과 Slack 알림 (성공/실패 모두) ──
    await step.do(
      'notify-result',
      { retries: { limit: 2, delay: '5 seconds', backoff: 'exponential' } },
      async () => {
        const succeeded = pendingRuns.length - failures.length
        if (failures.length === 0) {
          // 전체 성공
          await sendItSlackMessage({
            text: `[Competitor] 경쟁사 광고 수집 완료`,
            attachments: [{
              color: '#36a64f',
              fields: [
                { title: '수집 건수', value: `${pendingRuns.length}건 성공`, short: true },
              ],
              footer: `egnis-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
        } else {
          // 일부/전체 실패
          const failDetail = failures
            .map(f => `• \`${f.keywords.join(', ')}\` — ${f.error}`)
            .join('\n')
          await sendItSlackMessage({
            text: `[Competitor] 경쟁사 광고 수집 *일부 실패*`,
            attachments: [{
              color: '#e01e5a',
              fields: [
                { title: '성공', value: `${succeeded}건`, short: true },
                { title: '실패', value: `${failures.length}건`, short: true },
                { title: '실패 상세', value: failDetail, short: false },
              ],
              footer: `egnis-collector | ${kstNow().format('YYYY-MM-DD HH:mm:ss')}`,
            }],
          })
        }
        return 0
      },
    )
  }
}
```

#### 리소스 사용 분석

```
Step 1: start-all-apify-runs
  CPU: 수초 (fetch POST 5~10회)
  I/O: D1 조회 + Apify POST
  timeout: 기본값 (빠름)

Step 2: wait-apify-execution (sleep 3분)
  CPU: 0 (Workflow sleep은 CPU 소비 없음)

Step 3: collect-{runId} × N회
  CPU: polling 15초 간격 fetch (가벼움)
  I/O: Apify GET + D1 upsert
  timeout: 10분/step
  retry: 3회, 30초 backoff

Step 4: notify-result
  CPU: 수초 (Slack fetch 1회)
  내용: 성공 시 건수 / 실패 시 키워드별 에러 상세
```

| 시나리오 | Apify runs | 총 실행 시간 | CPU 사용 |
|---------|-----------|-------------|---------|
| 3개 브랜드 (1국가) | 1회 | ~5분 | < 1분 |
| 5개 브랜드 (1국가) | 1회 | ~5분 | < 1분 |
| 10개 브랜드 (2국가) | 2~3회 | ~8분 | < 2분 |
| 15개 브랜드 (3국가) | 3~5회 | ~10분 | < 3분 |

Workflow의 step.sleep()으로 Apify 대기 시간이 CPU를 소비하지 않으므로, cron 15분 제한과 무관하게 안전하게 실행된다.

### 4-3. Apify API 호출

```typescript
// packages/core/competitors/src/apify-client.ts

const ACTOR_ID = 'meta-ad-library-multi-search-scraper'
const BASE_URL = 'https://api.apify.com/v2'

/** Actor 실행 시작 (즉시 반환, 실행은 Apify 클라우드에서 비동기) */
async function startApifyRun(token: string, input: ApifyInput): Promise<string> {
  const res = await fetch(`${BASE_URL}/acts/${ACTOR_ID}/runs?token=${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  const data = await res.json()
  return data.data.id  // runId
}

/** 단일 run 상태 조회 */
async function getRunStatus(token: string, runId: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/actor-runs/${runId}?token=${token}`)
  const data = await res.json()
  return data.data.status  // RUNNING | SUCCEEDED | FAILED | ABORTED
}

/** 단일 run 결과 데이터 조회 */
async function getRunResults(token: string, runId: string): Promise<ApifyAdItem[]> {
  const res = await fetch(
    `${BASE_URL}/actor-runs/${runId}/dataset/items?token=${token}&format=json`
  )
  return await res.json()
}
```

### 4-5. Upsert 로직 (중복 방지)

```typescript
async function upsertCompetitorAds(d1, items, brands, accountId) {
  let inserted = 0, updated = 0

  for (const item of items) {
    const brand = brands.find(b => b.keyword === item.keyword)
    if (!brand) continue

    const existing = await d1
      .select({ id: competitorAds.id })
      .from(competitorAds)
      .where(eq(competitorAds.libraryId, item.libraryID))
      .limit(1)

    if (existing.length > 0) {
      // 이미 존재 → lastSeenAt 갱신 + isActive/body 등 업데이트
      await d1.update(competitorAds)
        .set({
          lastSeenAt: new Date().toISOString(),
          isActive: item.isActive,
          body: item.body,           // 카피 변경 감지
          ctaLink: item.ctaLink,     // CTA 변경 감지
        })
        .where(eq(competitorAds.libraryId, item.libraryID))
      updated++
    } else {
      // 신규 → INSERT
      await d1.insert(competitorAds).values({
        libraryId: item.libraryID,
        brandId: brand.id,
        accountId,
        brandName: item.brand,
        brandImg: item.brandImg,
        body: item.body,
        ctaLink: item.ctaLink,
        platforms: JSON.stringify(item.platforms),
        images: JSON.stringify(item.images),
        videos: JSON.stringify(item.videos),
        mediaType: detectMediaType(item),
        adStartDate: item.startDate,
        isActive: item.isActive,
      })
      inserted++
    }
  }

  return { inserted, updated }
}
```

---

## 5. tRPC API

### 패키지: `packages/trpc/competitors/`

```
packages/trpc/competitors/
├── src/
│   └── router.ts
├── package.json
├── tsconfig.json
├── README.md
└── docs/
    └── api.md
```

### 프로시저 목록

```typescript
export const competitorsRouter = router({

  // ── 브랜드 관리 ──

  /** 경쟁 브랜드 목록 조회 */
  listBrands: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(...)
    // → competitorBrands WHERE accountId, ORDER BY displayName

  /** 경쟁 브랜드 등록 */
  addBrand: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      keyword: z.string().min(1).max(100),
      pageId: z.string().optional(),
      displayName: z.string().min(1).max(100),
      country: z.string().default('KR'),
      maxResults: z.number().min(1).max(200).default(50),
    }))
    .mutation(...)

  /** 경쟁 브랜드 수정 */
  updateBrand: protectedProcedure
    .input(z.object({
      id: z.number(),
      keyword: z.string().optional(),
      pageId: z.string().nullable().optional(),
      displayName: z.string().optional(),
      country: z.string().optional(),
      maxResults: z.number().min(1).max(200).optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(...)

  /** 경쟁 브랜드 삭제 */
  deleteBrand: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(...)

  // ── 광고 조회 ──

  /** 경쟁사 광고 목록 (갤러리) */
  listAds: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      brandId: z.number().optional(),        // 특정 브랜드 필터
      mediaType: z.enum(['all', 'image', 'video', 'carousel', 'text']).default('all'),
      activeOnly: z.boolean().default(true),
      dateStart: z.string().optional(),       // adStartDate 필터
      dateEnd: z.string().optional(),
      search: z.string().optional(),          // body 텍스트 검색
      limit: z.number().min(1).max(100).default(30),
      offset: z.number().default(0),
    }))
    .query(...)
    // → 페이지네이션 + 필터 + 정렬(최신순)

  /** 경쟁사 광고 상세 */
  getAd: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(...)

  // ── 통계/트렌드 ──

  /** 브랜드별 활성 광고 수 + 신규 소재 수 (최근 7일) */
  getBrandStats: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(...)
    // → 각 brand별: totalActive, newLast7d, avgLifespan

  /** 소재 트렌드: 일별 신규 광고 수 */
  getAdTrend: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      brandId: z.number().optional(),
      days: z.number().default(30),
    }))
    .query(...)
    // → [{ date, newAds, deactivated }]

  /** 소재 수명 분석 */
  getLifespanStats: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      brandId: z.number().optional(),
    }))
    .query(...)
    // → { avgDays, medianDays, maxDays, distribution: [{ range, count }] }
})
```

### app-router.ts 등록

```typescript
import { competitorsRouter } from '@egnis/trpc-competitors'

export const appRouter = router({
  // ... 기존 라우터
  competitors: competitorsRouter,
})
```

---

## 6. Web UI

### 6-1. 라우트 구조

```
/competitors              → 경쟁사 소재 갤러리 (메인)
/competitors/settings     → 경쟁 브랜드 등록/관리 (Apify Input 설정)
```

사이드바 메뉴 추가: **"경쟁사 모니터링"** (Manager+ 권한)

### 6-2. 경쟁 브랜드 설정 페이지 (`/competitors/settings`)

Apify의 Input 파라미터를 Web에서 설정하는 화면.

```
┌─────────────────────────────────────────────────────────┐
│  경쟁사 브랜드 관리                           [+ 추가]  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─ 브랜드 카드 ────────────────────────────────────┐  │
│  │  🔵 클룹소다          KR  |  활성  |  50개/회     │  │
│  │  키워드: 클룹소다                                 │  │
│  │  Page ID: 123456789                              │  │
│  │  마지막 수집: 2026.3.30 07:00  |  활성 광고 23개  │  │
│  │                              [수정]  [비활성화]   │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌─ 브랜드 카드 ────────────────────────────────────┐  │
│  │  🔵 XX음료             KR  |  활성  |  50개/회    │  │
│  │  키워드: XX음료                                   │  │
│  │  Page ID: -                                      │  │
│  │  마지막 수집: 2026.3.30 07:00  |  활성 광고 15개  │  │
│  │                              [수정]  [비활성화]   │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  💡 매일 오전 6시에 자동 수집됩니다.                     │
│  💡 Page ID를 입력하면 동명 브랜드 혼동을 방지합니다.   │
│  💡 Meta Ad Library에서 Page ID를 확인하세요.           │
└─────────────────────────────────────────────────────────┘
```

**브랜드 추가 다이얼로그:**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| 표시 이름 | text | O | UI에 보이는 이름 |
| 검색 키워드 | text | O | Apify `keywords[]`에 전달 |
| Facebook Page ID | text | - | Apify `pageIds[]`에 전달, 정확도 향상 |
| 국가 | select | O | 기본 KR, 드롭다운 (KR/US/JP/...) |
| 수집 개수 | number | O | 기본 50, 최대 200 |

### 6-3. 경쟁사 소재 갤러리 페이지 (`/competitors`)

```
┌─────────────────────────────────────────────────────────┐
│  경쟁사 모니터링                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ── 브랜드 필터 (칩) ──                                 │
│  [전체] [클룹소다 (23)] [XX음료 (15)] [YY건강 (8)]     │
│                                                         │
│  ── 필터 바 ──                                          │
│  미디어: [전체|영상|이미지]  상태: [활성|전체]           │
│  검색: [광고 카피 검색...]                               │
│                                                         │
│  ── 브랜드별 요약 카드 ──                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐                │
│  │ 클룹소다  │ │ XX음료   │ │ YY건강   │                │
│  │ 활성 23개 │ │ 활성 15개│ │ 활성 8개 │                │
│  │ 신규 +3   │ │ 신규 +1  │ │ 신규 0   │                │
│  │ 평균 14일 │ │ 평균 21일│ │ 평균 7일 │                │
│  └──────────┘ └──────────┘ └──────────┘                │
│                                                         │
│  ── 소재 그리드 (최신순) ──                              │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐          │
│  │ 🎬     │ │ 🖼️     │ │ 🎬     │ │ 🖼️     │          │
│  │ [thumb] │ │ [thumb] │ │ [thumb] │ │ [thumb] │          │
│  │         │ │         │ │         │ │         │          │
│  │클룹소다  │ │XX음료   │ │클룹소다  │ │YY건강   │          │
│  │3.28 시작│ │3.25 시작│ │3.20 시작│ │3.18 시작│          │
│  │FB, IG   │ │FB       │ │IG       │ │FB, IG   │          │
│  │ 활성    │ │ 활성    │ │ 활성    │ │ 종료    │          │
│  └────────┘ └────────┘ └────────┘ └────────┘          │
│                                                         │
│  ── 더보기 / 페이지네이션 ──                             │
└─────────────────────────────────────────────────────────┘
```

### 6-4. 소재 상세 패널 (사이드 드로어)

카드 클릭 시 오른쪽에서 슬라이드:

```
┌─────────────────────────────┐
│  클룹소다 광고 상세     [X] │
├─────────────────────────────┤
│                             │
│  [영상 플레이어 / 이미지]   │
│                             │
│  ── 광고 정보 ──            │
│  브랜드: 클룹소다            │
│  시작일: 2026.3.28          │
│  상태: 🟢 활성               │
│  플랫폼: Facebook, Instagram│
│  소재 수명: 3일째 운영 중    │
│                             │
│  ── 광고 카피 ──            │
│  "여름 한정! 제로 칼로리..." │
│                             │
│  ── CTA ──                  │
│  [랜딩 페이지 열기 →]       │
│  https://example.com/promo  │
│                             │
│  ── Meta Ad Library ──      │
│  [Ad Library에서 보기 →]    │
│                             │
└─────────────────────────────┘
```

### 6-5. 소재 트렌드 차트 (옵션)

갤러리 상단에 접이식 차트:

- X축: 일자 (최근 30일)
- Y축: 신규 소재 수 (막대) + 총 활성 소재 수 (라인)
- 브랜드별 색상 구분

---

## 7. 패키지 구조

### 신규 패키지

```
packages/
  core/
    competitors/          → @egnis/core-competitors
      src/
        index.ts          — barrel export
        types.ts          — ApifyInput, ApifyAdItem, PendingRun 타입
        apify-client.ts   — Apify REST API 호출 (startRun, getStatus, getResults)
        upsert.ts         — 중복 체크 + upsert + inactive 전환
      package.json
      tsconfig.json

  trpc/
    competitors/          → @egnis/trpc-competitors
      src/
        router.ts         — tRPC 프로시저
      package.json
      tsconfig.json
```

### 신규 파일 (기존 패키지)

```
packages/infra/d1/src/schema/
  competitor-brands.ts    — 스키마
  competitor-ads.ts       — 스키마
  index.ts                — export 추가

apps/collector/src/
  competitor-workflow.ts  — CompetitorAdWorkflow 클래스
  index.ts                — cron 케이스 추가 + Workflow export
  env.ts                  — COMPETITOR_AD_WORKFLOW 바인딩 추가

apps/web/src/routes/
  competitors.tsx          — 소재 갤러리 페이지
  competitors.settings.tsx — 브랜드 설정 페이지

apps/web/src/trpc/
  app-router.ts           — competitors 라우터 등록

apps/web/src/components/layout/
  DashboardLayout.tsx     — 사이드바 메뉴 추가
```

---

## 8. 구현 순서

### Phase 1: 백엔드 (D1 + Collector)

1. D1 스키마 생성 (`competitor-brands`, `competitor-ads`)
2. `drizzle-kit generate` → 마이그레이션 생성
3. `@egnis/core-competitors` 패키지: Apify 클라이언트 + 수집 job
4. Collector cron에 수집 job 등록
5. 로컬 테스트: 수동 트리거로 Apify 호출 → D1 적재 확인

### Phase 2: API (tRPC)

6. `@egnis/trpc-competitors` 패키지: 브랜드 CRUD + 광고 조회 프로시저
7. `app-router.ts`에 등록
8. 타입체크 + API 테스트

### Phase 3: Web UI

9. 경쟁 브랜드 설정 페이지 (`/competitors/settings`)
10. 경쟁사 소재 갤러리 페이지 (`/competitors`)
11. 소재 상세 패널
12. 사이드바 메뉴 추가
13. 브랜드별 통계 카드
14. (선택) 소재 트렌드 차트

### Phase 4: 알림 연동

15. 신규 소재 감지 시 Slack 알림 (기존 Slack 인프라 재사용)
16. "경쟁사 XX가 새 영상 N개 시작" 메시지

---

## 9. 비용 예측

| 시나리오 | 브랜드 수 | 수집/브랜드 | 일 비용 | 월 비용 |
|---------|----------|-----------|--------|--------|
| 소규모 | 3 | 50개 | ~$2.30 | ~$69 |
| 중규모 | 5 | 50개 | ~$3.80 | ~$114 |
| 대규모 | 10 | 100개 | ~$15.20 | ~$456 |

> 실행당 $0.02 + 광고당 $0.015 + 프록시 ~$0.30/회 기준

---

## 10. 검증 방법

1. **스키마**: `pnpm drizzle-kit generate` → 마이그레이션 정상 생성 확인
2. **Apify 연동**: Apify Console에서 수동 실행 → 결과 JSON 구조 확인
3. **수집 job**: `POST /competitor-collect` 엔드포인트로 수동 트리거 → D1 데이터 확인
4. **중복 방지**: 동일 job 2회 실행 → `competitor_ads` 레코드 수 불변, `lastSeenAt`만 갱신
5. **비활성 감지**: 수동으로 Apify 결과에서 1개 제거 → 해당 광고 `isActive=false` 확인
6. **타입체크**: `pnpm typecheck`
7. **UI**: `/competitors/settings`에서 브랜드 추가 → `/competitors`에서 소재 갤러리 확인

---

## 11. 구현 상태 (2026-03-31)

### Phase 1: 백엔드 (D1 + Collector) — ✅ 완료

| 항목 | 상태 | 비고 |
|------|------|------|
| D1 스키마 (`competitor_brands`) | ✅ | 기획 대비 변경: `sortBy/mediaType/activeStatus/startDate` 컬럼 제거 (수집 설정 고정) |
| D1 스키마 (`competitor_ads`) | ✅ | 기획 대비 추가: `r2_video_url`, `r2_poster_url` (R2 캐싱) |
| 마이그레이션 (0006, 0007, 0008) | ✅ | 로컬 + 리모트 적용 완료 |
| `@egnis/core-competitors` 패키지 | ✅ | `apify-client.ts`, `upsert.ts`, `types.ts` |
| `CompetitorAdWorkflow` | ✅ | 기획 대비 개선사항 아래 참조 |
| Collector cron 등록 (`0 21 * * *`) | ✅ | Daily 크론에서 자동 생성 |
| `APIFY_API_TOKEN` Worker Secret | ✅ | Cloudflare 대시보드에 등록 완료 |
| 로컬 + 리모트 테스트 | ✅ | 백필 166개 수집, Daily 77개 수집 (24 신규 + 53 업데이트) |

#### 기획 대비 변경/개선사항

| 항목 | 기획 | 실제 구현 |
|------|------|----------|
| Actor ID | `meta-ad-library-multi-search-scraper` | `juyeoppark/meta-ad-library-scraper` (자체 Actor) |
| 수집 설정 | 브랜드별 `sortBy/mediaType/activeStatus` 설정 가능 | **고정값**: `mediaType=video`, `activeStatus=all`, `sortBy=total_impressions` (영상 중심 수집) |
| `maxResults` 기본값 | 50 | **200** (최대 수집) |
| 백필/Daily 분리 | 없음 (항상 동일 설정) | **자동 판단**: 이력 0건 → 백필(200개, 전체), 이력 있음 → Daily(50개, 7일) |
| 수동 백필 API | 없음 | `POST /competitor-backfill` 추가 |
| R2 캐싱 | 없음 | 수집 후 영상/포스터를 R2에 업로드 (`competitor/{accountId}/video/{libraryId}.mp4`) |
| Slack 알림 | 성공/실패 모두 | **실패 시에만** (전체 Collector 정책 통일) |
| `event.payload` 방어 | 없음 | `event.payload?.backfill` optional chaining (3개 Workflow 모두) |

### Phase 2: API (tRPC) — ✅ 완료

| 항목 | 상태 | 비고 |
|------|------|------|
| `@egnis/trpc-competitors` 패키지 | ✅ | |
| 브랜드 CRUD (`listBrands`, `addBrand`, `updateBrand`, `deleteBrand`) | ✅ | `addBrand`에서 `sortBy/mediaType/activeStatus` 제거 (수집 설정 고정) |
| 광고 조회 (`listAds`, `getAd`) | ✅ | 필터: brandId, mediaType, activeOnly, dateRange, search + 페이지네이션 |
| 통계 (`getBrandStats`, `getAdTrend`) | ✅ | 브랜드별 활성/신규 수, 일별 트렌드 |
| `app-router.ts` 등록 | ✅ | `competitors: competitorsRouter` |
| 타입체크 | ✅ | 전체 통과 |

### Phase 3: Web UI — ❌ 미구현

| 항목 | 상태 |
|------|------|
| `/competitors/settings` 브랜드 설정 페이지 | ❌ |
| `/competitors` 소재 갤러리 페이지 | ❌ |
| 소재 상세 패널 (사이드 드로어) | ❌ |
| 사이드바 메뉴 추가 | ❌ |
| 브랜드별 통계 카드 | ❌ |
| 소재 트렌드 차트 | ❌ |

### Phase 4: 알림 연동 — ⚠️ 부분 완료

| 항목 | 상태 | 비고 |
|------|------|------|
| 수집 실패 시 Slack 알림 | ✅ | 실패 상세 (키워드별 에러) 포함 |
| 신규 소재 감지 시 Slack 알림 | ❌ | "경쟁사 XX가 새 영상 N개 시작" 미구현 |

### 검증 결과 (리모트)

| 검증 항목 | 결과 |
|----------|------|
| 스키마 마이그레이션 | ✅ 0006 + 0007 + 0008 적용 |
| Apify 연동 (백필) | ✅ 166개 수집, 17분 |
| Apify 연동 (Daily) | ✅ 77개 수집 (24 신규), 5분 |
| 중복 방지 | ✅ 2차 실행 시 INSERT 0, UPDATE 53 |
| 비활성 감지 | ✅ 롬앤 89개 inactive 전환 |
| R2 캐싱 | ✅ 164/166 영상 업로드 (99%) |
| 타입체크 | ✅ 전체 통과 |

### 리모트 데이터 현황

| 브랜드 | 총 광고 | active | inactive | R2 캐싱 |
|--------|--------|--------|----------|---------|
| romand 롬앤 | 139 | 50 | 89 | 137 |
| 너티퍼센트 NaughtyPercent | 27 | 27 | 0 | 27 |
