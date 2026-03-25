# Rate Limit 원인 분석 및 수정 계획

## 원인

### ad-objects-sync의 creative 배치 조회가 API 호출을 대량 발생

| 단계 | API 호출 수 | 설명 |
|------|------------|------|
| campaigns 조회 | ~1 | fetchAllPages 1회 |
| adsets 조회 | ~1 | fetchAllPages 1회 |
| ads 조회 | ~3 | 2,501건 / limit 500 |
| **creative 배치 조회** | **~225** | **4,503건 / 20건 배치 = 225 API 호출** |
| **합계 (1회 실행)** | **~230** | |

Meta API rate limit: 앱 단위 200 calls/hour.
→ creative 배치 조회만으로 rate limit 초과.

### 추가 문제

1. **creative에는 updatedTime이 없어서 증분 스킵 불가** → 매 실행마다 4,503건 전체 조회
2. **배치 크기 20이 너무 작음** → API 호출 횟수 증가
3. **throttle 대기 5초가 너무 짧음** → rate limit 도달 후 즉시 재호출
4. **배치 간 딜레이 없음** → 연속 호출로 burst

---

## 수정 계획

### FIX-1: creative 신규분만 조회 (가장 큰 효과)

**파일:** `packages/core/meta-ads/src/jobs/ad-objects-sync.ts`

현재: ads에서 수집한 모든 creative_id를 배치 조회 (4,503건)
변경: DB에 이미 있는 creative_id를 제외하고 신규분만 조회

```typescript
// 기존 creative_id에서 DB에 없는 것만 필터
const existingCreatives = await deps.d1
  .select({ creativeId: adCreatives.creativeId })
  .from(adCreatives)
  .where(eq(adCreatives.accountId, accountId))
const existingSet = new Set(existingCreatives.map(c => c.creativeId))

const newCreativeIds = creativeIdArray.filter(id => !existingSet.has(id))
// 신규만 배치 조회
```

예상 효과: 첫 백필 후 → 신규 creative만 (~10-50건) → API 호출 1~3회

### FIX-2: 배치 크기 20 → 50 증가

**파일:** `packages/core/meta-ads/src/jobs/ad-objects-sync.ts`

```typescript
const CREATIVE_BATCH_SIZE = 50  // 20 → 50
```

신규분만 조회 + 배치 50 → 대부분 API 1~2회로 충분.

### FIX-3: throttle 단계적 대기 + 배치 간 딜레이

**파일:** `packages/core/meta-ads/src/client.ts`

```typescript
// 변경 전
const THROTTLE_THRESHOLD = 75
const THROTTLE_DELAY_MS = 5_000

// 변경 후: 단계적 대기
if (maxUsage > 90) {
  await sleep(60_000)  // 90% 초과: 1분 대기
} else if (maxUsage > 75) {
  await sleep(30_000)  // 75% 초과: 30초 대기
}
```

**파일:** `packages/core/meta-ads/src/jobs/ad-objects-sync.ts`

```typescript
// 배치 간 1초 딜레이 추가
for (let i = 0; i < newCreativeIds.length; i += CREATIVE_BATCH_SIZE) {
  if (i > 0) await new Promise(r => setTimeout(r, 1000))  // 1초 딜레이
  // ... batch fetch
}
```

---

## 예상 효과

| 항목 | 현재 | 수정 후 |
|------|------|---------|
| creative API 호출 | ~225회 (전체) | ~1-3회 (신규분만) |
| 배치 크기 | 20 | 50 |
| throttle 대기 | 5초 (고정) | 30~60초 (단계적) |
| 배치 간 딜레이 | 없음 | 1초 |
| **총 API 호출** | **~230** | **~10** |

---

## 수정 대상 파일

| 파일 | 수정 |
|------|------|
| `packages/core/meta-ads/src/jobs/ad-objects-sync.ts` | FIX-1 (신규분만), FIX-2 (배치 50) |
| `packages/core/meta-ads/src/client.ts` | FIX-3 (단계적 throttle) |
