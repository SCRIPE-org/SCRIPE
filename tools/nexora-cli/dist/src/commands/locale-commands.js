/**
 * nexora locale â€” Localization sub-commands
 *
 * locale stats         â€” Dashboard: key counts, parity %, health scores per module
 * locale fix-undefined â€” Scaffold all undefined keys (used in code, not in any locale) into EN files
 * locale export        â€” Export the full audit JSON to a file
 */
import chalk from "chalk";
import { existsSync, writeFileSync, readFileSync } from "fs";
import { join, resolve } from "path";
import { loadConfig } from "../config/nexora-config.js";
import * as print from "../utils/printer.js";
import { discoverModuleLocales, extractDeepKeys, buildGlobalKeyMap, auditModule, } from "../utils/locale-deep-validator.js";
import { buildBar, escapeRegex, injectKeyAtNamespace, buildNewNamespaceBlock } from "./locale-commands-helpers.js";
// â”€â”€ Shared setup â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function setupAudit(filterModule) {
    const config = loadConfig();
    const modulesDir = join(config.paths.frontend.root, "src", "modules");
    const coreLocalesDir = join(config.paths.frontend.root, "src", "core", "locales");
    const coreEnPath = join(coreLocalesDir, "en.ts");
    const coreArPath = join(coreLocalesDir, "ar.ts");
    const coreUiDir = join(config.paths.frontend.root, "src", "core");
    const moduleRecords = discoverModuleLocales(modulesDir, filterModule);
    const coreRecord = {
        name: "core",
        enPath: existsSync(coreEnPath) ? coreEnPath : null,
        arPath: existsSync(coreArPath) ? coreArPath : null,
        enKeys: extractDeepKeys(coreEnPath),
        arKeys: extractDeepKeys(coreArPath),
        srcDirs: [coreUiDir],
    };
    const globalKeyMap = buildGlobalKeyMap(moduleRecords, coreRecord.enPath, coreRecord.arPath);
    const results = [];
    if (!filterModule)
        results.push(auditModule(coreRecord, globalKeyMap, []));
    for (const mod of moduleRecords)
        results.push(auditModule(mod, globalKeyMap, []));
    return { config, modulesDir, coreRecord, moduleRecords, globalKeyMap, results };
}
// â”€â”€ locale stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export async function localeStatsCommand(opts) {
    print.header("Locale Health Dashboard", "ðŸ“Š");
    const { results, globalKeyMap, moduleRecords } = await setupAudit(opts?.module);
    const totalKeys = globalKeyMap.size;
    const totalModules = results.length;
    const totalMissingAr = results.reduce((s, r) => s + r.missingInAr.length, 0);
    const totalUndefined = results.reduce((s, r) => {
        return s + new Set(r.usage.undefinedKeys.map((u) => u.key)).size;
    }, 0);
    const totalDead = results.reduce((s, r) => s + r.usage.deadKeys.length, 0);
    const totalExtraAr = results.reduce((s, r) => s + r.extraInAr.length, 0);
    const healthyModules = results.filter((r) => r.missingInAr.length === 0 && r.usage.undefinedKeys.length === 0).length;
    const parityPercent = totalKeys > 0 ? Math.round(((totalKeys - totalMissingAr) / totalKeys) * 100) : 100;
    const usageHealth = totalKeys > 0 ? Math.round(((totalKeys - totalUndefined) / totalKeys) * 100) : 100;
    if (opts?.json) {
        console.log(JSON.stringify({
            summary: {
                totalModules,
                healthyModules,
                totalKeys,
                parityPercent,
                usageHealth,
                missingAr: totalMissingAr,
                undefinedKeys: totalUndefined,
                deadKeys: totalDead,
                extraInAr: totalExtraAr,
            },
            modules: results.map((r) => ({
                name: r.name,
                enKeys: r.missingInAr.length + r.extraInAr.length === 0 ? "âœ…" : "âš ï¸",
                missingAr: r.missingInAr.length,
                extraAr: r.extraInAr.length,
                undefinedUsed: new Set(r.usage.undefinedKeys.map((u) => u.key)).size,
                deadKeys: r.usage.deadKeys.length,
            })),
        }, null, 2));
        return;
    }
    // â”€â”€ Scorecard â”€â”€
    console.log(chalk.bold("  Platform Locale Scorecard"));
    console.log(chalk.dim("  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€"));
    console.log(`  ${chalk.bold("Total locale keys:")}     ${chalk.cyan(totalKeys.toLocaleString())}`);
    console.log(`  ${chalk.bold("Modules with locales:")} ${chalk.cyan(totalModules)}`);
    console.log(`  ${chalk.bold("Healthy modules:")}      ` +
        (healthyModules === totalModules
            ? chalk.green(`${healthyModules}/${totalModules} âœ…`)
            : chalk.yellow(`${healthyModules}/${totalModules}`)));
    console.log();
    console.log(chalk.bold("  Parity (ENâ†”AR)"));
    console.log(chalk.dim("  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€"));
    const parityBar = buildBar(parityPercent);
    console.log(`  ${parityBar} ${parityPercent >= 95 ? chalk.green(`${parityPercent}%`) : chalk.yellow(`${parityPercent}%`)}` +
        (totalMissingAr > 0 ? chalk.red(`  â† ${totalMissingAr} missing`) : ""));
    console.log();
    console.log(chalk.bold("  Usage Integrity (all t() keys defined)"));
    console.log(chalk.dim("  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€"));
    const usageBar = buildBar(usageHealth);
    console.log(`  ${usageBar} ${usageHealth >= 95 ? chalk.green(`${usageHealth}%`) : chalk.red(`${usageHealth}%`)}` +
        (totalUndefined > 0 ? chalk.red(`  â† ${totalUndefined} undefined`) : ""));
    console.log();
    // â”€â”€ Per-module table â”€â”€
    console.log(chalk.bold("  Module Breakdown"));
    console.log(chalk.dim(`  ${"Module".padEnd(35)} ${"Missing AR".padEnd(12)} ${"Undefined".padEnd(12)} ${"Dead".padEnd(8)}`));
    console.log(chalk.dim("  " + "â”€".repeat(70)));
    for (const r of results.sort((a, b) => {
        // Sort worst first
        const aScore = a.missingInAr.length + new Set(a.usage.undefinedKeys.map((u) => u.key)).size;
        const bScore = b.missingInAr.length + new Set(b.usage.undefinedKeys.map((u) => u.key)).size;
        return bScore - aScore;
    })) {
        const uniqueUndefined = new Set(r.usage.undefinedKeys.map((u) => u.key)).size;
        const isHealthy = r.missingInAr.length === 0 && uniqueUndefined === 0;
        const icon = isHealthy ? chalk.green("âœ…") : r.missingInAr.length > 0 ? chalk.red("âŒ") : chalk.yellow("âš ï¸ ");
        const name = r.name.slice(0, 33).padEnd(35);
        const missing = r.missingInAr.length > 0
            ? chalk.red(String(r.missingInAr.length).padEnd(12))
            : chalk.dim("â€”           ");
        const undef = uniqueUndefined > 0
            ? chalk.red(String(uniqueUndefined).padEnd(12))
            : chalk.dim("â€”           ");
        const dead = r.usage.deadKeys.length > 0
            ? chalk.dim(String(r.usage.deadKeys.length).padEnd(8))
            : chalk.dim("â€”       ");
        console.log(`  ${icon} ${name} ${missing} ${undef} ${dead}`);
    }
    console.log();
    if (totalDead > 0) {
        console.log(chalk.dim(`  âš ï¸  ${totalDead} dead keys (defined but never used) â€” run: nexora validate-locales --unused`));
    }
    if (totalMissingAr > 0) {
        console.log(chalk.dim(`  ðŸ”§ ${totalMissingAr} missing AR keys â€” run: nexora validate-locales --fix`));
    }
    if (totalUndefined > 0) {
        console.log(chalk.dim(`  ðŸ”§ ${totalUndefined} undefined keys â€” run: nexora locale fix-undefined`));
    }
    if (totalMissingAr === 0 && totalUndefined === 0) {
        print.done("All locale files are healthy âœ¨");
    }
}
// â”€â”€ locale fix-undefined â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
/**
 * Scans all src files for t("key") calls that don't exist in any locale,
 * then scaffolds those keys into the correct module's EN locale file with
 * a `"[TODO]"` placeholder so translators can fill them in.
 *
 * This is the counterpart to `--fix` (which handles missing AR keys).
 * fix-undefined handles MISSING keys (used in code but not defined anywhere).
 */
