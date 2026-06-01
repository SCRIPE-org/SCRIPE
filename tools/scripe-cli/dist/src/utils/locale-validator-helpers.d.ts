/**
 * locale-validator-helpers.ts
 *
 * Private implementation helpers extracted from locale-deep-validator.ts.
 * Covers: object traversal, file-level usage scanning, shared-key heuristics.
 */
/**
 * Recursively traverse a TS object literal string, building dot-path keys.
 * Returns the number of characters consumed.
 */
export declare function traverseObject(text: string, prefix: string, out: Set<string>): number;
export declare function walkForUsage(dir: string, out: Map<string, {
    file: string;
    line: number;
}[]>, rootDir: string): void;
export declare function extractUsageFromFile(filePath: string, relativePath: string, out: Map<string, {
    file: string;
    line: number;
}[]>): void;
/**
 * Heuristic: keys whose top-level namespace is a shared/core concern
 * should not be flagged as "dead" since they may be consumed indirectly.
 */
export declare function isLikelySharedKey(dotPath: string): boolean;
//# sourceMappingURL=locale-validator-helpers.d.ts.map