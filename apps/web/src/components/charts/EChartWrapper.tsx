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
      ...((option.tooltip as any) !== false ? {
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
