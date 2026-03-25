import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { Link } from '@tanstack/react-router'
import { StatusChip } from '../../components/common/StatusChip'
import { DateRangePicker } from '../../components/common/DateRangePicker'

export const Route = createFileRoute('/campaigns/')({
  component: CampaignListPage,
})

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

interface Campaign {
  id: string
  name: string
  status: 'ACTIVE' | 'PAUSED' | 'DELETED'
  budget: number
  spend: number
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  roas: number
}

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: '1',
    name: '[전환] 봄 시즌 프로모션',
    status: 'ACTIVE',
    budget: 500000,
    spend: 423000,
    impressions: 125000,
    clicks: 3750,
    ctr: 3.0,
    conversions: 187,
    roas: 4.2,
  },
  {
    id: '2',
    name: '[트래픽] 브랜드 인지도 확대',
    status: 'ACTIVE',
    budget: 300000,
    spend: 289000,
    impressions: 310000,
    clicks: 6200,
    ctr: 2.0,
    conversions: 95,
    roas: 2.1,
  },
  {
    id: '3',
    name: '[리타겟팅] 장바구니 이탈 유저',
    status: 'PAUSED',
    budget: 200000,
    spend: 145000,
    impressions: 42000,
    clicks: 2100,
    ctr: 5.0,
    conversions: 210,
    roas: 6.8,
  },
]

function CampaignListPage() {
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
        <Typography variant="h4">캠페인</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <DateRangePicker />
          <Button variant="contained" startIcon={<AddIcon />} disableElevation>
            새 캠페인
          </Button>
        </Box>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>캠페인명</TableCell>
              <TableCell align="center">상태</TableCell>
              <TableCell align="right">예산</TableCell>
              <TableCell align="right">지출</TableCell>
              <TableCell align="right">노출</TableCell>
              <TableCell align="right">클릭</TableCell>
              <TableCell align="right">CTR</TableCell>
              <TableCell align="right">전환</TableCell>
              <TableCell align="right">ROAS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {SAMPLE_CAMPAIGNS.map((c) => (
              <TableRow
                key={c.id}
                hover
                sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
              >
                <TableCell>
                  <Link
                    to="/campaigns/$id"
                    params={{ id: c.id }}
                    style={{ textDecoration: 'none', color: 'inherit', fontWeight: 600 }}
                  >
                    {c.name}
                  </Link>
                </TableCell>
                <TableCell align="center">
                  <StatusChip status={c.status} />
                </TableCell>
                <TableCell align="right">{krwFormat.format(c.budget)}</TableCell>
                <TableCell align="right">{krwFormat.format(c.spend)}</TableCell>
                <TableCell align="right">
                  {c.impressions.toLocaleString('ko-KR')}
                </TableCell>
                <TableCell align="right">
                  {c.clicks.toLocaleString('ko-KR')}
                </TableCell>
                <TableCell align="right">{c.ctr.toFixed(2)}%</TableCell>
                <TableCell align="right">
                  {c.conversions.toLocaleString('ko-KR')}
                </TableCell>
                <TableCell align="right">{c.roas.toFixed(1)}x</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
