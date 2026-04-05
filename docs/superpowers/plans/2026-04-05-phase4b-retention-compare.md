# Phase 4b: 시청 잔존율 라인 차트 + A/B 소재 비교 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** CreativeDetailPanel의 시청 퍼널/바 차트를 부드러운 잔존율 라인 차트로 교체하고, A/B 소재 비교 기능을 추가한다.

**Architecture:** 신규 컴포넌트 2개(RetentionChart, CreativeCompare) 생성 → CreativeDetailPanel에서 기존 퍼널/바 섹션을 RetentionChart로 교체하고 비교 기능 통합 → dashboard.tsx에서 allAds를 DetailPanel에 전달.

**Tech Stack:** React, MUI, ECharts, TanStack Query

**Spec:** `docs/superpowers/specs/2026-04-05-phase4b-retention-compare-design.md`

---

### Task 1: RetentionChart 컴포넌트

**Files:**
- Create: `apps/web/src/components/creative/RetentionChart.tsx`

- [ ] **Step 1: 파일 생성**

```typescript
// apps/web/src/components/creative/RetentionChart.tsx
import { useMemo } from 'react'
import { Box, Typography } from '@mui/material'
import { EChartWrapper } from '../charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

interface RetentionChartProps {
  videoPlays: number | null
  videoP25: number | null
  videoP50: number | null
  videoP75: number | null
  videoP100: number | null
  videoLength?: number | null
}

function fmtSec(s: number): string {
  return s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : `${Math.round(s)}초`
}

/**
 * 시청 잔존율 라인 차트 — smooth line + gradient area fill.
 * X: 시청 구간 (시작~완료), Y: 잔존율 % (100→0)
 */
export function RetentionChart({
  videoPlays,
  videoP25,
  videoP50,
  videoP75,
  videoP100,
  videoLength,
}: RetentionChartProps) {
  const option = useMemo<EChartsOption | null>(() => {
    if (!videoPlays || videoPlays === 0) return null

    const dur = videoLength ?? null
    const pct = (v: number | null) => v ? Math.round((v / videoPlays) * 100) : 0

    const labels = [
      dur ? `시작 (0초)` : '시작',
      dur ? `25% (${fmtSec(dur * 0.25)})` : '25%',
      dur ? `50% (${fmtSec(dur * 0.5)})` : '50%',
      dur ? `75% (${fmtSec(dur * 0.75)})` : '75%',
      dur ? `완료 (${fmtSec(dur)})` : '완료',
    ]

    const data = [100, pct(videoP25), pct(videoP50), pct(videoP75), pct(videoP100)]

    return {
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const p = Array.isArray(params) ? params[0] : params
          return `${p.axisValue}<br/>잔존율: <b>${p.value}%</b>`
        },
      },
      grid: { left: 48, right: 16, top: 16, bottom: 32 },
      xAxis: {
        type: 'category',
        data: labels,
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLabel: { formatter: (v: number) => `${v}%` },
      },
      series: [
        {
          type: 'line',
          data,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { color: '#22D3EE', width: 2.5 },
          itemStyle: { color: '#22D3EE', borderColor: '#0B0F19', borderWidth: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(34,211,238,0.25)' },
                { offset: 1, color: 'rgba(34,211,238,0.02)' },
              ],
            },
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
            fontWeight: 600,
            formatter: (p: any) => `${p.value}%`,
          },
        },
      ],
    }
  }, [videoPlays, videoP25, videoP50, videoP75, videoP100, videoLength])

  if (!option) return null

  return (
    <Box>
      <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600, color: 'text.secondary', mb: 0.5 }}>
        시청 잔존율
      </Typography>
      <EChartWrapper option={option} height={200} />
    </Box>
  )
}
```

---

### Task 2: CreativeCompare 컴포넌트

**Files:**
- Create: `apps/web/src/components/creative/CreativeCompare.tsx`

- [ ] **Step 1: 파일 생성**

