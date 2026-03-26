import { useState, useCallback, useMemo } from 'react'
import { Box, Button, Chip, Popover, Tooltip, Typography } from '@mui/material'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { PickersDay, type PickersDayProps } from '@mui/x-date-pickers'
import dayjs, { type Dayjs } from 'dayjs'
import 'dayjs/locale/ko'

export type DatePreset = 'today' | 'yesterday' | '7d' | '30d' | '90d' | 'custom'

export interface DateRange {
  dateStart: string
  dateEnd: string
}

/** Compute YYYY-MM-DD date range from a preset */
export function presetToDateRange(preset: DatePreset): DateRange {
  const today = dayjs().format('YYYY-MM-DD')
  switch (preset) {
    case 'today':
      return { dateStart: today, dateEnd: today }
    case 'yesterday': {
      const yd = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
      return { dateStart: yd, dateEnd: yd }
    }
    case '7d':
      return { dateStart: dayjs().subtract(6, 'day').format('YYYY-MM-DD'), dateEnd: today }
    case '30d':
      return { dateStart: dayjs().subtract(29, 'day').format('YYYY-MM-DD'), dateEnd: today }
    case '90d':
      return { dateStart: dayjs().subtract(89, 'day').format('YYYY-MM-DD'), dateEnd: today }
    case 'custom':
      return { dateStart: dayjs().subtract(6, 'day').format('YYYY-MM-DD'), dateEnd: today }
  }
}

/** Format date range for display */
function formatDateRange(range: DateRange): string {
  const start = dayjs(range.dateStart)
  const end = dayjs(range.dateEnd)
  if (start.isSame(end, 'day')) {
    const isToday = end.isSame(dayjs(), 'day')
    const isYesterday = end.isSame(dayjs().subtract(1, 'day'), 'day')
    const suffix = isToday ? ' (오늘)' : isYesterday ? ' (어제)' : ''
    return `${start.format('YYYY.M.D')}${suffix}`
  }
  return `${start.format('YYYY.M.D')} ~ ${end.format('YYYY.M.D')}`
}

interface DateRangePickerProps {
  value?: DatePreset
  /** YYYY-MM-DD strings of dates that have data */
  availableDates?: string[]
  onChange?: (preset: DatePreset, range: DateRange) => void
}

const PRESETS: { key: Exclude<DatePreset, 'custom'>; label: string }[] = [
  { key: 'today', label: '오늘' },
  { key: 'yesterday', label: '어제' },
  { key: '7d', label: '최근 7일' },
  { key: '30d', label: '최근 한달' },
  { key: '90d', label: '최근 3달' },
]

/** Custom day renderer — highlights dates with data */
function HighlightedDay(
  props: PickersDayProps & { availableSet?: Set<string> },
) {
  const { availableSet, day, ...other } = props
  const dateStr = (day as Dayjs).format('YYYY-MM-DD')
  const hasData = availableSet?.has(dateStr) ?? false

  return (
    <Box sx={{ position: 'relative' }}>
      <PickersDay {...other} day={day} />
      {hasData && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 4,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 4,
            height: 4,
            borderRadius: '50%',
            bgcolor: 'primary.main',
          }}
        />
      )}
    </Box>
  )
}

/**
 * Date range selector with preset chips, date display, and custom date panel.
 * Highlights dates that have collected data in the calendar.
 */
