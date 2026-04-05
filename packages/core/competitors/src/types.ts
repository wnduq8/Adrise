import type { CompetitorBrand } from '@adrise/infra-d1'

/** Apify Actor input. */
export interface ApifyInput {
  keywords: string[]
  pageIds?: string[]
  country?: string
  adType?: string
  activeStatus?: string
  mediaType?: string
  startDateMin?: string
  startDateMax?: string
  sortBy?: string
  maxResults?: number
}

/** Apify Actor output per ad. */
export interface ApifyAdItem {
  libraryID: string
  keyword: string
  pageId: string | null
  brand: string
  brandImg: string | null
  body: string
  startDate: string
  isActive: boolean
  platforms: string[]
  images: { url: string }[]
  videos: { url: string; posterUrl?: string }[]
  ctaLink: string | null
  scrapeDate: string
}

/** Pending Apify run tracked by the Workflow. */
export interface PendingRun {
  runId: string
  accountId: string
  brands: CompetitorBrand[]
  country: string
}
