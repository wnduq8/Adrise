# 코드 리뷰 수정 계획

## 수정 대상 파일

| 파일 | 수정 항목 |
|------|----------|
| `packages/trpc/competitors/src/router.ts` | #1, #2, #5, #7, #8 |
| `apps/web/src/routes/competitors.tsx` | #3, #4, #6, #9, #10, #11 |

---

## CRITICAL

### #1. `deleteBrand` — favorites 고아 레코드 방지

**현재 코드** (router.ts:66-71):
```typescript
await ctx.d1.delete(competitorAds).where(eq(competitorAds.brandId, input.id))
await ctx.d1.delete(competitorBrands).where(eq(competitorBrands.id, input.id))
```

**문제**: `competitorAdFavorites`에 삭제된 광고의 adId가 남아 orphan 레코드 발생.

**수정**:
```typescript
// 1. 해당 브랜드의 광고 ID 조회
const adRows = await ctx.d1
  .select({ id: competitorAds.id })
  .from(competitorAds)
  .where(eq(competitorAds.brandId, input.id))

// 2. 즐겨찾기 삭제 (D1 100-param 청크)
const adIds = adRows.map(a => a.id)
for (let i = 0; i < adIds.length; i += 90) {
  await ctx.d1.delete(competitorAdFavorites)
    .where(inArray(competitorAdFavorites.adId, adIds.slice(i, i + 90)))
}

// 3. 광고 삭제
await ctx.d1.delete(competitorAds).where(eq(competitorAds.brandId, input.id))

// 4. 브랜드 삭제
await ctx.d1.delete(competitorBrands).where(eq(competitorBrands.id, input.id))
```

**테스트**:
- 브랜드에 광고 10개 + 즐겨찾기 3개 있는 상태에서 브랜드 삭제
- `SELECT COUNT(*) FROM competitor_ad_favorites WHERE ad_id IN (삭제된 광고 IDs)` → 0건 확인

---

### #2. `toggleFavorite` — 더블클릭 race condition

**현재 코드** (router.ts:203-232):
```typescript
const existing = await d1.select()... // check
if (existing.length > 0) { await d1.delete()... } // delete
else { await d1.insert()... } // insert → 동시 호출 시 duplicate!
```

**문제**: 두 요청이 동시에 "존재하지 않음"을 확인하고 둘 다 INSERT → unique 제약 위반.

**수정**: try/catch로 unique 위반을 잡아서 삭제로 폴백:
```typescript
toggleFavorite: protectedProcedure
  .input(z.object({ adId: z.number(), memo: z.string().optional() }))
  .mutation(async ({ ctx, input }) => {
    const userId = ctx.user!.userId

    // 먼저 삭제 시도
    const deleted = await ctx.d1
      .delete(competitorAdFavorites)
      .where(and(
        eq(competitorAdFavorites.adId, input.adId),
        eq(competitorAdFavorites.userId, userId),
      ))

    if (deleted.rowsAffected > 0) return { favorited: false }

    // 삭제할 게 없으면 추가
    const ad = await ctx.d1
      .select({ accountId: competitorAds.accountId })
      .from(competitorAds)
      .where(eq(competitorAds.id, input.adId))
      .limit(1)
    if (!ad[0]) throw new Error('Ad not found')

    try {
      await ctx.d1.insert(competitorAdFavorites).values({
        userId,
        adId: input.adId,
        accountId: ad[0].accountId,
        memo: input.memo ?? null,
      })
      return { favorited: true }
    } catch {
      // unique 제약 위반 시 이미 추가됨 → 삭제 (토글)
      await ctx.d1
        .delete(competitorAdFavorites)
        .where(and(
          eq(competitorAdFavorites.adId, input.adId),
          eq(competitorAdFavorites.userId, userId),
        ))
      return { favorited: false }
    }
  }),
```

**테스트**: 별 아이콘 빠르게 더블클릭 → 에러 없이 토글 동작 확인.

---

### #3. `handleCollect` setTimeout 메모리 누수

**현재 코드** (competitors.tsx:1613):
```typescript
setTimeout(() => {
  setCollectingBrands(...)
  queryClient.invalidateQueries(...)
}, 60_000)
```

**문제**: 컴포넌트 언마운트 후 60초 뒤 setState 호출 → React 경고 + 메모리 누수.

