import { MetaClient } from '../client'

/**
 * CollectorDeps.env에서 MetaClient 생성.
 * 모든 수집 job에서 공통으로 사용.
 */
export function createMetaClientFromDeps(env: Record<string, string>): MetaClient {
  return new MetaClient({
    token: env.META_ACCESS_TOKEN,
    apiVersion: env.META_API_VERSION,
  })
}
