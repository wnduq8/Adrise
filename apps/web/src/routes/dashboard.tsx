import { useState, useMemo } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Box, Card, Typography, useTheme } from '@mui/material'
import type { EChartsOption } from 'echarts'

import { KpiCard } from '../components/common/KpiCard'
import { DateRangePicker } from '../components/common/DateRangePicker'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import { FunnelBanner } from '../components/creative/FunnelBanner'
import { CreativeCarousel } from '../components/creative/CreativeCarousel'
import type { CarouselCreative } from '../components/creative/CreativeCarousel'
import { CreativeTable } from '../components/creative/CreativeTable'
import type { CreativeTableRow } from '../components/creative/CreativeTable'
import { ScatterChart } from '../components/creative/ScatterChart'
import type { ScatterDataPoint } from '../components/creative/ScatterChart'
import { CreativeDetailPanel } from '../components/creative/CreativeDetailPanel'
import type { CreativeDetail } from '../components/creative/CreativeDetailPanel'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

/* ═══════════════════════════════════════════════════════════
   Mock data — will be replaced with tRPC queries later
   ═══════════════════════════════════════════════════════════ */

interface MockCreative {
  id: string
  name: string
  type: 'video' | 'image'
  thumbnailUrl: string
  videoSourceUrl: string
  campaignName: string
  adsetName: string
  title?: string
  body?: string
  callToAction?: string
  linkUrl?: string
  impressions: number
  linkClicks: number
  spend: number
  ctr: number
  cpc: number
  cpm: number
  roas: number
  conversions: number
  reach: number
  frequency: number
  videoPlays?: number
  videoP25?: number
  videoP50?: number
  videoP75?: number
  videoP100?: number
  avgWatchTime?: number
}

