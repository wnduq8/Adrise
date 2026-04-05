// apps/web/src/components/creative/CreativeCompare.tsx
import { Box, Card, Divider, Typography } from '@mui/material'
import { fmtPct } from '@adrise/core-meta-ads'
import { krwCompact } from '@adrise/core-formatting'
import { HoverVideoThumbnail } from './HoverVideoThumbnail'

export interface CompareItem {
  id: string
  name: string
  thumbnailUrl: string
  videoSourceUrl?: string | null
  type: 'video' | 'image'
  impressions: number
  ctr: number
  cpc: number
  cpm: number
  roas: number
  conversions: number
  spend: number
}

interface CreativeCompareProps {
  itemA: CompareItem
  itemB: CompareItem
}

interface MetricDef {
  label: string
  key: keyof CompareItem
  format: (v: number) => string
  /** true = higher is better, false = lower is better */
  higherIsBetter: boolean
}

const METRICS: MetricDef[] = [
  { label: 'CTR', key: 'ctr', format: (v) => fmtPct(v), higherIsBetter: true },
  { label: 'ROAS', key: 'roas', format: (v) => `${(v * 100).toFixed(0)}%`, higherIsBetter: true },
  { label: 'CPC', key: 'cpc', format: (v) => krwCompact(v), higherIsBetter: false },
  { label: 'CPM', key: 'cpm', format: (v) => krwCompact(v), higherIsBetter: false },
  { label: '전환수', key: 'conversions', format: (v) => v.toLocaleString('ko-KR'), higherIsBetter: true },
  { label: '지출', key: 'spend', format: (v) => krwCompact(v), higherIsBetter: false },
]

/**
 * A/B 소재 비교 — 두 소재의 핵심 지표를 나란히 비교.
 * 각 지표에서 더 나은 쪽이 시안 하이라이트.
 */
export function CreativeCompare({ itemA, itemB }: CreativeCompareProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Thumbnails side by side */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        <CompareThumb item={itemA} label="A" />
        <CompareThumb item={itemB} label="B" />
      </Box>

      {/* Metrics comparison */}
      <Card sx={{ p: 1.5 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {METRICS.map((m, idx) => {
            const valA = itemA[m.key] as number
            const valB = itemB[m.key] as number
            const maxVal = Math.max(valA, valB) || 1

            const aWins = m.higherIsBetter ? valA >= valB : valA <= valB
            const bWins = !aWins

            return (
              <Box key={m.label}>
                {idx > 0 && <Divider sx={{ mb: 1 }} />}
                <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mb: 0.5, textAlign: 'center' }}>
                  {m.label}
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                  <MetricBar
                    value={valA}
                    maxValue={maxVal}
                    formatted={m.format(valA)}
                    isWinner={aWins}
                    align="right"
                  />
                  <MetricBar
                    value={valB}
                    maxValue={maxVal}
                    formatted={m.format(valB)}
                    isWinner={bWins}
                    align="left"
                  />
                </Box>
              </Box>
            )
          })}
        </Box>
      </Card>
    </Box>
  )
}

function CompareThumb({ item, label }: { item: CompareItem; label: string }) {
  return (
    <Card sx={{ overflow: 'hidden' }}>
      <HoverVideoThumbnail
        id={item.id}
        type={item.type}
        thumbnailUrl={item.thumbnailUrl}
        videoSourceUrl={item.videoSourceUrl ?? undefined}
        height={120}
      />
      <Box sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography
          sx={{
            fontSize: '0.625rem',
            fontWeight: 700,
            color: 'primary.main',
            bgcolor: 'rgba(34,211,238,0.12)',
            px: 0.75,
            py: 0.25,
            borderRadius: 0.5,
          }}
        >
          {label}
        </Typography>
        <Typography
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 500,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.name}
        </Typography>
      </Box>
    </Card>
  )
}

function MetricBar({
  value,
  maxValue,
  formatted,
  isWinner,
  align,
}: {
  value: number
  maxValue: number
  formatted: string
  isWinner: boolean
  align: 'left' | 'right'
}) {
  const pct = maxValue > 0 ? (value / maxValue) * 100 : 0
  const barColor = isWinner ? '#22D3EE' : 'rgba(148,163,184,0.3)'

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'right' ? 'flex-end' : 'flex-start',
        gap: 0.25,
      }}
    >
      <Typography
        sx={{
          fontSize: '0.75rem',
          fontWeight: isWinner ? 700 : 500,
          color: isWinner ? 'primary.main' : 'text.secondary',
        }}
      >
        {formatted}
      </Typography>
      <Box
        sx={{
          width: '100%',
          height: 4,
          borderRadius: 2,
          bgcolor: 'rgba(148,163,184,0.1)',
          overflow: 'hidden',
          display: 'flex',
          justifyContent: align === 'right' ? 'flex-end' : 'flex-start',
        }}
      >
        <Box
          sx={{
            width: `${pct}%`,
            height: '100%',
            borderRadius: 2,
            bgcolor: barColor,
            transition: 'width 0.3s ease',
          }}
        />
      </Box>
    </Box>
  )
}
