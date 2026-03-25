import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
} from '@mui/material'
import DownloadIcon from '@mui/icons-material/Download'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/reports')({
  component: ReportsPage,
})

type Period = 'daily' | 'weekly' | 'monthly'

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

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

const trendChart: EChartsOption = {
  tooltip: { trigger: 'axis' },
  legend: { data: ['광고비', 'ROAS'], bottom: 0 },
  grid: { left: 60, right: 50, top: 20, bottom: 50 },
  xAxis: {
    type: 'category',
    data: DAILY_DATA.map((d) => d.date.slice(5)).reverse(),
    axisLine: { lineStyle: { color: '#E2E8F0' } },
    axisLabel: { color: '#64748B' },
  },
  yAxis: [
    {
      type: 'value',
      name: '광고비',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLabel: { color: '#64748B', formatter: (v: number) => `${(v / 10000).toFixed(0)}만` },
    },
    {
      type: 'value',
      name: 'ROAS',
      axisLine: { show: false },
      splitLine: { show: false },
      axisLabel: { color: '#64748B', formatter: (v: number) => `${v}x` },
    },
  ],
  series: [
    {
      name: '광고비',
      type: 'bar',
      data: [...DAILY_DATA].reverse().map((d) => d.spend),
      itemStyle: { color: '#2563EB', borderRadius: [4, 4, 0, 0] },
      barWidth: '40%',
    },
    {
      name: 'ROAS',
      type: 'line',
      yAxisIndex: 1,
      data: [...DAILY_DATA].reverse().map((d) => d.roas),
      smooth: true,
      lineStyle: { color: '#7C3AED', width: 2 },
      itemStyle: { color: '#7C3AED' },
    },
  ],
}

const PERIOD_LABELS: Record<Period, string> = {
  daily: '일간',
  weekly: '주간',
  monthly: '월간',
}

function ReportsPage() {
  const [period, setPeriod] = useState<Period>('daily')

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Typography variant="h4">리포트</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <ToggleButtonGroup
            value={period}
            exclusive
            onChange={(_, v) => v && setPeriod(v)}
            size="small"
          >
            <ToggleButton value="daily">일간</ToggleButton>
            <ToggleButton value="weekly">주간</ToggleButton>
            <ToggleButton value="monthly">월간</ToggleButton>
          </ToggleButtonGroup>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon />}
          >
            CSV 내보내기
          </Button>
        </Box>
      </Box>

      {/* Trend chart */}
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {PERIOD_LABELS[period]} 성과 추이
          </Typography>
          <EChartWrapper option={trendChart} height={320} />
        </CardContent>
      </Card>

      {/* Data table */}
      <TableContainer component={Paper} variant="outlined">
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
              <TableRow key={row.date} hover>
                <TableCell>{row.date}</TableCell>
                <TableCell align="right">{krwFormat.format(row.spend)}</TableCell>
                <TableCell align="right">{row.impressions.toLocaleString('ko-KR')}</TableCell>
                <TableCell align="right">{row.clicks.toLocaleString('ko-KR')}</TableCell>
                <TableCell align="right">{row.ctr.toFixed(1)}%</TableCell>
                <TableCell align="right">{row.conversions.toLocaleString('ko-KR')}</TableCell>
                <TableCell align="right">{krwFormat.format(row.cpa)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  {row.roas.toFixed(1)}x
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
