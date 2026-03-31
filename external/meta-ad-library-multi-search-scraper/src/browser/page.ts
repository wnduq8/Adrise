import type { Page } from 'puppeteer';

/**
 * Applies anti-detection settings to a freshly opened Puppeteer page.
 *
 * Side-effects: mutates the page object (authenticate, evaluateOnNewDocument,
 * setViewport, setUserAgent, setExtraHTTPHeaders).
 */
export async function configurePage(page: Page, proxyUrl?: string): Promise<void> {
    // Authenticate proxy credentials if embedded in the URL
    if (proxyUrl) {
        const proxyUrlObj = new URL(proxyUrl);
        if (proxyUrlObj.username && proxyUrlObj.password) {
            await page.authenticate({
                username: proxyUrlObj.username,
                password: proxyUrlObj.password,
            });
        }
    }

    // Hide automation indicators
    await page.evaluateOnNewDocument(() => {
        Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
        Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
        Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
    });

    // Monkey-patch IntersectionObserver to capture all observer instances.
    // Meta Ad Library uses IO to trigger infinite-scroll pagination. In xvfb
    // headless environments the real viewport intersection events often do not
    // fire, so we need a way to invoke the IO callbacks directly. This patch
    // stores every (callback, observedElements) pair in window._ioRegistry so
    // that scroll.ts can force-fire them.
    await page.evaluateOnNewDocument(() => {
        const registry: {
            observer: IntersectionObserver;
            callback: IntersectionObserverCallback;
            elements: Set<Element>;
        }[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).ioRegistry = registry;

        const OriginalIO = window.IntersectionObserver;
        window.IntersectionObserver = class PatchedIO extends OriginalIO {
            private registryEntry!: (typeof registry)[number];

            constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
                super(callback, options);
                this.registryEntry = { observer: this, callback, elements: new Set<Element>() };
                registry.push(this.registryEntry);
            }

            override observe(target: Element): void {
                this.registryEntry.elements.add(target);
                super.observe(target);
            }

            override unobserve(target: Element): void {
                this.registryEntry.elements.delete(target);
                super.unobserve(target);
            }

            override disconnect(): void {
                this.registryEntry.elements.clear();
                const idx = registry.indexOf(this.registryEntry);
                if (idx !== -1) registry.splice(idx, 1);
                super.disconnect();
            }
        } as unknown as typeof IntersectionObserver;
    });

    // Shim for tsx/esbuild __name helper — string literal avoids tsx transformation
    await page.evaluateOnNewDocument('window.__name = (target) => target;');

    await page.setViewport({ width: 1920, height: 1080 });
    await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    );
    await page.setExtraHTTPHeaders({
        'Accept-Language': 'en-US,en;q=0.9',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    });
}
