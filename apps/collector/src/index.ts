import {kstNow} from "@egnis/core-datetime";
import {eq} from "drizzle-orm";
import {envSchema} from "./env";
import {createD1Client, metaAdAccounts} from "@egnis/infra-d1";
import {createKVClient} from "@egnis/infra-kv";
import {sendItSlackMessage} from "@egnis/infra-slack";
import type {JobResult, AccountResult} from "@egnis/core-collector";
import {
  accountDiscoverJob,
  realtimeInsightsFetchJob,
  todaySpendFetchJob,
  todaySpendResetJob,
  sendDailyReports,
  sendWeeklyReports,
  checkBudgetAlerts,
  checkPerformanceAlerts,
} from "@egnis/core-meta-ads";

// Workflow 클래스 export (wrangler가 인식)
export {MetaAccountWorkflow} from "./workflow";
export {R2CacheWorkflow} from "./r2-cache-workflow";

/**
 * Collector Worker — Orchestrator.
 * 크론 트리거 시 계정별 Workflow 인스턴스를 생성하여 독립 수집.
 * today-spend는 가벼우므로 현행 크론에서 직접 실행.
 * @see docs/api.md
 */
export default {
  async fetch(request: Request, rawEnv: unknown): Promise<Response> {
    const url = new URL(request.url);

    // POST /backfill/:accountId — 계정 추가 시 30일 백필 Workflow 트리거
    if (request.method === "POST" && url.pathname.startsWith("/backfill/")) {
      const accountId = url.pathname.split("/backfill/")[1];
      if (!accountId) {
        return Response.json({error: "Missing accountId"}, {status: 400});
      }

      const env = envSchema.parse(rawEnv);
      const d1 = createD1Client(env.DB);
      const id = `backfill-${accountId}-${kstNow().format("YYYY-MM-DD-HHmmss")}`;

      // 계정 이름 조회
      const accountRow = await d1
        .select({name: metaAdAccounts.name})
        .from(metaAdAccounts)
        .where(eq(metaAdAccounts.accountId, accountId))
        .limit(1);
      const accountLabel = accountRow[0]?.name
        ? `${accountRow[0].name}(\`${accountId}\`)`
        : `\`${accountId}\``;

      try {
        await (env as any).META_ACCOUNT_WORKFLOW.create({
          id,
          params: {accountId, backfill: true},
        });

        await sendItSlackMessage({
          text: `[Collector] *Backfill Workflow* 시작`,
          attachments: [
            {
              color: "#439fe0",
              fields: [
                {title: "계정", value: accountLabel, short: true},
                {title: "Workflow ID", value: id, short: false},
              ],
              footer: `egnis-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            },
          ],
        });

        return Response.json({status: "started", workflowId: id, accountId});
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);

        await sendItSlackMessage({
          text: `[Collector] *Backfill Workflow* 생성 실패`,
          attachments: [
            {
              color: "#e01e5a",
              fields: [
                {title: "계정", value: accountLabel, short: true},
                {title: "Error", value: msg, short: false},
              ],
              footer: `egnis-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            },
          ],
        });

        return Response.json({error: msg}, {status: 500});
      }
    }

    // POST /cache-assets/:accountId — 미디어 에셋 R2 캐싱 수동 트리거
    if (request.method === "POST" && url.pathname.startsWith("/cache-assets/")) {
      const accountId = url.pathname.split("/cache-assets/")[1];
      if (!accountId) {
        return Response.json({error: "Missing accountId"}, {status: 400});
      }

      const env = envSchema.parse(rawEnv);
      const id = `r2-cache-${accountId}-${kstNow().format("YYYY-MM-DD-HHmmss")}`;

      try {
        await (env as any).R2_CACHE_WORKFLOW.create({
          id,
          params: {accountId, immediate: true},
        });
        return Response.json({status: "started", workflowId: id, accountId});
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        return Response.json({error: msg}, {status: 500});
      }
    }

    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        worker: "egnis-marketing-collector",
        timestamp: new Date().toISOString(),
        architecture: "workflows",
        cronJobs: ["account-discover", "realtime-insights", "today-spend", "today-spend-reset"],
        workflow: "meta-account-workflow",
        workflowSteps: [
          "account-sync",
          "ad-objects-sync",
          "video-sync",
          "insights-fetch",
          "breakdowns-fetch",
        ],
      });
    }

    return new Response("Not Found", {status: 404});
  },

  async scheduled(
    event: ScheduledEvent,
    rawEnv: unknown,
    ctx: ExecutionContext,
  ): Promise<void> {
    const env = envSchema.parse(rawEnv);
    const d1 = createD1Client(env.DB);
    const kv = createKVClient(env.KV);
    const envMap = {
      META_ACCESS_TOKEN: env.META_ACCESS_TOKEN,
      META_API_VERSION: env.META_API_VERSION,
      META_API_BASE_URL: env.META_API_BASE_URL,
      ENCRYPTION_SECRET: env.ENCRYPTION_SECRET,
    };

    /** 계정별 결과를 Slack 필드 문자열로 변환. */
    const formatAccounts = (accounts: AccountResult[]) => {
      if (accounts.length === 0) return "";
      const label = (a: AccountResult) =>
        a.accountName ? `${a.accountName}(\`${a.accountId}\`)` : `\`${a.accountId}\``;
      return accounts
        .map((a) => {
          if (a.status === "ok") return `${label(a)} ${a.records}건`;
          if (a.status === "skipped") return `${label(a)} skip (dedup)`;
          return `${label(a)} *실패* — ${a.error}`;
        })
        .join("\n");
    };

    /** Job 실행 + 계정별 상세 Slack 알림 래퍼. */
    const runWithSlack = async (
      jobName: string,
      fn: () => Promise<JobResult>,
    ) => {
      const start = Date.now();
      try {
        const result = await fn();
        const elapsed = ((Date.now() - start) / 1000).toFixed(1);
        const failed = result.accounts?.filter((a) => a.status === "failed") ?? [];
        const hasFailure = failed.length > 0;

        await sendItSlackMessage({
          text: `[Collector] *${jobName}* ${hasFailure ? "일부 실패" : "완료"}`,
          attachments: [
            {
              color: hasFailure ? "#e8a230" : "#36a64f",
              fields: [
                {title: "Records", value: `${result.recordsProcessed}`, short: true},
                {title: "Duration", value: `${elapsed}s`, short: true},
                ...(result.accounts && result.accounts.length > 0
                  ? [{title: "계정별 결과", value: formatAccounts(result.accounts), short: false}]
                  : []),
              ],
              footer: `egnis-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            },
          ],
        });
        return result;
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        const elapsed = ((Date.now() - start) / 1000).toFixed(1);
        await sendItSlackMessage({
          text: `[Collector] *${jobName}* 실패`,
          attachments: [
            {
              color: "#e01e5a",
              fields: [
                {title: "Error", value: msg, short: false},
                {title: "Duration", value: `${elapsed}s`, short: true},
              ],
              footer: `egnis-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            },
          ],
        });
        throw error;
      }
    };

    switch (event.cron) {
      case "0 21 * * *": {
        // 1. account-discover: 전체 계정 등록 (Workflow 이전에 실행)
        await accountDiscoverJob.execute({d1, kv, env: envMap});

        // 2. 활성 계정별 Workflow 인스턴스 생성
        const accounts = await d1
          .select({accountId: metaAdAccounts.accountId, name: metaAdAccounts.name})
          .from(metaAdAccounts)
          .where(eq(metaAdAccounts.isActive, true));

        const today = kstNow().format("YYYY-MM-DD");
        const created: string[] = [];
        const failed: string[] = [];

        for (const {accountId, name} of accounts) {
          const lbl = name ? `${name}(${accountId})` : accountId;
          try {
            await (env as any).META_ACCOUNT_WORKFLOW.create({
              id: `${accountId}-${today}`,
              params: {accountId},
            });
            console.log(
              `[orchestrator] Workflow created for account ${accountId}`,
            );
            created.push(lbl);
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            console.error(
              `[orchestrator] Failed to create workflow for ${accountId}: ${msg}`,
            );
            failed.push(`${lbl}: ${msg}`);
          }
        }

        // 3. R2 캐시 Workflow 생성 (30분 대기 후 미캐싱 에셋 업로드)
        for (const {accountId} of accounts) {
          try {
            await (env as any).R2_CACHE_WORKFLOW.create({
              id: `r2-cache-${accountId}-${today}`,
              params: {accountId},
            });
          } catch (error) {
            console.error(`[orchestrator] R2 cache workflow failed for ${accountId}: ${error}`);
          }
        }

        await sendItSlackMessage({
          text: `[Collector] *Daily Workflow* 시작`,
          attachments: [
            {
              color: failed.length > 0 ? "#e8a230" : "#36a64f",
              fields: [
                {title: "Accounts", value: `${accounts.length}`, short: true},
                {title: "Failed", value: `${failed.length}`, short: true},
                ...(created.length > 0
                  ? [{title: "시작된 계정", value: created.join("\n"), short: false}]
                  : []),
                ...(failed.length > 0
                  ? [{title: "실패 계정", value: failed.join("\n"), short: false}]
                  : []),
              ],
              footer: `egnis-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            },
          ],
        });
        break;
      }

      case "*/30 * * * *": {
        ctx.waitUntil(
          runWithSlack("Realtime Insights", () =>
            realtimeInsightsFetchJob.execute({d1, kv, env: envMap}),
          ),
        );
        break;
      }

      case "*/15 * * * *": {
        ctx.waitUntil(
          (async () => {
            await runWithSlack("Today Spend", () =>
              todaySpendFetchJob.execute({d1, kv, env: envMap}),
            );
            // Budget alerts: today_spend 갱신 후 소진율 체크
            const budgetSent = await checkBudgetAlerts({d1, kv, env: envMap});
            if (budgetSent > 0) {
              console.log(`[budget-alerts] ${budgetSent} alerts sent`);
            }
          })(),
        );
        break;
      }

      case "5 15 * * *": {
        ctx.waitUntil(
          runWithSlack("Today Spend Reset", () =>
            todaySpendResetJob.execute({d1, kv, env: envMap}),
          ),
        );
        break;
      }

      case "0 0 * * *": {
        // KST 09:00 — Daily report + Weekly report (Monday only)
        const isMonday = kstNow().day() === 1
        ctx.waitUntil(
          (async () => {
            const dailySent = await sendDailyReports({ d1, kv, env: envMap })
            console.log(`[slack-report] Daily reports sent: ${dailySent}`)

            if (isMonday) {
              const weeklySent = await sendWeeklyReports({ d1, kv, env: envMap })
              console.log(`[slack-report] Weekly reports sent: ${weeklySent}`)
            }
          })(),
        )
        break
      }

      case "0 * * * *": {
        // 매 정시 — 성과 이상감지 (전일 대비)
        ctx.waitUntil(
          (async () => {
            const perfSent = await checkPerformanceAlerts({ d1, kv, env: envMap })
            if (perfSent > 0) {
              console.log(`[perf-alerts] ${perfSent} alerts sent`)
            }
          })(),
        )
        break
      }

      default:
        console.log(`[orchestrator] Unknown cron: ${event.cron}`);
    }
  },
};
