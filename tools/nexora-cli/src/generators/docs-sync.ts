import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { fileURLToPath } from 'url';

// ESM __dirname polyfill (tsx also provides this natively)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
import type {
  DocSection, HeadingSection, ParagraphSection, CodeSection,
  TabsSection, FlowchartSection, ApiTableSection, InfoSection,
  StepGuideSection, TableSection, ListSection, ImageSection,
  ComparisonSection, FeatureGridSection, FlowNode, FlowConnection,
} from '../../../../NEXORA-Frontend/src/modules/docs/src/domain/entities/DocSection';
import type { DocPageData } from '../../../../NEXORA-Frontend/src/modules/docs/src/domain/entities/DocPage';
import type { DocNavItem, DocCategoryData } from '../../../../NEXORA-Frontend/src/modules/docs/src/domain/entities/DocCategory';

// ── Parse CLI args ──
const args = process.argv.slice(2);
const hasFlag = (f: string) => args.includes(f);
const getArg = (f: string): string | undefined => {
  const i = args.indexOf(f);
  return i !== -1 && args[i + 1] ? args[i + 1] : undefined;
};

const OPT_CLEAN     = hasFlag('--clean');
const OPT_DRY_RUN   = hasFlag('--dry-run');
const OPT_JSON      = hasFlag('--json');
const OPT_NO_README = hasFlag('--no-readme');
const OPT_FORCE     = hasFlag('--force');
const OPT_VERBOSE   = hasFlag('--verbose');
const OPT_QUIET     = hasFlag('--quiet');
const OPT_NO_HEALTH = hasFlag('--no-health');
const OPT_CATEGORY  = getArg('--category');
const OPT_SCOPE     = getArg('--scope') || 'both';  // tech|comm|both
const OPT_LANG      = getArg('--lang') || 'en';
const OPT_OUT       = getArg('--out');

// ── Language map ──
const LOCALE_MAP: Record<string, Record<string, any>> = {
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
function makeTranslator(locale: Record<string, any>) {
  return function t(key: string | undefined): string {
    if (!key) return '';
    const parts = key.split('.');
    let cur: any = locale;
    for (const p of parts) {
      if (cur && typeof cur === 'object') cur = cur[p];
      else return `[${key}]`;
    }
    return typeof cur === 'string' ? cur : `[${key}]`;
  };
}

// ── MD5 hash for change detection ──
function md5(content: string): string {
  return crypto.createHash('md5').update(content).digest('hex');
}

// ── Build slug → folder mapping from navigationData ──
function buildSlugMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const cat of navigationData) {
    const isComm = cat.id.startsWith('commercial-');
    const prefix = isComm ? 'commercial-docs' : 'technical-docs';
    const orderStr = cat.order.toString().padStart(2, '0');
    const catId = cat.id.replace(/^commercial-/, '');
    const catFolder = `${orderStr}-${catId}`;
    const basePath = `${prefix}/${catFolder}`;

    function walkItems(items: DocNavItem[], folder: string) {
      for (const item of items) {
        if (item.children && item.children.length > 0) {
          const subName = item.id.replace(/^(comm-mod-|mod-)/, '');
          const subFolder = `${folder}/${subName}`;
          walkItems(item.children, subFolder);
        } else if (item.slug) {
          map.set(item.slug, folder);
        }
      }
    }
    walkItems(cat.items, basePath);
  }
  return map;
}

// ── Smart key resolver ──
// Detects whether a string is a locale key (dot.notation.path) or a raw value.
// Locale keys look like: "module.section.field" — 2+ dot-separated segments, no spaces.
// Raw values: code, URLs, plain text with spaces.
function isLocaleKey(s: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z][a-zA-Z0-9]*){2,}$/.test(s);
}

// ── Mermaid node shape by type ──
function mermaidShape(label: string, nodeType?: string): string {
  switch (nodeType) {
    case 'primary': return `(["${label}"])`;
    case 'success': return `(["${label}"])`;
    case 'warning': return `{{"${label}"}}`;
    case 'danger':  return `["${label}"]`;
    case 'info':    return `(["${label}"])`;
    default:        return `["${label}"]`;
  }
}

