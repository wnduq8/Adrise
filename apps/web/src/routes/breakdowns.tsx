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
import { EChartWrapper } from '../components/charts/EChartWrapper'
import { KpiCard } from '../components/common/KpiCard'
import { DateRangePicker } from '../components/common/DateRangePicker'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/breakdowns')({
  component: BreakdownsPage,
})

type Dimension = 'age' | 'gender' | 'placement' | 'device'

/* ──── chart configs ──── */
const ageChart: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  grid: { left: 40, right: 16, top: 8, bottom: 24 },
  xAxis: {
    type: 'category',
    data: ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'],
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
      name: 'ROAS',
      type: 'bar',
      data: [2.1, 4.8, 5.2, 3.6, 2.4, 1.5],
      itemStyle: { color: '#2563EB', borderRadius: [3, 3, 0, 0] },
      barWidth: '50%',
    },
  ],
}

const genderChart: EChartsOption = {
  tooltip: { trigger: 'item', textStyle: { fontSize: 11 } },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}\n{d}%', fontSize: 10 },
      data: [
        { value: 62, name: '여성', itemStyle: { color: '#7C3AED' } },
        { value: 35, name: '남성', itemStyle: { color: '#2563EB' } },
        { value: 3, name: '기타', itemStyle: { color: '#E8ECF1' } },
      ],
    },
  ],
}

const placementChart: EChartsOption = {
  tooltip: { trigger: 'axis', textStyle: { fontSize: 11 } },
  grid: { left: 90, right: 16, top: 8, bottom: 8 },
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
      name: 'ROAS',
      type: 'bar',
      data: [5.4, 4.8, 3.2, 2.9, 1.6],
      itemStyle: { color: '#2563EB', borderRadius: [0, 3, 3, 0] },
      barWidth: '50%',
    },
  ],
}

const deviceChart: EChartsOption = {
  tooltip: { trigger: 'item', textStyle: { fontSize: 11 } },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}\n{d}%', fontSize: 10 },
      data: [
        { value: 78, name: '모바일', itemStyle: { color: '#2563EB' } },
        { value: 18, name: '데스크톱', itemStyle: { color: '#7C3AED' } },
        { value: 4, name: '태블릿', itemStyle: { color: '#F59E0B' } },
      ],
    },
  ],
}

const CHARTS: Record<Dimension, { title: string; option: EChartsOption }> = {
  age: { title: '연령별 ROAS', option: ageChart },
  gender: { title: '성별 전환 비중', option: genderChart },
  placement: { title: '노출 위치별 ROAS', option: placementChart },
  device: { title: '디바이스별 전환 비중', option: deviceChart },
}

/* Breakdown table data */
interface BreakdownRow {
  segment: string
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  spend: number
  roas: number
}

const BREAKDOWN_TABLES: Record<Dimension, BreakdownRow[]> = {
  age: [
    { segment: '18-24', impressions: 82000, clicks: 1640, ctr: 2.0, conversions: 42, spend: 380000, roas: 2.1 },
    { segment: '25-34', impressions: 195000, clicks: 5850, ctr: 3.0, conversions: 234, spend: 1200000, roas: 4.8 },
    { segment: '35-44', impressions: 145000, clicks: 4350, ctr: 3.0, conversions: 196, spend: 920000, roas: 5.2 },
    { segment: '45-54', impressions: 68000, clicks: 1360, ctr: 2.0, conversions: 54, spend: 450000, roas: 3.6 },
    { segment: '55-64', impressions: 32000, clicks: 480, ctr: 1.5, conversions: 18, spend: 220000, roas: 2.4 },
    { segment: '65+', impressions: 12000, clicks: 120, ctr: 1.0, conversions: 5, spend: 95000, roas: 1.5 },
  ],
  gender: [
    { segment: '여성', impressions: 320000, clicks: 8960, ctr: 2.8, conversions: 340, spend: 1820000, roas: 4.5 },
    { segment: '남성', impressions: 198000, clicks: 4752, ctr: 2.4, conversions: 195, spend: 1320000, roas: 3.2 },
    { segment: '기타', impressions: 16000, clicks: 288, ctr: 1.8, conversions: 14, spend: 125000, roas: 1.8 },
  ],
  placement: [
    { segment: 'IG 피드', impressions: 210000, clicks: 6300, ctr: 3.0, conversions: 245, spend: 1100000, roas: 5.4 },
    { segment: 'IG 릴스', impressions: 165000, clicks: 5280, ctr: 3.2, conversions: 198, spend: 950000, roas: 4.8 },
    { segment: 'FB 피드', impressions: 95000, clicks: 1900, ctr: 2.0, conversions: 72, spend: 580000, roas: 3.2 },
    { segment: 'FB 스토리', impressions: 48000, clicks: 720, ctr: 1.5, conversions: 28, spend: 320000, roas: 2.9 },
    { segment: 'AN', impressions: 16000, clicks: 160, ctr: 1.0, conversions: 6, spend: 115000, roas: 1.6 },
  ],
  device: [
    { segment: '모바일', impressions: 418000, clicks: 11704, ctr: 2.8, conversions: 428, spend: 2540000, roas: 4.2 },
    { segment: '데스크톱', impressions: 96000, clicks: 2112, ctr: 2.2, conversions: 102, spend: 580000, roas: 3.4 },
    { segment: '태블릿', impressions: 20000, clicks: 360, ctr: 1.8, conversions: 19, spend: 145000, roas: 2.1 },
  ],
}

