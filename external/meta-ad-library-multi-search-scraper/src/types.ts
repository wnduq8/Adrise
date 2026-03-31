export interface ProxyConfiguration {
    useApifyProxy?: boolean;
    apifyProxyGroups?: string[];
    apifyProxyCountry?: string;
    proxyUrls?: string[];
}

export interface Input {
    keywords: string[];
    pageIds?: string[]; // Optional. Index-matched to keywords. Facebook Page ID per keyword.
    country?: string;
    adType?: string;
    activeStatus?: string;
    mediaType?: string;
    startDateMin?: string;
    startDateMax?: string;
    sortBy?: string;
    proxy?: ProxyConfiguration;
    maxResults?: number;
    requestHandlerTimeoutSecs?: number;
}

export interface AdData {
    libraryID: string;
    keyword: string;
    pageId: string | null; // Facebook Page ID used for this search. null if not provided.
    brand: string;
    brandImg: string | null;
    body: string;
    startDate: string;
    isActive: boolean;
    platforms: string[];
    images: { url: string }[];
    videos: { url: string; posterUrl?: string }[];
    ctaLink: string | null;
    scrapeDate: string;
}
