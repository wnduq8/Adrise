# Meta Ad Library Scraper - Agent Guide

Apify Actor for scraping Meta Ad Library with sequential multi-keyword search and optional advertiser-specific Page ID narrowing. Runtime is TypeScript + Puppeteer + Apify SDK on Node >= 20.

## Commands

```bash
# Development
npm start              # Alias for npm run start:dev
npm run start:dev      # Run src/main.ts with tsx
npm run start:prod     # Run compiled dist/main.js
npm run build          # Compile TypeScript to dist/
apify run              # Run locally with Apify storage

# Linting and formatting
npm run lint           # ESLint
npm run lint:fix       # ESLint --fix
npm run format         # Prettier --write .
npm run format:check   # Prettier --check .

# Deployment
apify login            # Authenticate with Apify
apify push             # Deploy Actor to Apify platform
```

There is no real test suite. `npm test` exits with code 1 intentionally.

`apify run` expects local Apify storage under `storage/`, but that directory is created at runtime and is not currently committed in this repo snapshot.

## Project Structure

```text
src/
  browser/
    launch.ts       buildLaunchOptions() for Puppeteer launch args
    page.ts         configurePage() for proxy auth, anti-detection, browser-context patches
  config/
    selectors.ts    CSS selectors, platform mask mappings, timing constants
  input/
    validate.ts     validateAndPrepareInput() for keyword/pageId pairing
  proxy/
    resolver.ts     getProxyUrl() for Apify proxy or custom proxy
  scraper/
    extract.ts      extractAds() via page.evaluate()
    keyword.ts      processKeyword() navigation + hydration + scroll + extract
    scroll.ts       scrollForAds() round loop, rate-limit detection, backoff
    url.ts          buildAdLibraryUrl()
  utils/
    format.ts       reusable date formatter helper, currently unused by scraper
    time.ts         delay()
  main.ts           Actor lifecycle, sequential keyword loop, storage writes
  routes.ts         unused stub
  types.ts          Input, AdData, ProxyConfiguration
.actor/
  actor.json
  input_schema.json
  output_schema.json
  dataset_schema.json
simulation/
  input.json
  output.json
  page.html
```

## Actual Runtime Flow

The current implementation is single-browser and sequential.

1. `Actor.init()`
2. register an `aborting` handler that waits 1 second and exits
3. read `Input` with `Actor.getInput()`
4. `validateAndPrepareInput()` returns trimmed `{ keyword, pageId }` pairs
5. resolve proxy with `getProxyUrl()`
6. launch Puppeteer once
7. for each keyword:
   - create a fresh page
   - run `configurePage()`
   - execute `processKeyword()` inside a per-keyword timeout
   - push extracted ads to the dataset
8. wait `INTER_KEYWORD_DELAY_MS` between keywords
9. save `SUMMARY`
10. attempt `PAGE_SCREENSHOT` in the last-keyword success path
11. `Actor.exit()`

If a keyword throws or times out, `main.ts` attempts a recovery `extractAds()` call before recording an error or partial result in the summary.

## Input Semantics

`src/input/validate.ts` matters more than the schema prose:

- `keywords` must exist and contain at least one non-empty trimmed value
- max 5 non-empty keywords per run
- `pageIds` is optional and index-matched to `keywords`
- pairing happens before blank keywords are filtered, preserving alignment

Example:

```ts
keywords = ['nike', ' ', 'running shoes']
pageIds = ['111', '222', '333']
// => [{ keyword: 'nike', pageId: '111' }, { keyword: 'running shoes', pageId: '333' }]
```

`Input` currently supports:

- `keywords`
- `pageIds`
- `country`
- `adType`
- `activeStatus`
- `mediaType`
- `startDateMin`
- `startDateMax`
- `sortBy`
- `proxy`
- `maxResults`
- `requestHandlerTimeoutSecs`

## URL Building

`buildAdLibraryUrl()` constructs a Meta Ad Library URL using:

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
- optional `view_all_page_id` when `pageId` is present

Page IDs are used to narrow a keyword to one advertiser's page. This is a real implemented feature, not just schema text.

## Proxy Behavior

Residential proxy is the intended default.

- `.actor/input_schema.json` defaults to Apify proxy group `RESIDENTIAL`
- `getProxyUrl()` also falls back to `['RESIDENTIAL']` when Apify proxy is enabled without explicit groups
- custom proxy URLs are supported when `useApifyProxy === false`
- the code can run without proxy, but pagination reliability may degrade badly

Do not casually switch the default to datacenter proxies. The codebase assumes Meta rate-limits GraphQL pagination from those IPs.

## Browser Setup

### `buildLaunchOptions()`

- headless Chrome
- no-sandbox / CI-friendly flags
- automation-reduction flags
- optional `--proxy-server=<host>`

