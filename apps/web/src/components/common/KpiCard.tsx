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
