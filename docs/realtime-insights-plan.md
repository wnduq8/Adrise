# 실시간 Ad 레벨 Insights 수집 계획

## 배경

현재 대시보드에서 "오늘" 선택 시 `today_spend` 기반의 캠페인 합산 KPI(노출/클릭/지출)만 표시 가능하고, 소재별 상세 분석(캐러셀, 테이블, 산점도)은 제공하지 못함. 이유는 `daily_insights`의 ad 레벨 데이터가 1일 1회(KST 06시) 크론잡으로만 수집되기 때문.

## 목표

- "오늘" 선택 시에도 소재별(ad 레벨) 성과 데이터를 대시보드에서 확인 가능하게 만들기
- Meta API rate limit(앱 사용량 75%/90% 임계값)에 걸리지 않도록 안전한 수집 전략 적용

---

## 현재 구조

### 크론잡 3개 (`apps/collector/wrangler.jsonc`)

| 크론 | 주기 | 용도 |
|------|------|------|
| `0 21 * * *` (KST 06시) | 1일 1회 | Workflow 트리거 → ad-objects + insights(D-2~D-1) + breakdowns |
| `*/15 * * * *` | 15분 | `today_spend` — 캠페인 레벨 5개 필드만 (spend, impressions, clicks, campaign_id, campaign_name) |
| `5 15 * * *` (KST 00:05) | 1일 1회 | `today_spend` 테이블 초기화 |

### 데이터 비교

| | today_spend | daily_insights |
|---|---|---|
| 수집 주기 | 15분 | 1일 1회 |
| 레벨 | campaign | campaign, adset, ad |
| 필드 수 | 5개 | 45개+ |
| API 호출 수/계정 | 1회 (campaign 레벨) | 3회 (campaign + adset + ad) |
| 소재별 분석 가능 | 불가 | 가능 |

### Rate Limit 현황 (`packages/core/meta-ads/src/client.ts`)

- Meta X-App-Usage 헤더 기반 단계적 쓰로틀 적용 중
- 75% → 30초 대기, 90% → 60초 대기
- 비재시도 에러 코드 필터링 (code 100, 105, 190 등)

---

## 구현 계획

### 1. 새 크론잡 추가: `realtime-insights-fetch`

**주기:** `*/30 * * * *` (30분마다)

**동작:**
1. `meta_ad_accounts`에서 `is_active = true`인 계정 조회
2. 계정별 순차 처리 (병렬 X)
3. 각 계정마다 ad 레벨 인사이트만 수집 (campaign/adset 제외 — 이미 daily로 충분)
4. time_range: 오늘 (`{ since: today, until: today }`)
5. 기존 `daily_insights` 테이블에 upsert (동일 composite key)

### 2. 중복 수집 방지 (백필 skip)

`daily_insights`의 unique 인덱스가 `(account_id, campaign_id, adset_id, ad_id, date_start, level)`이므로, `onConflictDoUpdate`로 이미 존재하면 최신 값으로 갱신됩니다. 추가적인 skip 로직 불필요 — upsert가 자연스럽게 처리.

단, **KV 기반 마지막 수집 시간 체크** 추가:
- Key: `realtime-insights-last:{accountId}`
- 30분 이내에 수집 완료된 계정은 skip
- 크론잡 주기와 겹치는 실행 방지

### 3. Rate Limit 방지 전략

```
계정 간: 순차 처리 (한 계정 완료 후 다음 계정)
페이지 간: 기존 MetaClient의 fetchAllPages가 pagination 자동 처리
레벨 간: ad 레벨만 (1회 호출/계정)
호출 후: 1~2초 sleep (API 응답 후 다음 호출까지)
쓰로틀: 기존 X-App-Usage 헤더 기반 단계적 대기 유지
```

**예상 API 호출량 (계정 1개 기준):**
- ad 레벨 1회 × pagination (500개/페이지)
- 활성 광고 ~100개 기준 → 1페이지 = 1 API 호출
- 30분 주기 → 시간당 2회
- 4계정 × 2회/시간 = 시간당 8 API 호출 (rate limit 여유 충분)

### 4. 수집 필드 최적화

실시간 수집은 전체 45개 필드 중 대시보드에 필요한 핵심 필드만 요청하여 응답 크기 최소화:

```
REALTIME_INSIGHT_FIELDS = [
  'account_id',
  'campaign_id',
  'adset_id',
  'ad_id',
  'impressions',
  'reach',
  'clicks',
  'inline_link_clicks',
  'spend',
  'cpc',
  'cpm',
  'ctr',
  'actions',
  'action_values',
  'purchase_roas',
  'video_play_actions',
  'video_p25_watched_actions',
  'video_p50_watched_actions',
  'video_p75_watched_actions',
  'video_p100_watched_actions',
  'video_avg_time_watched_actions'
]
```

21개 필드 (기존 45개 대비 53% 감소)

---

## 구현 파일

### 신규 파일

| 파일 | 설명 |
|------|------|
| `packages/core/meta-ads/src/jobs/realtime-insights-fetch.ts` | 실시간 ad 레벨 인사이트 수집 job |

### 수정 파일

