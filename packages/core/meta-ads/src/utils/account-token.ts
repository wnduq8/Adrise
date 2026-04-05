import { eq } from 'drizzle-orm'
import { type D1Client, metaAdAccounts, decrypt } from '@adrise/infra-d1'

/**
 * 계정별 Meta Access Token을 D1에서 조회하여 복호화.
 * 암호화되지 않은 평문 토큰도 지원 (iv가 없으면 평문으로 간주).
 *
 * @returns 복호화된 토큰. 토큰이 없으면 null.
 */
export async function getAccountToken(
  d1: D1Client,
  accountId: string,
  encryptionSecret: string,
): Promise<string | null> {
  const row = await d1
    .select({
      metaAccessToken: metaAdAccounts.metaAccessToken,
      metaAccessTokenIv: metaAdAccounts.metaAccessTokenIv,
    })
    .from(metaAdAccounts)
    .where(eq(metaAdAccounts.accountId, accountId))
    .limit(1)

  const account = row[0]
  if (!account?.metaAccessToken) return null

  // iv가 있으면 암호화된 토큰 → 복호화
  if (account.metaAccessTokenIv && encryptionSecret) {
    return decrypt(account.metaAccessToken, account.metaAccessTokenIv, encryptionSecret)
  }

  // iv가 없으면 평문 토큰 (마이그레이션 중 임시)
  return account.metaAccessToken
}

/**
 * 전체 활성 계정의 토큰을 배치 조회하여 Map으로 반환.
 * job 시작 시 한 번 호출하여 캐싱 용도.
 */
export async function getAllAccountTokens(
  d1: D1Client,
  encryptionSecret: string,
): Promise<Map<string, string>> {
  const rows = await d1
    .select({
      accountId: metaAdAccounts.accountId,
      metaAccessToken: metaAdAccounts.metaAccessToken,
      metaAccessTokenIv: metaAdAccounts.metaAccessTokenIv,
    })
    .from(metaAdAccounts)
    .where(eq(metaAdAccounts.isActive, true))

  const tokenMap = new Map<string, string>()

  for (const row of rows) {
    if (!row.metaAccessToken) continue

    if (row.metaAccessTokenIv && encryptionSecret) {
      const token = await decrypt(row.metaAccessToken, row.metaAccessTokenIv, encryptionSecret)
      tokenMap.set(row.accountId, token)
    } else {
      tokenMap.set(row.accountId, row.metaAccessToken)
    }
  }

  return tokenMap
}
