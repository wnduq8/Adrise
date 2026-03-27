import type {SlackMessageOptions, SlackAttachment} from "./client";

interface ReportKpi {
  spend: number;
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  revenue: number;
  roas: number;
  cpa: number;
}

interface TopCreative {
  name: string;
  ctr: number;
  roas: number;
  conversions: number;
}

interface AlertCampaign {
  name: string;
  reason: string;
  severity: "critical" | "warning";
}

interface CampaignPerformance {
  name: string;
  spend: number;
  conversions: number;
  roas: number;
}

type Verdict = "good" | "mixed" | "bad";

interface ReportData {
  accountName: string;
  period: string;
  periodLabel: string;
  current: ReportKpi;
  previous: ReportKpi;
  topCreatives: TopCreative[];
  alertCampaigns: AlertCampaign[];
  campaignPerformance: CampaignPerformance[];
  verdict: {verdict: Verdict; summary: string};
}

function krwCompact(v: number): string {
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`;
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`;
  return `₩${Math.round(v).toLocaleString("ko-KR")}`;
}

function pctChange(current: number, previous: number): string {
  if (previous === 0) return current > 0 ? "+∞" : "0%";
  const pct = ((current - previous) / previous) * 100;
  const sign = pct >= 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

const VERDICT_EMOJI: Record<Verdict, string> = {
  good: "🟢",
  mixed: "🟡",
  bad: "🔴",
};

const VERDICT_COLOR: Record<Verdict, string> = {
  good: "#36a64f",
  mixed: "#e8a230",
  bad: "#e01e5a",
};

/**
 * Format a performance report as Slack message with attachments.
 * Sections: header+verdict, KPIs, campaigns, top creatives, action items.
 */
export function formatSlackReport(data: ReportData): SlackMessageOptions {
  const {current: c, previous: p, verdict} = data;
  const emoji = VERDICT_EMOJI[verdict.verdict];
  const color = VERDICT_COLOR[verdict.verdict];

  // Section A: Header + Verdict
  const text = [
    `${emoji} ${verdict.summary}`,
    `📊 *${data.accountName}* — ${data.periodLabel}`,
    `${data.period} | Egnis Ads`,
  ].join("\n");

  const attachments: SlackAttachment[] = [];

  // Section B: Core KPIs (2-column fields)
  const compareLabel = data.periodLabel.includes("주간") ? "전주대비" : "전일대비";
  attachments.push({
    color,
    title: `📈 핵심 지표 (${compareLabel})`,
    fields: [
      {title: "💰 지출", value: `${krwCompact(c.spend)}  (${compareLabel} ${pctChange(c.spend, p.spend)})`, short: true},
      {title: "💵 매출", value: `${krwCompact(c.revenue)}  (${compareLabel} ${pctChange(c.revenue, p.revenue)})`, short: true},
      {title: "💎 ROAS", value: `${c.roas.toFixed(1)}x  (${compareLabel} ${pctChange(c.roas, p.roas)})`, short: true},
      {title: "🛒 전환", value: `${c.conversions.toLocaleString("ko-KR")}건  (${compareLabel} ${pctChange(c.conversions, p.conversions)})`, short: true},
      {title: "💵 CPA", value: `${krwCompact(c.cpa)}  (${compareLabel} ${pctChange(c.cpa, p.cpa)})`, short: true},
      {title: "📈 CTR", value: `${c.ctr.toFixed(2)}%  (${compareLabel} ${pctChange(c.ctr, p.ctr)})`, short: true},
    ],
  });

  // Section C: Campaign Scoreboard (Top 5)
  if (data.campaignPerformance.length > 0) {
    const lines = data.campaignPerformance.map((cp, i) => {
      const warn = cp.roas < 1 ? " ⚠️" : "";
      return `${i + 1}. ${cp.name}\n    지출 ${krwCompact(cp.spend)} | ROAS ${cp.roas.toFixed(1)}x | 전환 ${cp.conversions}건${warn}`;
    });
    attachments.push({
      color: "#dddddd",
      title: "📋 캠페인별 성과 (Top 5)",
      text: lines.join("\n"),
    });
  }

  // Section D: Top Creatives (ROAS 기준)
  if (data.topCreatives.length > 0) {
    const lines = data.topCreatives.map((cr, i) => {
      return `${i + 1}. ${cr.name} — ROAS ${cr.roas.toFixed(1)}x | CTR ${cr.ctr.toFixed(2)}% | 전환 ${cr.conversions}건`;
    });
    attachments.push({
      color: "#36a64f",
      title: "🏆 Top 소재 (ROAS 기준)",
      text: lines.join("\n"),
    });
  }

  // Section E: Action Items (conditional)
  if (data.alertCampaigns.length > 0) {
    const lines = data.alertCampaigns.map((a) => `• ${a.name} — ${a.reason}`);
    attachments.push({
      color: "#e01e5a",
      title: "🚨 조치 필요",
      text: lines.join("\n"),
      footer: "🔗 <https://ads.egnis.net/dashboard|자세히 보기 → ads.egnis.net>",
    });
  } else {
    // No alerts — add footer to last attachment
    const last = attachments[attachments.length - 1];
    if (last) {
      last.footer = "🔗 <https://ads.egnis.net/dashboard|자세히 보기 → ads.egnis.net>";
    }
  }

  return {text, attachments};
}

export type {
  ReportData,
  ReportKpi,
  TopCreative,
  AlertCampaign,
  CampaignPerformance,
  Verdict,
};