| 파일 | 변경 내용 |
|------|-----------|
| `apps/collector/wrangler.jsonc` | 크론 `*/30 * * * *` 추가 |
| `apps/collector/src/index.ts` | 새 크론 핸들러 등록 |
| `apps/web/src/routes/dashboard.tsx` | "오늘" 선택 시 `listAllAds(today, today)` 호출하도록 변경 (TodayNotice 제거) |

---

## 새 Job 구현 상세

### `realtime-insights-fetch.ts` 핵심 로직

```typescript
async function fetchRealtimeInsights(deps, accountId) {
  // 1. KV에서 마지막 수집 시간 확인
  const lastSync = await deps.kv.get(`realtime-insights-last:${accountId}`)
  if (lastSync && Date.now() - Number(lastSync) < 25 * 60 * 1000) {
    return 0 // 25분 이내 수집 완료 → skip
  }

  // 2. 오늘 날짜로 ad 레벨 인사이트 수집
  const today = dayjs().format('YYYY-MM-DD')
  const timeRange = JSON.stringify({ since: today, until: today })

  const rows = await client.fetchAllPages(
    `/act_${accountId}/insights`,
    {
      fields: REALTIME_INSIGHT_FIELDS,
      level: 'ad',
      time_range: timeRange,
      time_increment: '1',
      filtering: ACTIVE_CAMPAIGN_FILTER,
      limit: '500'
    }
  )

  // 3. D1 upsert (기존 daily_insights 테이블 사용)
  for (const row of rows) {
    await deps.d1.insert(dailyInsights).values(mapInsightRow(row, 'ad', now))
      .onConflictDoUpdate({ ... })

    // 4. 호출 간 sleep (batch 50건마다 1초)
    if (processed % 50 === 0) await sleep(1000)
  }

  // 5. KV에 마지막 수집 시간 기록
  await deps.kv.put(`realtime-insights-last:${accountId}`, String(Date.now()))

  return processed
}
```

### 계정 간 순차 처리 + sleep

```typescript
for (const account of activeAccounts) {
  await fetchRealtimeInsights(deps, account.accountId)
  await sleep(2000) // 계정 간 2초 대기
}
```

---

## 대시보드 변경

실시간 인사이트 수집이 적용되면:

| 기간 선택 | 현재 | 변경 후 |
|-----------|------|---------|
| 오늘 | KPI만 표시, 나머지 "기간을 선택해주세요" | 모든 영역 정상 표시 (30분 주기 데이터) |
| 어제~30일 | 정상 | 변경 없음 |

`dashboard.tsx`에서 `isToday` 분기와 `TodayNotice` 컴포넌트를 제거하고, "오늘"도 다른 기간과 동일하게 `getDailyTrend` + `listAllAds`로 처리.

---

## 크론잡 최종 구성

| 크론 | 주기 | 용도 |
|------|------|------|
| `0 21 * * *` | KST 06시 | 전체 Workflow (ad-objects + 전체 insights D-2~D-1 + breakdowns) |
| `*/30 * * * *` | 30분 | **[신규]** 실시간 ad 레벨 인사이트 (오늘, 핵심 필드만) |
| `*/15 * * * *` | 15분 | today_spend (캠페인 합산 — 예산 페이지용) |
| `5 15 * * *` | KST 00:05 | today_spend 테이블 초기화 |

---

## Rate Limit 안전성 분석

**Meta Marketing API rate limit:** 앱 사용량(App Usage) 기반, 1시간 슬라이딩 윈도우

| 수집 작업 | 호출 수/시간 (계정 1개) | 비고 |
|-----------|------------------------|------|
| today_spend | 4회 (15분 × 4) | campaign 레벨, 가벼움 |
| realtime-insights | 2회 (30분 × 2) | ad 레벨, 21개 필드 |
| daily workflow | 별도 시간대 (KST 06시) | 겹치지 않음 |
| **합계** | **~6회/시간** | Meta 제한 대비 매우 여유 |

활성 계정 4개 기준: 24 API 호출/시간 → rate limit 대비 5% 미만 사용

---

## 리스크 및 주의사항

1. **Meta 인사이트 지연**: 오늘 데이터는 Meta에서 실시간이 아닌 ~15분 지연 제공. 대시보드에 "약 30분 전 기준" 안내 문구 필요
2. **자정 전후**: today_spend 초기화(KST 00:05)와 realtime-insights가 겹칠 수 있음. KV 체크로 자연스럽게 해결
3. **비활성 계정**: `is_active = true` 필터로 불필요한 API 호출 방지
4. **대량 광고 계정**: 활성 광고 1,000개+ 계정은 pagination으로 2~3 API 호출. sleep 포함 시 ~10초. 30분 주기 내 충분

---

## 구현 순서

1. `realtime-insights-fetch.ts` 작성
2. `collector/src/index.ts`에 크론 핸들러 등록
3. `wrangler.jsonc`에 `*/30 * * * *` 크론 추가
4. 로컬 테스트 (수동 실행으로 오늘 데이터 수집 확인)
5. `dashboard.tsx`에서 TodayNotice 제거, "오늘"도 동일 쿼리 사용
6. 배포 후 리모트 D1에서 30분 후 오늘 데이터 확인
