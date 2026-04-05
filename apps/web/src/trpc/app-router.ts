import { router } from '@adrise/trpc-context'
import { greetingRouter } from '@adrise/trpc-greeting'
import { dashboardRouter } from '@adrise/trpc-dashboard'
import { campaignsRouter } from '@adrise/trpc-campaigns'
import { creativesRouter } from '@adrise/trpc-creatives'
import { breakdownsRouter } from '@adrise/trpc-breakdowns'
import { reportsRouter } from '@adrise/trpc-reports'
import { settingsRouter } from '@adrise/trpc-settings'
import { alertsRouter } from '@adrise/trpc-alerts'
import { usersRouter } from '@adrise/trpc-users'
import { competitorsRouter } from '@adrise/trpc-competitors'
import { creditsRouter } from '@adrise/trpc-credits'
import { analysisRouter } from '@adrise/trpc-analysis'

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
  credits: creditsRouter,
  analysis: analysisRouter,
})

export type AppRouter = typeof appRouter
