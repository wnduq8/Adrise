# 버그 수정 리포트 — Collector Job 테스트 (2026-03-25)

## 테스트 환경

- 로컬 D1 (miniflare)
- 활성 계정: `1462607070849777` ([음료] 클룹 애사비 광고계정)
- collector Worker: `pnpm dev:collector` → `http://localhost:8791`

---

## BUG-001: ad-objects-sync FK 에러로 계정 전체 수집 중단

### 에러 메시지

```
[meta-ad-objects-sync] Account 1462607070849777 failed: D1_ERROR: FOREIGN KEY constraint failed: SQLITE_CONSTRAINT
```

### 위치

`packages/core/meta-ads/src/jobs/ad-objects-sync.ts` — 2-3단계 (Ads insert)

### 원인

1. Meta API에서 `effective_status=ACTIVE,PAUSED` 필터로 ads를 조회
2. 가져온 ad의 `campaign_id` 또는 `adset_id`에 해당하는 campaign/adset이 Meta에서는 DELETED 상태
3. DELETED 캠페인/광고세트는 campaigns/adsets 조회 시 필터링에서 제외되어 D1에 없음
4. D1은 FK를 항상 강제 (PRAGMA foreign_keys = ON, 비활성화 불가)
5. 존재하지 않는 campaign_id/adset_id를 참조하는 ad insert → FK 에러
6. 계정별 try-catch에 걸려서 **해당 계정의 나머지 ads/creatives 수집이 전부 중단**

### 영향

- 해당 계정에서 FK 에러 발생 이전까지 처리된 campaigns(187), adsets(497)는 정상 저장
- FK 에러 이후의 ads, creatives는 전부 누락
- 다른 계정에는 영향 없음 (계정별 try-catch로 격리됨)

### 수정 방안

**파일:** `packages/core/meta-ads/src/jobs/ad-objects-sync.ts`

ads insert 루프 내부에 개별 try-catch 추가. FK 에러 시 해당 ad만 스킵하고 나머지 계속 진행.

**변경 전 (현재 코드, 약 130~202행):**
```typescript
for (const ad of rawAds) {
  const creativeId = ad.creative?.id ?? null
  if (creativeId) creativeIds.add(creativeId)

  await deps.d1.insert(ads).values({
    // ...
  }).onConflictDoUpdate({
    // ...
  })
  processed++
}
```

**변경 후:**
```typescript
for (const ad of rawAds) {
  try {
    const creativeId = ad.creative?.id ?? null
    if (creativeId) creativeIds.add(creativeId)

    await deps.d1.insert(ads).values({
      adId: ad.id,
      adsetId: ad.adset_id,
      campaignId: ad.campaign_id,
      accountId: ad.account_id,
      name: ad.name,
      status: ad.status,
      effectiveStatus: ad.effective_status,
      creativeId,
      createdTime: ad.created_time,
      updatedTime: ad.updated_time,
      syncedAt: now,
    }).onConflictDoUpdate({
      target: ads.adId,
      set: {
        name: ad.name, status: ad.status, effectiveStatus: ad.effective_status,
        creativeId, updatedTime: ad.updated_time, syncedAt: now,
      },
    })
    processed++
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.warn(`[meta-ad-objects-sync] Ad ${ad.id} skipped: ${msg}`)
  }
}
```

### 검증 방법

1. collector 재시작
2. `curl "http://localhost:$PORT/cdn-cgi/handler/scheduled?cron=0+18+*+*+*"`
3. 로그에서 `Ad xxx skipped: FOREIGN KEY` 경고는 나오되, `Account xxx failed`는 나오지 않아야 함
4. `SELECT COUNT(*) FROM ads WHERE account_id='1462607070849777'` — 대부분 정상 저장

---

## BUG-002: ad_creatives 0건 — BUG-001의 연쇄 영향

### 에러

에러 메시지 없음. creatives 수집 단계에 도달하지 못함.

### 위치

`packages/core/meta-ads/src/jobs/ad-objects-sync.ts` — 2-4단계 (Creatives 개별 조회)

### 원인

BUG-001에서 ads insert 중 FK 에러 발생 → 계정별 try-catch에 걸림 → creatives 수집 루프(2-4단계)에 도달하지 못함. `creativeIds` Set에 값이 쌓이더라도 catch로 빠져나가면서 실행되지 않음.

### 영향

- `ad_creatives` 테이블 0건
- ads 테이블에 `creative_id`는 저장되어 있으나 참조 대상이 없음

### 수정 방안