const krwCompact = (v: number) => {
  if (v >= 100000000) return `₩${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `₩${(v / 10000).toFixed(0)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

function BreakdownsPage() {
  const [dimension, setDimension] = useState<Dimension>('age')
  const tableData = BREAKDOWN_TABLES[dimension]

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
        <Typography variant="h4">타겟분석</Typography>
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
        <KpiCard label="최고 ROAS 연령" value="35-44세" change={5.2} />
        <KpiCard label="최고 전환 성별" value="여성 62%" change={3.1} />
        <KpiCard label="최고 ROAS 위치" value="IG 피드" change={8.4} />
        <KpiCard label="모바일 전환 비중" value="78%" change={2.5} />
      </Box>

      {/* Dimension tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={dimension}
          onChange={(_, v) => setDimension(v)}
          sx={{ minHeight: 36 }}
        >
          <Tab label="연령" value="age" />
          <Tab label="성별" value="gender" />
          <Tab label="노출위치" value="placement" />
          <Tab label="디바이스" value="device" />
        </Tabs>
      </Box>

      {/* Chart + Table side by side */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '2fr 3fr' },
          gap: 1.5,
        }}
      >
        {/* Chart */}
        <Card>
          <Box sx={{ p: 1.5 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
              {CHARTS[dimension].title}
            </Typography>
            <EChartWrapper option={CHARTS[dimension].option} height={240} />
          </Box>
        </Card>

        {/* Table */}
        <Card>
          <Box sx={{ p: 1.5 }}>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
              세그먼트 상세
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>세그먼트</TableCell>
                    <TableCell align="right">노출</TableCell>
                    <TableCell align="right">클릭</TableCell>
                    <TableCell align="right">CTR</TableCell>
                    <TableCell align="right">전환</TableCell>
                    <TableCell align="right">비용</TableCell>
                    <TableCell align="right">ROAS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {tableData.map((row) => (
                    <TableRow key={row.segment} hover sx={{ height: 36 }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.6875rem' }}>
                        {row.segment}
                      </TableCell>
                      <TableCell align="right">
                        {row.impressions.toLocaleString('ko-KR')}
                      </TableCell>
                      <TableCell align="right">
                        {row.clicks.toLocaleString('ko-KR')}
                      </TableCell>
                      <TableCell align="right">{row.ctr.toFixed(1)}%</TableCell>
                      <TableCell align="right">{row.conversions}</TableCell>
                      <TableCell align="right">{krwCompact(row.spend)}</TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          fontWeight: 700,
                          color: row.roas >= 3 ? '#22C55E' : row.roas >= 2 ? '#F59E0B' : '#EF4444',
                        }}
                      >
                        {row.roas.toFixed(1)}x
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Card>
      </Box>
    </Box>
  )
}
