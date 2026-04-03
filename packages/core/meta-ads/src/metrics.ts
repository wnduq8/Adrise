/**
 * 광고 성과 지표 계산 함수.
 * 모든 화면(대시보드, 소재 카드, 상세 패널, 테이블, 공유 페이지)에서
 * 동일한 계산 로직을 사용하도록 모듈화.
 */

/** CTR (클릭률) = 클릭 ÷ 노출 × 100% */
export function calcCtr(clicks: number, impressions: number): number {
  return impressions > 0 ? (clicks / impressions) * 100 : 0
}

/** CVR (전환율) = 전환수 ÷ 클릭 × 100% */
export function calcCvr(conversions: number, clicks: number): number {
  return clicks > 0 ? (conversions / clicks) * 100 : 0
}

/** CPC (클릭당 비용) = 지출 ÷ 클릭 */
export function calcCpc(spend: number, clicks: number): number {
  return clicks > 0 ? spend / clicks : 0
}

/** CPM (1,000 노출당 비용) = 지출 ÷ 노출 × 1,000 */
export function calcCpm(spend: number, impressions: number): number {
  return impressions > 0 ? (spend / impressions) * 1000 : 0
}

/** CPA (전환당 비용) = 지출 ÷ 전환수 */
export function calcCpa(spend: number, conversions: number): number {
  return conversions > 0 ? spend / conversions : 0
}

/** ROAS (광고비 수익률) = 매출 ÷ 지출 */
export function calcRoas(revenue: number, spend: number): number {
  return spend > 0 ? revenue / spend : 0
}

/** 광고비율 = 지출 ÷ 매출 × 100% */
export function calcAdCostRatio(spend: number, revenue: number): number {
  return revenue > 0 ? (spend / revenue) * 100 : 0
}

/** 소진율 = 금일지출 ÷ 일일예산 × 100% */
export function calcSpendRatio(todaySpend: number, dailyBudget: number): number {
  return dailyBudget > 0 ? (todaySpend / dailyBudget) * 100 : 0
}

/** 지표 포맷: 퍼센트 (소수점 2자리) */
export function fmtPct(value: number): string {
  if (!Number.isFinite(value)) return '0.00%'
  return `${value.toFixed(2)}%`
}

/** 지표 포맷: ROAS 백분율 (배수 → %) */
export function fmtMultiplier(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return `${(value * 100).toFixed(0)}`
}
