/**
 * Rebrand File Collection Helpers
 * Extracted from rebrand.ts to keep the command lean.
 */
/** File extensions to process for find-and-replace */
export declare const REPLACEABLE_EXTENSIONS: Set<string>;
/** Directories to skip */
export declare const SKIP_DIRS: Set<string>;
/** Files to skip explicitly (like lockfiles) */
export declare const SKIP_FILES: Set<string>;
/** Max file size to process (5MB) */
export declare const MAX_FILE_SIZE: number;
/** Recursively collect all files with replaceable extensions */
export declare function collectFiles(dir: string, result: string[]): void;
/** Collect files whose names contain "scripe" (case-insensitive) for renaming */
export declare function collectFilesForRename(dir: string): string[];
/** Collect directories whose names contain "scripe" (case-insensitive) for renaming */
export declare function collectDirsForRename(dir: string): string[];
//# sourceMappingURL=rebrand-helpers.d.ts.map