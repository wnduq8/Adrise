import {dayjs, tzNow} from "@egnis/core-datetime";
import {eq, and, sql} from "drizzle-orm";
import {
  metaAdAccounts,
  dailyInsights,
  todaySpend,
  ads,
  adCreatives,
  campaigns,
  slackConfig,
  decrypt,
} from "@egnis/infra-d1";
import {
  sendSlackBotMessage,
  formatSlackReport,
  type ReportData,
  type ReportKpi,
  type TopCreative,
  type AlertCampaign,
  type CampaignPerformance,
  type Verdict,
  type DailyTrendPoint,
} from "@egnis/infra-slack";
import {alertConfigSchema} from "@egnis/core-alerts";
import type {CollectorDeps} from "@egnis/core-collector";

/** Parse value from Meta actions/actionValues JSON. */
function extractActionValue(json: string | null, actionType: string): number {
  if (!json) return 0;
  try {
    const actions = JSON.parse(json) as {action_type: string; value: string}[];
    const found = actions.find((a) => a.action_type === actionType);
    return found ? parseFloat(found.value) : 0;
  } catch {
    return 0;
  }
}

/** Aggregate insights for a date range at ad level. */
async function aggregateKpis(
  d1: CollectorDeps["d1"],
  accountId: string,
  dateStart: string,
  dateEnd: string,
): Promise<ReportKpi> {
  const rows = await d1
    .select()
    .from(dailyInsights)
    .where(
      and(
        eq(dailyInsights.accountId, accountId),
        eq(dailyInsights.level, "ad"),
        sql`${dailyInsights.dateStart} >= ${dateStart}`,
        sql`${dailyInsights.dateStart} <= ${dateEnd}`,
      ),
    );

  let spend = 0,
    impressions = 0,
    clicks = 0,
    conversions = 0,
    revenue = 0;
  for (const row of rows) {
    spend += row.spend ?? 0;
    impressions += row.impressions ?? 0;
    clicks += row.clicks ?? 0;
    conversions += extractActionValue(row.actions, "omni_purchase");
    revenue += extractActionValue(row.actionValues, "omni_purchase");
  }

  return {
    spend,
    impressions,
    clicks,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
    conversions,
    revenue,
    roas: spend > 0 ? revenue / spend : 0,
    cpa: conversions > 0 ? spend / conversions : 0,
  };
}

/** Aggregate campaign-level KPIs, return top 5 by spend. */
async function aggregateCampaignKpis(
  d1: CollectorDeps["d1"],
  accountId: string,
  dateStart: string,
  dateEnd: string,
): Promise<CampaignPerformance[]> {
  const rows = await d1
    .select()
    .from(dailyInsights)
    .where(
      and(
        eq(dailyInsights.accountId, accountId),
        eq(dailyInsights.level, "ad"),
        sql`${dailyInsights.dateStart} >= ${dateStart}`,
        sql`${dailyInsights.dateStart} <= ${dateEnd}`,
      ),
    );

  // Group by campaignId
  const campMap = new Map<
    string,
    {spend: number; conversions: number; revenue: number}
  >();
  for (const row of rows) {
    const cid = row.campaignId ?? "";
    if (!cid) continue;
    const existing = campMap.get(cid) ?? {spend: 0, conversions: 0, revenue: 0};
    existing.spend += row.spend ?? 0;
    existing.conversions += extractActionValue(row.actions, "omni_purchase");
    existing.revenue += extractActionValue(row.actionValues, "omni_purchase");
    campMap.set(cid, existing);
  }

  // Sort by spend, take top 5
  const sorted = [...campMap.entries()]
    .sort((a, b) => b[1].spend - a[1].spend)
    .slice(0, 5);

  // Fetch campaign names
  const result: CampaignPerformance[] = [];
  for (const [campaignId, v] of sorted) {
    const row = (
      await d1
        .select({name: campaigns.name})
        .from(campaigns)
        .where(eq(campaigns.campaignId, campaignId))
        .limit(1)
    )[0];
    const name = row?.name ?? campaignId;
    result.push({
      name: name.length > 25 ? name.slice(0, 25) + "…" : name,
      spend: v.spend,
      conversions: v.conversions,
      roas: v.spend > 0 ? v.revenue / v.spend : 0,
    });
  }

  return result;
}

