import { AuthError, RateLimitError } from '@adrise/core-collector'

/** Meta Graph API paginated response shape. */
export interface MetaPagedResponse<T> {
  data: T[]
  paging?: {
    cursors?: { before: string; after: string }
    next?: string
  }
}

/** Meta Graph API error response shape. */
interface MetaErrorResponse {
  error: {
    message: string
    type: string
    code: number
    error_subcode?: number
  }
}

const NON_RETRYABLE_CODES = new Set([100, 105, 190, 200, 2500, 2635, 3001, 3018])

/** OPT-4 + FIX-3: Rate limit throttle — 단계적 대기 */
const THROTTLE_HIGH = 90
const THROTTLE_HIGH_DELAY_MS = 60_000
const THROTTLE_MED = 75
const THROTTLE_MED_DELAY_MS = 30_000

/**
 * Lightweight Meta Graph API client for Workers runtime.
 * Uses globalThis.fetch — no Node-only dependencies.
 * OPT-4: X-App-Usage 헤더 기반 선제적 rate limit 대응.
 * @see docs/api.md
 */
export class MetaClient {
  private readonly baseUrl: string
  private readonly token: string

  constructor(opts: { token: string; apiVersion?: string }) {
    const version = opts.apiVersion ?? 'v25.0'
    this.baseUrl = `https://graph.facebook.com/${version}`
    this.token = opts.token
  }

  /** Verify token validity via /me endpoint. Throws AuthError on code 190. */
  async verifyToken(): Promise<{ name: string; id: string }> {
    return this.fetchJson<{ name: string; id: string }>('/me')
  }

  /**
   * Fetch a single API endpoint with automatic pagination.
   * Returns all rows across all pages.
   */
  async fetchAllPages<T>(path: string, params?: Record<string, string>): Promise<T[]> {
    const all: T[] = []
    let url: string | null = this.buildUrl(path, params)

    while (url) {
      const res = await fetch(url)
      await this.checkRateLimit(res)
      const json = await res.json() as MetaPagedResponse<T> | MetaErrorResponse

      if ('error' in json) {
        this.handleError(json, path)
      }

      const paged = json as MetaPagedResponse<T>
      all.push(...paged.data)
      url = paged.paging?.next ?? null
    }

    return all
  }

  /** Fetch a single JSON endpoint (no pagination). */
  async fetchJson<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = this.buildUrl(path, params)
    const res = await fetch(url)
    await this.checkRateLimit(res)
    const json = await res.json() as T | MetaErrorResponse

    if (json && typeof json === 'object' && 'error' in json) {
      this.handleError(json as MetaErrorResponse, path)
    }

    return json as T
  }

  private buildUrl(path: string, params?: Record<string, string>): string {
    const url = new URL(`${this.baseUrl}${path}`)
    url.searchParams.set('access_token', this.token)
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value)
      }
    }
    return url.toString()
  }

  /**
   * OPT-4: X-App-Usage 헤더 파싱 + 선제적 throttle.
   * 사용률 75% 초과 시 5초 대기하여 rate limit 에러 발생 전에 속도 조절.
   */
  private async checkRateLimit(res: Response): Promise<void> {
    const usage = res.headers.get('x-app-usage')
    if (!usage) return

    try {
      const parsed = JSON.parse(usage) as {
        call_count?: number
        total_cputime?: number
        total_time?: number
      }
      const maxUsage = Math.max(
        parsed.call_count ?? 0,
        parsed.total_cputime ?? 0,
        parsed.total_time ?? 0,
      )
      if (maxUsage > THROTTLE_HIGH) {
        console.warn(`[meta-client] Rate limit usage at ${maxUsage}%, throttling ${THROTTLE_HIGH_DELAY_MS / 1000}s`)
        await new Promise((resolve) => setTimeout(resolve, THROTTLE_HIGH_DELAY_MS))
      } else if (maxUsage > THROTTLE_MED) {
        console.warn(`[meta-client] Rate limit usage at ${maxUsage}%, throttling ${THROTTLE_MED_DELAY_MS / 1000}s`)
        await new Promise((resolve) => setTimeout(resolve, THROTTLE_MED_DELAY_MS))
      }
    } catch {
      // ignore malformed header
    }
  }

  private handleError(json: MetaErrorResponse, context: string): never {
    const { code, message } = json.error

    if (code === 190) {
      throw new AuthError('meta-api', new Error(message))
    }
    if (code === 4 || code === 17 || code === 613 || code === 80004) {
      throw new RateLimitError('meta-api')
    }

    const err = new Error(`Meta API error ${code}: ${message} (${context})`)
    ;(err as any).code = code
    ;(err as any).retryable = !NON_RETRYABLE_CODES.has(code)
    throw err
  }
}

/** Check if a Meta API error is retryable. */
export function isRetryableMetaError(error: unknown): boolean {
  if (error instanceof RateLimitError) return true
  if (error instanceof AuthError) return false
  if (error && typeof error === 'object' && 'retryable' in error) {
    return (error as any).retryable === true
  }
  return true
}
