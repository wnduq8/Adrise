import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material'
import { KpiCard } from '../components/common/KpiCard'
import { DateRangePicker } from '../components/common/DateRangePicker'

export const Route = createFileRoute('/creatives')({
  component: CreativesPage,
})

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

interface Creative {
  rank: number
  name: string
  type: 'video' | 'image'
  thumbnail: string
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  spend: number
  roas: number
}

const SAMPLE_CREATIVES: Creative[] = [
  { rank: 1, name: '봄 세일 - 영상 A', type: 'video', thumbnail: 'https://placehold.co/48x48/2563EB/FFFFFF?text=V1', impressions: 125000, clicks: 5250, ctr: 4.2, conversions: 315, spend: 850000, roas: 5.8 },
  { rank: 2, name: '제품 리뷰 카드뉴스', type: 'image', thumbnail: 'https://placehold.co/48x48/7C3AED/FFFFFF?text=I1', impressions: 98000, clicks: 3920, ctr: 4.0, conversions: 245, spend: 620000, roas: 4.9 },
  { rank: 3, name: 'UGC 리타겟팅 영상', type: 'video', thumbnail: 'https://placehold.co/48x48/22C55E/FFFFFF?text=V2', impressions: 72000, clicks: 3600, ctr: 5.0, conversions: 288, spend: 480000, roas: 6.2 },
  { rank: 4, name: '할인 배너 - 정사각', type: 'image', thumbnail: 'https://placehold.co/48x48/F59E0B/FFFFFF?text=I2', impressions: 210000, clicks: 4200, ctr: 2.0, conversions: 168, spend: 380000, roas: 3.5 },
  { rank: 5, name: '인플루언서 숏폼', type: 'video', thumbnail: 'https://placehold.co/48x48/EF4444/FFFFFF?text=V3', impressions: 65000, clicks: 3250, ctr: 5.0, conversions: 227, spend: 420000, roas: 5.1 },
  { rank: 6, name: '후기 캐러셀', type: 'image', thumbnail: 'https://placehold.co/48x48/64748B/FFFFFF?text=I3', impressions: 88000, clicks: 2640, ctr: 3.0, conversions: 132, spend: 350000, roas: 3.8 },
]

type TabFilter = 'all' | 'video' | 'image'

function CreativesPage() {
  const [tab, setTab] = useState<TabFilter>('all')

  const filtered =
    tab === 'all' ? SAMPLE_CREATIVES : SAMPLE_CREATIVES.filter((c) => c.type === tab)

  const topCreative = SAMPLE_CREATIVES[0]
  const avgRoas = SAMPLE_CREATIVES.reduce((s, c) => s + c.roas, 0) / SAMPLE_CREATIVES.length
  const totalConversions = SAMPLE_CREATIVES.reduce((s, c) => s + c.conversions, 0)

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
        <Typography variant="h4">소재</Typography>
        <DateRangePicker />
      </Box>

      {/* Summary KPIs */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: 1.5,
        }}
      >
        <KpiCard label="최고 성과 소재" value={topCreative.name} />
        <KpiCard label="최고 ROAS" value={`${SAMPLE_CREATIVES.reduce((best, c) => c.roas > best ? c.roas : best, 0).toFixed(1)}x`} change={8.2} />
        <KpiCard label="평균 ROAS" value={`${avgRoas.toFixed(1)}x`} change={3.5} />
        <KpiCard label="총 전환" value={totalConversions.toLocaleString('ko-KR')} change={12.1} />
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          sx={{ minHeight: 36 }}
        >
          <Tab label={`전체 (${SAMPLE_CREATIVES.length})`} value="all" />
          <Tab
            label={`영상 (${SAMPLE_CREATIVES.filter((c) => c.type === 'video').length})`}
            value="video"
          />
          <Tab
            label={`이미지 (${SAMPLE_CREATIVES.filter((c) => c.type === 'image').length})`}
            value="image"
          />
        </Tabs>
      </Box>

      {/* Thumbnail grid */}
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
        {filtered.map((c) => (
          <Card key={c.rank}>
            <Box sx={{ position: 'relative' }}>
              <Box
                component="img"
                src={c.thumbnail.replace('48x48', '200x200')}
                alt={c.name}
                sx={{
                  width: '100%',
                  aspectRatio: '1/1',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              {/* Rank badge */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 4,
                  left: 4,
                  bgcolor: c.rank <= 3 ? '#2563EB' : 'rgba(0,0,0,0.5)',
                  color: '#fff',
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.625rem',
                  fontWeight: 700,
                }}
              >
                {c.rank}
              </Box>
            </Box>
            <Box sx={{ p: 1 }}>
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  mb: 0.5,
                }}
              >
                {c.name}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.5625rem', color: 'text.secondary' }}>
                  ROAS
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    color: c.roas >= 4 ? '#22C55E' : c.roas >= 3 ? '#F59E0B' : '#EF4444',
                  }}
                >
                  {c.roas.toFixed(1)}x
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: '0.5625rem', color: 'text.secondary' }}>
                  CTR
                </Typography>
                <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600 }}>
                  {c.ctr.toFixed(1)}%
                </Typography>
              </Box>
            </Box>
          </Card>
        ))}
      </Box>

      {/* Full leaderboard table */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
            소재 성과 순위
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="center" sx={{ width: 32 }}>
                    #
                  </TableCell>
                  <TableCell>소재</TableCell>
                  <TableCell align="right">노출</TableCell>
                  <TableCell align="right">클릭</TableCell>
                  <TableCell align="right">CTR</TableCell>
                  <TableCell align="right">전환</TableCell>
                  <TableCell align="right">지출</TableCell>
                  <TableCell align="right">ROAS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.rank} hover sx={{ height: 36 }}>
                    <TableCell
                      align="center"
                      sx={{
                        fontWeight: 700,
                        color: c.rank <= 3 ? '#2563EB' : 'text.secondary',
                      }}
                    >
                      {c.rank}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          component="img"
                          src={c.thumbnail}
                          alt={c.name}
                          sx={{
                            width: 24,
                            height: 24,
                            borderRadius: 0.5,
                            objectFit: 'cover',
                            flexShrink: 0,
                          }}
                        />
                        <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600 }}>
                          {c.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      {c.impressions.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">
                      {c.clicks.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right">{c.ctr.toFixed(1)}%</TableCell>
                    <TableCell align="right">{c.conversions}</TableCell>
                    <TableCell align="right">{krwCompact(c.spend)}</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 700,
                        color: c.roas >= 4 ? '#22C55E' : c.roas >= 3 ? '#F59E0B' : '#EF4444',
                      }}
                    >
                      {c.roas.toFixed(1)}x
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