/** Get top 3 creatives by ROAS (minimum impressions > 100 and spend > 0). */
async function getTopCreatives(
  d1: CollectorDeps["d1"],
  accountId: string,
  dateStart: string,
  dateEnd: string,
): Promise<TopCreative[]> {
  const rows = await d1
    .select()
    .from(dailyInsights)
    .where(
      and(
        eq(dailyInsights.accountId, accountId),
        eq(dailyInsights.level, "ad"),
        sql`${dailyInsights.dateStart} >= ${dateStart}`,
        sql`${dailyInsights.dateStart} <= ${dateEnd}`,
      ),
    );

  // Aggregate per ad
  const adMap = new Map<
    string,
    {impressions: number; clicks: number; revenue: number; spend: number; conversions: number}
  >();
  for (const row of rows) {
    const adId = row.adId ?? "";
    if (!adId) continue;
    const existing = adMap.get(adId) ?? {
      impressions: 0,
      clicks: 0,
      revenue: 0,
      spend: 0,
      conversions: 0,
    };
    existing.impressions += row.impressions ?? 0;
    existing.clicks += row.clicks ?? 0;
    existing.spend += row.spend ?? 0;
    existing.revenue += extractActionValue(row.actionValues, "omni_purchase");
    existing.conversions += extractActionValue(row.actions, "omni_purchase");
    adMap.set(adId, existing);
  }

  // Sort by ROAS, take top 3 (minimum impressions > 100 AND spend > 0)
  const sorted = [...adMap.entries()]
    .filter(([, v]) => v.impressions > 100 && v.spend > 0)
    .map(([adId, v]) => ({
      adId,
      ctr: v.impressions > 0 ? (v.clicks / v.impressions) * 100 : 0,
      roas: v.spend > 0 ? v.revenue / v.spend : 0,
      conversions: v.conversions,
    }))
    .sort((a, b) => b.roas - a.roas)
    .slice(0, 3);

  // Get creative titles
  const result: TopCreative[] = [];
  for (const item of sorted) {
    const ad = (
      await d1.select().from(ads).where(eq(ads.adId, item.adId)).limit(1)
    )[0];
    let name = ad?.name ?? "Unknown";
    if (ad?.creativeId) {
      const creative = (
        await d1
          .select()
          .from(adCreatives)
          .where(eq(adCreatives.creativeId, ad.creativeId))
          .limit(1)
      )[0];
      name =
        creative?.title?.trim() ||
        creative?.body?.trim()?.split("\n")[0] ||
        ad.name;
    }
    result.push({
      name: name.length > 30 ? name.slice(0, 30) + "…" : name,
      ctr: item.ctr,
      roas: item.roas,
      conversions: item.conversions,
    });
  }

  return result;
}

/** Get alert campaigns: spend ratio >= 90% + ROAS < 1 from campaign data. */
async function getAlertCampaigns(
  d1: CollectorDeps["d1"],
  accountId: string,
  campaignPerformance: CampaignPerformance[],
): Promise<AlertCampaign[]> {
  const alerts: AlertCampaign[] = [];

  // 1. Budget alerts from today_spend (spend ratio >= 90%)
  const spendRows = await d1
    .select()
    .from(todaySpend)
    .where(eq(todaySpend.accountId, accountId));

  for (const row of spendRows) {
    const ratio = row.spendRatio ?? 0;
    if (ratio >= 0.9) {
      alerts.push({
        name: row.campaignName ?? row.campaignId,
        reason: `소진율 ${(ratio * 100).toFixed(1)}%`,
        severity: ratio >= 1.0 ? "critical" : "warning",
      });
    }
  }

  // 2. ROAS alerts from campaign performance (ROAS < 1 = burning money)
  for (const cp of campaignPerformance) {
    if (cp.roas < 1 && cp.spend > 0) {
      // Skip if already alerted by budget
      if (alerts.some((a) => a.name === cp.name)) continue;
      alerts.push({
        name: cp.name,
        reason: `ROAS ${cp.roas.toFixed(1)}x (수익 미달)`,
        severity: "warning",
      });
    }
  }

  return alerts.slice(0, 7);
}