const MOCK_CREATIVES: MockCreative[] = [
  {
    id: '1',
    name: '봄 시즌 세일 - 메인 릴스',
    type: 'video',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[전환] 봄 시즌 프로모션',
    adsetName: '25-34_여성',
    title: '지금이 기회! 봄 시즌 특가',
    body: '봄 시즌 한정 특가 할인! 지금 바로 확인하세요.',
    callToAction: 'SHOP_NOW',
    linkUrl: 'https://shop.example.com/spring',
    impressions: 125000,
    linkClicks: 3750,
    spend: 4200000,
    ctr: 3.0,
    cpc: 1120,
    cpm: 33600,
    roas: 4.2,
    conversions: 187,
    reach: 95000,
    frequency: 1.3,
    videoPlays: 95000,
    videoP25: 72000,
    videoP50: 51000,
    videoP75: 38000,
    videoP100: 22000,
    avgWatchTime: 12.5,
  },
  {
    id: '2',
    name: '신상품 언박싱 릴스',
    type: 'video',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[전환] 신제품 런칭',
    adsetName: '18-24_전체',
    title: '신상 도착! 먼저 만나보세요',
    body: '2026 신상품 언박싱 영상, 놓치지 마세요!',
    callToAction: 'LEARN_MORE',
    linkUrl: 'https://shop.example.com/new',
    impressions: 98000,
    linkClicks: 2940,
    spend: 3120000,
    ctr: 3.0,
    cpc: 1061,
    cpm: 31837,
    roas: 3.5,
    conversions: 147,
    reach: 76000,
    frequency: 1.3,
    videoPlays: 74000,
    videoP25: 55000,
    videoP50: 39000,
    videoP75: 28000,
    videoP100: 16000,
    avgWatchTime: 10.2,
  },
  {
    id: '3',
    name: '고객 후기 모음 - 카드뉴스',
    type: 'image',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[트래픽] 브랜드 인지도',
    adsetName: '25-44_여성_서울',
    title: '실제 구매 후기 확인',
    body: '1,000명 이상의 고객이 추천한 인기 상품',
    callToAction: 'SHOP_NOW',
    linkUrl: 'https://shop.example.com/reviews',
    impressions: 210000,
    linkClicks: 4200,
    spend: 2890000,
    ctr: 2.0,
    cpc: 688,
    cpm: 13762,
    roas: 2.1,
    conversions: 95,
    reach: 165000,
    frequency: 1.3,
  },
  {
    id: '4',
    name: '장바구니 리마인더 영상',
    type: 'video',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[리타겟팅] 장바구니 이탈',
    adsetName: 'Retarget_7일',
    title: '잊으신 건 아니죠?',
    body: '장바구니에 담아둔 상품, 지금 할인 중입니다!',
    callToAction: 'SHOP_NOW',
    linkUrl: 'https://shop.example.com/cart',
    impressions: 42000,
    linkClicks: 2100,
    spend: 1450000,
    ctr: 5.0,
    cpc: 690,
    cpm: 34524,
    roas: 6.8,
    conversions: 210,
    reach: 35000,
    frequency: 1.2,
    videoPlays: 32000,
    videoP25: 26000,
    videoP50: 20000,
    videoP75: 15000,
    videoP100: 9500,
    avgWatchTime: 14.8,
  },
  {
    id: '5',
    name: '할인 배너 - 정사각 이미지',
    type: 'image',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[전환] 봄 시즌 프로모션',
    adsetName: '35-54_전체',
    title: '최대 50% 할인',
    body: '봄맞이 특가 이벤트, 선착순 한정!',
    callToAction: 'SHOP_NOW',
    linkUrl: 'https://shop.example.com/sale',
    impressions: 180000,
    linkClicks: 3600,
    spend: 2700000,
    ctr: 2.0,
    cpc: 750,
    cpm: 15000,
    roas: 3.1,
    conversions: 108,
    reach: 142000,
    frequency: 1.3,
  },
  {
    id: '6',
    name: 'UGC 리뷰 릴스 - 인플루언서A',
    type: 'video',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[트래픽] 브랜드 인지도',
    adsetName: '18-34_여성_인스타',
    title: '찐 후기! 인플루언서 추천템',
    body: '인플루언서A가 직접 사용한 리뷰 영상',
    callToAction: 'LEARN_MORE',
    linkUrl: 'https://shop.example.com/ugc',
    impressions: 72000,
    linkClicks: 3600,
    spend: 1800000,
    ctr: 5.0,
    cpc: 500,
    cpm: 25000,
    roas: 5.2,
    conversions: 156,
    reach: 58000,
    frequency: 1.2,
    videoPlays: 55000,
    videoP25: 44000,
    videoP50: 33000,
    videoP75: 24000,
    videoP100: 15000,
    avgWatchTime: 11.3,
  },
  {
    id: '7',
    name: '베스트셀러 컬렉션 배너',
    type: 'image',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[전환] 신제품 런칭',
    adsetName: '25-44_전체',
    title: '베스트셀러 TOP 10',
    body: '가장 많이 팔린 인기 상품 모음',
    callToAction: 'SHOP_NOW',
    linkUrl: 'https://shop.example.com/best',
    impressions: 155000,
    linkClicks: 2325,
    spend: 2100000,
    ctr: 1.5,
    cpc: 903,
    cpm: 13548,
    roas: 2.8,
    conversions: 82,
    reach: 120000,
    frequency: 1.3,
  },
  {
    id: '8',
    name: '프리미엄 라인 소개 릴스',
    type: 'video',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[전환] 봄 시즌 프로모션',
    adsetName: '30-45_고소득',
    title: '프리미엄 라인 출시',
    body: '한 단계 높은 품질, 프리미엄 라인을 만나보세요',
    callToAction: 'SHOP_NOW',
    linkUrl: 'https://shop.example.com/premium',
    impressions: 65000,
    linkClicks: 1950,
    spend: 2340000,
    ctr: 3.0,
    cpc: 1200,
    cpm: 36000,
    roas: 3.8,
    conversions: 98,
    reach: 52000,
    frequency: 1.25,
    videoPlays: 48000,
    videoP25: 36000,
    videoP50: 26000,
    videoP75: 19000,
    videoP100: 11000,
    avgWatchTime: 9.7,
  },
  {
    id: '9',
    name: '여름 프리뷰 - 티저 릴스',
    type: 'video',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[트래픽] 브랜드 인지도',
    adsetName: '18-34_전체',
    title: '여름이 온다! 프리뷰',
    body: '올 여름 트렌드를 미리 만나보세요',
    callToAction: 'LEARN_MORE',
    linkUrl: 'https://shop.example.com/summer-preview',
    impressions: 88000,
    linkClicks: 1760,
    spend: 1560000,
    ctr: 2.0,
    cpc: 886,
    cpm: 17727,
    roas: 1.9,
    conversions: 42,
    reach: 70000,
    frequency: 1.26,
    videoPlays: 66000,
    videoP25: 50000,
    videoP50: 36000,
    videoP75: 25000,
    videoP100: 14000,
    avgWatchTime: 8.5,
  },
  {
    id: '10',
    name: '무료배송 이벤트 배너',
    type: 'image',
    thumbnailUrl: '',
    videoSourceUrl: '',
    campaignName: '[리타겟팅] 장바구니 이탈',
    adsetName: 'Retarget_14일',
    title: '오늘만 무료배송!',
    body: '장바구니 상품, 오늘 무료배송으로 받아보세요',
    callToAction: 'SHOP_NOW',
    linkUrl: 'https://shop.example.com/free-shipping',
    impressions: 48000,
    linkClicks: 1920,
    spend: 960000,
    ctr: 4.0,
    cpc: 500,
    cpm: 20000,
    roas: 7.5,
    conversions: 168,
    reach: 39000,
    frequency: 1.23,
  },
]

