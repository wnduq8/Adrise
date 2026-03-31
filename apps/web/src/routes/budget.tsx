import { useMemo, useState, useCallback } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Card,
  Chip,
  CircularProgress,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tooltip,
  useTheme,
} from '@mui/material'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import dayjs from 'dayjs'
import type { EChartsOption } from 'echarts'

import { trpc } from '../trpc/client'
import { useActiveAccount } from '../hooks/useActiveAccount'
import { KpiCard } from '../components/common/KpiCard'
import { DateRangePicker, presetToDateRange } from '../components/common/DateRangePicker'
import type { DatePreset, DateRange } from '../components/common/DateRangePicker'
import { EChartWrapper } from '../components/charts/EChartWrapper'

export const Route = createFileRoute('/budget')({
  component: BudgetPage,
})

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${Math.round(v).toLocaleString('ko-KR')}`
}

function getUtilColor(pct: number): string {
  if (pct >= 90) return '#EF4444'
  if (pct >= 70) return '#F59E0B'
  return '#22C55E'
}

function getProgressColor(pct: number): 'error' | 'warning' | 'success' {
  if (pct >= 90) return 'error'
  if (pct >= 70) return 'warning'
  return 'success'
}

const OBJECTIVE_LABELS: Record<string, string> = {
  OUTCOME_SALES: '구매',
  OUTCOME_ENGAGEMENT: '참여',
  OUTCOME_LEADS: '리드',
  OUTCOME_AWARENESS: '인지도',
  OUTCOME_TRAFFIC: '트래픽',
  OUTCOME_APP_PROMOTION: '앱 설치',
}

const BID_LABELS: Record<string, string> = {
  LOWEST_COST_WITHOUT_CAP: '최저비용',
  LOWEST_COST_WITH_MIN_ROAS: 'ROAS 목표',
  COST_CAP: '비용 한도 (TCPA)',
  LOWEST_COST_WITH_BID_CAP: '입찰 한도',
  BID_CAP: '입찰 한도',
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

  const [dateRange, setDateRange] = useState<DateRange>(presetToDateRange('7d'))
  const handleDateChange = useCallback((_p: DatePreset, r: DateRange) => setDateRange(r), [])

  type SortKey = 'dailyBudget' | 'todaySpend' | 'spendRatio' | 'roas7d' | 'cpa7d' | 'conversions7d'
  const [sortBy, setSortBy] = useState<SortKey>('todaySpend')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  function handleSort(key: SortKey) {
    if (sortBy === key) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(key)
      setSortOrder('desc')
    }
  }

  const availableDatesQuery = useQuery({
    ...trpc.dashboard.getAvailableDates.queryOptions({ accountId: accountId! }),
    enabled: !!accountId,
    staleTime: 5 * 60 * 1000,
  })

  const overviewQuery = useQuery({
    ...trpc.reports.getBudgetOverview.queryOptions({
      accountId: accountId!,
      dateStart: dateRange.dateStart,
      dateEnd: dateRange.dateEnd,
    }),
    enabled: !!accountId,
    staleTime: 30_000,
  })

  const paceQuery = useQuery({
    ...trpc.reports.getSpendPace.queryOptions({
      accountId: accountId!,
      dateStart: dateRange.dateStart,
      dateEnd: dateRange.dateEnd,
    }),
    enabled: !!accountId,
    staleTime: 30_000,
  })

  const trendQuery = useQuery({
    ...trpc.dashboard.getDailyTrend.queryOptions({
      accountId: accountId!,
      dateStart: dateRange.dateStart,
      dateEnd: dateRange.dateEnd,
    }),
    enabled: !!accountId,
  })

  const overview = overviewQuery.data
  const totals = overview?.totals
  const campaignRowsRaw = overview?.campaigns ?? []
  const paceData = paceQuery.data ?? []
  const trend = trendQuery.data ?? []

  const campaignRows = useMemo(() => {
    const copy = [...campaignRowsRaw]
    copy.sort((a, b) => {
      const av = a[sortBy] ?? 0
      const bv = b[sortBy] ?? 0
      return sortOrder === 'desc' ? (bv as number) - (av as number) : (av as number) - (bv as number)
    })
    return copy
  }, [campaignRowsRaw, sortBy, sortOrder])

  // Gauge: always top 4 by today spend (independent of table sort)
  const gaugeRows = useMemo(() =>
    [...campaignRowsRaw]
      .filter((r) => r.dailyBudget > 0)
      .sort((a, b) => b.todaySpend - a.todaySpend)
      .slice(0, 4),
    [campaignRowsRaw],
  )

  // Spend + ROAS + Conversions chart
  const spendRoasChart = useMemo<EChartsOption>(() => ({
    tooltip: { trigger: 'axis', textStyle: { fontSize: 12 } },
    legend: {
      data: ['실 지출', '전환수', 'ROAS'],
      bottom: 0,
      textStyle: { fontSize: 10, color: labelColor },
      itemWidth: 10,
      itemHeight: 10,
    },
    grid: { left: 56, right: 56, top: 16, bottom: 52 },
    xAxis: {
      type: 'category',
      data: paceData.map((d) => dayjs(d.date).format('M/D')),
      axisLine: { lineStyle: { color: isDark ? '#475569' : '#E8ECF1' } },
      axisLabel: { fontSize: 12, color: labelColor },
      axisTick: { show: false },
    },
    yAxis: [
      {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
        axisLabel: {
          fontSize: 11,
          color: labelColor,
          formatter: (v: number) => `${(v / 10000).toFixed(0)}만`,
        },
      },
      {
        type: 'value',
        axisLine: { show: false },
        splitLine: { show: false },
        axisLabel: {
          fontSize: 11,
          color: labelColor,
          formatter: (v: number) => Number.isInteger(v) ? `${v}` : `${v.toFixed(1)}x`,
        },
      },
    ],
    series: [
      {
        name: '실 지출',
        type: 'line',
        data: paceData.map((d) => d.actualSpend),
        smooth: true,
        lineStyle: { color: '#2563EB', width: 2 },
        areaStyle: {
          color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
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
        name: '전환수',
        type: 'bar',
        yAxisIndex: 1,
        data: trend.map((d) => d.conversions),
        barWidth: 16,
        itemStyle: { color: '#7C3AED', opacity: 0.5, borderRadius: [2, 2, 0, 0] },
      },
      {
        name: 'ROAS',
        type: 'line',
        yAxisIndex: 1,
        data: trend.map((d) => d.spend > 0 ? d.roas : 0),
        smooth: true,
        lineStyle: { color: '#22C55E', width: 2 },
        itemStyle: { color: '#22C55E' },
        symbol: 'circle',
        symbolSize: 3,
      },
    ],
  }), [paceData, trend, isDark, labelColor])

  if (!accountId) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <CircularProgress size={32} />
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="h4">예산</Typography>
        <DateRangePicker value="7d" availableDates={availableDatesQuery.data} onChange={handleDateChange} />
      </Box>

      {/* KPI */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)', md: 'repeat(7, 1fr)' },
          gap: 1.5,
        }}
      >
        <KpiCard label="일일 총 예산" value={krwCompact(totals?.dailyBudget ?? 0)} />
        <KpiCard label="금일 지출 (실시간)" value={krwCompact(totals?.todaySpend ?? 0)} />
        <KpiCard label="잔여 예산" value={krwCompact(totals?.remaining ?? 0)} />
        <KpiCard label="소진율" value={`${(totals?.utilizationPct ?? 0).toFixed(1)}%`} />
        <KpiCard label="기간 총 지출" value={krwCompact(totals?.periodSpend ?? 0)} />
        <KpiCard label="기간 ROAS" value={`${(totals?.avgRoas7d ?? 0).toFixed(1)}x`} />
        <KpiCard label="기간 CPA" value={krwCompact(totals?.avgCpa7d ?? 0)} />
      </Box>
      <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mt: -0.5 }}>
        일일 예산·금일 지출·잔여·소진율은 15분 주기 실시간 데이터이며, 기간 총 지출·ROAS·CPA는 전일까지 확정된 수집 데이터 기준입니다.
      </Typography>

      {/* 게이지 차트 — 상위 캠페인 소진율 */}
      {gaugeRows.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${Math.min(gaugeRows.length, 4)}, 1fr)` },
            gap: 1.5,
          }}
        >
          {gaugeRows.map((row) => {
            const util = row.spendRatio * 100
            return (
              <Card key={row.campaignId}>
                <Box sx={{ p: 1.5, textAlign: 'center' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5, mb: 0.5 }}>
                    <Typography
                      sx={{
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '80%',
                      }}
                    >
                      {row.campaignName}
                    </Typography>
                    <Chip
                      label={row.effectiveStatus === 'ACTIVE' ? '실행중' : '일시정지'}
                      size="small"
                      color={row.effectiveStatus === 'ACTIVE' ? 'success' : 'default'}
                      variant="outlined"
                      sx={{ fontSize: '0.5rem', height: 18 }}
                    />
                  </Box>
                  <EChartWrapper
                    option={makeGaugeOption(util, getUtilColor(util), isDark)}
                    height={120}
                  />
                </Box>
              </Card>
            )
          })}
        </Box>
      )}

      {/* 지출 추이 + ROAS */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
              일별 지출 · 전환 · ROAS 추이
            </Typography>
            <Tooltip
              title={
                <Box sx={{ fontSize: '0.6875rem', lineHeight: 1.6 }}>
                  <div><strong>실 지출</strong>: 일별 실제 광고비</div>
                  <div><strong>전환수</strong>: 일별 구매 건수 (막대)</div>
                  <div><strong>ROAS</strong>: 광고비 대비 매출 비율 (1.0x 이상이면 투자 대비 이득)</div>
                </Box>
              }
              arrow
              placement="top"
            >
              <InfoOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary', cursor: 'help' }} />
            </Tooltip>
          </Box>
          {paceQuery.isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', height: 220 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <EChartWrapper option={spendRoasChart} height={220} />
          )}
          <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
            <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', lineHeight: 1.5 }}>
              💡 지출이 늘어나는데 전환 막대도 함께 늘면 → 예산을 효율적으로 쓰고 있는 상태
            </Typography>
            <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', lineHeight: 1.5 }}>
              ⚠️ 지출은 늘었는데 ROAS가 떨어지면 → 비용 대비 매출이 줄고 있으므로 소재·타겟 점검 필요
            </Typography>
            <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', lineHeight: 1.5 }}>
              📊 지출이 급격히 늘었는데 전환이 정체되면 → 예산 효율이 떨어지고 있으므로 입찰 전략이나 타겟 재검토
            </Typography>
          </Box>
        </Box>
      </Card>

      {/* 캠페인 예산 테이블 */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>
              캠페인별 예산 현황
            </Typography>
            <Tooltip
              title={
                <Box sx={{ fontSize: '0.6875rem', lineHeight: 1.6 }}>
                  <div><strong>캠페인·상태·목표·입찰·일일 예산·지출·소진율</strong>: 현재 시점 기준 (실시간)</div>
                  <div><strong>ROAS·CPA·전환</strong>: 상단에서 선택한 기간 기준</div>
                </Box>
              }
              arrow
              placement="top"
            >
              <InfoOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary', cursor: 'help' }} />
            </Tooltip>
          </Box>
          {overviewQuery.isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>캠페인</TableCell>
                    <TableCell align="center">상태</TableCell>
                    <TableCell>목표</TableCell>
                    <TableCell>입찰</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <TableSortLabel active={sortBy === 'dailyBudget'} direction={sortBy === 'dailyBudget' ? sortOrder : 'desc'} onClick={() => handleSort('dailyBudget')}>
                        일일 예산
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <TableSortLabel active={sortBy === 'todaySpend'} direction={sortBy === 'todaySpend' ? sortOrder : 'desc'} onClick={() => handleSort('todaySpend')}>
                        지출
                      </TableSortLabel>
                    </TableCell>
                    <TableCell sx={{ minWidth: 120, whiteSpace: 'nowrap' }}>
                      <TableSortLabel active={sortBy === 'spendRatio'} direction={sortBy === 'spendRatio' ? sortOrder : 'desc'} onClick={() => handleSort('spendRatio')}>
                        소진율
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <TableSortLabel active={sortBy === 'roas7d'} direction={sortBy === 'roas7d' ? sortOrder : 'desc'} onClick={() => handleSort('roas7d')}>
                        ROAS
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <TableSortLabel active={sortBy === 'cpa7d'} direction={sortBy === 'cpa7d' ? sortOrder : 'desc'} onClick={() => handleSort('cpa7d')}>
                        CPA
                      </TableSortLabel>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <TableSortLabel active={sortBy === 'conversions7d'} direction={sortBy === 'conversions7d' ? sortOrder : 'desc'} onClick={() => handleSort('conversions7d')}>
                        전환
                      </TableSortLabel>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {campaignRows.map((row) => {
                    const util = row.spendRatio * 100
                    const isOverBudget = util >= 90
                    const isIdle = row.todaySpend === 0

                    return (
                      <TableRow
                        key={row.campaignId}
                        hover
                        sx={{
                          height: 40,
                          bgcolor: isOverBudget ? 'rgba(239,68,68,0.04)' : isIdle ? 'rgba(148,163,184,0.04)' : undefined,
                        }}
                      >
                        <TableCell sx={{ fontWeight: 600, fontSize: '0.6875rem', maxWidth: 180 }}>
                          <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {row.campaignName}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={row.effectiveStatus === 'ACTIVE' ? '실행중' : row.effectiveStatus === 'PAUSED' ? '정지' : row.effectiveStatus}
                            size="small"
                            color={row.effectiveStatus === 'ACTIVE' ? 'success' : 'default'}
                            variant="outlined"
                            sx={{ fontSize: '0.5625rem', height: 22 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>
                            {OBJECTIVE_LABELS[row.objective ?? ''] ?? row.objective ?? '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>
                            {BID_LABELS[row.bidStrategy ?? ''] ?? row.bidStrategy ?? '-'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{krwCompact(row.dailyBudget)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{krwCompact(row.todaySpend)}</TableCell>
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
                                color: getUtilColor(util),
                              }}
                            >
                              {isIdle ? (
                                <Chip label="미집행" size="small" variant="outlined" sx={{ fontSize: '0.5rem', height: 18, color: 'text.secondary' }} />
                              ) : (
                                `${util.toFixed(1)}%`
                              )}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            sx={{
                              fontSize: '0.6875rem',
                              fontWeight: 600,
                              color: row.roas7d >= 3 ? '#22C55E' : row.roas7d >= 1 ? 'text.primary' : '#EF4444',
                            }}
                          >
                            {row.roas7d > 0 ? `${row.roas7d.toFixed(1)}x` : '-'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography sx={{ fontSize: '0.6875rem' }}>
                            {row.cpa7d > 0 ? krwCompact(row.cpa7d) : '-'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography sx={{ fontSize: '0.6875rem' }}>
                            {row.conversions7d > 0 ? row.conversions7d.toLocaleString('ko-KR') : '-'}
                          </Typography>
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
