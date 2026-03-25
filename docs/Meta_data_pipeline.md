# Meta Marketing 데이터 수집 파이프라인

> Cloudflare Workers + D1 기반 Meta Marketing API 데이터 수집·적재 파이프라인
>
> API 버전: **v25.0**
> 참고: https://developers.facebook.com/docs/marketing-api/reference/v25.0

---

## 1. 개요

Meta Marketing API를 통해 광고 계정의 캠페인·광고세트·광고·소재(Creative) 메타정보와 인사이트 성과 데이터를 주기적으로 수집하여 Cloudflare D1에 적재한다.

### 기술 스택

| 구분         | 기술                                                    |
| ------------ | ------------------------------------------------------- |
| 런타임       | Cloudflare Workers (Cron Triggers)                      |
| 데이터베이스 | Cloudflare D1                                           |
| API          | Meta Graph API **v25.0** — Marketing API / Insights API |
| 언어         | TypeScript                                              |

### 파이프라인 흐름

```
[Cron Trigger]
  → [Worker] Token 유효성 확인
  → [Worker] 수집 대상 광고 계정 조회 (D1 meta_ad_accounts WHERE is_active=1)
  → [Meta API] 광고 객체 + 소재 수집 → [D1 적재]
  → [Meta API] 인사이트 수집 → [D1 적재]
  → [Meta API] Breakdown 수집 → [D1 적재]
```

---

## 2. 인증 및 환경 설정

### Token 관리

System User Access Token을 Cloudflare Worker 시크릿으로 관리한다.

```bash
wrangler secret put META_ACCESS_TOKEN
```

- 토큰 유형: System User Token (만료 없음)
- 필요 권한(Scopes): `ads_read`, `read_insights`

### 환경변수 (.dev.vars)

로컬 개발 시 `apps/collector/.dev.vars` 파일로 관리 (`.gitignore` 포함):

```
META_ACCESS_TOKEN=your_token
META_API_VERSION=v25.0
META_API_BASE_URL=https://graph.facebook.com/v25.0
```

Worker 부트스트랩에서 Zod로 검증 (`apps/collector/src/env.ts`):

```typescript
export const envSchema = z.object({
  DB: z.custom<D1Database>(),
  KV: z.custom<KVNamespace>(),
  META_ACCESS_TOKEN: z.string().min(1),
  META_API_VERSION: z.string().default('v25.0'),
  META_API_BASE_URL: z.string().default('https://graph.facebook.com/v25.0'),
})
```

프로덕션은 `wrangler secret put META_ACCESS_TOKEN`으로 설정.

> ⚠️ 광고 계정 목록은 환경변수가 아닌 D1 `meta_ad_accounts` 테이블에서 관리한다. 관리자 화면에서 등록/비활성화.

---

## 3. 사용자 및 광고 계정 권한 관리

### 3.1 설계

- 광고 계정은 **관리자 화면에서 등록/비활성화**
- EMA 사용자마다 접근 가능한 광고 계정을 개별 할당
- 광고 계정별로 **메뉴 권한**을 사용자 단위로 제어

### 3.2 사용자 역할

| role      | 설명                                             |
| --------- | ------------------------------------------------ |
| `admin`   | 전체 광고 계정 접근, 사용자/계정 관리, 모든 메뉴 |
| `manager` | 할당된 광고 계정의 모든 메뉴 접근                |
| `viewer`  | 할당된 광고 계정의 허용된 메뉴만 조회            |

### 3.3 메뉴 권한

`ema_user_ad_accounts.permissions`에 JSON 배열로 저장:

```json
[
  "dashboard",
  "insights",
  "breakdowns",
  "creatives",
  "alerts",
  "budget",
  "export"
]
```