**수정**: `useRef`로 timer ID 관리 + cleanup:
```typescript
const collectTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())

// handleCollect 성공 시
const timer = setTimeout(() => {
  setCollectingBrands(prev => { ... })
  queryClient.invalidateQueries(...)
  collectTimers.current.delete(brandId)
}, 60_000)
collectTimers.current.set(brandId, timer)

// 컴포넌트 cleanup (useEffect return)
useEffect(() => {
  return () => {
    collectTimers.current.forEach(t => clearTimeout(t))
  }
}, [])
```

**테스트**: 수집 버튼 클릭 후 다른 탭으로 전환 → 콘솔에 React 경고 없는지 확인.

---

### #4. AdDetailDrawer `useMemo` 의존성 오류

**현재 코드** (competitors.tsx:1312-1338):
```typescript
const videoUrl = useMemo(() => {
  if (!ad) return null
  if (ad.r2VideoUrl) return ad.r2VideoUrl
  ...
}, [adId]) // eslint-disable-line — ad 내용 변경 시 stale!
```

**문제**: `adId`가 같은데 `ad` 객체 내용이 바뀌면 (예: r2VideoUrl 추가) 이전 값 유지.

**수정**: eslint-disable 제거하고 정확한 의존성 지정:
```typescript
const videoUrl = useMemo(() => {
  if (!ad) return null
  if (ad.r2VideoUrl) return ad.r2VideoUrl
  ...
}, [ad?.id, ad?.r2VideoUrl, ad?.videos])

const images = useMemo(() => {
  ...
}, [ad?.id, ad?.images])

const platforms = useMemo(() => {
  ...
}, [ad?.id, ad?.platforms])

const lifespan = useMemo(() => {
  ...
}, [ad?.id, ad?.adStartDate, ad?.becameInactiveAt])
```

**테스트**: Drawer 열린 상태에서 다른 광고 클릭 → 내용이 정확히 바뀌는지 확인.

---

## HIGH

### #5. `and()` 단일 조건 호환성

**수정** (router.ts:106):
```typescript
// 기존
.where(and(...conditions))

// 수정
.where(conditions.length > 1 ? and(...conditions) : conditions[0])
```

`listAds`의 conditions 배열에 적용. 최소 1개(accountId)는 항상 있으므로 빈 배열은 불가.

---

### #6. `invalidateQueries` 범위 축소

**현재**: `queryClient.invalidateQueries({queryKey: [["competitors"]]})`
모든 competitors 쿼리를 무효화 → 불필요한 listAds, getBrandStats 등 전체 재조회.

**수정**: mutation 별로 필요한 쿼리만 무효화:

| mutation | 무효화 대상 |
|----------|-----------|
| `addBrand` | `listBrands`, `getBrandStats` |
| `updateBrand` | `listBrands`, `getBrandStats` |
| `deleteBrand` | `listBrands`, `getBrandStats`, `listAds`, `checkFavorites` |
| `toggleFavorite` | `checkFavorites`, `listFavorites` |
| 수집 완료 | `getBrandStats`, `listAds` |

```typescript
// 예시
onSuccess: () => {
  queryClient.invalidateQueries({queryKey: [["competitors", "listBrands"]]})
  queryClient.invalidateQueries({queryKey: [["competitors", "getBrandStats"]]})
}
```

---

### #7. `getAdTrend` days 범위 검증

**수정** (router.ts:176):
```typescript
// 기존
days: z.number().default(30)

// 수정
days: z.number().min(1).max(365).default(30)
```

---

### #8. 중복 keyword 브랜드 등록 방지

**수정** (router.ts `addBrand`):
```typescript
addBrand: protectedProcedure
  .input(z.object({ ... }))
  .mutation(async ({ ctx, input }) => {
    // 중복 체크
    const existing = await ctx.d1
      .select({ id: competitorBrands.id })
      .from(competitorBrands)
      .where(and(
        eq(competitorBrands.accountId, input.accountId),
        eq(competitorBrands.keyword, input.keyword),
      ))
      .limit(1)

    if (existing.length > 0) {
      throw new TRPCError({ code: 'CONFLICT', message: '이미 등록된 키워드입니다' })
    }

    return ctx.d1.insert(competitorBrands).values({ ... })
  }),
```

**테스트**: 동일 키워드로 브랜드 2번 추가 시도 → 두 번째에서 에러 반환 확인.

---

## MEDIUM

### #9. `any` 타입 정리

`competitors.tsx`에서 11곳의 `any`를 tRPC 추론 타입으로 교체:

```typescript
// tRPC 추론 타입 사용
type CompetitorAd = Awaited<ReturnType<typeof trpc.competitors.listAds.query>>['items'][number]
```