/* ──── Aggregate helpers ──── */

const TOTAL_IMPRESSIONS = MOCK_CREATIVES.reduce((s, c) => s + c.impressions, 0)
const TOTAL_LINK_CLICKS = MOCK_CREATIVES.reduce((s, c) => s + c.linkClicks, 0)
const TOTAL_SPEND = MOCK_CREATIVES.reduce((s, c) => s + c.spend, 0)
const TOTAL_CONVERSIONS = MOCK_CREATIVES.reduce((s, c) => s + c.conversions, 0)
const AVG_ROAS =
  MOCK_CREATIVES.reduce((s, c) => s + c.roas * c.spend, 0) / TOTAL_SPEND

/* ──── Formatters ──── */

function krwCompact(v: number): string {
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

function numCompact(v: number): string {
  if (v >= 100_000_000) return `${(v / 100_000_000).toFixed(1)}억`
  if (v >= 10_000) return `${(v / 10_000).toFixed(1)}만`
  return v.toLocaleString('ko-KR')
}

/* ──── Mock daily data for charts ──── */

const DAYS = ['3/20', '3/21', '3/22', '3/23', '3/24', '3/25', '3/26']
const CTR_DAILY = [2.6, 2.8, 3.1, 2.7, 3.0, 2.9, 3.2]

/* ═══════════════════════════════════════════════════════════
   Dashboard page component
   ═══════════════════════════════════════════════════════════ */

function DashboardPage() {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const [selectedCreativeId, setSelectedCreativeId] = useState<string | null>(null)

  /* ──── Derived data ──── */

  const carouselItems: CarouselCreative[] = MOCK_CREATIVES.map((c) => ({
    id: c.id,
    name: c.name,
    campaignName: c.campaignName,
    thumbnailUrl: c.thumbnailUrl,
    type: c.type,
    impressions: c.impressions,
    linkClicks: c.linkClicks,
    ctr: c.ctr,
    roas: c.roas,
    conversions: c.conversions,
  }))

  const tableRows: CreativeTableRow[] = MOCK_CREATIVES.map((c) => ({
    id: c.id,
    name: c.name,
    type: c.type,
    thumbnailUrl: c.thumbnailUrl,
    adsetName: c.adsetName,
    campaignName: c.campaignName,
    ctr: c.ctr,
    impressions: c.impressions,
    linkClicks: c.linkClicks,
    spend: c.spend,
    cpm: c.cpm,
    cpc: c.cpc,
    roas: c.roas,
  }))

  const scatterData: ScatterDataPoint[] = MOCK_CREATIVES.map((c) => ({
    name: c.name,
    linkClicks: c.linkClicks,
    cpc: c.cpc,
    spend: c.spend,
  }))

  const selectedDetail: CreativeDetail | null = useMemo(() => {
    if (!selectedCreativeId) return null
    const c = MOCK_CREATIVES.find((x) => x.id === selectedCreativeId)
    if (!c) return null
    return {
      ...c,
      dailyTrend: DAYS.map((date, i) => ({
        date,
        impressions: Math.round(c.impressions / 7 * (0.8 + Math.random() * 0.4)),
        linkClicks: Math.round(c.linkClicks / 7 * (0.7 + Math.random() * 0.6)),
      })),
    }
  }, [selectedCreativeId])

  function openDetail(id: string) {
    setSelectedCreativeId(id)
  }

  function closeDetail() {
    setSelectedCreativeId(null)
  }

  /* ──── CTR trend chart option ──── */

  const ctrTrendOption: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      textStyle: { fontSize: 11 },
      formatter: (params: any) => {
        const p = params[0]
        return `${p.axisValue}<br/>CTR: ${p.value.toFixed(2)}%`
      },
    },
    grid: { left: 40, right: 16, top: 12, bottom: 28 },
    xAxis: {
      type: 'category',
      data: DAYS,
      axisLine: { lineStyle: { color: isDark ? '#475569' : '#E8ECF1' } },
      axisLabel: { fontSize: 10, color: '#94A3B8' },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
      axisLabel: {
        fontSize: 10,
        color: '#94A3B8',
        formatter: (v: number) => `${v.toFixed(1)}%`,
      },
    },
    series: [
      {
        name: 'CTR',
        type: 'line',
        data: CTR_DAILY,
        smooth: true,
        lineStyle: { color: '#2563EB', width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(37,99,235,0.15)' },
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

  /* ──── Funnel chart option (노출 → 클릭 → 구매) ──── */

  const funnelChartOption: EChartsOption = {
    tooltip: { trigger: 'item', textStyle: { fontSize: 11 } },
    series: [
      {
        type: 'funnel',
        left: 24,
        right: 24,
        top: 16,
        bottom: 16,
        gap: 4,
        label: {
          show: true,
          position: 'inside',
          fontSize: 11,
          fontWeight: 500,
          formatter: (p: any) => `${p.name}\n${p.value.toLocaleString('ko-KR')}`,
        },
        labelLine: { show: false },
        data: [
          { value: TOTAL_IMPRESSIONS, name: '노출', itemStyle: { color: '#2563EB' } },
          { value: TOTAL_LINK_CLICKS, name: '링크 클릭', itemStyle: { color: '#7C3AED' } },
          { value: TOTAL_CONVERSIONS, name: '구매', itemStyle: { color: '#22C55E' } },
        ],
        itemStyle: {
          borderColor: isDark ? '#1A1D27' : '#FFFFFF',
          borderWidth: 2,
        },
      },
    ],
  }

  /* ──── Render ──── */

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* ── Header: Title + Period filter ── */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography variant="h4">메타 광고</Typography>
        <DateRangePicker />
      </Box>

      {/* ── Funnel Banner ── */}
      <FunnelBanner
        stages={[
          { label: '노출', value: TOTAL_IMPRESSIONS },
          { label: '링크 클릭', value: TOTAL_LINK_CLICKS },
          { label: '구매', value: TOTAL_CONVERSIONS },
        ]}
      />

      {/* ── Row 1: KPI cards | CTR trend | Creative carousel ── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '180px 1fr 1fr' },
          gap: 1.5,
          alignItems: 'stretch',
        }}
      >
        {/* Left: 4 KPI cards stacked */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <KpiCard
            label="노출"
            value={numCompact(TOTAL_IMPRESSIONS)}
            change={12.5}
            sparkline={[85, 92, 88, 105, 98, 115, 110]}
          />
          <KpiCard
            label="링크 클릭"
            value={TOTAL_LINK_CLICKS.toLocaleString('ko-KR')}
            change={8.6}
            sparkline={[280, 310, 295, 340, 330, 360, 345]}
          />
          <KpiCard
            label="지출"
            value={krwCompact(TOTAL_SPEND)}
            change={3.6}
            positiveIsGood={false}
            sparkline={[180, 210, 195, 230, 220, 250, 240]}
          />
          <KpiCard
            label="ROAS"
            value={`${AVG_ROAS.toFixed(1)}x`}
            change={5.2}
            sparkline={[3.2, 3.4, 3.3, 3.5, 3.6, 3.4, 3.6]}
          />
        </Box>

        {/* Center: CTR trend line chart */}
        <ChartCard title="CTR 추이">
          <EChartWrapper option={ctrTrendOption} height={340} />
        </ChartCard>

        {/* Right: Creative ranking carousel */}
        <ChartCard title="소재 랭킹">
          <CreativeCarousel items={carouselItems} onCardClick={openDetail} />
        </ChartCard>
      </Box>

      {/* ── Row 2: Funnel chart | Scatter chart ── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 1.5,
        }}
      >
        <ChartCard title="전환 퍼널">
          <EChartWrapper option={funnelChartOption} height={280} />
        </ChartCard>
        <ChartCard title="소재별 성과 분석 (산점도)">
          <ScatterChart data={scatterData} height={280} />
        </ChartCard>
      </Box>

      {/* ── Row 3: Full creative table ── */}
      <ChartCard title="전체 광고 소재 성과 분석">
        <CreativeTable rows={tableRows} onRowClick={openDetail} />
      </ChartCard>

      {/* ── Side panel (Drawer) ── */}
      <CreativeDetailPanel
        open={!!selectedCreativeId}
        onClose={closeDetail}
        creative={selectedDetail}
      />
    </Box>
  )
}

/* ──── Reusable chart card wrapper ──── */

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
