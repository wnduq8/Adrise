import { Card, Typography, Box } from '@mui/material'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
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
 * Adriel BI-style compact KPI card.
 * Max height ~96px. Label (12px grey) + value (24px bold) + change indicator.
 * Optional mini sparkline rendered at the bottom.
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
  const changeColor = change !== undefined ? (isGood ? '#22C55E' : '#EF4444') : undefined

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
              color: sparklineColor ?? changeColor ?? '#2563EB',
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
                  { offset: 0, color: `${sparklineColor ?? changeColor ?? '#2563EB'}30` },
                  { offset: 1, color: `${sparklineColor ?? changeColor ?? '#2563EB'}05` },
                ],
              },
            },
          },
        ],
        tooltip: { show: false },
      }
    : null

  return (
    <Card sx={{ height: '100%', maxHeight: sparkline ? 110 : 96 }}>
      <Box sx={{ p: 1.5, pb: sparkline ? 0 : 1.5 }}>
        {/* Label */}
        <Typography
          sx={{
            fontSize: '0.6875rem',
            color: 'text.secondary',
            fontWeight: 500,
            lineHeight: 1.2,
            mb: 0.5,
          }}
        >
          {label}
        </Typography>

        {/* Value + Change row */}
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: '1.25rem',
              lineHeight: 1.2,
              color: 'text.primary',
            }}
          >
            {value}
          </Typography>

          {change !== undefined && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.25,
              }}
            >
              {isPositive ? (
                <ArrowUpwardIcon sx={{ fontSize: 12, color: changeColor }} />
              ) : (
                <ArrowDownwardIcon sx={{ fontSize: 12, color: changeColor }} />
              )}
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: '0.6875rem',
                  color: changeColor,
                  lineHeight: 1,
                }}
              >
                {Math.abs(change).toFixed(1)}%
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      {/* Mini sparkline */}
      {sparkOption && (
        <Box sx={{ px: 0.5, pb: 0.5, mt: -0.5 }}>
          <EChartWrapper option={sparkOption} height={28} />
        </Box>
      )}
    </Card>
  )
}