```typescript
// apps/web/src/components/creative/CreativeCompare.tsx
import { Box, Card, Divider, Typography } from '@mui/material'
import { fmtPct } from '@adrise/core-meta-ads'
import { krwCompact } from '@adrise/core-formatting'
import { HoverVideoThumbnail } from './HoverVideoThumbnail'

export interface CompareItem {
  id: string
  name: string
  thumbnailUrl: string
  videoSourceUrl?: string | null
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
}

interface MetricDef {
  label: string
  key: keyof CompareItem
  format: (v: number) => string
  /** true = higher is better, false = lower is better */
  higherIsBetter: boolean
}

const METRICS: MetricDef[] = [
  { label: 'CTR', key: 'ctr', format: (v) => fmtPct(v), higherIsBetter: true },
  { label: 'ROAS', key: 'roas', format: (v) => `${(v * 100).toFixed(0)}%`, higherIsBetter: true },
  { label: 'CPC', key: 'cpc', format: (v) => krwCompact(v), higherIsBetter: false },
  { label: 'CPM', key: 'cpm', format: (v) => krwCompact(v), higherIsBetter: false },
  { label: '전환수', key: 'conversions', format: (v) => v.toLocaleString('ko-KR'), higherIsBetter: true },
  { label: '지출', key: 'spend', format: (v) => krwCompact(v), higherIsBetter: false },
]

/**
 * A/B 소재 비교 — 두 소재의 핵심 지표를 나란히 비교.
 * 각 지표에서 더 나은 쪽이 시안 하이라이트.
 */
export function CreativeCompare({ itemA, itemB }: CreativeCompareProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Thumbnails side by side */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        <CompareThumb item={itemA} label="A" />
        <CompareThumb item={itemB} label="B" />
      </Box>

      {/* Metrics comparison */}
      <Card sx={{ p: 1.5 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {METRICS.map((m, idx) => {
            const valA = itemA[m.key] as number
            const valB = itemB[m.key] as number
            const maxVal = Math.max(valA, valB) || 1

            const aWins = m.higherIsBetter ? valA >= valB : valA <= valB
            const bWins = !aWins

            return (
              <Box key={m.label}>
                {idx > 0 && <Divider sx={{ mb: 1 }} />}
                <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mb: 0.5, textAlign: 'center' }}>
                  {m.label}
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                  <MetricBar
                    value={valA}
                    maxValue={maxVal}
                    formatted={m.format(valA)}
                    isWinner={aWins}
                    align="right"
                  />
                  <MetricBar
                    value={valB}
                    maxValue={maxVal}
                    formatted={m.format(valB)}
                    isWinner={bWins}
                    align="left"
                  />
                </Box>
              </Box>
            )
          })}
        </Box>
      </Card>
    </Box>
  )
}

function CompareThumb({ item, label }: { item: CompareItem; label: string }) {
  return (
    <Card sx={{ overflow: 'hidden' }}>
      <HoverVideoThumbnail
        id={item.id}
        type={item.type}
        thumbnailUrl={item.thumbnailUrl}
        videoSourceUrl={item.videoSourceUrl ?? undefined}
        height={120}
      />
      <Box sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography
          sx={{
            fontSize: '0.625rem',
            fontWeight: 700,
            color: 'primary.main',
            bgcolor: 'rgba(34,211,238,0.12)',
            px: 0.75,
            py: 0.25,
            borderRadius: 0.5,
          }}
        >
          {label}
        </Typography>
        <Typography
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.name}
        </Typography>
      </Box>
    </Card>
  )
}

function MetricBar({
  value,
  maxValue,
  formatted,
  isWinner,
  align,
}: {
  value: number
  maxValue: number
  formatted: string
  isWinner: boolean
  align: 'left' | 'right'
}) {
  const pct = maxValue > 0 ? (value / maxValue) * 100 : 0
  const barColor = isWinner ? '#22D3EE' : 'rgba(148,163,184,0.3)'

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'right' ? 'flex-end' : 'flex-start',
        gap: 0.25,
      }}
    >
      <Typography
        sx={{
          fontSize: '0.75rem',
          fontWeight: isWinner ? 700 : 500,
          color: isWinner ? 'primary.main' : 'text.secondary',
        }}
      >
        {formatted}
      </Typography>
      <Box
        sx={{
          width: '100%',
          height: 4,
          borderRadius: 2,
          bgcolor: 'rgba(148,163,184,0.1)',
          overflow: 'hidden',
          display: 'flex',
          justifyContent: align === 'right' ? 'flex-end' : 'flex-start',
        }}
      >
        <Box
          sx={{
            width: `${pct}%`,
            height: '100%',
            borderRadius: 2,
            bgcolor: barColor,
            transition: 'width 0.3s ease',
          }}
        />
      </Box>
    </Box>
  )
}
```

