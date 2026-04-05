import {z} from "zod";
import {tzNow} from "@adrise/core-datetime";
import {eq, and, sql} from "drizzle-orm";
import {
  metaAdAccounts,
  dailyInsights,
  campaigns,
  alertHistory,
  slackConfig,
  decrypt,
} from "@adrise/infra-d1";
import {
  sendSlackBotMessage,
  formatPerformanceAlert,
  type PerformanceAlertItem,
} from "@adrise/infra-slack";
import {alertConfigSchema} from "@adrise/core-alerts";
import type {CollectorDeps} from "@adrise/core-collector";
import {extractActionValue} from "../utils/kpi-helpers";

/** Alert check definitions. */
const CHECKS = [
  {
    field: "roasDrop30" as const,
    alertType: "performance_roas",
    /** Returns true if alert should fire. */
    check: (prev: CampaignMetrics, curr: CampaignMetrics) =>
      prev.roas > 0 && curr.roas < prev.roas * 0.7,
    getValue: (m: CampaignMetrics) => m.roas,
    severity: "warning" as const,
  },
  {
    field: "ctrDrop50" as const,
    alertType: "performance_ctr",
    check: (prev: CampaignMetrics, curr: CampaignMetrics) =>
      prev.ctr > 0 && curr.ctr < prev.ctr * 0.5,
    getValue: (m: CampaignMetrics) => m.ctr,
    severity: "warning" as const,
  },
  {
    field: "cpcSpike50" as const,
    alertType: "performance_cpc",
    check: (prev: CampaignMetrics, curr: CampaignMetrics) =>
      prev.cpc > 0 && curr.cpc > prev.cpc * 1.5,
    getValue: (m: CampaignMetrics) => m.cpc,
    severity: "warning" as const,
  },
  {
    field: "impressionsDrop70" as const,
    alertType: "performance_impressions",
    check: (prev: CampaignMetrics, curr: CampaignMetrics) =>
      prev.impressions > 0 && curr.impressions < prev.impressions * 0.3,
    getValue: (m: CampaignMetrics) => m.impressions,
    severity: "critical" as const,
  },
] as const;

interface CampaignMetrics {
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  ctr: number;
  cpc: number;
  roas: number;
}

/** Aggregate campaign-level metrics for a single date. */
async function aggregateCampaignMetrics(
  d1: CollectorDeps["d1"],
  accountId: string,
  date: string,
): Promise<Map<string, CampaignMetrics>> {
  const rows = await d1
    .select()
    .from(dailyInsights)
    .where(
      and(
        eq(dailyInsights.accountId, accountId),
        eq(dailyInsights.level, "ad"),
        sql`${dailyInsights.dateStart} = ${date}`,
      ),
    );

  const map = new Map<string, CampaignMetrics>();
  for (const row of rows) {
    const cid = row.campaignId ?? "";
    if (!cid) continue;
    const existing = map.get(cid) ?? {
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      revenue: 0,
      ctr: 0,
      cpc: 0,
      roas: 0,
    };
    existing.spend += row.spend ?? 0;
    existing.impressions += row.impressions ?? 0;
    existing.clicks += row.clicks ?? 0;
    existing.conversions += extractActionValue(row.actions, "omni_purchase");
    existing.revenue += extractActionValue(row.actionValues, "omni_purchase");
    map.set(cid, existing);
  }

  // Calculate derived metrics
  for (const [, m] of map) {
    m.ctr = m.impressions > 0 ? (m.clicks / m.impressions) * 100 : 0;
    m.cpc = m.clicks > 0 ? m.spend / m.clicks : 0;
    m.roas = m.spend > 0 ? m.revenue / m.spend : 0;
  }

  return map;
}

/**
 * Check performance anomalies for all active accounts.
 * Compares yesterday vs day-before-yesterday at campaign level.
 * Called at KST 09:00 (same as daily report).
 */
