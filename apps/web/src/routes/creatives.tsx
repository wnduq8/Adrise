import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import { DateRangePicker } from '../components/common/DateRangePicker'

export const Route = createFileRoute('/creatives')({
  component: CreativesPage,
})

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

interface Creative {
  rank: number
  name: string
  type: string
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  spend: number
  roas: number
}

const SAMPLE_CREATIVES: Creative[] = [
  { rank: 1, name: '봄 세일 - 영상 A', type: '영상', impressions: 125000, clicks: 5250, ctr: 4.2, conversions: 315, spend: 850000, roas: 5.8 },
  { rank: 2, name: '제품 리뷰 카드뉴스', type: '이미지', impressions: 98000, clicks: 3920, ctr: 4.0, conversions: 245, spend: 620000, roas: 4.9 },
  { rank: 3, name: 'UGC 리타겟팅 영상', type: '영상', impressions: 72000, clicks: 3600, ctr: 5.0, conversions: 288, spend: 480000, roas: 6.2 },
  { rank: 4, name: '할인 배너 - 정사각', type: '이미지', impressions: 210000, clicks: 4200, ctr: 2.0, conversions: 168, spend: 380000, roas: 3.5 },
  { rank: 5, name: '인플루언서 숏폼', type: '영상', impressions: 65000, clicks: 3250, ctr: 5.0, conversions: 227, spend: 420000, roas: 5.1 },
]

function getRankColor(rank: number) {
  if (rank === 1) return '#FFD700'
  if (rank === 2) return '#C0C0C0'
  if (rank === 3) return '#CD7F32'
  return '#E2E8F0'
}

function CreativesPage() {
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
        <Typography variant="h4">소재</Typography>
        <DateRangePicker />
      </Box>

      {/* Top 3 creatives */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {SAMPLE_CREATIVES.slice(0, 3).map((c) => (
          <Grid key={c.rank} xs={12} md={4}>
            <Card variant="outlined">
              <CardContent sx={{ p: 3, textAlign: 'center' }}>
                <Avatar
                  sx={{
                    mx: 'auto',
                    mb: 2,
                    width: 48,
                    height: 48,
                    bgcolor: getRankColor(c.rank),
                  }}
                >
                  <EmojiEventsIcon sx={{ color: c.rank <= 3 ? '#FFF' : '#64748B' }} />
                </Avatar>
                <Typography variant="h6" sx={{ mb: 0.5 }}>
                  {c.name}
                </Typography>
                <Chip label={c.type} size="small" variant="outlined" sx={{ mb: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">ROAS</Typography>
                    <Typography variant="h6" sx={{ color: 'primary.main' }}>
                      {c.roas.toFixed(1)}x
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">CTR</Typography>
                    <Typography variant="h6">{c.ctr.toFixed(1)}%</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">전환</Typography>
                    <Typography variant="h6">{c.conversions}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Full leaderboard table */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell align="center">순위</TableCell>
              <TableCell>소재명</TableCell>
              <TableCell align="center">유형</TableCell>
              <TableCell align="right">노출</TableCell>
              <TableCell align="right">클릭</TableCell>
              <TableCell align="right">CTR</TableCell>
              <TableCell align="right">전환</TableCell>
              <TableCell align="right">지출</TableCell>
              <TableCell align="right">ROAS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {SAMPLE_CREATIVES.map((c) => (
              <TableRow key={c.rank} hover>
                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  {c.rank}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{c.name}</TableCell>
                <TableCell align="center">
                  <Chip label={c.type} size="small" variant="outlined" />
                </TableCell>
                <TableCell align="right">{c.impressions.toLocaleString('ko-KR')}</TableCell>
                <TableCell align="right">{c.clicks.toLocaleString('ko-KR')}</TableCell>
                <TableCell align="right">{c.ctr.toFixed(1)}%</TableCell>
                <TableCell align="right">{c.conversions.toLocaleString('ko-KR')}</TableCell>
                <TableCell align="right">{krwFormat.format(c.spend)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>{c.roas.toFixed(1)}x</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
