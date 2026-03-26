import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Typography,
  Chip,
  useTheme,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { VideoPlayer } from '../video/VideoPlayer'
import { EChartWrapper } from '../charts/EChartWrapper'
import type { EChartsOption } from 'echarts'
import { useMemo } from 'react'

/** Full creative data for the detail panel */
export interface CreativeDetail {
  id: string
  name: string
  type: 'video' | 'image'
  thumbnailUrl: string
  videoSourceUrl?: string
  campaignName: string
  adsetName: string
  title?: string
  body?: string
  callToAction?: string
  linkUrl?: string
  /* Performance metrics */
  impressions: number
  ctr: number
  linkClicks: number
  cpc: number
  spend: number
  cpm: number
  reach?: number
  frequency?: number
  conversions: number
  roas: number
  /* Video-specific metrics */
  videoPlays?: number
  videoP25?: number
  videoP50?: number
  videoP75?: number
  videoP100?: number
  avgWatchTime?: number
  /* Daily trend (last 7 days) */
  dailyTrend?: { date: string; impressions: number; linkClicks: number }[]
}

interface CreativeDetailPanelProps {
  /** Whether the drawer is open */
  open: boolean
  /** Close callback */
  onClose: () => void
  /** Creative data to display, null when closed */
  creative: CreativeDetail | null
}

