import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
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

/**
 * Compute YYYY-MM-DD date range from a preset.
 * `referenceDate` shifts range-based presets (7d/30d/90d/custom) to end at that date
 * instead of today. 'today' and 'yesterday' always use the real current date.
 */
export function presetToDateRange(preset: DatePreset, referenceDate?: string): DateRange {
  const today = dayjs().format('YYYY-MM-DD')
  const ref = referenceDate ? dayjs(referenceDate) : dayjs()
  const refStr = ref.format('YYYY-MM-DD')

  switch (preset) {
    case 'today':
      return { dateStart: today, dateEnd: today }
    case 'yesterday': {
      const yd = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
      return { dateStart: yd, dateEnd: yd }
    }
    case '7d':
      return { dateStart: ref.subtract(6, 'day').format('YYYY-MM-DD'), dateEnd: refStr }
    case '30d':
      return { dateStart: ref.subtract(29, 'day').format('YYYY-MM-DD'), dateEnd: refStr }
    case '90d':
      return { dateStart: ref.subtract(89, 'day').format('YYYY-MM-DD'), dateEnd: refStr }
    case 'custom':
      return { dateStart: ref.subtract(6, 'day').format('YYYY-MM-DD'), dateEnd: refStr }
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
 * Disables dates without collected data to prevent empty queries.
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

  const latestAvailable = useMemo(
    () => availableDates?.length ? dayjs(availableDates[availableDates.length - 1]) : dayjs(),
    [availableDates],
  )

  const earliestAvailable = useMemo(
    () => availableDates?.length ? dayjs(availableDates[0]) : undefined,
    [availableDates],
  )

  /** Returns the latest available date string, or undefined if not loaded */
  const latestDateStr = availableDates?.length ? availableDates[availableDates.length - 1] : undefined

  // Clamp initial range once when availableDates first loads
  const hasClampedRef = useRef(false)
  useEffect(() => {
    if (hasClampedRef.current) return
    if (!availableDates || availableDates.length === 0) return
    hasClampedRef.current = true
    const clampedRange = presetToDateRange(selected, availableDates[availableDates.length - 1])
    setRange(clampedRange)
    setCustomStart(dayjs(clampedRange.dateStart))
    setCustomEnd(dayjs(clampedRange.dateEnd))
    onChange?.(selected, clampedRange)
  }, [availableDates]) // eslint-disable-line react-hooks/exhaustive-deps

/** Check if enough collected data exists to cover the preset's span */
  const presetHasData = useCallback((preset: Exclude<DatePreset, 'custom'>): boolean => {
    if (!availableDates || availableDates.length === 0) return true
    if (preset === 'today' || preset === 'yesterday') return true
    const span = dayjs(availableDates[availableDates.length - 1])
      .diff(dayjs(availableDates[0]), 'day') + 1
    const required: Record<string, number> = { '7d': 7, '30d': 30, '90d': 90 }
    return span >= (required[preset] ?? 0)
  }, [availableDates])

  const handlePresetClick = useCallback((preset: Exclude<DatePreset, 'custom'>) => {
    const newRange = presetToDateRange(preset, latestDateStr)
    setSelected(preset)
    setRange(newRange)
    setCustomStart(dayjs(newRange.dateStart))
    setCustomEnd(dayjs(newRange.dateEnd))
    onChange?.(preset, newRange)
  }, [onChange, latestDateStr])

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

  /** true once availableDates has loaded (even if empty) */
  const hasLoaded = availableDates !== undefined
  const hasData = !!availableDates?.length
  const noData = hasLoaded && !hasData

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {/* Date display — disabled when no data */}
        <Box
          onClick={hasData ? openCustomPanel : undefined}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            cursor: hasData ? 'pointer' : 'default',
            px: 1,
            py: 0.5,
            borderRadius: 1,
            border: '1px solid',
            borderColor: isCustomOpen ? 'primary.main' : 'divider',
            ...(hasData
              ? { '&:hover': { borderColor: 'primary.main' } }
              : { opacity: 0.5 }),
            transition: 'border-color 0.15s',
          }}
        >
          <CalendarTodayIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'text.primary', whiteSpace: 'nowrap' }}>
            {noData ? '수집된 데이터 없음' : formatDateRange(range)}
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
              disabled={noData || !presetHasData(key)}
              sx={{ fontSize: '0.6875rem', height: 26 }}
            />
          ))}
        </Box>

        <Tooltip
          title={noData
            ? '이 계정에 수집된 광고 데이터가 없습니다. 데이터 수집 후 조회할 수 있습니다.'
            : '선택한 기간 동안 광고가 실제로 노출·클릭·전환을 발생시킨 성과 데이터를 조회합니다.'}
          arrow
          placement="bottom"
        >
          <InfoOutlinedIcon sx={{ fontSize: 14, color: noData ? 'warning.main' : 'text.secondary', cursor: 'help' }} />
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
              minDate={earliestAvailable}
              maxDate={customEnd ?? latestAvailable}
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
              minDate={customStart ?? earliestAvailable}
              maxDate={latestAvailable}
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
