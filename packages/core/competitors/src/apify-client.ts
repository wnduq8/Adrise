import type { ApifyInput, ApifyAdItem } from './types'

const ACTOR_ID = 'juyeoppark~meta-ad-library-scraper'
const BASE_URL = 'https://api.apify.com/v2'

/** Actor 실행 시작 (즉시 반환, 실행은 Apify 클라우드에서 비동기). */
export async function startApifyRun(token: string, input: ApifyInput): Promise<string> {
  const res = await fetch(`${BASE_URL}/acts/${ACTOR_ID}/runs?token=${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Apify startRun failed (${res.status}): ${text}`)
  }

  const data = await res.json() as { data: { id: string } }
  return data.data.id
}

/** 단일 run 상태 조회. */
export async function getRunStatus(token: string, runId: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/actor-runs/${runId}?token=${token}`)

  if (!res.ok) {
    throw new Error(`Apify getRunStatus failed (${res.status})`)
  }

  const data = await res.json() as { data: { status: string } }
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

  return await res.json() as ApifyAdItem[]
}
