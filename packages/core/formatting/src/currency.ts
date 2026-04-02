/**
 * KRW 통화 포맷팅.
 * 억/만 단위 축약 표시.
 */

/** ₩100,000,000 → ₩1.0억, ₩50,000 → ₩5만, ₩1,234 → ₩1,234 */
export function krwCompact(v: number): string {
  if (!Number.isFinite(v)) return '₩0'
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`
  return `₩${Math.round(v).toLocaleString('ko-KR')}`
}
