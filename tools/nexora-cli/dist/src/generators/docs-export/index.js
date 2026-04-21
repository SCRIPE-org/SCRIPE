#!/usr/bin/env tsx
// ─── Docs Export Entry Point ─────────────────────────────────────
import { parseConfig } from "./config.js";
import { collectFiles } from "./collector.js";
import { exportMD } from "./md-exporter.js";
import { exportPDF } from "./pdf-exporter.js";
import { exportDOCX } from "./docx-exporter.js";
import { exportHTML } from "./html-renderer.js";
import fs from "fs";
async function processLanguage(cfg) {
    console.log(`\n📚 NEXORA Docs Export — ${cfg.format.toUpperCase()} · ${cfg.scope} · ${cfg.lang}\n`);
    const files = collectFiles(cfg);
    if (files.length === 0) {
        console.log(`⚠️  No files found for ${cfg.lang}.`);
        return false;
    }
    console.log(`Found ${files.length} files (scope: ${cfg.scope})`);
    switch (cfg.format) {
        case "html":
            exportHTML(files, cfg);
            break;
        case "md":
            exportMD(files, cfg);
            break;
        case "pdf":
            await exportPDF(files, cfg);
            break;
        case "docx":
            await exportDOCX(files, cfg);
            break;
        default: console.error(`Unknown format: ${cfg.format}`);
    }
    return true;
}
async function main() {
    const cfg = parseConfig(process.argv);
    if (cfg.lang === "all") {
        if (!fs.existsSync(cfg.docsRoot)) {
            console.log("⚠️  Docs root directory not found.");
            process.exit(3);
        }
        const langs = fs.readdirSync(cfg.docsRoot, { withFileTypes: true })
            .filter(d => d.isDirectory())
            .map(d => d.name);
        let anyFound = false;
        for (const l of langs) {
            const success = await processLanguage({ ...cfg, lang: l });
            if (success)
                anyFound = true;
        }
        if (!anyFound)
            process.exit(3);
    }
    else {
        const success = await processLanguage(cfg);
        if (!success)
            process.exit(3);
    }
}
main().catch(err => { console.error("❌ Export failed:", err); process.exit(1); });
//# sourceMappingURL=index.js.map