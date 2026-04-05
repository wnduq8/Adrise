# Phase 3a: 테마 + 레이아웃 리뉴얼 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Premium Dark 테마(시안 액센트)와 60px 아이콘 사이드바(호버 확장)를 적용하여 SaaS 프리미엄 대시보드 외관으로 전환한다.

**Architecture:** MUI createTheme 팔레트/오버라이드 전면 교체 + DashboardLayout 사이드바를 호버 기반 아이콘바로 리팩토링 + ThemeContext 디폴트 다크 모드.

**Tech Stack:** MUI 5 (createTheme, ThemeProvider), React useState/useMediaQuery

**Spec:** `docs/superpowers/specs/2026-04-05-phase3a-theme-layout-design.md`

---

### Task 1: 테마 전면 재설계

**Files:**
- Modify: `apps/web/src/theme/index.ts`

- [ ] **Step 1: 전체 교체**

Replace entire contents of `apps/web/src/theme/index.ts` with:

```typescript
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
```

---

### Task 2: 디폴트 다크 모드 + CSS

**Files:**
- Modify: `apps/web/src/theme/ThemeContext.tsx`
- Modify: `apps/web/src/index.css`

- [ ] **Step 1: ThemeContext.tsx — 디폴트 모드 변경**

변경 전 (line 32):
```typescript
  const [mode, setModeState] = useState<ThemeMode>('light')
```
변경 후:
```typescript
  const [mode, setModeState] = useState<ThemeMode>('dark')
```

변경 전 (line 33):
```typescript
  const [systemPref, setSystemPref] = useState<'light' | 'dark'>('light')
```
변경 후:
```typescript
  const [systemPref, setSystemPref] = useState<'light' | 'dark'>('dark')
```

- [ ] **Step 2: index.css — body 기본 배경**

변경 전:
```css
body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
}
```
변경 후:
```css
body {
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  background-color: #0B0F19;
}
```

이렇게 하면 MUI ThemeProvider 로딩 전 flash of white가 방지됨.

---

### Task 3: DashboardLayout — 60px 아이콘바 + 호버 확장

**Files:**
- Modify: `apps/web/src/components/layout/DashboardLayout.tsx`

이 파일은 변경이 많으므로 전체 교체합니다.

- [ ] **Step 1: 전체 교체**

