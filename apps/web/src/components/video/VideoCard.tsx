import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Stack,
} from '@mui/material'
import { Link } from '@tanstack/react-router'

interface VideoCardProps {
  id: string
  title: string
  thumbnailUrl: string
  duration: string
  spend: number
  ctr: number
  roas: number
}

const krwFormat = new Intl.NumberFormat('ko-KR', {
  style: 'currency',
  currency: 'KRW',
})

/**
 * Video thumbnail card for the 4-grid layout.
 * 16:9 aspect ratio thumbnail with title, duration, and key metrics.
 */
export function VideoCard({
  id,
  title,
  thumbnailUrl,
  duration,
  spend,
  ctr,
  roas,
}: VideoCardProps) {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'box-shadow 0.2s',
        '&:hover': {
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        },
      }}
    >
      <Link to="/videos/$id" params={{ id }} style={{ textDecoration: 'none' }}>
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            image={thumbnailUrl}
            alt={title}
            sx={{ aspectRatio: '16/9', objectFit: 'cover' }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              bgcolor: 'rgba(0,0,0,0.7)',
              color: '#fff',
              px: 1,
              py: 0.25,
              borderRadius: 1,
              fontSize: '0.75rem',
              fontWeight: 500,
            }}
          >
            {duration}
          </Box>
        </Box>
      </Link>

      <CardContent sx={{ flexGrow: 1, p: 2, '&:last-child': { pb: 2 } }}>
        <Typography
          variant="body1"
          sx={{
            fontWeight: 600,
            mb: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: 'text.primary',
          }}
        >
          {title}
        </Typography>

        <Stack direction="row" spacing={2}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              지출
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {krwFormat.format(spend)}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              CTR
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {ctr.toFixed(2)}%
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              ROAS
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {roas.toFixed(1)}x
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}
