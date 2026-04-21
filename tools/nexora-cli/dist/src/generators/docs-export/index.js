#!/usr/bin/env tsx
// ─── Docs Export Entry Point ─────────────────────────────────────
import { parseConfig } from "./config.js";
import { collectFiles } from "./collector.js";
import { exportMD } from "./md-exporter.js";
import { exportPDF } from "./pdf-exporter.js";
import { exportDOCX } from "./docx-exporter.js";
import { exportHTML } from "./html-renderer.js";
async function main() {
    const cfg = parseConfig(process.argv);
    console.log(`\n📚 NEXORA Docs Export — ${cfg.format.toUpperCase()} · ${cfg.scope} · ${cfg.lang}\n`);
    const files = collectFiles(cfg);
    if (files.length === 0) {
        console.log("⚠️  No files found.");
        process.exit(0);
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
}
main().catch(err => { console.error("❌ Export failed:", err); process.exit(1); });
//# sourceMappingURL=index.js.map