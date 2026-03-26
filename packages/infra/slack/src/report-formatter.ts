import type { SlackMessageOptions, SlackAttachment } from './client'

interface ReportKpi {
  spend: number
  impressions: number
  clicks: number
  ctr: number
  conversions: number
  roas: number
  cpa: number
}

interface TopCreative {
  name: string
  ctr: number
  roas: number
}

interface AlertCampaign {
  name: string
  reason: string
}

interface ReportData {
  accountName: string
  period: string
  periodLabel: string
  current: ReportKpi
  previous: ReportKpi
  topCreatives: TopCreative[]
  alertCampaigns: AlertCampaign[]
}

function krwCompact(v: number): string {
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`
  return `₩${Math.round(v).toLocaleString('ko-KR')}`
}

function pctChange(current: number, previous: number): string {
  if (previous === 0) return current > 0 ? '+∞' : '0%'
  const pct = ((current - previous) / previous) * 100
  const sign = pct >= 0 ? '+' : ''
  return `${sign}${pct.toFixed(1)}%`
}

/**
 * Format a performance report as Slack message text.
 * Uses plain text with emoji for maximum compatibility.
 */
export function formatSlackReport(data: ReportData): SlackMessageOptions {
  const { current: c, previous: p } = data

  const lines: string[] = [
    `📊 *${data.accountName}* — ${data.periodLabel}`,
    `${data.period} | Egnis Ads`,
    '',
    '━━━━━━━━━━━━━━━━━━━━━',
    `💰 지출 ${krwCompact(c.spend)}  (${pctChange(c.spend, p.spend)})`,
    `👀 노출 ${c.impressions.toLocaleString('ko-KR')}  (${pctChange(c.impressions, p.impressions)})`,
    `🖱️ 클릭 ${c.clicks.toLocaleString('ko-KR')}  (${pctChange(c.clicks, p.clicks)})`,
    `📈 CTR ${c.ctr.toFixed(2)}%  (${pctChange(c.ctr, p.ctr)})`,
    `🛒 전환 ${c.conversions.toLocaleString('ko-KR')}건  (${pctChange(c.conversions, p.conversions)})`,
    `💎 ROAS ${c.roas.toFixed(1)}x  (${pctChange(c.roas, p.roas)})`,
    `💵 CPA ${krwCompact(c.cpa)}  (${pctChange(c.cpa, p.cpa)})`,
  ]

  if (data.topCreatives.length > 0) {
    lines.push('', '━━━━━━━━━━━━━━━━━━━━━', '🏆 *Top 소재*')
    data.topCreatives.forEach((cr, i) => {
      const roasText = cr.roas > 0 ? `, ROAS ${cr.roas.toFixed(1)}x` : ''
      lines.push(`${i + 1}. ${cr.name} — CTR ${cr.ctr.toFixed(2)}%${roasText}`)
    })
  }

  if (data.alertCampaigns.length > 0) {
    lines.push('', '⚠️ *주의 캠페인*')
    data.alertCampaigns.forEach((a) => {
      lines.push(`• ${a.name} — ${a.reason}`)
    })
  }

  lines.push('', '━━━━━━━━━━━━━━━━━━━━━', '🔗 <https://ads.egnis.net/dashboard|자세히 보기 → ads.egnis.net>')

  return { text: lines.join('\n') }
}

export type { ReportData, ReportKpi, TopCreative, AlertCampaign }
