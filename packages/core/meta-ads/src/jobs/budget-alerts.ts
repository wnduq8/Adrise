import {z} from "zod";
import {eq, and, inArray} from "drizzle-orm";
import {
  metaAdAccounts,
  todaySpend,
  alertHistory,
  slackConfig,
  decrypt,
} from "@adrise/infra-d1";
import {
  sendSlackBotMessage,
  formatBudgetAlert,
  type BudgetAlertItem,
} from "@adrise/infra-slack";
import {alertConfigSchema} from "@adrise/core-alerts";
import type {CollectorDeps} from "@adrise/core-collector";

/** Threshold config: KV field name → spend ratio threshold. */
const THRESHOLDS = [
  {field: "spend100" as const, ratio: 1.0, severity: "critical" as const},
  {field: "spend90" as const, ratio: 0.9, severity: "warning" as const},
  {field: "spend70" as const, ratio: 0.7, severity: "warning" as const},
] as const;

/**
 * Check budget spend alerts for all active accounts.
 * Called every 15 minutes after today_spend refresh.
 */
export async function checkBudgetAlerts(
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

  // 전체 active 계정의 todaySpend를 한번에 조회 (N 쿼리 → 1 쿼리)
  const accountIds = accounts.map((a) => a.accountId);
  const allSpendRows = accountIds.length > 0
    ? await deps.d1.select().from(todaySpend).where(inArray(todaySpend.accountId, accountIds))
    : [];
  const spendByAccount = new Map<string, typeof allSpendRows>();
  for (const row of allSpendRows) {
    const arr = spendByAccount.get(row.accountId) ?? [];
    arr.push(row);
    spendByAccount.set(row.accountId, arr);
  }

  let sent = 0;

  for (const account of accounts) {
    try {
      const config = await deps.kv.get(
        `alert-config:${account.accountId}`,
        alertConfigSchema,
      );
      if (!config) continue;
      const ba = config.budgetAlerts ?? {};
      if (!ba.spend70 && !ba.spend90 && !ba.spend100) continue;

      const channelId = channelMap.get(account.accountId);
      if (!channelId) continue;

      const spendRows = spendByAccount.get(account.accountId) ?? [];

      const alertItems: BudgetAlertItem[] = [];

      for (const row of spendRows) {
        const ratio = row.spendRatio ?? 0;
        const spend = row.spend ?? 0;
        const budget = row.dailyBudget ?? 0;
        if (ratio <= 0 || budget <= 0) continue;

        // Check each threshold (highest first)
        for (const t of THRESHOLDS) {
          if (!ba[t.field]) continue;
          if (ratio < t.ratio) continue;

          // Dedup: skip if already alerted in last 24h
          const dedupKey = `budget-alert:${account.accountId}:${row.campaignId}:${t.field}`;
          const existing = await deps.kv.get(dedupKey, z.boolean());
          if (existing !== null) break; // Already sent for this threshold or higher

          alertItems.push({
            campaignName: row.campaignName ?? row.campaignId,
            spendRatio: ratio,
            spend,
            dailyBudget: budget,
            threshold: t.ratio * 100,
          });

          // Record dedup
          await deps.kv.set(dedupKey, true, {ttl: 86400});

          // Record alert history
          await deps.d1.insert(alertHistory).values({
            accountId: account.accountId,
            alertType: `budget_${t.field}`,
            severity: t.severity,
            title: `예산 소진 ${(t.ratio * 100).toFixed(0)}% 도달`,
            description: `${row.campaignName ?? row.campaignId} — 소진율 ${(ratio * 100).toFixed(1)}%`,
            metadata: JSON.stringify({
              campaignId: row.campaignId,
              campaignName: row.campaignName,
              spendRatio: ratio,
              spend,
              dailyBudget: budget,
            }),
            triggeredAt: new Date().toISOString(),
          });

          break; // Only alert on highest matching threshold per campaign
        }
      }

      if (alertItems.length === 0) continue;

      const message = formatBudgetAlert(account.name, alertItems);
      const result = await sendSlackBotMessage(botToken, channelId, message);

      if (!result.ok) {
        console.error(
          `[budget-alerts] Slack error for ${account.name}: ${result.error}`,
        );
        continue;
      }

      sent += alertItems.length;
      console.log(
        `[budget-alerts] ${alertItems.length} alerts sent for ${account.name}`,
      );
    } catch (error) {
      console.error(
        `[budget-alerts] Failed for ${account.name}: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  return sent;
}
