import { useRef, type CSSProperties } from 'react'
import ReactEChartsCore from 'echarts-for-react'
import { Box, CircularProgress } from '@mui/material'
import type { EChartsOption } from 'echarts'

interface EChartWrapperProps {
  /** ECharts option configuration object */
  option: EChartsOption
  /** CSS height of the chart container. Default 400. */
  height?: number | string
  /** Show loading spinner while data is being fetched */
  loading?: boolean
  /** Additional inline styles */
  style?: CSSProperties
}

/**
 * Thin wrapper around echarts-for-react.
 * Handles responsive sizing, loading state, and consistent theming.
 */
export function EChartWrapper({
  option,
  height = 400,
  loading = false,
  style,
}: EChartWrapperProps) {
  const chartRef = useRef<ReactEChartsCore>(null)

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height,
          width: '100%',
        }}
      >
        <CircularProgress size={32} />
      </Box>
    )
  }

  return (
    <ReactEChartsCore
      ref={chartRef}
      option={option}
      style={{ height, width: '100%', ...style }}
      opts={{ renderer: 'svg' }}
      notMerge
      lazyUpdate
    />
  )
}
