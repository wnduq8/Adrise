import { z } from 'zod'
import { eq, and, asc, sql, desc, inArray } from 'drizzle-orm'
import { competitorBrands, competitorAds, competitorAdFavorites } from '@adrise/infra-d1'
import { router, protectedProcedure } from '@adrise/trpc-context'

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

  // #8: 중복 keyword 방지
  addBrand: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      keyword: z.string().min(1).max(100),
      pageId: z.string().optional(),
      displayName: z.string().min(1).max(100),
      country: z.string().default('KR'),
      maxResults: z.number().min(1).max(200).default(200),
    }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.d1
        .select({ id: competitorBrands.id })
        .from(competitorBrands)
        .where(and(
          eq(competitorBrands.accountId, input.accountId),
          eq(competitorBrands.keyword, input.keyword),
        ))
        .limit(1)

      if (existing.length > 0) {
        throw new Error('이미 등록된 키워드입니다')
      }

      return ctx.d1.insert(competitorBrands).values({
        accountId: input.accountId,
        keyword: input.keyword,
        pageId: input.pageId ?? null,
        displayName: input.displayName,
        country: input.country,
        maxResults: input.maxResults,
      })
    }),

  updateBrand: protectedProcedure
    .input(z.object({
      id: z.number(),
      keyword: z.string().min(1).max(100).optional(),
      pageId: z.string().nullable().optional(),
      displayName: z.string().min(1).max(100).optional(),
      country: z.string().optional(),
      maxResults: z.number().min(1).max(200).optional(),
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
      if (updates.isActive !== undefined) set.isActive = updates.isActive

      await ctx.d1
        .update(competitorBrands)
        .set(set)
        .where(eq(competitorBrands.id, id))
    }),

  // #1: cascade 삭제 (favorites 포함)
  deleteBrand: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // 해당 브랜드의 광고 ID 조회
      const adRows = await ctx.d1
        .select({ id: competitorAds.id })
        .from(competitorAds)
        .where(eq(competitorAds.brandId, input.id))

      // 즐겨찾기 삭제 (D1 90-param 청크)
      const adIds = adRows.map((a) => a.id)
      for (let i = 0; i < adIds.length; i += 90) {
        await ctx.d1.delete(competitorAdFavorites)
          .where(inArray(competitorAdFavorites.adId, adIds.slice(i, i + 90)))
      }

      // 광고 삭제
      await ctx.d1.delete(competitorAds).where(eq(competitorAds.brandId, input.id))

      // 브랜드 삭제
      await ctx.d1.delete(competitorBrands).where(eq(competitorBrands.id, input.id))
    }),

  // ── 광고 조회 ──

  listAds: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      brandId: z.number().optional(),
      brandIds: z.array(z.number()).optional(),
      mediaType: z.enum(['all', 'image', 'video', 'carousel', 'text']).default('all'),
      activeOnly: z.boolean().default(true),
      dateStart: z.string().optional(),
      dateEnd: z.string().optional(),
      search: z.string().optional(),
      sortBy: z.enum(['newest', 'oldest', 'impressions']).default('newest'),
      limit: z.number().min(1).max(100).default(30),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const conditions = [eq(competitorAds.accountId, input.accountId)]

      if (input.brandIds && input.brandIds.length > 0) {
        conditions.push(inArray(competitorAds.brandId, input.brandIds))
      } else if (input.brandId) {
        conditions.push(eq(competitorAds.brandId, input.brandId))
      }
      if (input.mediaType !== 'all') conditions.push(eq(competitorAds.mediaType, input.mediaType))
      if (input.activeOnly) conditions.push(eq(competitorAds.isActive, true))
      if (input.dateStart) conditions.push(sql`${competitorAds.adStartDate} >= ${input.dateStart}`)
      if (input.dateEnd) conditions.push(sql`${competitorAds.adStartDate} <= ${input.dateEnd}`)
      if (input.search) conditions.push(sql`${competitorAds.body} LIKE ${'%' + input.search + '%'}`)

      // #5: and() 단일 조건 호환성
      const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0]

      const orderClauses =
        input.sortBy === 'impressions'
          ? [asc(competitorAds.impressionRank), desc(competitorAds.id)]
          : input.sortBy === 'oldest'
            ? [asc(competitorAds.adStartDate), asc(competitorAds.id)]
            : [desc(competitorAds.adStartDate), desc(competitorAds.id)]

      const rows = await ctx.d1
        .select()
        .from(competitorAds)
        .where(whereClause)
        .orderBy(...orderClauses)
        .limit(input.limit)
        .offset(input.offset)

      return {
        items: rows,
        hasMore: rows.length >= input.limit,
        nextOffset: rows.length >= input.limit ? input.offset + rows.length : null,
      }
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

      if (brands.length === 0) return []

      const brandIds = brands.map((b) => b.id)

      const adStats = await ctx.d1
        .select({
          brandId: competitorAds.brandId,
          total: sql<number>`COUNT(*)`,
          totalActive: sql<number>`SUM(CASE WHEN ${competitorAds.isActive} THEN 1 ELSE 0 END)`,
          lastCollectedAt: sql<string | null>`MAX(${competitorAds.lastSeenAt})`,
        })
        .from(competitorAds)
        .where(inArray(competitorAds.brandId, brandIds))
        .groupBy(competitorAds.brandId)

      const statsMap = new Map(adStats.map((s) => [s.brandId, s]))

      return brands.map((brand) => {
        const s = statsMap.get(brand.id)
        const total = s?.total ?? 0
        const active = s?.totalActive ?? 0
        return {
          brand,
          total,
          totalActive: active,
          totalInactive: total - active,
          lastCollectedAt: s?.lastCollectedAt ?? null,
        }
      })
    }),

  // #7: days 범위 검증
  getAdTrend: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      brandId: z.number().optional(),
      days: z.number().min(1).max(365).default(30),
    }))
    .query(async ({ ctx, input }) => {
      const since = new Date(Date.now() - input.days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const conditions = [
        eq(competitorAds.accountId, input.accountId),
        sql`${competitorAds.firstSeenAt} >= ${since}`,
      ]
      if (input.brandId) conditions.push(eq(competitorAds.brandId, input.brandId))

      const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0]

      const rows = await ctx.d1
        .select({
          date: sql<string>`DATE(${competitorAds.firstSeenAt})`,
          newAds: sql<number>`COUNT(*)`,
        })
        .from(competitorAds)
        .where(whereClause)
        .groupBy(sql`DATE(${competitorAds.firstSeenAt})`)
        .orderBy(sql`DATE(${competitorAds.firstSeenAt})`)

      return rows
    }),

  // ── 즐겨찾기 ──

  // #2: 삭제 먼저 시도 → 없으면 추가 (race condition 방지)
  toggleFavorite: protectedProcedure
    .input(z.object({ adId: z.number(), memo: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user!.userId

      // 먼저 삭제 시도
      const existing = await ctx.d1
        .select({ id: competitorAdFavorites.id })
        .from(competitorAdFavorites)
        .where(and(eq(competitorAdFavorites.adId, input.adId), eq(competitorAdFavorites.userId, userId)))
        .limit(1)

      if (existing.length > 0) {
        await ctx.d1.delete(competitorAdFavorites).where(eq(competitorAdFavorites.id, existing[0].id))
        return { favorited: false }
      }

      // 광고 존재 확인
      const ad = await ctx.d1
        .select({ accountId: competitorAds.accountId })
        .from(competitorAds)
        .where(eq(competitorAds.id, input.adId))
        .limit(1)
      if (!ad[0]) throw new Error('Ad not found')

      // INSERT (unique 위반 시 = 동시 요청 → 삭제로 폴백)
      try {
        await ctx.d1.insert(competitorAdFavorites).values({
          userId,
          adId: input.adId,
          accountId: ad[0].accountId,
          memo: input.memo ?? null,
        })
        return { favorited: true }
      } catch {
        // unique 제약 위반: 동시 요청으로 이미 추가됨 → 삭제 (토글 완료)
        await ctx.d1
          .delete(competitorAdFavorites)
          .where(and(eq(competitorAdFavorites.adId, input.adId), eq(competitorAdFavorites.userId, userId)))
        return { favorited: false }
      }
    }),

  checkFavorites: protectedProcedure
    .input(z.object({ adIds: z.array(z.number()) }))
    .query(async ({ ctx, input }) => {
      if (input.adIds.length === 0) return []
      const userId = ctx.user!.userId
      const rows = await ctx.d1
        .select({ adId: competitorAdFavorites.adId })
        .from(competitorAdFavorites)
        .where(and(
          eq(competitorAdFavorites.userId, userId),
          inArray(competitorAdFavorites.adId, input.adIds),
        ))
      return rows.map((r) => r.adId)
    }),

  listFavorites: protectedProcedure
    .input(z.object({
      accountId: z.string(),
      limit: z.number().default(30),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const userId = ctx.user!.userId

      const favRows = await ctx.d1
        .select()
        .from(competitorAdFavorites)
        .where(and(
          eq(competitorAdFavorites.userId, userId),
          eq(competitorAdFavorites.accountId, input.accountId),
        ))
        .orderBy(desc(competitorAdFavorites.savedAt))
        .limit(input.limit)
        .offset(input.offset)

      if (favRows.length === 0) {
        return { items: [], hasMore: false, nextOffset: null }
      }

      const adIds = favRows.map((f) => f.adId)
      const ads = await ctx.d1
        .select()
        .from(competitorAds)
        .where(inArray(competitorAds.id, adIds))

      const adMap = new Map(ads.map((a) => [a.id, a]))
      const items = favRows
        .map((f) => {
          const ad = adMap.get(f.adId)
          if (!ad) return null
          return { ...ad, memo: f.memo, savedAt: f.savedAt }
        })
        .filter(Boolean)

      return {
        items,
        hasMore: favRows.length >= input.limit,
        nextOffset: favRows.length >= input.limit ? input.offset + favRows.length : null,
      }
    }),
})
