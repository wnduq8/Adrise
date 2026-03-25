import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Breadcrumbs,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

const performanceChart: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  legend: {
    data: ['지출', '전환'],
    bottom: 0,
    textStyle: { fontSize: 10 },
    itemWidth: 10,
    itemHeight: 10,
  },
  grid: { left: 48, right: 40, top: 12, bottom: 28 },
  xAxis: {
    type: 'category',
    data: ['3/19', '3/20', '3/21', '3/22', '3/23', '3/24', '3/25'],
    axisLine: { lineStyle: { color: '#E8ECF1' } },
    axisLabel: { fontSize: 10, color: '#94A3B8' },
    axisTick: { show: false },
  },
  yAxis: [
    {
      type: 'value',
      name: '지출',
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
      name: '전환',
      axisLine: { show: false },
      splitLine: { show: false },
      axisLabel: { fontSize: 10, color: '#94A3B8' },
    },
  ],
  series: [
    {
      name: '지출',
      type: 'bar',
      data: [60000, 72000, 55000, 81000, 78000, 85000, 70000],
      itemStyle: { color: '#2563EB', borderRadius: [3, 3, 0, 0] },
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
      symbol: 'circle',
      symbolSize: 3,
    },
  ],
}

/* Ad set table */
interface AdSetRow {
  name: string
  status: 'ACTIVE' | 'PAUSED'
  budget: number
  spend: number
  impressions: number
  ctr: number
  conversions: number
  roas: number
}

const AD_SETS: AdSetRow[] = [
  { name: '봄세일_관심사_25-44F', status: 'ACTIVE', budget: 200000, spend: 178000, impressions: 52000, ctr: 3.4, conversions: 82, roas: 4.8 },
  { name: '봄세일_LAL_구매자', status: 'ACTIVE', budget: 150000, spend: 132000, impressions: 38000, ctr: 3.2, conversions: 58, roas: 4.5 },
  { name: '봄세일_리타겟_7일', status: 'ACTIVE', budget: 100000, spend: 85000, impressions: 22000, ctr: 5.1, conversions: 35, roas: 5.2 },
  { name: '봄세일_브로드_전연령', status: 'PAUSED', budget: 50000, spend: 28000, impressions: 13000, ctr: 1.8, conversions: 12, roas: 2.1 },
]

function CampaignDetailPage() {
  const { id } = Route.useParams()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Breadcrumb */}
      <Breadcrumbs
        separator={<NavigateNextIcon sx={{ fontSize: 14 }} />}
        sx={{ '& .MuiBreadcrumbs-li': { fontSize: '0.75rem' } }}
      >
        <Link to="/campaigns" style={{ textDecoration: 'none', color: '#94A3B8', fontSize: '0.75rem' }}>
          캠페인
        </Link>
        <Typography sx={{ fontWeight: 500, fontSize: '0.75rem' }}>
          캠페인 #{id}
        </Typography>
      </Breadcrumbs>

      {/* Title + status */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Typography variant="h4">[전환] 봄 시즌 프로모션</Typography>
        <StatusChip status="ACTIVE" showLabel />
      </Box>

      {/* Campaign info bar */}
      <Card>
        <Box
          sx={{
            p: 1.5,
            display: 'flex',
            gap: 3,
            flexWrap: 'wrap',
            fontSize: '0.6875rem',
            color: 'text.secondary',
          }}
        >
          <span>캠페인 ID: {id}</span>
          <span>목표: 전환</span>
          <span>예산: ₩50만/일</span>
          <span>기간: 2026.03.01 ~ 진행중</span>
          <span>최적화: 전환(구매)</span>
        </Box>
      </Card>

      {/* KPI strip */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(4, 1fr)',
            md: 'repeat(6, 1fr)',
          },
          gap: 1.5,
        }}
      >
        <KpiCard
          label="지출"
          value={krwCompact(423000)}
          change={5.2}
          positiveIsGood={false}
          sparkline={[55, 62, 58, 72, 68, 78, 70]}
        />
        <KpiCard
          label="노출"
          value="12.5만"
          change={8.1}
          sparkline={[15, 18, 16, 20, 19, 22, 21]}
        />
        <KpiCard label="클릭" value="3,750" change={6.4} sparkline={[450, 520, 480, 580, 560, 620, 540]} />
        <KpiCard label="전환" value="187" change={12.4} sparkline={[24, 30, 22, 35, 33, 38, 28]} />
        <KpiCard
          label="CPA"
          value="₩2,262"
          change={-6.8}
          positiveIsGood={false}
          sparkline={[2500, 2400, 2550, 2310, 2350, 2240, 2262]}
        />
        <KpiCard
          label="ROAS"
          value="4.2x"
          change={3.1}
          sparkline={[3.8, 4.0, 3.9, 4.3, 4.1, 4.4, 4.2]}
        />
      </Box>

      {/* Performance chart */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            일별 성과
          </Typography>
          <EChartWrapper option={performanceChart} height={240} />
        </Box>
      </Card>

      {/* Ad sets table */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            광고 세트
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 28 }} />
                  <TableCell>광고 세트</TableCell>
                  <TableCell align="right">예산</TableCell>
                  <TableCell align="right">지출</TableCell>
                  <TableCell align="right">노출</TableCell>
                  <TableCell align="right">CTR</TableCell>
                  <TableCell align="right">전환</TableCell>
                  <TableCell align="right">ROAS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {AD_SETS.map((as) => (
                  <TableRow key={as.name} hover sx={{ height: 36 }}>
                    <TableCell sx={{ p: '4px 8px' }}>
                      <StatusChip status={as.status} />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.6875rem' }}>
                      {as.name}
                    </TableCell>
                    <TableCell align="right">{krwCompact(as.budget)}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {krwCompact(as.spend)}
                    </TableCell>
                    <TableCell align="right">
                      {as.impressions.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">{as.ctr.toFixed(1)}%</TableCell>
                    <TableCell align="right">{as.conversions}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 700,
                        color: as.roas >= 3 ? '#22C55E' : as.roas >= 2 ? '#F59E0B' : '#EF4444',
                      }}
                    >
                      {as.roas.toFixed(1)}x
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
