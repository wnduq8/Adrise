import type { Input } from '../types.js';

const AD_LIBRARY_BASE_URL = 'https://www.facebook.com/ads/library/';

/**
 * Constructs the Meta Ad Library search URL from the given keyword and input fields.
 *
 * Pure function — deterministic, no side-effects.
 *
 * @param keyword  - The search term to query.
 * @param input    - Actor input (provides filter/sort parameters).
 * @param pageId   - Optional Facebook Page ID to narrow results to a single advertiser.
 *                   Pass null or an empty/whitespace string to omit the parameter.
 */
export function buildAdLibraryUrl(keyword: string, input: Input, pageId: string | null): string {
    const params = new URLSearchParams();

    params.set('active_status', input.activeStatus || 'all');
    params.set('ad_type', input.adType || 'all');
    params.set('country', input.country || 'KR');
    params.set('q', keyword);
    params.set('search_type', 'keyword_unordered');
    params.set('media_type', input.mediaType || 'all');

    if (input.startDateMin && input.startDateMin.trim() !== '') {
        params.set('start_date[min]', input.startDateMin);
    }
    if (input.startDateMax && input.startDateMax.trim() !== '') {
        params.set('start_date[max]', input.startDateMax);
    }

    const sortMode = input.sortBy || 'relevancy_monthly_grouped';
    params.set('sort_data[mode]', sortMode);
    params.set('sort_data[direction]', 'desc');

    // Narrow to a specific advertiser's page when a non-empty Page ID is provided
    if (pageId !== null && pageId !== undefined && pageId.trim() !== '') {
        params.set('view_all_page_id', pageId.trim());
    }

    return `${AD_LIBRARY_BASE_URL}?${params.toString()}`;
}
