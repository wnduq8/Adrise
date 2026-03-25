import { createFileRoute } from '@tanstack/react-router'
import { Box, Grid, Typography } from '@mui/material'
import { KpiCard } from '../components/common/KpiCard'
import { DateRangePicker } from '../components/common/DateRangePicker'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/')({
  component: DashboardPage,
})

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

/** Sample spend trend chart option */
const spendChartOption: EChartsOption = {
  tooltip: { trigger: 'axis' },
  grid: { left: 60, right: 20, top: 20, bottom: 40 },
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
    axisLabel: { color: '#64748B', formatter: (v: number) => `${(v / 10000).toFixed(0)}만` },
  },
  series: [
    {
      name: '광고비',
      type: 'line',
      data: [1200000, 1350000, 980000, 1500000, 1420000, 1680000, 1550000],
      smooth: true,
      lineStyle: { color: '#2563EB', width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(37,99,235,0.15)' },
            { offset: 1, color: 'rgba(37,99,235,0)' },
          ],
        },
      },
      itemStyle: { color: '#2563EB' },
    },
  ],
}

function DashboardPage() {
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
        <Typography variant="h4">대시보드</Typography>
        <DateRangePicker />
      </Box>

      {/* KPI cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard
            label="총 광고비"
            value={krwFormat.format(9680000)}
            change={12.5}
            positiveIsGood={false}
          />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="전환수" value="1,284" change={8.3} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="ROAS" value="3.2x" change={-2.1} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="CPA" value={krwFormat.format(7540)} change={-5.4} positiveIsGood={false} />
        </Grid>
      </Grid>

      {/* Spend trend chart */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          p: 3,
        }}
      >
        <Typography variant="h6" sx={{ mb: 2 }}>
          광고비 추이
        </Typography>
        <EChartWrapper option={spendChartOption} height={320} />
      </Box>
    </Box>
  )
}