// ── Exhaustive section renderer ──
// NOTE: Uses real DocSection types — TypeScript will error if new type not handled
function renderSection(section: DocSection, t: (k: string | undefined) => string): string {
  switch (section.type) {
    case 'heading': {
      const s = section as HeadingSection;
      const hashes = '#'.repeat(s.level);
      return `${hashes} ${t(s.titleKey)}\n\n`;
    }
    case 'paragraph': {
      const s = section as ParagraphSection;
      return `${t(s.contentKey)}\n\n`;
    }
    case 'code': {
      const s = section as CodeSection;
      let md = '';
      if (s.filename) md += `<!-- ${s.filename} -->\n`;
      if (s.highlightLines && s.highlightLines.length > 0) {
        md += `<!-- highlight lines: ${s.highlightLines.join(', ')} -->\n`;
      }
      md += `\`\`\`${s.language || 'text'}\n${s.code}\n\`\`\`\n\n`;
      return md;
    }
    case 'tabs': {
      const s = section as TabsSection;
      let md = '';
      for (const tab of s.tabs) {
        md += `#### ${tab.label}\n\n`;
        if (tab.filename) md += `<!-- ${tab.filename} -->\n`;
        md += `\`\`\`${tab.language || 'text'}\n${tab.code}\n\`\`\`\n\n`;
      }
      return md;
    }
    case 'flowchart': {
      const s = section as FlowchartSection;
      let md = '';
      const resolvedTitle = s.title ? (isLocaleKey(s.title) ? t(s.title) : s.title) : '';
      if (resolvedTitle) md += `**${resolvedTitle}**\n\n`;
      md += `\`\`\`mermaid\ngraph ${s.direction === 'horizontal' ? 'LR' : 'TD'}\n`;
      for (const node of s.nodes) {
        const nodeLabel = isLocaleKey(node.label) ? t(node.label) : node.label;
        md += `    ${node.id}${mermaidShape(nodeLabel, node.type)}\n`;
        if (node.description) {
          const desc = isLocaleKey(node.description) ? t(node.description) : node.description;
          md += `    %% ${node.id}: ${desc}\n`;
        }
      }
      for (const conn of s.connections) {
        const arrow = conn.style === 'dashed' ? '-.->' : '-->';
        const connLabel = conn.label ? (isLocaleKey(conn.label) ? t(conn.label) : conn.label) : '';
        const labelStr = connLabel ? `|"${connLabel}"|` : '';
        md += `    ${conn.from} ${arrow}${labelStr} ${conn.to}\n`;
      }
      md += '```\n\n';
      return md;
    }
    case 'api-table': {
      const s = section as ApiTableSection;
      let md = '| Method | Endpoint | Description | Auth | Permission |\n';
      md += '|--------|----------|-------------|------|------------|\n';
      for (const ep of s.endpoints) {
        const perm = ep.permission ? `\`${ep.permission}\`` : '—';
        md += `| \`${ep.method}\` | \`${ep.path}\` | ${t(ep.descriptionKey)} | ${ep.auth} | ${perm} |\n`;
      }
      return md + '\n';
    }
    case 'info': {
      const s = section as InfoSection;
      const typeMap: Record<string, string> = {
        note: 'NOTE', tip: 'TIP', warning: 'WARNING', danger: 'CAUTION',
      };
      const alertType = typeMap[s.variant] || 'NOTE';
      let md = `> [!${alertType}]\n`;
      if (s.titleKey) md += `> **${t(s.titleKey)}**\n> \n`;
      md += `> ${t(s.contentKey)}\n\n`;
      return md;
    }
    case 'step-guide': {
      const s = section as StepGuideSection;
      let md = '';
      for (let i = 0; i < s.steps.length; i++) {
        const step = s.steps[i];
        md += `### Step ${i + 1}: ${t(step.titleKey)}\n\n`;
        if (step.contentKey) md += `${t(step.contentKey)}\n\n`;
        if (step.code) {
          if (step.codeFilename) md += `<!-- ${step.codeFilename} -->\n`;
          md += `\`\`\`${step.codeLanguage || 'text'}\n${step.code}\n\`\`\`\n\n`;
        }
      }
      return md;
    }
    case 'table': {
      const s = section as TableSection;
      const resolvedHeaders = s.headers.map(h => isLocaleKey(h) ? t(h) : h);
      let md = `| ${resolvedHeaders.join(' | ')} |\n`;
      md += `| ${resolvedHeaders.map(() => '---').join(' | ')} |\n`;
      for (const row of s.rows) {
        const resolvedRow = row.map(cell => isLocaleKey(cell) ? t(cell) : cell);
        md += `| ${resolvedRow.join(' | ')} |\n`;
      }
      return md + '\n';
    }
    case 'list': {
      const s = section as ListSection;
      let md = '';
      for (let i = 0; i < s.items.length; i++) {
        const prefix = s.variant === 'ordered' ? `${i + 1}.` : '-';
        const item = isLocaleKey(s.items[i]) ? t(s.items[i]) : s.items[i];
        md += `${prefix} ${item}\n`;
      }
      return md + '\n';
    }
    case 'image': {
      const s = section as ImageSection;
      let md = `![${s.alt}](${s.src})\n`;
      if (s.caption) md += `*${s.caption}*\n`;
      return md + '\n';
    }
    case 'comparison': {
      const s = section as ComparisonSection;
      const variantIcon: Record<string, string> = {
        positive: '✅', negative: '❌', neutral: '➖',
      };
      const headers = s.columns.map((c: any) => t(c.titleKey));
      let md = `| ${headers.join(' | ')} |\n`;
      md += `| ${headers.map(() => '---').join(' | ')} |\n`;
      const maxLen = Math.max(...s.columns.map((c: any) => c.items.length));
      for (let i = 0; i < maxLen; i++) {
        const cells = s.columns.map((c: any) => {
          const icon = variantIcon[c.variant] || '';
          if (i >= c.items.length) return '';
          const val = isLocaleKey(c.items[i]) ? t(c.items[i]) : c.items[i];
          return `${icon} ${val}`;
        });
        md += `| ${cells.join(' | ')} |\n`;
      }
      return md + '\n';
    }
    case 'feature-grid': {
      const s = section as FeatureGridSection;
      let md = '';
      for (const item of s.items) {
        const icon = item.icon || '🔑';
        md += `### ${icon} ${t(item.titleKey)}\n\n${t(item.descriptionKey)}\n\n`;
      }
      return md;
    }
    default: {
      // Safety fallback for any unhandled section types
      throw new Error(`Unhandled section type: ${(section as any).type}`);
    }
  }
}

