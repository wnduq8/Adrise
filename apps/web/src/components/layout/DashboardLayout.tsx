import { useState, type ReactNode } from 'react'
import {
  AppBar,
  Avatar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
  type SelectChangeEvent,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import DashboardIcon from '@mui/icons-material/Dashboard'
import CampaignIcon from '@mui/icons-material/Campaign'
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary'
import PaletteIcon from '@mui/icons-material/Palette'
import BarChartIcon from '@mui/icons-material/BarChart'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import AssessmentIcon from '@mui/icons-material/Assessment'
import SettingsIcon from '@mui/icons-material/Settings'
import { Link, useRouterState } from '@tanstack/react-router'

const DRAWER_WIDTH = 240

interface NavItem {
  label: string
  path: string
  icon: ReactNode
}

const NAV_ITEMS: NavItem[] = [
  { label: '대시보드', path: '/', icon: <DashboardIcon /> },
  { label: '캠페인', path: '/campaigns', icon: <CampaignIcon /> },
  { label: '영상', path: '/videos', icon: <VideoLibraryIcon /> },
  { label: '소재', path: '/creatives', icon: <PaletteIcon /> },
  { label: '타겟분석', path: '/breakdowns', icon: <BarChartIcon /> },
  { label: '예산', path: '/budget', icon: <AccountBalanceIcon /> },
  { label: '리포트', path: '/reports', icon: <AssessmentIcon /> },
  { label: '설정', path: '/settings', icon: <SettingsIcon /> },
]

interface DashboardLayoutProps {
  children: ReactNode
}

/**
 * Top-level dashboard shell.
 * AppBar (top) + persistent Drawer (left, 240 px on desktop, temporary on mobile).
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [adAccount, setAdAccount] = useState('act_1')

  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  function handleDrawerToggle() {
    setMobileOpen((prev) => !prev)
  }

  function handleAccountChange(e: SelectChangeEvent) {
    setAdAccount(e.target.value)
  }

  function isActive(path: string) {
    if (path === '/') return currentPath === '/'
    return currentPath.startsWith(path)
  }

  const drawerContent = (
    <Box sx={{ pt: 2 }}>
      <Box sx={{ px: 3, mb: 3 }}>
        <Typography
          variant="h6"
          sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: -0.5 }}
        >
          Egnis
        </Typography>
      </Box>

      <List component="nav" sx={{ px: 1 }}>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            style={{ textDecoration: 'none', color: 'inherit' }}
            onClick={() => !isDesktop && setMobileOpen(false)}
          >
            <ListItemButton selected={isActive(item.path)} sx={{ mb: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: 500 }}
              />
            </ListItemButton>
          </Link>
        ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          {!isDesktop && (
            <IconButton edge="start" onClick={handleDrawerToggle}>
              <MenuIcon />
            </IconButton>
          )}

          {/* Ad account switcher */}
          <Select
            value={adAccount}
            onChange={handleAccountChange}
            size="small"
            sx={{ minWidth: 180, '& .MuiSelect-select': { py: 0.75 } }}
          >
            <MenuItem value="act_1">Egnis 광고계정</MenuItem>
            <MenuItem value="act_2">테스트 계정</MenuItem>
          </Select>

          <Box sx={{ flexGrow: 1 }} />

          <IconButton>
            <NotificationsNoneIcon />
          </IconButton>

          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'primary.main',
              fontSize: '0.875rem',
              fontWeight: 600,
            }}
          >
            E
          </Avatar>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Box
        component="nav"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      >
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
            },
          }}
        >
          {drawerContent}
        </Drawer>

        {/* Desktop drawer */}
        <Drawer
          variant="persistent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: '64px',
          p: { xs: 2, sm: 3 },
          bgcolor: 'background.default',
          minHeight: 'calc(100vh - 64px)',
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
