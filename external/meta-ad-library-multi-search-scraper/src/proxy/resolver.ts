import { Actor, log } from 'apify';

import type { ProxyConfiguration } from '../types.js';

/**
 * Resolves the proxy URL to use for this Actor run.
 *
 * IMPORTANT: Residential proxy is required for pagination to work.
 * Facebook rate-limits GraphQL requests from datacenter IPs (error 1675004).
 * Without RESIDENTIAL proxy, initial page loads but scroll pagination fails
 * silently — no new ads are fetched via GraphQL.
 *
 * Priority:
 * 1. Apify proxy with RESIDENTIAL group (when useApifyProxy is true or unset)
 * 2. First custom proxy URL (when useApifyProxy is false and proxyUrls is provided)
 * 3. No proxy (undefined) — pagination will NOT work on Apify platform
 */
export async function getProxyUrl(proxyInput?: ProxyConfiguration): Promise<string | undefined> {
    // Explicitly disabled — fall through to custom URLs or no-proxy
    if (!proxyInput || proxyInput.useApifyProxy === false) {
        if (proxyInput?.proxyUrls && proxyInput.proxyUrls.length > 0) {
            log.info('Using custom proxy URL');
            return proxyInput.proxyUrls[0];
        }
        log.info('Running without proxy');
        return undefined;
    }

    // Apify managed proxy — default to RESIDENTIAL to avoid Facebook's aggressive
    // datacenter-IP rate limiting on GraphQL endpoints
    const groups = proxyInput.apifyProxyGroups?.length ? proxyInput.apifyProxyGroups : ['RESIDENTIAL'];
    try {
        const config = await Actor.createProxyConfiguration({
            groups,
            countryCode: proxyInput.apifyProxyCountry || undefined,
        });
        if (config) {
            const groupsLabel = groups.join(', ');
            const country = proxyInput.apifyProxyCountry || 'any';
            log.info(`Using Apify proxy (groups: ${groupsLabel}, country: ${country})`);
            return await config.newUrl();
        }
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        log.warning(`Failed to configure Apify proxy: ${errorMessage}`);
    }

    log.warning('No proxy available, running without proxy');
    return undefined;
}
