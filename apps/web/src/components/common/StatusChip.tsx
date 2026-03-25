import { Chip, type ChipProps } from '@mui/material'

type CampaignStatus = 'ACTIVE' | 'PAUSED' | 'DELETED'

interface StatusChipProps {
  status: CampaignStatus
  size?: ChipProps['size']
}

const STATUS_CONFIG: Record<
  CampaignStatus,
  { label: string; color: ChipProps['color'] }
> = {
  ACTIVE: { label: '활성', color: 'success' },
  PAUSED: { label: '일시중지', color: 'warning' },
  DELETED: { label: '삭제됨', color: 'error' },
}

/**
 * Campaign/ad-set status badge.
 * Color-coded Chip for ACTIVE / PAUSED / DELETED states.
 */
export function StatusChip({ status, size = 'small' }: StatusChipProps) {
  const config = STATUS_CONFIG[status]

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      variant="outlined"
      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
    />
  )
}
