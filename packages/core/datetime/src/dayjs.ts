import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export {dayjs};
export type {Dayjs} from "dayjs";

const KST = "Asia/Seoul";

/** KST 기준 현재 dayjs 인스턴스. */
export function kstNow(): dayjs.Dayjs {
  return dayjs().tz(KST);
}

/** 주어진 timezone 기준 현재 dayjs 인스턴스. */
export function tzNow(tz: string): dayjs.Dayjs {
  return dayjs().tz(tz);
}

/** 주어진 timezone 기준 오늘 날짜 문자열 (YYYY-MM-DD). */
export function todayForTz(tz: string): string {
  return dayjs().tz(tz).format("YYYY-MM-DD");
}

/** 주어진 timezone 기준 N일 전 날짜 문자열 (YYYY-MM-DD). */
export function daysAgoForTz(tz: string, n: number): string {
  return dayjs().tz(tz).subtract(n, "day").format("YYYY-MM-DD");
}
