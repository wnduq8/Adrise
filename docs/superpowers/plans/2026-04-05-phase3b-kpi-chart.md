# Phase 3b: KPI 카드 + 차트 테마 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** KPI 카드의 수치/증감 표시를 강화하고 EChartWrapper에 시안 기반 네온 차트 팔레트를 적용한다.

**Architecture:** KpiCard 내부 스타일 업데이트 (props 변경 없음) + EChartWrapper의 themedOption에 color 팔레트/축 색상 주입.

**Tech Stack:** MUI, ECharts (echarts-for-react), React

**Spec:** `docs/superpowers/specs/2026-04-05-phase3b-kpi-chart-design.md`

---

### Task 1: KpiCard 리디자인

**Files:**
- Modify: `apps/web/src/components/common/KpiCard.tsx`

- [ ] **Step 1: 전체 교체**

```typescript
import { Card, Typography, Box } from '@mui/material'
import { EChartWrapper } from '../charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

interface KpiCardProps {
  /** Display label for the metric */
  label: string
  /** Formatted value string */
  value: string
  /** Percentage change from prior period. Positive = improvement. */
  change?: number
  /** Override whether up is good (default true). Set false for cost metrics. */
  positiveIsGood?: boolean
  /** Optional sparkline data points for mini trend chart */
  sparkline?: number[]
  /** Sparkline colour override */
  sparklineColor?: string
}

/**
 * Premium SaaS KPI card — larger value, triangle change indicator, sparkline.
 */
export function KpiCard({
  label,
  value,
  change,
  positiveIsGood = true,
  sparkline,
  sparklineColor,
}: KpiCardProps) {
  const isPositive = change !== undefined && change >= 0
  const isGood = positiveIsGood ? isPositive : !isPositive
  const changeColor = change !== undefined ? (isGood ? '#10B981' : '#EF4444') : undefined
  const defaultSparkColor = '#22D3EE'

  const sparkOption: EChartsOption | null = sparkline
    ? {
        grid: { left: 0, right: 0, top: 2, bottom: 0 },
        xAxis: { type: 'category', show: false, data: sparkline.map((_, i) => i) },
        yAxis: { type: 'value', show: false },
        series: [
          {
            type: 'line',
            data: sparkline,
            smooth: true,
            symbol: 'none',
            lineStyle: {
              color: sparklineColor ?? changeColor ?? defaultSparkColor,
              width: 1.5,
            },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: `${sparklineColor ?? changeColor ?? defaultSparkColor}30` },
                  { offset: 1, color: `${sparklineColor ?? changeColor ?? defaultSparkColor}05` },
                ],
              },
            },
          },
        ],
        tooltip: { show: false },
      }
    : null

  return (
    <Card sx={{ height: '100%', maxHeight: sparkline ? 120 : 100 }}>
      <Box sx={{ p: 1.5, pb: sparkline ? 0 : 1.5 }}>
        {/* Label */}
        <Typography
          sx={{
            fontSize: '0.75rem',
            color: 'text.secondary',
            fontWeight: 500,
            lineHeight: 1.2,
            mb: 0.75,
          }}
        >
          {label}
        </Typography>

        {/* Value + Change row */}
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: '1.5rem',
              lineHeight: 1.2,
              color: 'text.primary',
            }}
          >
            {value}
          </Typography>

          {change !== undefined && (
            <Typography
              component="span"
              sx={{
                fontWeight: 600,
                fontSize: '0.75rem',
                color: changeColor,
                lineHeight: 1,
                whiteSpace: 'nowrap',
              }}
            >
              {isPositive ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
              <Typography
                component="span"
                sx={{
                  fontSize: '0.625rem',
                  color: 'text.secondary',
                  fontWeight: 400,
                  ml: 0.5,
                }}
              >
                vs 전주
              </Typography>
            </Typography>
          )}
        </Box>
      </Box>

      {/* Mini sparkline */}
      {sparkOption && (
        <Box sx={{ px: 0.5, pb: 0.5, mt: -0.5 }}>
          <EChartWrapper option={sparkOption} height={32} />
        </Box>
      )}
    </Card>
  )
}
```

Key changes:
- Removed ArrowUpward/DownwardIcon imports (replaced with ▲/▼ unicode)
- Value font: `1.25rem` → `1.5rem`
- Label font: `0.6875rem` → `0.75rem`
- Change indicator: icon → `▲ 5.2% vs 전주` text
- Card maxHeight: 96/110 → 100/120
- Sparkline height: 28 → 32
- Colors: success `#22C55E` → `#10B981`, default sparkline `#2563EB` → `#22D3EE`

---

### Task 2: EChartWrapper 차트 테마

**Files:**
- Modify: `apps/web/src/components/charts/EChartWrapper.tsx`

- [ ] **Step 1: 전체 교체**

