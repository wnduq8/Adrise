import { useMemo } from 'react'
import { useTheme } from '@mui/material'
import { EChartWrapper } from '../charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

/** Data point for the creative scatter chart */
export interface ScatterDataPoint {
  id?: string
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
  /** Fires when a bubble is clicked */
  onBubbleClick?: (id: string) => void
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
 * Labels shown only on hover to avoid overlap.
 * Theme-aware via EChartWrapper.
 */
export function ScatterChart({ data, height = 280, onBubbleClick }: ScatterChartProps) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const option = useMemo<EChartsOption>(() => {
    const spendValues = data.map((d) => d.spend)
    const maxSpend = spendValues.length > 0 ? Math.max(...spendValues) : 1
    const labelColor = isDark ? '#CBD5E1' : '#475569'

    return {
      tooltip: {
        trigger: 'item',
        textStyle: { fontSize: 13 },
        formatter: (params: any) => {
          const d = params.data
          return [
            `<strong>${params.seriesName}</strong>`,
            `링크 클릭: ${d[0].toLocaleString('ko-KR')}`,
            `CPC: ₩${Math.round(d[1]).toLocaleString('ko-KR')}`,
            `지출: ₩${Math.round(d[2]).toLocaleString('ko-KR')}`,
          ].join('<br/>')
        },
      },
      legend: {
        type: 'scroll',
        bottom: 0,
        textStyle: { fontSize: 10, color: labelColor },
        itemWidth: 8,
        itemHeight: 8,
        pageTextStyle: { color: labelColor },
      },
      grid: { left: 64, right: 24, top: 24, bottom: 64 },
      xAxis: {
        type: 'value',
        name: '링크 클릭',
        nameTextStyle: { fontSize: 12, color: labelColor },
        nameLocation: 'middle',
        nameGap: 28,
        axisLine: { lineStyle: { color: isDark ? '#475569' : '#E8ECF1' } },
        axisLabel: { fontSize: 11, color: labelColor },
        splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
      },
      yAxis: {
        type: 'value',
        name: 'CPC (₩)',
        nameTextStyle: { fontSize: 12, color: labelColor },
        nameLocation: 'middle',
        nameGap: 52,
        axisLine: { show: false },
        axisLabel: {
          fontSize: 11,
          color: labelColor,
          formatter: (v: number) => `₩${v.toLocaleString('ko-KR')}`,
        },
        splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
      },
      series: data.map((d, idx) => {
        const color = SCATTER_COLORS[idx % SCATTER_COLORS.length]
        const ratio = d.spend / maxSpend
        return {
          name: d.name.length > 20 ? d.name.slice(0, 20) + '…' : d.name,
          type: 'scatter' as const,
          symbolSize: Math.max(16, Math.sqrt(ratio) * 60),
          data: [[d.linkClicks, d.cpc, d.spend]],
          itemStyle: { color, opacity: 0.75 },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
              formatter: d.name.length > 12 ? d.name.slice(0, 12) + '…' : d.name,
              position: 'top' as const,
              fontSize: 12,
              fontWeight: 700,
              color: labelColor,
            },
            itemStyle: {
              opacity: 1,
              shadowBlur: 8,
              shadowColor: 'rgba(0,0,0,0.2)',
            },
          },
        }
      }),
    }
  }, [data, isDark])

  const events = useMemo(() => {
    if (!onBubbleClick) return undefined
    return {
      click: (params: any) => {
        const idx = params.seriesIndex
        const item = data[idx]
        if (item?.id) onBubbleClick(item.id)
      },
    }
  }, [data, onBubbleClick])

  return <EChartWrapper option={option} height={height} onEvents={events} />
}
