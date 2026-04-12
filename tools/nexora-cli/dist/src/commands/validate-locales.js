/**
 * nexora validate-locales — Deep locale health checker + auto-fixer
 *
 * Replaces the old flat regex-based parity checker with a fully accurate deep audit.
 *
 * NEW capabilities:
 *  ✅ Full dot-path key extraction (admin.role.assigned, not just "role" or "assigned")
 *  ✅ Usage audit — finds t() keys used in code that don't exist in ANY locale
 *  ✅ Cross-module reference tracking (informational)
 *  ✅ Dead key detection (defined in locale, never used)
 *  ✅ Core locale (en.ts ↔ ar.ts) validation
 *  ✅ --fix actually writes missing keys to AR files
 *  ✅ --deep enables full usage/definition cross-reference
 *  ✅ --report outputs machine-readable JSON
 */
import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { join, basename } from "path";
import * as print from "../utils/printer.js";
import { discoverModuleLocales, extractDeepKeys, buildGlobalKeyMap, auditModule, validateDocsLocales, } from "../utils/locale-deep-validator.js";
// ── Command Entry Point ───────────────────────────────────────────────────────
export async function validateLocalesCommand(opts) {
    const config = loadConfig();
    const start = Date.now();
    print.header("Locale Deep Audit", "🌍");
    const modulesDir = join(config.paths.frontend.root, "src", "modules");
    const coreLocalesDir = join(config.paths.frontend.root, "src", "core", "locales");
    const coreEnPath = join(coreLocalesDir, "en.ts");
    const coreArPath = join(coreLocalesDir, "ar.ts");
    const coreUiDir = join(config.paths.frontend.root, "src", "core");
    // ── 1. Discover all module locales ────────────────────────────────────────
    const moduleRecords = discoverModuleLocales(modulesDir, opts?.module);
    if (moduleRecords.length === 0 && opts?.module) {
        print.error(`No locales found for module filter: "${opts.module}"`);
        process.exit(1);
    }
    // ── 2. Build core locale record ───────────────────────────────────────────
    const coreRecord = {
        name: "core",
        enPath: existsSync(coreEnPath) ? coreEnPath : null,
        arPath: existsSync(coreArPath) ? coreArPath : null,
        enKeys: extractDeepKeys(coreEnPath),
        arKeys: extractDeepKeys(coreArPath),
        srcDirs: [coreUiDir],
    };
    // ── 3. Build global key map (all modules + core) ──────────────────────────
    const globalKeyMap = buildGlobalKeyMap(moduleRecords, coreRecord.enPath, coreRecord.arPath);
    console.log(chalk.dim(`  Discovered ${moduleRecords.length} module locale pairs ` +
        `| ${globalKeyMap.size} total keys in global registry`));
    console.log();
    // ── 4. Run parity audit on all modules ───────────────────────────────────
    const results = [];
    // Core parity (always run unless filtering a specific module)
    if (!opts?.module) {
        results.push(auditModule(coreRecord, globalKeyMap, []));
    }
    // Module parity
    for (const mod of moduleRecords) {
        results.push(auditModule(mod, globalKeyMap, []));
    }
    // ── 5. Docs locales (optional) ────────────────────────────────────────────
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
    // ── 6. Render output ──────────────────────────────────────────────────────
    const showDeep = opts?.deep || opts?.missing || opts?.unused;
    const hasProblem = renderResults(results, { showDeep, showUnused: opts?.unused });
    // ── 7. JSON report ────────────────────────────────────────────────────────
    if (opts?.report) {
        const report = buildReport(results);
        console.log("\n" + JSON.stringify(report, null, 2));
        return;
    }
    // ── 8. Dry-run banner ─────────────────────────────────────────────────────
    if (opts?.dryRun) {
        print.dryRunBanner();
        renderWhatWouldFix(results, moduleRecords, coreRecord);
        return;
    }
    // ── 9. Fix mode ───────────────────────────────────────────────────────────
    if (opts?.fix) {
        applyFixes(results, moduleRecords, coreRecord);
    }
    // ── 10. Final verdict ─────────────────────────────────────────────────────
    if (!hasProblem) {
        print.done("All locale files are healthy ✨", Date.now() - start);
    }
    else {
        if (!opts?.fix) {
            console.log(chalk.dim("\n  Run with --fix to auto-add missing AR keys"));
            console.log(chalk.dim("  Run with --deep to see usage/definition cross-reference"));
        }
        process.exit(1);
    }
}
// ── Rendering ─────────────────────────────────────────────────────────────────
function renderResults(results, opts) {
    let hasProblem = false;
    for (const result of results) {
        const hasParityIssue = result.missingInAr.length > 0 || result.extraInAr.length > 0;
        const hasUndefined = result.usage.undefinedKeys.length > 0;
        const hasDeadKeys = result.usage.deadKeys.length > 0;
        const hasCrossRefs = result.usage.crossModuleRefs.length > 0;
        const moduleHasProblem = hasParityIssue || hasUndefined;
        if (moduleHasProblem)
            hasProblem = true;
        // Skip modules with no issues (unless --deep was passed)
        if (!moduleHasProblem && !opts.showDeep && !opts.showUnused)
            continue;
        if (!hasParityIssue && !hasUndefined && !opts.showDeep && !opts.showUnused)
            continue;
        const statusIcon = moduleHasProblem
            ? chalk.red("❌")
            : hasDeadKeys
                ? chalk.yellow("⚠️ ")
                : chalk.green("✅");
        console.log(`\n  ${statusIcon} ${chalk.bold(result.name)}`);
        // ── Parity Issues ──────────────────────────────────────────────────────
        if (result.missingInAr.length > 0) {
            hasProblem = true;
            console.log(chalk.red(`    Missing in AR: ${result.missingInAr.length} key${result.missingInAr.length > 1 ? "s" : ""}`));
            const show = result.missingInAr.slice(0, 12);
            for (const key of show) {
                console.log(chalk.dim(`      − ${key}`));
            }
            if (result.missingInAr.length > 12) {
                console.log(chalk.dim(`      … and ${result.missingInAr.length - 12} more`));
            }
        }
        if (result.extraInAr.length > 0) {
            console.log(chalk.yellow(`    Extra in AR (not in EN): ${result.extraInAr.length} key${result.extraInAr.length > 1 ? "s" : ""}`));
            const show = result.extraInAr.slice(0, 6);
            for (const key of show) {
                console.log(chalk.dim(`      + ${key}`));
            }
        }
        // ── Undefined Keys (used in code, missing everywhere) ──────────────────
        if (result.usage.undefinedKeys.length > 0) {
            hasProblem = true;
            // Dedupe by key
            const byKey = new Map();
            for (const u of result.usage.undefinedKeys) {
                if (!byKey.has(u.key))
                    byKey.set(u.key, u);
            }
            const uniqueUndefined = [...byKey.entries()];
            console.log(chalk.red(`    Undefined keys (used in code, missing in all locales): ${uniqueUndefined.length}`));
            for (const [key, loc] of uniqueUndefined.slice(0, 10)) {
                console.log(chalk.dim(`      ✗ "${key}"`) +
                    chalk.dim(` — ${loc.file}:${loc.line}`));
            }
            if (uniqueUndefined.length > 10) {
                console.log(chalk.dim(`      … and ${uniqueUndefined.length - 10} more`));
            }
        }
        // ── Dead Keys (defined, never used) ───────────────────────────────────
        if (opts.showUnused && result.usage.deadKeys.length > 0) {
            console.log(chalk.dim(`    Dead keys (defined, never used): ${result.usage.deadKeys.length}`));
            for (const key of result.usage.deadKeys.slice(0, 8)) {
                console.log(chalk.dim(`      ○ ${key}`));
            }
            if (result.usage.deadKeys.length > 8) {
                console.log(chalk.dim(`      … and ${result.usage.deadKeys.length - 8} more`));
            }
        }
        // ── Cross-Module References (informational) ────────────────────────────
        if (opts.showDeep && result.usage.crossModuleRefs.length > 0) {
            const uniqueXRefs = new Map();
            for (const ref of result.usage.crossModuleRefs) {
                uniqueXRefs.set(ref.key, ref.definedIn);
            }
            console.log(chalk.dim(`    Cross-module refs (valid, informational): ${uniqueXRefs.size}`));
            for (const [key, definedIn] of [...uniqueXRefs.entries()].slice(0, 6)) {
                console.log(chalk.dim(`      → "${key}" defined in ${definedIn}`));
            }
        }
    }
    // ── Summary ────────────────────────────────────────────────────────────────
    const totalMissingAr = results.reduce((s, r) => s + r.missingInAr.length, 0);
    const totalUndefined = results.reduce((s, r) => {
        const unique = new Set(r.usage.undefinedKeys.map((u) => u.key));
        return s + unique.size;
    }, 0);
    const totalDead = results.reduce((s, r) => s + r.usage.deadKeys.length, 0);
    console.log();
    console.log(chalk.bold("  Summary"));
    console.log(chalk.dim("  ─────────────────────────────────────────────"));
    print.statusLine(totalMissingAr === 0, "EN→AR parity", `${totalMissingAr} missing keys`);
    print.statusLine(totalUndefined === 0, "Usage integrity", `${totalUndefined} undefined keys used in code`);
    if (totalDead > 0) {
        print.statusLine("warn", "Dead keys", `${totalDead} keys defined but never used`);
    }
    return hasProblem;
}
// ── Fix Mode ──────────────────────────────────────────────────────────────────
function applyFixes(results, moduleRecords, coreRecord) {
    let totalFixed = 0;
    for (const result of results) {
        if (result.missingInAr.length === 0)
            continue;
        // Find the locale record
        const record = result.name === "core"
            ? coreRecord
            : moduleRecords.find((m) => m.name === result.name);
        if (!record?.arPath || !record?.enPath)
            continue;
        // Read current AR file content
        let arContent;
        try {
            arContent = readFileSync(record.arPath, "utf-8");
        }
        catch {
            console.log(chalk.yellow(`  ⚠️  Could not read ${basename(record.arPath)} — skipping`));
            continue;
        }
        // Read EN file to get the actual EN values for context comments
        let enContent;
        try {
            enContent = readFileSync(record.enPath, "utf-8");
        }
        catch {
            enContent = "";
        }
        // Strategy: inject missing keys before the closing `};` of the object
        // We handle nested path injection by finding the right insertion point
        let modified = arContent;
        let fixedCount = 0;
        for (const missingKey of result.missingInAr) {
            const injected = injectMissingKey(modified, missingKey, enContent);
            if (injected !== null) {
                modified = injected;
                fixedCount++;
            }
        }
        if (fixedCount > 0) {
            try {
                writeFileSync(record.arPath, modified, "utf-8");
                print.fileAction("MODIFY", basename(record.arPath), `+${fixedCount} keys added`);
                totalFixed += fixedCount;
            }
            catch {
                console.log(chalk.red(`  ❌ Failed to write ${basename(record.arPath)}`));
            }
        }
    }
    if (totalFixed > 0) {
        print.done(`Fixed: added ${totalFixed} missing AR keys with [MISSING] placeholders`);
    }
    else {
        print.success("No fixes needed");
    }
}
/**
 * Inject a missing dot-path key into an AR locale file.
 *
 * Strategy:
 * - For a key like "admin.role.assigned", find the `admin: {` block,
 *   then find the `role: {` block within it, and inject before the closing `}`.
 * - If the parent block doesn't exist, inject at the right nesting level.
 * - Looks up the EN value to use as a comment placeholder.
 */
