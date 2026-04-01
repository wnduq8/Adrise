import { log } from 'apify';
import type { Page } from 'puppeteer';

import { NAV_TIMEOUT_MS, SELECTORS } from '../config/selectors.js';
import type { AdData, Input } from '../types.js';
import { delay } from '../utils/time.js';
import { extractAds } from './extract.js';
import { scrollForAds } from './scroll.js';
import { buildAdLibraryUrl } from './url.js';

/**
 * Dumps key page state info right after navigation completes.
 * Helps diagnose proxy-environment differences: whether the SPA has rendered,
 * what the URL ended up being (redirects?), cookie consent walls, etc.
 */
async function logNavigationDiagnostics(page: Page, keyword: string): Promise<void> {
    try {
        const info = await page.evaluate((profileSelector) => {
            return {
                url: window.location.href,
                title: document.title,
                readyState: document.readyState,
                // How many ad images are already in DOM
                adCount: document.querySelectorAll(profileSelector).length,
                // Cookie consent / login wall detection
                hasCookieWall: !!(
                    document.querySelector('[data-testid="cookie-policy-manage-dialog"]') ??
                    document.querySelector('form[action*="cookie"]') ??
                    document.querySelector('[aria-label*="cookie" i]') ??
                    document.querySelector('[aria-label*="쿠키" i]')
                ),
                hasLoginWall: !!(
                    document.querySelector('[data-testid="royal_login_form"]') ??
                    document.querySelector('form[action*="login"]') ??
                    document.querySelector('[aria-label*="log in" i]')
                ),
                // Meta error page
                hasErrorPage: !!(
                    document.querySelector('[data-testid="error-page"]') ??
                    document.querySelector('._9acd') // known error container class
                ),
                // Is the main content area present?
                hasMainRole: !!document.querySelector('[role="main"]'),
                hasFeedRole: !!document.querySelector('[role="feed"]'),
                hasListRole: !!document.querySelector('[role="list"]'),
                // body snippet for unknown page states
                bodySnippet: document.body?.innerHTML?.slice(0, 800) ?? '(no body)',
            };
        }, SELECTORS.profileImg);

        log.info(`[nav-diag] Page state after navigation for "${keyword}"`, {
            url: info.url,
            title: info.title,
            readyState: info.readyState,
            adCount: info.adCount,
            hasCookieWall: info.hasCookieWall,
            hasLoginWall: info.hasLoginWall,
            hasErrorPage: info.hasErrorPage,
            hasMainRole: info.hasMainRole,
            hasFeedRole: info.hasFeedRole,
            hasListRole: info.hasListRole,
        });

        // Log body snippet only when something looks wrong
        if (info.adCount === 0 || info.hasCookieWall || info.hasLoginWall || info.hasErrorPage) {
            log.warning(`[nav-diag] Suspicious page state for "${keyword}" — body snippet:`, {
                bodySnippet: info.bodySnippet,
            });
        }
    } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        log.warning(`[nav-diag] Failed to collect navigation diagnostics for "${keyword}": ${msg}`);
    }
}

/**
 * Waits for the Meta Ad Library SPA to fully hydrate after navigation.
 *
 * `domcontentloaded` fires before React mounts, so on slow proxy connections
 * the page may still be a blank shell when we start scrolling.
 * We wait for the first ad card selector to appear, then add an extra settling
 * delay so lazy-loaded content has time to attach scroll listeners.
 */
async function waitForPageReady(page: Page, keyword: string): Promise<void> {
    try {
        await page.waitForSelector(SELECTORS.profileImg, { timeout: 15_000 });
        // Extra settling time for React to attach scroll event listeners
        await delay(2_000);
        log.info(`Page ready for "${keyword}"`);
    } catch {
        // Attempt diagnostics before giving up
        try {
            const currentUrl = page.url();
            const pageTitle = await page.title();
            const bodySnippet = await page.evaluate(() => document.body?.innerHTML?.slice(0, 500) ?? '(no body)');
            log.warning(`No ads detected initially for "${keyword}" — diagnosing page state`, {
                currentUrl,
                pageTitle,
                bodySnippet,
            });
        } catch (diagError: unknown) {
            const msg = diagError instanceof Error ? diagError.message : String(diagError);
            log.warning(`No ads detected initially for "${keyword}", diagnostic unavailable: ${msg}`);
        }
    }
}

