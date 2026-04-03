import type {SlackMessageOptions} from "./client";

interface BudgetAlertItem {
  campaignName: string;
  spendRatio: number;
  spend: number;
  dailyBudget: number;
  threshold: number;
}

interface PerformanceAlertItem {
  campaignName: string;
  alertType: string;
  previousValue: number;
  currentValue: number;
  changePercent: number;
}

function krwCompact(v: number): string {
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`;
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`;
  return `₩${Math.round(v).toLocaleString("ko-KR")}`;
}

const ALERT_TYPE_LABELS: Record<string, string> = {
  roasDrop30: "ROAS 급락",
  ctrDrop50: "CTR 급락",
  cpcSpike50: "CPC 급등",
  impressionsDrop70: "노출 급감",
};

function formatMetricValue(alertType: string, value: number): string {
  if (alertType === "roasDrop30") return `${(value * 100).toFixed(0)}`;
  if (alertType === "ctrDrop50") return `${value.toFixed(2)}%`;
  if (alertType === "cpcSpike50") return krwCompact(value);
  return value.toLocaleString("ko-KR");
}

/** Format budget spend alert for Slack. */
export function formatBudgetAlert(
  accountName: string,
  alerts: BudgetAlertItem[],
): SlackMessageOptions {
  const hasCritical = alerts.some((a) => a.spendRatio >= 1.0);
  const lines = alerts.map(
    (a) =>
      `• ${a.campaignName} — 소진율 ${(a.spendRatio * 100).toFixed(1)}% (일일 예산 ${krwCompact(a.dailyBudget)} 중 ${krwCompact(a.spend)} 소진)`,
  );

  return {
    text: `${hasCritical ? "🔴" : "⚠️"} *예산 소진 알림* — ${accountName}`,
    attachments: [
      {
        color: hasCritical ? "#e01e5a" : "#e8a230",
        text: lines.join("\n"),
        footer: "Egnis Ads | 15분 주기 모니터링",
      },
    ],
  };
}

/** Format performance anomaly alert for Slack. */
export function formatPerformanceAlert(
  accountName: string,
  alerts: PerformanceAlertItem[],
): SlackMessageOptions {
  const hasCritical = alerts.some((a) => a.alertType === "impressionsDrop70");
  const lines = alerts.map((a) => {
    const label = ALERT_TYPE_LABELS[a.alertType] ?? a.alertType;
    const prev = formatMetricValue(a.alertType, a.previousValue);
    const curr = formatMetricValue(a.alertType, a.currentValue);
    const sign = a.changePercent >= 0 ? "+" : "";
    return `• ${a.campaignName} — ${label} (${prev} → ${curr}, ${sign}${a.changePercent.toFixed(1)}%)`;
  });

  return {
    text: `${hasCritical ? "🔴" : "⚠️"} *성과 이상 감지* — ${accountName}`,
    attachments: [
      {
        color: hasCritical ? "#e01e5a" : "#e8a230",
        text: lines.join("\n"),
        footer: "Egnis Ads | 전일 대비 이상 감지",
      },
    ],
  };
}

export type {BudgetAlertItem, PerformanceAlertItem};
