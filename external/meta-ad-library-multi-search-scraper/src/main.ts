/**
 * Meta Ad Library Multi-Search Scraper — Entry Point
 *
 * Responsibilities kept here:
 *  - Actor lifecycle (init / exit / abort handler)
 *  - Input retrieval and validation
 *  - Browser launch and teardown
 *  - Sequential keyword loop with per-keyword timeout
 *  - Persisting results and summary to Apify storage
 *
 * All domain logic lives in the modules under src/browser/, src/scraper/,
 * src/proxy/, src/input/, src/config/, and src/utils/.
 */

import { Actor, log } from 'apify';
import puppeteer from 'puppeteer';

import { buildLaunchOptions } from './browser/launch.js';
import { configurePage } from './browser/page.js';
import { ACTOR_OVERHEAD_MS, INTER_KEYWORD_DELAY_MS, MIN_KEYWORD_TIMEOUT_MS } from './config/selectors.js';
import { validateAndPrepareInput } from './input/validate.js';
import { getProxyUrl } from './proxy/resolver.js';
import { extractAds } from './scraper/extract.js';
import { processKeyword } from './scraper/keyword.js';
import type { Input } from './types.js';
import { delay } from './utils/time.js';

async function main(): Promise<void> {
    await Actor.init();

    // Graceful shutdown — give in-flight work ~1 s to flush before exit
    Actor.on('aborting', async () => {
        log.info('Actor is aborting, cleaning up...');
        await delay(1000);
        await Actor.exit();
    });

    const input = await Actor.getInput<Input>();
    const keywordPairs = validateAndPrepareInput(input);

    log.info('Starting Meta Ad Library Multi-Search Scraper (Sequential Multi-Keyword)', {
        keywords: keywordPairs.map((p) => p.keyword),
        pageIds: keywordPairs.map((p) => p.pageId),
        totalKeywords: keywordPairs.length,
        country: input?.country || 'KR',
    });

    await Actor.setStatusMessage(`Starting scraper with ${keywordPairs.length} keyword(s)`);

    const proxyUrl = await getProxyUrl(input?.proxy);

    log.info('Launching browser...');
    const browser = await puppeteer.launch(buildLaunchOptions(proxyUrl));

    const summary: { keyword: string; pageId: string | null; adsFound: number; status: string }[] = [];
    let totalAds = 0;

    // Per-keyword timeout: leave ACTOR_OVERHEAD_MS headroom for Actor overhead
    const keywordTimeoutMs = Math.max(
        (input?.requestHandlerTimeoutSecs ?? 300) * 1000 - ACTOR_OVERHEAD_MS,
        MIN_KEYWORD_TIMEOUT_MS,
    );

    try {
        for (let i = 0; i < keywordPairs.length; i++) {
            const { keyword, pageId } = keywordPairs[i];

            // Fresh page per keyword — avoids session/memory contamination
            const page = await browser.newPage();
            await configurePage(page, proxyUrl);

            try {
                await Actor.setStatusMessage(
                    `Processing keyword ${i + 1}/${keywordPairs.length}: "${keyword}"${pageId ? ` [pageId: ${pageId}]` : ''} (${totalAds} ads collected so far)`,
                );

                // Wrap in a timeout so a single hung keyword cannot block the rest
                let keywordTimer: ReturnType<typeof setTimeout> | undefined;
                const keywordTimeoutError = new Error(
                    `Keyword "${keyword}" timed out after ${keywordTimeoutMs / 1000}s`,
                );
                const ads = await Promise.race([
                    processKeyword(page, keyword, input!, i, keywordPairs.length, pageId),
                    new Promise<never>((_, reject) => {
                        keywordTimer = setTimeout(() => reject(keywordTimeoutError), keywordTimeoutMs);
                    }),
                ]).finally(() => {
                    clearTimeout(keywordTimer);
                });

                if (ads.length > 0) {
                    await Actor.pushData(ads);
                    totalAds += ads.length;
                }

                summary.push({ keyword, pageId, adsFound: ads.length, status: 'success' });

                // Screenshot from the last keyword's page (avoids opening an extra page)
                if (i === keywordPairs.length - 1) {
                    try {
                        const screenshot = await page.screenshot({ fullPage: false });
                        await Actor.setValue('PAGE_SCREENSHOT', screenshot, { contentType: 'image/png' });
                    } catch (screenshotError: unknown) {
                        const msg =
                            screenshotError instanceof Error ? screenshotError.message : String(screenshotError);
                        log.warning(`Could not take final screenshot: ${msg}`);
                    }
                }

                // Delay between keywords to avoid rate limiting
                if (i < keywordPairs.length - 1) {
                    log.info('Waiting before next keyword...');
                    await delay(INTER_KEYWORD_DELAY_MS);
                }
            } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                log.error(`Failed to process keyword "${keyword}": ${errorMessage}`);

                // On timeout, attempt to extract whatever ads are already loaded on the page.
                // The page is still open at this point, so extractAds() can read the DOM.
                let recoveredCount = 0;
                try {
                    const { maxResults = 100 } = input!;
                    const { ads: partialAds } = await extractAds(page, keyword, maxResults, pageId);
                    if (partialAds.length > 0) {
                        await Actor.pushData(partialAds);
                        totalAds += partialAds.length;
                        recoveredCount = partialAds.length;
                        log.info(`Recovered ${partialAds.length} ads for "${keyword}" after timeout`);
                    }
                } catch (extractError: unknown) {
                    const extractMsg = extractError instanceof Error ? extractError.message : String(extractError);
                    log.warning(`Could not recover ads for "${keyword}": ${extractMsg}`);
                }

                summary.push({
                    keyword,
                    pageId,
                    adsFound: recoveredCount,
                    status:
                        recoveredCount > 0
                            ? `partial (timeout, recovered ${recoveredCount})`
                            : `error: ${errorMessage}`,
                });
            } finally {
                // Always close the page to free memory regardless of errors
                await page.close().catch(() => {
                    /* ignore close errors */
                });
            }
        }
    } finally {
        await browser.close();
    }

    await Actor.setValue('SUMMARY', {
        totalKeywords: keywordPairs.length,
        totalAdsFound: totalAds,
        keywordResults: summary,
        completedAt: new Date().toISOString(),
    });

    await Actor.setStatusMessage(`Finished: ${totalAds} ads collected from ${keywordPairs.length} keyword(s)`);
    log.info('Crawler finished', { totalKeywords: keywordPairs.length, totalAds });
    await Actor.exit();
}

main().catch(async (error) => {
    log.error(`Fatal error: ${error}`);
    await Actor.exit({ exitCode: 1 });
});
