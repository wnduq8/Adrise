import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);
import {eq, and, sql} from "drizzle-orm";
import {
  metaAdAccounts,
  dailyInsights,
  todaySpend,
  ads,
  adCreatives,
  slackConfig,
  decrypt,
} from "@egnis/infra-d1";
import {
  sendSlackBotMessage,
  formatSlackReport,
  type ReportData,
  type TopCreative,
  type AlertCampaign,
} from "@egnis/infra-slack";
import {alertConfigSchema} from "@egnis/core-alerts";
import type {CollectorDeps} from "@egnis/core-collector";

/** Parse omni_purchase from Meta actions JSON */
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

/** Aggregate insights for a date range at ad level (most reliable) */
async function aggregateKpis(
  d1: CollectorDeps["d1"],
  accountId: string,
  dateStart: string,
  dateEnd: string,
) {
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
    roas: spend > 0 ? revenue / spend : 0,
    cpa: conversions > 0 ? spend / conversions : 0,
  };
}

/** Get top 3 creatives by CTR */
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
    {impressions: number; clicks: number; revenue: number; spend: number}
  >();
  for (const row of rows) {
    const adId = row.adId ?? "";
    if (!adId) continue;
    const existing = adMap.get(adId) ?? {
      impressions: 0,
      clicks: 0,
      revenue: 0,
      spend: 0,
    };
    existing.impressions += row.impressions ?? 0;
    existing.clicks += row.clicks ?? 0;
    existing.spend += row.spend ?? 0;
    existing.revenue += extractActionValue(row.actionValues, "omni_purchase");
    adMap.set(adId, existing);
  }

  // Sort by CTR, take top 3
  const sorted = [...adMap.entries()]
    .filter(([, v]) => v.impressions > 100)
    .map(([adId, v]) => ({
      adId,
      ctr: v.impressions > 0 ? (v.clicks / v.impressions) * 100 : 0,
      roas: v.spend > 0 ? v.revenue / v.spend : 0,
    }))
    .sort((a, b) => b.ctr - a.ctr)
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
    });
  }

  return result;
}

/** Get alert campaigns (spend > 90% or ROAS < 1) */
async function getAlertCampaigns(
  d1: CollectorDeps["d1"],
  accountId: string,
): Promise<AlertCampaign[]> {
  const rows = await d1
    .select()
    .from(todaySpend)
    .where(eq(todaySpend.accountId, accountId));

  const alerts: AlertCampaign[] = [];
  for (const row of rows) {
    const ratio = row.spendRatio ?? 0;
    if (ratio >= 0.9) {
      alerts.push({
        name: row.campaignName ?? row.campaignId,
        reason: `소진율 ${(ratio * 100).toFixed(1)}%`,
      });
    }
  }

  return alerts.slice(0, 5);
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/**
 * Send daily report for all active accounts with enabled alerts.
 * Called by collector cron at KST 09:00.
 */
export async function sendDailyReports(deps: CollectorDeps): Promise<number> {
  // Bot token from D1 (encrypted)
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
    console.log(
      "[slack-report] No bot token configured, skipping all daily reports",
    );
    return 0;
  }

  const botToken = await decrypt(tokenRow.value, tokenRow.iv, encSecret);

  // Channel IDs from D1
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
      // Check alert config (KV — 알림 활성화 여부)
      const config = await deps.kv.get(
        `alert-config:${account.accountId}`,
        alertConfigSchema,
      );
      if (!config) continue;
      if (!config.reportAlerts?.daily) continue;

      // Channel ID from D1
      const channelId = channelMap.get(account.accountId);
      if (!channelId) continue;

      // Aggregate data — 광고 계정의 timezone 기준
      const accountTz = account.timezoneName ?? "Asia/Seoul";
      const now = dayjs().tz(accountTz);
      const yesterday = now.subtract(1, "day").format("YYYY-MM-DD");
      const dayBefore = now.subtract(2, "day").format("YYYY-MM-DD");

      const current = await aggregateKpis(
        deps.d1,
        account.accountId,
        yesterday,
        yesterday,
      );
      const previous = await aggregateKpis(
        deps.d1,
        account.accountId,
        dayBefore,
        dayBefore,
      );
      const topCreatives = await getTopCreatives(
        deps.d1,
        account.accountId,
        yesterday,
        yesterday,
      );
      const alertCampaigns = await getAlertCampaigns(
        deps.d1,
        account.accountId,
      );

      const d = dayjs(yesterday);
      const reportData: ReportData = {
        accountName: account.name,
        period: `${d.format("YYYY.MM.DD")} (${WEEKDAYS[d.day()]})`,
        periodLabel: "일일 성과 리포트",
        current,
        previous,
        topCreatives,
        alertCampaigns,
      };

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

      // Sleep between accounts to avoid rate limits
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
    console.log(
      "[slack-report] No bot token configured, skipping all weekly reports",
    );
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

      // This week = last Monday to Sunday — 광고 계정 timezone 기준
      const accountTz = account.timezoneName ?? "Asia/Seoul";
      const lastSunday = dayjs().tz(accountTz).subtract(1, "day");
      const lastMonday = lastSunday.subtract(6, "day");
      const prevSunday = lastMonday.subtract(1, "day");
      const prevMonday = prevSunday.subtract(6, "day");

      const current = await aggregateKpis(
        deps.d1,
        account.accountId,
        lastMonday.format("YYYY-MM-DD"),
        lastSunday.format("YYYY-MM-DD"),
      );
      const previous = await aggregateKpis(
        deps.d1,
        account.accountId,
        prevMonday.format("YYYY-MM-DD"),
        prevSunday.format("YYYY-MM-DD"),
      );
      const topCreatives = await getTopCreatives(
        deps.d1,
        account.accountId,
        lastMonday.format("YYYY-MM-DD"),
        lastSunday.format("YYYY-MM-DD"),
      );
      const alertCampaigns = await getAlertCampaigns(
        deps.d1,
        account.accountId,
      );

      const reportData: ReportData = {
        accountName: account.name,
        period: `${lastMonday.format("YYYY.MM.DD")} ~ ${lastSunday.format("YYYY.MM.DD")}`,
        periodLabel: "주간 성과 리포트",
        current,
        previous,
        topCreatives,
        alertCampaigns,
      };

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
