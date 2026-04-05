// apps/web/src/components/common/KpiSummaryBar.tsx
import { Box, Card, Divider, Typography } from '@mui/material'

interface KpiSummaryItem {
  label: string
  value: string
  change?: number
  positiveIsGood?: boolean
}

interface KpiSummaryBarProps {
  items: KpiSummaryItem[]
}

/**
 * Horizontal KPI summary bar — 핵심 지표 4개를 1줄에 표시.
 * 반응형: md+ 수평 1줄, xs/sm 2x2 그리드.
 */
export function KpiSummaryBar({ items }: KpiSummaryBarProps) {
  return (
    <Card sx={{ px: 2, py: 1.5 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${items.length}, 1fr)` },
          gap: { xs: 1.5, md: 0 },
        }}
      >
        {items.map((item, idx) => {
          const isPositive = item.change !== undefined && item.change >= 0
          const isGood = (item.positiveIsGood ?? true) ? isPositive : !isPositive
          const changeColor = item.change !== undefined ? (isGood ? '#10B981' : '#EF4444') : undefined

          return (
            <Box
              key={item.label}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 0, md: 2 },
              }}
            >
              {/* Divider between items (desktop only, not before first) */}
              {idx > 0 && (
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{ display: { xs: 'none', md: 'block' }, mr: 2 }}
                />
              )}

              <Box sx={{ flex: 1 }}>
                <Typography
                  sx={{
                    fontSize: '0.6875rem',
                    color: 'text.secondary',
                    fontWeight: 500,
                    lineHeight: 1.2,
                    mb: 0.25,
                  }}
                >
                  {item.label}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: '1.25rem',
                      lineHeight: 1.2,
                      color: 'text.primary',
                    }}
                  >
                    {item.value}
                  </Typography>

                  {item.change !== undefined && (
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.6875rem',
                        color: changeColor,
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isPositive ? '▲' : '▼'} {Math.abs(item.change).toFixed(1)}%
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )
        })}
      </Box>
    </Card>
  )
}
