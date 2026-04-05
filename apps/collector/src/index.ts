import {kstNow} from "@adrise/core-datetime";
import {eq, lt} from "drizzle-orm";
import {envSchema} from "./env";
import {createD1Client, metaAdAccounts, dailyInsightsBreakdowns} from "@adrise/infra-d1";
import {createKVClient} from "@adrise/infra-kv";
import {sendItSlackMessage} from "@adrise/infra-slack";
import type {JobResult, AccountResult} from "@adrise/core-collector";
import {
  accountDiscoverJob,
  realtimeInsightsFetchJob,
  todaySpendFetchJob,
  todaySpendResetJob,
  sendDailyReports,
  sendWeeklyReports,
  checkBudgetAlerts,
  checkPerformanceAlerts,
} from "@adrise/core-meta-ads";

// Workflow 클래스 export (wrangler가 인식)
export {MetaAccountWorkflow} from "./workflow";
export {R2CacheWorkflow} from "./r2-cache-workflow";
export {CompetitorAdWorkflow} from "./competitor-workflow";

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

        // 백필 완료 후 R2 캐싱 자동 트리거 (30분 대기 후 실행)
        const r2Id = `r2-cache-backfill-${accountId}-${kstNow().format("YYYY-MM-DD-HHmmss")}`;
        try {
          await (env as any).R2_CACHE_WORKFLOW.create({
            id: r2Id,
            params: {accountId},
          });
        } catch {
          console.error(`[backfill] R2 cache workflow creation failed for ${accountId}`);
        }

        return Response.json({status: "started", workflowId: id, r2CacheWorkflowId: r2Id, accountId});
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        const stack = error instanceof Error ? error.stack?.slice(0, 500) ?? '' : '';

        await sendItSlackMessage(env.IT_SLACK_WEBHOOK_URL, {
          text: `[Collector] *Backfill Workflow* 생성 실패`,
          attachments: [
            {
              color: "#e01e5a",
              fields: [
                {title: "계정", value: accountLabel, short: true},
                {title: "Error", value: msg, short: false},
                ...(stack ? [{title: "Stack Trace", value: `\`\`\`${stack}\`\`\``, short: false}] : []),
              ],
              footer: `adrise-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            },
          ],
        });

        return Response.json({error: msg}, {status: 500});
      }
    }

    // POST /competitor-collect/:brandId — 특정 브랜드 1개 즉시 수집
    // Workflow ID에 날짜만 포함 → 같은 날 중복 실행 방지
    if (request.method === "POST" && url.pathname.startsWith("/competitor-collect/")) {
      const brandId = parseInt(url.pathname.split("/competitor-collect/")[1]);
      if (!brandId || isNaN(brandId)) {
        return Response.json({error: "Invalid brandId"}, {status: 400});
      }

      const env = envSchema.parse(rawEnv);
      const id = `competitor-brand-${brandId}-${kstNow().format("YYYY-MM-DD")}`;

      try {
        await (env as any).COMPETITOR_AD_WORKFLOW.create({
          id,
          params: {brandId},
        });
        return Response.json({status: "started", workflowId: id, brandId});
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        // Workflow ID 중복 → 이미 수집 중
        if (msg.includes('already exists') || msg.includes('unique') || msg.includes('409')) {
          return Response.json({error: "already_running", message: "해당 브랜드가 이미 수집 중입니다."}, {status: 409});
        }
        return Response.json({error: msg}, {status: 500});
      }
    }

    // POST /competitor-backfill — 경쟁사 광고 전체 수집 (백필)
    if (request.method === "POST" && url.pathname === "/competitor-backfill") {
      const env = envSchema.parse(rawEnv);
      const id = `competitor-backfill-${kstNow().format("YYYY-MM-DD")}`;

      try {
        await (env as any).COMPETITOR_AD_WORKFLOW.create({
          id,
          params: {backfill: true},
        });
        return Response.json({status: "started", workflowId: id});
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        if (msg.includes('already exists') || msg.includes('unique') || msg.includes('409')) {
          return Response.json({error: "already_running", message: "이미 백필이 진행 중입니다."}, {status: 409});
        }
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
        worker: "adrise-marketing-collector",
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

    /** Job 실행 + 실패 시에만 Slack 알림. */
    const runWithSlack = async (
      jobName: string,
      fn: () => Promise<JobResult>,
    ) => {
      const start = Date.now();
      try {
        const result = await fn();
        const failed = result.accounts?.filter((a) => a.status === "failed") ?? [];

        // 일부 실패 시에만 알림
        if (failed.length > 0) {
          const elapsed = ((Date.now() - start) / 1000).toFixed(1);
          await sendItSlackMessage(env.IT_SLACK_WEBHOOK_URL, {
            text: `[Collector] *${jobName}* 일부 실패`,
            attachments: [
              {
                color: "#e8a230",
                fields: [
                  {title: "Records", value: `${result.recordsProcessed}`, short: true},
                  {title: "Duration", value: `${elapsed}s`, short: true},
                  {title: "계정별 결과", value: formatAccounts(result.accounts!), short: false},
                ],
                footer: `adrise-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
              },
            ],
          });
        }
        return result;
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        const stack = error instanceof Error ? error.stack?.slice(0, 500) ?? '' : '';
        const elapsed = ((Date.now() - start) / 1000).toFixed(1);
        await sendItSlackMessage(env.IT_SLACK_WEBHOOK_URL, {
          text: `[Collector] *${jobName}* 실패`,
          attachments: [
            {
              color: "#e01e5a",
              fields: [
                {title: "Error", value: msg, short: false},
                ...(stack ? [{title: "Stack Trace", value: `\`\`\`${stack}\`\`\``, short: false}] : []),
                {title: "Duration", value: `${elapsed}s`, short: true},
              ],
              footer: `adrise-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            },
          ],
        });
        // Slack 알림 발송 후 조용히 종료 (ctx.waitUntil 내 unhandled rejection 방지)
      }
    };

    switch (event.cron) {
      case "0 21 * * *": {
        // 1. account-discover: 전체 계정 등록 (Workflow 이전에 실행)
        await accountDiscoverJob.execute({d1, kv, env: envMap});

        // 2. 활성 계정 조회
        const accounts = await d1
          .select({accountId: metaAdAccounts.accountId, name: metaAdAccounts.name})
          .from(metaAdAccounts)
          .where(eq(metaAdAccounts.isActive, true));

        const today = kstNow().format("YYYY-MM-DD");
        const accountIds = accounts.map((a) => a.accountId);

        // 3. 전체 계정을 1개 Workflow에서 순차 처리 (rate limit 방지)
        try {
          await (env as any).META_ACCOUNT_WORKFLOW.create({
            id: `daily-${today}`,
            params: {accountIds},
          });
          console.log(`[orchestrator] Daily Workflow created for ${accountIds.length} accounts`);
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error);
          const stack = error instanceof Error ? error.stack?.slice(0, 500) ?? '' : '';
          console.error(`[orchestrator] Daily Workflow creation failed: ${msg}`);
          await sendItSlackMessage(env.IT_SLACK_WEBHOOK_URL, {
            text: `[Collector] *Daily Workflow* 생성 실패`,
            attachments: [{
              color: "#e01e5a",
              fields: [
                {title: "Accounts", value: `${accountIds.length}`, short: true},
                {title: "Error", value: msg, short: false},
                ...(stack ? [{title: "Stack Trace", value: `\`\`\`${stack}\`\`\``, short: false}] : []),
              ],
              footer: `adrise-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            }],
          });
        }

        // 4. R2 캐시 Workflow 1개 (30분 대기 후 전체 계정 순차 캐싱)
        try {
          await (env as any).R2_CACHE_WORKFLOW.create({
            id: `r2-cache-${today}`,
            params: {accountIds},
          });
        } catch (error) {
          console.error(`[orchestrator] R2 cache workflow creation failed: ${error}`);
        }

        // 5. 경쟁사 광고 수집 Workflow
        try {
          await (env as any).COMPETITOR_AD_WORKFLOW.create({
            id: `competitor-daily-${today}`,
            params: {},
          });
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error);
          console.error(`[orchestrator] Competitor Workflow creation failed: ${msg}`);
          await sendItSlackMessage(env.IT_SLACK_WEBHOOK_URL, {
            text: `[Collector] *Competitor Workflow* 생성 실패`,
            attachments: [{
              color: "#e01e5a",
              fields: [
                {title: "Error", value: msg, short: false},
              ],
              footer: `adrise-collector | ${kstNow().format("YYYY-MM-DD HH:mm:ss")}`,
            }],
          });
        }
        break;
      }

      case "10,40 * * * *": {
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

      case "20 * * * *": {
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

      case "10 15 * * *": {
        // KST 00:10 — 90일 이전 breakdowns 자동 정리
        ctx.waitUntil(
          runWithSlack("Breakdowns Cleanup (90d)", async () => {
            const cutoff = kstNow().subtract(90, 'day').format('YYYY-MM-DD')
            const result = await d1.delete(dailyInsightsBreakdowns)
              .where(lt(dailyInsightsBreakdowns.dateStart, cutoff))
            console.log(`[cleanup] Deleted breakdowns before ${cutoff}`)
            return { success: true, recordsProcessed: 0 }
          }),
        )
        break
      }

      default:
        console.log(`[orchestrator] Unknown cron: ${event.cron}`);
    }
  },
};
