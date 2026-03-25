import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Breadcrumbs,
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

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

const viewsChart: EChartsOption = {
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
    axisLabel: { color: '#64748B' },
  },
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
            { offset: 0, color: 'rgba(124,58,237,0.15)' },
            { offset: 1, color: 'rgba(124,58,237,0)' },
          ],
        },
      },
      itemStyle: { color: '#7C3AED' },
    },
  ],
}

function VideoDetailPage() {
  const { id } = Route.useParams()

  return (
    <Box>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
        <Link to="/videos" style={{ textDecoration: 'none', color: '#64748B' }}>
          영상
        </Link>
        <Typography color="text.primary" sx={{ fontWeight: 500 }}>
          영상 #{id}
        </Typography>
      </Breadcrumbs>

      <Typography variant="h4" sx={{ mb: 3 }}>
        봄 시즌 세일 - 메인 영상
      </Typography>

      <Grid container spacing={3}>
        {/* Video player */}
        <Grid xs={12} md={8}>
          <VideoPlayer
            src=""
            poster={`https://placehold.co/1280x720/2563EB/FFFFFF?text=Video+${id}`}
          />
        </Grid>

        {/* Video info */}
        <Grid xs={12} md={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                영상 정보
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <InfoRow label="길이" value="0:30" />
                <InfoRow label="해상도" value="1080x1920" />
                <InfoRow label="형식" value="MP4" />
                <InfoRow label="업로드" value="2026.03.15" />
                <InfoRow label="사용 캠페인" value="3개" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* KPIs */}
      <Grid container spacing={2} sx={{ mt: 1, mb: 3 }}>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="총 지출" value={krwFormat.format(1250000)} change={8.3} positiveIsGood={false} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="조회수" value="38,600" change={15.2} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="CTR" value="4.2%" change={0.8} />
        </Grid>
        <Grid xs={12} sm={6} md={3}>
          <KpiCard label="ROAS" value="5.1x" change={3.4} />
        </Grid>
      </Grid>

      {/* Views trend chart */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            일별 조회수
          </Typography>
          <EChartWrapper option={viewsChart} height={320} />
        </CardContent>
      </Card>
    </Box>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Box>
  )
}