function injectMissingKey(content, dotPath, enContent) {
    const parts = dotPath.split(".");
    const leafKey = parts[parts.length - 1];
    // Get EN value for the comment
    const enValue = getValueFromContent(enContent, dotPath) ?? "";
    const placeholder = enValue ? `"[MISSING] ${enValue}"` : '"[MISSING]"';
    // For a simple flat key (no dots), just add before the closing `};`
    if (parts.length === 1) {
        // Find the last `};` and insert before it
        const lastClose = content.lastIndexOf("};");
        if (lastClose === -1)
            return null;
        const indent = "  ";
        const insertion = `${indent}${leafKey}: ${placeholder},\n`;
        return content.slice(0, lastClose) + insertion + content.slice(lastClose);
    }
    // For nested keys, find the parent object path and insert within it
    // Build a regex to find the last parent block
    const parentPath = parts.slice(0, -1);
    const lastParent = parentPath[parentPath.length - 1];
    // Find the nested block for the immediate parent
    // Strategy: walk down the path looking for each key's opening `{`
    let searchContent = content;
    let baseOffset = 0;
    for (let depth = 0; depth < parentPath.length; depth++) {
        const segKey = parentPath[depth];
        // Match: `  segKey: {` or `  "segKey": {`
        const blockPattern = new RegExp(`(["']?${escapeRegex(segKey)}["']?\\s*:\\s*\\{)`, "g");
        blockPattern.lastIndex = 0;
        let blockMatch;
        let found = false;
        while ((blockMatch = blockPattern.exec(searchContent)) !== null) {
            const blockStart = blockMatch.index + blockMatch[0].length;
            // Find the matching closing brace for this block
            const blockEnd = findMatchingClose(searchContent, blockStart - 1);
            if (blockEnd === -1)
                continue;
            if (depth === parentPath.length - 1) {
                // This is the immediate parent block — inject here
                const absoluteStart = baseOffset + blockStart;
                const absoluteEnd = baseOffset + blockEnd;
                // Find appropriate indentation
                const lineStart = content.lastIndexOf("\n", absoluteStart) + 1;
                const lineContent = content.slice(lineStart, absoluteStart);
                const existingIndent = lineContent.match(/^(\s*)/)?.[1] ?? "";
                const childIndent = existingIndent + "  ";
                const insertion = `\n${childIndent}${leafKey}: ${placeholder},`;
                // Insert before the closing brace
                return (content.slice(0, absoluteEnd) +
                    insertion +
                    content.slice(absoluteEnd));
            }
            else {
                // Go deeper
                const absoluteBlockStart = baseOffset + blockStart;
                baseOffset = absoluteBlockStart;
                searchContent = content.slice(absoluteBlockStart, baseOffset + findMatchingClose(content.slice(absoluteBlockStart), 0));
                found = true;
                break;
            }
        }
        if (!found && depth < parentPath.length - 1) {
            // Parent block not found — we can't safely inject deeply nested
            // Fall back to appending at top-level with a flat key comment
            break;
        }
    }
    return null; // Could not inject — caller should log this
}
/**
 * Extract a value from a TypeScript locale file for a given dot-path.
 * Used to get the EN value for --fix placeholder comments.
 */
