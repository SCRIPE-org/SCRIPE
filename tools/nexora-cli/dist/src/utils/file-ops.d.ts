/**
 * File Operations
 *
 * Utilities for creating files, directories, and inserting content
 * into existing files at specific markers.
 */
/**
 * Create a file and all parent directories.
 * Returns true if created, false if already existed (and overwrite=false).
 */
export declare function createFile(filePath: string, content: string, overwrite?: boolean): boolean;
/**
 * Ensure a directory exists (creates recursively).
 */
export declare function ensureDir(dirPath: string): void;
/**
 * Read a file's content. Throws if not found.
 */
export declare function readFile(filePath: string): string;
/**
 * Insert text BEFORE a specific line (matched by content).
 * Useful for adding to Program.cs, DependencyInjection.cs, etc.
 */
export declare function insertBefore(filePath: string, marker: string, textToInsert: string): boolean;
/**
 * Insert text AFTER a specific line (matched by content).
 */
export declare function insertAfter(filePath: string, marker: string, textToInsert: string): boolean;
/**
 * Append text to the end of a file (before final newline).
 */
export declare function appendToFile(filePath: string, textToAppend: string): void;
/**
 * Get relative path between two absolute paths (for display).
 */
export declare function relPath(from: string, to: string): string;
/**
 * Normalize line endings to \r\n (Windows) for C# files or \n for TS files
 */
export declare function normalizeEndings(content: string, useCRLF: boolean): string;
/**
 * Strip single-line comments (`// ...`) from JSON content (JSONC support).
 * Handles comments inside strings correctly (doesn't strip those).
 * Used for .NET appsettings.json which supports JSONC.
 */
export declare function stripJsonComments(jsonc: string): string;
//# sourceMappingURL=file-ops.d.ts.map