---

### Task 3: CreativeDetailPanel — 잔존율 교체 + 비교 기능

**Files:**
- Modify: `apps/web/src/components/creative/CreativeDetailPanel.tsx`

이 파일에 3가지 변경을 합니다.

- [ ] **Step 1: import 추가**

파일 상단에 추가:
```typescript
import { RetentionChart } from './RetentionChart'
import { CreativeCompare } from './CreativeCompare'
import type { CompareItem } from './CreativeCompare'
import { Select, MenuItem } from '@mui/material'
```

- [ ] **Step 2: props 확장**

`CreativeDetailPanelProps` interface에 비교용 props 추가:

```typescript
interface CreativeDetailPanelProps {
  open: boolean;
  onClose: () => void;
  creative: CreativeDetail | null;
  /** All ads list for compare target selection */
  allAds?: CompareItem[];
}
```

함수 시그니처도 업데이트:
```typescript
export function CreativeDetailPanel({
  open,
  onClose,
  creative,
  allAds,
}: CreativeDetailPanelProps) {
```

- [ ] **Step 3: 비교 상태 추가**

컴포넌트 내부 (theme 선언 바로 뒤)에 추가:

```typescript
  const [compareId, setCompareId] = useState<string | null>(null)
  const compareTarget = allAds?.find((a) => a.id === compareId) ?? null

  const currentAsCompareItem: CompareItem | null = creative ? {
    id: creative.id,
    name: creative.name,
    thumbnailUrl: creative.thumbnailUrl,
    videoSourceUrl: creative.videoSourceUrl,
    type: creative.type,
    impressions: creative.impressions,
    ctr: creative.ctr,
    cpc: creative.cpc,
    cpm: creative.cpm,
    roas: creative.roas,
    conversions: creative.conversions,
    spend: creative.spend,
  } : null
```

`useState` import 추가 필요 (기존에 없다면).

- [ ] **Step 4: 퍼널+바 차트 → RetentionChart 교체**

기존 코드 (약 line 457~485):
```typescript
            {/* Video watch funnel */}
            {funnelOption && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>영상 시청 퍼널</SectionLabel>
                  <EChartWrapper option={funnelOption} height={240} />
                  {retentionOption && (
                    <Box sx={{mt: 1.5}}>
                      <Typography sx={{fontSize: "0.6875rem", fontWeight: 600, color: "text.secondary", mb: 0.5}}>
                        시청 잔존율
                      </Typography>
                      <EChartWrapper option={retentionOption} height={160} />
                    </Box>
                  )}
                  {creative.avgWatchTime !== undefined && (
                    <Typography
                      sx={{
                        fontSize: "0.6875rem",
                        color: "text.secondary",
                        mt: 0.5,
                      }}
                    >
                      평균 시청시간: {creative.avgWatchTime.toFixed(1)}초
                    </Typography>
                  )}
                </Box>
              </>
            )}
```

교체:
```typescript
            {/* Video retention */}
            {isVideo && creative.videoPlays && (
              <>
                <Divider />
                <Box>
                  <RetentionChart
                    videoPlays={creative.videoPlays}
                    videoP25={creative.videoP25 ?? null}
                    videoP50={creative.videoP50 ?? null}
                    videoP75={creative.videoP75 ?? null}
                    videoP100={creative.videoP100 ?? null}
                    videoLength={creative.videoLength}
                  />
                  {creative.avgWatchTime !== undefined && (
                    <Typography sx={{ fontSize: "0.6875rem", color: "text.secondary", mt: 0.5 }}>
                      평균 시청시간: {creative.avgWatchTime.toFixed(1)}초
                    </Typography>
                  )}
                </Box>
              </>
            )}
```

