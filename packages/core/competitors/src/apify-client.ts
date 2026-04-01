import type { ApifyInput, ApifyAdItem } from './types'

const ACTOR_ID = 'juyeoppark~meta-ad-library-scraper'
const BASE_URL = 'https://api.apify.com/v2'

/** 안전한 JSON 파싱. 실패 시 에러 컨텍스트 포함. */
async function safeJson<T>(res: Response, context: string): Promise<T> {
  const text = await res.text()
  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error(`Apify ${context}: Invalid JSON response — ${text.slice(0, 200)}`)
  }
}

/** Actor 실행 시작 (즉시 반환, 실행은 Apify 클라우드에서 비동기). */
export async function startApifyRun(token: string, input: ApifyInput): Promise<string> {
  const res = await fetch(`${BASE_URL}/acts/${ACTOR_ID}/runs?token=${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Apify startRun failed (${res.status}): ${text.slice(0, 300)}`)
  }

  const data = await safeJson<{ data?: { id?: string } }>(res, 'startRun')
  if (!data.data?.id) {
    throw new Error(`Apify startRun: missing runId in response`)
  }
  return data.data.id
}

/** 단일 run 상태 조회. */
export async function getRunStatus(token: string, runId: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/actor-runs/${runId}?token=${token}`)

  if (!res.ok) {
    throw new Error(`Apify getRunStatus failed (${res.status})`)
  }

  const data = await safeJson<{ data?: { status?: string } }>(res, 'getRunStatus')
  if (!data.data?.status) {
    throw new Error(`Apify getRunStatus: missing status in response`)
  }
  return data.data.status
}

/** 단일 run 결과 데이터 조회. */
export async function getRunResults(token: string, runId: string): Promise<ApifyAdItem[]> {
  const res = await fetch(
    `${BASE_URL}/actor-runs/${runId}/dataset/items?token=${token}&format=json`,
  )

  if (!res.ok) {
    throw new Error(`Apify getRunResults failed (${res.status})`)
  }

  const data = await safeJson<ApifyAdItem[] | unknown>(res, 'getRunResults')
  if (!Array.isArray(data)) {
    throw new Error(`Apify getRunResults: expected array, got ${typeof data}`)
  }
  return data
}
