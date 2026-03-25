import { Box, Typography } from '@mui/material'

type CampaignStatus = 'ACTIVE' | 'PAUSED' | 'DELETED'

interface StatusChipProps {
  status: CampaignStatus
  /** Show label text next to dot. Default false for table use. */
  showLabel?: boolean
}

const STATUS_CONFIG: Record<CampaignStatus, { label: string; color: string }> = {
  ACTIVE: { label: '활성', color: '#22C55E' },
  PAUSED: { label: '일시중지', color: '#F59E0B' },
  DELETED: { label: '삭제됨', color: '#EF4444' },
}

/**
 * Compact campaign status indicator.
 * Renders as a small coloured dot, optionally with label text.
 * Adriel-style: minimal footprint for dense table rows.
 */
export function StatusChip({ status, showLabel = false }: StatusChipProps) {
  const config = STATUS_CONFIG[status]

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      <Box
        sx={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          bgcolor: config.color,
          flexShrink: 0,
        }}
      />
      {showLabel && (
        <Typography
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 500,
            color: config.color,
            lineHeight: 1,
          }}
        >
          {config.label}
        </Typography>
      )}
    </Box>
  )
}
