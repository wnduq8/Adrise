import type { LaunchOptions } from 'puppeteer';

/**
 * Builds Puppeteer launch options with anti-detection flags.
 *
 * Pure function — returns a plain object, no side-effects.
 * Proxy server arg is appended only when a proxyUrl is provided.
 */
export function buildLaunchOptions(proxyUrl?: string): LaunchOptions {
    const args = [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920,1080',
        '--disable-blink-features=AutomationControlled',
    ];

    if (proxyUrl) {
        const { host } = new URL(proxyUrl);
        args.push(`--proxy-server=${host}`);
    }

    return { headless: true, args };
}
