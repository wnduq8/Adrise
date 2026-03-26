/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  useRouterState,
  useNavigate,
} from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { Box, CircularProgress, Typography } from '@mui/material'
import { useEffect } from 'react'
import { getQueryClient } from '../trpc/client'
import { buildTheme } from '../theme'
import { ThemeModeProvider, useThemeMode } from '../theme/ThemeContext'
import { AuthProvider, useAuth } from '../auth/AuthContext'
import { useActiveAccount } from '../hooks/useActiveAccount'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import '../index.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Egnis Ads' },
    ],
    links: [
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
      },
    ],
  }),
  component: RootComponent,
})

/** Paths that render without authentication */
const PUBLIC_PATHS = ['/login', '/no-permission']

function RootComponent() {
  return (
    <ThemeModeProvider>
      <ThemedApp />
    </ThemeModeProvider>
  )
}

function ThemedApp() {
  const { resolvedMode } = useThemeMode()
  const theme = buildTheme(resolvedMode)
  const queryClient = getQueryClient()

  return (
    <RootDocument theme={theme} queryClient={queryClient}>
      <AuthProvider>
        <LayoutSwitch />
      </AuthProvider>
    </RootDocument>
  )
}

/**
 * Route guard + layout switch.
 * - /login, /no-permission: no layout, no auth required
 * - Other routes: require auth + DashboardLayout
 */
function LayoutSwitch() {
  const routerState = useRouterState()
  const pathname = routerState.location.pathname
  const { user, isLoading: authLoading, isAuthenticated } = useAuth()
  const { accounts, isLoading: accountsLoading } = useActiveAccount()
  const navigate = useNavigate()

  const isPublic = PUBLIC_PATHS.includes(pathname) || pathname.startsWith('/share/')
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    if (authLoading) return

    // Not logged in → /login
    if (!isAuthenticated && !isPublic) {
      navigate({ to: '/login' })
      return
    }

    // Logged in but no accounts assigned (non-admin) → /no-permission
    if (isAuthenticated && !accountsLoading && accounts.length === 0 && !isAdmin && !isPublic) {
      navigate({ to: '/no-permission' })
    }
  }, [authLoading, accountsLoading, isAuthenticated, accounts, isAdmin, isPublic, navigate])

  // Public pages — render without layout
  if (isPublic) {
    return <Outlet />
  }

  // Loading
  if (authLoading || (isAuthenticated && accountsLoading)) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={32} sx={{ mb: 2 }} />
          <Typography variant="body2" color="text.secondary">로딩 중...</Typography>
        </Box>
      </Box>
    )
  }

  // Not authenticated — will redirect via useEffect
  if (!isAuthenticated) {
    return null
  }

  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  )
}

function RootDocument({
  children,
  theme,
  queryClient,
}: Readonly<{
  children: ReactNode
  theme: ReturnType<typeof buildTheme>
  queryClient: ReturnType<typeof getQueryClient>
}>) {
  return (
    <html lang="ko">
      <head>
        <HeadContent />
      </head>
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
