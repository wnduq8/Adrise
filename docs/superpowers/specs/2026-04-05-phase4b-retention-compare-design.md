# Phase 4b: 시청 잔존율 라인 차트 + A/B 소재 비교 설계

> **작성일**: 2026-04-05
> **범위**: RetentionChart (라인 차트) + CreativeCompare (A/B 비교)
> **전제**: Phase 4a 완료 (영상 중심 대시보드, CreativeDetailPanel 존재)

---

## 1. RetentionChart — 시청 잔존율 라인 차트

### 위치

신규: `apps/web/src/components/creative/RetentionChart.tsx`

### 인터페이스

```typescript
interface RetentionChartProps {
  videoPlays: number | null
  videoP25: number | null
  videoP50: number | null
  videoP75: number | null
  videoP100: number | null
  videoLength?: number | null  // 초 단위
}
```

### 차트 사양

- 타입: ECharts smooth line + gradient area fill
- X축: ["시작", "25%", "50%", "75%", "완료"] — 영상 길이 있으면 시간 표시 ("25% (15초)")
- Y축: 잔존율 % (0~100%)
- 데이터: [100%, P25/plays*100, P50/plays*100, P75/plays*100, P100/plays*100]
- 색상: 시안 (#22D3EE) 라인 + 그라데이션 area fill
- 각 포인트에 % 라벨 (series label)
- 높이: 200px

### CreativeDetailPanel 변경

기존 "영상 시청 퍼널" (funnel chart) + "시청 구간별 잔존율" (horizontal bar chart) 2개 섹션을 **RetentionChart 1개**로 교체.

---

## 2. CreativeCompare — A/B 소재 비교

### 위치

신규: `apps/web/src/components/creative/CreativeCompare.tsx`

### UX 플로우

1. CreativeDetailPanel 상단에 "다른 소재와 비교" 버튼
2. 클릭 → 비교 대상 선택 드롭다운 (현재 로드된 allAds 목록에서)
3. 선택 완료 → 사이드바이사이드 비교 UI 표시

### 인터페이스

```typescript
interface CompareItem {
  id: string
  name: string
  thumbnailUrl: string
  type: 'video' | 'image'
  impressions: number
  ctr: number
  cpc: number
  cpm: number
  roas: number
  conversions: number
  spend: number
}

interface CreativeCompareProps {
  itemA: CompareItem
  itemB: CompareItem
  onClose: () => void
}
```

### 비교 UI

- 2열 레이아웃 (각 소재 썸네일 + 지표)
- 각 지표에 수평 바 (상대 비교 — 더 높은 쪽이 100%)
- 지표: CTR, CPC, CPM, ROAS, 전환수, 지출
- "승리" 표시: 더 나은 쪽에 시안 하이라이트

### CreativeDetailPanel 변경

- 상단에 "비교" 버튼 추가
- 비교 모드 진입 시 비교 대상 선택 UI (간단한 Select 드롭다운)
- 선택 후 CreativeCompare 렌더링 (패널 내부)

---

## 3. 수정 파일

| 파일 | 변경 |
|------|------|
| 신규: `apps/web/src/components/creative/RetentionChart.tsx` | 잔존율 라인 차트 |
| 신규: `apps/web/src/components/creative/CreativeCompare.tsx` | A/B 비교 |
| `apps/web/src/components/creative/CreativeDetailPanel.tsx` | 퍼널+바 → RetentionChart, 비교 버튼+UI 추가 |
| `apps/web/src/routes/dashboard.tsx` | allAds를 DetailPanel에 전달 (비교 대상 목록용) |
