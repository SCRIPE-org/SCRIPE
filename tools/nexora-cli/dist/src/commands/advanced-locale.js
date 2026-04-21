/**
 * Advanced Locale Helpers
 * localeAddCommand and localeSyncCommand extracted from advanced.ts.
 */
import chalk from "chalk";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { loadConfig } from "../config/nexora-config.js";
import * as print from "../utils/printer.js";
export async function localeAddCommand(lang, opts) {
    const config = loadConfig();
    const modulesDir = join(config.paths.frontend.root, "src", "modules");
    const created = [];
    print.header(`Adding Language: ${lang}`, "🌍");
    if (!existsSync(modulesDir)) {
        print.error("Modules directory not found");
        process.exit(1);
    }
    const walkLocales = (dir) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            if (!entry.isDirectory())
                continue;
            const modPath = join(dir, entry.name);
            for (const locDir of [join(modPath, "locales"), join(modPath, "src", "locales")]) {
                if (!existsSync(locDir))
                    continue;
                for (const enFile of readdirSync(locDir).filter(f => f.endsWith(".en.ts"))) {
                    const langFile = enFile.replace(".en.ts", `.${lang}.ts`);
                    const langPath = join(locDir, langFile);
                    if (!existsSync(langPath)) {
                        const newContent = readFileSync(join(locDir, enFile), "utf-8")
                            .replace(/export const en\b/g, `export const ${lang}`)
                            .replace(/"([^"]+)"/g, '"[TRANSLATE]"');
                        if (opts?.dryRun)
                            print.fileAction("CREATE", langPath);
                        else
                            writeFileSync(langPath, newContent, "utf-8");
                        created.push(langPath);
                    }
                }
            }
            walkLocales(modPath);
        }
    };
    walkLocales(modulesDir);
    if (opts?.dryRun) {
        print.dryRunBanner();
        console.log(`  Would create ${created.length} locale files`);
        return;
    }
    print.done(`Created ${created.length} locale files for "${lang}"`);
}
export async function localeSyncCommand(opts) {
    console.log(chalk.blue("  Delegating to: nexora validate-locales --fix"));
    const { validateLocalesCommand } = await import("./validate-locales.js");
    await validateLocalesCommand({ fix: true, module: opts?.module, docs: opts?.docs, dryRun: opts?.dryRun });
}
//# sourceMappingURL=advanced-locale.js.map