/** Auto-determine verdict based on ROAS and conversions change. */
function determineVerdict(
  current: ReportKpi,
  previous: ReportKpi,
): {verdict: Verdict; summary: string} {
  const roasUp = current.roas >= previous.roas;
  const roasDown = previous.roas > 0 && current.roas < previous.roas * 0.8;
  const convUp = current.conversions >= previous.conversions * 0.8;
  const convDown =
    previous.conversions > 0 && current.conversions < previous.conversions * 0.8;
  const spendDown = previous.spend > 0 && current.spend < previous.spend * 0.8;

  // Generate summary phrases
  const phrases: string[] = [];

  if (roasUp && convUp) {
    phrases.push("ROAS 개선");
    if (current.conversions > previous.conversions) phrases.push("전환 증가");
    else phrases.push("전환 유지");
    return {verdict: "good", summary: phrases.join(", ")};
  }

  if (roasDown && convDown) {
    if (spendDown) phrases.push("지출 감소로 전체 하락");
    else phrases.push("효율·전환 모두 하락");
    return {verdict: "bad", summary: phrases.join(", ")};
  }

  // Mixed signals
  if (roasUp) phrases.push("ROAS 개선");
  else if (roasDown) phrases.push("ROAS 하락");
  if (convDown) phrases.push("전환 감소");
  else if (convUp && current.conversions > previous.conversions)
    phrases.push("전환 증가");
  if (spendDown) phrases.push("지출 감소");
  if (phrases.length === 0) phrases.push("전일 대비 유사");

  return {verdict: "mixed", summary: phrases.join(", ")};
}

/** Get daily spend & ROAS trend for chart. */
async function getDailyTrend(
  d1: CollectorDeps["d1"],
  accountId: string,
  dateStart: string,
  dateEnd: string,
): Promise<DailyTrendPoint[]> {
  const rows = await d1
    .select()
    .from(dailyInsights)
    .where(
      and(
        eq(dailyInsights.accountId, accountId),
        eq(dailyInsights.level, "ad"),
        sql`${dailyInsights.dateStart} >= ${dateStart}`,
        sql`${dailyInsights.dateStart} <= ${dateEnd}`,
      ),
    );

  // Group by date
  const dateMap = new Map<string, {spend: number; revenue: number}>();
  for (const row of rows) {
    const date = row.dateStart ?? "";
    if (!date) continue;
    const existing = dateMap.get(date) ?? {spend: 0, revenue: 0};
    existing.spend += row.spend ?? 0;
    existing.revenue += extractActionValue(row.actionValues, "omni_purchase");
    dateMap.set(date, existing);
  }

  return [...dateMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, v]) => ({
      date,
      spend: v.spend,
      roas: v.spend > 0 ? v.revenue / v.spend : 0,
    }));
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** Build full report for an account. */
async function buildReport(
  deps: CollectorDeps,
  accountId: string,
  accountName: string,
  accountTz: string,
  currentDateStart: string,
  currentDateEnd: string,
  previousDateStart: string,
  previousDateEnd: string,
  trendDateStart: string,
  trendDateEnd: string,
  period: string,
  periodLabel: string,
): Promise<ReportData> {
  const current = await aggregateKpis(deps.d1, accountId, currentDateStart, currentDateEnd);
  const previous = await aggregateKpis(deps.d1, accountId, previousDateStart, previousDateEnd);
  const campaignPerformance = await aggregateCampaignKpis(deps.d1, accountId, currentDateStart, currentDateEnd);
  const topCreatives = await getTopCreatives(deps.d1, accountId, currentDateStart, currentDateEnd);
  const alertCampaigns = await getAlertCampaigns(deps.d1, accountId, campaignPerformance);
  const verdict = determineVerdict(current, previous);
  const dailyTrend = await getDailyTrend(deps.d1, accountId, trendDateStart, trendDateEnd);

  return {
    accountName,
    period,
    periodLabel,
    current,
    previous,
    topCreatives,
    alertCampaigns,
    campaignPerformance,
    verdict,
    dailyTrend,
  };
}

