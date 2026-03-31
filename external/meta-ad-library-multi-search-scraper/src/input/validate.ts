import type { Input } from '../types.js';

/** A keyword string paired with its optional Facebook Page ID. */
export interface KeywordPair {
    keyword: string;
    pageId: string | null;
}

/**
 * Validates Actor input and returns a cleaned list of KeywordPairs.
 *
 * Pure function — throws on invalid input, has no side-effects.
 *
 * Pairing happens before filtering so index alignment between `keywords` and
 * `pageIds` is preserved even when some keywords are blank.
 * e.g. keywords=["틴트","  ","립스틱"], pageIds=["1","2","3"]
 *   → [{ keyword:"틴트", pageId:"1" }, { keyword:"립스틱", pageId:"3" }]
 */
export function validateAndPrepareInput(input: Input | null): KeywordPair[] {
    if (!input?.keywords || input.keywords.length === 0) {
        throw new Error('keywords array is required and must not be empty');
    }

    const pairs: KeywordPair[] = input.keywords
        .map((k, i) => ({
            keyword: k.trim(),
            pageId: input.pageIds?.[i]?.trim() || null,
        }))
        .filter(({ keyword }) => keyword.length > 0);

    if (pairs.length === 0) {
        throw new Error('keywords array must contain at least one non-empty keyword');
    }

    if (pairs.length > 5) {
        throw new Error('Maximum 5 keywords allowed per run');
    }

    return pairs;
}
