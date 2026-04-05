import { eq, and, inArray } from 'drizzle-orm'
import { type D1Client, competitorAds, type CompetitorBrand } from '@adrise/infra-d1'
import type { ApifyAdItem } from './types'

const MONTHS: Record<string, string> = {
  Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
  Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
}

/** "Started running on 9 Mar 2026" → "2026-03-09", 파싱 실패 시 원본 반환. */
function parseAdStartDate(raw: string): string {
  const match = raw.match(/(\d{1,2})\s+(\w{3})\s+(\d{4})/)
  if (!match) return raw
  const [, day, mon, year] = match
  const mm = MONTHS[mon]
  if (!mm) return raw
  return `${year}-${mm}-${day.padStart(2, '0')}`
}

/** 미디어 타입 판별. */
function detectMediaType(item: ApifyAdItem): string {
  if (item.videos.length > 0 && item.images.length > 0) return 'carousel'
  if (item.videos.length > 0) return 'video'
  if (item.images.length > 0) return 'image'
  return 'text'
}

const BATCH_SIZE = 90

/**
 * Apify 결과를 D1에 upsert.
 * - 배치 SELECT로 기존 존재 여부 확인 (2N → N+2 쿼리 최적화)
 * - 신규: 배치 INSERT
 * - 기존: 개별 UPDATE (SQL에 배치 UPDATE 없음)
 */
export async function upsertCompetitorAds(
  d1: D1Client,
  items: ApifyAdItem[],
  brands: CompetitorBrand[],
  accountId: string,
): Promise<{ inserted: number; updated: number }> {
  const now = new Date().toISOString()

  // 유효 아이템 필터 + 브랜드 매핑 (대소문자 무시, trim)
  const validItems = items
    .filter((item) => item.libraryID?.trim())
    .map((item) => ({
      item,
      brand: brands.find((b) => b.keyword.toLowerCase().trim() === item.keyword?.toLowerCase().trim()),
    }))
    .filter((v) => v.brand)

  if (validItems.length === 0) return { inserted: 0, updated: 0 }

  // 브랜드별 노출 순위 부여 (Apify 결과가 total_impressions 순 → 배열 인덱스 = rank)
  const brandRankCounter = new Map<number, number>()
  const rankMap = new Map<string, number>() // libraryID → rank
  for (const v of validItems) {
    const brandId = v.brand!.id
    const rank = brandRankCounter.get(brandId) ?? 0
    rankMap.set(v.item.libraryID, rank)
    brandRankCounter.set(brandId, rank + 1)
  }

  // 배치 SELECT: 기존 libraryId 존재 여부 확인
  const allLibraryIds = validItems.map((v) => v.item.libraryID)
  const existingSet = new Set<string>()
  for (let i = 0; i < allLibraryIds.length; i += BATCH_SIZE) {
    const batch = allLibraryIds.slice(i, i + BATCH_SIZE)
    const rows = await d1
      .select({ libraryId: competitorAds.libraryId })
      .from(competitorAds)
      .where(inArray(competitorAds.libraryId, batch))
    for (const r of rows) existingSet.add(r.libraryId)
  }

  // 분리: 신규 vs 기존
  const toInsert = validItems.filter((v) => !existingSet.has(v.item.libraryID))
  const toUpdate = validItems.filter((v) => existingSet.has(v.item.libraryID))

  // 배치 INSERT
  if (toInsert.length > 0) {
    const values = toInsert.map((v) => ({
      libraryId: v.item.libraryID,
      brandId: v.brand!.id,
      accountId,
      brandName: v.item.brand,
      brandImg: v.item.brandImg,
      body: v.item.body,
      ctaLink: v.item.ctaLink,
      platforms: JSON.stringify(v.item.platforms),
      images: JSON.stringify(v.item.images),
      videos: JSON.stringify(v.item.videos),
      mediaType: detectMediaType(v.item),
      adStartDate: parseAdStartDate(v.item.startDate),
      isActive: v.item.isActive,
      impressionRank: rankMap.get(v.item.libraryID) ?? null,
      firstSeenAt: now,
      lastSeenAt: now,
    }))
    // D1 100-param 제한 회피: 청크별 INSERT (개별 실패 허용)
    for (let i = 0; i < values.length; i += 5) {
      try {
        await d1.insert(competitorAds).values(values.slice(i, i + 5))
      } catch (e) {
        // unique constraint 등 개별 청크 실패 시 다음 청크 계속 진행
        console.error(`[competitor-upsert] INSERT chunk failed: ${e}`)
      }
    }
  }

  // 개별 UPDATE (배치 불가)
  for (const v of toUpdate) {
    await d1
      .update(competitorAds)
      .set({
        lastSeenAt: now,
        isActive: v.item.isActive,
        body: v.item.body,
        ctaLink: v.item.ctaLink,
        impressionRank: rankMap.get(v.item.libraryID) ?? null,
      })
      .where(eq(competitorAds.libraryId, v.item.libraryID))
  }

  return { inserted: toInsert.length, updated: toUpdate.length }
}

/**
 * 이번 수집에서 사라진 광고를 비활성 처리.
 * 전체 브랜드 active 광고를 한번에 조회 → missing 판별 → 청크별 배치 UPDATE.
 */
export async function markMissingAsInactive(
  d1: D1Client,
  brands: CompetitorBrand[],
  items: ApifyAdItem[],
): Promise<number> {
  const brandIds = brands.map((b) => b.id)
  if (brandIds.length === 0) return 0

  const collectedSet = new Set(items.map((i) => i.libraryID).filter(Boolean))

  // 수집 결과가 비어있으면 비활성 처리 skip (Apify 오류로 전체 광고 비활성 방지)
  if (collectedSet.size === 0) {
    console.warn('[competitor-upsert] Empty collection result, skipping inactive marking')
    return 0
  }

  const now = new Date().toISOString()

  // 전체 브랜드 active 광고 한번에 조회 (N+M → 1 쿼리)
  const activeAds = await d1
    .select({ id: competitorAds.id, libraryId: competitorAds.libraryId })
    .from(competitorAds)
    .where(
      and(
        inArray(competitorAds.brandId, brandIds),
        eq(competitorAds.isActive, true),
      ),
    )

  const missingIds = activeAds
    .filter((a) => !collectedSet.has(a.libraryId))
    .map((a) => a.id)

  if (missingIds.length === 0) return 0

  // 청크별 배치 UPDATE (D1 100-param 제한 회피)
  for (let i = 0; i < missingIds.length; i += BATCH_SIZE) {
    const chunk = missingIds.slice(i, i + BATCH_SIZE)
    await d1
      .update(competitorAds)
      .set({ isActive: false, becameInactiveAt: now })
      .where(inArray(competitorAds.id, chunk))
  }

  return missingIds.length
}
