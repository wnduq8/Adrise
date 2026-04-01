import type { Page } from 'puppeteer';

import { PLATFORM_MASK_POSITIONS, SELECTORS } from '../config/selectors.js';
import type { AdData } from '../types.js';

export interface ExtractResult {
    ads: AdData[];
    diagnostics: {
        unmatchedMaskPositions: string[];
        /** Enriched unmatched data: "x,y|mask-size|mask-image-url" for sprite identification. */
        unmatchedMaskDetails: string[];
        unmatchedDateTexts: { libraryId: string; texts: string[] }[];
    };
}

/**
 * Extracts ad data from the current page DOM via page.evaluate().
 *
 * SELECTORS and PLATFORM_MASK_POSITIONS are passed as serialisable arguments
 * into the browser context so the evaluate callback stays free of module-level
 * imports that cannot cross the Node↔browser boundary.
 *
 * The `decodeHtml` helper intentionally lives inside the evaluate callback
 * because it requires `document.createElement`, a browser-only API.
 */
export async function extractAds(
    page: Page,
    keyword: string,
    maxResults: number,
    pageId: string | null,
): Promise<ExtractResult> {
    return page.evaluate(
        (maxRes, kw, pid, selectors, platformPositions) => {
            // ── Browser-only helpers ──────────────────────────────────────────────

            const decodeHtml = (html: string): string => {
                const txt = document.createElement('textarea');
                txt.innerHTML = html;
                return txt.value;
            };

            const formatDate = (dateStr: string): string => {
                const koreanMatch = dateStr.match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/);
                if (koreanMatch) {
                    return `${koreanMatch[1]}-${koreanMatch[2].padStart(2, '0')}-${koreanMatch[3].padStart(2, '0')}`;
                }
                const englishMatch = dateStr.match(/([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/);
                if (englishMatch) {
                    const months: Record<string, string> = {
                        Jan: '01',
                        Feb: '02',
                        Mar: '03',
                        Apr: '04',
                        May: '05',
                        Jun: '06',
                        Jul: '07',
                        Aug: '08',
                        Sep: '09',
                        Oct: '10',
                        Nov: '11',
                        Dec: '12',
                    };
                    return `${englishMatch[3]}-${months[englishMatch[1]] ?? '01'}-${englishMatch[2].padStart(2, '0')}`;
                }
                return dateStr;
            };

            const resolvePlatformName = (icon: Element): string | null => {
                const style = icon.getAttribute('style') || '';
                const maskMatch = style.match(/mask-position:\s*(-?\d+)px\s+(-?\d+)px/);
                if (!maskMatch) return null;
                const mx = parseInt(maskMatch[1], 10);
                const my = parseInt(maskMatch[2], 10);
                // Use ±2px tolerance — Facebook serves different sprite sheets per
                // region/proxy, with coordinates that can differ by 1-2px.
                const tolerance = 2;

                // Resolve sprite URL for sprite-specific matching.
                // Meta serves different sprite sheets per region/proxy with
                // conflicting coordinate mappings, so we must disambiguate.
                const computed = window.getComputedStyle(icon);
                const maskImg = computed.getPropertyValue('mask-image')
                    || computed.getPropertyValue('-webkit-mask-image')
                    || '';

                // First pass: try sprite-specific entries (entries with a sprite field)
                const spriteEntry = platformPositions.find(
                    (p) =>
                        p.sprite &&
                        maskImg.includes(p.sprite) &&
                        Math.abs(p.x - mx) <= tolerance &&
                        Math.abs(p.y - my) <= tolerance,
                );
                if (spriteEntry) return spriteEntry.name;

                // Second pass: global entries (no sprite field)
                const globalEntry = platformPositions.find(
                    (p) =>
                        !p.sprite &&
                        Math.abs(p.x - mx) <= tolerance &&
                        Math.abs(p.y - my) <= tolerance,
                );
                if (globalEntry) return globalEntry.name;

                // ── Offset-from-bottom fallback for narrow (single-column) sprites ──
                // Meta's narrow sprites (width ≤ 30px) place platform icons at a fixed
                // offset from the bottom of the sprite. Verified pattern (±2px):
                //   Facebook:         H − 78
                //   Instagram:        H − 65
                //   WhatsApp:         H − 52
                //   Audience Network: H − 37
                // where H is the sprite height from mask-size.
                // mask-size may not be in inline style — use getComputedStyle as fallback.
                let spriteW = 0;
                let spriteH = 0;
                const inlineSizeMatch = style.match(/mask-size:\s*(\d+)px\s+(\d+)px/);
                if (inlineSizeMatch) {
                    spriteW = parseInt(inlineSizeMatch[1], 10);
                    spriteH = parseInt(inlineSizeMatch[2], 10);
                } else {
                    const computed = window.getComputedStyle(icon);
                    const computedSize = computed.getPropertyValue('mask-size') || computed.getPropertyValue('-webkit-mask-size') || '';
                    const computedMatch = computedSize.match(/(\d+)px\s+(\d+)px/);
                    if (computedMatch) {
                        spriteW = parseInt(computedMatch[1], 10);
                        spriteH = parseInt(computedMatch[2], 10);
                    }
                }
                if (spriteW > 0 && spriteW <= 30 && spriteH > 0 && mx >= -tolerance) {
                    const offsetFromBottom = spriteH + my; // my is negative
                    const narrowMappings: { offset: number; name: string }[] = [
                        { offset: 78, name: 'Facebook' },
                        { offset: 65, name: 'Instagram' },
                        { offset: 52, name: 'WhatsApp' },
                        { offset: 37, name: 'Audience Network' },
                    ];
                    const match = narrowMappings.find((m) => Math.abs(m.offset - offsetFromBottom) <= tolerance);
                    if (match) return match.name;
                }

                return null;
            };

            // ── Extraction ────────────────────────────────────────────────────────

            const results: AdData[] = [];
            const processedLibraryIds = new Set<string>();
            const unmatchedMaskPositions = new Set<string>();
            const unmatchedMaskDetails = new Set<string>();
            const unmatchedDateTexts: { libraryId: string; texts: string[] }[] = [];
            const profileImgs = document.querySelectorAll(selectors.profileImg);

            profileImgs.forEach((profileImg) => {
                if (results.length >= maxRes) return;

                const brand = (profileImg as HTMLImageElement).alt || 'Unknown';
                const rawBrandImg = (profileImg as HTMLImageElement).src || null;
                const brandImg = rawBrandImg ? decodeHtml(rawBrandImg) : null;

                const cardContainer =
                    profileImg.closest(selectors.cardContainer) ||
                    profileImg.closest('[class*="x1plvlek"]') ||
                    profileImg.parentElement?.parentElement?.parentElement?.parentElement?.parentElement?.parentElement;

                if (!cardContainer) return;

                // ── Library ID (deduplication key) ────────────────────────────────
                const libraryIdElement = cardContainer.querySelector(selectors.libraryId);
                let libraryId = '';
                if (libraryIdElement) {
                    const text = libraryIdElement.textContent || '';
                    const koreanMatch = text.match(/라이브러리 ID:\s*(\d+)/);
                    const englishMatch = text.match(/Library ID:\s*(\d+)/);
                    libraryId = koreanMatch?.[1] || englishMatch?.[1] || '';
                }
                if (!libraryId || processedLibraryIds.has(libraryId)) return;
                processedLibraryIds.add(libraryId);

                // ── Start date ────────────────────────────────────────────────────
                let startDate = '';
                const dateTexts: string[] = [];
                cardContainer.querySelectorAll(selectors.dateElements).forEach((el) => {
                    if (startDate) return;
                    const text = el.textContent || '';
                    dateTexts.push(text);
                    if (
                        text.includes('게재 시작함') ||
                        text.includes('에 게재') ||
                        text.includes('Started running on')
                    ) {
                        startDate = formatDate(text);
                    }
                    // Inactive ads: "Mar 23, 2026 - Mar 23, 2026 · Total active time ..."
                    // or Korean: "2026. 3. 23 - 2026. 3. 23 · 총 활성 시간 ..."
                    if (!startDate && (text.includes('Total active time') || text.includes('총 활성 시간'))) {
                        startDate = formatDate(text);
                    }
                    // Fallback: if text contains a date range pattern "DATE - DATE"
                    if (!startDate) {
                        const rangeMatch = text.match(
                            /([A-Za-z]+\s+\d{1,2},?\s+\d{4})\s*-\s*[A-Za-z]+\s+\d{1,2},?\s+\d{4}/,
                        );
                        if (rangeMatch) {
                            startDate = formatDate(rangeMatch[1]);
                        }
                        const koreanRangeMatch = text.match(
                            /(\d{4}\.\s*\d{1,2}\.\s*\d{1,2})\s*-\s*\d{4}\.\s*\d{1,2}\.\s*\d{1,2}/,
                        );
                        if (!startDate && koreanRangeMatch) {
                            startDate = formatDate(koreanRangeMatch[1]);
                        }
                    }
                });
                if (!startDate && dateTexts.length > 0) {
                    unmatchedDateTexts.push({ libraryId, texts: dateTexts });
                }

                // ── Ad body ───────────────────────────────────────────────────────
                let body = cardContainer.querySelector(selectors.adBody)?.textContent?.trim() || '';
                if (!body) {
                    body = cardContainer.querySelector(selectors.adBodyFallback)?.textContent?.trim() || '';
                }

                // ── Active status ─────────────────────────────────────────────────
                let isActive = false;
                cardContainer.querySelectorAll('span').forEach((el) => {
                    const text = el.textContent || '';
                    if (text === '활성' || text === 'Active') isActive = true;
                });

                // ── Platforms ─────────────────────────────────────────────────────
                // Only collect icons inside the "플랫폼" / "Platforms" row to avoid
                // false positives from EU transparency and other UI icons that share
                // the same xtwfq29 class.
                const platforms: string[] = [];
                let platformContainer: Element | null = null;
                cardContainer.querySelectorAll('span').forEach((span) => {
                    if (platformContainer) return;
                    const text = (span.textContent || '').trim();
                    if (text === '플랫폼' || text === 'Platforms') {
                        // Walk up to find the nearest container that holds the icons
                        let parent = span.parentElement;
                        for (let i = 0; i < 4 && parent && parent !== cardContainer; i++) {
                            if (parent.querySelectorAll(selectors.platformIcon).length > 0) {
                                platformContainer = parent;
                                break;
                            }
                            parent = parent.parentElement;
                        }
                    }
                });
                const platformIconScope = platformContainer || cardContainer;
                platformIconScope.querySelectorAll(selectors.platformIcon).forEach((icon) => {
                    const name = resolvePlatformName(icon);
                    if (name && !platforms.includes(name)) {
                        platforms.push(name);
                    } else if (!name) {
                        const style = icon.getAttribute('style') || '';
                        const m = style.match(/mask-position:\s*(-?\d+)px\s+(-?\d+)px/);
                        if (m) {
                            unmatchedMaskPositions.add(`${m[1]},${m[2]}`);
                            const computed = window.getComputedStyle(icon);
                            const computedSize = computed.getPropertyValue('mask-size') || computed.getPropertyValue('-webkit-mask-size') || '';
                            const computedImg = computed.getPropertyValue('mask-image') || computed.getPropertyValue('-webkit-mask-image') || '';
                            unmatchedMaskDetails.add(`${m[1]},${m[2]}|${computedSize}|${computedImg.slice(0, 100)}`);
                        }
                    }
                });

                // ── Images ────────────────────────────────────────────────────────
                const images: { url: string }[] = [];
                cardContainer.querySelectorAll(selectors.mediaContainers).forEach((mediaContainer) => {
                    mediaContainer.querySelectorAll('img[src*="scontent"]').forEach((img) => {
                        let { src } = img as HTMLImageElement;
                        if (src && src.includes('s600x600')) {
                            src = decodeHtml(src);
                            if (!images.some((i) => i.url === src)) images.push({ url: src });
                        }
                    });
                });
                // Fallback: direct link image
                if (images.length === 0) {
                    const mainImg = cardContainer.querySelector('a img[src*="scontent"][src*="s600x600"]');
                    if (mainImg) images.push({ url: decodeHtml((mainImg as HTMLImageElement).src) });
                }

                // ── Videos ────────────────────────────────────────────────────────
                const videos: { url: string; posterUrl?: string }[] = [];

                const addVideo = (video: HTMLVideoElement): void => {
                    let { src } = video;
                    const posterRaw = video.poster;
                    if (src) {
                        src = decodeHtml(src);
                        const posterUrl = posterRaw ? decodeHtml(posterRaw) : undefined;
                        if (!videos.some((v) => v.url === src)) videos.push({ url: src, posterUrl });
                    }
                };

                cardContainer.querySelectorAll(selectors.videoContainers).forEach((container) => {
                    const video = container.querySelector('video');
                    if (video) addVideo(video as HTMLVideoElement);
                });
                // Fallback: any video element in card
                if (videos.length === 0) {
                    cardContainer.querySelectorAll('video[src]').forEach((video) => {
                        addVideo(video as HTMLVideoElement);
                    });
                }

                // ── CTA link ──────────────────────────────────────────────────────
                let ctaLink = '';
                cardContainer.querySelectorAll(selectors.ctaRedirectLinks).forEach((link) => {
                    if (ctaLink) return;
                    const { href } = link as HTMLAnchorElement;
                    if (!href) return;
                    try {
                        const uParam = new URL(href).searchParams.get('u');
                        if (uParam) ctaLink = decodeURIComponent(uParam);
                    } catch {
                        ctaLink = href;
                    }
                });
                if (!ctaLink) {
                    cardContainer.querySelectorAll(selectors.ctaDirectLinks).forEach((link) => {
                        if (ctaLink) return;
                        const { href } = link as HTMLAnchorElement;
                        if (href && !href.includes('facebook.com') && !href.includes('instagram.com/_u/')) {
                            ctaLink = href;
                        }
                    });
                }

                results.push({
                    libraryID: libraryId,
                    keyword: kw,
                    pageId: pid,
                    brand,
                    brandImg,
                    body,
                    startDate,
                    isActive,
                    platforms: platforms.length > 0 ? platforms : ['Unknown'],
                    images,
                    videos,
                    ctaLink: ctaLink || null,
                    scrapeDate: new Date().toISOString(),
                });
            });

            return {
                ads: results,
                diagnostics: {
                    unmatchedMaskPositions: [...unmatchedMaskPositions],
                    unmatchedMaskDetails: [...unmatchedMaskDetails],
                    unmatchedDateTexts: unmatchedDateTexts.slice(0, 5),
                },
            };
        },
        maxResults,
        keyword,
        pageId,
        // Serialise Node-side constants into browser context
        SELECTORS as unknown as Record<string, string>,
        PLATFORM_MASK_POSITIONS as unknown as { x: number; y: number; name: string; sprite?: string }[],
    );
}
