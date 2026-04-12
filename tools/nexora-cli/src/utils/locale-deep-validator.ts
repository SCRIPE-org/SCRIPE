/**
 * locale-deep-validator.ts
 * ────────────────────────
 * Deep locale audit engine for NEXORA.
 *
 * Solves 3 fundamental problems the old validator couldn't handle:
 *
 * 1. STRUCTURAL KEY EXTRACTION — Parses TS object literals recursively to
 *    build full dot-paths (e.g., "admin.role.assigned"), not just leaf names.
 *
 * 2. USAGE-VS-DEFINITION AUDIT — Scans all source .ts/.tsx files for t("key")
 *    calls and cross-references them against every locale definition.
 *
 * 3. CROSS-MODULE AWARENESS — Understands that the i18n registry merges all
 *    modules + core into a single flat namespace, so cross-module key usage
 *    is valid but worth flagging as an informational note.
 */

import { readFileSync, readdirSync, existsSync, type Dirent } from "fs";
import { join, relative } from "path";

// ── Public Types ─────────────────────────────────────────────────────────────

export interface LocaleModuleRecord {
  /** Display name, e.g. "identity/admin" */
  name: string;
  enPath: string | null;
  arPath: string | null;
  /** Full dot-path keys extracted from EN file */
  enKeys: Set<string>;
  /** Full dot-path keys extracted from AR file */
  arKeys: Set<string>;
  /** Source directories (.ts/.tsx) belonging to this module */
  srcDirs: string[];
}

export interface UsageAuditResult {
  /** Key used in code that exists nowhere: not in this module, not in core or any other module */
  undefinedKeys: { key: string; file: string; line: number }[];
  /** Key used in this module's code but defined in a different module or core (cross-ref) */
  crossModuleRefs: { key: string; file: string; definedIn: string }[];
  /** Key defined in EN locale but never referenced in any source file */
  deadKeys: string[];
}

export interface ModuleAuditResult {
  name: string;
  /** EN keys missing from AR (dot-path accurate) */
  missingInAr: string[];
  /** AR keys not present in EN — probably orphaned */
  extraInAr: string[];
  usage: UsageAuditResult;
}

export interface GlobalAuditResult {
  modules: ModuleAuditResult[];
  coreAudit: ModuleAuditResult | null;
  /** All keys across all modules (for resolving cross-module refs) */
  globalKeyMap: Map<string, string>; // key → module name
}

// ── Key Extraction ────────────────────────────────────────────────────────────

/**
 * Parses a TypeScript locale file (exports `export const en = { ... }` or
 * `export const ar = { ... }`) and returns the full set of dot-path keys.
 *
 * Strategy: recursive descent over the object literal text, tracking brace
 * depth and accumulating the current key path prefix.
 *
 * Handles:
 * - Nested objects: `{ admin: { role: { assigned: "..." } } }` → "admin.role.assigned"
 * - Quoted keys: `{ "message-templates": "..." }` → "message-templates"
 * - Unquoted keys: `{ username: "..." }` → "username"
 * - Mixed nesting depth
 *
 * Does NOT try to handle: computed keys, spread operators, template literals
 * as keys (not used in this codebase's locale files).
 */
export function extractDeepKeys(filePath: string): Set<string> {
  const keys = new Set<string>();
  if (!existsSync(filePath)) return keys;

  try {
    const content = readFileSync(filePath, "utf-8");
    // Find the exported object body — look for `export const en = {` or `export const ar = {`
    const startIdx = content.indexOf("= {");
    if (startIdx === -1) return keys;

    const objectBody = content.slice(startIdx + 2); // Start at `{`
    traverseObject(objectBody, "", keys);
  } catch {
    /* skip unreadable */
  }

  return keys;
}

/**
 * Recursively traverse an object literal string, building dot-path keys.
 *
 * @param text   — remaining string starting at `{`
 * @param prefix — accumulated dot-path prefix (e.g., "admin.role")
 * @param out    — output set for collecting leaf keys
 * @returns      — number of characters consumed
 */
