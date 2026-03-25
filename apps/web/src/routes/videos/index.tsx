import { createFileRoute } from '@tanstack/react-router'
import { Box, Grid, Typography } from '@mui/material'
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
  spend: number
  ctr: number
  roas: number
}

const SAMPLE_VIDEOS: VideoItem[] = [
  {
    id: '1',
    title: '봄 시즌 세일 - 메인 영상',
    thumbnailUrl: 'https://placehold.co/640x360/2563EB/FFFFFF?text=Video+1',
    duration: '0:30',
    spend: 1250000,
    ctr: 4.2,
    roas: 5.1,
  },
  {
    id: '2',
    title: '제품 리뷰 - 고객 인터뷰',
    thumbnailUrl: 'https://placehold.co/640x360/7C3AED/FFFFFF?text=Video+2',
    duration: '0:45',
    spend: 890000,
    ctr: 3.8,
    roas: 3.9,
  },
  {
    id: '3',
    title: 'Before/After - 사용후기',
    thumbnailUrl: 'https://placehold.co/640x360/16A34A/FFFFFF?text=Video+3',
    duration: '0:15',
    spend: 650000,
    ctr: 5.1,
    roas: 6.2,
  },
  {
    id: '4',
    title: '브랜드 스토리 - 런칭 영상',
    thumbnailUrl: 'https://placehold.co/640x360/EAB308/FFFFFF?text=Video+4',
    duration: '1:00',
    spend: 420000,
    ctr: 2.5,
    roas: 2.3,
  },
  {
    id: '5',
    title: 'UGC - 인플루언서 콜라보',
    thumbnailUrl: 'https://placehold.co/640x360/DC2626/FFFFFF?text=Video+5',
    duration: '0:20',
    spend: 780000,
    ctr: 4.8,
    roas: 4.5,
  },
  {
    id: '6',
    title: '할인 카운트다운 - 리마인더',
    thumbnailUrl: 'https://placehold.co/640x360/0F172A/FFFFFF?text=Video+6',
    duration: '0:10',
    spend: 320000,
    ctr: 6.3,
    roas: 7.1,
  },
  {
    id: '7',
    title: '제품 언박싱 - ASMR',
    thumbnailUrl: 'https://placehold.co/640x360/64748B/FFFFFF?text=Video+7',
    duration: '0:35',
    spend: 540000,
    ctr: 3.2,
    roas: 3.0,
  },
  {
    id: '8',
    title: '사용법 가이드 - 튜토리얼',
    thumbnailUrl: 'https://placehold.co/640x360/2563EB/FFFFFF?text=Video+8',
    duration: '1:30',
    spend: 180000,
    ctr: 2.1,
    roas: 1.8,
  },
]

function VideoListPage() {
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
        <Typography variant="h4">영상</Typography>
        <DateRangePicker />
      </Box>

      <Grid container spacing={2}>
        {SAMPLE_VIDEOS.map((video) => (
          <Grid key={video.id} xs={12} sm={6} md={3}>
            <VideoCard {...video} />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
