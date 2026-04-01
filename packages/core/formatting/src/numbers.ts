/**
 * 숫자 포맷팅.
 * 억/만 단위 축약 표시 (통화 기호 없음).
 */

/** 100,000,000 → 1.0억, 50,000 → 5.0만, 1,234 → 1,234 */
export function numCompact(v: number): string {
  if (v >= 100_000_000) return `${(v / 100_000_000).toFixed(1)}억`
  if (v >= 10_000) return `${(v / 10_000).toFixed(1)}만`
  return v.toLocaleString('ko-KR')
}