// ── Health scorer ──
function scoreHealth(page: DocPageData, t: (k: string | undefined) => string) {
  let score = 0;
  const suggestions: string[] = [];
  const isCommercial = page.category.startsWith('commercial');
  const sectionTypes = new Set(page.sections.map((s: any) => s.type));

  // Description (10 pts)
  const desc = page.descriptionKey ? t(page.descriptionKey) : '';
  if (desc && !desc.startsWith('[')) { score += 10; } else { suggestions.push('Add a page description'); }

  // Word count (15 pts)
  const words = page.sections.filter((s: any) => s.type === 'paragraph')
    .map((s: any) => t(s.contentKey)).join(' ').split(/\s+/).length;
  const minWords = isCommercial ? 80 : 150;
  if (words >= minWords) { score += 15; } else { suggestions.push(`Expand content — aim for ${minWords}+ words`); }

  // Code or rich content (15 pts — commercial auto-pass)
  if (isCommercial) {
    score += 15;
  } else if (sectionTypes.has('code') || sectionTypes.has('tabs')) {
    score += 15;
  } else {
    suggestions.push('Add code examples');
  }

  // Visual aids — diagrams, grids, comparisons, tables (10 pts)
  const visualTypes = ['flowchart', 'feature-grid', 'comparison', 'table', 'api-table', 'step-guide'];
  if (visualTypes.some(t => sectionTypes.has(t))) {
    score += 10;
  } else {
    suggestions.push('Add a visual element (table, diagram, comparison)');
  }

  // Reference data — tables or api-tables (10 pts)
  if (sectionTypes.has('table') || sectionTypes.has('api-table')) { score += 10; } else {
    if (isCommercial && (sectionTypes.has('feature-grid') || sectionTypes.has('comparison') || sectionTypes.has('list'))) {
      score += 10; // Commercial: lists/grids count as structured data
    } else {
      suggestions.push('Add a reference table');
    }
  }

  // Related links (10 pts)
  if (page.relatedSlugs && page.relatedSlugs.length > 0) { score += 10; } else { suggestions.push('Add relatedSlugs links'); }

  // Freshness (10 pts — 90 day threshold)
  if (page.lastUpdated) {
    const days = Math.floor((Date.now() - new Date(page.lastUpdated).getTime()) / 86400000);
    if (days <= 90) { score += 10; } else { suggestions.push(`Update lastUpdated (${days} days old)`); }
  } else { suggestions.push('Set lastUpdated date'); }

  // Section depth (10 pts — ≥3 sections is enough)
  if (page.sections.length >= 3) { score += 10; } else { suggestions.push('Add more sections for depth'); }

  // Heading structure (5 pts — at least 2 headings)
  const headingCount = page.sections.filter((s: any) => s.type === 'heading').length;
  if (headingCount >= 2) { score += 5; } else { suggestions.push('Add heading structure'); }

  // Callouts / info blocks (5 pts)
  if (sectionTypes.has('info')) { score += 5; } else { suggestions.push('Add callouts or tips'); }

  const grade = score >= 90 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Needs Work' : 'Poor';
  const emoji = score >= 90 ? '🟢' : score >= 70 ? '🟡' : score >= 50 ? '🟠' : '🔴';
  return { score, grade, emoji, suggestions };
}

