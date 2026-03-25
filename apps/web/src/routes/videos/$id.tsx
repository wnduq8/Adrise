import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Card,
  Breadcrumbs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material'
import { Link } from '@tanstack/react-router'
import NavigateNextIcon from '@mui/icons-material/NavigateNext'
import { VideoPlayer } from '../../components/video/VideoPlayer'
import { KpiCard } from '../../components/common/KpiCard'
import { EChartWrapper } from '../../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/videos/$id')({
  component: VideoDetailPage,
})

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

/* Watch funnel chart */
const funnelOption: EChartsOption = {
  tooltip: { trigger: 'item', textStyle: { fontSize: 11 } },
  series: [
    {
      type: 'funnel',
      left: 16,
      right: 16,
      top: 8,
      bottom: 8,
      min: 0,
      max: 100,
      gap: 2,
      label: { show: true, position: 'inside', fontSize: 10, color: '#fff' },
      data: [
        { value: 100, name: '노출', itemStyle: { color: '#2563EB' } },
        { value: 68, name: '3초 조회', itemStyle: { color: '#3B82F6' } },
        { value: 42, name: '25% 시청', itemStyle: { color: '#60A5FA' } },
        { value: 28, name: '50% 시청', itemStyle: { color: '#93C5FD' } },
        { value: 15, name: '75% 시청', itemStyle: { color: '#BFDBFE' } },
        { value: 8, name: '완료', itemStyle: { color: '#DBEAFE' } },
      ],
    },
  ],
}

/* Daily trend */
const dailyTrendOption: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  legend: {
    data: ['조회수', '전환'],
    bottom: 0,
    textStyle: { fontSize: 10 },
    itemWidth: 10,
    itemHeight: 10,
  },
  grid: { left: 40, right: 40, top: 12, bottom: 28 },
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
      name: '조회',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
      axisLabel: { fontSize: 10, color: '#94A3B8' },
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
      name: '조회수',
      type: 'line',
      data: [4200, 5100, 3800, 6200, 5800, 7100, 6400],
      smooth: true,
      lineStyle: { color: '#7C3AED', width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(124,58,237,0.1)' },
            { offset: 1, color: 'rgba(124,58,237,0)' },
          ],
        },
      },
      itemStyle: { color: '#7C3AED' },
      symbol: 'circle',
      symbolSize: 3,
    },
    {
      name: '전환',
      type: 'bar',
      yAxisIndex: 1,
      data: [12, 15, 10, 18, 16, 21, 19],
      itemStyle: { color: '#2563EB', borderRadius: [2, 2, 0, 0] },
      barWidth: '35%',
    },
  ],
}

/* Ads using this video */
interface AdRow {
  name: string
  campaign: string
  spend: number
  impressions: number
  ctr: number
  roas: number
}

const ADS_TABLE: AdRow[] = [
  { name: '봄세일_메인_A', campaign: '[전환] 봄 시즌 프로모션', spend: 650000, impressions: 82000, ctr: 4.5, roas: 5.2 },
  { name: '봄세일_메인_B', campaign: '[전환] 봄 시즌 프로모션', spend: 380000, impressions: 28000, ctr: 3.8, roas: 4.8 },
  { name: '봄세일_리타겟', campaign: '[리타겟팅] 장바구니 이탈', spend: 220000, impressions: 15000, ctr: 6.2, roas: 7.1 },
]

function VideoDetailPage() {
  const { id } = Route.useParams()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Breadcrumb */}
      <Breadcrumbs
        separator={<NavigateNextIcon sx={{ fontSize: 14 }} />}
        sx={{ '& .MuiBreadcrumbs-li': { fontSize: '0.75rem' } }}
      >
        <Link to="/videos" style={{ textDecoration: 'none', color: '#94A3B8', fontSize: '0.75rem' }}>
          영상
        </Link>
        <Typography sx={{ fontWeight: 500, fontSize: '0.75rem' }}>
          영상 #{id}
        </Typography>
      </Breadcrumbs>

      {/* Split view: video player (60%) + KPIs + funnel (40%) */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' },
          gap: 1.5,
        }}
      >
        {/* Left: video player */}
        <Card sx={{ overflow: 'hidden' }}>
          <VideoPlayer
            src=""
            poster={`https://placehold.co/1280x720/2563EB/FFFFFF?text=Video+${id}`}
          />
          <Box sx={{ p: 1.5 }}>
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 700 }}>
              봄 시즌 세일 - 메인 영상
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', mt: 0.25 }}>
              길이: 0:30 | 해상도: 1080x1920 | 형식: MP4 | 업로드: 2026.03.15
            </Typography>
          </Box>
        </Card>

        {/* Right: KPIs + funnel */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {/* Compact KPI grid */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 1,
            }}
          >
            <KpiCard
              label="총 지출"
              value={krwCompact(1250000)}
              change={8.3}
              positiveIsGood={false}
            />
            <KpiCard label="조회수" value="38,600" change={15.2} />
            <KpiCard label="CTR" value="4.2%" change={0.8} />
            <KpiCard label="ROAS" value="5.1x" change={3.4} />
          </Box>

          {/* Watch funnel */}
          <Card sx={{ flex: 1 }}>
            <Box sx={{ p: 1.5 }}>
              <Typography
                sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 0.5 }}
              >
                시청 퍼널
              </Typography>
              <EChartWrapper option={funnelOption} height={170} />
            </Box>
          </Card>
        </Box>
      </Box>

      {/* Bottom: ads table + daily trend */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 1.5,
        }}
      >
        {/* Ads using this video */}
        <Card>
          <Box sx={{ p: 1.5 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
              이 영상을 사용하는 광고
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>광고명</TableCell>
                    <TableCell>캠페인</TableCell>
                    <TableCell align="right">비용</TableCell>
                    <TableCell align="right">CTR</TableCell>
                    <TableCell align="right">ROAS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ADS_TABLE.map((ad) => (
                    <TableRow key={ad.name} hover>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.6875rem' }}>
                        {ad.name}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
                        {ad.campaign}
                      </TableCell>
                      <TableCell align="right">{krwCompact(ad.spend)}</TableCell>
                      <TableCell align="right">{ad.ctr.toFixed(1)}%</TableCell>
                      <TableCell
                        align="right"
                        sx={{ fontWeight: 700, color: ad.roas >= 3 ? '#22C55E' : '#EF4444' }}
                      >
                        {ad.roas.toFixed(1)}x
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Card>

        {/* Daily trend chart */}
        <Card>
          <Box sx={{ p: 1.5 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
              일별 성과 추이
            </Typography>
            <EChartWrapper option={dailyTrendOption} height={200} />
          </Box>
        </Card>
      </Box>
    </Box>
  )
}
