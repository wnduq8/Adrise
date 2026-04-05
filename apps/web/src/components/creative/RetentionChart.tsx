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
