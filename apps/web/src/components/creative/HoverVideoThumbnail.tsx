import { useState, useRef, useCallback, useEffect } from 'react'
import { Box, Dialog, IconButton, Typography } from '@mui/material'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import FullscreenIcon from '@mui/icons-material/Fullscreen'
import CloseIcon from '@mui/icons-material/Close'

interface HoverVideoThumbnailProps {
  thumbnailUrl: string
  videoSourceUrl?: string
  type: 'video' | 'image'
  id: string
  alt?: string
  /** 고정 높이 (px) — 카드 정렬 깨짐 방지 */
  height?: number
  /** 전체화면 모달 열림/닫힘 콜백 — 부모가 클릭 이벤트 무시하는 데 사용 */
  onFullscreenChange?: (open: boolean) => void
}

/**
 * 썸네일 이미지 — 영상인 경우 호버 시 자동 재생.
 * 전체화면 버튼 클릭 시 모달로 영상 전체 재생.
 * 고정 높이로 카드 정렬 유지.
 */
export function HoverVideoThumbnail({
  thumbnailUrl,
  videoSourceUrl,
  type,
  id,
  alt,
  height = 220,
  onFullscreenChange,
}: HoverVideoThumbnailProps) {
  const [hovered, setHovered] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPrefersReducedMotion(mediaQuery.matches)
    update()
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [])

  const handleMouseEnter = useCallback(() => {
    setHovered(true)
    if (prefersReducedMotion) return
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
    }
  }, [prefersReducedMotion])

  const handleMouseLeave = useCallback(() => {
    setHovered(false)
    if (videoRef.current) {
      videoRef.current.pause()
    }
  }, [])

  const openFullscreen = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setFullscreen(true)
    onFullscreenChange?.(true)
  }, [onFullscreenChange])

  const closeFullscreen = useCallback(() => {
    setFullscreen(false)
    onFullscreenChange?.(false)
  }, [onFullscreenChange])

  const isVideo = type === 'video' && videoSourceUrl

  return (
    <>
      <Box
        sx={{ position: 'relative', width: '100%', height, overflow: 'hidden', bgcolor: '#000' }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* 썸네일 이미지 (항상 표시, 영상 로딩 전 배경) */}
        {thumbnailUrl ? (
          <Box
            component="img"
            src={thumbnailUrl}
            alt={alt ?? ''}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              opacity: hovered && isVideo ? 0 : 1,
              transition: 'opacity 0.3s',
            }}
          />
        ) : (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              bgcolor: type === 'video' ? '#2563EB' : '#7C3AED',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '1.5rem' }}>
              {type === 'video' ? 'V' : 'I'}{id}
            </Typography>
          </Box>
        )}

        {/* 영상 재생 (호버 시 자동 재생) */}
        {isVideo && (
          <Box
            component="video"
            ref={videoRef}
            src={videoSourceUrl}
            muted
            loop
            playsInline
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: hovered ? 1 : 0,
              transition: 'opacity 0.3s',
            }}
          />
        )}

        {/* 재생 아이콘 (호버 전, 영상일 때만) */}
        {isVideo && !hovered && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 36,
              height: 36,
              borderRadius: '50%',
              bgcolor: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PlayArrowIcon sx={{ color: '#fff', fontSize: 20 }} />
          </Box>
        )}

        {/* 전체화면 버튼 */}
        {isVideo && (
          <IconButton
            onClick={openFullscreen}
            size="small"
            aria-label="영상 전체 보기"
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              bgcolor: 'rgba(0,0,0,0.6)',
              color: '#fff',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
              zIndex: 2,
              width: 32,
              height: 32,
              opacity: hovered ? 1 : 0.88,
            }}
          >
            <FullscreenIcon sx={{ fontSize: 18 }} />
          </IconButton>
        )}
      </Box>

      {/* 전체화면 영상 재생 모달 */}
      {isVideo && (
        <Dialog
          open={fullscreen}
          onClose={closeFullscreen}
          maxWidth={false}
          PaperProps={{
            sx: {
              bgcolor: '#000',
              m: 0,
              maxWidth: '90vw',
              maxHeight: '90vh',
              borderRadius: 2,
              overflow: 'hidden',
              position: 'relative',
            },
          }}
          slotProps={{
            backdrop: { sx: { bgcolor: 'rgba(0,0,0,0.85)' } },
          }}
        >
          <IconButton
            onClick={closeFullscreen}
            aria-label="전체 화면 닫기"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              zIndex: 3,
              bgcolor: 'rgba(0,0,0,0.6)',
              color: '#fff',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
            }}
          >
            <CloseIcon />
          </IconButton>
          {fullscreen && (
            <video
              src={videoSourceUrl}
              controls
              autoPlay
              playsInline
              style={{
                display: 'block',
                maxWidth: '90vw',
                maxHeight: '90vh',
                objectFit: 'contain',
              }}
            />
          )}
        </Dialog>
      )}
    </>
  )
}
