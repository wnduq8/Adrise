import { eq, and, notInArray } from 'drizzle-orm'
import { type D1Client, competitorAds, type CompetitorBrand } from '@egnis/infra-d1'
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

/**
 * Apify 결과를 D1에 upsert.
 * - libraryId 기준 중복 체크
 * - 기존: lastSeenAt 갱신 + 변경 감지 (body, ctaLink, isActive)
 * - 신규: INSERT
 */
export async function upsertCompetitorAds(
  d1: D1Client,
  items: ApifyAdItem[],
  brands: CompetitorBrand[],
  accountId: string,
): Promise<{ inserted: number; updated: number }> {
  let inserted = 0
  let updated = 0
  const now = new Date().toISOString()

  for (const item of items) {
    if (!item.libraryID) continue

    const brand = brands.find((b) => b.keyword === item.keyword)
    if (!brand) continue

    const existing = await d1
      .select({ id: competitorAds.id })
      .from(competitorAds)
      .where(eq(competitorAds.libraryId, item.libraryID))
      .limit(1)

    if (existing.length > 0) {
      await d1
        .update(competitorAds)
        .set({
          lastSeenAt: now,
          isActive: item.isActive,
          body: item.body,
          ctaLink: item.ctaLink,
        })
        .where(eq(competitorAds.libraryId, item.libraryID))
      updated++
    } else {
      await d1.insert(competitorAds).values({
        libraryId: item.libraryID,
        brandId: brand.id,
        accountId,
        brandName: item.brand,
        brandImg: item.brandImg,
        body: item.body,
        ctaLink: item.ctaLink,
        platforms: JSON.stringify(item.platforms),
        images: JSON.stringify(item.images),
        videos: JSON.stringify(item.videos),
        mediaType: detectMediaType(item),
        adStartDate: parseAdStartDate(item.startDate),
        isActive: item.isActive,
        firstSeenAt: now,
        lastSeenAt: now,
      })
      inserted++
    }
  }

  return { inserted, updated }
}

/**
 * 이번 수집에서 사라진 광고를 비활성 처리.
 * 기존에 active였지만 이번 결과에 없는 광고 → isActive=false, becameInactiveAt 기록.
 */
export async function markMissingAsInactive(
  d1: D1Client,
  brands: CompetitorBrand[],
  items: ApifyAdItem[],
): Promise<number> {
  const brandIds = brands.map((b) => b.id)
  const collectedLibraryIds = items.map((i) => i.libraryID).filter(Boolean)

  if (brandIds.length === 0) return 0

  const now = new Date().toISOString()
  let marked = 0

  // 브랜드별로 처리 (D1 100-param 제한 회피)
  for (const brandId of brandIds) {
    const activeAds = await d1
      .select({ id: competitorAds.id, libraryId: competitorAds.libraryId })
      .from(competitorAds)
      .where(
        and(
          eq(competitorAds.brandId, brandId),
          eq(competitorAds.isActive, true),
        ),
      )

    const collectedSet = new Set(collectedLibraryIds)
    const missingAds = activeAds.filter((a) => !collectedSet.has(a.libraryId))

    for (const ad of missingAds) {
      await d1
        .update(competitorAds)
        .set({ isActive: false, becameInactiveAt: now })
        .where(eq(competitorAds.id, ad.id))
      marked++
    }
  }

  return marked
}