export async function localeFixUndefinedCommand(opts) {
    print.header("Fix Undefined Locale Keys", "ðŸ”§");
    const { moduleRecords, coreRecord, globalKeyMap, results } = await setupAudit(opts?.module);
    let totalFixed = 0;
    let totalSkipped = 0;
    for (const result of results) {
        const uniqueUndefined = new Map();
        for (const u of result.usage.undefinedKeys) {
            if (!uniqueUndefined.has(u.key))
                uniqueUndefined.set(u.key, u);
        }
        if (uniqueUndefined.size === 0)
            continue;
        // Find the locale record for this module
        const record = result.name === "core"
            ? coreRecord
            : moduleRecords.find((m) => m.name === result.name);
        if (!record?.enPath) {
            console.log(chalk.yellow(`  âš ï¸  ${result.name}: no EN file to write to â€” skipping ${uniqueUndefined.size} keys`));
            totalSkipped += uniqueUndefined.size;
            continue;
        }
        console.log(`\n  ${chalk.bold(result.name)}`);
        console.log(chalk.dim(`    ${uniqueUndefined.size} undefined key${uniqueUndefined.size !== 1 ? "s" : ""} â†’ ${record.enPath}`));
        if (opts?.dryRun) {
            for (const [key] of uniqueUndefined) {
                console.log(chalk.dim(`      + ${key}: "[TODO]"`));
            }
            totalFixed += uniqueUndefined.size;
            continue;
        }
        let enContent;
        try {
            enContent = readFileSync(record.enPath, "utf-8");
        }
        catch {
            console.log(chalk.red(`    âœ— Cannot read ${record.enPath}`));
            continue;
        }
        // Group undefined keys by their top-level namespace
        // Keys like "admin.syncSuccess" â†’ namespace "admin"
        // Keys like "tenant.days" â†’ namespace "tenant"
        const byNamespace = new Map();
        for (const [key] of uniqueUndefined) {
            const parts = key.split(".");
            const ns = parts[0];
            if (!byNamespace.has(ns))
                byNamespace.set(ns, []);
            byNamespace.get(ns).push(key);
        }
        // For each key, try to inject into the correct location.
        // For keys that have a namespace matching an existing block â†’ inject inside.
        // For completely new namespaces â†’ append a new block before closing `};`
        let modified = enContent;
        let fixedCount = 0;
        for (const [ns, keys] of byNamespace) {
            // Check if namespace block exists
            const nsBlockPattern = new RegExp(`([\"']?${escapeRegex(ns)}[\"']?\\s*:\\s*\\{)`, "g");
            const hasBlock = nsBlockPattern.test(modified);
            if (hasBlock) {
                // Inject individual leaf keys inside the existing block
                for (const key of keys) {
                    const parts = key.split(".");
                    const leaf = parts[parts.length - 1];
                    const injected = injectKeyAtNamespace(modified, key, `"[TODO] ${key}"`);
                    if (injected !== null) {
                        modified = injected;
                        fixedCount++;
                        console.log(chalk.dim(`      + ${key}: "[TODO]"`));
                    }
                    else {
                        console.log(chalk.dim(`      ~ ${key}: could not inject (manual fix needed)`));
                        totalSkipped++;
                    }
                }
            }
            else {
                // New namespace â€” append a block for all keys in this namespace
                const block = buildNewNamespaceBlock(ns, keys);
                // Insert before the closing `};` at the end of the file
                const lastClose = modified.lastIndexOf("};");
                if (lastClose === -1) {
                    console.log(chalk.yellow(`    âš ï¸  Could not find closing }; in EN file â€” skipping namespace "${ns}"`));
                    totalSkipped += keys.length;
                    continue;
                }
                modified = modified.slice(0, lastClose) + block + modified.slice(lastClose);
                fixedCount += keys.length;
                for (const key of keys) {
                    console.log(chalk.dim(`      + ${key}: "[TODO]"`));
                }
            }
        }
        if (fixedCount > 0) {
            try {
                writeFileSync(record.enPath, modified, "utf-8");
                print.fileAction("MODIFY", record.enPath, `+${fixedCount} TODO keys scaffolded`);
                totalFixed += fixedCount;
            }
            catch {
                console.log(chalk.red(`    âœ— Failed to write ${record.enPath}`));
            }
        }
    }
    console.log();
    if (opts?.dryRun) {
        print.dryRunBanner();
        console.log(`  Would scaffold ${totalFixed} TODO keys into EN locale files`);
    }
    else if (totalFixed > 0) {
        print.done(`Scaffolded ${totalFixed} undefined keys as "[TODO]" in EN files` +
            (totalSkipped > 0 ? ` (${totalSkipped} needed manual fix)` : ""));
        console.log(chalk.dim("  Next steps:"));
        console.log(chalk.dim("  1. Fill in the [TODO] values in each EN file"));
        console.log(chalk.dim("  2. Run: nexora validate-locales --fix   (to propagate to AR)"));
        console.log(chalk.dim("  3. Hand AR files to your translator"));
    }
    else if (totalSkipped === 0) {
        print.success("No undefined keys found â€” nothing to scaffold");
    }
}
// â”€â”€ locale export â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export async function localeExportCommand(opts) {
    print.header("Exporting Locale Audit", "ðŸ“¤");
    const { results, globalKeyMap } = await setupAudit(opts?.module);
    const totalKeys = globalKeyMap.size;
    const totalMissingAr = results.reduce((s, r) => s + r.missingInAr.length, 0);
    const totalUndefined = results.reduce((s, r) => {
        return s + new Set(r.usage.undefinedKeys.map((u) => u.key)).size;
    }, 0);
    const totalDead = results.reduce((s, r) => s + r.usage.deadKeys.length, 0);
    const report = {
        generatedAt: new Date().toISOString(),
        summary: {
            totalKeys,
            totalModules: results.length,
            missingAr: totalMissingAr,
            undefinedKeys: totalUndefined,
            deadKeys: totalDead,
            healthy: totalMissingAr === 0 && totalUndefined === 0,
        },
        modules: results.map((r) => ({
            name: r.name,
            missingInAr: r.missingInAr,
            extraInAr: r.extraInAr,
            undefinedKeys: r.usage.undefinedKeys.map((u) => ({
                key: u.key,
                file: u.file,
                line: u.line,
            })),
            deadKeys: r.usage.deadKeys,
            crossModuleRefs: r.usage.crossModuleRefs.map((x) => ({
                key: x.key,
                file: x.file,
                definedIn: x.definedIn,
            })),
        })),
    };
    const outputPath = opts?.output
        ? resolve(opts.output)
        : resolve("locale-audit.json");
    writeFileSync(outputPath, JSON.stringify(report, null, 2), "utf-8");
    print.fileAction("CREATE", outputPath);
    print.done(`Locale audit exported â†’ ${outputPath}` +
        `\n  ${results.length} modules | ${totalMissingAr} missing AR | ${totalUndefined} undefined keys`);
}
// â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
//# sourceMappingURL=locale-commands.js.map