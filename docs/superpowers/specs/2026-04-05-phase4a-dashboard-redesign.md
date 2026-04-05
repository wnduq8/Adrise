# Phase 4a: 대시보드 재구성 + 소재 카드 그리드 설계

> **작성일**: 2026-04-05
> **범위**: 대시보드 레이아웃 영상 중심 재구성, KPI 서머리 바, 소재 카드 그리드
> **전제**: Phase 3 완료 (Premium Dark 테마, 시안 팔레트)

---

## 1. 대시보드 레이아웃

### 현재 → 변경

| 순서 | 현재 | 변경 후 |
|------|------|---------|
| 1 | FunnelBanner | **KpiSummaryBar** (지출, 매출, ROAS, 전환수) |
| 2 | KPI 10개 그리드 | **Top 소재 캐러셀 + 일별 추이 차트** (2단) |
| 3 | 소재 캐러셀 | **소재 카드 그리드** (전체 소재) |
| 4 | CTR 추이 + 산점도 | (제거) |
| 5 | 소재 테이블 | (제거, 카드 그리드로 대체) |

### 제거 항목

- `FunnelBanner` import + 렌더링
- KPI 10개 그리드 섹션
- CTR 추이 차트 + ScatterChart 2단 섹션
- `CreativeTable` import + 렌더링

### 유지 항목

- `CreativeCarousel` (Top 소재, 위치 변경)
- `CreativeDetailPanel` (오른쪽 드로어)
- 날짜 범위 선택기 + 헤더
- `HoverVideoThumbnail` (카드 그리드에서 재사용)

---

## 2. KpiSummaryBar (신규 컴포넌트)

### 위치

`apps/web/src/components/common/KpiSummaryBar.tsx`

### 인터페이스

```typescript
interface KpiSummaryItem {
  label: string
  value: string
  change?: number
  positiveIsGood?: boolean
}

interface KpiSummaryBarProps {
  items: KpiSummaryItem[]
}
```

### 레이아웃

- Card 1개 안에 4개 지표 수평 배치
- 각 지표: label (0.6875rem, secondary) + value (1.25rem, bold) + change (▲/▼ %)
- divider로 구분
- 반응형: md+ 수평 1줄, xs/sm 2x2 그리드

---

## 3. 일별 추이 차트

### 위치

dashboard.tsx 내 인라인 (별도 컴포넌트 불필요, EChartWrapper 사용)

### 데이터

기존 `trend` 데이터에서 일별 spend, revenue 추출 (이미 계산됨).

### 차트 사양

- 듀얼 Y축: 왼쪽 지출 (₩), 오른쪽 매출 (₩)
- 2개 라인: 지출(시안 #22D3EE), 매출(퍼플 #A78BFA)
- 그라데이션 area fill
- 높이: 280px

---

## 4. CreativeCardGrid (신규 컴포넌트)

### 위치

`apps/web/src/components/creative/CreativeCardGrid.tsx`

### 인터페이스

```typescript
interface CreativeCardItem {
  adId: string
  name: string
  type: 'video' | 'image'
  thumbnailUrl: string
  videoSourceUrl?: string | null
  campaignName: string
  spend: number
  ctr: number
  roas: number
  conversions: number
  impressions: number
}

interface CreativeCardGridProps {
  items: CreativeCardItem[]
  onCardClick: (adId: string) => void
  sortBy?: 'spend' | 'ctr' | 'roas' | 'conversions'
}
```

### 카드 디자인

```
┌────────────────────┐
│  ┌──────────────┐  │
│  │   16:9 썸네일  │  ← HoverVideoThumbnail 재사용
│  └──────────────┘  │
│  캠페인명           │
│                    │
│  CTR 2.3%  ▲ 0.5% │
│  ROAS 450% ▼ 20%  │
│                    │
│  ₩2.5M 지출        │
└────────────────────┘
```

### 그리드 반응형

- xs: 2열
- sm: 3열
- md: 4열
- lg: 6열

### 정렬

- 토글 버튼 그룹: 지출(기본) / CTR / ROAS / 전환수
- 내림차순 정렬

---

## 5. 수정 파일

| 파일 | 변경 |
|------|------|
| `apps/web/src/routes/dashboard.tsx` | 레이아웃 전면 재구성 |
| 신규: `apps/web/src/components/common/KpiSummaryBar.tsx` | 수평 서머리 바 |
| 신규: `apps/web/src/components/creative/CreativeCardGrid.tsx` | 소재 카드 그리드 |