/**
 * Navigates to the Meta Ad Library for `keyword`, scrolls to load ads, and
 * extracts them. Navigation is retried once on failure (2 total attempts).
 *
 * Timeout enforcement is done by the caller via Promise.race() so that a single
 * hung keyword cannot block remaining keywords.
 */
export async function processKeyword(
    page: Page,
    keyword: string,
    input: Input,
    keywordIndex: number,
    totalKeywords: number,
    pageId: string | null,
): Promise<AdData[]> {
    const { maxResults = 100 } = input;
    const targetUrl = buildAdLibraryUrl(keyword, input, pageId);

    log.info(
        `[${keywordIndex + 1}/${totalKeywords}] Processing keyword: "${keyword}"${pageId ? ` (pageId: ${pageId})` : ''}`,
    );
    log.info(`URL: ${targetUrl}`);

    // Navigate with one retry (2 total attempts)
    const MAX_NAV_ATTEMPTS = 2;
    let attemptCount = 0;

    while (attemptCount < MAX_NAV_ATTEMPTS) {
        try {
            await page.goto(targetUrl, {
                waitUntil: 'domcontentloaded',
                timeout: NAV_TIMEOUT_MS,
            });
            break;
        } catch (navError: unknown) {
            attemptCount++;
            const errorMessage = navError instanceof Error ? navError.message : String(navError);
            log.warning(`Navigation attempt ${attemptCount}/${MAX_NAV_ATTEMPTS} failed: ${errorMessage}`);
            if (attemptCount >= MAX_NAV_ATTEMPTS) throw navError;
            await delay(5_000);
        }
    }

    // Log page state immediately after navigation (before waitForSelector)
    await logNavigationDiagnostics(page, keyword);

    // Wait for SPA hydration and initial ad render
    await waitForPageReady(page, keyword);

    // Log page state again after hydration wait
    await logNavigationDiagnostics(page, `${keyword} [post-hydration]`);

    let finalAdCount: number;
    try {
        finalAdCount = await scrollForAds(page, maxResults);
    } catch (scrollError: unknown) {
        const scrollMsg = scrollError instanceof Error ? scrollError.message : String(scrollError);
        log.warning(
            `[${keywordIndex + 1}/${totalKeywords}] Scroll interrupted for "${keyword}": ${scrollMsg} — extracting whatever is loaded`,
        );
        // Fall through to extraction with whatever ads are currently on the page
        finalAdCount = 0;
    }
    log.info(`[${keywordIndex + 1}/${totalKeywords}] Found ${finalAdCount} ads for "${keyword}"`);

    // Always attempt extraction — even if scroll was interrupted or timed out,
    // the page may already contain ads that were loaded before the failure.
    const { ads, diagnostics } = await extractAds(page, keyword, maxResults, pageId);
    log.info(`[${keywordIndex + 1}/${totalKeywords}] Extracted ${ads.length} ads for "${keyword}"`);

    // Log platform extraction details for every ad
    if (ads.length > 0) {
        for (const ad of ads) {
            log.info(`[platform-diag] Library ID: ${ad.libraryID} | Platforms: ${JSON.stringify(ad.platforms)}`);
        }
    }

    if (diagnostics.unmatchedMaskPositions.length > 0) {
        log.warning(
            `[extract-diag] Unmatched platform mask-positions: ${JSON.stringify(diagnostics.unmatchedMaskPositions)}`,
        );
        log.warning(
            `[extract-diag] Unmatched mask details (pos|size|url): ${JSON.stringify(diagnostics.unmatchedMaskDetails)}`,
        );
    }
    if (diagnostics.unmatchedDateTexts.length > 0) {
        log.warning(`[extract-diag] Unmatched date texts: ${JSON.stringify(diagnostics.unmatchedDateTexts)}`);
    }

    return ads;
}
