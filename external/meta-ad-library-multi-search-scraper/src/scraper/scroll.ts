// IMPORTANT: Facebook rate-limits GraphQL API requests from datacenter IPs
// (error code 1675004). Residential proxy is required for pagination to work.
// This module relies on the browser's natural IntersectionObserver firing
// during scroll — it does NOT force-fire IO callbacks.

import { log } from 'apify';
import type { Page } from 'puppeteer';

import {
    MAX_NO_NEW_ADS_ATTEMPTS,
    MOUSE_WHEEL_COUNT,
    MOUSE_WHEEL_DELAY_MS,
    MOUSE_WHEEL_DELTA,
    NETWORK_IDLE_TIMEOUT_MS,
    SCROLL_DELAY_MS,
    SCROLL_STEP_DELAY_MS,
    SCROLL_STEP_PX,
    SCROLL_STEPS,
    SELECTORS,
} from '../config/selectors.js';
import { delay } from '../utils/time.js';

// ---------------------------------------------------------------------------
// GraphQL response monitoring — detect rate limits & track successful fetches
// ---------------------------------------------------------------------------

class GraphqlMonitor {
    /** Total GraphQL requests observed this round. */
    requestCount = 0;

    /** Number of rate-limit errors observed this round. */
    rateLimitCount = 0;

    /** Number of responses that contained ad data. */
    adDataCount = 0;

    /** Whether we've logged the first response sample (once per run). */
    sampleLogged = false;

    /** Current backoff multiplier (grows on rate limits, resets on success). */
    backoffMs = 5_000;

    /** Reset per-round counters. */
    resetRound(): void {
        this.requestCount = 0;
        this.rateLimitCount = 0;
        this.adDataCount = 0;
    }

    /** Double the backoff (capped at 60s). */
    increaseBackoff(): void {
        this.backoffMs = Math.min(this.backoffMs * 2, 60_000);
    }

    /** Reset backoff to initial value (on success). */
    resetBackoff(): void {
        this.backoffMs = 5_000;
    }
}

/**
 * Counts ad profile images currently visible in the DOM.
 */
async function countAds(page: Page): Promise<number> {
    return page.evaluate((selector) => document.querySelectorAll(selector).length, SELECTORS.profileImg);
}

/**
 * Returns a jittered delay: baseMs ± 20 %, to make timing less predictable.
 */
function jitter(baseMs: number): number {
    return Math.round(baseMs * (0.8 + Math.random() * 0.4));
}

// ---------------------------------------------------------------------------
// "No more results" detection — used as a scroll loop exit condition
// ---------------------------------------------------------------------------

/**
 * Checks whether the page indicates that all results have been loaded.
 * Meta Ad Library shows "No more results" / "결과가 없습니다" / "더 이상 결과가 없습니다"
 * when the full list has been rendered. Detecting this avoids needless scroll rounds.
 */
async function checkNoMoreResults(page: Page): Promise<boolean> {
    try {
        return page.evaluate(() => {
            // Explicit "no results" ARIA label
            if (document.querySelector('[aria-label="No results"]')) return true;

            // Check for text hints in <span> elements
            const found = Array.from(document.querySelectorAll('span, div')).some((el) => {
                const text = (el.textContent ?? '').toLowerCase();
                return /no (more )?result|결과가 없|더 이상|모든 결과를 표시|all results/.test(text);
            });
            if (found) return true;

            // Heuristic: if we're at the bottom and there's no loader/progressbar,
            // the list is likely exhausted.
            const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 50;
            const hasLoader = !!(
                document.querySelector('[aria-label="Loading"]') ??
                document.querySelector('[role="progressbar"]') ??
                document.querySelector('._9ace') ??
                document.querySelector('._9acf')
            );
            if (atBottom && !hasLoader) return true;

            return false;
        });
    } catch {
        return false;
    }
}

// ---------------------------------------------------------------------------
// Diagnostics (kept lean — only fires on key moments, not every round)
// ---------------------------------------------------------------------------

/**
 * Dumps key DOM metrics for diagnosing scroll issues.
 */
