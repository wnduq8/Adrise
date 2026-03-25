import { useState } from 'react'
import { ToggleButton, ToggleButtonGroup } from '@mui/material'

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
 * Compact date range preset selector.
 * Adriel-style toggle group. Small, dense, fits in toolbar or page header.
 */
export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const [selected, setSelected] = useState<Preset>(value ?? '30d')

  function handleChange(_: React.MouseEvent<HTMLElement>, v: Preset | null) {
    if (!v) return
    setSelected(v)
    onChange?.(v)
  }

  return (
    <ToggleButtonGroup
      value={selected}
      exclusive
      onChange={handleChange}
      size="small"
    >
      {PRESETS.map(({ key, label }) => (
        <ToggleButton key={key} value={key}>
          {label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
