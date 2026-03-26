import { createTheme, type PaletteMode } from '@mui/material/styles'

/**
 * Adriel BI-inspired Egnis Ads theme factory.
 * Produces dense, high-information-density layouts optimised for ad dashboards.
 * @see docs/constraints.md for design-token decisions.
 */
export function buildTheme(mode: PaletteMode) {
  const isLight = mode === 'light'

  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#2563EB',
        light: '#60A5FA',
        dark: '#1D4ED8',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#7C3AED',
        light: '#A78BFA',
        dark: '#6D28D9',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isLight ? '#F5F7FA' : '#0F1117',
        paper: isLight ? '#FFFFFF' : '#1A1D27',
      },
      success: {
        main: '#22C55E',
        light: '#4ADE80',
        dark: '#16A34A',
      },
      warning: {
        main: '#F59E0B',
        light: '#FDE047',
        dark: '#D97706',
      },
      error: {
        main: '#EF4444',
        light: '#F87171',
        dark: '#DC2626',
      },
      text: {
        primary: isLight ? '#0F172A' : '#E8ECF1',
        secondary: isLight ? '#64748B' : '#94A3B8',
      },
      divider: isLight ? '#E8ECF1' : '#2A2D3A',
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
      h4: {
        fontWeight: 700,
        fontSize: '1.25rem',
        lineHeight: 1.3,
      },
      h5: {
        fontWeight: 700,
        fontSize: '1rem',
        lineHeight: 1.3,
      },
      h6: {
        fontWeight: 600,
        fontSize: '0.875rem',
        lineHeight: 1.4,
      },
      subtitle1: {
        fontWeight: 500,
        fontSize: '0.8125rem',
        color: isLight ? '#64748B' : '#94A3B8',
      },
      subtitle2: {
        fontWeight: 500,
        fontSize: '0.75rem',
        color: isLight ? '#64748B' : '#94A3B8',
      },
      body1: {
        fontSize: '0.8125rem',
        lineHeight: 1.5,
      },
      body2: {
        fontSize: '0.75rem',
        lineHeight: 1.5,
        color: isLight ? '#64748B' : '#94A3B8',
      },
      caption: {
        fontSize: '0.6875rem',
        lineHeight: 1.4,
        color: isLight ? '#94A3B8' : '#64748B',
      },
      button: {
        fontSize: '0.8125rem',
        fontWeight: 600,
        textTransform: 'none' as const,
      },
    },
    shape: {
      borderRadius: 8,
    },
    spacing: 8,
    shadows: (() => {
      const s = isLight ? '0 1px 2px rgba(0,0,0,0.04)' : '0 1px 2px rgba(0,0,0,0.2)'
      return [
        'none' as const,
        isLight ? '0 1px 2px rgba(0,0,0,0.04)' : '0 1px 2px rgba(0,0,0,0.2)',
        isLight ? '0 1px 3px rgba(0,0,0,0.06)' : '0 1px 3px rgba(0,0,0,0.3)',
        isLight ? '0 2px 4px rgba(0,0,0,0.06)' : '0 2px 4px rgba(0,0,0,0.3)',
        isLight ? '0 4px 8px rgba(0,0,0,0.06)' : '0 4px 8px rgba(0,0,0,0.3)',
        isLight ? '0 6px 12px rgba(0,0,0,0.06)' : '0 6px 12px rgba(0,0,0,0.3)',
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
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            border: `1px solid ${isLight ? '#E8ECF1' : '#2A2D3A'}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            padding: 12,
            '&:last-child': { paddingBottom: 12 },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            textTransform: 'none' as const,
            fontWeight: 600,
            borderRadius: 6,
            fontSize: '0.8125rem',
          },
          sizeSmall: {
            padding: '4px 10px',
            fontSize: '0.75rem',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 500,
            fontSize: '0.6875rem',
            height: 22,
          },
          sizeSmall: {
            height: 20,
            fontSize: '0.625rem',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: `1px solid ${isLight ? '#E8ECF1' : '#2A2D3A'}`,
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundColor: isLight ? '#FFFFFF' : '#1A1D27',
            color: isLight ? '#0F172A' : '#E8ECF1',
            borderBottom: `1px solid ${isLight ? '#E8ECF1' : '#2A2D3A'}`,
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
              backgroundColor: isLight ? 'rgba(37, 99, 235, 0.08)' : 'rgba(37, 99, 235, 0.15)',
              color: '#2563EB',
              '& .MuiListItemIcon-root': {
                color: '#2563EB',
              },
              '&:hover': {
                backgroundColor: isLight ? 'rgba(37, 99, 235, 0.12)' : 'rgba(37, 99, 235, 0.2)',
              },
            },
          },
        },
      },
      MuiListItemIcon: {
        styleOverrides: {
          root: {
            minWidth: 36,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            fontSize: '0.75rem',
            padding: '6px 12px',
            borderColor: isLight ? '#E8ECF1' : '#2A2D3A',
          },
          head: {
            fontWeight: 600,
            fontSize: '0.6875rem',
            color: isLight ? '#64748B' : '#94A3B8',
            backgroundColor: isLight ? '#F8FAFC' : '#151722',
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
            borderColor: isLight ? '#E8ECF1' : '#2A2D3A',
            '&.Mui-selected': {
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              '&:hover': {
                backgroundColor: '#1D4ED8',
              },
            },
          },
          sizeSmall: {
            padding: '3px 10px',
            fontSize: '0.6875rem',
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          select: {
            fontSize: '0.8125rem',
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: 'small',
        },
        styleOverrides: {
          root: {
            '& .MuiInputBase-input': {
              fontSize: '0.8125rem',
            },
            '& .MuiInputLabel-root': {
              fontSize: '0.8125rem',
            },
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            height: 6,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            fontSize: '0.6875rem',
          },
        },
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
          root: {
            minHeight: 36,
          },
          indicator: {
            height: 2,
          },
        },
      },
    },
  })
}
