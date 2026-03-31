/**
 * Pure formatting helpers — no side-effects, no browser APIs, fully testable in Node.
 *
 * Note: `decodeHtml` intentionally lives inside the page.evaluate() callback in
 * extract.ts because it relies on `document.createElement('textarea')` which is only
 * available in browser context. This module provides the Node-side formatting utilities.
 */

const MONTH_MAP: Readonly<Record<string, string>> = {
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

/**
 * Normalises a date string from Meta Ad Library to YYYY-MM-DD.
 * Handles both Korean (`2024. 1. 5`) and English (`Jan 5, 2024`) formats.
 * Returns the original string unchanged if neither pattern matches.
 *
 * Pure function — deterministic, no side-effects.
 */
export function formatDate(dateStr: string): string {
    // Korean format: "2024. 1. 5" or "2024.1.5"
    const koreanMatch = dateStr.match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/);
    if (koreanMatch) {
        return `${koreanMatch[1]}-${koreanMatch[2].padStart(2, '0')}-${koreanMatch[3].padStart(2, '0')}`;
    }

    // English format: "Jan 5, 2024" or "January 5 2024"
    const englishMatch = dateStr.match(/([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/);
    if (englishMatch) {
        const month = MONTH_MAP[englishMatch[1]] ?? '01';
        return `${englishMatch[3]}-${month}-${englishMatch[2].padStart(2, '0')}`;
    }

    return dateStr;
}