function traverseObject(text: string, prefix: string, out: Set<string>): number {
  let i = 0;

  // Skip opening brace
  if (text[i] === "{") i++;

  while (i < text.length) {
    // Skip whitespace and commas
    while (i < text.length && /[\s,]/.test(text[i])) i++;

    if (i >= text.length) break;

    // End of this object
    if (text[i] === "}") {
      i++;
      break;
    }

    // Skip single-line comments `// ...`
    if (text[i] === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      continue;
    }

    // Skip multi-line comments `/* ... */`
    if (text[i] === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end === -1 ? text.length : end + 2;
      continue;
    }

    // Extract key name
    let key = "";

    if (text[i] === '"' || text[i] === "'") {
      // Quoted key
      const quote = text[i];
      i++;
      const keyStart = i;
      while (i < text.length && text[i] !== quote) {
        if (text[i] === "\\") i++; // skip escaped char
        i++;
      }
      key = text.slice(keyStart, i);
      i++; // closing quote
    } else if (/[a-zA-Z_$]/.test(text[i])) {
      // Unquoted key
      const keyStart = i;
      while (i < text.length && /[a-zA-Z0-9_$]/.test(text[i])) i++;
      key = text.slice(keyStart, i);
    } else {
      // Unknown token — skip character and continue
      i++;
      continue;
    }

    if (!key) continue;

    // Skip whitespace after key
    while (i < text.length && /\s/.test(text[i])) i++;

    // Expect colon
    if (text[i] !== ":") continue;
    i++;

    // Skip whitespace after colon
    while (i < text.length && /\s/.test(text[i])) i++;

    const fullPath = prefix ? `${prefix}.${key}` : key;

    if (text[i] === "{") {
      // Nested object — recurse
      const consumed = traverseObject(text.slice(i), fullPath, out);
      i += consumed;
    } else {
      // Leaf value — record this key
      out.add(fullPath);

      // Skip to end of value (handle strings, numbers, booleans, arrays)
      if (text[i] === '"' || text[i] === "'") {
        // String value
        const quote = text[i];
        i++;
        while (i < text.length && text[i] !== quote) {
          if (text[i] === "\\") i++;
          i++;
        }
        if (i < text.length) i++; // closing quote
      } else if (text[i] === "`") {
        // Template literal
        i++;
        while (i < text.length && text[i] !== "`") {
          if (text[i] === "\\") i++;
          i++;
        }
        if (i < text.length) i++;
      } else if (text[i] === "[") {
        // Array — skip until matching ]
        let depth = 1;
        i++;
        while (i < text.length && depth > 0) {
          if (text[i] === "[") depth++;
          else if (text[i] === "]") depth--;
          i++;
        }
      } else {
        // Number, boolean, identifier — skip to comma, newline, or }
        while (i < text.length && ![",", "\n", "}"].includes(text[i])) i++;
      }
    }
  }

  return i;
}

// ── t() Usage Scanner ─────────────────────────────────────────────────────────

/**
 * Scans a directory tree for all `.ts` and `.tsx` files & extracts every
 * `t("key")` or `t('key')` call, returning their keys with location info.
 *
 * Also captures patterns like:
 *   - t("key", { params })
 *   - t(`template-key`)           (template literals with no interpolation)
 *   - Language()(key) — not captured, not a t() call
 */
export function scanUsedKeys(
  dirs: string[]
): Map<string, { file: string; line: number }[]> {
  const usageMap = new Map<string, { file: string; line: number }[]>();

  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    walkForUsage(dir, usageMap, dir);
  }

  return usageMap;
}

function walkForUsage(
  dir: string,
  out: Map<string, { file: string; line: number }[]>,
  rootDir: string
): void {
  let entries: Dirent<string>[];
  try {
    entries = readdirSync(dir, { withFileTypes: true, encoding: "utf-8" });
  } catch {
    return;
  }

  for (const entry of entries) {
    const fullPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      // Skip non-code directories
      if (
        entry.name === "node_modules" ||
        entry.name === ".next" ||
        entry.name === "dist" ||
        entry.name === ".git" ||
        entry.name === "locales"
      )
        continue;
      walkForUsage(fullPath, out, rootDir);
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      extractUsageFromFile(fullPath, relative(rootDir, fullPath), out);
    }
  }
}

