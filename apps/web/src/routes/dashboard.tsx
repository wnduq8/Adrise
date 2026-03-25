import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { KpiCard } from '../components/common/KpiCard'
import { DateRangePicker } from '../components/common/DateRangePicker'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

/* ──── helpers ──── */
const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

/* ──── chart configs ──── */
const DAYS = ['3/19', '3/20', '3/21', '3/22', '3/23', '3/24', '3/25']
const SPEND_DAILY = [1200000, 1350000, 980000, 1500000, 1420000, 1680000, 1550000]

const spendTrendOption: EChartsOption = {
  tooltip: {
    trigger: 'axis',
    textStyle: { fontSize: 11 },
  },
  grid: { left: 50, right: 16, top: 12, bottom: 28 },
  xAxis: {
    type: 'category',
    data: DAYS,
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
      name: '광고비',
      type: 'line',
      data: SPEND_DAILY,
      smooth: true,
      lineStyle: { color: '#2563EB', width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(37,99,235,0.12)' },
            { offset: 1, color: 'rgba(37,99,235,0)' },
          ],
        },
      },
      itemStyle: { color: '#2563EB' },
      symbol: 'circle',
      symbolSize: 4,
    },
  ],
}

const campaignDonutOption: EChartsOption = {
  tooltip: { trigger: 'item', textStyle: { fontSize: 11 } },
  legend: {
    orient: 'vertical',
    right: 8,
    top: 'middle',
    textStyle: { fontSize: 10 },
    itemWidth: 10,
    itemHeight: 10,
    itemGap: 6,
  },
  series: [
    {
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      label: { show: false },
      data: [
        { value: 423, name: '봄 프로모션', itemStyle: { color: '#2563EB' } },
        { value: 289, name: '브랜드 인지도', itemStyle: { color: '#7C3AED' } },
        { value: 145, name: '리타겟팅', itemStyle: { color: '#22C55E' } },
        { value: 312, name: '신제품 런칭', itemStyle: { color: '#F59E0B' } },
      ],
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
    },
  ],
}

const platformBarOption: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  grid: { left: 80, right: 16, top: 8, bottom: 20 },
  xAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: { lineStyle: { color: '#F1F5F9' } },
    axisLabel: { fontSize: 10, color: '#94A3B8' },
  },
  yAxis: {
    type: 'category',
    data: ['IG 피드', 'IG 릴스', 'FB 피드', 'FB 스토리', 'AN'],
    axisLine: { lineStyle: { color: '#E8ECF1' } },
    axisLabel: { fontSize: 10, color: '#94A3B8' },
    axisTick: { show: false },
  },
  series: [
    {
      type: 'bar',
      data: [485000, 380000, 220000, 145000, 62000],
      itemStyle: { color: '#2563EB', borderRadius: [0, 3, 3, 0] },
      barWidth: '55%',
    },
  ],
}

const ageGenderOption: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  legend: {
    data: ['여성', '남성'],
    bottom: 0,
    textStyle: { fontSize: 10 },
    itemWidth: 10,
    itemHeight: 10,
  },
  grid: { left: 36, right: 16, top: 8, bottom: 28 },
  xAxis: {
    type: 'category',
    data: ['18-24', '25-34', '35-44', '45-54', '55+'],
    axisLine: { lineStyle: { color: '#E8ECF1' } },
    axisLabel: { fontSize: 10, color: '#94A3B8' },
    axisTick: { show: false },
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: { lineStyle: { color: '#F1F5F9' } },
    axisLabel: { fontSize: 10, color: '#94A3B8' },
  },
  series: [
    {
      name: '여성',
      type: 'bar',
      stack: 'total',
      data: [1800, 3200, 2800, 1600, 900],
      itemStyle: { color: '#7C3AED', borderRadius: [0, 0, 0, 0] },
      barWidth: '50%',
    },
    {
      name: '남성',
      type: 'bar',
      stack: 'total',
      data: [1200, 2100, 1900, 1100, 600],
      itemStyle: { color: '#2563EB', borderRadius: [3, 3, 0, 0] },
    },
  ],
}