async function logScrollDiagnostics(page: Page, label: string): Promise<void> {
    try {
        const info = await page.evaluate((profileSelector) => {
            const html = document.documentElement;
            const { body } = document;

            const containerInfo = [
                { name: 'html', el: html as Element },
                { name: 'body', el: body as Element },
            ].map((c) => ({
                name: c.name,
                scrollHeight: c.el.scrollHeight,
                clientHeight: c.el.clientHeight,
                scrollTop: (c.el as HTMLElement).scrollTop,
            }));

            const loaderExists = !!(
                document.querySelector('[aria-label="Loading"]') ??
                document.querySelector('[role="progressbar"]') ??
                document.querySelector('._9ace') ??
                document.querySelector('._9acf')
            );

            const noMoreResults = !!(
                document.querySelector('[aria-label="No results"]') ??
                Array.from(document.querySelectorAll('span')).find((el) =>
                    /no (more )?result|결과가 없|더 이상/.test(el.textContent ?? ''),
                )
            );

            return {
                containerInfo,
                loaderExists,
                noMoreResults,
                scrollY: window.scrollY,
                innerHeight: window.innerHeight,
                docScrollHeight: document.documentElement.scrollHeight,
                adCount: document.querySelectorAll(profileSelector).length,
            };
        }, SELECTORS.profileImg);

        log.info(`[scroll-diag ${label}]`, info);
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        log.warning(`[scroll-diag ${label}] Failed: ${msg}`);
    }
}

// ---------------------------------------------------------------------------
// Scroll primitives — gentle, human-like, minimal GraphQL triggering
// ---------------------------------------------------------------------------

/**
 * Scrolls down smoothly in small steps with ease-out timing.
 * This is the primary scroll action — the browser's native IO will fire
 * naturally as content enters the viewport.
 */
async function smoothScrollDown(page: Page): Promise<void> {
    // Phase 1: native smooth scroll
    const moved = await page.evaluate((totalPx) => {
        const before = window.scrollY;
        window.scrollBy({ top: totalPx, behavior: 'smooth' });
        return window.scrollY !== before || before < document.documentElement.scrollHeight - window.innerHeight;
    }, SCROLL_STEP_PX * SCROLL_STEPS);

    if (moved) {
        await delay(jitter(700));
    }

    // Phase 2: small ease-out micro-steps to generate scroll events
    for (let i = 0; i < SCROLL_STEPS; i++) {
        const progress = i / SCROLL_STEPS;
        const easeFactor = 1 - progress * progress;
        const stepPx = Math.max(10, Math.round(SCROLL_STEP_PX * easeFactor));
        const stepDelay = Math.round(SCROLL_STEP_DELAY_MS * (0.5 + progress));

        await page.evaluate((px) => {
            window.scrollBy({ top: px, behavior: 'instant' });
        }, stepPx);
        await delay(jitter(stepDelay));
    }
}

/**
 * Fires mouse wheel events at viewport center — supplements scroll events.
 */
async function naturalMouseWheel(page: Page): Promise<void> {
    const viewport = page.viewport();
    if (!viewport) return;

    const cx = viewport.width / 2;
    const cy = viewport.height / 2;
    await page.mouse.move(cx, cy);

    for (let i = 0; i < MOUSE_WHEEL_COUNT; i++) {
        const delta = jitter(MOUSE_WHEEL_DELTA);
        await page.mouse.wheel({ deltaY: delta });
        await delay(jitter(MOUSE_WHEEL_DELAY_MS));
    }
}

/**
 * Bounce-and-approach strategy: scrolls UP significantly (3x viewport),
 * pauses, then slowly scrolls DOWN back to the bottom with mouse wheel.
 *
 * This forces the browser to re-evaluate IntersectionObserver entries
 * for sentinel elements near the bottom of the ad list — when the sentinel
 * re-enters the viewport from above, IO fires and triggers GraphQL
 * pagination requests.
 *
 * This is more effective than fullPageReScroll because:
 * 1. Shorter travel distance → faster
 * 2. The sentinel definitely leaves + re-enters the viewport
 * 3. The mouse wheel events closely mimic real user behavior
 */
