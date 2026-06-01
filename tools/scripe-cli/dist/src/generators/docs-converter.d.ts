/**
 * SCRIPE Docs Converter Engine
 *
 * Invoked from SCRIPE-Frontend/scripts/docs-sync.ts (which has access to frontend TS source).
 * This file exports types and utilities reused by the CLI command wrapper.
 */
export interface FileChange {
    path: string;
    words: number;
    sections: number;
    health: number;
}
export interface CoverageEntry {
    navItem: string;
    slug?: string;
    hasContent: boolean;
}
export interface StalePage {
    slug: string;
    lastUpdated: string;
    daysSince: number;
}
export interface BrokenLink {
    page: string;
    missingSlug: string;
}
export interface PageHealth {
    slug: string;
    score: number;
    grade: "Excellent" | "Good" | "Needs Work" | "Poor";
    suggestions: string[];
}
export interface DocsStats {
    totalPages: number;
    totalWords: number;
    totalCategories: number;
    totalFlowcharts: number;
    totalApiTables: number;
    totalCodeBlocks: number;
    avgReadingTimeMin: number;
    avgHealthScore: number;
    languagesGenerated: string[];
    generatedAt: string;
    duration_ms: number;
}
export interface SyncResult {
    created: FileChange[];
    changed: FileChange[];
    unchanged: string[];
    orphaned: string[];
    coverage: CoverageEntry[];
    stalePages: StalePage[];
    brokenLinks: BrokenLink[];
    healthScores: PageHealth[];
    warnings: string[];
    errors: string[];
    stats: DocsStats;
}
export declare function computeHealthScore(page: {
    descriptionKey?: string;
    relatedSlugs?: string[];
    lastUpdated?: string;
    sections: {
        type: string;
    }[];
}, t: (key: string) => string): PageHealth;
export declare function gradeEmoji(grade: string): string;
//# sourceMappingURL=docs-converter.d.ts.map