/**
 * Send daily report for all active accounts with enabled alerts.
 * Called by collector cron at KST 09:00.
 */
export async function sendDailyReports(deps: CollectorDeps): Promise<number> {
  const encSecret = deps.env.ENCRYPTION_SECRET;
  if (!encSecret) {
    console.log("[slack-report] No ENCRYPTION_SECRET, skipping");
    return 0;
  }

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
  if (!tokenRow || !tokenRow.iv) {
    console.log("[slack-report] No bot token configured, skipping all daily reports");
    return 0;
  }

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
      if (!config.reportAlerts?.daily) continue;

      const channelId = channelMap.get(account.accountId);
      if (!channelId) continue;

      const accountTz = account.timezoneName ?? "Asia/Seoul";
      const now = tzNow(accountTz);
      const yesterday = now.subtract(1, "day").format("YYYY-MM-DD");
      const dayBefore = now.subtract(2, "day").format("YYYY-MM-DD");
      const trend7dAgo = now.subtract(7, "day").format("YYYY-MM-DD");

      const d = dayjs(yesterday);
      const reportData = await buildReport(
        deps,
        account.accountId,
        account.name,
        accountTz,
        yesterday,
        yesterday,
        dayBefore,
        dayBefore,
        trend7dAgo,
        yesterday,
        `${d.format("YYYY.MM.DD")} (${WEEKDAYS[d.day()]})`,
        "일일 성과 리포트",
      );

      const message = formatSlackReport(reportData);
      const result = await sendSlackBotMessage(botToken, channelId, message);

      if (!result.ok) {
        console.error(
          `[slack-report] Slack API error for ${account.name}: ${result.error}`,
        );
        continue;
      }

      sent++;
      console.log(`[slack-report] Daily report sent for ${account.name}`);
      await new Promise((r) => setTimeout(r, 1000));
    } catch (error) {
      console.error(
        `[slack-report] Failed for ${account.name}: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  return sent;
}

/**
 * Send weekly report for all active accounts with enabled alerts.
 * Called by collector cron on Monday KST 09:00.
 */
export async function sendWeeklyReports(deps: CollectorDeps): Promise<number> {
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
  if (!tokenRow || !tokenRow.iv) {
    console.log("[slack-report] No bot token configured, skipping all weekly reports");
    return 0;
  }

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
      if (!config.reportAlerts?.weekly) continue;

      const channelId = channelMap.get(account.accountId);
      if (!channelId) continue;

      const accountTz = account.timezoneName ?? "Asia/Seoul";
      const lastSunday = tzNow(accountTz).subtract(1, "day");
      const lastMonday = lastSunday.subtract(6, "day");
      const prevSunday = lastMonday.subtract(1, "day");
      const prevMonday = prevSunday.subtract(6, "day");
      const trend4wAgo = lastSunday.subtract(27, "day");

      const reportData = await buildReport(
        deps,
        account.accountId,
        account.name,
        accountTz,
        lastMonday.format("YYYY-MM-DD"),
        lastSunday.format("YYYY-MM-DD"),
        prevMonday.format("YYYY-MM-DD"),
        prevSunday.format("YYYY-MM-DD"),
        trend4wAgo.format("YYYY-MM-DD"),
        lastSunday.format("YYYY-MM-DD"),
        `${lastMonday.format("YYYY.MM.DD")} ~ ${lastSunday.format("YYYY.MM.DD")}`,
        "주간 성과 리포트",
      );

      const message = formatSlackReport(reportData);
      const result = await sendSlackBotMessage(botToken, channelId, message);

      if (!result.ok) {
        console.error(
          `[slack-report] Slack API error for ${account.name}: ${result.error}`,
        );
        continue;
      }

      sent++;
      console.log(`[slack-report] Weekly report sent for ${account.name}`);
      await new Promise((r) => setTimeout(r, 1000));
    } catch (error) {
      console.error(
        `[slack-report] Weekly failed for ${account.name}: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  return sent;
}