/** Format large KRW values compactly */
function krw(v: number): string {
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`
  return `₩${v.toLocaleString('ko-KR')}`
}

/**
 * Right-side drawer panel (420px) for creative detail view.
 * Shows media preview, ad info, performance metrics, video funnel, daily trend.
 *
 * @see docs/constraints.md for design-token decisions.
 */
export function CreativeDetailPanel({ open, onClose, creative }: CreativeDetailPanelProps) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const isVideo = creative?.type === 'video'

  /* ──── Video watch funnel chart ──── */
  const funnelOption = useMemo<EChartsOption | null>(() => {
    if (!creative || !isVideo || !creative.videoPlays) return null
    return {
      tooltip: { trigger: 'item', textStyle: { fontSize: 11 } },
      series: [
        {
          type: 'funnel',
          left: 16,
          right: 16,
          top: 8,
          bottom: 8,
          gap: 2,
          label: {
            show: true,
            position: 'inside',
            fontSize: 12,
            fontWeight: 600,
            color: '#FFFFFF',
            formatter: '{b}: {c}',
            textShadowColor: 'rgba(0,0,0,0.5)',
            textShadowBlur: 2,
          },
          labelLine: { show: false },
          data: [
            { value: creative.videoPlays, name: '재생시작' },
            { value: creative.videoP25 ?? 0, name: '25% 도달' },
            { value: creative.videoP50 ?? 0, name: '50% 도달' },
            { value: creative.videoP75 ?? 0, name: '75% 도달' },
            { value: creative.videoP100 ?? 0, name: '완료' },
          ],
          itemStyle: {
            borderColor: isDark ? '#1A1D27' : '#FFFFFF',
            borderWidth: 1,
          },
          color: ['#2563EB', '#60A5FA', '#7C3AED', '#A78BFA', '#C4B5FD'],
        },
      ],
    }
  }, [creative, isVideo, isDark])

  /* ──── Daily trend mini line chart ──── */
  const trendOption = useMemo<EChartsOption | null>(() => {
    if (!creative?.dailyTrend?.length) return null
    const dates = creative.dailyTrend.map((d) => d.date)
    const impressions = creative.dailyTrend.map((d) => d.impressions)
    const clicks = creative.dailyTrend.map((d) => d.linkClicks)

    return {
      tooltip: {
        trigger: 'axis',
        textStyle: { fontSize: 10 },
      },
      legend: {
        data: ['노출', '링크클릭'],
        bottom: 0,
        textStyle: { fontSize: 11, color: isDark ? '#CBD5E1' : '#475569' },
        itemWidth: 12,
        itemHeight: 10,
      },
      grid: { left: 44, right: 16, top: 12, bottom: 36 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: { fontSize: 11, color: isDark ? '#CBD5E1' : '#64748B' },
        axisLine: { lineStyle: { color: isDark ? '#475569' : '#E8ECF1' } },
        axisTick: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          axisLine: { show: false },
          splitLine: { lineStyle: { color: isDark ? '#1E293B' : '#F1F5F9' } },
          axisLabel: { fontSize: 11, color: isDark ? '#CBD5E1' : '#64748B' },
        },
      ],
      series: [
        {
          name: '노출',
          type: 'line',
          data: impressions,
          smooth: true,
          symbol: 'circle',
          symbolSize: 3,
          lineStyle: { color: '#2563EB', width: 1.5 },
          itemStyle: { color: '#2563EB' },
        },
        {
          name: '링크클릭',
          type: 'line',
          data: clicks,
          smooth: true,
          symbol: 'circle',
          symbolSize: 3,
          lineStyle: { color: '#22C55E', width: 1.5 },
          itemStyle: { color: '#22C55E' },
        },
      ],
    }
  }, [creative, isDark])

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 560 },
          bgcolor: 'background.paper',
        },
      }}
    >
      {creative && (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'auto' }}>
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 1.5,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: 'text.primary' }}>
                소재 상세
              </Typography>
            </Box>
            <IconButton size="small" onClick={onClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Content */}
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Creative name + type */}
            <Box>
              <Typography
                sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'text.primary', mb: 0.5 }}
              >
                {creative.name}
              </Typography>
              <Chip
                label={isVideo ? '\uD83C\uDFAC 영상' : '\uD83D\uDCF7 이미지'}
                size="small"
                variant="outlined"
              />
            </Box>

            {/* Media preview */}
            {isVideo && creative.videoSourceUrl ? (
              <VideoPlayer src={creative.videoSourceUrl} poster={creative.thumbnailUrl || undefined} />
            ) : (
              <Box
                sx={{
                  width: '100%',
                  aspectRatio: '16/9',
                  borderRadius: 1,
                  overflow: 'hidden',
                  bgcolor: isVideo ? '#2563EB' : '#7C3AED',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {creative.thumbnailUrl ? (
                  <Box
                    component="img"
                    src={creative.thumbnailUrl}
                    alt={creative.name}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '1.5rem' }}>
                    {isVideo ? 'V' : 'I'}{creative.id}
                  </Typography>
                )}
              </Box>
            )}

            {/* Ad info section */}
            <Box>
              <SectionLabel>광고 정보</SectionLabel>
              <InfoRow label="캠페인" value={creative.campaignName} />
              <InfoRow label="광고세트" value={creative.adsetName} />
              {creative.title && <InfoRow label="제목" value={creative.title} />}
              {creative.body && <InfoRow label="텍스트" value={creative.body} />}
              {creative.callToAction && <InfoRow label="CTA" value={creative.callToAction} />}
              {creative.linkUrl && <InfoRow label="URL" value={creative.linkUrl} />}
            </Box>

            <Divider />

            {/* Performance metrics 2-column grid */}
            <Box>
              <SectionLabel>성과 지표</SectionLabel>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 1,
                }}
              >
                <MetricCell label="노출" value={creative.impressions.toLocaleString('ko-KR')} />
                <MetricCell label="CTR" value={`${creative.ctr.toFixed(2)}%`} />
                <MetricCell label="링크클릭" value={creative.linkClicks.toLocaleString('ko-KR')} />
                <MetricCell label="CPC" value={krw(creative.cpc)} />
                <MetricCell label="지출" value={krw(creative.spend)} />
                <MetricCell label="CPM" value={krw(creative.cpm)} />
                <MetricCell
                  label="도달"
                  value={creative.reach?.toLocaleString('ko-KR') ?? '-'}
                />
                <MetricCell
                  label="빈도"
                  value={creative.frequency?.toFixed(1) ?? '-'}
                />
                <MetricCell label="전환" value={creative.conversions.toLocaleString('ko-KR')} />
                <MetricCell
                  label="ROAS"
                  value={`${creative.roas.toFixed(1)}x`}
                  highlight={creative.roas >= 3}
                />
              </Box>
            </Box>

            {/* Video watch funnel */}
            {funnelOption && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>영상 시청 퍼널</SectionLabel>
                  <EChartWrapper option={funnelOption} height={240} />
                  {creative.avgWatchTime !== undefined && (
                    <Typography
                      sx={{ fontSize: '0.6875rem', color: 'text.secondary', mt: 0.5 }}
                    >
                      평균 시청시간: {creative.avgWatchTime.toFixed(1)}초
                    </Typography>
                  )}
                </Box>
              </>
            )}

            {/* Daily trend */}
            {trendOption && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>일별 추이 (최근 7일)</SectionLabel>
                  <EChartWrapper option={trendOption} height={240} />
                </Box>
              </>
            )}
          </Box>
        </Box>
      )}
    </Drawer>
  )
}

/* ──── Sub-components ──── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      sx={{
        fontSize: '0.6875rem',
        fontWeight: 600,
        color: 'text.secondary',
        textTransform: 'uppercase',
        letterSpacing: '0.02em',
        mb: 1,
      }}
    >
      {children}
    </Typography>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 0.5 }}>
      <Typography
        sx={{
          fontSize: '0.6875rem',
          color: 'text.secondary',
          fontWeight: 500,
          minWidth: 56,
          flexShrink: 0,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.6875rem',
          color: 'text.primary',
          wordBreak: 'break-all',
        }}
      >
        {value}
      </Typography>
    </Box>
  )
}

function MetricCell({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        py: 0.5,
        px: 1,
        borderRadius: 0.5,
        bgcolor: 'action.hover',
      }}
    >
      <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', fontWeight: 500 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.75rem',
          fontWeight: 600,
          color: highlight ? '#22C55E' : 'text.primary',
        }}
      >
        {value}
      </Typography>
    </Box>
  )
}
