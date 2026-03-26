import { useMemo } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Card,
  CircularProgress,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
} from '@mui/material'
import dayjs from 'dayjs'
import type { EChartsOption } from 'echarts'

import { trpc } from '../trpc/client'
import { useActiveAccount } from '../hooks/useActiveAccount'
import { KpiCard } from '../components/common/KpiCard'
import { EChartWrapper } from '../components/charts/EChartWrapper'

export const Route = createFileRoute('/budget')({
  component: BudgetPage,
})

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

function getUtilizationColor(pct: number): string {
  if (pct >= 90) return '#EF4444'
  if (pct >= 70) return '#F59E0B'
  return '#22C55E'
}

function getProgressColor(pct: number): 'error' | 'warning' | 'success' {
  if (pct >= 90) return 'error'
  if (pct >= 70) return 'warning'
  return 'success'
}

function makeGaugeOption(util: number, color: string, isDark: boolean): EChartsOption {
  return {
    series: [
      {
        type: 'gauge',
        radius: '85%',
        startAngle: 200,
        endAngle: -20,
        min: 0,
        max: 100,
        pointer: { show: false },
        progress: {
          show: true,
          roundCap: true,
          width: 10,
          itemStyle: { color },
        },
        axisLine: {
          lineStyle: { width: 10, color: [[1, isDark ? '#334155' : '#E8ECF1']] },
          roundCap: true,
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: true,
          fontSize: 16,
          fontWeight: 700,
          color: isDark ? '#E8ECF1' : '#0F172A',
          offsetCenter: [0, '10%'],
          formatter: '{value}%',
        },
        title: { show: false },
        data: [{ value: Math.round(util * 10) / 10 }],
      },
    ],
  }
}

function BudgetPage() {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const labelColor = isDark ? '#CBD5E1' : '#475569'
  const { accountId } = useActiveAccount()

  const reportQuery = useQuery({
    ...trpc.reports.getDailyDetail.queryOptions({ accountId: accountId! }),
    enabled: !!accountId,
    staleTime: 30_000,
  })

  const paceQuery = useQuery({
    ...trpc.reports.getSpendPace.queryOptions({ accountId: accountId!, days: 7 }),
    enabled: !!accountId,
    staleTime: 30_000,
  })

  const report = reportQuery.data
  const paceData = paceQuery.data ?? []
  const campaignRows = report?.campaigns ?? []

  // Totals
  const totalBudget = campaignRows.reduce((s, c) => s + c.dailyBudget, 0)
  const totalSpent = report?.current.spend ?? 0
  const totalRemaining = totalBudget - totalSpent
  const overallUtil = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0

  // Spend pace chart
  const spendPaceChart = useMemo<EChartsOption>(() => ({
    tooltip: { trigger: 'axis', textStyle: { fontSize: 13 } },
    legend: {
      data: ['실 지출', '예산 페이스'],
      bottom: 0,
      textStyle: { fontSize: 12, color: labelColor },
      itemWidth: 10,
      itemHeight: 10,
    },
    grid: { left: 48, right: 16, top: 12, bottom: 40 },
    xAxis: {
      type: 'category',
      data: paceData.map((d) => dayjs(d.date).format('M/D')),
      axisLine: { lineStyle: { color: isDark ? '#475569' : '#E8ECF1' } },
      axisLabel: { fontSize: 12, color: labelColor },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
      axisLabel: {
        fontSize: 12,
        color: labelColor,
        formatter: (v: number) => `${(v / 10000).toFixed(0)}만`,
      },
    },
    series: [
      {
        name: '실 지출',
        type: 'line',
        data: paceData.map((d) => d.actualSpend),
        smooth: true,
        lineStyle: { color: '#2563EB', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(37,99,235,0.1)' },
              { offset: 1, color: 'rgba(37,99,235,0)' },
            ],
          },
        },
        itemStyle: { color: '#2563EB' },
        symbol: 'circle',
        symbolSize: 3,
      },
      {
        name: '예산 페이스',
        type: 'line',
        data: paceData.map((d) => d.budgetPace),
        lineStyle: { color: isDark ? '#64748B' : '#94A3B8', width: 1.5, type: 'dashed' },
        itemStyle: { color: isDark ? '#64748B' : '#94A3B8' },
        symbol: 'none',
      },
    ],
  }), [paceData, isDark, labelColor])

  if (!accountId) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <CircularProgress size={32} />
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h4">예산</Typography>

      {/* Summary KPIs */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 1.5,
        }}
      >
        <KpiCard label="일일 총 예산" value={krwCompact(totalBudget)} />
        <KpiCard
          label="금일 지출"
          value={krwCompact(totalSpent)}
          change={report?.change.spendChange}
          positiveIsGood={false}
        />
        <KpiCard label="잔여 예산" value={krwCompact(totalRemaining)} />
        <KpiCard label="전체 소진율" value={`${overallUtil.toFixed(1)}%`} />
      </Box>

      {/* Gauge charts */}
      {campaignRows.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              md: `repeat(${Math.min(campaignRows.length, 4)}, 1fr)`,
            },
            gap: 1.5,
          }}
        >
          {campaignRows.slice(0, 8).map((row) => {
            const util = row.spend > 0 && totalBudget > 0
              ? (row.spend / (row.spend + 0)) * 100
              : 0
            // Use spendRatio-like calc: spend / (dailyBudget equivalent)
            const approxUtil = totalBudget > 0 ? (row.spend / totalBudget) * campaignRows.length * 100 : 0
            const displayUtil = Math.min(approxUtil, 100)
            return (
              <Card key={row.campaignId}>
                <Box sx={{ p: 1.5, textAlign: 'center' }}>
                  <Typography
                    sx={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      mb: 0.5,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.campaignName}
                  </Typography>
                  <EChartWrapper
                    option={makeGaugeOption(displayUtil, getUtilizationColor(displayUtil), isDark)}
                    height={120}
                  />
                </Box>
              </Card>
            )
          })}
        </Box>
      )}

      {/* Spend pace chart */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            예산 소진 추이
          </Typography>
          {paceQuery.isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', height: 200 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <EChartWrapper option={spendPaceChart} height={200} />
          )}
        </Box>
      </Card>

      {/* Budget table */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            캠페인별 예산 현황
          </Typography>
          {reportQuery.isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>캠페인</TableCell>
                    <TableCell align="right">일일 예산</TableCell>
                    <TableCell align="right">지출</TableCell>
                    <TableCell align="right">잔여</TableCell>
                    <TableCell sx={{ minWidth: 140 }}>소진율</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {campaignRows.map((row) => {
                    const util = row.spendRatio * 100
                    return (
                      <TableRow key={row.campaignId} hover sx={{ height: 36 }}>
                        <TableCell sx={{ fontWeight: 600, fontSize: '0.6875rem' }}>
                          {row.campaignName}
                        </TableCell>
                        <TableCell align="right">{krwCompact(row.dailyBudget)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{krwCompact(row.spend)}</TableCell>
                        <TableCell align="right">{krwCompact(row.budgetRemaining)}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(util, 100)}
                              color={getProgressColor(util)}
                              sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                            />
                            <Typography
                              sx={{
                                fontSize: '0.6875rem',
                                fontWeight: 700,
                                minWidth: 38,
                                textAlign: 'right',
                                color: getUtilizationColor(util),
                              }}
                            >
                              {util.toFixed(1)}%
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Card>
    </Box>
  )
}
