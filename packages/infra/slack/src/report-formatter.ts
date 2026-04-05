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

interface DailyTrendPoint {
  date: string;
  spend: number;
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
  dailyTrend: DailyTrendPoint[];
}

function krwCompact(v: number): string {
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`;
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`;
  return `₩${Math.round(v).toLocaleString("ko-KR")}`;
}

function pctChange(current: number, previous: number): string {
  if (previous === 0) return current > 0 ? "+∞" : "-";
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

/** Build QuickChart URL for spend & ROAS trend (Chart.js v2). */
function buildTrendChartUrl(trend: DailyTrendPoint[]): string {
  if (trend.length === 0) return "";

  const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
  const labels = trend.map((t) => {
    const d = new Date(t.date);
    return `${t.date.slice(5)}(${DAYS[d.getDay()]})`;
  });
  const spendData = trend.map((t) => Math.round(t.spend / 10000));
  const roasData = trend.map((t) => Math.round(t.roas * 100));

  const config = {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "지출 (만원)",
          data: spendData,
          backgroundColor: "rgba(54,162,235,0.6)",
          yAxisID: "y-spend",
        },
        {
          label: "ROAS",
          data: roasData,
          type: "line",
          borderColor: "rgba(255,99,132,1)",
          backgroundColor: "rgba(255,99,132,0.1)",
          fill: false,
          yAxisID: "y-roas",
          pointRadius: 4,
          borderWidth: 2,
        },
      ],
    },
    options: {
      title: {display: true, text: "지출 & ROAS 추이"},
      scales: {
        yAxes: [
          {id: "y-spend", position: "left", scaleLabel: {display: true, labelString: "지출 (만원)"}},
          {id: "y-roas", position: "right", scaleLabel: {display: true, labelString: "ROAS"}, gridLines: {drawOnChartArea: false}},
        ],
      },
    },
  };

  const json = encodeURIComponent(JSON.stringify(config));
  return `https://quickchart.io/chart?w=600&h=300&bkg=white&c=${json}`;
}

/**
 * Format a performance report as Slack message with attachments.
 *
 * 구조:
 * A. 판정 + 헤더
 * B. 비용 & 매출 (지출, 매출, 광고비율, ROAS)
 * C. 전환 퍼널 (노출 → 클릭 → 전환, CPM, CPC, CTR, CVR, CPA)
 * D. 추이 차트
 * E. 캠페인별 성과
 * F. 조치 필요 (조건부)
 */
export function formatSlackReport(data: ReportData): SlackMessageOptions {
  const {current: c, previous: p, verdict} = data;
  const emoji = VERDICT_EMOJI[verdict.verdict];
  const color = VERDICT_COLOR[verdict.verdict];
  const compareLabel = data.periodLabel.includes("주간") ? "전주대비" : "전일대비";

  // Section A: Header + Verdict
  const text = [
    `${emoji} ${verdict.summary}`,
    `📊 *${data.accountName}* — ${data.periodLabel}`,
    `${data.period} | Adrise`,
  ].join("\n");

  const attachments: SlackAttachment[] = [];

  // Section B: 비용 & 매출
  const adCostRatio = c.revenue > 0 ? (c.spend / c.revenue) * 100 : 0;
  const prevAdCostRatio = p.revenue > 0 ? (p.spend / p.revenue) * 100 : 0;
  attachments.push({
    color,
    title: `💰 비용 & 매출 (${compareLabel})`,
    fields: [
      {title: "지출", value: `${krwCompact(c.spend)}  (${pctChange(c.spend, p.spend)})`, short: true},
      {title: "매출", value: `${krwCompact(c.revenue)}  (${pctChange(c.revenue, p.revenue)})`, short: true},
      {title: "광고비율", value: `${adCostRatio.toFixed(1)}%  (${pctChange(adCostRatio, prevAdCostRatio)})`, short: true},
      {title: "ROAS", value: `${(c.roas * 100).toFixed(0)}  (${pctChange(c.roas, p.roas)})`, short: true},
    ],
  });

  // Section C: 전환 퍼널
  const cpm = c.impressions > 0 ? (c.spend / c.impressions) * 1000 : 0;
  const prevCpm = p.impressions > 0 ? (p.spend / p.impressions) * 1000 : 0;
  const cpc = c.clicks > 0 ? c.spend / c.clicks : 0;
  const prevCpc = p.clicks > 0 ? p.spend / p.clicks : 0;
  const cvr = c.clicks > 0 ? (c.conversions / c.clicks) * 100 : 0;
  const prevCvr = p.clicks > 0 ? (p.conversions / p.clicks) * 100 : 0;

  const funnelText = [
    `👀 노출 ${c.impressions.toLocaleString("ko-KR")}  →  🖱️ 클릭 ${c.clicks.toLocaleString("ko-KR")}  →  🛒 전환 ${c.conversions.toLocaleString("ko-KR")}건`,
  ].join("\n");

  attachments.push({
    color: "#439FE0",
    title: "📊 전환 퍼널",
    text: funnelText,
    fields: [
      {title: "CPM", value: `${krwCompact(cpm)}  (${pctChange(cpm, prevCpm)})`, short: true},
      {title: "CPC", value: `${krwCompact(cpc)}  (${pctChange(cpc, prevCpc)})`, short: true},
      {title: "CTR", value: `${c.ctr.toFixed(2)}%  (${pctChange(c.ctr, p.ctr)})`, short: true},
      {title: "CVR", value: `${cvr.toFixed(2)}%  (${pctChange(cvr, prevCvr)})`, short: true},
      {title: "CPA", value: `${krwCompact(c.cpa)}  (${pctChange(c.cpa, p.cpa)})`, short: true},
    ],
  });

  // Section D: Trend Chart
  const trendUrl = buildTrendChartUrl(data.dailyTrend);
  if (trendUrl) {
    attachments.push({
      title: "📈 지출 & ROAS 추이",
      image_url: trendUrl,
    });
  }

  // Section E: Campaign Scoreboard (Top 5)
  if (data.campaignPerformance.length > 0) {
    const lines = data.campaignPerformance.map((cp, i) => {
      const warn = cp.roas < 1 ? " ⚠️" : "";
      return `${i + 1}. ${cp.name}\n    지출 ${krwCompact(cp.spend)} | ROAS ${(cp.roas * 100).toFixed(0)} | 전환 ${cp.conversions}건${warn}`;
    });
    attachments.push({
      color: "#dddddd",
      title: "📋 캠페인별 성과 (Top 5)",
      text: lines.join("\n"),
    });
  }

  // Section F: Action Items (conditional)
  if (data.alertCampaigns.length > 0) {
    const lines = data.alertCampaigns.map((a) => `• ${a.name} — ${a.reason}`);
    attachments.push({
      color: "#e01e5a",
      title: "🚨 조치 필요",
      text: lines.join("\n"),
      footer: "🔗 <https://adrise.aijylab.com/dashboard|자세히 보기 → adrise.aijylab.com>",
    });
  } else {
    const last = attachments[attachments.length - 1];
    if (last) {
      last.footer = "🔗 <https://adrise.aijylab.com/dashboard|자세히 보기 → adrise.aijylab.com>";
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
  DailyTrendPoint,
};
