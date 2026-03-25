import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Box, Tab, Tabs, Typography } from '@mui/material'
import { VideoCard } from '../../components/video/VideoCard'
import { DateRangePicker } from '../../components/common/DateRangePicker'

export const Route = createFileRoute('/videos/')({
  component: VideoListPage,
})

interface VideoItem {
  id: string
  title: string
  thumbnailUrl: string
  duration: string
  type: 'video' | 'image'
  spend: number
  impressions: number
  ctr: number
  completionRate?: number
  roas: number
}

const SAMPLE_VIDEOS: VideoItem[] = [
  {
    id: '1',
    title: '봄 시즌 세일 - 메인 영상',
    thumbnailUrl: 'https://placehold.co/640x360/2563EB/FFFFFF?text=V1',
    duration: '0:30',
    type: 'video',
    spend: 1250000,
    impressions: 125000,
    ctr: 4.2,
    completionRate: 68,
    roas: 5.1,
  },
  {
    id: '2',
    title: '제품 리뷰 - 고객 인터뷰',
    thumbnailUrl: 'https://placehold.co/640x360/7C3AED/FFFFFF?text=V2',
    duration: '0:45',
    type: 'video',
    spend: 890000,
    impressions: 98000,
    ctr: 3.8,
    completionRate: 52,
    roas: 3.9,
  },
  {
    id: '3',
    title: 'Before/After - 사용후기',
    thumbnailUrl: 'https://placehold.co/640x360/16A34A/FFFFFF?text=V3',
    duration: '0:15',
    type: 'video',
    spend: 650000,
    impressions: 72000,
    ctr: 5.1,
    completionRate: 82,
    roas: 6.2,
  },
  {
    id: '4',
    title: '브랜드 스토리 - 런칭 영상',
    thumbnailUrl: 'https://placehold.co/640x360/EAB308/FFFFFF?text=V4',
    duration: '1:00',
    type: 'video',
    spend: 420000,
    impressions: 45000,
    ctr: 2.5,
    completionRate: 35,
    roas: 2.3,
  },
  {
    id: '5',
    title: 'UGC - 인플루언서 콜라보',
    thumbnailUrl: 'https://placehold.co/640x360/DC2626/FFFFFF?text=V5',
    duration: '0:20',
    type: 'video',
    spend: 780000,
    impressions: 65000,
    ctr: 4.8,
    completionRate: 71,
    roas: 4.5,
  },
  {
    id: '6',
    title: '할인 카운트다운 배너',
    thumbnailUrl: 'https://placehold.co/640x360/0F172A/FFFFFF?text=I1',
    duration: '-',
    type: 'image',
    spend: 320000,
    impressions: 210000,
    ctr: 6.3,
    roas: 7.1,
  },
  {
    id: '7',
    title: '제품 언박싱 - ASMR',
    thumbnailUrl: 'https://placehold.co/640x360/64748B/FFFFFF?text=V6',
    duration: '0:35',
    type: 'video',
    spend: 540000,
    impressions: 56000,
    ctr: 3.2,
    completionRate: 44,
    roas: 3.0,
  },
  {
    id: '8',
    title: '사용법 가이드 - 튜토리얼',
    thumbnailUrl: 'https://placehold.co/640x360/2563EB/FFFFFF?text=V7',
    duration: '1:30',
    type: 'video',
    spend: 180000,
    impressions: 22000,
    ctr: 2.1,
    completionRate: 28,
    roas: 1.8,
  },
]

type TabFilter = 'all' | 'video' | 'image'

function VideoListPage() {
  const [tab, setTab] = useState<TabFilter>('all')

  const filtered =
    tab === 'all' ? SAMPLE_VIDEOS : SAMPLE_VIDEOS.filter((v) => v.type === tab)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography variant="h4">영상 / 소재</Typography>
        <DateRangePicker />
      </Box>

      {/* Category tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ minHeight: 36 }}
        >
          <Tab label={`전체 (${SAMPLE_VIDEOS.length})`} value="all" />
          <Tab
            label={`영상 (${SAMPLE_VIDEOS.filter((v) => v.type === 'video').length})`}
            value="video"
          />
          <Tab
            label={`이미지 (${SAMPLE_VIDEOS.filter((v) => v.type === 'image').length})`}
            value="image"
          />
        </Tabs>
      </Box>

      {/* 4-column grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(4, 1fr)',
          },
          gap: 1.5,
        }}
      >
        {filtered.map((video) => (
          <VideoCard
            key={video.id}
            id={video.id}
            title={video.title}
            thumbnailUrl={video.thumbnailUrl}
            duration={video.duration}
            spend={video.spend}
            impressions={video.impressions}
            ctr={video.ctr}
            completionRate={video.completionRate}
            roas={video.roas}
          />
        ))}
      </Box>
    </Box>
  )
}
