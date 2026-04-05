import { createTheme, type PaletteMode } from '@mui/material/styles'

/**
 * Premium SaaS dashboard theme — cyan accent, deep navy dark mode.
 * @see docs/superpowers/specs/2026-04-05-phase3a-theme-layout-design.md
 */
export function buildTheme(mode: PaletteMode) {
  const isLight = mode === 'light'

  // Palette tokens
  const primary = isLight ? '#0891B2' : '#22D3EE'
  const primaryLight = isLight ? '#22D3EE' : '#67E8F9'
  const primaryDark = isLight ? '#0E7490' : '#0891B2'
  const bgDefault = isLight ? '#F5F7FA' : '#0B0F19'
  const bgPaper = isLight ? '#FFFFFF' : '#111827'
  const textPrimary = isLight ? '#0F172A' : '#F1F5F9'
  const textSecondary = isLight ? '#64748B' : '#94A3B8'
  const divider = isLight ? '#E2E8F0' : 'rgba(255,255,255,0.08)'
  const cardBorder = divider
  const tableHeadBg = isLight ? '#F8FAFC' : '#0D1321'
  const selectedBg = isLight ? 'rgba(8,145,178,0.08)' : 'rgba(34,211,238,0.12)'
  const selectedHoverBg = isLight ? 'rgba(8,145,178,0.12)' : 'rgba(34,211,238,0.18)'

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primary,
        light: primaryLight,
        dark: primaryDark,
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: isLight ? '#7C3AED' : '#A78BFA',
        light: '#C4B5FD',
        dark: '#6D28D9',
        contrastText: '#FFFFFF',
      },
      background: {
        default: bgDefault,
        paper: bgPaper,
      },
      success: {
        main: isLight ? '#16A34A' : '#10B981',
        light: '#4ADE80',
        dark: '#15803D',
      },
      warning: {
        main: isLight ? '#D97706' : '#F59E0B',
        light: '#FDE047',
        dark: '#B45309',
      },
      error: {
        main: isLight ? '#DC2626' : '#EF4444',
        light: '#F87171',
        dark: '#B91C1C',
      },
      text: {
        primary: textPrimary,
        secondary: textSecondary,
      },
      divider,
    },
    typography: {
      fontFamily: [
        'Inter',
        'Pretendard',
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'sans-serif',
      ].join(','),
      h4: { fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.3 },
      h5: { fontWeight: 700, fontSize: '1rem', lineHeight: 1.3 },
      h6: { fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.4 },
      subtitle1: { fontWeight: 500, fontSize: '0.8125rem', color: textSecondary },
      subtitle2: { fontWeight: 500, fontSize: '0.75rem', color: textSecondary },
      body1: { fontSize: '0.8125rem', lineHeight: 1.5 },
      body2: { fontSize: '0.75rem', lineHeight: 1.5, color: textSecondary },
      caption: { fontSize: '0.6875rem', lineHeight: 1.4, color: textSecondary },
      button: { fontSize: '0.8125rem', fontWeight: 600, textTransform: 'none' as const },
    },
    shape: { borderRadius: 8 },
    spacing: 8,
    shadows: (() => {
      const s = isLight ? '0 1px 2px rgba(0,0,0,0.04)' : '0 1px 2px rgba(0,0,0,0.3)'
      return [
        'none' as const,
        isLight ? '0 1px 2px rgba(0,0,0,0.04)' : '0 1px 2px rgba(0,0,0,0.3)',
        isLight ? '0 1px 3px rgba(0,0,0,0.06)' : '0 1px 3px rgba(0,0,0,0.4)',
        isLight ? '0 2px 4px rgba(0,0,0,0.06)' : '0 2px 4px rgba(0,0,0,0.4)',
        isLight ? '0 4px 8px rgba(0,0,0,0.06)' : '0 4px 8px rgba(0,0,0,0.4)',
        isLight ? '0 6px 12px rgba(0,0,0,0.06)' : '0 6px 12px rgba(0,0,0,0.4)',
        s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s, s,
      ] as [
        'none', string, string, string, string, string,
        string, string, string, string, string, string,
        string, string, string, string, string, string,
        string, string, string, string, string, string, string,
      ]
    })(),
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin' as const,
            '&::-webkit-scrollbar': { width: 6, height: 6 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 3,
              backgroundColor: isLight ? '#CBD5E1' : '#475569',
            },
          },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: `1px solid ${cardBorder}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: { padding: 12, '&:last-child': { paddingBottom: 12 } },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            textTransform: 'none' as const,
            fontWeight: 600,
            borderRadius: 8,
            fontSize: '0.8125rem',
          },
          sizeSmall: { padding: '4px 10px', fontSize: '0.75rem' },
          containedPrimary: {
            background: `linear-gradient(135deg, ${primary} 0%, ${primaryDark} 100%)`,
            '&:hover': {
              background: `linear-gradient(135deg, ${primaryLight} 0%, ${primary} 100%)`,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 500, fontSize: '0.6875rem', height: 22 },
          sizeSmall: { height: 20, fontSize: '0.625rem' },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: `1px solid ${divider}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundColor: bgPaper,
            color: textPrimary,
            borderBottom: `1px solid ${divider}`,
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            margin: '1px 6px',
            paddingTop: 6,
            paddingBottom: 6,
            '&.Mui-selected': {
              backgroundColor: selectedBg,
              color: primary,
              '& .MuiListItemIcon-root': { color: primary },
              '&:hover': { backgroundColor: selectedHoverBg },
            },
          },
        },
      },
      MuiListItemIcon: {
        styleOverrides: { root: { minWidth: 36 } },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            fontSize: '0.75rem',
            padding: '6px 12px',
            borderColor: divider,
          },
          head: {
            fontWeight: 600,
            fontSize: '0.6875rem',
            color: textSecondary,
            backgroundColor: tableHeadBg,
            textTransform: 'uppercase' as const,
            letterSpacing: '0.02em',
            padding: '8px 12px',
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            '&:last-child td': { borderBottom: 0 },
            '&:hover': {
              backgroundColor: isLight ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)',
            },
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            textTransform: 'none' as const,
            fontSize: '0.75rem',
            fontWeight: 500,
            padding: '4px 12px',
            borderColor: divider,
            '&.Mui-selected': {
              backgroundColor: primary,
              color: '#FFFFFF',
              '&:hover': { backgroundColor: primaryDark },
            },
          },
          sizeSmall: { padding: '3px 10px', fontSize: '0.6875rem' },
        },
      },
      MuiSelect: {
        styleOverrides: { select: { fontSize: '0.8125rem' } },
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: {
            '& .MuiInputBase-input': { fontSize: '0.8125rem' },
            '& .MuiInputLabel-root': { fontSize: '0.8125rem' },
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: 4, height: 6 } },
      },
      MuiTooltip: {
        styleOverrides: { tooltip: { fontSize: '0.6875rem' } },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none' as const,
            fontWeight: 500,
            fontSize: '0.8125rem',
            minHeight: 36,
            padding: '6px 14px',
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: { minHeight: 36 },
          indicator: { height: 2 },
        },
      },
    },
  })
}
