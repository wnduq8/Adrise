import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'

dayjs.extend(utc)
dayjs.extend(timezone)

/** 계정 타임존 기준 오늘 날짜. */
export function todayForTz(tz: string): string {
  return dayjs().tz(tz).format('YYYY-MM-DD')
}

/** 계정 타임존 기준 N일 전 날짜. */
export function daysAgoForTz(tz: string, n: number): string {
  return dayjs().tz(tz).subtract(n, 'day').format('YYYY-MM-DD')
}

/** 계정 타임존 기준 현재 시각 포맷. */
export function nowForTz(tz: string): string {
  return dayjs().tz(tz).format('YYYY-MM-DD HH:mm:ss')
}
