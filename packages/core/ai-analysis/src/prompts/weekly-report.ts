// packages/core/ai-analysis/src/prompts/weekly-report.ts

export const WEEKLY_REPORT_SYSTEM = `당신은 Meta Ads 마케팅 성과를 분석하는 전문 분석가입니다.
주간 트렌드를 분석하고 예산 재배분, 소재 피로도 감지 등 전략적 제안을 제공하세요.
응답은 반드시 유효한 JSON 형식으로 반환하세요.`

export function buildWeeklyReportPrompt(data: {
  accountName: string
  dateStart: string
  dateEnd: string
  dailyData: { date: string; spend: number; revenue: number; roas: number; conversions: number }[]
  campaigns: { name: string; spend: number; roas: number; conversions: number }[]
}): string {
  const dailyList = data.dailyData
    .map((d) => `  ${d.date}: 지출 ₩${d.spend.toLocaleString()}, 매출 ₩${d.revenue.toLocaleString()}, ROAS ${(d.roas * 100).toFixed(0)}%, 전환 ${d.conversions}건`)
    .join('\n')

  const campaignList = data.campaigns
    .map((c) => `  - ${c.name}: 지출 ₩${c.spend.toLocaleString()}, ROAS ${(c.roas * 100).toFixed(0)}%, 전환 ${c.conversions}건`)
    .join('\n')

  return `다음 Meta Ads 광고 계정의 주간 성과 데이터를 분석해주세요.

## 계정: ${data.accountName}
## 기간: ${data.dateStart} ~ ${data.dateEnd}

### 일별 추이
${dailyList}

### 캠페인별 성과
${campaignList}

다음 JSON 형식으로 응답하세요:
{
  "summary": "한 줄 요약",
  "overallVerdict": "good|warning|critical",
  "kpiAnalysis": [{"metric": "지표명", "value": 숫자, "change": 주간변동%, "interpretation": "해석"}],
  "topPerformers": [{"campaignName": "캠페인명", "highlight": "성과 하이라이트"}],
  "actionItems": [{"priority": "high|medium|low", "action": "구체적 액션", "reason": "이유"}]
}`
}
