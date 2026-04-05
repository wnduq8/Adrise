# @adrise/core-collector

Job dispatcher framework for the collector Worker. Provides interfaces, retry logic, and error types for building data collection pipelines.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

This package defines the `CollectorJob` interface and a dispatcher that routes cron events to registered jobs. It contains no concrete job implementations — those belong in platform-specific core packages (e.g., `@adrise/core-meta-ads`).

## Architecture

```
src/
  types.ts       - CollectorJob, CollectorDeps, JobResult, Dispatcher interfaces
  dispatcher.ts  - createDispatcher() factory
  retry.ts       - withRetry() exponential backoff utility
  errors.ts      - CollectorError, RateLimitError, AuthError
  index.ts       - Public API exports
```

## Adding a New Collection Job

1. Create a platform-specific core package (e.g., `packages/core/meta-ads`)
2. Implement the `CollectorJob` interface:

```typescript
import type { CollectorJob } from '@adrise/core-collector'

export const metaCampaignSyncJob: CollectorJob = {
  name: 'meta-campaign-sync',
  crons: ['0 0 * * *'],
  async execute(deps) {
    // Fetch data from API, transform, upsert into deps.d1
    return { success: true, recordsProcessed: 42 }
  },
}
```

3. Register in `apps/collector/src/index.ts`:

```typescript
const dispatcher = createDispatcher([
  metaCampaignSyncJob,
])
```
