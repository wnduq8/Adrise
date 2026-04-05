import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo, useCallback } from 'react'
import {
  Box, Card, Typography, CircularProgress, Chip, Divider, Button,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs, { type Dayjs } from 'dayjs'
import 'dayjs/locale/ko'
import { calcCvr, calcCpa, fmtPct } from '@adrise/core-meta-ads'
import { krwCompact } from '@adrise/core-formatting'
import type { EChartsOption } from 'echarts'
import { EChartWrapper } from '../components/charts/EChartWrapper'

export const Route = createFileRoute('/share/$token')({
  component: SharePage,
})

interface ShareDetail {
  id: string; name: string; type: 'video' | 'image'
  thumbnailUrl: string; videoSourceUrl: string | null
  campaignName: string; adsetName: string
  title: string | null; body: string | null
  callToAction: string | null; linkUrl: string | null
  effectiveStatus: string | null; createdTime: string | null
  videoLength: number | null; objective: string | null; optimizationGoal: string | null
  impressions: number; ctr: number; linkClicks: number
  cpc: number; spend: number; cpm: number
  reach: number | null; frequency: number | null
  conversions: number; roas: number; engagement: number | null
  videoPlays: number | null; videoP25: number | null; videoP50: number | null
  videoP75: number | null; videoP100: number | null
  avgWatchTime: number | null; costPerThruplay: number | null
  dailyTrend: { date: string; impressions: number; linkClicks: number }[] | null
  defaultDateStart: string; defaultDateEnd: string
}

function SharePage() {
  const { token } = Route.useParams()
  const [data, setData] = useState<ShareDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateStart, setDateStart] = useState<Dayjs | null>(null)
  const [dateEnd, setDateEnd] = useState<Dayjs | null>(null)

  const fetchData = useCallback((ds?: string, de?: string) => {
    setLoading(true)
    const params = new URLSearchParams()
    if (ds) params.set('dateStart', ds)
    if (de) params.set('dateEnd', de)
    const qs = params.toString() ? `?${params}` : ''

    fetch(`/api/share/${token}/data${qs}`)
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'expired' : 'error')
        return res.json()
      })
      .then((d) => {
        const detail = d as ShareDetail
        setData(detail)
        if (!dateStart) setDateStart(dayjs(detail.defaultDateStart))
        if (!dateEnd) setDateEnd(dayjs(detail.defaultDateEnd))
      })
      .catch((e) => setError(e.message === 'expired' ? '이 공유 링크는 만료되었습니다.' : '데이터를 불러올 수 없습니다.'))
      .finally(() => setLoading(false))
  }, [token, dateStart, dateEnd])

  useEffect(() => { fetchData() }, [token])

  const handleApply = useCallback(() => {
    if (dateStart && dateEnd) {
      fetchData(dateStart.format('YYYY-MM-DD'), dateEnd.format('YYYY-MM-DD'))
    }
  }, [dateStart, dateEnd, fetchData])

  // Video funnel chart
  const funnelOption = useMemo<EChartsOption | null>(() => {
    if (!data || data.type !== 'video' || !data.videoPlays) return null
    return {
      tooltip: { trigger: 'item', textStyle: { fontSize: 13 } },
      series: [{
        type: 'funnel', left: 16, right: 16, top: 8, bottom: 8, gap: 2,
        label: { show: true, position: 'inside', fontSize: 14, fontWeight: 700, color: '#FFFFFF',
          formatter: '{b}: {c}', textShadowColor: 'rgba(0,0,0,0.6)', textShadowBlur: 3 },
        labelLine: { show: false },
        data: [
          { value: data.videoPlays, name: '재생시작' },
          { value: data.videoP25 ?? 0, name: '25% 도달' },
          { value: data.videoP50 ?? 0, name: '50% 도달' },
          { value: data.videoP75 ?? 0, name: '75% 도달' },
          { value: data.videoP100 ?? 0, name: '완료' },
        ],
        itemStyle: { borderColor: '#FFFFFF', borderWidth: 1 },
        color: ['#2563EB', '#60A5FA', '#7C3AED', '#A78BFA', '#C4B5FD'],
      }],
    }
  }, [data])

  // Daily trend chart
  const trendOption = useMemo<EChartsOption | null>(() => {
    if (!data?.dailyTrend?.length) return null
    return {
      tooltip: { trigger: 'axis', textStyle: { fontSize: 12 } },
      legend: { data: ['노출', '링크클릭'], bottom: 0, textStyle: { fontSize: 11, color: '#64748B' }, itemWidth: 12, itemHeight: 10 },
      grid: { left: 48, right: 16, top: 12, bottom: 36 },
      xAxis: {
        type: 'category', data: data.dailyTrend.map((d) => dayjs(d.date).format('M/D')),
        axisLabel: { fontSize: 12, color: '#64748B' }, axisLine: { lineStyle: { color: '#E8ECF1' } }, axisTick: { show: false },
      },
      yAxis: [{ type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { color: '#F1F5F9' } }, axisLabel: { fontSize: 11, color: '#64748B' } }],
      series: [
        { name: '노출', type: 'line', data: data.dailyTrend.map((d) => d.impressions), smooth: true, symbol: 'circle', symbolSize: 3, lineStyle: { color: '#2563EB', width: 1.5 }, itemStyle: { color: '#2563EB' } },
        { name: '링크클릭', type: 'line', data: data.dailyTrend.map((d) => d.linkClicks), smooth: true, symbol: 'circle', symbolSize: 3, lineStyle: { color: '#22C55E', width: 1.5 }, itemStyle: { color: '#22C55E' } },
      ],
    }
  }, [data])

  if (!data && loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <CircularProgress size={32} />
      </Box>
    )
  }

  if (error || !data) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', bgcolor: '#F5F7FA' }}>
        <Card sx={{ maxWidth: 420, p: 4, textAlign: 'center' }}>
          <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, mb: 1 }}>{error ?? '오류'}</Typography>
          <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 2 }}>링크가 만료되었거나 유효하지 않습니다.</Typography>
          <Typography component="a" href="https://adrise.aijylab.com" sx={{ fontSize: '0.8125rem', color: '#2563EB', textDecoration: 'none' }}>
            Adrise로 이동 →
          </Typography>
        </Card>
      </Box>
    )
  }

  const isVideo = data.type === 'video'

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
    <Box sx={{ minHeight: '100vh', bgcolor: '#F5F7FA' }}>
      {/* Header (fixed) */}
      <Box sx={{ px: 3, py: 1.5, bgcolor: '#fff', borderBottom: '1px solid #E8ECF1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100 }}>
        <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: '#2563EB' }}>Adrise</Typography>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <DatePicker value={dateStart} onChange={setDateStart} maxDate={dateEnd ?? dayjs()} format="YYYY.MM.DD"
            slotProps={{ textField: { size: 'small', sx: { width: 140 } } }} />
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>~</Typography>
          <DatePicker value={dateEnd} onChange={setDateEnd} minDate={dateStart ?? undefined} maxDate={dayjs()} format="YYYY.MM.DD"
            slotProps={{ textField: { size: 'small', sx: { width: 140 } } }} />
          <Button variant="contained" size="small" onClick={handleApply} disabled={loading} sx={{ fontSize: '0.75rem', minWidth: 48 }}>
            조회
          </Button>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 700, mx: 'auto', p: 3, pt: 8, position: 'relative' }}>
        {loading && data && (
          <Box sx={{
            position: 'absolute', inset: 0, zIndex: 10,
            bgcolor: 'rgba(255,255,255,0.7)', borderRadius: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 1,
          }}>
            <CircularProgress size={28} />
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>조회 중...</Typography>
          </Box>
        )}
        <Card sx={{ overflow: 'hidden' }}>
          {/* Video / Image */}
          {isVideo && data.videoSourceUrl ? (
            <Box sx={{ bgcolor: '#000' }}>
              <video src={data.videoSourceUrl} controls playsInline poster={data.thumbnailUrl || undefined}
                style={{ width: '100%', maxHeight: '70vh', display: 'block' }} />
            </Box>
          ) : data.thumbnailUrl ? (
            <img src={data.thumbnailUrl} alt="" style={{ width: '100%', display: 'block' }} />
          ) : null}

          <Box sx={{ p: 2.5 }}>
            {/* Title + badges */}
            <Typography sx={{ fontSize: '1rem', fontWeight: 700, mb: 0.5 }}>{data.title || data.name}</Typography>
            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
              <Chip label={isVideo ? '🎬 영상' : '📷 이미지'} size="small" variant="outlined" />
              {data.effectiveStatus && (
                <Chip label={data.effectiveStatus === 'ACTIVE' ? '실행 중' : '일시정지'} size="small" variant="outlined"
                  color={data.effectiveStatus === 'ACTIVE' ? 'success' : 'default'} />
              )}
              {isVideo && data.videoLength != null && <Chip label={`${data.videoLength.toFixed(0)}초`} size="small" variant="outlined" />}
              {data.createdTime && <Chip label={`생성: ${data.createdTime.split('T')[0]}`} size="small" variant="outlined" />}
            </Box>

            {/* Ad Info */}
            <SectionLabel>광고 정보</SectionLabel>
            <InfoRow label="캠페인" value={data.campaignName} />
            <InfoRow label="광고세트" value={data.adsetName} />
            {data.title && <InfoRow label="제목" value={data.title} />}
            {data.body && <InfoRow label="텍스트" value={data.body} />}
            {data.callToAction && <InfoRow label="CTA" value={data.callToAction} />}
            {data.linkUrl && <InfoRow label="URL" value={data.linkUrl} href={data.linkUrl} />}
            {data.objective && <InfoRow label="캠페인 목표" value={data.objective} />}
            {data.optimizationGoal && <InfoRow label="최적화 목표" value={data.optimizationGoal} />}

            <Divider sx={{ my: 2 }} />

            {/* Performance Metrics */}
            <SectionLabel>성과 지표</SectionLabel>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
              <MetricCell label="노출" value={data.impressions.toLocaleString('ko-KR')} />
              <MetricCell label="CTR" value={`${data.ctr.toFixed(2)}%`} />
              <MetricCell label="링크클릭" value={data.linkClicks.toLocaleString('ko-KR')} />
              <MetricCell label="CPC" value={krwCompact(data.cpc)} />
              <MetricCell label="지출" value={krwCompact(data.spend)} />
              <MetricCell label="CPM" value={krwCompact(data.cpm)} />
              {data.reach != null && <MetricCell label="도달" value={data.reach.toLocaleString('ko-KR')} />}
              {data.frequency != null && <MetricCell label="빈도" value={data.frequency.toFixed(1)} />}
              <MetricCell label="전환" value={data.conversions.toLocaleString('ko-KR')} />
              <MetricCell label="CVR" value={fmtPct(calcCvr(data.conversions, data.linkClicks))} />
              <MetricCell label="CPA" value={calcCpa(data.spend, data.conversions) > 0 ? krwCompact(calcCpa(data.spend, data.conversions)) : '-'} />
              <MetricCell label="ROAS" value={`${(data.roas * 100).toFixed(0)}`} highlight={data.roas >= 3} />
              {data.engagement != null && <MetricCell label="참여" value={data.engagement.toLocaleString('ko-KR')} />}
            </Box>

            {/* Video Funnel Chart */}
            {funnelOption && (
              <>
                <Divider sx={{ my: 2 }} />
                <SectionLabel>영상 시청 퍼널</SectionLabel>
                <EChartWrapper option={funnelOption} height={240} />
                {data.avgWatchTime != null && (
                  <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', mt: 0.5 }}>
                    평균 시청시간: {data.avgWatchTime.toFixed(1)}초
                  </Typography>
                )}
              </>
            )}

            {/* Daily Trend Chart */}
            {trendOption && (
              <>
                <Divider sx={{ my: 2 }} />
                <SectionLabel>일별 추이</SectionLabel>
                <EChartWrapper option={trendOption} height={240} />
              </>
            )}
          </Box>
        </Card>

        {/* CTA */}
        <Box sx={{ textAlign: 'center', pt: 2 }}>
          <Typography component="a" href="https://adrise.aijylab.com/dashboard"
            sx={{ fontSize: '0.8125rem', color: '#2563EB', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
            Adrise에서 더 자세히 보기 →
          </Typography>
        </Box>
      </Box>
    </Box>
    </LocalizationProvider>
  )
}

/* ──── Sub-components ──── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.02em', mb: 1 }}>
      {children}
    </Typography>
  )
}

function InfoRow({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 0.5 }}>
      <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', fontWeight: 500, minWidth: 56, flexShrink: 0 }}>{label}</Typography>
      {href ? (
        <Typography component="a" href={href} target="_blank" rel="noopener noreferrer"
          sx={{ fontSize: '0.6875rem', color: '#2563EB', wordBreak: 'break-all', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
          {value}
        </Typography>
      ) : (
        <Typography sx={{ fontSize: '0.6875rem', color: 'text.primary', wordBreak: 'break-all' }}>{value}</Typography>
      )}
    </Box>
  )
}

function MetricCell({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5, px: 1, borderRadius: 0.5, bgcolor: 'action.hover' }}>
      <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', fontWeight: 500 }}>{label}</Typography>
      <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: highlight ? '#22C55E' : 'text.primary' }}>{value}</Typography>
    </Box>
  )
}
