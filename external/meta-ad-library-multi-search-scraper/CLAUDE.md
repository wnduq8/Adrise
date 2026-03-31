# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Meta Ad Library Multi-Search Scraper is an Apify Actor that scrapes ads from Meta Ad Library with:

- sequential multi-keyword runs
- optional per-keyword Facebook Page ID narrowing
- Puppeteer + Chrome runtime
- Apify dataset and key-value-store outputs

The runtime implementation is pure Puppeteer. Some dependencies and actor metadata still reflect an older Playwright/Camoufox template, but they are not used by the scraper code.

## Commands

```bash
npm start             # Alias for npm run start:dev
npm run start:dev     # Run src/main.ts with tsx
npm run start:prod    # Run compiled dist/main.js
npm run build         # Compile TypeScript to dist/
npm run lint          # Run ESLint
npm run lint:fix      # Run ESLint with --fix
npm run format        # Prettier --write .
npm run format:check  # Prettier --check .
apify run             # Run locally with Apify storage
apify push            # Deploy Actor to Apify platform
```

There are no automated tests. `npm test` exits with code 1 by design.

`apify run` uses `storage/key_value_stores/default/INPUT.json` after local Apify storage has been initialized. The `storage/` directory is runtime-generated and is not currently committed in this repo snapshot.

## Module System

- ESM project (`"type": "module"`)
- `module` and `moduleResolution` are both `NodeNext`
- all internal imports must use `.js` extensions, including TypeScript source imports
- `tsconfig.json` includes `lib: ["DOM"]` because `page.evaluate()` callbacks use browser DOM types

Example:

```ts
import { delay } from '../utils/time.js';
```

## Core Workflow

`src/main.ts` orchestrates the run:

1. `Actor.init()`
2. register `Actor.on('aborting')` cleanup handler
3. `Actor.getInput<Input>()`
4. `validateAndPrepareInput()` returns trimmed `{ keyword, pageId }` pairs
5. `getProxyUrl()` resolves Apify proxy, custom proxy, or no proxy
6. launch Puppeteer once
7. for each keyword:
   - open a fresh page
   - `configurePage()`
   - run `processKeyword()` under a per-keyword timeout
   - `Actor.pushData()` when ads were extracted
8. wait 3 seconds between keywords
9. save `SUMMARY` to the key-value store
10. attempt `PAGE_SCREENSHOT` only in the final keyword success path
11. `Actor.exit()`

Per-keyword timeout is derived as:

```ts
Math.max((requestHandlerTimeoutSecs ?? 300) * 1000 - 30_000, 60_000)
```

If a keyword throws or times out, `main.ts` attempts a recovery `extractAds()` on the still-open page before recording a partial/error summary entry.

## Input Handling

`src/input/validate.ts` is stricter than the schema description alone:

- `keywords` is required and must contain at least one non-empty string after trimming
- maximum 5 non-empty keywords per run
- `pageIds` is optional and index-matched to `keywords`
- pairing happens before blank keywords are filtered, so page ID alignment is preserved

Example:

```ts
keywords = ['nike', '   ', 'shoes']
pageIds = ['111', '222', '333']
// => [{ keyword: 'nike', pageId: '111' }, { keyword: 'shoes', pageId: '333' }]
```

## Proxy Behavior

Residential proxy is the expected default. The code assumes Meta rate-limits GraphQL pagination heavily on datacenter IPs.

- schema default: `{ useApifyProxy: true, apifyProxyGroups: ['RESIDENTIAL'] }`
- `getProxyUrl()` falls back to `['RESIDENTIAL']` when Apify proxy is enabled but no group is provided
- if `useApifyProxy === false` and `proxyUrls` is present, the first custom proxy URL is used
- if neither Apify proxy nor custom proxy is available, the run proceeds without proxy

Be careful: no-proxy or datacenter proxy runs may still load the initial page but fail to paginate reliably.

## Browser Setup

`src/browser/launch.ts` and `src/browser/page.ts` do the browser setup.

### `buildLaunchOptions()`

- runs headless Chrome
- adds anti-detection and CI-friendly flags (`--no-sandbox`, `--disable-dev-shm-usage`, etc.)
- adds `--proxy-server=<host>` when a proxy URL exists

### `configurePage()`

- authenticates proxy credentials embedded in the proxy URL
- hides `navigator.webdriver`
- spoofs `navigator.plugins` and `navigator.languages`
- patches `IntersectionObserver` and records observers on `window.ioRegistry`
- injects `window.__name = (target) => target` to avoid tsx/esbuild helper issues in browser context
- sets viewport to `1920x1080`
- sets a fixed Chrome 131 user agent
- sets `Accept-Language` and `Accept` headers

The current scroll implementation does not directly call the stored `ioRegistry`; pagination still relies on natural scrolling, mouse wheel input, and scroll nudges.

## Keyword Processing

`src/scraper/keyword.ts` handles each keyword/pageId pair.

- `buildAdLibraryUrl()` builds a Meta Ad Library URL with:
  - `active_status`
  - `ad_type`
  - `country`
  - `q`
  - `search_type=keyword_unordered`
  - `media_type`
  - optional `start_date[min]`
  - optional `start_date[max]`
  - `sort_data[mode]`
  - `sort_data[direction]=desc`
  - optional `view_all_page_id`
- navigation uses `page.goto(..., { waitUntil: 'domcontentloaded', timeout: 60_000 })`
- navigation is retried once, so there are 2 total attempts with a 5-second delay between attempts
- navigation diagnostics are logged before and after hydration wait
- hydration wait is `waitForSelector(SELECTORS.profileImg, { timeout: 15_000 })` plus an extra 2-second settle delay
- after scrolling, extraction always runs, even if scrolling was interrupted

