# @egnis/web

Cloudflare Worker application — runtime composition of all packages.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

This app assembles the frontend (TanStack Start + React) and backend (tRPC via Hono) into a single Cloudflare Worker. It contains no business logic — only runtime wiring.

## Architecture

```
src/
  routes/
    __root.tsx          - Root layout with QueryClientProvider
    index.tsx           - Home page composing UI components
    api/trpc/$.ts       - Wildcard API route delegating to tRPC
  trpc/
    app-router.ts       - Root tRPC router (assembles package routers)
    client.ts           - tRPC client + TanStack Query setup
  router.tsx            - TanStack Router configuration
```

## Development

```bash
pnpm dev        # Start dev server on port 3000
pnpm build      # Build for production
pnpm deploy     # Build and deploy to Cloudflare
```
