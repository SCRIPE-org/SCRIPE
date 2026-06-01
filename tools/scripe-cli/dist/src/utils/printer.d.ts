/**
 * Shared CLI Printer Utility
 * Rich formatted output -- tables, trees, status badges, sections.
 */
/**
 * Print a section header
 */
export declare function header(title: string, emoji?: string): void;
/**
 * Print a sub-section title with a line
 */
export declare function section(title: string): void;
/**
 * Print a status badge line
 */
export declare function statusLine(ok: boolean | "warn", label: string, value?: string, detail?: string): void;
/**
 * Print a key-value pair
 */
export declare function kv(key: string, value: string, indent?: number): void;
/**
 * Print a bulleted list
 */
export declare function bulletList(items: string[], indent?: number): void;
/**
 * Print a table
 */
export declare function table(headers: string[], rows: string[][], opts?: {
    indent?: number;
}): void;
/**
 * Format bytes to human readable
 */
export declare function formatBytes(bytes: number): string;
/**
 * Print a success message
 */
export declare function success(msg: string): void;
/**
 * Print an error message
 */
export declare function error(msg: string): void;
/**
 * Print a warning message
 */
export declare function warn(msg: string): void;
/**
 * Print a dry-run banner
 */
export declare function dryRunBanner(): void;
/**
 * Print a file action line (for dry-run output)
 */
export declare function fileAction(action: "CREATE" | "DELETE" | "MODIFY", path: string, detail?: string): void;
/**
 * Print completion summary
 */
export declare function done(message: string, timeMs?: number): void;
//# sourceMappingURL=printer.d.ts.map