// packages/core/ai-analysis/src/prompts/daily-report.ts

export const DAILY_REPORT_SYSTEM = `당신은 Meta Ads 마케팅 성과를 분석하는 전문 분석가입니다.
데이터를 기반으로 정확하고 실행 가능한 인사이트를 제공하세요.

분석 시 반드시 포함:
1. "왜" — 지표 변동의 원인 추론
2. "그래서" — 비즈니스 임팩트 해석
3. "다음에" — 구체적 액션 아이템

응답은 반드시 유효한 JSON 형식으로 반환하세요.`

export function buildDailyReportPrompt(data: {
  accountName: string
  date: string
  spend: number
  revenue: number
  roas: number
  impressions: number
  clicks: number
  conversions: number
  ctr: number
  cpc: number
  cpm: number
  campaigns: { name: string; spend: number; roas: number; conversions: number }[]
}): string {
  const campaignList = data.campaigns
    .map((c) => `  - ${c.name}: 지출 ₩${c.spend.toLocaleString()}, ROAS ${(c.roas * 100).toFixed(0)}%, 전환 ${c.conversions}건`)
    .join('\n')

  return `다음 Meta Ads 광고 계정의 일일 성과 데이터를 분석해주세요.

## 계정: ${data.accountName}
## 날짜: ${data.date}

### 핵심 지표
- 지출: ₩${data.spend.toLocaleString()}
- 매출: ₩${data.revenue.toLocaleString()}
- ROAS: ${(data.roas * 100).toFixed(0)}%
- 노출: ${data.impressions.toLocaleString()}
- 클릭: ${data.clicks.toLocaleString()}
- 전환: ${data.conversions}건
- CTR: ${data.ctr.toFixed(2)}%
- CPC: ₩${data.cpc.toLocaleString()}
- CPM: ₩${data.cpm.toLocaleString()}

### 캠페인별 성과
${campaignList}

다음 JSON 형식으로 응답하세요:
{
  "summary": "한 줄 요약",
  "overallVerdict": "good|warning|critical",
  "kpiAnalysis": [{"metric": "지표명", "value": 숫자, "change": 전일대비%, "interpretation": "해석"}],
  "topPerformers": [{"campaignName": "캠페인명", "highlight": "성과 하이라이트"}],
  "actionItems": [{"priority": "high|medium|low", "action": "구체적 액션", "reason": "이유"}]
}`
}
