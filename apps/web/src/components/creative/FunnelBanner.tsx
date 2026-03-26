import { Box, Typography, useTheme } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'

interface FunnelStage {
  /** Stage label (e.g. 노출, 링크 클릭, 구매) */
  label: string
  /** Absolute value for this stage */
  value: number
}

interface FunnelBannerProps {
  /** Ordered funnel stages from widest to narrowest */
  stages: FunnelStage[]
}

/** Format large numbers with 만/억 suffixes for compact KRW-style display */
function formatCompact(v: number): string {
  if (v >= 100_000_000) return `${(v / 100_000_000).toFixed(1)}억`
  if (v >= 10_000) return `${(v / 10_000).toFixed(1)}만`
  return v.toLocaleString('ko-KR')
}

/**
 * Horizontal conversion funnel banner.
 * Renders stages left-to-right with arrows and conversion rates between them.
 * Compact height (~60px), full width. Theme-aware.
 *
 * @see docs/constraints.md for design-token decisions.
 */
export function FunnelBanner({ stages }: FunnelBannerProps) {
  const theme = useTheme()

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: { xs: 1, sm: 2, md: 3 },
        px: 2,
        py: 1,
        minHeight: 60,
        bgcolor: 'background.paper',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 1,
        width: '100%',
        flexWrap: 'nowrap',
        overflow: 'auto',
      }}
    >
      {stages.map((stage, idx) => {
        const prev = idx > 0 ? stages[idx - 1] : null
        const convRate =
          prev && prev.value > 0
            ? ((stage.value / prev.value) * 100).toFixed(2)
            : null

        return (
          <Box
            key={stage.label}
            sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2, md: 3 } }}
          >
            {/* Arrow + conversion rate from previous stage */}
            {idx > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 0,
                  flexShrink: 0,
                }}
              >
                <ArrowForwardIcon
                  sx={{ fontSize: 18, color: 'text.secondary' }}
                />
                {convRate && (
                  <Typography
                    sx={{
                      fontSize: '0.625rem',
                      color: 'text.secondary',
                      fontWeight: 500,
                      lineHeight: 1,
                      mt: -0.25,
                    }}
                  >
                    {convRate}%
                  </Typography>
                )}
              </Box>
            )}

            {/* Stage block: value + label */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flexShrink: 0,
              }}
            >
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '1rem', sm: '1.125rem' },
                  lineHeight: 1.2,
                  color: 'text.primary',
                }}
              >
                {formatCompact(stage.value)}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  color: 'text.secondary',
                  fontWeight: 500,
                  lineHeight: 1.2,
                }}
              >
                {stage.label}
              </Typography>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}