```typescript
import { useRef, useMemo, type CSSProperties } from 'react'
import ReactEChartsCore from 'echarts-for-react'
import { Box, CircularProgress, useTheme } from '@mui/material'
import type { EChartsOption } from 'echarts'

/** Neon chart color palettes aligned with Premium Dark theme */
const CHART_COLORS_DARK = [
  '#22D3EE', // 시안 (primary)
  '#A78BFA', // 퍼플
  '#10B981', // 에메랄드
  '#F59E0B', // 앰버
  '#F87171', // 로즈
  '#38BDF8', // 스카이
  '#FB923C', // 오렌지
  '#818CF8', // 인디고
]

const CHART_COLORS_LIGHT = [
  '#0891B2', // 시안
  '#7C3AED', // 퍼플
  '#16A34A', // 그린
  '#D97706', // 앰버
  '#DC2626', // 레드
  '#0284C7', // 스카이
  '#EA580C', // 오렌지
  '#4F46E5', // 인디고
]

interface EChartWrapperProps {
  option: EChartsOption
  height?: number | string
  loading?: boolean
  style?: CSSProperties
  onEvents?: Record<string, (params: any) => void>
}

/**
 * ECharts 래퍼 — MUI 테마(다크/라이트)에 맞춰 자동으로 축/라벨/팔레트 적용.
 */
export function EChartWrapper({
  option,
  height = 400,
  loading = false,
  style,
  onEvents,
}: EChartWrapperProps) {
  const chartRef = useRef<ReactEChartsCore>(null)
  const theme = useTheme()

  const themedOption = useMemo<EChartsOption>(() => {
    const isDark = theme.palette.mode === 'dark'
    const axisColor = isDark ? '#334155' : '#E2E8F0'
    const labelColor = isDark ? '#94A3B8' : '#64748B'
    const splitColor = isDark ? '#1E293B' : '#F1F5F9'
    const textColor = isDark ? '#CBD5E1' : '#334155'
    const colors = isDark ? CHART_COLORS_DARK : CHART_COLORS_LIGHT

    return {
      color: colors,
      ...option,
      // Preserve user-specified colors if provided
      ...(option.color ? { color: option.color } : {}),
      backgroundColor: 'transparent',
      textStyle: {
        color: textColor,
        fontFamily: 'Inter, Pretendard, sans-serif',
        ...(option.textStyle as any),
      },
      // Auto-theme xAxis if not explicitly configured
      ...(option.xAxis && !Array.isArray(option.xAxis) && !(option.xAxis as any).axisLine ? {
        xAxis: {
          ...option.xAxis,
          axisLine: { lineStyle: { color: axisColor } },
          axisLabel: { color: labelColor, fontSize: 11, ...(option.xAxis as any).axisLabel },
          splitLine: { lineStyle: { color: splitColor }, ...(option.xAxis as any).splitLine },
        },
      } : {}),
      // Auto-theme yAxis if not explicitly configured
      ...(option.yAxis && !Array.isArray(option.yAxis) && !(option.yAxis as any).axisLine ? {
        yAxis: {
          ...option.yAxis,
          axisLine: { lineStyle: { color: axisColor } },
          axisLabel: { color: labelColor, fontSize: 11, ...(option.yAxis as any).axisLabel },
          splitLine: { lineStyle: { color: splitColor, type: 'dashed' as const }, ...(option.yAxis as any).splitLine },
        },
      } : {}),
      // Auto-theme tooltip
      ...(option.tooltip !== false ? {
        tooltip: {
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          borderColor: isDark ? '#334155' : '#E2E8F0',
          textStyle: { color: textColor, fontSize: 12 },
          ...(typeof option.tooltip === 'object' ? option.tooltip : {}),
        },
      } : {}),
    }
  }, [option, theme.palette.mode])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height, width: '100%' }}>
        <CircularProgress size={32} />
      </Box>
    )
  }

  return (
    <ReactEChartsCore
      ref={chartRef}
      option={themedOption}
      theme={theme.palette.mode === 'dark' ? 'dark' : undefined}
      style={{ height, width: '100%', ...style }}
      opts={{ renderer: 'svg' }}
      notMerge
      lazyUpdate
      onEvents={onEvents}
    />
  )
}
```

Key changes:
- Added `CHART_COLORS_DARK` / `CHART_COLORS_LIGHT` palettes (8 colors each)
- Color palette injected into `themedOption` (user-specified `option.color` takes precedence)
- Axis colors updated for new theme (#334155/#E2E8F0)
- Label colors updated (#94A3B8/#64748B)
- Auto-theme xAxis/yAxis with axisLine, axisLabel, splitLine (only when not explicitly configured)
- Auto-theme tooltip with dark/light backgrounds
- Added `fontFamily` to textStyle
- yAxis splitLine: dashed style

---

### Task 3: 타입체크 + 커밋

- [ ] **Step 1: 타입체크**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 에러 0.

- [ ] **Step 2: 커밋**

```bash
git add -A
git commit -m "feat(ui): KPI 카드 리디자인 + 네온 차트 팔레트

Phase 3b: KPI 카드 + 차트 테마

KPI 카드:
- Value 폰트: 1.25rem → 1.5rem
- Change 표시: 화살표 아이콘 → ▲/▼ + 'vs 전주'
- 색상: Success #22C55E → #10B981, Sparkline #2563EB → #22D3EE
- Sparkline 높이: 28px → 32px

차트 테마:
- 8색 네온 팔레트 (다크/라이트 각각)
- 축/라벨/분할선 자동 테마 적용
- 툴팁 다크/라이트 자동 스타일링
- yAxis 분할선 dashed 스타일"
```