export function DateRangePicker({ value, availableDates, onChange }: DateRangePickerProps) {
  const [selected, setSelected] = useState<DatePreset>(value ?? '7d')
  const [range, setRange] = useState<DateRange>(presetToDateRange(value ?? '7d'))
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [customStart, setCustomStart] = useState<Dayjs | null>(dayjs(range.dateStart))
  const [customEnd, setCustomEnd] = useState<Dayjs | null>(dayjs(range.dateEnd))

  const availableSet = useMemo(
    () => new Set(availableDates ?? []),
    [availableDates],
  )

  const handlePresetClick = useCallback((preset: Exclude<DatePreset, 'custom'>) => {
    const newRange = presetToDateRange(preset)
    setSelected(preset)
    setRange(newRange)
    setCustomStart(dayjs(newRange.dateStart))
    setCustomEnd(dayjs(newRange.dateEnd))
    onChange?.(preset, newRange)
  }, [onChange])

  const openCustomPanel = useCallback((e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget)
  }, [])

  const closeCustomPanel = useCallback(() => {
    setAnchorEl(null)
  }, [])

  const applyCustomRange = useCallback(() => {
    if (!customStart || !customEnd) return
    const newRange: DateRange = {
      dateStart: customStart.format('YYYY-MM-DD'),
      dateEnd: customEnd.format('YYYY-MM-DD'),
    }
    setSelected('custom')
    setRange(newRange)
    setAnchorEl(null)
    onChange?.('custom', newRange)
  }, [customStart, customEnd, onChange])

  const isCustomOpen = Boolean(anchorEl)

  const dataRangeLabel = availableDates && availableDates.length > 0
    ? `수집 기간: ${dayjs(availableDates[0]).format('YYYY.M.D')} ~ ${dayjs(availableDates[availableDates.length - 1]).format('YYYY.M.D')} (${availableDates.length}일)`
    : null

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {/* Date display — click to open custom panel */}
        <Box
          onClick={openCustomPanel}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            cursor: 'pointer',
            px: 1,
            py: 0.5,
            borderRadius: 1,
            border: '1px solid',
            borderColor: isCustomOpen ? 'primary.main' : 'divider',
            '&:hover': { borderColor: 'primary.main' },
            transition: 'border-color 0.15s',
          }}
        >
          <CalendarTodayIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary', whiteSpace: 'nowrap' }}>
            {formatDateRange(range)}
          </Typography>
        </Box>

        {/* Preset chips */}
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {PRESETS.map(({ key, label }) => (
            <Chip
              key={key}
              label={label}
              size="small"
              variant={selected === key ? 'filled' : 'outlined'}
              color={selected === key ? 'primary' : 'default'}
              onClick={() => handlePresetClick(key)}
              sx={{ fontSize: '0.6875rem', height: 26 }}
            />
          ))}
        </Box>

        <Tooltip
          title="선택한 기간 동안 광고가 실제로 노출·클릭·전환을 발생시킨 성과 데이터를 조회합니다."
          arrow
          placement="bottom"
        >
          <InfoOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary', cursor: 'help' }} />
        </Tooltip>

        {/* Custom date panel */}
        <Popover
          open={isCustomOpen}
          anchorEl={anchorEl}
          onClose={closeCustomPanel}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          slotProps={{
            paper: { sx: { mt: 0.5, p: 2, borderRadius: 2, minWidth: 400 } },
          }}
        >
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 0.5 }}>
            기간 직접 선택
          </Typography>
          {dataRangeLabel && (
            <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mb: 1.5 }}>
              {dataRangeLabel}
            </Typography>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <DatePicker
              label="시작일"
              value={customStart}
              onChange={setCustomStart}
              maxDate={customEnd ?? dayjs()}
              format="YYYY.MM.DD"
              slots={{ day: HighlightedDay as any }}
              slotProps={{
                textField: { size: 'small', sx: { width: 160 } },
                day: { availableSet } as any,
              }}
            />
            <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>~</Typography>
            <DatePicker
              label="종료일"
              value={customEnd}
              onChange={setCustomEnd}
              minDate={customStart ?? undefined}
              maxDate={dayjs()}
              format="YYYY.MM.DD"
              slots={{ day: HighlightedDay as any }}
              slotProps={{
                textField: { size: 'small', sx: { width: 160 } },
                day: { availableSet } as any,
              }}
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main' }} />
              <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>
                데이터가 수집된 날짜
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button size="small" onClick={closeCustomPanel} sx={{ fontSize: '0.75rem' }}>
                취소
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={applyCustomRange}
                disabled={!customStart || !customEnd}
                sx={{ fontSize: '0.75rem' }}
              >
                적용
              </Button>
            </Box>
          </Box>
        </Popover>
      </Box>
    </LocalizationProvider>
  )
}