const budgetGaugeOption: EChartsOption = {
  series: [
    {
      type: 'gauge',
      radius: '90%',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: 100,
      splitNumber: 4,
      pointer: { show: false },
      progress: {
        show: true,
        roundCap: true,
        width: 12,
        itemStyle: { color: '#2563EB' },
      },
      axisLine: {
        lineStyle: { width: 12, color: [[1, '#E8ECF1']] },
        roundCap: true,
      },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      detail: {
        valueAnimation: true,
        fontSize: 18,
        fontWeight: 700,
        color: '#0F172A',
        offsetCenter: [0, '10%'],
        formatter: '{value}%',
      },
      title: {
        show: true,
        offsetCenter: [0, '45%'],
        fontSize: 10,
        color: '#94A3B8',
      },
      data: [{ value: 78.5, name: '예산 소진율' }],
    },
  ],
}

/* ──── campaign table data ──── */
interface CampaignRow {
  name: string
  spend: number
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  roas: number
}

const CAMPAIGN_TABLE: CampaignRow[] = [
  { name: '[전환] 봄 시즌 프로모션', spend: 4230000, impressions: 125000, clicks: 3750, ctr: 3.0, conversions: 187, roas: 4.2 },
  { name: '[트래픽] 브랜드 인지도', spend: 2890000, impressions: 310000, clicks: 6200, ctr: 2.0, conversions: 95, roas: 2.1 },
  { name: '[리타겟팅] 장바구니 이탈', spend: 1450000, impressions: 42000, clicks: 2100, ctr: 5.0, conversions: 210, roas: 6.8 },
  { name: '[전환] 신제품 런칭', spend: 3120000, impressions: 98000, clicks: 2940, ctr: 3.0, conversions: 147, roas: 3.5 },
]

/* ──── creative table data ──── */
interface CreativeRow {
  name: string
  thumbnail: string
  spend: number
  impressions: number
  ctr: number
  roas: number
}

const CREATIVE_TABLE: CreativeRow[] = [
  { name: '봄 세일 영상 A', thumbnail: 'https://placehold.co/48x48/2563EB/FFFFFF?text=V1', spend: 850000, impressions: 125000, ctr: 4.2, roas: 5.8 },
  { name: '제품 리뷰 카드뉴스', thumbnail: 'https://placehold.co/48x48/7C3AED/FFFFFF?text=I1', spend: 620000, impressions: 98000, ctr: 4.0, roas: 4.9 },
  { name: 'UGC 리타겟팅', thumbnail: 'https://placehold.co/48x48/22C55E/FFFFFF?text=V2', spend: 480000, impressions: 72000, ctr: 5.0, roas: 6.2 },
  { name: '할인 배너 정사각', thumbnail: 'https://placehold.co/48x48/F59E0B/FFFFFF?text=I2', spend: 380000, impressions: 210000, ctr: 2.0, roas: 3.5 },
]

