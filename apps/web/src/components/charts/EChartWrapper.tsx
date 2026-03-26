import { useRef, useMemo, type CSSProperties } from 'react'
import ReactEChartsCore from 'echarts-for-react'
import { Box, CircularProgress, useTheme } from '@mui/material'
import type { EChartsOption } from 'echarts'

interface EChartWrapperProps {
  option: EChartsOption
  height?: number | string
  loading?: boolean
  style?: CSSProperties
  onEvents?: Record<string, (params: any) => void>
}

/**
 * ECharts 래퍼 — MUI 테마(다크/라이트)에 맞춰 자동으로 축/라벨 색상 적용.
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

  // 다크모드 감지하여 ECharts 기본 색상을 자동 오버라이드
  const themedOption = useMemo<EChartsOption>(() => {
    const isDark = theme.palette.mode === 'dark'
    const axisColor = isDark ? '#475569' : '#E8ECF1'
    const labelColor = isDark ? '#CBD5E1' : '#475569'
    const splitColor = isDark ? '#1E293B' : '#F1F5F9'
    const textColor = isDark ? '#CBD5E1' : '#334155'

    return {
      ...option,
      backgroundColor: 'transparent',
      textStyle: {
        color: textColor,
        ...(option.textStyle as any),
      },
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
