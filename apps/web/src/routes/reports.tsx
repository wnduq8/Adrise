import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
} from '@mui/material'
import DownloadIcon from '@mui/icons-material/Download'
import { KpiCard } from '../components/common/KpiCard'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/reports')({
  component: ReportsPage,
})

type Period = 'daily' | 'weekly' | 'monthly'

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

interface ReportRow {
  date: string
  spend: number
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  cpa: number
  roas: number
}

const DAILY_DATA: ReportRow[] = [
  { date: '2026-03-25', spend: 1550000, impressions: 485000, clicks: 14550, ctr: 3.0, conversions: 465, cpa: 3333, roas: 3.8 },
  { date: '2026-03-24', spend: 1680000, impressions: 520000, clicks: 15600, ctr: 3.0, conversions: 504, cpa: 3333, roas: 4.1 },
  { date: '2026-03-23', spend: 1420000, impressions: 445000, clicks: 13350, ctr: 3.0, conversions: 427, cpa: 3326, roas: 3.6 },
  { date: '2026-03-22', spend: 1500000, impressions: 470000, clicks: 14100, ctr: 3.0, conversions: 450, cpa: 3333, roas: 3.9 },
  { date: '2026-03-21', spend: 980000, impressions: 310000, clicks: 9300, ctr: 3.0, conversions: 294, cpa: 3333, roas: 3.2 },
  { date: '2026-03-20', spend: 1350000, impressions: 425000, clicks: 12750, ctr: 3.0, conversions: 405, cpa: 3333, roas: 3.7 },
  { date: '2026-03-19', spend: 1200000, impressions: 380000, clicks: 11400, ctr: 3.0, conversions: 360, cpa: 3333, roas: 3.4 },
]

const reversed = [...DAILY_DATA].reverse()

const trendChart: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  legend: {
    data: ['광고비', 'ROAS'],
    bottom: 0,
    textStyle: { fontSize: 10 },
    itemWidth: 10,
    itemHeight: 10,
  },
  grid: { left: 50, right: 40, top: 12, bottom: 28 },
  xAxis: {
    type: 'category',
    data: reversed.map((d) => d.date.slice(5)),
    axisLine: { lineStyle: { color: '#E8ECF1' } },
    axisLabel: { fontSize: 10, color: '#94A3B8' },
    axisTick: { show: false },
  },
  yAxis: [
    {
      type: 'value',
      name: '광고비',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLabel: {
        fontSize: 10,
        color: '#94A3B8',
        formatter: (v: number) => `${(v / 10000).toFixed(0)}만`,
      },
    },
    {
      type: 'value',
      name: 'ROAS',
      axisLine: { show: false },
      splitLine: { show: false },
      axisLabel: { fontSize: 10, color: '#94A3B8', formatter: (v: number) => `${v}x` },
    },
  ],
  series: [
    {
      name: '광고비',
      type: 'bar',
      data: reversed.map((d) => d.spend),
      itemStyle: { color: '#2563EB', borderRadius: [3, 3, 0, 0] },
      barWidth: '40%',
    },
    {
      name: 'ROAS',
      type: 'line',
      yAxisIndex: 1,
      data: reversed.map((d) => d.roas),
      smooth: true,
      lineStyle: { color: '#7C3AED', width: 2 },
      itemStyle: { color: '#7C3AED' },
      symbol: 'circle',
      symbolSize: 3,
    },
  ],
}

/* Period comparison KPIs */
const totalSpend = DAILY_DATA.reduce((s, d) => s + d.spend, 0)
const totalConversions = DAILY_DATA.reduce((s, d) => s + d.conversions, 0)
const avgRoas = DAILY_DATA.reduce((s, d) => s + d.roas, 0) / DAILY_DATA.length
const avgCpa = Math.round(totalSpend / totalConversions)

function ReportsPage() {
  const [period, setPeriod] = useState<Period>('daily')

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography variant="h4">리포트</Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<DownloadIcon sx={{ fontSize: 14 }} />}
          sx={{ fontSize: '0.75rem' }}
        >
          CSV 내보내기
        </Button>
      </Box>

      {/* Period comparison KPI cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 1.5,
        }}
      >
        <KpiCard
          label="기간 총 지출"
          value={krwCompact(totalSpend)}
          change={8.5}
          positiveIsGood={false}
          sparkline={reversed.map((d) => d.spend / 10000)}
        />
        <KpiCard
          label="기간 총 전환"
          value={totalConversions.toLocaleString('ko-KR')}
          change={11.2}
          sparkline={reversed.map((d) => d.conversions)}
        />
        <KpiCard
          label="평균 ROAS"
          value={`${avgRoas.toFixed(1)}x`}
          change={4.3}
          sparkline={reversed.map((d) => d.roas)}
        />
        <KpiCard
          label="평균 CPA"
          value={krwCompact(avgCpa)}
          change={-3.1}
          positiveIsGood={false}
          sparkline={reversed.map((d) => d.cpa)}
        />
      </Box>

      {/* Period tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={period}
          onChange={(_, v) => setPeriod(v)}
          sx={{ minHeight: 36 }}
        >
          <Tab label="일간" value="daily" />
          <Tab label="주간" value="weekly" />
          <Tab label="월간" value="monthly" />
        </Tabs>
      </Box>

      {/* Trend chart */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            성과 추이
          </Typography>
          <EChartWrapper option={trendChart} height={220} />
        </Box>
      </Card>

      {/* Data table */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            상세 데이터
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>날짜</TableCell>
                  <TableCell align="right">광고비</TableCell>
                  <TableCell align="right">노출</TableCell>
                  <TableCell align="right">클릭</TableCell>
                  <TableCell align="right">CTR</TableCell>
                  <TableCell align="right">전환</TableCell>
                  <TableCell align="right">CPA</TableCell>
                  <TableCell align="right">ROAS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {DAILY_DATA.map((row) => (
                  <TableRow key={row.date} hover sx={{ height: 36 }}>
                    <TableCell sx={{ fontWeight: 500 }}>{row.date}</TableCell>
                    <TableCell align="right">{krwCompact(row.spend)}</TableCell>
                    <TableCell align="right">
                      {row.impressions.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">
                      {row.clicks.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">{row.ctr.toFixed(1)}%</TableCell>
                    <TableCell align="right">
                      {row.conversions.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">{krwCompact(row.cpa)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 700,
                        color: row.roas >= 3.5 ? '#22C55E' : row.roas >= 3 ? '#F59E0B' : '#EF4444',
                      }}
                    >
                      {row.roas.toFixed(1)}x
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Card>
    </Box>
  )
}
