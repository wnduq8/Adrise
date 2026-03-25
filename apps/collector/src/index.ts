import dayjs from "dayjs";
import {eq} from "drizzle-orm";
import {envSchema} from "./env";
import {createD1Client, metaAdAccounts} from "@egnis/infra-d1";
import {createKVClient} from "@egnis/infra-kv";
import {
  accountDiscoverJob,
  todaySpendFetchJob,
  todaySpendResetJob,
} from "@egnis/core-meta-ads";

// Workflow 클래스 export (wrangler가 인식)
export {MetaAccountWorkflow} from "./workflow";

/**
 * Collector Worker — Orchestrator.
 * 크론 트리거 시 계정별 Workflow 인스턴스를 생성하여 독립 수집.
 * today-spend는 가벼우므로 현행 크론에서 직접 실행.
 * @see docs/api.md
 */
export default {
  async fetch(request: Request, rawEnv: unknown): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        status: "ok",
        worker: "egnis-marketing-collector",
        timestamp: new Date().toISOString(),
        architecture: "workflows",
        cronJobs: ["account-discover", "today-spend", "today-spend-reset"],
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
    };

    switch (event.cron) {
      case "0 18 * * *": {
        // 1. account-discover: 전체 계정 등록 (Workflow 이전에 실행)
        await accountDiscoverJob.execute({d1, kv, env: envMap});

        // 2. 활성 계정별 Workflow 인스턴스 생성
        const accounts = await d1
          .select({accountId: metaAdAccounts.accountId})
          .from(metaAdAccounts)
          .where(eq(metaAdAccounts.isActive, true));

        const today = dayjs().format("YYYY-MM-DD");

        for (const {accountId} of accounts) {
          try {
            await (env as any).META_ACCOUNT_WORKFLOW.create({
              id: `${accountId}-${today}`,
              params: {accountId},
            });
            console.log(
              `[orchestrator] Workflow created for account ${accountId}`,
            );
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            console.error(
              `[orchestrator] Failed to create workflow for ${accountId}: ${msg}`,
            );
          }
        }

        console.log(
          `[orchestrator] ${accounts.length} workflow instances created`,
        );
        break;
      }

      case "*/15 * * * *": {
        // today-spend: 현행 유지 (가벼움)
        ctx.waitUntil(todaySpendFetchJob.execute({d1, kv, env: envMap}));
        break;
      }

      case "5 15 * * *": {
        // today-spend-reset: 현행 유지
        ctx.waitUntil(todaySpendResetJob.execute({d1, kv, env: envMap}));
        break;
      }

      default:
        console.log(`[orchestrator] Unknown cron: ${event.cron}`);
    }
  },
};
