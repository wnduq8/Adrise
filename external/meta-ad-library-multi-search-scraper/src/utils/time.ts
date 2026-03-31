/** Resolves after `ms` milliseconds. Uses explicit setTimeout wrapper (not
 *  node:timers/promises) for consistency with Apify Actor environment. */
export const delay = async (ms: number): Promise<void> =>
    new Promise<void>((resolve) => {
        setTimeout(resolve, ms);
    });