또는 `@adrise/infra-d1`에서 export된 `CompetitorAd` 타입을 import.

---

### #10. `checkFavorites` 누적 전체 adIds 반복 전송

**현재**: 스크롤할 때마다 누적된 전체 adIds (30→60→90...) 전송.

**수정**: 마지막 페이지의 adIds만 전송하고 결과를 클라이언트에서 누적:
```typescript
// 현재 페이지 ads만 체크
const newAdIds = useMemo(() => {
  const checked = new Set(prevCheckedRef.current)
  return allAds.filter(a => !checked.has(a.id)).map(a => a.id)
}, [allAds])

const favCheckQuery = useQuery({
  ...trpc.competitors.checkFavorites.queryOptions({adIds: newAdIds}),
  enabled: newAdIds.length > 0,
})

// 결과 누적
useEffect(() => {
  if (favCheckQuery.data) {
    setFavoriteSet(prev => {
      const next = new Set(prev)
      for (const id of favCheckQuery.data) next.add(id)
      return next
    })
  }
}, [favCheckQuery.data])
```

---

### #11. `handleFullscreenChange` setTimeout 클린업

**수정**: #3과 동일 패턴으로 `useRef` + `useEffect` cleanup:
```typescript
const skipTimerRef = useRef<ReturnType<typeof setTimeout>>()

const handleFullscreenChange = useCallback((open: boolean) => {
  setSkipClick(true)
  if (!open) {
    skipTimerRef.current = setTimeout(() => setSkipClick(false), 500)
  }
}, [])

useEffect(() => {
  return () => {
    if (skipTimerRef.current) clearTimeout(skipTimerRef.current)
  }
}, [])
```

---

## 테스트 계획

### 로컬 테스트 체크리스트

**경쟁사 광고 갤러리 (Tab 0)**:
- [ ] 전체 브랜드 표시 → 모든 광고 로드
- [ ] 단일 브랜드 클릭 → 해당 브랜드만 필터
- [ ] 다중 브랜드 선택 → 선택된 브랜드만 필터
- [ ] 모든 브랜드 선택 → 전체와 동일
- [ ] 미디어 타입 필터 (영상/이미지) → 정확한 필터
- [ ] 활성만 토글 → 활성/전체 전환
- [ ] 검색어 입력 → 카피 기반 검색
- [ ] 정렬 변경 (최신/오래된) → 순서 변경
- [ ] 필터 변경 시 스크롤 리셋 확인
- [ ] 더보기 → 다음 30개 로드
- [ ] 즐겨찾기 별 클릭 → 토글 동작
- [ ] 빠른 더블클릭 → 에러 없음

**즐겨찾기 (Tab 1)**:
- [ ] 즐겨찾기한 광고만 표시
- [ ] 즐겨찾기 해제 → 목록에서 제거

**브랜드 설정 (Tab 2)**:
- [ ] 브랜드 추가 → 테이블에 표시
- [ ] 동일 키워드 추가 시도 → 에러 메시지
- [ ] 브랜드 수정 → 값 변경 확인
- [ ] 브랜드 삭제 → 광고 + 즐겨찾기 모두 삭제 확인
- [ ] 수집 버튼 → 프록시 호출 (로컬에서는 502 예상)

**상세 패널 (Drawer)**:
- [ ] 카드 클릭 → Drawer 열림
- [ ] 영상 재생
- [ ] 공유 버튼 → 링크 복사
- [ ] 즐겨찾기 버튼 → 토글
- [ ] 다른 카드 클릭 → 내용 정확히 변경 (#4 수정 확인)

**전체화면 모달**:
- [ ] 전체보기 클릭 → 모달 영상 재생
- [ ] 모달 닫기 → Drawer 안 열림 (#3 수정 확인)
- [ ] 탭 전환 후 돌아와도 React 경고 없음 (#3, #11 수정 확인)

**DB 검증 (sqlite3)**:
```sql
-- #1 검증: 브랜드 삭제 후 orphan 확인
SELECT COUNT(*) FROM competitor_ad_favorites
WHERE ad_id NOT IN (SELECT id FROM competitor_ads);
-- → 0이어야 함

-- #2 검증: 즐겨찾기 unique 제약
SELECT ad_id, user_id, COUNT(*)
FROM competitor_ad_favorites
GROUP BY ad_id, user_id
HAVING COUNT(*) > 1;
-- → 0건이어야 함
```