| 메뉴 키      | 설명                                      |
| ------------ | ----------------------------------------- |
| `dashboard`  | 대시보드 (기본 성과 요약)                 |
| `insights`   | 인사이트 상세 (캠페인/광고세트/광고 레벨) |
| `breakdowns` | Breakdown 분석 (연령/성별/플랫폼)         |
| `creatives`  | 소재 성과 분석                            |
| `alerts`     | 알림 설정 및 조회                         |
| `budget`     | 예산 모니터링 (실시간 spend)              |
| `export`     | 데이터 내보내기                           |

### 3.4 권한 체크 로직

```typescript
async function checkPermission(
  db: D1Database,
  userId: string,
  accountId: string,
  menu: string,
): Promise<boolean> {
  const user = await db
    .prepare("SELECT role FROM ema_users WHERE user_id = ? AND is_active = 1")
    .bind(userId)
    .first();
  if (!user) return false;
  if (user.role === "admin") return true;

  const mapping = await db
    .prepare(
      "SELECT permissions FROM ema_user_ad_accounts WHERE user_id = ? AND account_id = ?",
    )
    .bind(userId, accountId)
    .first();
  if (!mapping) return false;
  if (user.role === "manager") return true;

  const perms: string[] = JSON.parse(mapping.permissions as string);
  return perms.includes(menu);
}
```

### 3.5 수집 대상 계정 조회

```sql
SELECT account_id FROM meta_ad_accounts WHERE is_active = 1;
```

---

## 4. 수집 단계

### Step 1: 토큰 유효성 확인 및 광고 계정 동기화

#### 1-1. 토큰 유효성 확인

```
GET /v25.0/me?access_token={TOKEN}
```

**Response:**

```json
{"name": "adset LAL", "id": "100090702587429"}
```

에러 코드 190 시 파이프라인 중단 + Slack 알림.

#### 1-2. 광고 계정 정보 동기화

활성 계정에 대해 최신 정보를 Meta에서 가져와 업데이트:

```
GET /v25.0/act_{ACCOUNT_ID}
  ?fields=account_id,name,currency,timezone_name,account_status,amount_spent,spend_cap,min_daily_budget
  &access_token={TOKEN}
```