export async function checkPerformanceAlerts(
  deps: CollectorDeps,
): Promise<number> {
  const encSecret = deps.env.ENCRYPTION_SECRET;
  if (!encSecret) return 0;

  const tokenRow = (
    await deps.d1
      .select()
      .from(slackConfig)
      .where(
        and(
          eq(slackConfig.type, "bot_token"),
          eq(slackConfig.accountId, "_global"),
        ),
      )
      .limit(1)
  )[0];
  if (!tokenRow || !tokenRow.iv) return 0;

  const botToken = await decrypt(tokenRow.value, tokenRow.iv, encSecret);

  const channelRows = await deps.d1
    .select()
    .from(slackConfig)
    .where(eq(slackConfig.type, "channel"));
  const channelMap = new Map<string, string>();
  for (const r of channelRows) channelMap.set(r.accountId, r.value);

  const accounts = await deps.d1
    .select()
    .from(metaAdAccounts)
    .where(eq(metaAdAccounts.isActive, true));

  let sent = 0;

  for (const account of accounts) {
    try {
      const config = await deps.kv.get(
        `alert-config:${account.accountId}`,
        alertConfigSchema,
      );
      if (!config) continue;
      const pa = config.performanceAlerts ?? {};
      if (!pa.roasDrop30 && !pa.ctrDrop50 && !pa.cpcSpike50 && !pa.impressionsDrop70)
        continue;

      const channelId = channelMap.get(account.accountId);
      if (!channelId) continue;

      const accountTz = account.timezoneName ?? "Asia/Seoul";
      const now = tzNow(accountTz);
      const yesterday = now.subtract(1, "day").format("YYYY-MM-DD");
      const dayBefore = now.subtract(2, "day").format("YYYY-MM-DD");

      const currMetrics = await aggregateCampaignMetrics(
        deps.d1,
        account.accountId,
        yesterday,
      );
      const prevMetrics = await aggregateCampaignMetrics(
        deps.d1,
        account.accountId,
        dayBefore,
      );

      // Fetch campaign names
      const campaignIds = [...new Set([...currMetrics.keys()])];
      const nameMap = new Map<string, string>();
      for (const cid of campaignIds) {
        const row = (
          await deps.d1
            .select({name: campaigns.name})
            .from(campaigns)
            .where(eq(campaigns.campaignId, cid))
            .limit(1)
        )[0];
        nameMap.set(cid, row?.name ?? cid);
      }

      const alertItems: PerformanceAlertItem[] = [];

      for (const [campaignId, curr] of currMetrics) {
        const prev = prevMetrics.get(campaignId);
        if (!prev || prev.spend <= 0 || curr.spend <= 0) continue;

        for (const check of CHECKS) {
          if (!pa[check.field]) continue;
          if (!check.check(prev, curr)) continue;

          // Dedup
          const dedupKey = `perf-alert:${account.accountId}:${campaignId}:${check.field}`;
          const existing = await deps.kv.get(dedupKey, z.boolean());
          if (existing !== null) continue;

          const prevVal = check.getValue(prev);
          const currVal = check.getValue(curr);
          const changePct =
            prevVal > 0 ? ((currVal - prevVal) / prevVal) * 100 : 0;

          const campName = nameMap.get(campaignId) ?? campaignId;
          alertItems.push({
            campaignName:
              campName.length > 25 ? campName.slice(0, 25) + "…" : campName,
            alertType: check.field,
            previousValue: prevVal,
            currentValue: currVal,
            changePercent: changePct,
          });

          await deps.kv.set(dedupKey, true, {ttl: 86400});

          await deps.d1.insert(alertHistory).values({
            accountId: account.accountId,
            alertType: check.alertType,
            severity: check.severity,
            title:
              check.field === "impressionsDrop70"
                ? "노출 급감 감지"
                : check.field === "roasDrop30"
                  ? "ROAS 급락 감지"
                  : check.field === "ctrDrop50"
                    ? "CTR 급락 감지"
                    : "CPC 급등 감지",
            description: `${campName} — ${yesterday} 기준`,
            metadata: JSON.stringify({
              campaignId,
              campaignName: campName,
              previousValue: prevVal,
              currentValue: currVal,
              changePercent: changePct,
              date: yesterday,
            }),
            triggeredAt: new Date().toISOString(),
          });
        }
      }

      if (alertItems.length === 0) continue;

      const message = formatPerformanceAlert(account.name, alertItems);
      const result = await sendSlackBotMessage(botToken, channelId, message);

      if (!result.ok) {
        console.error(
          `[perf-alerts] Slack error for ${account.name}: ${result.error}`,
        );
        continue;
      }

      sent += alertItems.length;
      console.log(
        `[perf-alerts] ${alertItems.length} alerts sent for ${account.name}`,
      );
    } catch (error) {
      console.error(
        `[perf-alerts] Failed for ${account.name}: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  return sent;
}