function extractUsageFromFile(
  filePath: string,
  relativePath: string,
  out: Map<string, { file: string; line: number }[]>
): void {
  let content: string;
  try {
    content = readFileSync(filePath, "utf-8");
  } catch {
    return;
  }

  const lines = content.split("\n");

  // Pattern: t("key") or t('key') or t(`key`) — key must be a static string
  // We intentionally skip t(variable) and t(`template ${expression}`) since
  // those can't be statically analyzed.
  const tCallPattern = /\bt\(\s*(?:"([^"\\]+)"|'([^'\\]+)'|`([^`$\\]+)`)/g;

  let match: RegExpExecArray | null;
  while ((match = tCallPattern.exec(content)) !== null) {
    const key = match[1] ?? match[2] ?? match[3];
    if (!key) continue;

    // Calculate line number
    const charPos = match.index;
    let lineNum = 1;
    for (let i = 0; i < charPos && i < content.length; i++) {
      if (content[i] === "\n") lineNum++;
    }

    if (!out.has(key)) out.set(key, []);
    out.get(key)!.push({ file: relativePath, line: lineNum });
  }
}

// ── Module Locale Discovery ───────────────────────────────────────────────────

/**
 * Walk the modules directory and discover all locale file pairs.
 * Handles both flat modules and nested submodules.
 */
export function discoverModuleLocales(
  modulesDir: string,
  filterModule?: string
): LocaleModuleRecord[] {
  const results: LocaleModuleRecord[] = [];
  if (!existsSync(modulesDir)) return results;

  const walk = (dir: string, namePrefix: string) => {
    let entries: Dirent<string>[];
    try {
      entries = readdirSync(dir, { withFileTypes: true, encoding: "utf-8" });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const modPath = join(dir, entry.name);
      const modName = namePrefix ? `${namePrefix}/${entry.name}` : entry.name;

      if (filterModule && !modName.toLowerCase().includes(filterModule.toLowerCase())) {
        // Still recurse in case it's a parent category (e.g., "identity")
        walk(modPath, modName);
        continue;
      }

      // Look for locale files in `locales/` or `src/locales/`
      for (const locDir of [join(modPath, "locales"), join(modPath, "src", "locales")]) {
        if (!existsSync(locDir)) continue;

        let files: string[];
        try {
          files = readdirSync(locDir).filter((f) => f.endsWith(".ts") && !f.endsWith("index.ts"));
        } catch {
          continue;
        }

        const enFile = files.find((f) => f.endsWith(".en.ts"));
        const arFile = files.find((f) => f.endsWith(".ar.ts"));

        if (!enFile && !arFile) continue;

        const enPath = enFile ? join(locDir, enFile) : null;
        const arPath = arFile ? join(locDir, arFile) : null;

        // Determine source directories for this module
        const srcDirs: string[] = [];
        const srcDir = join(modPath, "src");
        if (existsSync(srcDir)) srcDirs.push(srcDir);
        // Also include the module root for any top-level .ts files
        srcDirs.push(modPath);

        results.push({
          name: modName,
          enPath,
          arPath,
          enKeys: enPath ? extractDeepKeys(enPath) : new Set(),
          arKeys: arPath ? extractDeepKeys(arPath) : new Set(),
          srcDirs,
        });
      }

      // Recurse into submodules
      walk(modPath, modName);
    }
  };

  walk(modulesDir, "");
  return results;
}

// ── Full Module Audit ─────────────────────────────────────────────────────────

/**
 * Audit a single module's locale parity + usage vs definition.
 *
 * @param mod         — the module locale record
 * @param globalKeyMap  — flat map of all defined keys → module name (for resolving cross-refs)
 * @param allSourceDirs — additional dirs to include in usage scan (e.g., core/ui for core audit)
 */
export function auditModule(
  mod: LocaleModuleRecord,
  globalKeyMap: Map<string, string>,
  allSourceDirs: string[] = []
): ModuleAuditResult {
  // ── Parity Check ──────────────────────────────────────────────────────────
  const missingInAr = [...mod.enKeys].filter((k) => !mod.arKeys.has(k));
  const extraInAr = [...mod.arKeys].filter((k) => !mod.enKeys.has(k));

  // ── Usage Scan ────────────────────────────────────────────────────────────
  const dirsToScan = [...mod.srcDirs, ...allSourceDirs];
  const usageMap = scanUsedKeys(dirsToScan);

  const undefinedKeys: { key: string; file: string; line: number }[] = [];
  const crossModuleRefs: { key: string; file: string; definedIn: string }[] = [];
  const usedKeysSet = new Set<string>();

  for (const [key, locations] of usageMap) {
    usedKeysSet.add(key);

    if (mod.enKeys.has(key) || mod.arKeys.has(key)) {
      // Defined in this module — fine
      continue;
    }

    const definedIn = globalKeyMap.get(key);

    if (definedIn) {
      // Defined in another module or core — cross-module reference
      for (const loc of locations) {
        crossModuleRefs.push({ key, file: loc.file, definedIn });
      }
    } else {
      // Not defined anywhere — truly missing
      for (const loc of locations) {
        undefinedKeys.push({ key, file: loc.file, line: loc.line });
      }
    }
  }

  // Dead keys: defined in EN but never referenced in any source file
  const deadKeys = [...mod.enKeys].filter(
    (k) => !usedKeysSet.has(k) && !isLikelySharedKey(k)
  );

  return {
    name: mod.name,
    missingInAr,
    extraInAr,
    usage: { undefinedKeys, crossModuleRefs, deadKeys },
  };
}