**v25.0 Ad Account 필드 (공식 레퍼런스 https://developers.facebook.com/docs/marketing-api/reference/ad-account):**

| 필드               | 타입           | 설명                                                                                                                               |
| ------------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `id`               | string         | `act_{ad_account_id}` (default)                                                                                                    |
| `account_id`       | numeric string | 숫자 계정 ID (default)                                                                                                             |
| `name`             | string         | 계정명                                                                                                                             |
| `account_status`   | unsigned int32 | 1=ACTIVE, 2=DISABLED, 3=UNSETTLED, 7=PENDING_RISK_REVIEW, 8=PENDING_SETTLEMENT, 9=IN_GRACE_PERIOD, 100=PENDING_CLOSURE, 101=CLOSED |
| `currency`         | string         | 통화 (KRW, USD 등)                                                                                                                 |
| `timezone_name`    | string         | 타임존                                                                                                                             |
| `timezone_id`      | unsigned int32 | 타임존 ID                                                                                                                          |
| `amount_spent`     | numeric string | spend_cap 기준 누적 지출                                                                                                           |
| `spend_cap`        | numeric string | 계정 지출 한도 (0=무제한)                                                                                                          |
| `min_daily_budget` | unsigned int32 | 최소 일일 예산                                                                                                                     |
| `balance`          | numeric string | 미결제 금액                                                                                                                        |
| `owner`            | numeric string | 소유자 ID                                                                                                                          |

→ `meta_ad_accounts` UPSERT

---

### Step 2: 광고 객체 메타정보 + 소재 수집

#### 2-1. 캠페인 조회

```
GET /v25.0/act_{ACCOUNT_ID}/campaigns
  ?fields=id,account_id,name,status,effective_status,configured_status,objective,buying_type,bid_strategy,daily_budget,lifetime_budget,budget_remaining,spend_cap,special_ad_categories,start_time,stop_time,created_time,updated_time
  &filtering=[{"field":"effective_status","operator":"IN","value":["ACTIVE","PAUSED"]}]
  &limit=500
  &access_token={TOKEN}
```

**v25.0 Campaign 필드 (공식: https://developers.facebook.com/docs/marketing-api/reference/ad-campaign-group):**

| 필드                    | 타입           | 설명                                                                                   |
| ----------------------- | -------------- | -------------------------------------------------------------------------------------- |
| `id`                    | numeric string | 캠페인 ID (default)                                                                    |
| `account_id`            | numeric string | 소속 광고 계정 ID                                                                      |
| `name`                  | string         | 캠페인명                                                                               |
| `status`                | enum           | ACTIVE, PAUSED, DELETED, ARCHIVED                                                      |
| `effective_status`      | enum           | ACTIVE, PAUSED, DELETED, ARCHIVED, IN_PROCESS, WITH_ISSUES                             |
| `configured_status`     | enum           | ACTIVE, PAUSED, DELETED, ARCHIVED                                                      |
| `objective`             | string         | 캠페인 목적                                                                            |
| `buying_type`           | string         | AUCTION, RESERVED                                                                      |
| `bid_strategy`          | enum           | LOWEST_COST_WITHOUT_CAP, LOWEST_COST_WITH_BID_CAP, COST_CAP, LOWEST_COST_WITH_MIN_ROAS |
| `daily_budget`          | numeric string | 일일 예산                                                                              |
| `lifetime_budget`       | numeric string | 총 예산                                                                                |
| `budget_remaining`      | numeric string | 잔여 예산                                                                              |
| `spend_cap`             | numeric string | 캠페인 지출 한도                                                                       |
| `special_ad_categories` | list\<enum\>   | 특수 광고 카테고리                                                                     |
| `start_time`            | datetime       | 시작 (하위 광고세트 병합, read only)                                                   |
| `stop_time`             | datetime       | 종료 (하위 광고세트 병합, read only)                                                   |
| `created_time`          | datetime       | 생성 시간                                                                              |
| `updated_time`          | datetime       | 수정 시간                                                                              |

> ⚠️ 필터링은 `effective_status` 사용. `status` 필터링 시 에러 100.
> ⚠️ v25.0 에러 80004 추가: "Too many calls to this ad-account"

→ `campaigns` UPSERT

#### 2-2. 광고세트 조회

```
GET /v25.0/act_{ACCOUNT_ID}/adsets
  ?fields=id,account_id,campaign_id,name,status,effective_status,daily_budget,lifetime_budget,budget_remaining,optimization_goal,billing_event,bid_strategy,bid_amount,attribution_spec,start_time,end_time,created_time,updated_time
  &filtering=[{"field":"effective_status","operator":"IN","value":["ACTIVE","PAUSED"]}]
  &limit=500
  &access_token={TOKEN}
```

**v25.0 AdSet 주요 enum 값:**

- `optimization_goal`: NONE, APP_INSTALLS, AD_RECALL_LIFT, ENGAGED_USERS, EVENT_RESPONSES, IMPRESSIONS, LEAD_GENERATION, QUALITY_LEAD, LINK_CLICKS, OFFSITE_CONVERSIONS, PAGE_LIKES, POST_ENGAGEMENT, QUALITY_CALL, REACH, LANDING_PAGE_VIEWS, VISIT_INSTAGRAM_PROFILE, VALUE, THRUPLAY, DERIVED_EVENTS, CONVERSATIONS, IN_APP_VALUE, MESSAGING_PURCHASE_CONVERSION, SUBSCRIBERS, REMINDERS_SET, MEANINGFUL_CALL_ATTEMPT, PROFILE_VISIT, MESSAGING_ENGAGEMENT
- `billing_event`: APP_INSTALLS, CLICKS, IMPRESSIONS, LINK_CLICKS, NONE, OFFER_CLAIMS, PAGE_LIKES, POST_ENGAGEMENT, THRUPLAY, PURCHASE, LISTING_INTERACTION
- `effective_status`: 캠페인과 동일 + `CAMPAIGN_PAUSED` (상위 캠페인 일시중지 시)

→ `adsets` UPSERT

#### 2-3. 광고 + 소재 (Field Expansion)

```
GET /v25.0/act_{ACCOUNT_ID}/ads
  ?fields=id,account_id,adset_id,campaign_id,name,status,effective_status,creative{id,name,body,title,image_url,image_hash,thumbnail_url,link_url,call_to_action_type,object_story_id,effective_object_story_id,actor_id},created_time,updated_time
  &filtering=[{"field":"effective_status","operator":"IN","value":["ACTIVE","PAUSED"]}]
  &limit=500
  &access_token={TOKEN}
```

**v25.0 Ad effective_status 전체 값:**

ACTIVE, PAUSED, DELETED, ARCHIVED, IN_PROCESS, WITH_ISSUES, CAMPAIGN_PAUSED, ADSET_PAUSED, PENDING_REVIEW, DISAPPROVED, PREAPPROVED, PENDING_BILLING_INFO

**v25.0 AdCreative call_to_action_type 주요 값:**

OPEN_LINK, SHOP_NOW, LEARN_MORE, SIGN_UP, BOOK_NOW, DOWNLOAD, GET_OFFER, GET_QUOTE, CONTACT_US, SUBSCRIBE, DONATE_NOW, ORDER_NOW, BUY_NOW, APPLY_NOW, WATCH_MORE, SEND_UPDATES, GET_DIRECTIONS, MESSAGE_PAGE, WHATSAPP_MESSAGE, INSTALL_APP, USE_APP, PLAY_GAME, LISTEN_NOW, WATCH_VIDEO, BUY_TICKETS, GET_SHOWTIMES 등

> ⚠️ 소재 페이지네이션 최대 50,000개 (v25.0 공식 제한)

→ `ads` + `ad_creatives` UPSERT

---

### Step 3: 인사이트 수집

#### 3-1. 호출 구조

```
GET /v25.0/act_{ACCOUNT_ID}/insights
  ?fields={fields}
  &level={level}
  &time_range={"since":"YYYY-MM-DD","until":"YYYY-MM-DD"}
  &time_increment=1
  &use_unified_attribution_setting=true
  &limit=500
  &access_token={TOKEN}
```

#### 3-2. 파라미터 (v25.0 공식)

| 파라미터                          | 타입                                          | 기본값            | 설명              |
| --------------------------------- | --------------------------------------------- | ----------------- | ----------------- |
| `fields`                          | list\<string\>                                | impressions,spend | 조회할 필드       |
| `level`                           | enum{ad,adset,campaign,account}               | —                 | 집계 레벨         |
| `date_preset`                     | enum                                          | last_30d          | 상대 기간         |
| `time_range`                      | `{"since":"YYYY-MM-DD","until":"YYYY-MM-DD"}` | —                 | 절대 기간         |
| `time_ranges`                     | list\<time_range\>                            | —                 | 복수 기간         |
| `time_increment`                  | int(1~90) / monthly / all_days                | all_days          | 기간 분할         |
| `breakdowns`                      | list\<enum\>                                  | —                 | 결과 그룹화       |
| `action_breakdowns`               | list\<enum\>                                  | [action_type]     | 액션 그룹화       |
| `action_attribution_windows`      | list\<enum\>                                  | default           | 어트리뷰션 윈도우 |
| `filtering`                       | list\<FilterObject\>                          | —                 | 필터              |
| `sort`                            | list\<string\>                                | —                 | 정렬 (최대 1개)   |
| `use_unified_attribution_setting` | boolean                                       | false             | Ads Manager 일치  |
| `default_summary`                 | boolean                                       | false             | 요약 포함         |
| `limit`                           | integer                                       | —                 | 페이지 크기       |

**date_preset 전체 값 (v25.0):**
`today`, `yesterday`, `this_month`, `last_month`, `this_quarter`, `last_quarter`, `maximum`, `data_maximum`, `last_3d`, `last_7d`, `last_14d`, `last_28d`, `last_30d`, `last_90d`, `last_week_mon_sun`, `last_week_sun_sat`, `last_year`, `this_week_mon_today`, `this_week_sun_today`, `this_year`

**action_attribution_windows 전체 값 (v25.0):**
`1d_view`, `7d_view`, `28d_view`, `1d_click`, `7d_click`, `28d_click`, `1d_ev`, `dda`, `default`, `7d_view_first_conversion`, `28d_view_first_conversion`, `7d_view_all_conversions`, `28d_view_all_conversions`, `skan_view`, `skan_click`, `skan_click_second_postback`, `skan_view_second_postback`, `skan_click_third_postback`, `skan_view_third_postback`

#### 3-3. 수집 필드 (v25.0 Ad Account Insights Reference)

**기본 요청 fields 문자열:**

```
account_id,account_name,campaign_id,campaign_name,adset_id,adset_name,ad_id,ad_name,impressions,reach,frequency,clicks,inline_link_clicks,outbound_clicks,spend,cpc,cpm,cpp,ctr,inline_link_click_ctr,cost_per_inline_link_click,cost_per_unique_click,actions,action_values,conversions,conversion_values,cost_per_action_type,cost_per_unique_action_type,purchase_roas,website_purchase_roas,video_play_actions,video_p25_watched_actions,video_p50_watched_actions,video_p75_watched_actions,video_p95_watched_actions,video_p100_watched_actions,video_avg_time_watched_actions,cost_per_thruplay,inline_post_engagement,objective,optimization_goal
```

> 💡 필요 없는 필드를 요청하면 API 부하가 증가하여 rate limit에 빨리 도달하므로, 용도별로 분리:
>
> - **일반 수집**: 기본 지표 + 전환 + ROAS
> - **영상 전용**: video\_\* 필드만 (영상 광고 있는 캠페인만)

#### 3-4. 응답 형식

```json
{
  "data": [
    {
      "campaign_name": "BRAYE 봄 시즌",
      "campaign_id": "23456789",
      "impressions": "125000",
      "spend": "500000",
      "clicks": "1250",
      "cpc": "400",
      "cpm": "4000",
      "ctr": "1.0",
      "actions": [
        {"action_type": "link_click", "value": "980"},
        {"action_type": "purchase", "value": "15"},
        {"action_type": "add_to_cart", "value": "45"}
      ],
      "action_values": [{"action_type": "purchase", "value": "750000"}],
      "purchase_roas": [{"action_type": "omni_purchase", "value": "1.5"}],
      "date_start": "2026-03-17",
      "date_stop": "2026-03-23"
    }
  ],
  "paging": {
    "cursors": {"before": "MAZDZD", "after": "MQZDZD"},
    "next": "https://graph.facebook.com/v25.0/..."
  }
}
```

#### 3-5. Breakdown 수집

**수집 대상 조합:**

| 조합                                    | breakdown_type 값    | 용도                  |
| --------------------------------------- | -------------------- | --------------------- |
| `age, gender`                           | `age_gender`         | 연령/성별 분석        |
| `publisher_platform`                    | `publisher_platform` | Facebook vs Instagram |
| `publisher_platform, platform_position` | `platform_position`  | 플랫폼+노출 위치      |
| `country`                               | `country`            | 국가별                |

#### 3-6. 에러 코드 (v25.0 Insights)

| 코드  | 설명                           | 대응          |
| ----- | ------------------------------ | ------------- |
| 100   | Invalid parameter              | 파라미터 검증 |
| 105   | Too many parameters            | 축소          |
| 190   | Invalid OAuth 2.0 Access Token | 중단 + Slack  |
| 200   | Permissions error              | Slack         |
| 613   | Rate limit exceeded            | 지수 백오프   |
| 2500  | Error parsing graph query      | 쿼리 수정     |
| 2635  | Deprecated API version         | 버전 업데이트 |
| 2642  | Invalid cursors                | 커서 리셋     |
| 3001  | Invalid query                  | 검증          |
| 3018  | Time range beyond 37 months    | 기간 축소     |
| 80004 | Too many calls to ad-account   | 계정별 백오프 |

---

## 5. D1 스키마

### 5.1 사용자 관리

```sql
CREATE TABLE IF NOT EXISTS ema_users (
  user_id    TEXT PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'viewer',
  is_active  INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meta_ad_accounts (
  account_id      TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  currency        TEXT DEFAULT 'KRW',
  timezone_name   TEXT DEFAULT 'Asia/Seoul',
  account_status  INTEGER,
  amount_spent    REAL,
  spend_cap       REAL,
  is_active       INTEGER NOT NULL DEFAULT 1,
  synced_at       TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ema_user_ad_accounts (
  user_id     TEXT NOT NULL,
  account_id  TEXT NOT NULL,
  permissions TEXT NOT NULL DEFAULT '["dashboard"]',
  granted_at  TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, account_id),
  FOREIGN KEY (user_id) REFERENCES ema_users(user_id),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);
```

### 5.2 광고 객체

```sql
CREATE TABLE IF NOT EXISTS campaigns (
  campaign_id       TEXT PRIMARY KEY,
  account_id        TEXT NOT NULL,
  name              TEXT NOT NULL,
  status            TEXT,
  effective_status  TEXT,
  configured_status TEXT,
  objective         TEXT,
  buying_type       TEXT,
  bid_strategy      TEXT,
  daily_budget      REAL,
  lifetime_budget   REAL,
  budget_remaining  REAL,
  spend_cap         REAL,
  special_ad_categories TEXT,
  start_time        TEXT,
  stop_time         TEXT,
  created_time      TEXT,
  updated_time      TEXT,
  synced_at         TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);

CREATE TABLE IF NOT EXISTS adsets (
  adset_id          TEXT PRIMARY KEY,
  campaign_id       TEXT NOT NULL,
  account_id        TEXT NOT NULL,
  name              TEXT NOT NULL,
  status            TEXT,
  effective_status  TEXT,
  daily_budget      REAL,
  lifetime_budget   REAL,
  budget_remaining  REAL,
  optimization_goal TEXT,
  billing_event     TEXT,
  bid_strategy      TEXT,
  bid_amount        INTEGER,
  attribution_spec  TEXT,
  start_time        TEXT,
  end_time          TEXT,
  created_time      TEXT,
  updated_time      TEXT,
  synced_at         TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (campaign_id) REFERENCES campaigns(campaign_id),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);

CREATE TABLE IF NOT EXISTS ads (
  ad_id            TEXT PRIMARY KEY,
  adset_id         TEXT NOT NULL,
  campaign_id      TEXT NOT NULL,
  account_id       TEXT NOT NULL,
  name             TEXT NOT NULL,
  status           TEXT,
  effective_status TEXT,
  creative_id      TEXT,
  created_time     TEXT,
  updated_time     TEXT,
  synced_at        TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (adset_id) REFERENCES adsets(adset_id),
  FOREIGN KEY (campaign_id) REFERENCES campaigns(campaign_id),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);

CREATE TABLE IF NOT EXISTS ad_creatives (
  creative_id               TEXT PRIMARY KEY,
  account_id                TEXT NOT NULL,
  name                      TEXT,
  body                      TEXT,
  title                     TEXT,
  image_url                 TEXT,
  image_hash                TEXT,
  thumbnail_url             TEXT,
  link_url                  TEXT,
  call_to_action_type       TEXT,
  object_story_id           TEXT,
  effective_object_story_id TEXT,
  actor_id                  TEXT,
  video_id                  TEXT,
  asset_feed_spec           TEXT,
  object_story_spec         TEXT,
  synced_at                 TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);

CREATE TABLE IF NOT EXISTS ad_videos (
  video_id    TEXT PRIMARY KEY,
  account_id  TEXT NOT NULL,
  title       TEXT,
  length      REAL,
  source_url  TEXT,
  picture_url TEXT,
  synced_at   TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (account_id) REFERENCES meta_ad_accounts(account_id)
);
```

### 5.3 인사이트

```sql
CREATE TABLE IF NOT EXISTS daily_insights (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  campaign_id TEXT, adset_id TEXT, ad_id TEXT,
  date_start TEXT NOT NULL, date_stop TEXT NOT NULL,
  level TEXT NOT NULL,

  impressions INTEGER DEFAULT 0, reach INTEGER DEFAULT 0, frequency REAL DEFAULT 0,
  clicks INTEGER DEFAULT 0, inline_link_clicks INTEGER DEFAULT 0, outbound_clicks TEXT,
  spend REAL DEFAULT 0, cpc REAL DEFAULT 0, cpm REAL DEFAULT 0, cpp REAL DEFAULT 0,
  cost_per_inline_link_click REAL DEFAULT 0, cost_per_unique_click REAL DEFAULT 0,
  ctr REAL DEFAULT 0, inline_link_click_ctr REAL DEFAULT 0,

  actions TEXT, action_values TEXT, conversions TEXT, conversion_values TEXT,
  cost_per_action_type TEXT, cost_per_unique_action_type TEXT,
  purchase_roas TEXT, website_purchase_roas TEXT,

  video_play_actions TEXT, video_p25_watched_actions TEXT,
  video_p50_watched_actions TEXT, video_p75_watched_actions TEXT,
  video_p95_watched_actions TEXT, video_p100_watched_actions TEXT,
  video_avg_time_watched_actions TEXT, cost_per_thruplay TEXT,

  inline_post_engagement INTEGER DEFAULT 0,
  cost_per_outbound_click TEXT, results TEXT, cost_per_result TEXT,
  objective TEXT, optimization_goal TEXT,

  synced_at TEXT DEFAULT (datetime('now')),
  UNIQUE(account_id, campaign_id, adset_id, ad_id, date_start, level)
);

CREATE INDEX IF NOT EXISTS idx_di_date ON daily_insights(date_start);
CREATE INDEX IF NOT EXISTS idx_di_account ON daily_insights(account_id, date_start);
CREATE INDEX IF NOT EXISTS idx_di_campaign ON daily_insights(campaign_id, date_start);
CREATE INDEX IF NOT EXISTS idx_di_level ON daily_insights(level, date_start);
```

### 5.4 Breakdown 인사이트

```sql
CREATE TABLE IF NOT EXISTS daily_insights_breakdowns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL, campaign_id TEXT, adset_id TEXT, ad_id TEXT,
  date_start TEXT NOT NULL, level TEXT NOT NULL,
  breakdown_type TEXT NOT NULL,
  age TEXT, gender TEXT, publisher_platform TEXT,
  platform_position TEXT, device_platform TEXT, country TEXT,

  impressions INTEGER DEFAULT 0, reach INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0, spend REAL DEFAULT 0,
  cpc REAL DEFAULT 0, cpm REAL DEFAULT 0, ctr REAL DEFAULT 0,
  actions TEXT, action_values TEXT,

  synced_at TEXT DEFAULT (datetime('now')),
  UNIQUE(account_id, campaign_id, adset_id, ad_id, date_start, level,
         breakdown_type, age, gender, publisher_platform,
         platform_position, device_platform, country)
);

CREATE INDEX IF NOT EXISTS idx_bd_date ON daily_insights_breakdowns(date_start, breakdown_type);
CREATE INDEX IF NOT EXISTS idx_bd_account ON daily_insights_breakdowns(account_id, date_start);
```

### 5.5 실시간 + 로그

```sql
CREATE TABLE IF NOT EXISTS today_spend (
  account_id TEXT NOT NULL, campaign_id TEXT NOT NULL,
  campaign_name TEXT, spend REAL DEFAULT 0,
  impressions INTEGER DEFAULT 0, clicks INTEGER DEFAULT 0,
  daily_budget REAL, budget_remaining REAL, spend_ratio REAL,
  synced_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (account_id, campaign_id)
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sync_type TEXT NOT NULL, account_id TEXT,
  status TEXT NOT NULL, rows_synced INTEGER DEFAULT 0,
  error_code INTEGER, error_message TEXT,
  started_at TEXT NOT NULL,
  finished_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sl_type ON sync_logs(sync_type, finished_at);
```

---

## 6. 수집 스케줄

| Job | Cron (UTC) | KST | 수집 | 테이블 |
| --- | ---------- | --- | ---- | ------ |
| `meta-account-discover` | `0 18 * * *` | 03:00 | 전체 계정 자동 등록 (is_active=false) | `meta_ad_accounts` |
| `meta-account-sync` | `0 18 * * *` | 03:00 | 활성 계정 상세 갱신 + 비활성 자동 비활성화 | `meta_ad_accounts` |
| `meta-ad-objects-sync` | `0 18 * * *` | 03:00 | 광고 객체 + 소재 (updatedTime 증분) | `campaigns`, `adsets`, `ads`, `ad_creatives` |
| `meta-video-sync` | `0 18 * * *` | 03:00 | 활성 광고 참조 영상 메타데이터 | `ad_videos` |
| `meta-insights-fetch` | `0 19 * * *` | 04:00 | 인사이트 D-1, D-2 (ACTIVE/PAUSED 필터) | `daily_insights` |
| `meta-breakdowns-fetch` | `0 20 * * *` | 05:00 | Breakdown D-1 (ACTIVE/PAUSED 필터) | `daily_insights_breakdowns` |
| `meta-today-spend` | `*/15 * * * *` | 매 15분 | 당일 실시간 지출 (spend=0 스킵) | `today_spend` |
| `meta-today-spend-reset` | `5 15 * * *` | 00:05 | today_spend 초기화 | `today_spend` |

D-1 + D-2 재수집: Meta 전환 데이터 소급 업데이트 대응.

> `0 18 * * *`에 4개 job이 순차 실행: discover → sync → ad-objects → video

---

## 7. 에러 핸들링

```typescript
const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 5000, 15000];
// 613, 80004 → 지수 백오프 재시도
// 190 → 즉시 중단 + Slack
// 나머지 → sync_logs 기록 후 스킵
```

타임아웃 대응: 날짜 범위 분할, unique 지표 별도 호출, 대용량은 비동기(POST async=true).

---

## 8. 참고

- [Marketing API Reference v25.0](https://developers.facebook.com/docs/marketing-api/reference/v25.0)
- [Ad Account](https://developers.facebook.com/docs/marketing-api/reference/ad-account)
- [Campaign](https://developers.facebook.com/docs/marketing-api/reference/ad-campaign-group)
- [Ad Set](https://developers.facebook.com/docs/marketing-api/reference/ad-campaign)
- [Ad](https://developers.facebook.com/docs/marketing-api/reference/adgroup)
- [Ad Creative](https://developers.facebook.com/docs/marketing-api/reference/ad-creative)
- [Insights API](https://developers.facebook.com/docs/marketing-api/insights/)
- [Ad Account Insights](https://developers.facebook.com/docs/marketing-api/reference/ad-account/insights/)
- [Breakdowns](https://developers.facebook.com/docs/marketing-api/insights/breakdowns/)
