import { IconButton, Tooltip } from '@mui/material'
import LightModeIcon from '@mui/icons-material/LightMode'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness'
import { useThemeMode } from '../../theme/ThemeContext'

const MODE_LABELS = {
  light: '라이트 모드',
  dark: '다크 모드',
  system: '시스템 설정',
} as const

/**
 * Theme mode toggle button.
 * Cycles through light -> dark -> system modes on click.
 */
export function ThemeToggle() {
  const { mode, toggleMode } = useThemeMode()

  const icon =
    mode === 'light' ? (
      <LightModeIcon sx={{ fontSize: 18 }} />
    ) : mode === 'dark' ? (
      <DarkModeIcon sx={{ fontSize: 18 }} />
    ) : (
      <SettingsBrightnessIcon sx={{ fontSize: 18 }} />
    )

  return (
    <Tooltip title={MODE_LABELS[mode]} arrow>
      <IconButton onClick={toggleMode} size="small" sx={{ color: 'text.secondary' }}>
        {icon}
      </IconButton>
    </Tooltip>
  )
}
