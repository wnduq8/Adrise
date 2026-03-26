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
  Menu,
  MenuItem,
  Select,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  type SelectChangeEvent,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import NotificationsIcon from '@mui/icons-material/Notifications'
import PeopleIcon from '@mui/icons-material/People'
import LogoutIcon from '@mui/icons-material/Logout'
import { Link, useRouterState } from '@tanstack/react-router'
import { ThemeToggle } from '../common/ThemeToggle'
import { useAuth } from '../../auth/AuthContext'
import { useActiveAccount } from '../../hooks/useActiveAccount'

const DRAWER_EXPANDED = 200
const DRAWER_COLLAPSED = 56
const APPBAR_HEIGHT = 48

interface NavItem {
  label: string
  path: string
  icon: ReactNode
}

const NAV_ITEMS: NavItem[] = [
  { label: '메타 광고', path: '/dashboard', icon: <VideoLibraryIcon sx={{ fontSize: 20 }} /> },
  { label: '예산', path: '/budget', icon: <AccountBalanceIcon sx={{ fontSize: 20 }} /> },
  // { label: '알림 설정', path: '/alerts', icon: <NotificationsIcon sx={{ fontSize: 20 }} /> },
]

interface DashboardLayoutProps {
  children: ReactNode
}

/**
 * Adriel BI-inspired dashboard shell.
 * Collapsible sidebar (expanded 200px / collapsed 56px icon-only).
 * Compact 48px AppBar with breadcrumb, period selector, theme toggle, and account switcher.
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(null)
  const { user, logout } = useAuth()
  const { accounts } = useActiveAccount()
  const [adAccount, setAdAccount] = useState('')

  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  const drawerWidth = collapsed ? DRAWER_COLLAPSED : DRAWER_EXPANDED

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

  function getPageTitle(): string {
    const match = NAV_ITEMS.find((item) => isActive(item.path))
    return match?.label ?? ''
  }

  const sidebarContent = (expanded: boolean) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: 'background.paper',
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          height: APPBAR_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          px: expanded ? 2 : 0,
          justifyContent: expanded ? 'flex-start' : 'center',
          borderBottom: '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            color: 'primary.main',
            letterSpacing: -0.5,
            fontSize: expanded ? '1rem' : '0.75rem',
          }}
        >
          {expanded ? 'Egnis Ads' : 'EA'}
        </Typography>
      </Box>

      {/* Nav items */}
      <List component="nav" sx={{ px: 0.5, pt: 1, flex: 1, overflow: 'auto' }}>
        {[...NAV_ITEMS.filter((item) => item.path !== '/alerts' || user?.role !== 'viewer'), ...(user?.role === 'admin' ? [{ label: '사용자 관리', path: '/admin', icon: <PeopleIcon sx={{ fontSize: 20 }} /> }] : [])].map((item) => (
          <Link
            key={item.path}
            to={item.path}
            style={{ textDecoration: 'none', color: 'inherit' }}
            onClick={() => !isDesktop && setMobileOpen(false)}
          >
            <Tooltip title={expanded ? '' : item.label} placement="right" arrow>
              <ListItemButton
                selected={isActive(item.path)}
                sx={{
                  mb: 0.25,
                  minHeight: 36,
                  justifyContent: expanded ? 'initial' : 'center',
                  px: expanded ? 1.5 : 1,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: expanded ? 32 : 'auto',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {expanded && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          </Link>
        ))}
      </List>

      {/* Collapse toggle — desktop only */}
      {isDesktop && (
        <Box
          sx={{
            borderTop: '1px solid',
            borderColor: 'divider',
            p: 0.5,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <IconButton
            onClick={() => setCollapsed((prev) => !prev)}
            size="small"
            sx={{ color: 'text.secondary' }}
          >
            {collapsed ? (
              <ChevronRightIcon sx={{ fontSize: 18 }} />
            ) : (
              <ChevronLeftIcon sx={{ fontSize: 18 }} />
            )}
          </IconButton>
        </Box>
      )}
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar
          sx={{
            minHeight: `${APPBAR_HEIGHT}px !important`,
            height: APPBAR_HEIGHT,
            gap: 1,
            px: { xs: 1.5, md: 2 },
          }}
        >
          {/* Mobile hamburger */}
          {!isDesktop && (
            <IconButton
              edge="start"
              onClick={handleDrawerToggle}
              size="small"
              sx={{ mr: 0.5 }}
            >
              <MenuIcon sx={{ fontSize: 20 }} />
            </IconButton>
          )}

          {/* Breadcrumb / page title */}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: '0.8125rem',
              color: 'text.primary',
              whiteSpace: 'nowrap',
            }}
          >
            {getPageTitle()}
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          {/* Ad account switcher */}
          {accounts.length > 0 && (
            <Select
              value={adAccount || accounts[0]?.accountId || ''}
              onChange={handleAccountChange}
              size="small"
              sx={{
                minWidth: 150,
                '& .MuiSelect-select': {
                  py: 0.5,
                  fontSize: '0.75rem',
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'divider',
                },
                height: 30,
              }}
            >
              {accounts.map((acc) => (
                <MenuItem key={acc.accountId} value={acc.accountId} sx={{ fontSize: '0.75rem' }}>
                  {acc.name}
                </MenuItem>
              ))}
            </Select>
          )}

          {/* Theme toggle */}
          <ThemeToggle />

          {/* User avatar + menu */}
          <Tooltip title={user?.email ?? ''}>
            <Avatar
              onClick={(e) => setUserMenuAnchor(e.currentTarget)}
              sx={{
                width: 28,
                height: 28,
                bgcolor: 'primary.main',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
            </Avatar>
          </Tooltip>
          <Menu
            anchorEl={userMenuAnchor}
            open={!!userMenuAnchor}
            onClose={() => setUserMenuAnchor(null)}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600 }}>{user?.name}</Typography>
              <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>{user?.email}</Typography>
              <Typography sx={{ fontSize: '0.625rem', color: 'primary.main', mt: 0.25 }}>{user?.role}</Typography>
            </Box>
            <MenuItem onClick={logout} sx={{ fontSize: '0.75rem' }}>
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              로그아웃
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Box
        component="nav"
        sx={{
          width: { md: drawerWidth },
          flexShrink: { md: 0 },
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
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
              width: DRAWER_EXPANDED,
            },
          }}
        >
          {sidebarContent(true)}
        </Drawer>

        {/* Desktop drawer */}
        <Drawer
          variant="persistent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              transition: theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
              }),
              overflowX: 'hidden',
            },
          }}
        >
          {sidebarContent(!collapsed)}
        </Drawer>
      </Box>

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: `${APPBAR_HEIGHT}px`,
          p: { xs: 1.5, sm: 2 },
          bgcolor: 'background.default',
          minHeight: `calc(100vh - ${APPBAR_HEIGHT}px)`,
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
