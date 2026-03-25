import { createTheme } from '@mui/material/styles'

/**
 * Egnis MUI theme.
 * @see docs/constraints.md for design-token decisions.
 */
export const theme = createTheme({
  palette: {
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
      default: '#F8FAFC',
      paper: '#FFFFFF',
    },
    success: {
      main: '#16A34A',
      light: '#4ADE80',
      dark: '#15803D',
    },
    warning: {
      main: '#EAB308',
      light: '#FDE047',
      dark: '#CA8A04',
    },
    error: {
      main: '#DC2626',
      light: '#F87171',
      dark: '#B91C1C',
    },
    text: {
      primary: '#0F172A',
      secondary: '#64748B',
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: [
      'Inter',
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
      fontSize: '1.75rem',
    },
    h5: {
      fontWeight: 700,
      fontSize: '1.25rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.125rem',
    },
    subtitle1: {
      fontWeight: 500,
      color: '#64748B',
    },
    body2: {
      color: '#64748B',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 3px 0 rgba(0,0,0,0.08)',
    '0 2px 4px -1px rgba(0,0,0,0.06)',
    '0 4px 6px -1px rgba(0,0,0,0.07)',
    '0 6px 10px -2px rgba(0,0,0,0.08)',
    '0 8px 16px -4px rgba(0,0,0,0.08)',
    '0 12px 24px -6px rgba(0,0,0,0.1)',
    '0 16px 32px -8px rgba(0,0,0,0.1)',
    '0 20px 40px -10px rgba(0,0,0,0.12)',
    '0 24px 48px -12px rgba(0,0,0,0.14)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
    '0 1px 2px 0 rgba(0,0,0,0.05)',
  ],
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 1px 3px 0 rgba(0,0,0,0.08)',
          border: '1px solid #E2E8F0',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: '1px solid #E2E8F0',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          color: '#0F172A',
          boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 8px',
          '&.Mui-selected': {
            backgroundColor: 'rgba(37, 99, 235, 0.08)',
            color: '#2563EB',
            '& .MuiListItemIcon-root': {
              color: '#2563EB',
            },
            '&:hover': {
              backgroundColor: 'rgba(37, 99, 235, 0.12)',
            },
          },
        },
      },
    },
  },
})
