import { useState } from 'react'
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
  Card,
  Chip,
  TableSortLabel,
} from '@mui/material'
import { Link } from '@tanstack/react-router'
import { StatusChip } from '../../components/common/StatusChip'
import { DateRangePicker } from '../../components/common/DateRangePicker'
import { EChartWrapper } from '../../components/charts/EChartWrapper'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/campaigns/')({
  component: CampaignListPage,
})

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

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
  /** Mini sparkline data for spend trend */
  spendTrend: number[]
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
    spendTrend: [55, 62, 58, 72, 68, 78, 70],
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
    spendTrend: [42, 38, 45, 40, 43, 41, 44],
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
    spendTrend: [28, 32, 25, 30, 0, 0, 0],
  },
  {
    id: '4',
    name: '[전환] 신제품 런칭 캠페인',
    status: 'ACTIVE',
    budget: 400000,
    spend: 312000,
    impressions: 98000,
    clicks: 2940,
    ctr: 3.0,
    conversions: 147,
    roas: 3.5,
    spendTrend: [38, 42, 40, 48, 45, 50, 49],
  },
  {
    id: '5',
    name: '[도달] 여름 컬렉션 티저',
    status: 'ACTIVE',
    budget: 250000,
    spend: 198000,
    impressions: 420000,
    clicks: 4200,
    ctr: 1.0,
    conversions: 42,
    roas: 1.5,
    spendTrend: [25, 28, 30, 32, 29, 27, 27],
  },
]

type SortKey = 'spend' | 'impressions' | 'clicks' | 'ctr' | 'conversions' | 'roas'

function makeSparkOption(data: number[], color: string): EChartsOption {
  return {
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
    xAxis: { type: 'category', show: false, data: data.map((_, i) => i) },
    yAxis: { type: 'value', show: false },
    tooltip: { show: false },
    series: [
      {
        type: 'line',
        data,
        smooth: true,
        symbol: 'none',
        lineStyle: { color, width: 1.5 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: `${color}25` },
              { offset: 1, color: `${color}05` },
            ],
          },
        },
      },
    ],
  }
}

function CampaignListPage() {
  const [sortKey, setSortKey] = useState<SortKey>('spend')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const filtered =
    statusFilter === 'all'
      ? SAMPLE_CAMPAIGNS
      : SAMPLE_CAMPAIGNS.filter((c) => c.status === statusFilter)

  const sorted = [...filtered].sort((a, b) => {
    const mul = sortDir === 'asc' ? 1 : -1
    return (a[sortKey] - b[sortKey]) * mul
  })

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
        <Typography variant="h4">캠페인</Typography>
        <DateRangePicker />
      </Box>

      {/* Filter chips */}
      <Box sx={{ display: 'flex', gap: 0.75 }}>
        {[
          { key: 'all', label: '전체' },
          { key: 'ACTIVE', label: '활성' },
          { key: 'PAUSED', label: '일시중지' },
        ].map(({ key, label }) => (
          <Chip
            key={key}
            label={label}
            size="small"
            onClick={() => setStatusFilter(key)}
            variant={statusFilter === key ? 'filled' : 'outlined'}
            color={statusFilter === key ? 'primary' : 'default'}
            sx={{ fontSize: '0.6875rem' }}
          />
        ))}
      </Box>

      {/* Dense table */}
      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 28 }} />
                <TableCell>캠페인명</TableCell>
                <TableCell align="right">예산</TableCell>
                <SortableCell
                  label="지출"
                  field="spend"
                  active={sortKey}
                  direction={sortDir}
                  onSort={handleSort}
                />
                <TableCell align="center" sx={{ width: 64 }}>
                  추이
                </TableCell>
                <SortableCell
                  label="노출"
                  field="impressions"
                  active={sortKey}
                  direction={sortDir}
                  onSort={handleSort}
                />
                <SortableCell
                  label="클릭"
                  field="clicks"
                  active={sortKey}
                  direction={sortDir}
                  onSort={handleSort}
                />
                <SortableCell
                  label="CTR"
                  field="ctr"
                  active={sortKey}
                  direction={sortDir}
                  onSort={handleSort}
                />
                <SortableCell
                  label="전환"
                  field="conversions"
                  active={sortKey}
                  direction={sortDir}
                  onSort={handleSort}
                />
                <SortableCell
                  label="ROAS"
                  field="roas"
                  active={sortKey}
                  direction={sortDir}
                  onSort={handleSort}
                />
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((c) => (
                <TableRow key={c.id} hover sx={{ height: 36 }}>
                  <TableCell sx={{ p: '4px 8px' }}>
                    <StatusChip status={c.status} />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.6875rem' }}>
                    <Link
                      to="/campaigns/$id"
                      params={{ id: c.id }}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      {c.name}
                    </Link>
                  </TableCell>
                  <TableCell align="right">{krwCompact(c.budget)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    {krwCompact(c.spend)}
                  </TableCell>
                  <TableCell sx={{ p: '2px 4px' }}>
                    <Box sx={{ width: 56, height: 24 }}>
                      <EChartWrapper
                        option={makeSparkOption(
                          c.spendTrend,
                          c.status === 'ACTIVE' ? '#2563EB' : '#94A3B8',
                        )}
                        height={24}
                      />
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    {c.impressions.toLocaleString('ko-KR')}
                  </TableCell>
                  <TableCell align="right">
                    {c.clicks.toLocaleString('ko-KR')}
                  </TableCell>
                  <TableCell align="right">{c.ctr.toFixed(1)}%</TableCell>
                  <TableCell align="right">
                    {c.conversions.toLocaleString('ko-KR')}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      fontWeight: 700,
                      color: c.roas >= 3 ? '#22C55E' : c.roas >= 2 ? '#F59E0B' : '#EF4444',
                    }}
                  >
                    {c.roas.toFixed(1)}x
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  )
}

function SortableCell({
  label,
  field,
  active,
  direction,
  onSort,
}: {
  label: string
  field: SortKey
  active: SortKey
  direction: 'asc' | 'desc'
  onSort: (f: SortKey) => void
}) {
  return (
    <TableCell align="right" sortDirection={active === field ? direction : false}>
      <TableSortLabel
        active={active === field}
        direction={active === field ? direction : 'asc'}
        onClick={() => onSort(field)}
        sx={{ '& .MuiTableSortLabel-icon': { fontSize: 14 } }}
      >
        {label}
      </TableSortLabel>
    </TableCell>
  )
}