BUG-001 수정으로 자동 해결. ads insert를 개별 try-catch로 감싸면 FK 에러가 있는 ad만 스킵하고, 정상 ad의 creative_id는 `creativeIds` Set에 추가됨. 이후 2-4단계 creatives 개별 조회가 정상 실행.

### 검증 방법

1. BUG-001 수정 후 재테스트
2. `SELECT COUNT(*) FROM ad_creatives` — 0보다 커야 함
3. `SELECT COUNT(asset_feed_spec) as has_feed, COUNT(object_story_spec) as has_story FROM ad_creatives` — 값 존재 확인

---

## 테스트 결과 요약 (Step 1~4)

| Step | Job | 건수 | 상태 | 비고 |
|------|-----|------|------|------|
| 1 | meta-account-discover | 4 | ✅ | |
| 1 | meta-account-sync | 1 | ✅ | is_active=true 계정만 |
| 1 | meta-ad-objects-sync | 801 | ⚠️ | campaigns 187, adsets 497, ads 117, creatives 0 |
| 2 | meta-insights-fetch | 169 | ✅ | campaign/adset/ad 3레벨 |
| 3 | meta-breakdowns-fetch | 1,533 | ✅ | age_gender/publisher_platform/platform_position/country |
| 4 | meta-today-spend | 9 | ✅ | daily_budget, spend_ratio 정상 계산 |

### 정상 확인된 항목

- today_spend의 `daily_budget`, `budget_remaining`, `spend_ratio` — campaigns 테이블 JOIN 정상
- insights의 `cost_per_outbound_click`, `results`, `cost_per_result` — INSIGHT_FIELDS 추가 반영
- breakdowns 4개 조합 모두 정상 수집

### 수정 완료 항목

| 버그 | 심각도 | 수정 파일 | 상태 |
|------|--------|-----------|------|
| BUG-001 | HIGH | `packages/core/meta-ads/src/jobs/ad-objects-sync.ts` | ✅ 수정 완료 |
| BUG-002 | HIGH | BUG-001 수정으로 자동 해결 | ✅ 해결 |

---

## 2차 테스트 결과 (BUG-001 수정 후)

| 테이블 | 1차 | 2차 | 상태 |
|--------|-----|-----|------|
| meta_ad_accounts | 4 | 4 | ✅ |
| campaigns | 187 | 187 | ✅ |
| adsets | 497 | 497 | ✅ |
| ads | 117 | 2,501 | ✅ 대폭 증가 (FK 에러 ad만 스킵) |
| ad_creatives | 0 | 1,951+ (진행중) | ✅ 0건 → 정상 수집 |
| daily_insights | 169 | 169 | ✅ |
| daily_insights_breakdowns | 1,533 | 1,533 | ✅ |
| today_spend | 9 | 9 | ✅ |

### 필드 검증

| 필드 | 결과 |
|------|------|
| ad_creatives.asset_feed_spec | 70건 NOT NULL ✅ |
| ad_creatives.object_story_spec | 752건+ NOT NULL ✅ |
| daily_insights.cost_per_outbound_click | 126건 NOT NULL ✅ |
| daily_insights.results | 146건 NOT NULL ✅ |
| today_spend.daily_budget | 정상 ✅ |
| today_spend.spend_ratio | 정상 계산 ✅ |

---

## PERF-001: Creative 개별 조회 성능 이슈

### 현상

ad-objects-sync에서 creative를 1건씩 개별 API 호출 (`GET /{creative_id}?fields=...`).
광고 2,500건 → unique creative ~2,000건 → 개별 fetch 2,000회 → 약 5~10분 소요.

### 위치

`packages/core/meta-ads/src/jobs/ad-objects-sync.ts` — 2-4단계 (Creatives 개별 조회 루프)

### 원인

원래 Field Expansion (`creative{id,name,body,...}`)을 사용했으나 데이터가 많은 계정에서 error 1 발생.
대안으로 creative를 1건씩 개별 조회하도록 변경했으나, 건수가 많으면 느림.

### 수정 방안 (향후)

1. **배치 조회**: `/act_{id}/adcreatives?ids={id1},{id2},...` 최대 50건씩 묶어서 호출
2. **병렬 호출**: `Promise.allSettled()` 로 동시에 5~10건 호출 (rate limit 주의)
3. **변경분만 수집**: KV에 마지막 수집 시점 저장, updated_time 기준으로 변경된 creative만 조회

### 심각도

MEDIUM — 기능은 정상, 수집 시간만 길어짐. Workers 15분 CPU 제한 내 완료 가능.
