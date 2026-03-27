import { eq } from 'drizzle-orm'
import { metaAdAccounts, type D1Client } from '@egnis/infra-d1'

/**
 * 활성 광고 계정 ID 목록 조회.
 * 모든 수집 job에서 공통으로 사용.
 */
export async function getActiveAccountIds(d1: D1Client): Promise<string[]> {
  const rows = await d1
    .select({ accountId: metaAdAccounts.accountId })
    .from(metaAdAccounts)
    .where(eq(metaAdAccounts.isActive, true))
  return rows.map((r) => r.accountId)
}

/** 활성 광고 계정 ID + name + timezone 조회. */
export async function getActiveAccounts(d1: D1Client): Promise<{ accountId: string; name: string | null; timezoneName: string }[]> {
  const rows = await d1
    .select({ accountId: metaAdAccounts.accountId, name: metaAdAccounts.name, timezoneName: metaAdAccounts.timezoneName })
    .from(metaAdAccounts)
    .where(eq(metaAdAccounts.isActive, true))
  return rows.map((r) => ({ ...r, timezoneName: r.timezoneName ?? 'Asia/Seoul' }))
}

/** 단일 계정 timezone 조회. */
export async function getAccountTimezone(d1: D1Client, accountId: string): Promise<string> {
  const rows = await d1
    .select({ timezoneName: metaAdAccounts.timezoneName })
    .from(metaAdAccounts)
    .where(eq(metaAdAccounts.accountId, accountId))
    .limit(1)
  return rows[0]?.timezoneName ?? 'Asia/Seoul'
}
