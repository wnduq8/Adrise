// packages/core/ai-analysis/src/prompts/creative-analysis.ts

export const CREATIVE_ANALYSIS_SYSTEM = `당신은 Meta Ads 영상 소재를 분석하는 전문 분석가입니다.
영상 소재의 성과, 시청 잔존율, 생명주기를 분석하고 구체적인 개선 방향을 제시하세요.
응답은 반드시 유효한 JSON 형식으로 반환하세요.`

export function buildCreativeAnalysisPrompt(data: {
  adName: string
  campaignName: string
  type: string
  impressions: number
  clicks: number
  spend: number
  ctr: number
  cpc: number
  cpm: number
  roas: number
  conversions: number
  videoPlays?: number | null
  videoP25?: number | null
  videoP50?: number | null
  videoP75?: number | null
  videoP100?: number | null
  avgWatchTime?: number | null
  videoLength?: number | null
  dailyTrend?: { date: string; impressions: number; spend: number; conversions: number }[]
}): string {
  let videoSection = ''
  if (data.videoPlays) {
    const p25Pct = data.videoP25 ? ((data.videoP25 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    const p50Pct = data.videoP50 ? ((data.videoP50 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    const p75Pct = data.videoP75 ? ((data.videoP75 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    const p100Pct = data.videoP100 ? ((data.videoP100 / data.videoPlays) * 100).toFixed(1) : 'N/A'
    videoSection = `
### 영상 시청 지표
- 재생시작: ${data.videoPlays.toLocaleString()}
- 25% 잔존율: ${p25Pct}%
- 50% 잔존율: ${p50Pct}%
- 75% 잔존율: ${p75Pct}%
- 완료율: ${p100Pct}%
- 평균 시청시간: ${data.avgWatchTime?.toFixed(1) ?? 'N/A'}초
- 영상 길이: ${data.videoLength ? `${data.videoLength}초` : 'N/A'}`
  }

  let trendSection = ''
  if (data.dailyTrend && data.dailyTrend.length > 0) {
    const trendList = data.dailyTrend
      .map((d) => `  ${d.date}: 노출 ${d.impressions.toLocaleString()}, 지출 ₩${d.spend.toLocaleString()}, 전환 ${d.conversions}건`)
      .join('\n')
    trendSection = `
### 일별 추이
${trendList}`
  }

  return `다음 Meta Ads 소재의 성과를 분석해주세요.

## 소재: ${data.adName}
## 캠페인: ${data.campaignName}
## 유형: ${data.type}

### 성과 지표
- 노출: ${data.impressions.toLocaleString()}
- 클릭: ${data.clicks.toLocaleString()}
- 지출: ₩${data.spend.toLocaleString()}
- CTR: ${data.ctr.toFixed(2)}%
- CPC: ₩${data.cpc.toLocaleString()}
- CPM: ₩${data.cpm.toLocaleString()}
- ROAS: ${(data.roas * 100).toFixed(0)}%
- 전환: ${data.conversions}건
${videoSection}
${trendSection}

다음 JSON 형식으로 응답하세요:
{
  "summary": "한 줄 요약",
  "performanceScore": 0~100점,
  "videoRetention": {"hookStrength": "strong|moderate|weak", "dropOffPoint": "이탈 포인트", "completionInsight": "완료율 인사이트"},
  "lifecycle": {"phase": "growth|peak|decline|fatigue", "recommendation": "권장사항"},
  "actionItems": [{"action": "구체적 액션", "reason": "이유"}]
}`
}