async function bounceAndApproach(page: Page): Promise<void> {
    const viewportHeight = await page.evaluate(() => window.innerHeight);
    const bounceUpPx = viewportHeight * 3;

    log.info(`[scroll] Bounce-and-approach: scrolling up ${bounceUpPx}px then slowly back down`);

    // Phase 1: Jump UP significantly to move sentinel out of viewport
    await page.evaluate((px) => {
        window.scrollBy({ top: -px, behavior: 'instant' });
    }, bounceUpPx);
    await delay(jitter(800));

    // Phase 2: Slowly scroll back down with smooth scroll + mouse wheel
    // This ensures sentinel re-enters viewport naturally, triggering IO
    const targetY = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    const currentY = await page.evaluate(() => window.scrollY);
    const distanceToBottom = targetY - currentY;
    const chunkPx = Math.round(viewportHeight * 0.5);
    const chunks = Math.ceil(distanceToBottom / chunkPx);

    for (let i = 0; i < chunks; i++) {
        await page.evaluate((px) => {
            window.scrollBy({ top: px, behavior: 'smooth' });
        }, chunkPx);
        await delay(jitter(600));

        // Add mouse wheel events on the last few chunks (near the sentinel)
        if (i >= chunks - 3) {
            await naturalMouseWheel(page);
            await delay(jitter(400));
        }
    }

    // Phase 3: Ensure we're at the very bottom
    await page.evaluate(() => {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    });
    await delay(jitter(500));
}

// ---------------------------------------------------------------------------
// Waiting for new ads — passive polling with gentle scroll nudges
// ---------------------------------------------------------------------------

/**
 * Polls until new ads appear or the tick budget is exhausted.
 * On each tick, applies a small scroll nudge to keep IO alive.
 */
async function waitForNewAds(page: Page, countBefore: number): Promise<number> {
    for (let tick = 0; tick < 8; tick++) {
        await delay(SCROLL_DELAY_MS.pollInterval);
        const current = await countAds(page);
        if (current > countBefore) {
            log.info(`New ads loaded: ${countBefore} → ${current}`);
            return current;
        }
        // Small scroll nudge: scroll up a bit, then back down to re-trigger IO
        if (tick % 2 === 1) {
            await page.evaluate(() => {
                window.scrollBy({ top: -200, behavior: 'instant' });
            });
            await delay(200);
            await page.evaluate(() => {
                window.scrollBy({ top: 250, behavior: 'smooth' });
            });
            await delay(300);
        }
    }
    return countAds(page);
}

// ---------------------------------------------------------------------------
// Scroll round — one iteration of the scroll loop
// ---------------------------------------------------------------------------

/**
 * One round of scrolling. Strategy progresses with consecutive failures:
 * - Attempts 1-2: smooth scroll + mouse wheel (fast, minimal)
 * - Attempts 3+: bounce-and-approach (scroll up 3x viewport, slowly back down)
 */
