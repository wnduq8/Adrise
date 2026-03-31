import { router } from '@egnis/trpc-context'
import { greetingRouter } from '@egnis/trpc-greeting'
import { dashboardRouter } from '@egnis/trpc-dashboard'
import { campaignsRouter } from '@egnis/trpc-campaigns'
import { creativesRouter } from '@egnis/trpc-creatives'
import { breakdownsRouter } from '@egnis/trpc-breakdowns'
import { reportsRouter } from '@egnis/trpc-reports'
import { settingsRouter } from '@egnis/trpc-settings'
import { alertsRouter } from '@egnis/trpc-alerts'
import { usersRouter } from '@egnis/trpc-users'
import { competitorsRouter } from '@egnis/trpc-competitors'

/**
 * Root tRPC application router.
 * Assembles routers from packages — no business logic here.
 */
export const appRouter = router({
  greeting: greetingRouter,
  dashboard: dashboardRouter,
  campaigns: campaignsRouter,
  creatives: creativesRouter,
  breakdowns: breakdownsRouter,
  reports: reportsRouter,
  settings: settingsRouter,
  alerts: alertsRouter,
  users: usersRouter,
  competitors: competitorsRouter,
})

export type AppRouter = typeof appRouter
