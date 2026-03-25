import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material'
import { KpiCard } from '../components/common/KpiCard'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/budget')({
  component: BudgetPage,
})

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

interface BudgetRow {
  campaign: string
  dailyBudget: number
  spent: number
  remaining: number
  utilization: number
}

const BUDGET_DATA: BudgetRow[] = [
  { campaign: '[전환] 봄 시즌 프로모션', dailyBudget: 500000, spent: 423000, remaining: 77000, utilization: 84.6 },
  { campaign: '[트래픽] 브랜드 인지도', dailyBudget: 300000, spent: 289000, remaining: 11000, utilization: 96.3 },
  { campaign: '[리타겟팅] 장바구니 이탈', dailyBudget: 200000, spent: 145000, remaining: 55000, utilization: 72.5 },
  { campaign: '[전환] 신제품 런칭', dailyBudget: 400000, spent: 312000, remaining: 88000, utilization: 78.0 },
]

function getUtilizationColor(pct: number): 'success' | 'warning' | 'error' {
  if (pct >= 90) return 'error'
  if (pct >= 70) return 'warning'
  return 'success'
}

const spendPaceChart: EChartsOption = {
  tooltip: { trigger: 'axis' },
  legend: { data: ['실 지출', '예산 페이스'], bottom: 0 },
  grid: { left: 60, right: 20, top: 20, bottom: 50 },
  xAxis: {
    type: 'category',
    data: ['3/19', '3/20', '3/21', '3/22', '3/23', '3/24', '3/25'],
    axisLine: { lineStyle: { color: '#E2E8F0' } },
    axisLabel: { color: '#64748B' },
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: { lineStyle: { color: '#F1F5F9' } },
    axisLabel: {
      color: '#64748B',
      formatter: (v: number) => `${(v / 10000).toFixed(0)}만`,
    },
  },
  series: [
    {
      name: '실 지출',
      type: 'line',
      data: [1200000, 1350000, 980000, 1500000, 1420000, 1680000, 1169000],
      smooth: true,
      lineStyle: { color: '#2563EB', width: 2 },
      itemStyle: { color: '#2563EB' },
    },
    {
      name: '예산 페이스',
      type: 'line',
      data: [1400000, 1400000, 1400000, 1400000, 1400000, 1400000, 1400000],
      lineStyle: { color: '#E2E8F0', width: 2, type: 'dashed' },
      itemStyle: { color: '#E2E8F0' },
      symbol: 'none',
    },
  ],
}

function BudgetPage() {
  const totalBudget = BUDGET_DATA.reduce((s, r) => s + r.dailyBudget, 0)
  const totalSpent = BUDGET_DATA.reduce((s, r) => s + r.spent, 0)
  const totalRemaining = totalBudget - totalSpent

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        예산
      </Typography>

      {/* Summary KPIs */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid xs={12} sm={4}>
          <KpiCard label="일일 총 예산" value={krwFormat.format(totalBudget)} />
        </Grid>
        <Grid xs={12} sm={4}>
          <KpiCard label="금일 지출" value={krwFormat.format(totalSpent)} change={6.2} positiveIsGood={false} />
        </Grid>
        <Grid xs={12} sm={4}>
          <KpiCard label="잔여 예산" value={krwFormat.format(totalRemaining)} />
        </Grid>
      </Grid>

      {/* Spend pace chart */}
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            예산 소진 추이
          </Typography>
          <EChartWrapper option={spendPaceChart} height={320} />
        </CardContent>
      </Card>

      {/* Campaign budget table */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>캠페인</TableCell>
              <TableCell align="right">일일 예산</TableCell>
              <TableCell align="right">지출</TableCell>
              <TableCell align="right">잔여</TableCell>
              <TableCell sx={{ minWidth: 180 }}>소진율</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {BUDGET_DATA.map((row) => (
              <TableRow key={row.campaign} hover>
                <TableCell sx={{ fontWeight: 600 }}>{row.campaign}</TableCell>
                <TableCell align="right">{krwFormat.format(row.dailyBudget)}</TableCell>
                <TableCell align="right">{krwFormat.format(row.spent)}</TableCell>
                <TableCell align="right">{krwFormat.format(row.remaining)}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={row.utilization}
                      color={getUtilizationColor(row.utilization)}
                      sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 45 }}>
                      {row.utilization.toFixed(1)}%
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
