import { z } from 'zod'
import { eq, and, sql, desc } from 'drizzle-orm'
import { competitorBrands, competitorAds } from '@egnis/infra-d1'
import { router, protectedProcedure } from '@egnis/trpc-context'

export const competitorsRouter = router({

  // ── 브랜드 관리 ──

  listBrands: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.d1
        .select()
        .from(competitorBrands)
        .where(eq(competitorBrands.accountId, input.accountId))
        .orderBy(competitorBrands.displayName)
    }),

  addBrand: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      keyword: z.string().min(1).max(100),
      pageId: z.string().optional(),
      displayName: z.string().min(1).max(100),
      country: z.string().default('KR'),
      maxResults: z.number().min(1).max(200).default(200),
      sortBy: z.enum(['relevancy_monthly_grouped', 'total_impressions']).default('relevancy_monthly_grouped'),
      mediaType: z.enum(['all', 'image', 'meme', 'video', 'none']).default('all'),
      activeStatus: z.enum(['all', 'active', 'inactive']).default('active'),
      startDateMin: z.string().optional(),
      startDateMax: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await ctx.d1.insert(competitorBrands).values({
        accountId: input.accountId,
        keyword: input.keyword,
        pageId: input.pageId ?? null,
        displayName: input.displayName,
        country: input.country,
        maxResults: input.maxResults,
        sortBy: input.sortBy,
        mediaType: input.mediaType,
        activeStatus: input.activeStatus,
        startDateMin: input.startDateMin ?? null,
        startDateMax: input.startDateMax ?? null,
      })
      return result
    }),

  updateBrand: protectedProcedure
    .input(z.object({
      id: z.number(),
      keyword: z.string().min(1).max(100).optional(),
      pageId: z.string().nullable().optional(),
      displayName: z.string().min(1).max(100).optional(),
      country: z.string().optional(),
      maxResults: z.number().min(1).max(200).optional(),
      sortBy: z.enum(['relevancy_monthly_grouped', 'total_impressions']).optional(),
      mediaType: z.enum(['all', 'image', 'meme', 'video', 'none']).optional(),
      activeStatus: z.enum(['all', 'active', 'inactive']).optional(),
      startDateMin: z.string().nullable().optional(),
      startDateMax: z.string().nullable().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input
      const set: Record<string, unknown> = { updatedAt: new Date().toISOString() }
      if (updates.keyword !== undefined) set.keyword = updates.keyword
      if (updates.pageId !== undefined) set.pageId = updates.pageId
      if (updates.displayName !== undefined) set.displayName = updates.displayName
      if (updates.country !== undefined) set.country = updates.country
      if (updates.maxResults !== undefined) set.maxResults = updates.maxResults
      if (updates.sortBy !== undefined) set.sortBy = updates.sortBy
      if (updates.mediaType !== undefined) set.mediaType = updates.mediaType
      if (updates.activeStatus !== undefined) set.activeStatus = updates.activeStatus
      if (updates.startDateMin !== undefined) set.startDateMin = updates.startDateMin
      if (updates.startDateMax !== undefined) set.startDateMax = updates.startDateMax
      if (updates.isActive !== undefined) set.isActive = updates.isActive

      await ctx.d1
        .update(competitorBrands)
        .set(set)
        .where(eq(competitorBrands.id, id))
    }),

  deleteBrand: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.d1.delete(competitorAds).where(eq(competitorAds.brandId, input.id))
      await ctx.d1.delete(competitorBrands).where(eq(competitorBrands.id, input.id))
    }),

  // ── 광고 조회 ──

  listAds: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      brandId: z.number().optional(),
      mediaType: z.enum(['all', 'image', 'video', 'carousel', 'text']).default('all'),
      activeOnly: z.boolean().default(true),
      dateStart: z.string().optional(),
      dateEnd: z.string().optional(),
      search: z.string().optional(),
      limit: z.number().min(1).max(100).default(30),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const conditions = [eq(competitorAds.accountId, input.accountId)]

      if (input.brandId) conditions.push(eq(competitorAds.brandId, input.brandId))
      if (input.mediaType !== 'all') conditions.push(eq(competitorAds.mediaType, input.mediaType))
      if (input.activeOnly) conditions.push(eq(competitorAds.isActive, true))
      if (input.dateStart) conditions.push(sql`${competitorAds.adStartDate} >= ${input.dateStart}`)
      if (input.dateEnd) conditions.push(sql`${competitorAds.adStartDate} <= ${input.dateEnd}`)
      if (input.search) conditions.push(sql`${competitorAds.body} LIKE ${'%' + input.search + '%'}`)

      const rows = await ctx.d1
        .select()
        .from(competitorAds)
        .where(and(...conditions))
        .orderBy(desc(competitorAds.firstSeenAt))
        .limit(input.limit)
        .offset(input.offset)

      return rows
    }),

  getAd: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const row = await ctx.d1
        .select()
        .from(competitorAds)
        .where(eq(competitorAds.id, input.id))
        .limit(1)
      return row[0] ?? null
    }),

  // ── 통계 ──

  getBrandStats: protectedProcedure
    .input(z.object({ accountId: z.string() }))
    .query(async ({ ctx, input }) => {
      const brands = await ctx.d1
        .select()
        .from(competitorBrands)
        .where(eq(competitorBrands.accountId, input.accountId))

      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

      const stats = []
      for (const brand of brands) {
        const activeAds = await ctx.d1
          .select({ count: sql<number>`COUNT(*)` })
          .from(competitorAds)
          .where(and(eq(competitorAds.brandId, brand.id), eq(competitorAds.isActive, true)))

        const newAds = await ctx.d1
          .select({ count: sql<number>`COUNT(*)` })
          .from(competitorAds)
          .where(and(
            eq(competitorAds.brandId, brand.id),
            sql`${competitorAds.firstSeenAt} >= ${sevenDaysAgo}`,
          ))

        stats.push({
          brand,
          totalActive: activeAds[0]?.count ?? 0,
          newLast7d: newAds[0]?.count ?? 0,
        })
      }

      return stats
    }),

  getAdTrend: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      brandId: z.number().optional(),
      days: z.number().default(30),
    }))
    .query(async ({ ctx, input }) => {
      const since = new Date(Date.now() - input.days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const conditions = [
        eq(competitorAds.accountId, input.accountId),
        sql`${competitorAds.firstSeenAt} >= ${since}`,
      ]
      if (input.brandId) conditions.push(eq(competitorAds.brandId, input.brandId))

      const rows = await ctx.d1
        .select({
          date: sql<string>`DATE(${competitorAds.firstSeenAt})`,
          newAds: sql<number>`COUNT(*)`,
        })
        .from(competitorAds)
        .where(and(...conditions))
        .groupBy(sql`DATE(${competitorAds.firstSeenAt})`)
        .orderBy(sql`DATE(${competitorAds.firstSeenAt})`)

      return rows
    }),
})