## Scrolling Strategy

`src/scraper/scroll.ts` is more specific than the old docs.

### What it does

- counts currently loaded ads from `SELECTORS.profileImg`
- watches GraphQL requests and responses
- detects rate-limit responses (`1675004`, "Rate limit exceeded")
- detects likely ad-data responses
- stops early when:
  - `maxResults` is reached
  - the page signals there are no more results
  - 5 consecutive scroll rounds load no new ads

### Scroll rounds

- rounds 1-2 of a failure streak use:
  - `smoothScrollDown()`
  - `naturalMouseWheel()`
- after 2 consecutive failures, rounds switch to `bounceAndApproach()`
- after each round, the code:
  - waits for network idle up to 3 seconds
  - waits an extra idle delay
  - polls up to 8 times for new ads
  - applies small up/down nudges on odd polling ticks

This means:

- `8` is the polling tick budget inside `waitForNewAds()`
- `5` is the real "no new ads" round limit
- there is no `PageDown`/`End key` strategy in the current implementation

## Data Extraction

`src/scraper/extract.ts` runs entirely inside `page.evaluate()`.

- anchor selector: `img._8nqq`
- dedupe key: Meta Library ID
- output includes the search `keyword` and the matched `pageId`
- Library ID parsing supports Korean and English text
- start date parsing supports:
  - `2024. 1. 5`
  - `Jan 5, 2024`
- active detection checks for exact `"활성"` or `"Active"`
- platform detection uses `mask-position` with a +/- 2 px tolerance
- supported platform mappings currently include:
  - Facebook
  - Instagram (`0,-822` and `0,-713`)
  - Audience Network
  - Messenger
  - Threads
- image extraction prioritizes `scontent` images with `s600x600` in the URL
- video extraction reads `video[src]` and optional poster URLs
- CTA extraction prefers Facebook redirect URLs and falls back to direct external links
- each record gets `scrapeDate = new Date().toISOString()`

Note: `src/utils/format.ts` contains a reusable `formatDate()` helper, but the live extraction path currently uses an inline formatter inside `extractAds()`.

## Important Files

```text
src/
  browser/
    launch.ts        Puppeteer launch options
    page.ts          Page anti-detection and browser-context patches
  config/
    selectors.ts     CSS selectors, mask-position mappings, timing constants
  input/
    validate.ts      Input validation and keyword/pageId pairing
  proxy/
    resolver.ts      Proxy resolution
  scraper/
    extract.ts       DOM extraction
    keyword.ts       Per-keyword navigation, hydration, scroll, extract
    scroll.ts        Scroll loop, GraphQL monitoring, retry/backoff logic
    url.ts           Meta Ad Library URL builder
  utils/
    format.ts        Reusable date formatter helper, currently unused by scraper
    time.ts          Delay helper
  main.ts            Actor orchestration
  routes.ts          Unused stub
  types.ts           Shared TypeScript types
.actor/
  actor.json         Actor metadata
  input_schema.json  Actor input schema
  output_schema.json Output overview link
  dataset_schema.json Dataset fields and views
simulation/
  input.json         Example input
  output.json        Example output
  page.html          Offline HTML sample
```

## Actor Input and Output

### Input schema

Current schema fields in `.actor/input_schema.json`:

- `keywords` required, max 5
- `pageIds` optional, max 5
- `country` default `KR`, prefill `US`
- `adType` default `all`
- `activeStatus` default `all`
- `mediaType` default `all`
- `startDateMin`
- `startDateMax`
- `sortBy` default `relevancy_monthly_grouped`
- `maxResults` default `100`, min `1`, max `200`
- `proxy` default Apify RESIDENTIAL proxy
- `requestHandlerTimeoutSecs` default `300`, min `60`, max `600`

### Dataset output

`AdData` in `src/types.ts` currently contains:

- `libraryID`
- `keyword`
- `pageId`
- `brand`
- `brandImg`
- `body`
- `startDate`
- `isActive`
- `platforms`
- `images`
- `videos`
- `ctaLink`
- `scrapeDate`

The key-value store also contains:

- `SUMMARY`
- optionally `PAGE_SCREENSHOT`

`.actor/dataset_schema.json` defines `overview` and `creatives` dataset views.

## Template Artifacts and Unused Pieces

These exist but are not part of the active scraper path:

- `playwright`
- `@crawlee/playwright`
- `@crawlee/puppeteer`
- `camoufox-js`
- `src/routes.ts`

Additional nuance:

- `src/utils/format.ts` is implemented, but not imported by the scraper
- `.actor/actor.json` still carries the historical template ID `ts-crawlee-playwright-camoufox`
- the Docker image and runtime code use Puppeteer + Chrome, not Playwright or Camoufox

## Dockerfile

The Dockerfile is a two-stage build on `apify/actor-node-puppeteer-chrome:22`.

- builder stage installs dependencies and runs `npm run build`
- final stage installs production dependencies
- `dist/` is copied from the builder stage
- the repo is then copied into the final image
- entrypoint is `node dist/main.js`

## Code Style and Safety

- 4-space indentation
- single quotes
- 120-char Prettier width
- prefer named imports and `import type`
- use `apify` log, not `console.log`
- caught errors are typed as `unknown` and narrowed

Ask before:

- running `apify push`
- changing proxy defaults or removing RESIDENTIAL
- modifying the Dockerfile
- installing or removing packages
