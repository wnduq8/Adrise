import {eq} from "drizzle-orm";
import {metaAdAccounts, type D1Client} from "@adrise/infra-d1";
import {TtlCache} from "./cache";
import {tzNow} from "./dayjs";
import type {Dayjs} from "dayjs";

/**
 * Worker 모듈 스코프 = isolate 수명 동안 유지 (보통 수분~수십분).
 * timezone은 거의 변경되지 않으므로 5분 TTL 충분.
 */
const tzCache = new TtlCache<string>(5 * 60 * 1000);

const DEFAULT_TZ = "Asia/Seoul";

/** 계정 timezone 조회 (캐시 우선). */
export async function getAccountTimezone(
  d1: D1Client,
  accountId: string,
): Promise<string> {
  const cached = tzCache.get(accountId);
  if (cached) return cached;

  const rows = await d1
    .select({tz: metaAdAccounts.timezoneName})
    .from(metaAdAccounts)
    .where(eq(metaAdAccounts.accountId, accountId))
    .limit(1);

  const tz = rows[0]?.tz ?? DEFAULT_TZ;
  tzCache.set(accountId, tz);
  return tz;
}

/** 계정 timezone 기준 현재 dayjs 인스턴스 (캐시된 timezone 사용). */
export async function getAccountDayjs(
  d1: D1Client,
  accountId: string,
): Promise<Dayjs> {
  const tz = await getAccountTimezone(d1, accountId);
  return tzNow(tz);
}
