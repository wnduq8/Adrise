// apps/web/src/components/creative/CreativeCardGrid.tsx
import { useState, useMemo } from 'react'
import { Box, Card, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { HoverVideoThumbnail } from './HoverVideoThumbnail'
import { fmtPct } from '@adrise/core-meta-ads'
import { krwCompact } from '@adrise/core-formatting'

export interface CreativeCardItem {
  adId: string
  name: string
  type: 'video' | 'image'
  thumbnailUrl: string
  videoSourceUrl?: string | null
  campaignName: string
  spend: number
  ctr: number
  roas: number
  conversions: number
  impressions: number
}

interface CreativeCardGridProps {
  items: CreativeCardItem[]
  onCardClick: (adId: string) => void
}

type SortKey = 'spend' | 'ctr' | 'roas' | 'conversions'

/**
 * 소재 카드 그리드 — 썸네일 + 핵심 지표 카드형.
 * 정렬: 지출(기본) / CTR / ROAS / 전환수
 */
export function CreativeCardGrid({ items, onCardClick }: CreativeCardGridProps) {
  const [sortBy, setSortBy] = useState<SortKey>('spend')

  const sorted = useMemo(() => {
    return [...items].sort((a, b) => b[sortBy] - a[sortBy])
  }, [items, sortBy])

  return (
    <Box>
      {/* Sort controls */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1.5 }}>
        <ToggleButtonGroup
          value={sortBy}
          exclusive
          onChange={(_, v) => v && setSortBy(v)}
          size="small"
        >
          <ToggleButton value="spend">지출</ToggleButton>
          <ToggleButton value="ctr">CTR</ToggleButton>
          <ToggleButton value="roas">ROAS</ToggleButton>
          <ToggleButton value="conversions">전환</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Card grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(4, 1fr)',
            lg: 'repeat(6, 1fr)',
          },
          gap: 1.5,
        }}
      >
        {sorted.map((item) => (
          <CreativeCard
            key={item.adId}
            item={item}
            onClick={() => onCardClick(item.adId)}
          />
        ))}
      </Box>

      {items.length === 0 && (
        <Typography sx={{ textAlign: 'center', py: 6, color: 'text.secondary', fontSize: '0.8125rem' }}>
          선택한 기간에 노출이 발생한 소재가 없습니다.
        </Typography>
      )}
    </Box>
  )
}

/* ──── Individual Card ──── */

function CreativeCard({
  item,
  onClick,
}: {
  item: CreativeCardItem
  onClick: () => void
}) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  return (
    <Card
      onClick={() => !isFullscreen && onClick()}
      sx={{
        cursor: 'pointer',
        transition: 'transform 0.15s, box-shadow 0.15s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      {/* Thumbnail */}
      <HoverVideoThumbnail
        id={item.adId}
        type={item.type}
        thumbnailUrl={item.thumbnailUrl}
        videoSourceUrl={item.videoSourceUrl ?? undefined}
        height={140}
        onFullscreenChange={setIsFullscreen}
      />

      {/* Info */}
      <Box sx={{ p: 1.25 }}>
        {/* Campaign name */}
        <Typography
          sx={{
            fontSize: '0.625rem',
            color: 'text.secondary',
            lineHeight: 1.2,
            mb: 0.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.campaignName}
        </Typography>

        {/* Metrics */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          <MetricRow label="CTR" value={fmtPct(item.ctr)} />
          <MetricRow label="ROAS" value={`${(item.roas * 100).toFixed(0)}%`} />
        </Box>

        {/* Spend */}
        <Typography
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 600,
            color: 'text.primary',
            mt: 0.75,
          }}
        >
          {krwCompact(item.spend)} 지출
        </Typography>
      </Box>
    </Card>
  )
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>{label}</Typography>
      <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600, color: 'text.primary' }}>{value}</Typography>
    </Box>
  )
}
