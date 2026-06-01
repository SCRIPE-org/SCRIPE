// ─── Docs File Collector ─────────────────────────────────────────
// Scans the docs directory and builds DocFile array.
import * as fs from "fs";
import * as path from "path";
function isCommercialPath(filePath) {
    const rel = filePath.replace(/\\/g, "/").toLowerCase();
    return rel.includes("commercial") || rel.includes("comm-");
}
function matchesScope(filePath, scope) {
    if (scope === "both")
        return true;
    return scope === "comm" ? isCommercialPath(filePath) : !isCommercialPath(filePath);
}
export function collectFiles(cfg) {
    const langDir = path.join(cfg.docsRoot, cfg.lang);
    if (!fs.existsSync(langDir))
        return [];
    const files = [];
    function scan(dir) {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, e.name);
            if (e.isDirectory()) {
                scan(full);
                continue;
            }
            if (!e.name.endsWith(".md") || e.name === "README.md")
                continue;
            if (!matchesScope(full, cfg.scope))
                continue;
            if (cfg.page && !full.includes(cfg.page))
                continue;
            const content = fs.readFileSync(full, "utf-8");
            const relPath = path.relative(langDir, full).replace(/\\/g, "/");
            const titleMatch = content.match(/^#\s+(.+)/m);
            const title = titleMatch ? titleMatch[1].trim() : e.name.replace(".md", "");
            const parts = relPath.split("/");
            const category = parts.length > 1 ? parts[0] : "General";
            files.push({ relPath, absPath: full, content, title, category, isCommercial: isCommercialPath(full) });
        }
    }
    scan(langDir);
    files.sort((a, b) => a.relPath.localeCompare(b.relPath));
    return files;
}
export function splitByScope(files) {
    return {
        tech: files.filter(f => !f.isCommercial),
        comm: files.filter(f => f.isCommercial),
    };
}
export function orderFiles(files, scope) {
    if (scope !== "both")
        return files;
    const { tech, comm } = splitByScope(files);
    return [...tech, ...comm];
}
export function groupByDirectory(files) {
    const map = new Map();
    for (const f of files) {
        const parts = f.relPath.split("/");
        const dir = parts.slice(0, -1).join("/");
        if (!map.has(dir))
            map.set(dir, []);
        map.get(dir).push(f);
    }
    return map;
}
export function slugify(relPath) {
    return relPath.replace(/\.md$/i, "").replace(/[\/\\]/g, "-").replace(/[^a-zA-Z0-9-]/g, "").toLowerCase();
}
export function prettifyFolder(name) {
    return name.replace(/^\d+-/, "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}
//# sourceMappingURL=collector.js.map