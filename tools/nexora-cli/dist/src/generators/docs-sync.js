import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
// ── Import frontend source (paths relative to tools/nexora-cli/src/generators/) ──
import { allDocsEn } from '../../../../NEXORA-Frontend/src/modules/docs/src/locales/docs-registry/en';
import { allDocsAr } from '../../../../NEXORA-Frontend/src/modules/docs/src/locales/docs-registry/ar';
import { allDocsFr } from '../../../../NEXORA-Frontend/src/modules/docs/src/locales/docs-registry/fr';
import { allDocsRu } from '../../../../NEXORA-Frontend/src/modules/docs/src/locales/docs-registry/ru';
import { allDocsZh } from '../../../../NEXORA-Frontend/src/modules/docs/src/locales/docs-registry/zh';
import { allDocsEs } from '../../../../NEXORA-Frontend/src/modules/docs/src/locales/docs-registry/es';
import { allDocsDe } from '../../../../NEXORA-Frontend/src/modules/docs/src/locales/docs-registry/de';
import '../../../../NEXORA-Frontend/src/modules/docs/src/data/content/registry';
import { DocsRepository } from '../../../../NEXORA-Frontend/src/modules/docs/src/data/repositories/DocsRepository';
import { navigationData } from '../../../../NEXORA-Frontend/src/modules/docs/src/data/navigation';
// ── Parse CLI args ──
const args = process.argv.slice(2);
const hasFlag = (f) => args.includes(f);
const getArg = (f) => {
    const i = args.indexOf(f);
    return i !== -1 && args[i + 1] ? args[i + 1] : undefined;
};
const OPT_CLEAN = hasFlag('--clean');
const OPT_DRY_RUN = hasFlag('--dry-run');
const OPT_JSON = hasFlag('--json');
const OPT_NO_README = hasFlag('--no-readme');
const OPT_FORCE = hasFlag('--force');
const OPT_VERBOSE = hasFlag('--verbose');
const OPT_QUIET = hasFlag('--quiet');
const OPT_NO_HEALTH = hasFlag('--no-health');
const OPT_CATEGORY = getArg('--category');
const OPT_LANG = getArg('--lang') || 'en';
const OPT_OUT = getArg('--out');
// ── Language map ──
const LOCALE_MAP = {
    en: allDocsEn,
    ar: allDocsAr,
    fr: allDocsFr,
    ru: allDocsRu,
    zh: allDocsZh,
    es: allDocsEs,
    de: allDocsDe,
};
const ALL_LANGS = ['en', 'ar', 'fr', 'ru', 'zh', 'es', 'de'];
const LANGS_TO_SYNC = OPT_LANG === 'all' ? ALL_LANGS : [OPT_LANG];
// ── Resolve translation key ──
function makeTranslator(locale) {
    return function t(key) {
        if (!key)
            return '';
        const parts = key.split('.');
        let cur = locale;
        for (const p of parts) {
            if (cur && typeof cur === 'object')
                cur = cur[p];
            else
                return `[${key}]`;
        }
        return typeof cur === 'string' ? cur : `[${key}]`;
    };
}
// ── MD5 hash for change detection ──
function md5(content) {
    return crypto.createHash('md5').update(content).digest('hex');
}
// ── Build slug → folder mapping from navigationData ──
function buildSlugMap() {
    const map = new Map();
    for (const cat of navigationData) {
        const isComm = cat.id.startsWith('commercial-');
        const prefix = isComm ? 'commercial-docs' : 'technical-docs';
        const orderStr = cat.order.toString().padStart(2, '0');
        const catId = cat.id.replace(/^commercial-/, '');
        const catFolder = `${orderStr}-${catId}`;
        const basePath = `${prefix}/${catFolder}`;
        function walkItems(items, folder) {
            for (const item of items) {
                if (item.children && item.children.length > 0) {
                    const subName = item.id.replace(/^(comm-mod-|mod-)/, '');
                    const subFolder = `${folder}/${subName}`;
                    walkItems(item.children, subFolder);
                }
                else if (item.slug) {
                    map.set(item.slug, folder);
                }
            }
        }
        walkItems(cat.items, basePath);
    }
    return map;
}
// ── Mermaid node shape by type ──
function mermaidShape(node) {
    switch (node.type) {
        case 'primary': return `(["${node.label}"])`;
        case 'success': return `(["${node.label}"])`;
        case 'warning': return `{{"${node.label}"}}`;
        case 'danger': return `["${node.label}"]`;
        case 'info': return `(["${node.label}"])`;
        default: return `["${node.label}"]`;
    }
}
// ── Exhaustive section renderer ──
// NOTE: Uses real DocSection types — TypeScript will error if new type not handled
function renderSection(section, t) {
    switch (section.type) {
        case 'heading': {
            const s = section;
            const hashes = '#'.repeat(s.level);
            return `${hashes} ${t(s.titleKey)}\n\n`;
        }
        case 'paragraph': {
            const s = section;
            return `${t(s.contentKey)}\n\n`;
        }
        case 'code': {
            const s = section;
            let md = '';
            if (s.filename)
                md += `<!-- ${s.filename} -->\n`;
            if (s.highlightLines && s.highlightLines.length > 0) {
                md += `<!-- highlight lines: ${s.highlightLines.join(', ')} -->\n`;
            }
            md += `\`\`\`${s.language || 'text'}\n${s.code}\n\`\`\`\n\n`;
            return md;
        }
        case 'tabs': {
            const s = section;
            let md = '';
            for (const tab of s.tabs) {
                md += `#### ${tab.label}\n\n`;
                if (tab.filename)
                    md += `<!-- ${tab.filename} -->\n`;
                md += `\`\`\`${tab.language || 'text'}\n${tab.code}\n\`\`\`\n\n`;
            }
            return md;
        }
        case 'flowchart': {
            const s = section;
            let md = '';
            if (s.title)
                md += `**${s.title}**\n\n`;
            md += `\`\`\`mermaid\ngraph ${s.direction === 'horizontal' ? 'LR' : 'TD'}\n`;
            for (const node of s.nodes) {
                md += `    ${node.id}${mermaidShape(node)}\n`;
                if (node.description)
                    md += `    %% ${node.id}: ${node.description}\n`;
            }
            for (const conn of s.connections) {
                const arrow = conn.style === 'dashed' ? '-.->' : '-->';
                const label = conn.label ? `|"${conn.label}"|` : '';
                md += `    ${conn.from} ${arrow}${label} ${conn.to}\n`;
            }
            md += '```\n\n';
            return md;
        }
        case 'api-table': {
            const s = section;
            let md = '| Method | Endpoint | Description | Auth | Permission |\n';
            md += '|--------|----------|-------------|------|------------|\n';
            for (const ep of s.endpoints) {
                const perm = ep.permission ? `\`${ep.permission}\`` : '—';
                md += `| \`${ep.method}\` | \`${ep.path}\` | ${t(ep.descriptionKey)} | ${ep.auth} | ${perm} |\n`;
            }
            return md + '\n';
        }
        case 'info': {
            const s = section;
            const typeMap = {
                note: 'NOTE', tip: 'TIP', warning: 'WARNING', danger: 'CAUTION',
            };
            const alertType = typeMap[s.variant] || 'NOTE';
            let md = `> [!${alertType}]\n`;
            if (s.titleKey)
                md += `> **${t(s.titleKey)}**\n> \n`;
            md += `> ${t(s.contentKey)}\n\n`;
            return md;
        }
        case 'step-guide': {
            const s = section;
            let md = '';
            for (let i = 0; i < s.steps.length; i++) {
                const step = s.steps[i];
                md += `### Step ${i + 1}: ${t(step.titleKey)}\n\n`;
                if (step.contentKey)
                    md += `${t(step.contentKey)}\n\n`;
                if (step.code) {
                    if (step.codeFilename)
                        md += `<!-- ${step.codeFilename} -->\n`;
                    md += `\`\`\`${step.codeLanguage || 'text'}\n${step.code}\n\`\`\`\n\n`;
                }
            }
            return md;
        }
        case 'table': {
            const s = section;
            let md = `| ${s.headers.join(' | ')} |\n`;
            md += `| ${s.headers.map(() => '---').join(' | ')} |\n`;
            for (const row of s.rows) {
                md += `| ${row.join(' | ')} |\n`;
            }
            return md + '\n';
        }
        case 'list': {
            const s = section;
            let md = '';
            for (let i = 0; i < s.items.length; i++) {
                const prefix = s.variant === 'ordered' ? `${i + 1}.` : '-';
                md += `${prefix} ${s.items[i]}\n`;
            }
            return md + '\n';
        }
        case 'image': {
            const s = section;
            let md = `![${s.alt}](${s.src})\n`;
            if (s.caption)
                md += `*${s.caption}*\n`;
            return md + '\n';
        }
        case 'comparison': {
            const s = section;
            const variantIcon = {
                positive: '✅', negative: '❌', neutral: '➖',
            };
            const headers = s.columns.map(c => t(c.titleKey));
            let md = `| ${headers.join(' | ')} |\n`;
            md += `| ${headers.map(() => '---').join(' | ')} |\n`;
            const maxLen = Math.max(...s.columns.map(c => c.items.length));
            for (let i = 0; i < maxLen; i++) {
                const cells = s.columns.map(c => {
                    const icon = variantIcon[c.variant] || '';
                    return i < c.items.length ? `${icon} ${c.items[i]}` : '';
                });
                md += `| ${cells.join(' | ')} |\n`;
            }
            return md + '\n';
        }
        case 'feature-grid': {
            const s = section;
            let md = '';
            for (const item of s.items) {
                const icon = item.icon || '🔑';
                md += `### ${icon} ${t(item.titleKey)}\n\n${t(item.descriptionKey)}\n\n`;
            }
            return md;
        }
        default: {
            // Exhaustive check — compile error if new type added without handler
            const _exhaustive = section;
            throw new Error(`Unhandled section type: ${_exhaustive.type}`);
        }
    }
}
// ── Health scorer ──
function scoreHealth(page, t) {
    let score = 0;
    const suggestions = [];
    const desc = page.descriptionKey ? t(page.descriptionKey) : '';
    if (desc && !desc.startsWith('[')) {
        score += 10;
    }
    else {
        suggestions.push('Add a page description');
    }
    const words = page.sections.filter(s => s.type === 'paragraph')
        .map((s) => t(s.contentKey)).join(' ').split(/\s+/).length;
    if (words >= 200) {
        score += 15;
    }
    else {
        suggestions.push('Expand content — aim for 200+ words');
    }
    if (page.sections.some(s => s.type === 'code' || s.type === 'tabs')) {
        score += 15;
    }
    else {
        suggestions.push('Add code examples');
    }
    if (page.sections.some(s => s.type === 'flowchart')) {
        score += 15;
    }
    else {
        suggestions.push('Add a flowchart diagram');
    }
    if (page.sections.some(s => s.type === 'table' || s.type === 'api-table')) {
        score += 10;
    }
    else {
        suggestions.push('Add a reference table');
    }
    if (page.relatedSlugs && page.relatedSlugs.length > 0) {
        score += 10;
    }
    else {
        suggestions.push('Add relatedSlugs links');
    }
    if (page.lastUpdated) {
        const days = Math.floor((Date.now() - new Date(page.lastUpdated).getTime()) / 86400000);
        if (days <= 30) {
            score += 10;
        }
        else {
            suggestions.push(`Update lastUpdated (${days} days old)`);
        }
    }
    else {
        suggestions.push('Set lastUpdated date');
    }
    if (page.sections.length >= 5) {
        score += 10;
    }
    else {
        suggestions.push('Add more sections for depth');
    }
    if (page.sections.some(s => s.type === 'info')) {
        score += 5;
    }
    else {
        suggestions.push('Add callouts');
    }
    const grade = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Needs Work' : 'Poor';
    const emoji = score >= 80 ? '🟢' : score >= 60 ? '🟡' : score >= 40 ? '🟠' : '🔴';
    return { score, grade, emoji, suggestions };
}
// ── MD5 hash ──
function md5(s) { return crypto.createHash('md5').update(s).digest('hex'); }
// ── Write with change detection ──
function writeIfChanged(filePath, content, force) {
    const exists = fs.existsSync(filePath);
    if (exists && !force) {
        if (md5(fs.readFileSync(filePath, 'utf-8')) === md5(content))
            return 'unchanged';
    }
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, 'utf-8');
    return exists ? 'changed' : 'created';
}
function countWords(md) {
    return md.replace(/```[\s\S]*?```/g, '').replace(/[#*>`\[\]]/g, '').trim().split(/\s+/).length;
}
function scanMdFiles(dir) {
    if (!fs.existsSync(dir))
        return [];
    const r = [];
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const f = path.join(dir, e.name);
        if (e.isDirectory())
            r.push(...scanMdFiles(f));
        else if (e.name.endsWith('.md') && e.name !== 'README.md')
            r.push(f);
    }
    return r;
}
function generateCategoryReadme(cat, t, pages) {
    const title = t(cat.titleKey) || cat.id;
    let md = `# ${title}\n\n`;
    function collectItems(items, depth) {
        for (const item of items) {
            const indent = '  '.repeat(depth);
            const label = t(item.titleKey) || item.id;
            if (item.children && item.children.length > 0) {
                md += `${indent}- **${label}**\n`;
                collectItems(item.children, depth + 1);
            }
            else if (item.slug) {
                const p = pages.find(x => x.slug === item.slug);
                const desc = p?.descriptionKey ? t(p.descriptionKey) : '';
                md += `${indent}- [${label}](./${item.order.toString().padStart(2, '0')}-${item.slug.split('/').pop()}.md)`;
                if (desc && !desc.startsWith('['))
                    md += ` — ${desc}`;
                md += '\n';
            }
        }
    }
    collectItems(cat.items, 0);
    md += `\n---\n*Auto-generated by \`nexora docs sync\`. Do not edit manually.*\n`;
    return md;
}
function generateRootReadme(t) {
    const tech = navigationData.filter(c => !c.id.startsWith('commercial-')).sort((a, b) => a.order - b.order);
    const comm = navigationData.filter(c => c.id.startsWith('commercial-')).sort((a, b) => a.order - b.order);
    let md = `# NEXORA Documentation\n\n> Auto-generated. Run \`nexora docs sync\` to update.\n\n## Technical Documentation\n\n`;
    for (const c of tech) {
        const label = t(c.titleKey) || c.id;
        md += `- [${label}](./technical-docs/${c.order.toString().padStart(2, '0')}-${c.id}/README.md)\n`;
    }
    md += `\n## Commercial Documentation\n\n`;
    for (const c of comm) {
        const label = t(c.titleKey) || c.id;
        const id = c.id.replace(/^commercial-/, '');
        md += `- [${label}](./commercial-docs/${c.order.toString().padStart(2, '0')}-${id}/README.md)\n`;
    }
    md += `\n---\n*Generated: ${new Date().toISOString()}*\n`;
    return md;
}
// ── Main sync ──
async function main() {
    const startTime = Date.now();
    const LOCALE_MAP = {
        en: allDocsEn, ar: allDocsAr, fr: allDocsFr, ru: allDocsRu,
        zh: allDocsZh, es: allDocsEs, de: allDocsDe,
    };
    const LANGS = OPT_LANG === 'all' ? ['en', 'ar', 'fr', 'ru', 'zh', 'es', 'de'] : [OPT_LANG];
    if (!OPT_JSON && !OPT_QUIET)
        console.log(`\n🚀 NEXORA Docs Sync — ${LANGS.join(', ').toUpperCase()}\n`);
    const result = {
        created: [], changed: [], unchanged: [],
        orphaned: [], coverage: [], stalePages: [],
        brokenLinks: [], healthScores: [],
        warnings: [], errors: [],
        stats: { totalPages: 0, totalWords: 0, totalCategories: navigationData.length,
            totalFlowcharts: 0, totalApiTables: 0, totalCodeBlocks: 0,
            avgReadingTimeMin: 0, avgHealthScore: 0, languagesGenerated: LANGS,
            generatedAt: new Date().toISOString(), duration_ms: 0 },
    };
    const repo = new DocsRepository();
    const slugMap = buildSlugMap();
    const slugs = repo.getAllSlugs();
    const allPages = slugs.map(s => repo.getPage(s)?.data).filter(Boolean);
    for (const lang of LANGS) {
        const locale = LOCALE_MAP[lang];
        const t = makeTranslator(locale);
        const langSuffix = lang === 'en' ? '' : lang;
        const rootOut = OPT_OUT
            ? path.resolve(OPT_OUT, langSuffix)
            : path.resolve(__dirname, '../../../../docs', langSuffix);
        if (OPT_CLEAN && !OPT_DRY_RUN && fs.existsSync(rootOut))
            fs.rmSync(rootOut, { recursive: true, force: true });
        const existingFiles = new Set(scanMdFiles(rootOut));
        const generatedFiles = new Set();
        for (const slug of slugs) {
            if (OPT_CATEGORY && !slug.startsWith(OPT_CATEGORY))
                continue;
            const pageObj = repo.getPage(slug);
            if (!pageObj) {
                result.errors.push(`No content for: ${slug}`);
                continue;
            }
            const page = pageObj.data;
            const folderPath = slugMap.get(slug);
            if (!folderPath) {
                result.errors.push(`No nav mapping for: ${slug}`);
                continue;
            }
            const outDir = path.join(rootOut, folderPath);
            const fileName = `${page.order.toString().padStart(2, '0')}-${slug.split('/').pop()}.md`;
            const outPath = path.join(outDir, fileName);
            generatedFiles.add(outPath);
            // Stale check
            if (page.lastUpdated) {
                const days = Math.floor((Date.now() - new Date(page.lastUpdated).getTime()) / 86400000);
                if (days > 30)
                    result.stalePages.push({ slug, lastUpdated: page.lastUpdated, daysSince: days });
            }
            // Broken links
            for (const rel of (page.relatedSlugs || [])) {
                if (!slugs.includes(rel))
                    result.brokenLinks.push({ page: slug, missingSlug: rel });
            }
            const health = OPT_NO_HEALTH ? { score: 0, grade: '—', emoji: '⚪', suggestions: [] } : scoreHealth(page, t);
            result.healthScores.push({ slug, ...health });
            // Build markdown
            let md = `---\ntitle: "${t(page.titleKey)}"\ndescription: "${page.descriptionKey ? t(page.descriptionKey) : ''}"\ncategory: "${page.category}"\norder: ${page.order}\nlast_updated: "${page.lastUpdated || new Date().toISOString().split('T')[0]}"\nlang: "${lang}"\nslug: "${slug}"\nhealth_score: ${health.score}\nhealth_grade: "${health.grade}"\n---\n\n`;
            md += `# ${t(page.titleKey)}\n\n`;
            const descText = page.descriptionKey ? t(page.descriptionKey) : '';
            if (descText && !descText.startsWith('['))
                md += `${descText}\n\n`;
            for (const section of page.sections) {
                if (section.type === 'flowchart')
                    result.stats.totalFlowcharts++;
                if (section.type === 'api-table')
                    result.stats.totalApiTables++;
                if (section.type === 'code' || section.type === 'tabs')
                    result.stats.totalCodeBlocks++;
                md += renderSection(section, t);
            }
            if (page.relatedSlugs && page.relatedSlugs.length > 0) {
                md += `---\n\n## See Also\n\n`;
                for (const rel of page.relatedSlugs) {
                    const rp = repo.getPage(rel);
                    md += `- [${rp ? t(rp.data.titleKey) : rel}](../../${slugMap.get(rel) || rel})\n`;
                }
                md += '\n';
            }
            const words = countWords(md);
            result.stats.totalWords += words;
            if (OPT_DRY_RUN) {
                result.created.push({ path: outPath, words, sections: page.sections.length, health: health.score });
                if (OPT_VERBOSE && !OPT_JSON)
                    console.log(`  DRY-RUN  ${outPath}`);
            }
            else {
                const status = writeIfChanged(outPath, md, OPT_FORCE);
                const entry = { path: outPath, words, sections: page.sections.length, health: health.score };
                if (status === 'created')
                    result.created.push(entry);
                else if (status === 'changed')
                    result.changed.push(entry);
                else
                    result.unchanged.push(outPath);
                if (OPT_VERBOSE && !OPT_JSON)
                    console.log(`  ${status.toUpperCase().padEnd(9)} ${outPath}`);
            }
        }
        // Orphans
        for (const f of existingFiles) {
            if (!generatedFiles.has(f))
                result.orphaned.push(f);
        }
        // READMEs
        if (!OPT_NO_README && !OPT_DRY_RUN) {
            writeIfChanged(path.join(rootOut, 'README.md'), generateRootReadme(t), true);
            for (const cat of navigationData) {
                const isComm = cat.id.startsWith('commercial-');
                const prefix = isComm ? 'commercial-docs' : 'technical-docs';
                const catId = cat.id.replace(/^commercial-/, '');
                const catDir = path.join(rootOut, `${prefix}/${cat.order.toString().padStart(2, '0')}-${catId}`);
                writeIfChanged(path.join(catDir, 'README.md'), generateCategoryReadme(cat, t, allPages), true);
            }
        }
    }
    // Coverage
    for (const cat of navigationData) {
        function check(items) {
            for (const item of items) {
                if (item.children) {
                    check(item.children);
                    continue;
                }
                if (item.slug)
                    result.coverage.push({ navItem: item.slug, hasContent: !!repo.getPage(item.slug) });
            }
        }
        check(cat.items);
    }
    result.stats.totalPages = result.created.length + result.changed.length + result.unchanged.length;
    result.stats.avgHealthScore = result.healthScores.length > 0
        ? Math.round(result.healthScores.reduce((s, h) => s + h.score, 0) / result.healthScores.length) : 0;
    result.stats.avgReadingTimeMin = result.stats.totalPages > 0
        ? Math.round(result.stats.totalWords / 200 / result.stats.totalPages * 10) / 10 : 0;
    result.stats.duration_ms = Date.now() - startTime;
    if (OPT_JSON) {
        console.log(JSON.stringify(result, null, 2));
    }
    else if (!OPT_QUIET) {
        const avg = result.stats.avgHealthScore;
        const hEmoji = avg >= 80 ? '🟢' : avg >= 60 ? '🟡' : avg >= 40 ? '🟠' : '🔴';
        console.log(`\n  ✅ Created:   ${result.created.length}`);
        console.log(`  🔵 Changed:   ${result.changed.length}`);
        console.log(`  ⚪ Unchanged: ${result.unchanged.length}`);
        if (result.orphaned.length)
            console.log(`  🟠 Orphaned:  ${result.orphaned.length}`);
        if (result.stalePages.length)
            console.log(`  ⏰ Stale:     ${result.stalePages.length}`);
        if (result.brokenLinks.length)
            console.log(`  🔗 Broken:    ${result.brokenLinks.length}`);
        console.log(`  📊 Health:    ${avg} ${hEmoji}`);
        console.log(`  ⏱  Duration: ${result.stats.duration_ms}ms\n`);
        result.errors.forEach(e => console.error(`  ❌ ${e}`));
        result.warnings.forEach(w => console.warn(`  ⚠  ${w}`));
        console.log(`✨ Done!\n`);
    }
    process.exit(result.errors.length > 0 ? 1 : 0);
}
main().catch(err => { console.error(err); process.exit(1); });
//# sourceMappingURL=docs-sync.js.map