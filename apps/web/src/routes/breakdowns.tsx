import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material'
import { useState } from 'react'
import { EChartWrapper } from '../components/charts/EChartWrapper'
import { DateRangePicker } from '../components/common/DateRangePicker'
import type { EChartsOption } from 'echarts'

export const Route = createFileRoute('/breakdowns')({
  component: BreakdownsPage,
})

type Dimension = 'age' | 'gender' | 'placement' | 'device'

const ageChart: EChartsOption = {
  tooltip: { trigger: 'axis' },
  grid: { left: 60, right: 20, top: 20, bottom: 40 },
  xAxis: {
    type: 'category',
    data: ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'],
    axisLine: { lineStyle: { color: '#E2E8F0' } },
    axisLabel: { color: '#64748B' },
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: { lineStyle: { color: '#F1F5F9' } },
    axisLabel: { color: '#64748B' },
  },
  series: [
    {
      name: 'ROAS',
      type: 'bar',
      data: [2.1, 4.8, 5.2, 3.6, 2.4, 1.5],
      itemStyle: { color: '#2563EB', borderRadius: [6, 6, 0, 0] },
      barWidth: '50%',
    },
  ],
}

const genderChart: EChartsOption = {
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}\n{d}%' },
      data: [
        { value: 62, name: '여성', itemStyle: { color: '#7C3AED' } },
        { value: 35, name: '남성', itemStyle: { color: '#2563EB' } },
        { value: 3, name: '기타', itemStyle: { color: '#E2E8F0' } },
      ],
    },
  ],
}

const placementChart: EChartsOption = {
  tooltip: { trigger: 'axis' },
  grid: { left: 100, right: 20, top: 20, bottom: 20 },
  xAxis: {
    type: 'value',
    axisLine: { show: false },
    splitLine: { lineStyle: { color: '#F1F5F9' } },
    axisLabel: { color: '#64748B' },
  },
  yAxis: {
    type: 'category',
    data: ['Instagram 피드', 'Instagram 릴스', 'Facebook 피드', 'Facebook 스토리', 'Audience Network'],
    axisLine: { lineStyle: { color: '#E2E8F0' } },
    axisLabel: { color: '#64748B' },
  },
  series: [
    {
      name: 'ROAS',
      type: 'bar',
      data: [5.4, 4.8, 3.2, 2.9, 1.6],
      itemStyle: { color: '#2563EB', borderRadius: [0, 6, 6, 0] },
      barWidth: '50%',
    },
  ],
}

const deviceChart: EChartsOption = {
  tooltip: { trigger: 'item' },
  series: [
    {
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, formatter: '{b}\n{d}%' },
      data: [
        { value: 78, name: '모바일', itemStyle: { color: '#2563EB' } },
        { value: 18, name: '데스크톱', itemStyle: { color: '#7C3AED' } },
        { value: 4, name: '태블릿', itemStyle: { color: '#EAB308' } },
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

function BreakdownsPage() {
  const [dimension, setDimension] = useState<Dimension>('age')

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
        <Typography variant="h4">타겟분석</Typography>
        <DateRangePicker />
      </Box>

      <Box sx={{ mb: 3 }}>
        <ToggleButtonGroup
          value={dimension}
          exclusive
          onChange={(_, v) => v && setDimension(v)}
          size="small"
        >
          <ToggleButton value="age">연령</ToggleButton>
          <ToggleButton value="gender">성별</ToggleButton>
          <ToggleButton value="placement">노출위치</ToggleButton>
          <ToggleButton value="device">디바이스</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Grid container spacing={2}>
        <Grid xs={12}>
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {CHARTS[dimension].title}
              </Typography>
              <EChartWrapper option={CHARTS[dimension].option} height={400} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
