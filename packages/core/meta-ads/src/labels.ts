/**
 * Meta 광고 라벨 매핑.
 * 캠페인 목표, 입찰 전략, 최적화 목표 등의 한글 라벨.
 */

export const OBJECTIVE_LABELS: Record<string, string> = {
  OUTCOME_SALES: '구매',
  OUTCOME_ENGAGEMENT: '참여',
  OUTCOME_LEADS: '리드',
  OUTCOME_AWARENESS: '인지도',
  OUTCOME_TRAFFIC: '트래픽',
  OUTCOME_APP_PROMOTION: '앱 설치',
}

export const BID_LABELS: Record<string, string> = {
  LOWEST_COST_WITHOUT_CAP: '최저비용',
  LOWEST_COST_WITH_MIN_ROAS: 'ROAS 목표',
  COST_CAP: '비용 한도 (TCPA)',
  LOWEST_COST_WITH_BID_CAP: '입찰 한도',
  BID_CAP: '입찰 한도',
}

export const OPTIMIZATION_GOAL_LABELS: Record<string, string> = {
  OFFSITE_CONVERSIONS: '웹사이트 전환',
  RETURN_ON_AD_SPEND: '광고비 대비 수익 (ROAS)',
  VALUE: '전환값 최대화',
  CONVERSIONS: '전환',
  IMPRESSIONS: '노출',
  LINK_CLICKS: '링크 클릭',
  REACH: '도달',
  LANDING_PAGE_VIEWS: '랜딩 페이지 조회',
  LEAD_GENERATION: '리드 생성',
  APP_INSTALLS: '앱 설치',
}

/** 캠페인 목표 라벨 조회. 매칭 없으면 원본 반환. */
export function objectiveLabel(key: string | null | undefined): string {
  if (!key) return '-'
  return OBJECTIVE_LABELS[key] ?? key
}

/** 입찰 전략 라벨 조회. 매칭 없으면 원본 반환. */
export function bidLabel(key: string | null | undefined): string {
  if (!key) return '-'
  return BID_LABELS[key] ?? key
}

/** 최적화 목표 라벨 조회. 매칭 없으면 원본 반환. */
export function optimizationGoalLabel(key: string | null | undefined): string {
  if (!key) return '-'
  return OPTIMIZATION_GOAL_LABELS[key] ?? key
}
