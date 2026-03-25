import { envSchema } from './env'
import { createD1Client } from '@egnis/infra-d1'
import { createKVClient } from '@egnis/infra-kv'
import { createDispatcher } from '@egnis/core-collector'
import {
  accountDiscoverJob,
  accountSyncJob,
  adObjectsSyncJob,
  videoSyncJob,
  insightsFetchJob,
  breakdownsFetchJob,
  todaySpendFetchJob,
  todaySpendResetJob,
} from '@egnis/core-meta-ads'

/**
 * Collector Worker entry point.
 * @see docs/api.md
 */
const dispatcher = createDispatcher([
  accountDiscoverJob,
  accountSyncJob,
  adObjectsSyncJob,
  videoSyncJob,
  insightsFetchJob,
  breakdownsFetchJob,
  todaySpendFetchJob,
  todaySpendResetJob,
])

export default {
  async fetch(request: Request, rawEnv: unknown): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/health') {
      return Response.json({
        status: 'ok',
        worker: 'egnis-collector',
        timestamp: new Date().toISOString(),
        jobs: dispatcher.getJobNames(),
      })
    }

    return new Response('Not Found', { status: 404 })
  },

  async scheduled(
    event: ScheduledEvent,
    rawEnv: unknown,
    ctx: ExecutionContext,
  ): Promise<void> {
    const env = envSchema.parse(rawEnv)
    const d1 = createD1Client(env.DB)
    const kv = createKVClient(env.KV)

    ctx.waitUntil(
      dispatcher.dispatch(event.cron, {
        d1,
        kv,
        env: {
          META_ACCESS_TOKEN: env.META_ACCESS_TOKEN,
          META_API_VERSION: env.META_API_VERSION,
          META_API_BASE_URL: env.META_API_BASE_URL,
        },
      }),
    )
  },
}