/**
 * Heuristic: some keys are used in shared components or consumed indirectly.
 * Skip flagging as "dead" if the top-level namespace looks like it belongs
 * to a shared/core concern (like `common`, `errors`, `table`, etc.).
 * This prevents false positives for core locale keys.
 */
function isLikelySharedKey(dotPath: string): boolean {
  const sharedRoots = new Set([
    "common", "errors", "table", "toast", "nav", "auth",
    "charts", "components", "layout", "months", "daysShort",
    "notifications", "pagination", "export", "imageUpload",
    "videoUpload", "role", "app", "color", "theme", "language",
    "cardStyle", "logoType", "fontSize", "radius", "currency",
    "sso", "notAuthorized", "imageUploader",
  ]);
  const root = dotPath.split(".")[0];
  return sharedRoots.has(root);
}

// ── Global Audit ──────────────────────────────────────────────────────────────

/**
 * Build a global key → module map from all discovered locale records.
 * This enables cross-module reference resolution.
 */
export function buildGlobalKeyMap(
  modules: LocaleModuleRecord[],
  coreEnPath: string | null,
  coreArPath: string | null
): Map<string, string> {
  const globalMap = new Map<string, string>();

  // Register core keys first
  if (coreEnPath) {
    for (const key of extractDeepKeys(coreEnPath)) {
      globalMap.set(key, "core");
    }
  }
  if (coreArPath) {
    for (const key of extractDeepKeys(coreArPath)) {
      if (!globalMap.has(key)) globalMap.set(key, "core");
    }
  }

  // Register module keys
  for (const mod of modules) {
    for (const key of mod.enKeys) {
      if (!globalMap.has(key)) globalMap.set(key, mod.name);
    }
    for (const key of mod.arKeys) {
      if (!globalMap.has(key)) globalMap.set(key, mod.name);
    }
  }

  return globalMap;
}

// ── Docs Locale Validation ────────────────────────────────────────────────────

export interface DocsLocaleDiff {
  module: string;
  lang: string;
  missingKeys: string[];
}

/**
 * Validate docs module locale files (7-language support).
 * These use a different naming convention: {section}.{lang}.ts
 */
export function validateDocsLocales(localesDir: string): DocsLocaleDiff[] {
  const diffs: DocsLocaleDiff[] = [];
  const langs = ["ar", "fr", "ru", "zh", "es", "de"];

  for (const subdir of ["pages", "comm-pages"]) {
    const pagesDir = join(localesDir, subdir);
    if (!existsSync(pagesDir)) continue;

    let files: string[];
    try {
      files = readdirSync(pagesDir).filter((f) => f.endsWith(".en.ts"));
    } catch {
      continue;
    }

    for (const enFile of files) {
      const section = enFile.replace(".en.ts", "");
      const enKeys = extractDeepKeys(join(pagesDir, enFile));

      for (const lang of langs) {
        const langFile = `${section}.${lang}.ts`;
        const langPath = join(pagesDir, langFile);

        if (!existsSync(langPath)) {
          diffs.push({
            module: `docs/${subdir}/${section}`,
            lang,
            missingKeys: [...enKeys],
          });
        } else {
          const langKeys = extractDeepKeys(langPath);
          const missing = [...enKeys].filter((k) => !langKeys.has(k));
          const extra = [...langKeys].filter((k) => !enKeys.has(k));
          if (missing.length > 0 || extra.length > 0) {
            diffs.push({
              module: `docs/${subdir}/${section}`,
              lang,
              missingKeys: missing,
            });
          }
        }
      }
    }
  }

  return diffs;
}