/* ──── page ──── */
function DashboardPage() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header strip: period + mode */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography variant="h4">대시보드</Typography>
        <DateRangePicker />
      </Box>

      {/* Row 1: 6-column KPI strip */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(6, 1fr)',
          },
          gap: 1.5,
        }}
      >
        <KpiCard
          label="광고 비용"
          value="₩2.3억"
          change={3.6}
          positiveIsGood={false}
          sparkline={[180, 210, 195, 230, 220, 250, 240]}
        />
        <KpiCard
          label="노출수"
          value="125만"
          change={12.5}
          sparkline={[85, 92, 88, 105, 98, 115, 110]}
        />
        <KpiCard
          label="클릭수"
          value="3,420"
          change={8.6}
          sparkline={[280, 310, 295, 340, 330, 360, 345]}
        />
        <KpiCard
          label="CTR"
          value="1.0%"
          change={-0.3}
          sparkline={[1.1, 1.0, 1.05, 0.98, 1.02, 0.97, 1.0]}
        />
        <KpiCard
          label="CPC"
          value="₩672"
          change={-2.1}
          positiveIsGood={false}
          sparkline={[710, 690, 700, 680, 685, 670, 672]}
        />
        <KpiCard
          label="ROAS"
          value="3.6x"
          change={5.2}
          sparkline={[3.2, 3.4, 3.3, 3.5, 3.6, 3.4, 3.6]}
        />
      </Box>

      {/* Row 2: 2-column charts */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' },
          gap: 1.5,
        }}
      >
        <ChartCard title="일별 광고 비용 추이">
          <EChartWrapper option={spendTrendOption} height={220} />
        </ChartCard>
        <ChartCard title="캠페인별 비용 비중">
          <EChartWrapper option={campaignDonutOption} height={220} />
        </ChartCard>
      </Box>

      {/* Row 3: 2-column tables */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 1.5,
        }}
      >
        {/* Campaign performance table */}
        <ChartCard title="캠페인별 성과">
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>캠페인</TableCell>
                  <TableCell align="right">비용</TableCell>
                  <TableCell align="right">노출</TableCell>
                  <TableCell align="right">CTR</TableCell>
                  <TableCell align="right">전환</TableCell>
                  <TableCell align="right">ROAS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {CAMPAIGN_TABLE.map((c) => (
                  <TableRow key={c.name} hover>
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.6875rem',
                        maxWidth: 160,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {c.name}
                    </TableCell>
                    <TableCell align="right">{krwCompact(c.spend)}</TableCell>
                    <TableCell align="right">
                      {c.impressions.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">{c.ctr.toFixed(1)}%</TableCell>
                    <TableCell align="right">{c.conversions}</TableCell>
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 700, color: c.roas >= 3 ? '#22C55E' : '#EF4444' }}
                    >
                      {c.roas.toFixed(1)}x
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </ChartCard>

        {/* Creative performance table with thumbnails */}
        <ChartCard title="소재별 성과">
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>소재</TableCell>
                  <TableCell align="right">비용</TableCell>
                  <TableCell align="right">노출</TableCell>
                  <TableCell align="right">CTR</TableCell>
                  <TableCell align="right">ROAS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {CREATIVE_TABLE.map((c) => (
                  <TableRow key={c.name} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          component="img"
                          src={c.thumbnail}
                          alt={c.name}
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: 0.5,
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: '0.6875rem',
                            fontWeight: 600,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: 120,
                          }}
                        >
                          {c.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">{krwCompact(c.spend)}</TableCell>
                    <TableCell align="right">
                      {c.impressions.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">{c.ctr.toFixed(1)}%</TableCell>
                    <TableCell
                      align="right"
                      sx={{ fontWeight: 700, color: c.roas >= 3 ? '#22C55E' : '#EF4444' }}
                    >
                      {c.roas.toFixed(1)}x
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </ChartCard>
      </Box>

      {/* Row 4: 3-column */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
          gap: 1.5,
        }}
      >
        <ChartCard title="플랫폼별 노출">
          <EChartWrapper option={platformBarOption} height={180} />
        </ChartCard>
        <ChartCard title="연령/성별 전환">
          <EChartWrapper option={ageGenderOption} height={180} />
        </ChartCard>
        <ChartCard title="예산 소진율">
          <EChartWrapper option={budgetGaugeOption} height={180} />
        </ChartCard>
      </Box>
    </Box>
  )
}

/** Reusable white card container with compact title */
function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <Box sx={{ p: 1.5 }}>
        <Typography
          sx={{
            fontSize: '0.75rem',
            fontWeight: 600,
            color: 'text.primary',
            mb: 1,
          }}
        >
          {title}
        </Typography>
        {children}
      </Box>
    </Card>
  )
}
