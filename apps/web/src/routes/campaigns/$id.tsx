import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Grid,
  Breadcrumbs,
  Card,
  CardContent,
} from '@mui/material'
import { Link } from '@tanstack/react-router'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import { KpiCard } from '../../components/common/KpiCard'
import { StatusChip } from '../../components/common/StatusChip'
import { EChartWrapper } from '../../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/campaigns/$id')({
  component: CampaignDetailPage,
})

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

const performanceChart: EChartsOption = {
  tooltip: { trigger: 'axis' },
  legend: { data: ['지출', '전환'], bottom: 0 },
  grid: { left: 60, right: 60, top: 20, bottom: 50 },
  xAxis: {
    type: 'category',
    data: ['3/19', '3/20', '3/21', '3/22', '3/23', '3/24', '3/25'],
    axisLine: { lineStyle: { color: '#E2E8F0' } },
    axisLabel: { color: '#64748B' },
  },
  yAxis: [
    {
      type: 'value',
      name: '지출',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLabel: {
        color: '#64748B',
        formatter: (v: number) => `${(v / 10000).toFixed(0)}만`,
      },
    },
    {
      type: 'value',
      name: '전환',
      axisLine: { show: false },
      splitLine: { show: false },
      axisLabel: { color: '#64748B' },
    },
  ],
  series: [
    {
      name: '지출',
      type: 'bar',
      data: [60000, 72000, 55000, 81000, 78000, 85000, 70000],
      itemStyle: { color: '#2563EB', borderRadius: [4, 4, 0, 0] },
      barWidth: '40%',
    },
    {
      name: '전환',
      type: 'line',
      yAxisIndex: 1,
      data: [24, 30, 22, 35, 33, 38, 28],
      smooth: true,
      lineStyle: { color: '#7C3AED', width: 2 },
      itemStyle: { color: '#7C3AED' },
    },
  ],
}

function CampaignDetailPage() {
  const { id } = Route.useParams()

  return (
    <Box>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
        <Link to="/campaigns" style={{ textDecoration: 'none', color: '#64748B' }}>
          캠페인
        </Link>
        <Typography color="text.primary" sx={{ fontWeight: 500 }}>
          캠페인 #{id}
        </Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Typography variant="h4">[전환] 봄 시즌 프로모션</Typography>
        <StatusChip status="ACTIVE" />
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="지출" value={krwFormat.format(423000)} change={5.2} positiveIsGood={false} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="전환" value="187" change={12.4} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="CPA" value={krwFormat.format(2262)} change={-6.8} positiveIsGood={false} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="ROAS" value="4.2x" change={3.1} />
        </Grid>
      </Grid>

      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            일별 성과
          </Typography>
          <EChartWrapper option={performanceChart} height={360} />
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>
            캠페인 정보
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            캠페인 ID: {id} | 목표: 전환 | 예산: {krwFormat.format(500000)}/일 | 기간: 2026.03.01 ~ 진행중
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
