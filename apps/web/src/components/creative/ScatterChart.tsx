import { useMemo } from 'react'
import { useTheme } from '@mui/material'
import { EChartWrapper } from '../charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

/** Data point for the creative scatter chart */
export interface ScatterDataPoint {
  name: string
  linkClicks: number
  cpc: number
  spend: number
}

interface ScatterChartProps {
  /** Array of creative data points */
  data: ScatterDataPoint[]
  /** Chart height in px */
  height?: number
}

const SCATTER_COLORS = [
  '#2563EB',
  '#7C3AED',
  '#22C55E',
  '#F59E0B',
  '#EF4444',
  '#06B6D4',
  '#EC4899',
  '#F97316',
  '#8B5CF6',
  '#14B8A6',
]

/**
 * Creative performance scatter plot using ECharts.
 * X axis = 링크 클릭, Y axis = CPC, Bubble size = 지출 (spend).
 * Each creative is a differently colored bubble.
 * Theme-aware via EChartWrapper.
 *
 * @see docs/constraints.md for design-token decisions.
 */
export function ScatterChart({ data, height = 280 }: ScatterChartProps) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const option = useMemo<EChartsOption>(() => {
    const maxSpend = Math.max(...data.map((d) => d.spend), 1)

    return {
      tooltip: {
        trigger: 'item',
        textStyle: { fontSize: 11 },
        formatter: (params: any) => {
          const d = params.data
          return [
            `<strong>${d[3]}</strong>`,
            `링크 클릭: ${d[0].toLocaleString('ko-KR')}`,
            `CPC: ₩${d[1].toLocaleString('ko-KR')}`,
            `지출: ₩${d[2].toLocaleString('ko-KR')}`,
          ].join('<br/>')
        },
      },
      grid: { left: 56, right: 24, top: 16, bottom: 36 },
      xAxis: {
        type: 'value',
        name: '링크 클릭',
        nameTextStyle: {
          fontSize: 10,
          color: isDark ? '#94A3B8' : '#94A3B8',
        },
        nameLocation: 'middle',
        nameGap: 24,
        axisLine: { lineStyle: { color: isDark ? '#475569' : '#E8ECF1' } },
        axisLabel: { fontSize: 10, color: isDark ? '#94A3B8' : '#94A3B8' },
        splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
      },
      yAxis: {
        type: 'value',
        name: 'CPC (₩)',
        nameTextStyle: {
          fontSize: 10,
          color: isDark ? '#94A3B8' : '#94A3B8',
        },
        nameLocation: 'middle',
        nameGap: 44,
        axisLine: { show: false },
        axisLabel: {
          fontSize: 10,
          color: isDark ? '#94A3B8' : '#94A3B8',
          formatter: (v: number) => `₩${v.toLocaleString('ko-KR')}`,
        },
        splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
      },
      series: [
        {
          type: 'scatter',
          symbolSize: (d: number[]) => {
            const ratio = d[2] / maxSpend
            return Math.max(12, ratio * 50)
          },
          data: data.map((d, idx) => ({
            value: [d.linkClicks, d.cpc, d.spend, d.name],
            itemStyle: {
              color: SCATTER_COLORS[idx % SCATTER_COLORS.length],
              opacity: 0.75,
            },
          })),
        },
      ],
    }
  }, [data, isDark])

  return <EChartWrapper option={option} height={height} />
}
