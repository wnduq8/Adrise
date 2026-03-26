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
    name: '다이어트 간식 탄산 릴스',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657243124_1942509483030139_9045477322420995777_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=103&ccb=1-7&_nc_sid=200999&_nc_ohc=nJ_JIdwb7CUQ7kNvwEuBqfB&_nc_oc=AdqUcJddpBiuT-eL5czI0Xh0tOEuQgdowJjttw8m21XXHnMmeU068cHLwNj5BSvQhjw&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQNNTgs9Gld2LLodDllyyaXQswIECUqjnJ9-TJ7tyLSWOFC6kDqxV1t-bRIKZvsKnUczGcTktFaSy6s1yDraMyqtZ59HDIM975sXprHMcNzr3w.mp4?_nc_cat=105&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=w1Y3znGgQloQ7kNvwEyq25N&ccb=17-1&oh=00_AfwFrfh_J3z9FdOg5vrA-grSlEloQo_nE5OugE0N8F7CZg&oe=69C95487',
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
    name: '다이어트 간식 복부 릴스',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/658784604_786467404147587_2019383790028569545_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=100&ccb=1-7&_nc_sid=200999&_nc_ohc=T6RaBEFDvGkQ7kNvwHxjKYk&_nc_zt=23&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQM36_lGNfOIaZaOPBNPhFKevxwzEJ4YhfVpudEKkpkQvxJFDmR8URGX9mkZ8SLx0C7IN2_LQ5E-rewALG6wBp84nbUnXOupp-mI2Oct6BWLUw.mp4?_nc_cat=107&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=KwQhe0nPPh8Q7kNvwGsd2Ec&ccb=17-1&oh=00_AfzwAqt7lE5bAUcffj8mFCiSD0Qwj37SZbn6KpvYZGW3gQ&oe=69C9628D',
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
    name: '다이어트 간식 복부 릴스 B',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/656977879_1432485727995835_444675119182495626_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=110&ccb=1-7&_nc_sid=200999&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQPtIeKYsYHajpHwzSmnfSR4UzSrB0peuM7DYrTxZ7_TPhNE-uy1i-W719lNSPqqK-UcmZd9a9TAaxcMXdZ5SjvbMxneRmMtrJCFUZV1_H_r6A.mp4?_nc_cat=110&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=0mCFaEkhsXEQ7kNvwGx1ldS&ccb=17-1&oh=00_AfwDQgdfu3KawhjSh1aukJIS6bz96hzKHYOagIb9FTv5ig&oe=69C94ED2',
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
    name: '탄산 다이어트 릴스',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657478616_883397068078791_1140148655385380847_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=108&ccb=1-7&_nc_sid=200999&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQNryks31TQn2KiAQXHVy34gA6JWI8uCYGNIaLcS11Q8SGJp2-x9rELBMED4XV2kfAEP22Z8FhVxo1P2QOaiin5ATiu_Ci09VPr6eye2z-iAHA.mp4?_nc_cat=103&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=YaPOdYq1oZwQ7kNvwF5vvKz&ccb=17-1&oh=00_AfyUteR2xZuBaCyTOTCLshjrS4SCH4tYp6VFXScFvJ9g8Q&oe=69C96431',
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
    name: '100원 프로모 릴스',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657823651_1226671825879723_4906295515309364962_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=111&ccb=1-7&_nc_sid=200999&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQP_N_6Ozzs8Nou2XqwsbxkhaT8B4p0heXBIA-b5AjkC7N6xDpXqsF5EvKjVtCRzNa_yXRV6zlQOXlq5p3trdeDNctZWhPCrvWxEfckOxg1TVA.mp4?_nc_cat=109&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=ksrU1NKhGTMQ7kNvwFNQBFI&ccb=17-1&oh=00_AfzkFwWqNHfu3PinvLYD7q_bOaw7uzW3GqR61Cx0jCb5YQ&oe=69C95F0B',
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
    name: '맛집 추천 릴스',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/656635964_1805175117163121_7635711361241686975_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=102&ccb=1-7&_nc_sid=200999&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQMWEfBz2s51cFUvbXQzmHwjcd_--k179X29TBJkosY8F0kAy9t_BvjW1-CyDcQQoxp0RWedQz2R_x24dywZs7duUTQ6FeRXDMpdocdnwIh4QA.mp4?_nc_cat=101&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=O6vk6GSlFcIQ7kNvwGEwaqR&ccb=17-1&oh=00_AfxUBDp2ZvtKvS0XKgBDRJp5Rnz4I5_bg27n09CoxdMTNg&oe=69C9529B',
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
    name: '세일 프로모션 릴스',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/657048414_950125920850005_6880718367071310976_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=101&ccb=1-7&_nc_sid=200999&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQPJ6b8A9lf4C_BjbZFwgy0MarWgOiEXHLjeAqX796qaaNcmr5gxiDj4a_aUIvzEo2yHllIkdetuCKnCHnOnEtOZxoU4pBot7JUCKsaQ060OQQ.mp4?_nc_cat=107&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=TScVxZUl4B0Q7kNvwGVRUv-&ccb=17-1&oh=00_Afyf-3NZs9sR1phw9a7707yE6I0LcLd6RC6gv7yQJjeXmA&oe=69C97189',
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
    name: '제로 젤리 릴스',
    type: 'video',
    thumbnailUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/v/t15.5256-10/655968539_2353030978516073_2105691284402792318_n.jpg?stp=dst-jpg_p160x160_tt6&_nc_cat=104&ccb=1-7&_nc_sid=200999&_nc_ht=scontent-ssn1-1.xx',
    videoSourceUrl: 'https://scontent-ssn1-1.xx.fbcdn.net/o1/v/t2/f2/m366/AQOqHvc8SLULKg8WVEEaGPC0Iw3qsjdUnJp_tzcZMbKfL7U3XAuXFO_ygOLTlSStIm4KwqIIyLBPqAI3WcekK4INpivhZtBfQyecmGqp-a4vvw.mp4?_nc_cat=101&_nc_sid=5e9851&_nc_ht=scontent-ssn1-1.xx.fbcdn.net&_nc_ohc=Fi1clymnI9gQ7kNvwHRsbJv&ccb=17-1&oh=00_Afwf8lQK-Y7xyBbq8dBl6zM4KM3KGPIQ98n4wbnjWUE28g&oe=69C96FE7',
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

      {/* ── Row 1: KPI cards (6열 가로 배치) ── */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }, gap: 1.5 }}>
        <KpiCard label="노출" value={numCompact(TOTAL_IMPRESSIONS)} change={12.5} sparkline={[85, 92, 88, 105, 98, 115, 110]} />
        <KpiCard label="링크 클릭" value={TOTAL_LINK_CLICKS.toLocaleString('ko-KR')} change={8.6} sparkline={[280, 310, 295, 340, 330, 360, 345]} />
        <KpiCard label="지출" value={krwCompact(TOTAL_SPEND)} change={3.6} positiveIsGood={false} sparkline={[180, 210, 195, 230, 220, 250, 240]} />
        <KpiCard label="ROAS" value={`${AVG_ROAS.toFixed(1)}x`} change={5.2} sparkline={[3.2, 3.4, 3.3, 3.5, 3.6, 3.4, 3.6]} />
        <KpiCard label="전환수" value={TOTAL_CONVERSIONS.toLocaleString('ko-KR')} change={15.3} sparkline={[120, 135, 128, 145, 152, 160, 155]} />
        <KpiCard label="CTR" value={`${(TOTAL_LINK_CLICKS / TOTAL_IMPRESSIONS * 100).toFixed(2)}%`} change={4.1} sparkline={[2.5, 2.7, 2.6, 2.8, 2.9, 2.7, 2.8]} />
      </Box>

      {/* ── Row 2: 소재 랭킹 (전체 너비, 핵심 영역) ── */}
      <ChartCard title="🏆 소재 랭킹 — 영상별 광고 성과">
        <CreativeCarousel items={carouselItems} onCardClick={openDetail} />
      </ChartCard>

      {/* ── Row 3: CTR 추이 | 전환 퍼널 | 산점도 (3열) ── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
          gap: 1.5,
        }}
      >
        <ChartCard title="CTR 추이">
          <EChartWrapper option={ctrTrendOption} height={260} />
        </ChartCard>
        <ChartCard title="전환 퍼널">
          <EChartWrapper option={funnelChartOption} height={260} />
        </ChartCard>
        <ChartCard title="소재별 성과 분석 (산점도)">
          <ScatterChart data={scatterData} height={260} />
        </ChartCard>
      </Box>

      {/* ── Row 4: 전체 소재 성과 테이블 ── */}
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
