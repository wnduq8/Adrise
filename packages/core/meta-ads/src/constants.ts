/**
 * 공통 상수.
 * staleTime, 페이지 사이즈 등 여러 파일에서 참조하는 값.
 */

/** TanStack Query staleTime 프리셋 (ms) */
export const STALE_TIME = {
  /** 30초 — 실시간 데이터 (금일 지출, 광고 목록) */
  FAST: 30_000,
  /** 1분 — 통계, 브랜드, 설정 */
  NORMAL: 60_000,
  /** 5분 — 날짜 목록, 캠페인 구조, 활성 캠페인 */
  SLOW: 5 * 60 * 1000,
} as const
