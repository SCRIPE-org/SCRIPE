/**
 * Rebrand File Collection Helpers
 * Extracted from rebrand.ts to keep the command lean.
 */
import { readdirSync, statSync } from "fs";
import { join, extname } from "path";
/** File extensions to process for find-and-replace */
export const REPLACEABLE_EXTENSIONS = new Set([
    ".cs", ".ts", ".tsx", ".js", ".jsx", ".json", ".csproj", ".sln",
    ".md", ".html", ".css", ".scss", ".xml", ".yaml", ".yml", ".toml",
    ".env", ".config", ".props", ".targets", ".txt", ".gitignore",
    ".gitmodules", ".editorconfig",
]);
/** Directories to skip */
export const SKIP_DIRS = new Set([
    "node_modules", ".git", ".next", "dist", "bin", "obj",
    ".vs", ".idea", "coverage", ".nuget", "packages",
]);
/** Max file size to process (5MB) */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;
/** Recursively collect all files with replaceable extensions */
export function collectFiles(dir, result) {
    let entries;
    try {
        entries = readdirSync(dir);
    }
    catch {
        return;
    }
    for (const entry of entries) {
        if (SKIP_DIRS.has(entry))
            continue;
        if (entry.startsWith(".") && entry !== ".github")
            continue;
        const fullPath = join(dir, entry);
        let stat;
        try {
            stat = statSync(fullPath);
        }
        catch {
            continue;
        }
        if (stat.isDirectory()) {
            collectFiles(fullPath, result);
        }
        else if (stat.isFile()) {
            const ext = extname(entry).toLowerCase();
            if ((REPLACEABLE_EXTENSIONS.has(ext) || ext === "") && stat.size < MAX_FILE_SIZE)
                result.push(fullPath);
        }
    }
}
/** Collect files whose names contain "nexora" (case-insensitive) for renaming */
export function collectFilesForRename(dir) {
    const result = [];
    function walk(d) {
        let entries;
        try {
            entries = readdirSync(d);
        }
        catch {
            return;
        }
        for (const entry of entries) {
            if (SKIP_DIRS.has(entry))
                continue;
            if (entry.startsWith(".") && entry !== ".github")
                continue;
            const fullPath = join(d, entry);
            let stat;
            try {
                stat = statSync(fullPath);
            }
            catch {
                continue;
            }
            if (stat.isDirectory())
                walk(fullPath);
            else if (stat.isFile() && entry.toLowerCase().includes("nexora"))
                result.push(fullPath);
        }
    }
    walk(dir);
    return result;
}
/** Collect directories whose names contain "nexora" (case-insensitive) for renaming */
export function collectDirsForRename(dir) {
    const result = [];
    function walk(d) {
        let entries;
        try {
            entries = readdirSync(d);
        }
        catch {
            return;
        }
        for (const entry of entries) {
            if (SKIP_DIRS.has(entry))
                continue;
            if (entry.startsWith(".") && entry !== ".github")
                continue;
            const fullPath = join(d, entry);
            let stat;
            try {
                stat = statSync(fullPath);
            }
            catch {
                continue;
            }
            if (stat.isDirectory()) {
                walk(fullPath);
                if (entry.toLowerCase().includes("nexora"))
                    result.push(fullPath);
            }
        }
    }
    walk(dir);
    return result;
}
//# sourceMappingURL=rebrand-helpers.js.map