function getValueFromContent(content, dotPath) {
    const parts = dotPath.split(".");
    // Simple walk: for each part, find `part: "value"` or `part: {`
    let remaining = content;
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const isLast = i === parts.length - 1;
        if (isLast) {
            // Look for: `part: "value"` or `part: 'value'`
            const valueMatch = remaining.match(new RegExp(`["']?${escapeRegex(part)}["']?\\s*:\\s*["'\`]([^"'\`]+)["'\`]`));
            return valueMatch ? valueMatch[1] : null;
        }
        else {
            // Find the block: `part: {`
            const blockMatch = remaining.match(new RegExp(`["']?${escapeRegex(part)}["']?\\s*:\\s*\\{`));
            if (!blockMatch)
                return null;
            const blockStart = remaining.indexOf(blockMatch[0]) + blockMatch[0].length - 1;
            const blockEnd = findMatchingClose(remaining, blockStart);
            if (blockEnd === -1)
                return null;
            remaining = remaining.slice(blockStart + 1, blockEnd);
        }
    }
    return null;
}
/**
 * Find the index of the closing `}` that matches the `{` at `openIdx`.
 */
function findMatchingClose(text, openIdx) {
    let depth = 0;
    let inString = null;
    for (let i = openIdx; i < text.length; i++) {
        const ch = text[i];
        if (inString) {
            if (ch === "\\") {
                i++;
                continue;
            }
            if (ch === inString)
                inString = null;
            continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") {
            inString = ch;
            continue;
        }
        if (ch === "{")
            depth++;
        else if (ch === "}") {
            depth--;
            if (depth === 0)
                return i;
        }
    }
    return -1;
}
function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
// ── Dry-Run Preview ───────────────────────────────────────────────────────────
function renderWhatWouldFix(results, moduleRecords, coreRecord) {
    let totalWould = 0;
    for (const result of results) {
        if (result.missingInAr.length === 0)
            continue;
        const record = result.name === "core"
            ? coreRecord
            : moduleRecords.find((m) => m.name === result.name);
        console.log(`\n  ${chalk.bold(result.name)}`);
        console.log(chalk.dim(`    Would add ${result.missingInAr.length} key${result.missingInAr.length !== 1 ? "s" : ""} to ${record?.arPath ? basename(record.arPath) : "AR file"}`));
        for (const key of result.missingInAr.slice(0, 8)) {
            console.log(chalk.dim(`      + ${key}: "[MISSING] ..."`));
        }
        if (result.missingInAr.length > 8) {
            console.log(chalk.dim(`      … and ${result.missingInAr.length - 8} more`));
        }
        totalWould += result.missingInAr.length;
    }
    console.log(chalk.dim(`\n  Total: would add ${totalWould} missing AR keys`));
}
// ── JSON Report Builder ───────────────────────────────────────────────────────
function buildReport(results) {
    const totalMissingAr = results.reduce((s, r) => s + r.missingInAr.length, 0);
    const totalUndefined = results.reduce((s, r) => {
        const unique = new Set(r.usage.undefinedKeys.map((u) => u.key));
        return s + unique.size;
    }, 0);
    const totalDead = results.reduce((s, r) => s + r.usage.deadKeys.length, 0);
    const totalExtra = results.reduce((s, r) => s + r.extraInAr.length, 0);
    return {
        summary: {
            totalModules: results.length,
            totalMissingAr,
            totalUndefinedKeys: totalUndefined,
            totalDeadKeys: totalDead,
            totalExtraInAr: totalExtra,
            healthy: totalMissingAr === 0 && totalUndefined === 0,
        },
        modules: results.map((r) => ({
            name: r.name,
            missingInAr: r.missingInAr,
            extraInAr: r.extraInAr,
            undefinedKeys: [...new Set(r.usage.undefinedKeys.map((u) => u.key))],
            deadKeys: r.usage.deadKeys,
            crossModuleRefs: [...new Set(r.usage.crossModuleRefs.map((x) => x.key))],
        })),
    };
}
//# sourceMappingURL=validate-locales.js.map