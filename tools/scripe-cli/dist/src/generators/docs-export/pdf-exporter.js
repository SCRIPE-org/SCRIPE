// ─── PDF Exporter ─────────────────────────────────────────────────
// Puppeteer-based PDF generation with md-to-pdf fallback.
import * as fs from "fs";
import * as path from "path";
import { orderFiles, groupByDirectory } from "./collector.js";
import { buildFullHTML, getCSS } from "./html-renderer.js";
async function renderPDF(browser, htmlContent, pdfPath, title, outDir) {
    const tmpHtml = path.join(outDir, `_tmp_${Date.now()}.html`);
    fs.writeFileSync(tmpHtml, htmlContent, "utf-8");
    try {
        const page = await browser.newPage();
        await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
        await page.goto(`file://${tmpHtml.replace(/\\/g, "/")}`, { waitUntil: "networkidle0", timeout: 60000 });
        await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
        await new Promise(r => setTimeout(r, 1000));
        await page.pdf({
            path: pdfPath, format: "A4", printBackground: true,
            margin: { top: "0.8in", bottom: "0.8in", left: "0.7in", right: "0.7in" },
            displayHeaderFooter: true,
            headerTemplate: `<div style="font-size:8px;width:100%;text-align:center;color:#6b7280;font-family:Inter,sans-serif;">${title}</div>`,
            footerTemplate: `<div style="font-size:8px;width:100%;text-align:center;color:#6b7280;font-family:Inter,sans-serif;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
        });
        await page.close();
    }
    finally {
        if (fs.existsSync(tmpHtml))
            fs.unlinkSync(tmpHtml);
    }
}
export async function exportPDF(files, cfg) {
    fs.mkdirSync(cfg.outDir, { recursive: true });
    if (cfg.book) {
        const html = buildFullHTML(files, cfg);
        try {
            const puppeteer = await import("puppeteer");
            const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
            const outPath = path.join(cfg.outDir, `scripe-docs-${cfg.scope}-${cfg.lang}.pdf`);
            await renderPDF(browser, html, outPath, "SCRIPE Documentation", cfg.outDir);
            await browser.close();
            console.log(`✅ PDF book → ${outPath}`);
        }
        catch {
            console.log("⚠️  Puppeteer unavailable, falling back to md-to-pdf...");
            try {
                const { mdToPdf } = await import("md-to-pdf");
                const ordered = orderFiles(files, cfg.scope);
                let combinedMd = "";
                for (const f of ordered)
                    combinedMd += f.content.replace(/^---[\s\S]*?---\n*/m, "") + "\n\n---\n\n";
                const result = await mdToPdf({ content: combinedMd }, { stylesheet: [], css: getCSS(cfg) });
                if (result?.content) {
                    const outPath = path.join(cfg.outDir, `scripe-docs-${cfg.scope}-${cfg.lang}.pdf`);
                    fs.writeFileSync(outPath, result.content);
                    console.log(`✅ PDF book (fallback) → ${outPath}`);
                }
            }
            catch (e2) {
                console.error("❌ PDF export failed:", e2.message);
            }
        }
        return;
    }
    // Individual PDFs
    try {
        const puppeteer = await import("puppeteer");
        const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
        let totalFiles = 0;
        if (cfg.flat) {
            for (const f of files) {
                const slug = f.relPath.replace(/\//g, "-").replace(".md", "");
                const html = buildFullHTML([f], cfg);
                await renderPDF(browser, html, path.join(cfg.outDir, `${slug}.pdf`), f.title, cfg.outDir);
                totalFiles++;
            }
            console.log(`✅ ${totalFiles} PDF files (flat) → ${cfg.outDir}/`);
        }
        else {
            const grouped = groupByDirectory(files);
            for (const [dir, dirFiles] of grouped) {
                const outSubDir = path.join(cfg.outDir, dir);
                fs.mkdirSync(outSubDir, { recursive: true });
                for (const f of dirFiles) {
                    const fileName = path.basename(f.relPath, ".md") + ".pdf";
                    const html = buildFullHTML([f], cfg);
                    await renderPDF(browser, html, path.join(outSubDir, fileName), f.title, cfg.outDir);
                    totalFiles++;
                }
            }
            console.log(`✅ ${totalFiles} PDF files in ${grouped.size} sections → ${cfg.outDir}/`);
        }
        await browser.close();
    }
    catch (err) {
        console.error("❌ PDF export requires Puppeteer:", err.message);
        console.log("   Install: npm install puppeteer");
        console.log("   Or use --book for a combined single PDF (supports md-to-pdf fallback).");
    }
}
//# sourceMappingURL=pdf-exporter.js.map