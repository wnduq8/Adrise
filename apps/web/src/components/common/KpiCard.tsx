import { Card, CardContent, Typography, Box } from '@mui/material'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'

interface KpiCardProps {
  /** Display label for the metric */
  label: string
  /** Formatted value string */
  value: string
  /** Percentage change from prior period. Positive = improvement. */
  change?: number
  /** Override whether up is good (default true). Set false for cost metrics. */
  positiveIsGood?: boolean
}

/**
 * KPI summary card for dashboard top-row metrics.
 * Shows label, large value, and optional period-over-period change.
 */
export function KpiCard({
  label,
  value,
  change,
  positiveIsGood = true,
}: KpiCardProps) {
  const isPositive = change !== undefined && change >= 0
  const isGood = positiveIsGood ? isPositive : !isPositive

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Typography
          variant="body2"
          sx={{ color: 'text.secondary', mb: 1, fontSize: '0.8125rem' }}
        >
          {label}
        </Typography>

        <Typography
          variant="h5"
          sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}
        >
          {value}
        </Typography>

        {change !== undefined && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {isPositive ? (
              <ArrowUpwardIcon
                sx={{
                  fontSize: 16,
                  color: isGood ? 'success.main' : 'error.main',
                }}
              />
            ) : (
              <ArrowDownwardIcon
                sx={{
                  fontSize: 16,
                  color: isGood ? 'success.main' : 'error.main',
                }}
              />
            )}
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                fontSize: '0.8125rem',
                color: isGood ? 'success.main' : 'error.main',
              }}
            >
              {Math.abs(change).toFixed(1)}%
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', fontSize: '0.75rem', ml: 0.5 }}
            >
              전일 대비
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
