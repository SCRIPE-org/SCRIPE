/**
 * Advanced Locale Helpers
 * localeAddCommand and localeSyncCommand extracted from advanced.ts.
 */
export declare function localeAddCommand(lang: string, opts?: {
    docs?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function localeSyncCommand(opts?: {
    docs?: boolean;
    module?: string;
    dryRun?: boolean;
}): Promise<void>;
//# sourceMappingURL=advanced-locale.d.ts.map