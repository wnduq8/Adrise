import { Hono } from 'hono'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'
import { createD1Client } from '@egnis/infra-d1'
import { appRouter } from './trpc/app-router'

/**
 * Custom server entry point.
 * Hono handles /api/trpc/* routes; TanStack Start handles SSR for everything else.
 * D1 and KV bindings are injected into tRPC context from Cloudflare Worker env.
 */
const startHandler = createStartHandler(defaultStreamHandler)

type Bindings = {
  DB: D1Database
  KV: KVNamespace
}

const app = new Hono<{ Bindings: Bindings }>()

app.all('/api/trpc/*', (c) => {
  const d1 = createD1Client(c.env.DB)

  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({ d1, kv: c.env.KV }),
  })
})

app.all('*', (c) => {
  return startHandler(c.req.raw)
})

export default {
  fetch: app.fetch,
}
