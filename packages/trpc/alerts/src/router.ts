import { router, protectedProcedure } from '@adrise/trpc-context'
import { z } from 'zod'
import { eq, desc, sql } from 'drizzle-orm'
import { alertHistory } from '@adrise/infra-d1'
import { alertConfigSchema, DEFAULT_ALERT_CONFIG } from '@adrise/core-alerts'
import type { AlertConfig } from '@adrise/core-alerts'

/**
 * tRPC router for alert configuration (KV) and alert history (D1).
 * @see docs/api.md
 */
export const alertsRouter = router({
  /** Read alert config from KV. Returns defaults if not set. */
  getConfig: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.kv) return DEFAULT_ALERT_CONFIG

      const raw = await ctx.kv.get(`alert-config:${input.accountId}`)
      if (!raw) return DEFAULT_ALERT_CONFIG

      try {
        return alertConfigSchema.parse(JSON.parse(raw))
      } catch {
        return DEFAULT_ALERT_CONFIG
      }
    }),

  /** Update alert config in KV. */
  updateConfig: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        config: alertConfigSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.kv) throw new Error('KV binding not available')

      await ctx.kv.put(
        `alert-config:${input.accountId}`,
        JSON.stringify(input.config),
      )
      return { success: true }
    }),

  /** Read recent alert history from D1. */
  getHistory: protectedProcedure
    .input(
      z.object({
        accountId: z.string(),
        limit: z.number().min(1).max(100).optional().default(20),
      }),
    )
    .query(async ({ ctx, input }) => {
      const rows = await ctx.d1
        .select()
        .from(alertHistory)
        .where(eq(alertHistory.accountId, input.accountId))
        .orderBy(desc(alertHistory.triggeredAt))
        .limit(input.limit)

      return rows.map((r) => ({
        id: r.id,
        alertType: r.alertType,
        severity: r.severity,
        title: r.title,
        description: r.description,
        metadata: r.metadata ? JSON.parse(r.metadata) : null,
        triggeredAt: r.triggeredAt,
        readAt: r.readAt,
      }))
    }),

  /** Mark alert as read. */
  markRead: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .update(alertHistory)
        .set({ readAt: new Date().toISOString() })
        .where(eq(alertHistory.id, input.id))
      return { success: true }
    }),
})