// (md5 defined above)

// ── Write with change detection ──
function writeIfChanged(filePath: string, content: string, force: boolean): 'created'|'changed'|'unchanged' {
  const exists = fs.existsSync(filePath);
  if (exists && !force) {
    if (md5(fs.readFileSync(filePath,'utf-8')) === md5(content)) return 'unchanged';
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf-8');
  return exists ? 'changed' : 'created';
}

function countWords(md: string) {
  return md.replace(/```[\s\S]*?```/g,'').replace(/[#*>`\[\]]/g,'').trim().split(/\s+/).length;
}

function scanMdFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const r: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) r.push(...scanMdFiles(f));
    else if (e.name.endsWith('.md') && e.name !== 'README.md') r.push(f);
  }
  return r;
}

function generateCategoryReadme(cat: DocCategoryData, t: (k: string|undefined) => string, pages: DocPageData[]): string {
  const title = t(cat.titleKey) || cat.id;
  let md = `# ${title}\n\n`;
  function collectItems(items: DocNavItem[], depth: number) {
    for (const item of items) {
      const indent = '  '.repeat(depth);
      const label = t(item.titleKey) || item.id;
      if (item.children && item.children.length > 0) {
        md += `${indent}- **${label}**\n`;
        collectItems(item.children, depth + 1);
      } else if (item.slug) {
        const p = pages.find(x => x.slug === item.slug);
        const desc = p?.descriptionKey ? t(p.descriptionKey) : '';
        md += `${indent}- [${label}](./${item.order.toString().padStart(2,'0')}-${item.slug.split('/').pop()}.md)`;
        if (desc && !desc.startsWith('[')) md += ` — ${desc}`;
        md += '\n';
      }
    }
  }
  collectItems(cat.items, 0);
  md += `\n---\n*Auto-generated by \`nexora docs sync\`. Do not edit manually.*\n`;
  return md;
}

function generateRootReadme(t: (k: string|undefined) => string): string {
  const tech = navigationData.filter((c: any) => !c.id.startsWith('commercial-')).sort((a: any, b: any) => a.order - b.order);
  const comm = navigationData.filter((c: any) => c.id.startsWith('commercial-')).sort((a: any, b: any) => a.order - b.order);
  let md = `# NEXORA Documentation\n\n> Auto-generated. Run \`nexora docs sync\` to update.\n\n## Technical Documentation\n\n`;
  for (const c of tech) {
    const label = t(c.titleKey) || c.id;
    md += `- [${label}](./technical-docs/${c.order.toString().padStart(2,'0')}-${c.id}/README.md)\n`;
  }
  md += `\n## Commercial Documentation\n\n`;
  for (const c of comm) {
    const label = t(c.titleKey) || c.id;
    const id = c.id.replace(/^commercial-/,'');
    md += `- [${label}](./commercial-docs/${c.order.toString().padStart(2,'0')}-${id}/README.md)\n`;
  }
  md += `\n---\n*Generated: ${new Date().toISOString()}*\n`;
  return md;
}