```typescript
import {useState, type ReactNode} from "react";
import {
  AppBar,
  Avatar,
  Box,
  Collapse,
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
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import VideoLibraryIcon from "@mui/icons-material/VideoLibrary";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import SettingsIcon from "@mui/icons-material/Settings";
import PeopleIcon from "@mui/icons-material/People";
import BarChartIcon from "@mui/icons-material/BarChart";
import SearchIcon from "@mui/icons-material/Search";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import LogoutIcon from "@mui/icons-material/Logout";
import {Link, useRouterState} from "@tanstack/react-router";
import {ThemeToggle} from "../common/ThemeToggle";
import {DataScheduleButton} from "../common/DataScheduleModal";
import {useAuth} from "../../auth/AuthContext";
import {isSuperAdmin} from "@adrise/core-auth";
import {useActiveAccount} from "../../hooks/useActiveAccount";

const DRAWER_WIDTH = 60;
const DRAWER_HOVER_WIDTH = 200;
const APPBAR_HEIGHT = 48;

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "메타 광고",
    path: "/dashboard",
    icon: <VideoLibraryIcon sx={{fontSize: 20}} />,
  },
  {
    label: "데이터 분석",
    path: "/analytics",
    icon: <BarChartIcon sx={{fontSize: 20}} />,
  },
  {
    label: "예산",
    path: "/budget",
    icon: <AccountBalanceIcon sx={{fontSize: 20}} />,
  },
  {
    label: "경쟁사 광고",
    path: "/competitors",
    icon: <SearchIcon sx={{fontSize: 20}} />,
  },
];

interface DashboardLayoutProps {
  children: ReactNode;
}

/**
 * Premium SaaS dashboard shell.
 * 60px icon sidebar with hover expand to 200px.
 * Compact 48px AppBar.
 */
export function DashboardLayout({children}: DashboardLayoutProps) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(null);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const {user, logout} = useAuth();
  const {accountId, accounts, setAccountId} = useActiveAccount();

  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const drawerWidth = hovered ? DRAWER_HOVER_WIDTH : DRAWER_WIDTH;
  const expanded = hovered;

  function handleDrawerToggle() {
    setMobileOpen((prev) => !prev);
  }

  function handleAccountChange(e: SelectChangeEvent) {
    setAccountId(e.target.value);
  }

  function isActive(path: string) {
    if (path === "/") return currentPath === "/";
    return currentPath.startsWith(path);
  }

  function getPageTitle(): string {
    const match = NAV_ITEMS.find((item) => isActive(item.path));
    return match?.label ?? "";
  }

  const sidebarContent = (exp: boolean) => (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: "background.paper",
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          height: APPBAR_HEIGHT,
          display: "flex",
          alignItems: "center",
          px: exp ? 2 : 0,
          justifyContent: exp ? "flex-start" : "center",
          borderBottom: "1px solid",
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            color: "primary.main",
            letterSpacing: -0.5,
            fontSize: exp ? "1rem" : "0.875rem",
          }}
        >
          {exp ? "Adrise" : "A"}
        </Typography>
      </Box>

      {/* Nav items */}
      <List component="nav" sx={{px: 0.5, pt: 1, flex: 1, overflow: "auto"}}>
        {NAV_ITEMS.filter(
          (item) => item.path !== "/alerts" || user?.role !== "viewer",
        ).map((item) => (
          <NavLink
            key={item.path}
            item={item}
            expanded={exp}
            isActive={isActive(item.path)}
            onMobileClose={() => !isDesktop && setMobileOpen(false)}
          />
        ))}

        {/* Manager+ nav */}
        {(user?.role === "superadmin" || user?.role === "master" || user?.role === "admin" || user?.role === "manager") && (
          <NavLink
            item={{
              label: "사용자 관리",
              path: "/user",
              icon: <PeopleIcon sx={{fontSize: 20}} />,
            }}
            expanded={exp}
            isActive={isActive("/user")}
            onMobileClose={() => !isDesktop && setMobileOpen(false)}
          />
        )}

        {/* Admin-only: 관리 메뉴 — super admin만 접근 */}
        {user && isSuperAdmin(user.role) && (
          <>
            <Tooltip title={exp ? "" : "관리"} placement="right" arrow>
              <ListItemButton
                onClick={() => setAdminMenuOpen((v) => !v)}
                sx={{
                  mb: 0.25,
                  minHeight: 36,
                  justifyContent: exp ? "initial" : "center",
                  px: exp ? 1.5 : 1,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: exp ? 32 : "auto",
                    justifyContent: "center",
                  }}
                >
                  <SettingsIcon sx={{fontSize: 20}} />
                </ListItemIcon>
                {exp && (
                  <>
                    <ListItemText
                      primary="관리"
                      primaryTypographyProps={{
                        fontSize: "0.8125rem",
                        fontWeight: 500,
                      }}
                    />
                    {adminMenuOpen ? (
                      <ExpandLessIcon sx={{fontSize: 18}} />
                    ) : (
                      <ExpandMoreIcon sx={{fontSize: 18}} />
                    )}
                  </>
                )}
              </ListItemButton>
            </Tooltip>
            <Collapse
              in={adminMenuOpen || !exp}
              timeout="auto"
              unmountOnExit
            >
              <List component="div" disablePadding>
                <NavLink
                  item={{
                    label: "마스터 관리",
                    path: "/admin/masters",
                    icon: <SupervisorAccountIcon sx={{fontSize: 20}} />,
                  }}
                  expanded={exp}
                  isActive={isActive("/admin/masters")}
                  onMobileClose={() => !isDesktop && setMobileOpen(false)}
                  nested
                />
                <NavLink
                  item={{
                    label: "슬랙 토큰",
                    path: "/admin/slack",
                    icon: <VpnKeyIcon sx={{fontSize: 18}} />,
                  }}
                  expanded={exp}
                  isActive={isActive("/admin/slack")}
                  onMobileClose={() => !isDesktop && setMobileOpen(false)}
                  nested
                />
                <NavLink
                  item={{
                    label: "API 토큰",
                    path: "/admin/tokens",
                    icon: <VpnKeyIcon sx={{fontSize: 18}} />,
                  }}
                  expanded={exp}
                  isActive={isActive("/admin/tokens")}
                  onMobileClose={() => !isDesktop && setMobileOpen(false)}
                  nested
                />
              </List>
            </Collapse>
          </>
        )}
      </List>
    </Box>
  );

  return (
    <Box sx={{display: "flex", minHeight: "100vh"}}>
      {/* AppBar */}
      <AppBar
        position="fixed"
        sx={{
          width: {md: `calc(100% - ${drawerWidth}px)`},
          ml: {md: `${drawerWidth}px`},
          transition: 'width 0.2s ease, margin-left 0.2s ease',
        }}
      >
        <Toolbar
          sx={{
            minHeight: `${APPBAR_HEIGHT}px !important`,
            height: APPBAR_HEIGHT,
            gap: 1,
            px: {xs: 1.5, md: 2},
          }}
        >
          {/* Mobile hamburger */}
          {!isDesktop && (
            <IconButton
              edge="start"
              onClick={handleDrawerToggle}
              size="small"
              sx={{mr: 0.5}}
            >
              <MenuIcon sx={{fontSize: 20}} />
            </IconButton>
          )}

          {/* Breadcrumb / page title */}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: "0.8125rem",
              color: "text.primary",
              whiteSpace: "nowrap",
            }}
          >
            {getPageTitle()}
          </Typography>

          <Box sx={{flexGrow: 1}} />

          {/* Ad account switcher */}
          {accounts.length > 0 && (
            <Select
              value={accountId || ""}
              onChange={handleAccountChange}
              size="small"
              sx={{
                minWidth: 150,
                "& .MuiSelect-select": {
                  py: 0.5,
                  fontSize: "0.75rem",
                },
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "divider",
                },
                height: 30,
              }}
            >
              {accounts.map((acc) => (
                <MenuItem
                  key={acc.accountId}
                  value={acc.accountId}
                  sx={{fontSize: "0.75rem"}}
                >
                  {acc.name}
                </MenuItem>
              ))}
            </Select>
          )}

          <DataScheduleButton />
          <ThemeToggle />

          {/* User avatar + menu */}
          <Tooltip title={user?.email ?? ""}>
            <Avatar
              onClick={(e) => setUserMenuAnchor(e.currentTarget)}
              sx={{
                width: 28,
                height: 28,
                bgcolor: "primary.main",
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
            </Avatar>
          </Tooltip>
          <Menu
            anchorEl={userMenuAnchor}
            open={!!userMenuAnchor}
            onClose={() => setUserMenuAnchor(null)}
            transformOrigin={{horizontal: "right", vertical: "top"}}
            anchorOrigin={{horizontal: "right", vertical: "bottom"}}
          >
            <Box sx={{px: 2, py: 1}}>
              <Typography sx={{fontSize: "0.8125rem", fontWeight: 600}}>
                {user?.name}
              </Typography>
              <Typography sx={{fontSize: "0.6875rem", color: "text.secondary"}}>
                {user?.email}
              </Typography>
              <Typography
                sx={{fontSize: "0.625rem", color: "primary.main", mt: 0.25}}
              >
                {user?.role}
              </Typography>
            </Box>
            <MenuItem onClick={logout} sx={{fontSize: "0.75rem"}}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              로그아웃
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box
        component="nav"
        sx={{
          width: {md: drawerWidth},
          flexShrink: {md: 0},
          transition: 'width 0.2s ease',
        }}
      >
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{keepMounted: true}}
          sx={{
            display: {xs: "block", md: "none"},
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: DRAWER_HOVER_WIDTH,
            },
          }}
        >
          {sidebarContent(true)}
        </Drawer>

        {/* Desktop drawer — hover to expand */}
        <Drawer
          variant="permanent"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          sx={{
            display: {xs: "none", md: "block"},
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              transition: 'width 0.2s ease',
              overflowX: "hidden",
            },
          }}
        >
          {sidebarContent(expanded)}
        </Drawer>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: {md: `calc(100% - ${drawerWidth}px)`},
          mt: `${APPBAR_HEIGHT}px`,
          p: {xs: 1.5, sm: 2},
          bgcolor: "background.default",
          minHeight: `calc(100vh - ${APPBAR_HEIGHT}px)`,
          transition: 'width 0.2s ease, margin-left 0.2s ease',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

/* ──── Nav link sub-component ──── */

function NavLink({
  item,
  expanded,
  isActive,
  onMobileClose,
  nested,
}: {
  item: NavItem;
  expanded: boolean;
  isActive: boolean;
  onMobileClose: () => void;
  nested?: boolean;
}) {
  return (
    <Link
      to={item.path}
      style={{textDecoration: "none", color: "inherit"}}
      onClick={onMobileClose}
    >
      <Tooltip title={expanded ? "" : item.label} placement="right" arrow>
        <ListItemButton
          selected={isActive}
          sx={{
            mb: 0.25,
            minHeight: 36,
            justifyContent: expanded ? "initial" : "center",
            px: expanded ? (nested ? 3 : 1.5) : 1,
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: expanded ? 32 : "auto",
              justifyContent: "center",
            }}
          >
            {item.icon}
          </ListItemIcon>
          {expanded && (
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{
                fontSize: nested ? "0.75rem" : "0.8125rem",
                fontWeight: 500,
              }}
            />
          )}
        </ListItemButton>
      </Tooltip>
    </Link>
  );
}
```

