import { useState } from 'react'
import { ButtonGroup, Button } from '@mui/material'

type Preset = 'today' | 'yesterday' | '7d' | '30d' | 'custom'

interface DateRangePickerProps {
  /** Currently selected preset */
  value?: Preset
  /** Fires when the user selects a preset */
  onChange?: (preset: Preset) => void
}

const PRESETS: { key: Preset; label: string }[] = [
  { key: 'today', label: '오늘' },
  { key: 'yesterday', label: '어제' },
  { key: '7d', label: '7일' },
  { key: '30d', label: '30일' },
  { key: 'custom', label: '커스텀' },
]

/**
 * Date range preset selector.
 * Renders a MUI ButtonGroup with common reporting windows.
 */
export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [selected, setSelected] = useState<Preset>(value ?? '7d')

  function handleClick(preset: Preset) {
    setSelected(preset)
    onChange?.(preset)
  }

  return (
    <ButtonGroup size="small" sx={{ '& .MuiButton-root': { px: 2 } }}>
      {PRESETS.map(({ key, label }) => (
        <Button
          key={key}
          variant={selected === key ? 'contained' : 'outlined'}
          onClick={() => handleClick(key)}
          disableElevation
        >
          {label}
        </Button>
      ))}
    </ButtonGroup>
  )
}
