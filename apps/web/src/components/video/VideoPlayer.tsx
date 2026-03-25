import { useRef } from 'react'
import { Box } from '@mui/material'

interface VideoPlayerProps {
  /** Video source URL */
  src: string
  /** Optional poster/thumbnail image */
  poster?: string
}

/**
 * Large HTML5 video player.
 * Maintains 16:9 aspect ratio with native browser controls.
 * Compact border-radius to match Adriel card style.
 */
export function VideoPlayer({ src, poster }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        aspectRatio: '16/9',
        bgcolor: '#000',
        borderRadius: 1,
        overflow: 'hidden',
      }}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        controls
        playsInline
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
      />
    </Box>
  )
}