Key changes from current:
- `DRAWER_EXPANDED`/`DRAWER_COLLAPSED` → `DRAWER_WIDTH(60)`/`DRAWER_HOVER_WIDTH(200)`
- `collapsed` state → `hovered` state (hover-based)
- Desktop drawer: `variant="persistent"` → `variant="permanent"` + `onMouseEnter/onMouseLeave`
- Collapse toggle button removed
- Logo: "AR" → "A"
- ChevronLeft/ChevronRight imports removed
- Transitions: `theme.transitions.create(...)` → simple `'width 0.2s ease'`

---

### Task 4: 타입체크 + 검증 + 커밋

- [ ] **Step 1: 타입체크**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 에러 0.

- [ ] **Step 2: 커밋**

```bash
git add -A
git commit -m "feat(theme): Premium Dark 테마 + 60px 아이콘 사이드바

Phase 3a: 테마 + 레이아웃 리뉴얼

테마:
- Primary: #2563EB (블루) → #22D3EE (시안) 교체
- 다크 배경: #0F1117 → #0B0F19 (딥 네이비)
- Card border-radius: 8px → 12px
- Primary 버튼: 시안 그라데이션
- 테이블 행 호버 하이라이트 추가
- 디폴트 모드: light → dark

레이아웃:
- 사이드바: 200px/56px 토글 → 60px 아이콘바 + 호버 시 200px 확장
- 수동 토글 버튼 제거, 호버 기반 UX
- Desktop drawer: persistent → permanent
- 로고: 'AR' → 'A' (축소 시)"
```