async function scrollRound(
    page: Page,
    countBefore: number,
    consecutiveFailures: number,
    monitor: GraphqlMonitor,
): Promise<number> {
    // If rate-limited, wait before doing anything
    if (monitor.rateLimitCount > 0) {
        const waitMs = Math.min(monitor.backoffMs, 30_000);
        log.info(`[scroll] Rate limit detected — backing off ${waitMs}ms`);
        await delay(waitMs);
        monitor.increaseBackoff();
    }

    // Reset per-round counters
    monitor.resetRound();

    if (consecutiveFailures < 2) {
        // Gentle scroll: smooth down + mouse wheel
        await smoothScrollDown(page);
        await naturalMouseWheel(page);
    } else {
        // Bounce-and-approach: go up 3x viewport, slowly scroll back to bottom
        await bounceAndApproach(page);
    }

    // Wait for network to settle
    try {
        await page.waitForNetworkIdle({ timeout: NETWORK_IDLE_TIMEOUT_MS, idleTime: 500 });
    } catch {
        // Timeout OK — SPA keeps firing requests
    }

    // Extra wait for React to render new DOM nodes
    await delay(jitter(SCROLL_DELAY_MS.afterIdle));

    return waitForNewAds(page, countBefore);
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

/**
 * Scrolls the page until `maxResults` ads are loaded or the retry budget
 * is exhausted. Uses gentle, natural scrolling to avoid GraphQL rate limits.
 *
 * Returns the final count of ad profile images found on the page.
 */
export async function scrollForAds(page: Page, maxResults: number): Promise<number> {
    let noNewAdsCount = 0;
    let totalRounds = 0;

    // GraphQL monitoring state
    const monitor = new GraphqlMonitor();

    // Per-round request log (for summary logging)
    const roundRequests: string[] = [];

    // --- Network listeners ---------------------------------------------------
    page.on('request', (req) => {
        const url = req.url();
        if (url.includes('api/graphql')) {
            monitor.requestCount++;
            roundRequests.push(`${req.method()} ${url.slice(0, 100)}`);
        }
    });

    page.on('response', async (res) => {
        const url = res.url();
        if (!url.includes('api/graphql')) return;

        roundRequests.push(`RESP ${res.status()} ${url.slice(0, 100)}`);

        try {
            const body = await res.text();

            // Detect rate limit
            if (body.includes('Rate limit exceeded') || body.includes('1675004')) {
                monitor.rateLimitCount++;
                if (!monitor.sampleLogged) {
                    log.warning('[graphql] Rate limit response detected', {
                        length: body.length,
                        body: body.slice(0, 200),
                    });
                    monitor.sampleLogged = true;
                }
                return;
            }

            // Detect ad data
            if (
                body.includes('ad_library') ||
                body.includes('library_id') ||
                body.includes('snapshot') ||
                body.includes('collation_id')
            ) {
                monitor.adDataCount++;
                // Log first successful ad-data response for diagnostics
                if (monitor.adDataCount === 1) {
                    log.info('[graphql] First ad-data response received', {
                        length: body.length,
                        first300: body.slice(0, 300),
                        hasPageInfo: body.includes('page_info') || body.includes('has_next_page'),
                        hasCursor: body.includes('cursor') || body.includes('end_cursor'),
                    });
                }
            }
        } catch {
            // Response body might not be available (e.g. navigated away)
        }
    });

    // --- Initial state -------------------------------------------------------
    let currentAdCount = await countAds(page);
    log.info(`Initial ad count: ${currentAdCount}, target: ${maxResults}`);
    await logScrollDiagnostics(page, 'initial');

    // --- Scroll loop ---------------------------------------------------------
    while (noNewAdsCount < MAX_NO_NEW_ADS_ATTEMPTS) {
        if (currentAdCount >= maxResults) {
            log.info(`Reached target of ${maxResults} ads`);
            break;
        }

        // Check if the page indicates no more results before spending time scrolling
        const noMore = await checkNoMoreResults(page);
        if (noMore) {
            log.info(`Page indicates no more results available. Stopping scroll with ${currentAdCount} ads.`);
            break;
        }

        totalRounds++;
        const countBefore = currentAdCount;
        log.info(
            `Scroll round ${totalRounds} (fail ${noNewAdsCount}/${MAX_NO_NEW_ADS_ATTEMPTS}) — current: ${currentAdCount}, target: ${maxResults}`,
        );

        currentAdCount = await scrollRound(page, countBefore, noNewAdsCount, monitor);

        // Log network summary for this round
        log.info(
            `[round ${totalRounds}] GraphQL: ${monitor.requestCount} req, ${monitor.rateLimitCount} rate-limited, ${monitor.adDataCount} with ad data`,
        );
        if (roundRequests.length > 0) {
            log.info(`[round ${totalRounds}] Network (${roundRequests.length} total):`, {
                last5: roundRequests.slice(-5),
            });
            roundRequests.length = 0;
        }

        if (currentAdCount > countBefore) {
            noNewAdsCount = 0;
            monitor.resetBackoff();
            log.info(`After scroll: ${countBefore} → ${currentAdCount} ads`);
        } else {
            noNewAdsCount++;
            log.info(`No new ads (${noNewAdsCount}/${MAX_NO_NEW_ADS_ATTEMPTS}) — still at ${currentAdCount}`);

            // On first failure, log scroll diagnostics for debugging
            if (noNewAdsCount === 1) {
                await logScrollDiagnostics(page, 'first-fail');
            }
        }
    }

    if (noNewAdsCount >= MAX_NO_NEW_ADS_ATTEMPTS) {
        log.info(
            `Stopped scrolling after ${totalRounds} rounds (${MAX_NO_NEW_ADS_ATTEMPTS} consecutive failures). Final count: ${currentAdCount}`,
        );
    }

    return currentAdCount;
}
