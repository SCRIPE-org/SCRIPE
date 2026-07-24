/**
 * scripe validate-locales Deep locale health checker + auto-fixer
 *
 * Replaces the old flat regex-based parity checker with a fully accurate deep audit.
 *
 * NEW capabilities:
 * Full dot-path key extraction (admin.role.assigned, not just "role" or "assigned")
 * Usage audit finds t() keys used in code that don't exist in ANY locale
 * Cross-module reference tracking (informational)
 * Dead key detection (defined in locale, never used)
 * Core locale (en.ts ar.ts) validation
 * --fix actually writes missing keys to AR files
 * --deep enables full usage/definition cross-reference
 * --report outputs machine-readable JSON
 */

import chalk from "chalk";
import { loadConfig } from "../config/scripe-config.js";
import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";
import * as print from "../utils/printer.js";
import {
  discoverModuleLocales, extractDeepKeys, buildGlobalKeyMap, auditModule, validateDocsLocales,
  type LocaleModuleRecord, type ModuleAuditResult,
} from "../utils/locale-deep-validator.js";
import { traverseObject } from "../utils/locale-validator-helpers.js";
import { renderResults, applyFixes, renderWhatWouldFix, buildReport } from "./validate-locales-helpers.js";

/**
 * Collect the keys declared by the core locale packs.
 *
 * A pack file declares BOTH languages side by side (`export const en = {…}` followed by
 * `export const ar = {…}`), which is why `extractDeepKeys` cannot be reused as-is: it slices from
 * the first `= {` and would silently return only the English half of every pack, reporting every
 * Arabic key as missing.
 *
 * @param packsDir Absolute path to `core/locales/packs`.
 * @returns The dot-path keys each language declares across all packs.
 */
function collectPackKeys(packsDir: string): { en: Set<string>; ar: Set<string> } {
  const en = new Set<string>();
  const ar = new Set<string>();
  if (!existsSync(packsDir)) return { en, ar };

  for (const entry of readdirSync(packsDir)) {
    // `index.ts` only re-exports and merges; the declarations live in the individual packs.
    if (!entry.endsWith(".ts") || entry === "index.ts") continue;

    let content: string;
    try {
      content = readFileSync(join(packsDir, entry), "utf-8");
    } catch {
      continue;
    }

    for (const [lang, out] of [["en", en], ["ar", ar]] as const) {
      const marker = `export const ${lang} = {`;
      const idx = content.indexOf(marker);
      if (idx === -1) continue;
      traverseObject(content.slice(idx + marker.length - 1), "", out);
    }
  }

  return { en, ar };
}

// ── Command Entry Point ──

export async function validateLocalesCommand(opts?: {
  docs?: boolean;
  module?: string;
  fix?: boolean;
  deep?: boolean;
  unused?: boolean;
  missing?: boolean;
  report?: boolean;
  dryRun?: boolean;
}): Promise<void> {
  const config = loadConfig();
  const start = Date.now();

  print.header("Locale Deep Audit", "");

  const modulesDir = join(config.paths.frontend.root, "src", "modules");
  const coreLocalesDir = join(config.paths.frontend.root, "src", "core", "locales");
  const coreEnPath = join(coreLocalesDir, "en.ts");
  const coreArPath = join(coreLocalesDir, "ar.ts");
  const coreUiDir = join(config.paths.frontend.root, "src", "core");

  // ── 1. Discover all module locales ──
  const moduleRecords = discoverModuleLocales(modulesDir, opts?.module);

  if (moduleRecords.length === 0 && opts?.module) {
    print.error(`No locales found for module filter: "${opts.module}"`);
    process.exit(1);
  }

  // ── 2. Build core locale record ──
  // Core copy no longer lives in one literal object. `core/locales/{en,ar}.ts` now export a
  // deep-merge of a shared block with the locale packs in `core/locales/packs/`, so that
  // several surfaces can own their own copy file instead of serialising on one 3,000-line
  // object. Key extraction is static — it reads the source rather than evaluating it — so a
  // pack's keys are invisible unless we read the pack files too, and every one of them would
  // be reported as an undefined key while working perfectly at runtime. Read them.
  const corePackKeys = collectPackKeys(join(coreLocalesDir, "packs"));

  const coreRecord: LocaleModuleRecord = {
    name: "core",
    enPath: existsSync(coreEnPath) ? coreEnPath : null,
    arPath: existsSync(coreArPath) ? coreArPath : null,
    enKeys: new Set([...extractDeepKeys(coreEnPath), ...corePackKeys.en]),
    arKeys: new Set([...extractDeepKeys(coreArPath), ...corePackKeys.ar]),
    srcDirs: [coreUiDir],
  };

  // ── 3. Build global key map (all modules + core) ──
  const globalKeyMap = buildGlobalKeyMap(
    moduleRecords,
    coreRecord.enPath,
    coreRecord.arPath
  );

  console.log(
    chalk.dim(
      `  Discovered ${moduleRecords.length} module locale pairs ` +
        `| ${globalKeyMap.size} total keys in global registry`
    )
  );
  console.log();

  // ── 4. Run parity audit on all modules ──
  const results: ModuleAuditResult[] = [];

  // Core parity (always run unless filtering a specific module)
  if (!opts?.module) {
    results.push(auditModule(coreRecord, globalKeyMap, []));
  }

  // Module parity
  for (const mod of moduleRecords) {
    results.push(auditModule(mod, globalKeyMap, []));
  }

  // ── 5. Docs locales (optional) ──
  if (opts?.docs) {
    const docsLocalesDir = join(modulesDir, "docs", "src", "locales");
    if (existsSync(docsLocalesDir)) {
      const docsDiffs = validateDocsLocales(docsLocalesDir);
      for (const diff of docsDiffs) {
        results.push({
          name: diff.module,
          missingInAr: diff.missingKeys,
          extraInAr: [],
          usage: { undefinedKeys: [], crossModuleRefs: [], deadKeys: [] },
        });
      }
    }
  }

  // ── 6. Render output ──
  const showDeep = opts?.deep || opts?.missing || opts?.unused;
  const hasProblem = renderResults(results, { showDeep, showUnused: opts?.unused });

  // ── 7. JSON report ──
  if (opts?.report) {
    const report = buildReport(results);
    console.log("\n" + JSON.stringify(report, null, 2));
    return;
  }

  // ── 8. Dry-run banner ──
  if (opts?.dryRun) {
    print.dryRunBanner();
    renderWhatWouldFix(results, moduleRecords, coreRecord);
    return;
  }

  // ── 9. Fix mode ──
  if (opts?.fix) {
    applyFixes(results, moduleRecords, coreRecord);
  }

  // ── 10. Final verdict ──
  if (!hasProblem) {
 print.done("All locale files are healthy", Date.now() - start);
  } else {
    if (!opts?.fix) {
      console.log(chalk.dim("\n  Run with --fix to auto-add missing AR keys"));
      console.log(chalk.dim("  Run with --deep to see usage/definition cross-reference"));
    }
    process.exit(1);
  }
}
