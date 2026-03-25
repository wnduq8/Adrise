import { Hono } from 'hono'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'
import { appRouter } from './trpc/app-router'

/**
 * Custom server entry point.
 * Hono handles /api/trpc/* routes; TanStack Start handles SSR for everything else.
 */
const startHandler = createStartHandler(defaultStreamHandler)

const app = new Hono()

app.all('/api/trpc/*', (c) => {
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({}),
  })
})

app.all('*', (c) => {
  return startHandler(c.req.raw)
})

export default {
  fetch: app.fetch,
}