// ── Main sync ──
async function main() {
  const startTime = Date.now();
  const LANGS = OPT_LANG === 'all' ? ['en','ar','fr','ru','zh','es','de'] : [OPT_LANG];

  if (!OPT_JSON && !OPT_QUIET) console.log(`\n🚀 NEXORA Docs Sync — ${LANGS.join(', ').toUpperCase()}\n`);

  const result = {
    created:[] as any[], changed:[] as any[], unchanged:[] as string[],
    orphaned:[] as string[], coverage:[] as any[], stalePages:[] as any[],
    brokenLinks:[] as any[], healthScores:[] as any[],
    warnings:[] as string[], errors:[] as string[],
    stats:{ totalPages:0, totalWords:0, totalCategories:navigationData.length,
      totalFlowcharts:0, totalApiTables:0, totalCodeBlocks:0,
      avgReadingTimeMin:0, avgHealthScore:0, languagesGenerated:LANGS,
      generatedAt: new Date().toISOString(), duration_ms:0 },
  };

  const repo = new DocsRepository();
  const slugMap = buildSlugMap();
  const slugs = repo.getAllSlugs();
  const allPages = slugs.map((s: string) => repo.getPage(s)?.data).filter(Boolean) as DocPageData[];

  for (const lang of LANGS) {
    const locale = LOCALE_MAP[lang];
    const t = makeTranslator(locale);
    const rootOut = OPT_OUT
      ? path.resolve(OPT_OUT, lang)
      : path.resolve(__dirname, '../../../../docs', lang);

    if (OPT_CLEAN && !OPT_DRY_RUN && fs.existsSync(rootOut)) fs.rmSync(rootOut, { recursive: true, force: true });
    const existingFiles = new Set(scanMdFiles(rootOut));
    const generatedFiles = new Set<string>();

    for (const slug of slugs) {
      if (OPT_CATEGORY && !slug.startsWith(OPT_CATEGORY)) continue;
      // Scope filtering: tech = non-commercial only, comm = commercial only
      if (OPT_SCOPE !== 'both') {
        const folder = slugMap.get(slug) || '';
        const isComm = folder.startsWith('commercial-docs') || slug.includes('commercial');
        if (OPT_SCOPE === 'tech' && isComm) continue;
        if (OPT_SCOPE === 'comm' && !isComm) continue;
      }
      const pageObj = repo.getPage(slug);
      if (!pageObj) { result.errors.push(`No content for: ${slug}`); continue; }
      const page = pageObj.data;
      const folderPath = slugMap.get(slug);
      if (!folderPath) { result.errors.push(`No nav mapping for: ${slug}`); continue; }

      const outDir = path.join(rootOut, folderPath);
      const fileName = `${page.order.toString().padStart(2,'0')}-${slug.split('/').pop()}.md`;
      const outPath = path.join(outDir, fileName);
      generatedFiles.add(outPath);

      // Stale check
      if (page.lastUpdated) {
        const days = Math.floor((Date.now() - new Date(page.lastUpdated).getTime()) / 86400000);
        if (days > 90) result.stalePages.push({ slug, lastUpdated: page.lastUpdated, daysSince: days });
      }
      // Broken links
      for (const rel of (page.relatedSlugs || [])) {
        if (!slugs.includes(rel)) result.brokenLinks.push({ page: slug, missingSlug: rel });
      }

      const health = OPT_NO_HEALTH ? { score:0, grade:'—', emoji:'⚪', suggestions:[] } : scoreHealth(page, t);
      result.healthScores.push({ slug, ...health });

      // Build markdown — clean content only (metadata stored in SQLite via engine)
      let md = `# ${t(page.titleKey)}\n\n`;
      const descText = page.descriptionKey ? t(page.descriptionKey) : '';
      if (descText && !descText.startsWith('[')) md += `${descText}\n\n`;

      for (const section of page.sections) {
        if (section.type === 'flowchart') result.stats.totalFlowcharts++;
        if (section.type === 'api-table') result.stats.totalApiTables++;
        if (section.type === 'code' || section.type === 'tabs') result.stats.totalCodeBlocks++;
        md += renderSection(section, t);
      }
      if (page.relatedSlugs && page.relatedSlugs.length > 0) {
        md += `---\n\n## See Also\n\n`;
        for (const rel of page.relatedSlugs) {
          const rp = repo.getPage(rel);
          md += `- [${rp ? t(rp.data.titleKey) : rel}](../../${slugMap.get(rel)||rel})\n`;
        }
        md += '\n';
      }
      const words = countWords(md);
      result.stats.totalWords += words;

      if (OPT_DRY_RUN) {
        result.created.push({ path: outPath, words, sections: page.sections.length, health: health.score });
        if (OPT_VERBOSE && !OPT_JSON) console.log(`  DRY-RUN  ${outPath}`);
      } else {
        const status = writeIfChanged(outPath, md, OPT_FORCE);
        const entry = { path: outPath, words, sections: page.sections.length, health: health.score };
        if (status === 'created') result.created.push(entry);
        else if (status === 'changed') result.changed.push(entry);
        else result.unchanged.push(outPath);
        if (OPT_VERBOSE && !OPT_JSON) console.log(`  ${status.toUpperCase().padEnd(9)} ${outPath}`);
      }
    }

    // Orphans
    for (const f of existingFiles) {
      if (!generatedFiles.has(f)) result.orphaned.push(f);
    }

    // READMEs
    if (!OPT_NO_README && !OPT_DRY_RUN) {
      writeIfChanged(path.join(rootOut, 'README.md'), generateRootReadme(t), true);
      for (const cat of navigationData) {
        const isComm = cat.id.startsWith('commercial-');
        const prefix = isComm ? 'commercial-docs' : 'technical-docs';
        const catId = cat.id.replace(/^commercial-/,'');
        const catDir = path.join(rootOut, `${prefix}/${cat.order.toString().padStart(2,'0')}-${catId}`);
        writeIfChanged(path.join(catDir, 'README.md'), generateCategoryReadme(cat, t, allPages), true);
      }
    }
  }

  // Coverage
  for (const cat of navigationData) {
    function check(items: DocNavItem[]) {
      for (const item of items) {
        if (item.children) { check(item.children); continue; }
        if (item.slug) result.coverage.push({ navItem: item.slug, hasContent: !!repo.getPage(item.slug) });
      }
    }
    check(cat.items);
  }

  result.stats.totalPages = result.created.length + result.changed.length + result.unchanged.length;
  result.stats.avgHealthScore = result.healthScores.length > 0
    ? Math.round(result.healthScores.reduce((s,h)=>s+h.score,0) / result.healthScores.length) : 0;
  result.stats.avgReadingTimeMin = result.stats.totalPages > 0
    ? Math.round(result.stats.totalWords / 200 / result.stats.totalPages * 10) / 10 : 0;
  result.stats.duration_ms = Date.now() - startTime;

  if (OPT_JSON) {
    console.log(JSON.stringify(result, null, 2));
  } else if (!OPT_QUIET) {
    const avg = result.stats.avgHealthScore;
    const hEmoji = avg>=90?'🟢':avg>=70?'🟡':avg>=50?'🟠':'🔴';
    console.log(`\n  ✅ Created:   ${result.created.length}`);
    console.log(`  🔵 Changed:   ${result.changed.length}`);
    console.log(`  ⚪ Unchanged: ${result.unchanged.length}`);
    if (result.orphaned.length) console.log(`  🟠 Orphaned:  ${result.orphaned.length}`);
    if (result.stalePages.length) console.log(`  ⏰ Stale:     ${result.stalePages.length}`);
    if (result.brokenLinks.length) console.log(`  🔗 Broken:    ${result.brokenLinks.length}`);
    console.log(`  📊 Health:    ${avg} ${hEmoji}`);
    console.log(`  ⏱  Duration: ${result.stats.duration_ms}ms\n`);
    result.errors.forEach(e => console.error(`  ❌ ${e}`));
    result.warnings.forEach(w => console.warn(`  ⚠  ${w}`));
    console.log(`✨ Done!\n`);
  }

  // ── Push metadata to Studio SQLite (if engine is running) ──
  try {
    const pages = result.healthScores.map((h: any) => {
      const pageObj = repo.getPage(h.slug);
      const page = pageObj?.data;
      const entry = [...result.created, ...result.changed].find((e: any) => e.path?.includes(h.slug.split('/').pop()));
      return {
        slug: h.slug,
        title: page ? makeTranslator(LOCALE_MAP[LANGS[0]])(page.titleKey) : h.slug,
        description: page?.descriptionKey ? makeTranslator(LOCALE_MAP[LANGS[0]])(page.descriptionKey) : null,
        category: page?.category || '',
        order: page?.order || 0,
        filePath: entry?.path || '',
        words: entry?.words || 0,
        sections: entry?.sections || 0,
        health: h.score,
        healthGrade: h.grade,
        lastUpdated: page?.lastUpdated || null,
      };
    });
    const ingestPromises = LANGS.map(lang => {
      const body = JSON.stringify({ pages, lang });
      return fetch('http://localhost:4201/api/docs/ingest', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
        signal: AbortSignal.timeout(5000), // 5s max wait
      }).then(r => {
        if (!OPT_QUIET && !OPT_JSON) console.log(`  📦 Ingested ${pages.length} pages → Studio (${lang})`);
      }).catch(() => {}); // Silent fail if Studio not running
    });
    await Promise.allSettled(ingestPromises);
  } catch { /* Studio not running — ignore */ }

  process.exit(result.errors.length > 0 ? 1 : 0);
}

main().catch(err => { console.error(err); process.exit(1); });
