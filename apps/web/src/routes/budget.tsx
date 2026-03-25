import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Card,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material'
import { KpiCard } from '../components/common/KpiCard'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/budget')({
  component: BudgetPage,
})

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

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

const totalBudget = BUDGET_DATA.reduce((s, r) => s + r.dailyBudget, 0)
const totalSpent = BUDGET_DATA.reduce((s, r) => s + r.spent, 0)
const totalRemaining = totalBudget - totalSpent
const overallUtil = (totalSpent / totalBudget) * 100

/* Spend pace chart */
const spendPaceChart: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  legend: {
    data: ['실 지출', '예산 페이스'],
    bottom: 0,
    textStyle: { fontSize: 10 },
    itemWidth: 10,
    itemHeight: 10,
  },
  grid: { left: 48, right: 16, top: 12, bottom: 28 },
  xAxis: {
    type: 'category',
    data: ['3/19', '3/20', '3/21', '3/22', '3/23', '3/24', '3/25'],
    axisLine: { lineStyle: { color: '#E8ECF1' } },
    axisLabel: { fontSize: 10, color: '#94A3B8' },
    axisTick: { show: false },
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: { lineStyle: { color: '#F1F5F9' } },
    axisLabel: {
      fontSize: 10,
      color: '#94A3B8',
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
      data: [1400000, 1400000, 1400000, 1400000, 1400000, 1400000, 1400000],
      lineStyle: { color: '#94A3B8', width: 1.5, type: 'dashed' },
      itemStyle: { color: '#94A3B8' },
      symbol: 'none',
    },
  ],
}

/* Gauge charts for each campaign */
function makeGaugeOption(util: number, color: string): EChartsOption {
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
          lineStyle: { width: 10, color: [[1, '#E8ECF1']] },
          roundCap: true,
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        detail: {
          valueAnimation: true,
          fontSize: 16,
          fontWeight: 700,
          color: '#0F172A',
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
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header */}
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
          change={6.2}
          positiveIsGood={false}
          sparkline={[120, 135, 98, 150, 142, 168, 117]}
        />
        <KpiCard label="잔여 예산" value={krwCompact(totalRemaining)} />
        <KpiCard label="전체 소진율" value={`${overallUtil.toFixed(1)}%`} />
      </Box>

      {/* Gauge charts row */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            md: `repeat(${BUDGET_DATA.length}, 1fr)`,
          },
          gap: 1.5,
        }}
      >
        {BUDGET_DATA.map((row) => (
          <Card key={row.campaign}>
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
                {row.campaign}
              </Typography>
              <EChartWrapper
                option={makeGaugeOption(row.utilization, getUtilizationColor(row.utilization))}
                height={120}
              />
            </Box>
          </Card>
        ))}
      </Box>

      {/* Spend pace chart */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            예산 소진 추이
          </Typography>
          <EChartWrapper option={spendPaceChart} height={200} />
        </Box>
      </Card>

      {/* Budget table with progress bars */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            캠페인별 예산 현황
          </Typography>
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
                {BUDGET_DATA.map((row) => (
                  <TableRow key={row.campaign} hover sx={{ height: 36 }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.6875rem' }}>
                      {row.campaign}
                    </TableCell>
                    <TableCell align="right">{krwCompact(row.dailyBudget)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {krwCompact(row.spent)}
                    </TableCell>
                    <TableCell align="right">{krwCompact(row.remaining)}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={row.utilization}
                          color={getProgressColor(row.utilization)}
                          sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                        />
                        <Typography
                          sx={{
                            fontSize: '0.6875rem',
                            fontWeight: 700,
                            minWidth: 38,
                            textAlign: 'right',
                            color: getUtilizationColor(row.utilization),
                          }}
                        >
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
      </Card>
    </Box>
  )
}
