/**
 * nexora validate-locales â€” Deep locale health checker + auto-fixer
 *
 * Replaces the old flat regex-based parity checker with a fully accurate deep audit.
 *
 * NEW capabilities:
 *  âœ… Full dot-path key extraction (admin.role.assigned, not just "role" or "assigned")
 *  âœ… Usage audit â€” finds t() keys used in code that don't exist in ANY locale
 *  âœ… Cross-module reference tracking (informational)
 *  âœ… Dead key detection (defined in locale, never used)
 *  âœ… Core locale (en.ts â†” ar.ts) validation
 *  âœ… --fix actually writes missing keys to AR files
 *  âœ… --deep enables full usage/definition cross-reference
 *  âœ… --report outputs machine-readable JSON
 */

import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { existsSync } from "fs";
import { join } from "path";
import * as print from "../utils/printer.js";
import {
  discoverModuleLocales, extractDeepKeys, buildGlobalKeyMap, auditModule, validateDocsLocales,
  type LocaleModuleRecord, type ModuleAuditResult,
} from "../utils/locale-deep-validator.js";
import { renderResults, applyFixes, renderWhatWouldFix, buildReport } from "./validate-locales-helpers.js";

// â”€â”€ Command Entry Point â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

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

  print.header("Locale Deep Audit", "ðŸŒ");

  const modulesDir = join(config.paths.frontend.root, "src", "modules");
  const coreLocalesDir = join(config.paths.frontend.root, "src", "core", "locales");
  const coreEnPath = join(coreLocalesDir, "en.ts");
  const coreArPath = join(coreLocalesDir, "ar.ts");
  const coreUiDir = join(config.paths.frontend.root, "src", "core");

  // â”€â”€ 1. Discover all module locales â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const moduleRecords = discoverModuleLocales(modulesDir, opts?.module);

  if (moduleRecords.length === 0 && opts?.module) {
    print.error(`No locales found for module filter: "${opts.module}"`);
    process.exit(1);
  }

  // â”€â”€ 2. Build core locale record â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const coreRecord: LocaleModuleRecord = {
    name: "core",
    enPath: existsSync(coreEnPath) ? coreEnPath : null,
    arPath: existsSync(coreArPath) ? coreArPath : null,
    enKeys: extractDeepKeys(coreEnPath),
    arKeys: extractDeepKeys(coreArPath),
    srcDirs: [coreUiDir],
  };

  // â”€â”€ 3. Build global key map (all modules + core) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

  // â”€â”€ 4. Run parity audit on all modules â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const results: ModuleAuditResult[] = [];

  // Core parity (always run unless filtering a specific module)
  if (!opts?.module) {
    results.push(auditModule(coreRecord, globalKeyMap, []));
  }

  // Module parity
  for (const mod of moduleRecords) {
    results.push(auditModule(mod, globalKeyMap, []));
  }

  // â”€â”€ 5. Docs locales (optional) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

  // â”€â”€ 6. Render output â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const showDeep = opts?.deep || opts?.missing || opts?.unused;
  const hasProblem = renderResults(results, { showDeep, showUnused: opts?.unused });

  // â”€â”€ 7. JSON report â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (opts?.report) {
    const report = buildReport(results);
    console.log("\n" + JSON.stringify(report, null, 2));
    return;
  }

  // â”€â”€ 8. Dry-run banner â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (opts?.dryRun) {
    print.dryRunBanner();
    renderWhatWouldFix(results, moduleRecords, coreRecord);
    return;
  }

  // â”€â”€ 9. Fix mode â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (opts?.fix) {
    applyFixes(results, moduleRecords, coreRecord);
  }

  // â”€â”€ 10. Final verdict â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (!hasProblem) {
    print.done("All locale files are healthy âœ¨", Date.now() - start);
  } else {
    if (!opts?.fix) {
      console.log(chalk.dim("\n  Run with --fix to auto-add missing AR keys"));
      console.log(chalk.dim("  Run with --deep to see usage/definition cross-reference"));
    }
    process.exit(1);
  }
}