### `configurePage()`

- authenticates proxy credentials when embedded in the proxy URL
- spoofs `navigator.webdriver`, `navigator.plugins`, and `navigator.languages`
- patches `IntersectionObserver` and stores observer metadata on `window.ioRegistry`
- injects `window.__name = (target) => target`
- sets viewport to `1920x1080`
- sets fixed Chrome 131 user agent and request headers

Note: the current scroll loop does not directly invoke `window.ioRegistry`. It still relies on natural scroll behavior and scroll nudges.

## Keyword Processing

`processKeyword()` in `src/scraper/keyword.ts` does the per-keyword work.

- navigation uses `waitUntil: 'domcontentloaded'`
- navigation timeout is `NAV_TIMEOUT_MS = 60_000`
- navigation retries once, so there are 2 total attempts
- after navigation it logs diagnostics about:
  - current URL
  - title
  - readyState
  - ad count
  - cookie wall / login wall / error page presence
- it waits up to 15 seconds for the first ad selector, then waits another 2 seconds for hydration
- it calls `scrollForAds()`
- it always calls `extractAds()` afterward, even if scrolling was interrupted

Per-keyword timeout is enforced by `main.ts`, not inside `processKeyword()`:

```ts
Math.max((requestHandlerTimeoutSecs ?? 300) * 1000 - 30_000, 60_000)
```

## Scroll Logic

The active implementation in `src/scraper/scroll.ts` is:

- monitor GraphQL requests and responses
- detect rate-limit responses via `1675004` or "Rate limit exceeded"
- detect responses that look like ad payloads
- count loaded ads from `SELECTORS.profileImg`
- stop when:
  - `maxResults` is reached
  - the page shows a "no more results" signal
  - 5 consecutive scroll rounds add no new ads

### Scroll strategies actually used

- low-failure rounds:
  - `smoothScrollDown()`
  - `naturalMouseWheel()`
- after 2 consecutive failures:
  - `bounceAndApproach()`

After each round the code:

- waits for network idle up to 3 seconds
- waits an extra idle delay
- polls up to 8 times for new ads
- applies small up/down nudges on odd ticks

Do not describe the current implementation as using `PageDown`, `End`, or 12 idle rounds. That is stale.

## Extraction Rules

`extractAds()` uses `page.evaluate()` and the selectors/constants from `src/config/selectors.ts`.

### What is extracted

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

### Details

- ad anchor selector: `img._8nqq`
- dedupe is by Library ID
- Library ID parsing supports Korean and English labels
- date parsing supports Korean dotted dates and English month-name dates
- active status checks for exact `"활성"` or `"Active"`
- platform icon detection uses `mask-position` with +/- 2 px tolerance
- Instagram has two known coordinates in the current mapping
- images are taken from `scontent` URLs containing `s600x600`
- videos come from `video[src]` plus optional posters
- CTA prefers Facebook redirect URLs and falls back to direct external links

`src/utils/format.ts` contains a reusable `formatDate()` helper, but the live extraction path currently uses an inline formatter inside `extractAds()`.

## Actor Storage

Dataset items follow `AdData` in `src/types.ts`.

Key-value store writes:

- `SUMMARY` is always written near the end of the run
- `PAGE_SCREENSHOT` is attempted in the final keyword success path

`.actor/dataset_schema.json` defines two dataset views:

- `overview`
- `creatives`

`.actor/output_schema.json` exposes the overview dataset URL.

## Template Artifacts and Unused Pieces

These are present but not used by the active scraper path:

- `playwright`
- `@crawlee/playwright`
- `@crawlee/puppeteer`
- `camoufox-js`
- `src/routes.ts`

Other notes:

- `src/utils/format.ts` is implemented, not a stub
- `.actor/actor.json` still has template metadata from `ts-crawlee-playwright-camoufox`
- the real runtime and Docker image use Puppeteer + Chrome

## Module System

Critical rule: all internal imports use `.js` extensions.

```ts
import { delay } from '../utils/time.js';
```

Do not remove the extension. This project relies on NodeNext ESM semantics.

## Logging and Error Handling

- use `apify` log, not `console.log`
- caught errors are typed as `unknown` and narrowed
- per-keyword failures are recorded in the summary and do not abort the whole run
- fatal top-level failures go through `main().catch()` and exit with status 1

## Dockerfile

The Dockerfile builds and runs on `apify/actor-node-puppeteer-chrome:22`.

- builder stage installs full dependencies and runs `npm run build`
- final stage installs production dependencies
- `dist/` is copied from the builder stage
- entrypoint is `node dist/main.js`

## Ask Before

- installing or removing npm packages
- changing proxy defaults, especially removing `RESIDENTIAL`
- modifying the Dockerfile
- running `apify push`
- deleting datasets or key-value stores
