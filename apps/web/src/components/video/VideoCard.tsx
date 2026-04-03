import { Card, CardMedia, Typography, Box } from '@mui/material'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'

interface VideoCardProps {
  id: string
  onClick?: (id: string) => void
  title: string
  thumbnailUrl: string
  duration: string
  spend: number
  impressions?: number
  ctr: number
  completionRate?: number
  roas: number
}

const krwCompact = (v: number) => {
  if (v >= 100000000) return `${(v / 100000000).toFixed(1)}억`
  if (v >= 10000) return `${(v / 10000).toFixed(0)}만`
  return `${v.toLocaleString('ko-KR')}`
}

/**
 * Adriel creative comparison style video card.
 * 16:9 thumbnail with play icon hover overlay, compact metrics below.
 */
export function VideoCard({
  id,
  title,
  thumbnailUrl,
  duration,
  spend,
  impressions,
  ctr,
  completionRate,
  roas,
  onClick,
}: VideoCardProps) {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        '&:hover .play-overlay': {
          opacity: 1,
        },
      }}
    >
      <Box onClick={() => onClick?.(id)} sx={{ cursor: 'pointer', textDecoration: 'none' }}>
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            image={thumbnailUrl}
            alt={title}
            sx={{ aspectRatio: '16/9', objectFit: 'cover' }}
          />
          {/* Duration badge */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 6,
              right: 6,
              bgcolor: 'rgba(0,0,0,0.75)',
              color: '#fff',
              px: 0.75,
              py: 0.25,
              borderRadius: 0.5,
              fontSize: '0.625rem',
              fontWeight: 600,
              lineHeight: 1.2,
            }}
          >
            {duration}
          </Box>
          {/* Play overlay on hover */}
          <Box
            className="play-overlay"
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'rgba(0,0,0,0.35)',
              opacity: 0,
              transition: 'opacity 0.2s',
            }}
          >
            <PlayArrowIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
        </Box>
      </Box>

      <Box sx={{ p: 1.25, flex: 1 }}>
        {/* Title */}
        <Typography
          sx={{
            fontSize: '0.75rem',
            fontWeight: 600,
            mb: 0.75,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: 'text.primary',
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>

        {/* Compact metrics grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 0.5,
          }}
        >
          <MetricCell label="비용" value={`₩${krwCompact(spend)}`} />
          <MetricCell label="노출" value={impressions ? impressions.toLocaleString('ko-KR') : '-'} />
          <MetricCell label="CTR" value={`${ctr.toFixed(1)}%`} />
          <MetricCell label={completionRate !== undefined ? '완료율' : 'ROAS'} value={completionRate !== undefined ? `${completionRate.toFixed(0)}%` : `${(roas * 100).toFixed(0)}`} />
        </Box>
      </Box>
    </Card>
  )
}

function MetricCell({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography sx={{ fontSize: '0.5625rem', color: 'text.secondary', lineHeight: 1.2 }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}>
        {value}
      </Typography>
    </Box>
  )
}
