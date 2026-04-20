#!/usr/bin/env tsx
/**
 * NEXORA Documentation Export Engine
 * Multi-format export: MD, HTML, PDF, DOCX
 * Supports: single-page, full export, and "Reference Book" compilation
 */
import * as fs from "fs";
import * as path from "path";
import { marked } from "marked";
// ── CLI Args ──────────────────────────────────────────────────────
const args = process.argv.slice(2);
function getArg(name, def = "") {
    const i = args.indexOf(`--${name}`);
    return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
}
function hasFlag(name) { return args.includes(`--${name}`); }
const FORMAT = getArg("format", "html");
const SCOPE = getArg("scope", "both");
const LANG = getArg("lang", "en");
const BOOK = hasFlag("book");
const TOC = hasFlag("toc") || BOOK;
const COVER = hasFlag("cover") || BOOK;
const PAGE = getArg("page");
const THEME = getArg("theme", "light");
const OUT_DIR = getArg("out", "");
const NO_LOGO = hasFlag("no-logo");
const NO_HEADER = hasFlag("no-header");
const ROOT = process.cwd();
const DOCS_ROOT = path.join(ROOT, "docs");
const DEFAULT_OUT = path.join(ROOT, "docs-export");
const outDir = OUT_DIR || DEFAULT_OUT;
// ── Scope classifier ──────────────────────────────────────────────
function matchesScope(filePath) {
    if (SCOPE === "both")
        return true;
    const rel = filePath.replace(/\\/g, "/").toLowerCase();
    const isComm = rel.includes("commercial") || rel.includes("comm-");
    return SCOPE === "comm" ? isComm : !isComm;
}
function collectFiles(lang) {
    const langDir = path.join(DOCS_ROOT, lang);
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
            if (!matchesScope(full))
                continue;
            if (PAGE && !full.includes(PAGE))
                continue;
            const content = fs.readFileSync(full, "utf-8");
            const relPath = path.relative(langDir, full).replace(/\\/g, "/");
            const titleMatch = content.match(/^#\s+(.+)/m);
            const title = titleMatch ? titleMatch[1].trim() : e.name.replace(".md", "");
            const parts = relPath.split("/");
            const category = parts.length > 1 ? parts[0] : "General";
            files.push({ relPath, absPath: full, content, title, category });
        }
    }
    scan(langDir);
    files.sort((a, b) => a.relPath.localeCompare(b.relPath));
    return files;
}
// ── Logo (base64 inline for HTML/PDF) ─────────────────────────────
function getLogoBase64() {
    const logoPath = path.join(ROOT, "NEXORA-Frontend/public/app-logo.png");
    if (!fs.existsSync(logoPath))
        return "";
    return fs.readFileSync(logoPath).toString("base64");
}
// ── HTML Styles ───────────────────────────────────────────────────
function getCSS() {
    const isDark = THEME === "dark";
    const bg = isDark ? "#0f1117" : "#ffffff";
    const fg = isDark ? "#e2e8f0" : "#1a202c";
    const muted = isDark ? "#718096" : "#718096";
    const accent = "#7c3aed";
    const codeBg = isDark ? "#1a1e2e" : "#f7fafc";
    const border = isDark ? "#2d3748" : "#e2e8f0";
    return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', 'Segoe UI', system-ui, sans-serif; background: ${bg}; color: ${fg}; line-height: 1.7; }
    .container { max-width: 900px; margin: 0 auto; padding: 40px 32px; }
    h1 { font-size: 2em; font-weight: 800; margin: 1.5em 0 0.5em; color: ${accent}; border-bottom: 2px solid ${accent}30; padding-bottom: 8px; }
    h2 { font-size: 1.5em; font-weight: 700; margin: 1.4em 0 0.4em; color: ${fg}; }
    h3 { font-size: 1.2em; font-weight: 600; margin: 1.2em 0 0.3em; }
    p { margin: 0.8em 0; }
    a { color: ${accent}; text-decoration: none; }
    code { background: ${codeBg}; padding: 2px 6px; border-radius: 4px; font-size: 0.88em; font-family: 'Fira Code', monospace; }
    pre { background: ${codeBg}; border: 1px solid ${border}; border-radius: 8px; padding: 16px; overflow-x: auto; margin: 1em 0; }
    pre code { background: none; padding: 0; }
    table { width: 100%; border-collapse: collapse; margin: 1em 0; font-size: 0.9em; }
    th, td { border: 1px solid ${border}; padding: 10px 14px; text-align: left; }
    th { background: ${codeBg}; font-weight: 600; }
    blockquote { border-left: 4px solid ${accent}; padding: 8px 16px; margin: 1em 0; color: ${muted}; background: ${codeBg}; border-radius: 0 8px 8px 0; }
    hr { border: none; border-top: 2px solid ${border}; margin: 2em 0; }
    ul, ol { margin: 0.5em 0; padding-left: 1.5em; }
    li { margin: 0.3em 0; }
    img { max-width: 100%; border-radius: 8px; }
    .cover { text-align: center; padding: 120px 40px; page-break-after: always; }
    .cover h1 { font-size: 3em; border: none; color: ${accent}; margin-bottom: 0.2em; }
    .cover .subtitle { font-size: 1.3em; color: ${muted}; margin-bottom: 2em; }
    .cover .meta { font-size: 0.9em; color: ${muted}; }
    .cover .logo { width: 120px; margin-bottom: 24px; }
    .toc { page-break-after: always; }
    .toc h2 { color: ${accent}; }
    .toc ul { list-style: none; padding: 0; }
    .toc li { padding: 6px 0; border-bottom: 1px solid ${border}30; }
    .toc a { color: ${fg}; font-weight: 500; }
    .toc .cat { font-size: 0.8em; color: ${muted}; margin-left: 8px; }
    .chapter-divider { page-break-before: always; padding: 60px 0 20px; text-align: center; border-top: 3px solid ${accent}; margin-top: 40px; }
    .chapter-divider h2 { color: ${accent}; font-size: 1.8em; }
    .page-header { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; margin-bottom: 16px; border-bottom: 1px solid ${border}; font-size: 0.75em; color: ${muted}; }
    .page-header img { height: 20px; }
    @media print { .page-header { position: running(header); } @page { margin: 1in; @top-center { content: element(header); } } }
  `;
}
// ── Cover Page ────────────────────────────────────────────────────
function buildCoverHTML(fileCount, lang) {
    const logo64 = getLogoBase64();
    const logoTag = logo64 && !NO_LOGO ? `<img class="logo" src="data:image/png;base64,${logo64}" alt="NEXORA" />` : "";
    const scopeLabel = SCOPE === "tech" ? "Technical Documentation" : SCOPE === "comm" ? "Commercial Documentation" : "Complete Reference";
    const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    return `<div class="cover">${logoTag}<h1>NEXORA</h1><p class="subtitle">${scopeLabel}</p><p class="meta">${fileCount} pages · ${lang.toUpperCase()} · Generated ${date}</p></div>`;
}
// ── TOC Builder ───────────────────────────────────────────────────
function buildTocHTML(files) {
    const byCategory = new Map();
    for (const f of files) {
        const list = byCategory.get(f.category) || [];
        list.push(f);
        byCategory.set(f.category, list);
    }
    let html = `<div class="toc"><h2>Table of Contents</h2><ul>`;
    let idx = 1;
    for (const [cat, catFiles] of byCategory) {
        html += `<li style="font-weight:700;margin-top:12px">${cat}</li>`;
        for (const f of catFiles) {
            html += `<li><a href="#page-${idx}">${idx}. ${f.title}</a><span class="cat">${f.relPath}</span></li>`;
            idx++;
        }
    }
    html += `</ul></div>`;
    return html;
}
// ── Export: Markdown ──────────────────────────────────────────────
function exportMarkdown(files, lang) {
    if (BOOK) {
        // Single merged file
        let md = `# NEXORA Reference Book\n\n`;
        if (TOC) {
            md += `## Table of Contents\n\n`;
            files.forEach((f, i) => { md += `${i + 1}. [${f.title}](#${f.title.toLowerCase().replace(/\s+/g, "-")})\n`; });
            md += `\n---\n\n`;
        }
        let lastCat = "";
        for (const f of files) {
            if (f.category !== lastCat) {
                md += `\n---\n\n# Part: ${f.category}\n\n---\n\n`;
                lastCat = f.category;
            }
            md += f.content + "\n\n---\n\n";
        }
        const outFile = path.join(outDir, `nexora-reference-book-${lang}.md`);
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        fs.writeFileSync(outFile, md);
        console.log(`  📖 Book: ${outFile}`);
    }
    else {
        // Individual files
        for (const f of files) {
            const outFile = path.join(outDir, lang, f.relPath);
            fs.mkdirSync(path.dirname(outFile), { recursive: true });
            fs.writeFileSync(outFile, f.content);
        }
        console.log(`  📁 ${files.length} files → ${path.join(outDir, lang)}/`);
    }
}
// ── Export: HTML ──────────────────────────────────────────────────
function exportHTML(files, lang) {
    const css = getCSS();
    if (BOOK) {
        let body = "";
        if (COVER)
            body += buildCoverHTML(files.length, lang);
        if (TOC)
            body += buildTocHTML(files);
        let lastCat = "", idx = 1;
        for (const f of files) {
            if (f.category !== lastCat) {
                body += `<div class="chapter-divider"><h2>${f.category}</h2></div>`;
                lastCat = f.category;
            }
            if (!NO_HEADER)
                body += `<div class="page-header"><span>NEXORA Reference · ${f.category}</span><span>${f.relPath}</span></div>`;
            body += `<div id="page-${idx}">${marked.parse(f.content)}</div><hr/>`;
            idx++;
        }
        const html = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>NEXORA Reference Book</title><style>${css}</style></head><body><div class="container">${body}</div></body></html>`;
        const outFile = path.join(outDir, `nexora-reference-book-${lang}.html`);
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        fs.writeFileSync(outFile, html);
        console.log(`  📖 Book: ${outFile}`);
    }
    else {
        for (const f of files) {
            const htmlContent = marked.parse(f.content);
            const header = NO_HEADER ? "" : `<div class="page-header"><span>NEXORA · ${f.category}</span><span>${f.relPath}</span></div>`;
            const html = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${f.title}</title><style>${css}</style></head><body><div class="container">${header}${htmlContent}</div></body></html>`;
            const outFile = path.join(outDir, lang, f.relPath.replace(/\.md$/, ".html"));
            fs.mkdirSync(path.dirname(outFile), { recursive: true });
            fs.writeFileSync(outFile, html);
        }
        console.log(`  📁 ${files.length} files → ${path.join(outDir, lang)}/`);
    }
}
// ── Export: PDF (via md-to-pdf) ───────────────────────────────────
async function exportPDF(files, lang) {
    let mdToPdf;
    try {
        mdToPdf = (await import("md-to-pdf")).mdToPdf;
    }
    catch {
        console.error("  ❌ md-to-pdf not installed. Run: pnpm add md-to-pdf");
        return;
    }
    const css = getCSS();
    if (BOOK) {
        let md = "";
        if (COVER) {
            const scopeLabel = SCOPE === "tech" ? "Technical Documentation" : SCOPE === "comm" ? "Commercial Documentation" : "Complete Reference";
            md += `<div style="text-align:center;padding:100px 0"><h1 style="font-size:3em;color:#7c3aed">NEXORA</h1><p style="font-size:1.3em;color:#718096">${scopeLabel}</p><p style="color:#718096">${files.length} pages · ${lang.toUpperCase()}</p></div>\n\n---\n\n`;
        }
        if (TOC) {
            md += `## Table of Contents\n\n`;
            files.forEach((f, i) => { md += `${i + 1}. ${f.title}\n`; });
            md += `\n---\n\n`;
        }
        let lastCat = "";
        for (const f of files) {
            if (f.category !== lastCat) {
                md += `\n---\n\n# ${f.category}\n\n`;
                lastCat = f.category;
            }
            md += f.content + "\n\n---\n\n";
        }
        const outFile = path.join(outDir, `nexora-reference-book-${lang}.pdf`);
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        const pdf = await mdToPdf({ content: md }, { stylesheet: [], css, dest: outFile });
        if (pdf?.filename)
            console.log(`  📖 Book: ${outFile}`);
    }
    else {
        for (const f of files) {
            const outFile = path.join(outDir, lang, f.relPath.replace(/\.md$/, ".pdf"));
            fs.mkdirSync(path.dirname(outFile), { recursive: true });
            await mdToPdf({ content: f.content }, { css, dest: outFile });
        }
        console.log(`  📁 ${files.length} PDFs → ${path.join(outDir, lang)}/`);
    }
}
// ── Export: DOCX (via docx lib) ──────────────────────────────────
async function exportDOCX(files, lang) {
    let docxLib;
    try {
        docxLib = await import("docx");
    }
    catch {
        console.error("  ❌ docx not installed. Run: pnpm add docx");
        return;
    }
    const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, TableRow, TableCell, Table, WidthType, PageBreak } = docxLib;
    function mdToDocxChildren(content) {
        const children = [];
        for (const line of content.split("\n")) {
            const trimmed = line.trim();
            if (!trimmed) {
                children.push(new Paragraph({ text: "" }));
                continue;
            }
            if (trimmed.startsWith("# ")) {
                children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: trimmed.slice(2), bold: true, size: 36, color: "7c3aed" })] }));
            }
            else if (trimmed.startsWith("## ")) {
                children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: trimmed.slice(3), bold: true, size: 28 })] }));
            }
            else if (trimmed.startsWith("### ")) {
                children.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: trimmed.slice(4), bold: true, size: 24 })] }));
            }
            else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                children.push(new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: trimmed.slice(2) })] }));
            }
            else if (trimmed.startsWith("```")) {
                // skip code fences
            }
            else if (trimmed.startsWith("---")) {
                children.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" } }, children: [] }));
            }
            else {
                // Handle inline bold/code
                const runs = [];
                const parts = trimmed.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
                for (const p of parts) {
                    if (p.startsWith("**") && p.endsWith("**")) {
                        runs.push(new TextRun({ text: p.slice(2, -2), bold: true }));
                    }
                    else if (p.startsWith("`") && p.endsWith("`")) {
                        runs.push(new TextRun({ text: p.slice(1, -1), font: "Consolas", size: 18, color: "16a34a" }));
                    }
                    else if (p) {
                        runs.push(new TextRun({ text: p }));
                    }
                }
                if (runs.length)
                    children.push(new Paragraph({ children: runs }));
            }
        }
        return children;
    }
    const sections = [];
    // Cover page
    if (COVER) {
        const scopeLabel = SCOPE === "tech" ? "Technical Documentation" : SCOPE === "comm" ? "Commercial Documentation" : "Complete Reference";
        sections.push({
            children: [
                new Paragraph({ children: [] }), new Paragraph({ children: [] }), new Paragraph({ children: [] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "NEXORA", bold: true, size: 72, color: "7c3aed" })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: scopeLabel, size: 28, color: "718096" })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${files.length} pages · ${lang.toUpperCase()} · ${new Date().toLocaleDateString()}`, size: 20, color: "a0aec0" })] }),
            ],
        });
    }
    // TOC page
    if (TOC) {
        const tocChildren = [
            new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: "Table of Contents", color: "7c3aed", bold: true })] }),
        ];
        files.forEach((f, i) => {
            tocChildren.push(new Paragraph({ children: [new TextRun({ text: `${i + 1}. ${f.title}`, size: 22 }), new TextRun({ text: `  — ${f.category}`, size: 18, color: "718096", italics: true })] }));
        });
        sections.push({ children: tocChildren });
    }
    // Content sections
    let lastCat = "";
    for (const f of files) {
        const sectionChildren = [];
        if (f.category !== lastCat && BOOK) {
            sectionChildren.push(new Paragraph({ children: [] }), new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 200 }, border: { top: { style: BorderStyle.SINGLE, size: 3, color: "7c3aed" } }, children: [new TextRun({ text: f.category, bold: true, size: 40, color: "7c3aed" })] }));
            lastCat = f.category;
        }
        sectionChildren.push(...mdToDocxChildren(f.content));
        sections.push({ children: sectionChildren });
    }
    const doc = new Document({ sections });
    const buffer = await Packer.toBuffer(doc);
    const fileName = BOOK ? `nexora-reference-book-${lang}.docx` : `nexora-docs-${lang}.docx`;
    const outFile = path.join(outDir, fileName);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, buffer);
    console.log(`  📖 ${BOOK ? "Book" : "Export"}: ${outFile}`);
}
// ── Main ──────────────────────────────────────────────────────────
async function main() {
    console.log(`\n╔══════════════════════════════════════════════════════╗`);
    console.log(`║  📚  NEXORA Documentation Export Engine              ║`);
    console.log(`╚══════════════════════════════════════════════════════╝\n`);
    const scopeLabel = SCOPE === "tech" ? "Technical" : SCOPE === "comm" ? "Commercial" : "Both";
    console.log(`  Format: ${FORMAT.toUpperCase()}  |  Scope: ${scopeLabel}  |  Lang: ${LANG}  |  Book: ${BOOK ? "Yes" : "No"}`);
    console.log(`  Output: ${outDir}\n`);
    const languages = LANG === "all" ? ["en", "ar", "fr", "ru", "zh", "es", "de"] : [LANG];
    for (const lang of languages) {
        const files = collectFiles(lang);
        if (files.length === 0) {
            console.log(`  ⚠  No docs found for lang=${lang}, scope=${SCOPE}`);
            continue;
        }
        console.log(`  🌐 ${lang.toUpperCase()}: ${files.length} pages`);
        switch (FORMAT) {
            case "md":
                exportMarkdown(files, lang);
                break;
            case "html":
                exportHTML(files, lang);
                break;
            case "pdf":
                await exportPDF(files, lang);
                break;
            case "docx":
                await exportDOCX(files, lang);
                break;
            default:
                console.error(`  ❌ Unknown format: ${FORMAT}`);
                process.exit(1);
        }
    }
    console.log(`\n  ✅ Export complete!\n`);
}
main().catch((err) => { console.error("Export failed:", err); process.exit(1); });
//# sourceMappingURL=docs-export.js.map