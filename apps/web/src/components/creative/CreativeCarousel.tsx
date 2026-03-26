import { useState, useMemo } from 'react'
import {
  Box,
  Card,
  IconButton,
  Tab,
  Tabs,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'

/** Single creative card data for the carousel */
export interface CarouselCreative {
  id: string
  name: string
  campaignName: string
  thumbnailUrl: string
  type: 'video' | 'image'
  impressions: number
  linkClicks: number
  ctr: number
  roas: number
  conversions: number
}

type SortTab = 'ctr' | 'roas' | 'conversions'

interface CreativeCarouselProps {
  /** Array of creative items to rank and display */
  items: CarouselCreative[]
  /** Fires when a card is clicked, e.g. to open detail panel */
  onCardClick?: (id: string) => void
}

const TAB_LABELS: Record<SortTab, string> = {
  ctr: 'CTR 기준',
  roas: 'ROAS 기준',
  conversions: '전환수 기준',
}

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']

/**
 * Creative ranking carousel with tab-based sorting.
 * Shows 4 cards at a time on desktop, 2 on tablet, 1 on mobile.
 * Left/right navigation arrows for pagination.
 *
 * @see docs/constraints.md for design-token decisions.
 */
export function CreativeCarousel({ items, onCardClick }: CreativeCarouselProps) {
  const theme = useTheme()
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'))
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const visibleCount = isMobile ? 1 : isTablet ? 3 : 5

  const [tab, setTab] = useState<SortTab>('ctr')
  const [startIdx, setStartIdx] = useState(0)

  const sorted = useMemo(() => {
    const copy = [...items]
    switch (tab) {
      case 'ctr':
        copy.sort((a, b) => b.ctr - a.ctr)
        break
      case 'roas':
        copy.sort((a, b) => b.roas - a.roas)
        break
      case 'conversions':
        copy.sort((a, b) => b.conversions - a.conversions)
        break
    }
    return copy
  }, [items, tab])

  const maxStart = Math.max(0, sorted.length - visibleCount)

  function handleTabChange(_: React.SyntheticEvent, v: SortTab) {
    setTab(v)
    setStartIdx(0)
  }

  function prev() {
    setStartIdx((s) => Math.max(0, s - 1))
  }

  function next() {
    setStartIdx((s) => Math.min(maxStart, s + 1))
  }

  const visible = sorted.slice(startIdx, startIdx + visibleCount)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, height: '100%' }}>
      {/* Tabs */}
      <Tabs
        value={tab}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons={false}
        sx={{ minHeight: 32 }}
      >
        {(Object.keys(TAB_LABELS) as SortTab[]).map((key) => (
          <Tab
            key={key}
            value={key}
            label={TAB_LABELS[key]}
            sx={{ minHeight: 32, py: 0.5, fontSize: '0.6875rem' }}
          />
        ))}
      </Tabs>

      {/* Carousel container */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Left arrow */}
        <IconButton
          size="small"
          onClick={prev}
          disabled={startIdx === 0}
          sx={{ flexShrink: 0 }}
        >
          <ChevronLeftIcon fontSize="small" />
        </IconButton>

        {/* Cards */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${visibleCount}, 1fr)`,
            gap: 1,
            flex: 1,
            minWidth: 0,
          }}
        >
          {visible.map((item, i) => {
            const rank = startIdx + i + 1
            return (
              <CreativeRankCard
                key={item.id}
                creative={item}
                rank={rank}
                onClick={() => onCardClick?.(item.id)}
              />
            )
          })}
        </Box>

        {/* Right arrow */}
        <IconButton
          size="small"
          onClick={next}
          disabled={startIdx >= maxStart}
          sx={{ flexShrink: 0 }}
        >
          <ChevronRightIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  )
}

/* ──── Individual rank card ──── */

function CreativeRankCard({
  creative,
  rank,
  onClick,
}: {
  creative: CarouselCreative
  rank: number
  onClick: () => void
}) {
  const theme = useTheme()
  const badgeColor = rank <= 3 ? RANK_COLORS[rank - 1] : theme.palette.text.secondary

  return (
    <Card
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'box-shadow 0.15s',
        '&:hover': { boxShadow: theme.shadows[3] },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Thumbnail 16:9 */}
      <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16/9' }}>
        {creative.thumbnailUrl ? (
          <Box
            component="img"
            src={creative.thumbnailUrl}
            alt={creative.name}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        ) : (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              bgcolor: creative.type === 'video' ? '#2563EB' : '#7C3AED',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '0.875rem' }}>
              {creative.type === 'video' ? 'V' : 'I'}{creative.id}
            </Typography>
          </Box>
        )}

        {/* Rank badge */}
        <Box
          sx={{
            position: 'absolute',
            top: 4,
            left: 4,
            width: 22,
            height: 22,
            borderRadius: '50%',
            bgcolor: badgeColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '0.625rem',
              fontWeight: 700,
              color: rank <= 3 ? '#000' : '#fff',
              lineHeight: 1,
            }}
          >
            {rank}
          </Typography>
        </Box>
      </Box>

      {/* Info */}
      <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
        <Typography
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 600,
            color: 'text.primary',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {creative.name}
        </Typography>
        <Typography
          sx={{
            fontSize: '0.5625rem',
            color: 'text.secondary',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {creative.campaignName}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, mt: 0.5 }}>
          <MetricInline label="노출" value={creative.impressions.toLocaleString('ko-KR')} />
          <MetricInline label="링크클릭" value={creative.linkClicks.toLocaleString('ko-KR')} />
          <MetricInline label="CTR" value={`${creative.ctr.toFixed(2)}%`} />
        </Box>
      </Box>
    </Card>
  )
}

function MetricInline({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Typography sx={{ fontSize: '0.5625rem', color: 'text.secondary', lineHeight: 1.2 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.625rem', fontWeight: 600, color: 'text.primary', lineHeight: 1.2 }}>
        {value}
      </Typography>
    </Box>
  )
}
