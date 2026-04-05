# @adrise/collector

Meta Ads 데이터 수집 전용 Cloudflare Worker. 크론 트리거 + Workflow로 계정별 독립 수집.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

이 Worker는 `scheduled()` 핸들러와 `fetch()` (health endpoint)만 포함. 모든 수집 로직은 패키지에 위치:

- `@adrise/core-meta-ads` — Meta Graph API 클라이언트, 수집 job 구현 (backfill, realtime, today-spend 등)
- `@adrise/core-collector` — Job 인터페이스, retry, error 클래스
- `@adrise/infra-d1` — D1 스키마 + Drizzle 클라이언트
- `@adrise/infra-kv` — KV 클라이언트 (Zod 검증 포함)

## Architecture

```
src/
  index.ts    - Worker entry: fetch(health) + scheduled(cron dispatcher)
  workflow.ts - MetaAccountWorkflow: 계정별 5-step Workflow (account-sync → ad-objects → videos → backfill-insights → breakdowns)
  env.ts      - Zod env/bindings validation (DB, KV, META_ACCESS_TOKEN 등)
```

### Data Flow

```
Cron triggers
  ├─ 0 21 * * * (daily) ──→ accountDiscoverJob → MetaAccountWorkflow/계정
  │                          └─ 5 steps: sync → objects → videos → backfill(D-30) → breakdowns
  ├─ */30 * * * * ─────────→ realtimeInsightsFetchJob (오늘, ad 레벨, 21필드)
  ├─ */15 * * * * ─────────→ todaySpendFetchJob (캠페인 합산)
  └─ 5 15 * * * ───────────→ todaySpendResetJob (today_spend DELETE)

Meta Graph API → D1 (daily_insights, today_spend, campaigns, ads, ...)
                 KV (realtime dedup 타임스탬프, alert config)
```

## Cron Schedules

| Cron | KST | 주기 | 용도 | 다중 계정 처리 |
| --- | --- | --- | --- | --- |
| `0 21 * * *` | 06:00 | 1일 1회 | Workflow: account-sync → ad-objects → videos → backfill insights (D-30~D-1, 39필드, 3레벨) → breakdowns | Workflow 인스턴스/계정 (병렬, 독립 retry) |
| `*/30 * * * *` | 매 30분 | 30분 | Realtime insights: 오늘 ad 레벨, 21개 핵심 필드 | 순차 + KV dedup + 계정 간 2초 sleep |
| `*/15 * * * *` | 매 15분 | 15분 | Today spend: 캠페인 레벨 5필드 (예산 페이지용) | 순차 (기존 패턴) |
| `5 15 * * *` | 00:05 | 1일 1회 | today_spend 테이블 초기화 | 전체 DELETE (계정 무관) |

## Bindings

| Binding | Type | Purpose |
| --- | --- | --- |
| `DB` | D1 | `adrise-marketing-db` — 캠페인, 인사이트, 소재 등 관계형 데이터 |
| `KV` | KV Namespace | realtime dedup 타임스탬프, alert config |
| `META_ACCOUNT_WORKFLOW` | Workflow | 계정별 5-step 수집 Workflow |
| `META_ACCESS_TOKEN` | Secret | Meta System User 토큰 (.dev.vars) |
| `META_API_VERSION` | Env | Meta Graph API 버전 (default: v25.0) |
| `META_API_BASE_URL` | Env | Meta Graph API base URL |

## Local Development

```bash
pnpm dev:collector
```

`wrangler dev`로 로컬 실행. 크론 수동 트리거:

```bash
# Realtime insights (30분 크론)
curl "http://localhost:8793/cdn-cgi/handler/scheduled?cron=*/30+*+*+*+*"

# Today spend (15분 크론)
curl "http://localhost:8793/cdn-cgi/handler/scheduled?cron=*/15+*+*+*+*"

# Daily workflow (account-discover + Workflow)
curl "http://localhost:8793/cdn-cgi/handler/scheduled?cron=0+21+*+*+*"

# Today spend reset
curl "http://localhost:8793/cdn-cgi/handler/scheduled?cron=5+15+*+*+*"

# Health check
curl http://localhost:8793/health
```