- [ ] **Step 5: 비교 섹션 추가**

Daily trend 섹션 바로 앞 (잔존율 아래)에 추가:

```typescript
            {/* A/B Compare */}
            {allAds && allAds.length > 1 && currentAsCompareItem && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>소재 비교</SectionLabel>
                  <Select
                    value={compareId ?? ''}
                    onChange={(e) => setCompareId(e.target.value || null)}
                    size="small"
                    displayEmpty
                    fullWidth
                    sx={{ mb: 1.5, fontSize: '0.75rem' }}
                  >
                    <MenuItem value="" sx={{ fontSize: '0.75rem' }}>비교할 소재를 선택하세요</MenuItem>
                    {allAds
                      .filter((a) => a.id !== creative.id)
                      .slice(0, 30)
                      .map((a) => (
                        <MenuItem key={a.id} value={a.id} sx={{ fontSize: '0.75rem' }}>
                          {a.name}
                        </MenuItem>
                      ))
                    }
                  </Select>
                  {compareTarget && (
                    <CreativeCompare itemA={currentAsCompareItem} itemB={compareTarget} />
                  )}
                </Box>
              </>
            )}
```

- [ ] **Step 6: funnelOption, retentionOption useMemo 제거**

기존 `funnelOption`과 `retentionOption` useMemo 블록 (약 line 89~159)을 삭제. RetentionChart가 내부에서 처리하므로 불필요.

---

### Task 4: Dashboard — allAds를 DetailPanel에 전달

**Files:**
- Modify: `apps/web/src/routes/dashboard.tsx`

- [ ] **Step 1: import CompareItem**

기존 imports에 추가:
```typescript
import type { CompareItem } from '../components/creative/CreativeCompare'
```

- [ ] **Step 2: compareItems 생성**

`cardGridItems` 뒤에 추가:

```typescript
  // Compare items: for A/B compare in detail panel
  const compareItems: CompareItem[] = useMemo(
    () =>
      allAds.map((a) => ({
        id: a.adId,
        name: a.name,
        thumbnailUrl: a.thumbnailUrl,
        videoSourceUrl: a.videoSourceUrl,
        type: a.type,
        impressions: a.impressions,
        ctr: a.ctr,
        cpc: a.cpc,
        cpm: a.cpm,
        roas: a.roas,
        conversions: a.conversions,
        spend: a.spend,
      })),
    [allAds],
  );
```

- [ ] **Step 3: allAds prop 전달**

기존:
```typescript
      <CreativeDetailPanel
        open={!!selectedAdId}
        onClose={closeDetail}
        creative={selectedDetail}
      />
```

변경:
```typescript
      <CreativeDetailPanel
        open={!!selectedAdId}
        onClose={closeDetail}
        creative={selectedDetail}
        allAds={compareItems}
      />
```

---

### Task 5: 타입체크 + 커밋

- [ ] **Step 1: 타입체크**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 에러 0.

- [ ] **Step 2: 커밋**

```bash
git add -A
git commit -m "feat(creative): 시청 잔존율 라인 차트 + A/B 소재 비교

Phase 4b: 잔존율 차트 + A/B 비교

RetentionChart:
- 퍼널+바 차트 → smooth 라인 차트로 교체
- 시안 그라데이션 area fill, 각 포인트 % 라벨
- 영상 길이 있으면 시간 표시

CreativeCompare:
- 두 소재 썸네일 나란히 + 지표별 비교 바
- CTR/ROAS/CPC/CPM/전환수/지출 6개 지표
- 더 나은 쪽 시안 하이라이트

CreativeDetailPanel:
- 영상 시청 퍼널 → RetentionChart 교체
- 비교 드롭다운 + CreativeCompare 통합"
```
