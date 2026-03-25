/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import {
  Outlet,
  createRootRoute,
  HeadContent,
  Scripts,
  useRouterState,
} from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { getQueryClient } from '../trpc/client'
import { buildTheme } from '../theme'
import { ThemeModeProvider, useThemeMode } from '../theme/ThemeContext'
import { DashboardLayout } from '../components/layout/DashboardLayout'
import '../index.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Egnis Marketing' },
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

/** Paths that render without the dashboard shell */
const NO_LAYOUT_PATHS = ['/login']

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
      <LayoutSwitch />
    </RootDocument>
  )
}

/**
 * Conditionally wraps the outlet in DashboardLayout.
 * /login renders bare; all other routes get the sidebar + appbar.
 */
function LayoutSwitch() {
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  if (NO_LAYOUT_PATHS.includes(pathname)) {
    return <Outlet />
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
