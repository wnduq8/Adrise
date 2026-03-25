# @egnis/collector

Cron-triggered Cloudflare Worker for collecting data from external marketing APIs (Meta Ads, GA4, etc.) and storing results in D1 and KV.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

This Worker contains only the `scheduled()` handler entry point. All business logic lives in packages:

- `@egnis/core-collector` — Job dispatcher framework
- `@egnis/infra-d1` — D1 database access
- `@egnis/infra-kv` — KV storage access

## Architecture

```
src/
  index.ts  - Worker entry (scheduled handler)
  env.ts    - Zod env/bindings validation
```

## Cron Schedules

| Cron            | Frequency         | Purpose                     |
| --------------- | ----------------- | --------------------------- |
| `0 * * * *`     | Every hour        | Time-sensitive metrics fetch |
| `0 0 * * *`     | Daily at midnight  | Structural sync + reports   |

## Local Development

```bash
pnpm dev:collector
```

This runs `wrangler dev --test-scheduled`, which exposes an HTTP endpoint to manually trigger cron events.
# 2026-03-25
