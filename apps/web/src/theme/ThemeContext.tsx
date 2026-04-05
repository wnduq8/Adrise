import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type ThemeMode = 'light' | 'dark' | 'system'

interface ThemeContextValue {
  mode: ThemeMode
  resolvedMode: 'light' | 'dark'
  toggleMode: () => void
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'adrise-theme-mode'
const MODE_CYCLE: ThemeMode[] = ['light', 'dark', 'system']

function getSystemPreference(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  // SSR에서는 항상 'light'로 시작, 클라이언트에서 localStorage 복원
  const [mode, setModeState] = useState<ThemeMode>('light')
  const [systemPref, setSystemPref] = useState<'light' | 'dark'>('light')
  const [mounted, setMounted] = useState(false)

  // 클라이언트 마운트 시 localStorage에서 복원
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      setModeState(stored)
    }
    setSystemPref(getSystemPreference())
    setMounted(true)
  }, [])

  // 시스템 다크모드 변경 감지
  useEffect(() => {
    if (typeof window === 'undefined') return
    const mql = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = (e: MediaQueryListEvent) => setSystemPref(e.matches ? 'dark' : 'light')
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [])

  const resolvedMode = mode === 'system' ? systemPref : mode

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, m)
    }
  }, [])

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const idx = MODE_CYCLE.indexOf(prev)
      const next = MODE_CYCLE[(idx + 1) % MODE_CYCLE.length]
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, next)
      }
      return next
    })
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolvedMode, toggleMode, setMode }),
    [mode, resolvedMode, toggleMode, setMode],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useThemeMode() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useThemeMode must be used within ThemeModeProvider')
  return ctx
}
