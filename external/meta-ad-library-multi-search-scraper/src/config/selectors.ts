/**
 * Central registry for all CSS selectors, DOM constants, and platform icon mappings.
 * Keeping them here means a single file to update when Meta changes its markup.
 */

/** CSS selectors used to locate elements in the Meta Ad Library DOM. */
export const SELECTORS = {
    /** Brand profile images — one per ad card, used as the primary anchor. */
    profileImg: 'img._8nqq',

    /** Outermost ad card container class. */
    cardContainer: '.x1plvlek',

    /** Element that contains the Library ID text (also used for date text). */
    libraryId: '[class*="xo1l8bm"]',

    /** Date elements (Library ID row + date row share these classes). */
    dateElements: '[class*="xo1l8bm"], [class*="xw23nyj"]',

    /** Primary ad body text container. */
    adBody: 'div._7jyr div[style*="white-space: pre-wrap"] span',

    /** Fallback ad body text container. */
    adBodyFallback: 'div._4ik4 div[style*="white-space: pre-wrap"] span',

    /** Platform icon elements — style contains mask-position coordinates. */
    platformIcon: '[class*="xtwfq29"]',

    /** Carousel / media containers for image extraction. */
    mediaContainers: '[data-testid="ad-library-ad-carousel-container"], .x1odjw0f, ._7jy-',

    /** Video wrapper containers. */
    videoContainers: '[data-testid="ad-content-body-video-container"]',

    /** Facebook redirect links used as CTA. */
    ctaRedirectLinks: 'a[href*="l.facebook.com/l.php"]',

    /** Direct external links (fallback CTA). */
    ctaDirectLinks: 'a[href]:not([href*="facebook.com/ads/library"])',
} as const;

/**
 * Platform icon mappings: mask-position [x, y] (px) → platform name.
 * Derived from the sprite sheet used by Meta Ad Library icon elements.
 */
/**
 * Platform icon mappings: mask-position [x, y] (px) → platform name.
 *
 * IMPORTANT: Meta serves DIFFERENT sprite sheets to different proxy regions.
 * The same (x, y) coordinates can mean different platforms on different sprites.
 * Mappings are therefore keyed by sprite URL hash when ambiguous.
 *
 * The `sprite` field, when present, narrows the match to icons whose
 * computed mask-image URL contains that substring. Entries without `sprite`
 * are used as a global fallback (older/narrow sprites).
 */
export const PLATFORM_MASK_POSITIONS: readonly {
    x: number;
    y: number;
    name: string;
    sprite?: string;
}[] = [
    // ═══════════════════════════════════════════════════════════════════════
    // Wide sprite: VxR2z5llz4g (401x1306, local KR browser, Apr 2026)
    // ═══════════════════════════════════════════════════════════════════════
    { x: -387, y: -766, name: 'Facebook', sprite: 'VxR2z5llz4g' },
    { x: -387, y: -805, name: 'Instagram', sprite: 'VxR2z5llz4g' },
    { x: -387, y: -753, name: 'Audience Network', sprite: 'VxR2z5llz4g' },
    { x: -387, y: -818, name: 'Messenger', sprite: 'VxR2z5llz4g' },
    { x: -387, y: -831, name: 'Threads', sprite: 'VxR2z5llz4g' },

    // ═══════════════════════════════════════════════════════════════════════
    // Wide sprite: FPcys8kMmkz (mask-size auto, RESIDENTIAL proxy, Apr 2026)
    // Different y-offsets for the same platform slots!
    // ═══════════════════════════════════════════════════════════════════════
    { x: -387, y: -753, name: 'Facebook', sprite: 'FPcys8kMmkz' },
    { x: -387, y: -792, name: 'Instagram', sprite: 'FPcys8kMmkz' },
    { x: -388, y: -732, name: 'Audience Network', sprite: 'FPcys8kMmkz' },
    { x: -387, y: -805, name: 'Messenger', sprite: 'FPcys8kMmkz' },
    { x: -387, y: -818, name: 'Threads', sprite: 'FPcys8kMmkz' },

    // ═══════════════════════════════════════════════════════════════════════
    // Older wide sprites (observed pre-Apr 2026, no sprite tag = global)
    // ═══════════════════════════════════════════════════════════════════════
    { x: -75, y: -282, name: 'Facebook' },
    { x: -235, y: -251, name: 'Facebook' },
    { x: -238, y: -289, name: 'Instagram' },
    { x: -75, y: -269, name: 'Audience Network' },
    { x: -238, y: -302, name: 'Threads' },

    // ═══════════════════════════════════════════════════════════════════════
    // Narrow sprites (x ≈ 0, width ≤ 30px, single-column layout)
    // Also resolved dynamically via offset-from-bottom in extract.ts.
    // ═══════════════════════════════════════════════════════════════════════
    { x: 0, y: -1468, name: 'Facebook' },
    { x: 0, y: -822, name: 'Instagram' },
    { x: 0, y: -713, name: 'Instagram' },
    { x: 0, y: -1481, name: 'Instagram' },
    { x: -13, y: -863, name: 'Messenger' },
    { x: -26, y: -863, name: 'Threads' },
];

/** Navigation timeout for page.goto() (ms). Meta Ad Library is a SPA that never
 *  reaches networkidle2, so we use a fixed timeout + explicit waitForSelector. */
export const NAV_TIMEOUT_MS = 60_000;

/** How many scroll rounds without new ads before giving up. */
export const MAX_NO_NEW_ADS_ATTEMPTS = 5;

/** Delay between scroll strategies (ms). */
export const SCROLL_DELAY_MS = {
    /** Wait after bouncing up before triggering IntersectionObserver. */
    afterBounce: 500,
    /** Wait after IntersectionObserver trigger before next strategy. */
    afterSentinel: 700,
    /** Wait after all scroll strategies before re-counting ads. */
    afterIdle: 3_500,
    /** Poll interval when waiting for new ads to appear after scroll. */
    pollInterval: 800,
} as const;

/** Smooth scroll: pixels moved per step. */
export const SCROLL_STEP_PX = 150;

/** Smooth scroll: number of steps per round. */
export const SCROLL_STEPS = 20;

/** Smooth scroll: base delay between steps (ms). Jitter of ±20% is applied. */
export const SCROLL_STEP_DELAY_MS = 120;

/** Mouse wheel: deltaY per single wheel event. */
export const MOUSE_WHEEL_DELTA = 350;

/** Mouse wheel: number of wheel events per round. */
export const MOUSE_WHEEL_COUNT = 5;

/** Mouse wheel: base delay between wheel events (ms). Jitter of ±20% is applied. */
export const MOUSE_WHEEL_DELAY_MS = 180;

/** networkIdle timeout per scroll round (ms). */
export const NETWORK_IDLE_TIMEOUT_MS = 3_000;

/** Delay between keywords to avoid rate limiting (ms). */
export const INTER_KEYWORD_DELAY_MS = 3_000;

/** Headroom subtracted from requestHandlerTimeoutSecs for Actor overhead (ms). */
export const ACTOR_OVERHEAD_MS = 30_000;

/** Minimum per-keyword timeout floor (ms). */
export const MIN_KEYWORD_TIMEOUT_MS = 60_000;
