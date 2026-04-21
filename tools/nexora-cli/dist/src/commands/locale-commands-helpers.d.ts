/**
 * Locale Commands Helpers
 * Shared utilities for locale stats, fix-undefined, and export commands.
 */
export declare function buildBar(percent: number, width?: number): string;
export declare function escapeRegex(s: string): string;
export declare function findMatchingClose(text: string, openIdx: number): number;
/**
 * Attempt to inject a key with its value into the correct nested location.
 * Returns null if it can't find the location.
 */
export declare function injectKeyAtNamespace(content: string, dotPath: string, value: string): string | null;
/**
 * Build a new top-level namespace block for keys that have no existing parent.
 */
export declare function buildNewNamespaceBlock(ns: string, keys: string[]): string;
//# sourceMappingURL=locale-commands-helpers.d.ts.map