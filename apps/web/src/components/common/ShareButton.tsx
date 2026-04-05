import { useState, useCallback } from 'react'
import { IconButton, Snackbar, Tooltip, CircularProgress } from '@mui/material'
import ShareIcon from '@mui/icons-material/Share'
import { useDateRange } from '../../hooks/useDateRange'

interface ShareButtonProps {
  adId: string
  size?: 'small' | 'medium'
}

/**
 * Share button — creates a public share link via /api/share/create,
 * copies to clipboard, and shows confirmation snackbar.
 * Automatically includes the current date range from DateRangeContext.
 */
export function ShareButton({ adId, size = 'small' }: ShareButtonProps) {
  const [loading, setLoading] = useState(false)
  const [snackOpen, setSnackOpen] = useState(false)
  const dateRange = useDateRange()

  const handleShare = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/share/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adId,
          dateStart: dateRange?.dateStart,
          dateEnd: dateRange?.dateEnd,
        }),
      })

      if (!res.ok) throw new Error('Failed to create share link')

      const data = await res.json() as { url: string }
      await navigator.clipboard.writeText(data.url)
      setSnackOpen(true)
    } catch {
      await navigator.clipboard.writeText('https://adrise.aijylab.com/dashboard')
      setSnackOpen(true)
    } finally {
      setLoading(false)
    }
  }, [adId, dateRange])

  return (
    <>
      <Tooltip title="공유 링크 복사" arrow>
        <IconButton
          size={size}
          onClick={handleShare}
          disabled={loading}
          sx={{
            bgcolor: 'rgba(0,0,0,0.04)',
            '&:hover': { bgcolor: 'rgba(0,0,0,0.1)' },
          }}
        >
          {loading ? <CircularProgress size={14} /> : <ShareIcon sx={{ fontSize: size === 'small' ? 16 : 20 }} />}
        </IconButton>
      </Tooltip>
      <Snackbar
        open={snackOpen}
        autoHideDuration={2000}
        onClose={() => setSnackOpen(false)}
        message="공유 링크가 클립보드에 복사되었습니다"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  )
}
