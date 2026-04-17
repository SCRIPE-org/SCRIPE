/**
 * nexora db seed / nexora db reset / nexora db status / nexora db backup
 * Extended database lifecycle commands
 */

import chalk from "chalk";
import { loadConfig } from "../config/nexora-config.js";
import { existsSync, readFileSync, mkdirSync } from "fs";
import { join } from "path";
import { run, tryRun } from "../utils/runner.js";
import * as print from "../utils/printer.js";

// ── DB Seed ──

export async function dbSeedCommand(opts: {
      module?: string;
      dev?: boolean;
      reset?: boolean;
      dryRun?: boolean;
}): Promise<void> {
      const config = loadConfig();

      if (opts.dryRun) {
            print.dryRunBanner();
            console.log(`  Would run database seeders`);
            if (opts.module) console.log(`  Module: ${opts.module}`);
            if (opts.dev) console.log(`  Including: DevSeeder (fake/test data)`);
            if (opts.reset) console.log(`  Action: Truncate tables first, then seed`);
            return;
      }

      print.header("Database Seeding", "🌱");

      const seedFlags: string[] = ["--seed"];
      if (opts.module) seedFlags.push(`--seed-module=${opts.module}`);
      if (opts.dev) seedFlags.push("--seed-dev");
      if (opts.reset) seedFlags.push("--seed-reset");

      console.log(chalk.dim(`  Running: dotnet run ${seedFlags.join(" ")}`));
      run(`dotnet run -- ${seedFlags.join(" ")}`, {
            cwd: config.paths.backend.hostDir,
            stdio: "inherit",
            label: "Seeder",
      });

      print.done("Database seeded successfully");
}

// ── DB Reset ──

export async function dbResetCommand(opts: {
      module?: string;
      all?: boolean;
      confirm?: boolean;
      dryRun?: boolean;
}): Promise<void> {
      const config = loadConfig();

      if (!opts.module && !opts.all) {
            print.error("Specify -m <module> or --all");
            process.exit(1);
      }

      const modules = getTargetModules(config, opts.module, opts.all);

      if (opts.dryRun) {
            print.dryRunBanner();
            console.log(`  Would reset database for: ${modules.join(", ")}`);
            console.log(`  Steps:`);
            console.log(`    1. Drop database`);
            console.log(`    2. Apply all migrations`);
            console.log(`    3. Run seeders`);
            return;
      }

      if (!opts.confirm) {
            print.warn("This will DROP and RECREATE the database! Use --confirm to proceed.");
            process.exit(1);
      }

      print.header("Database Reset", "🔄");

      for (const mod of modules) {
            const infraDir = getInfraDir(config, mod);
            if (!infraDir) { print.warn(`Module ${mod} not found, skipping`); continue; }

            console.log(chalk.bold(`\n  Resetting ${mod}...`));

            // 1. Drop
            console.log(chalk.dim("    1. Dropping database..."));
            tryRun(`dotnet ef database drop --force --project "${infraDir}" --startup-project "${config.paths.backend.hostDir}"`, {
                  cwd: config.paths.backend.root,
            });

            // 2. Update (apply all migrations)
            console.log(chalk.dim("    2. Applying migrations..."));
            const migrateResult = tryRun(`dotnet ef database update --project "${infraDir}" --startup-project "${config.paths.backend.hostDir}"`, {
                  cwd: config.paths.backend.root,
            });

            if (migrateResult.ok) {
                  print.statusLine(true, `${mod}`, "reset complete");
            } else {
                  print.statusLine(false, `${mod}`, "migration failed");
            }
      }

      print.done("Database reset complete");
}

// ── DB Status ──

export async function dbStatusCommand(opts: {
      module?: string;
      all?: boolean;
      json?: boolean;
}): Promise<void> {
      const config = loadConfig();
      const modules = getTargetModules(config, opts.module, opts.all);

      const results: { module: string; migrations: { name: string; applied: boolean }[] }[] = [];

      print.header("Migration Status", "📊");

      for (const mod of modules) {
            const infraDir = getInfraDir(config, mod);
            if (!infraDir) continue;

            const result = tryRun(
                  `dotnet ef migrations list --project "${infraDir}" --startup-project "${config.paths.backend.hostDir}" --no-build`,
                  { cwd: config.paths.backend.root }
            );

            if (!result.ok) {
                  console.log(chalk.red(`  ${mod}: Failed to list migrations`));
                  continue;
            }

            const lines = result.output.split("\n").filter((l) => l.trim());
            const migrations = lines
                  .filter((l) => !l.startsWith("Build") && !l.startsWith("Using") && !l.startsWith("Done"))
                  .map((l) => {
                        const pending = l.includes("(Pending)");
                        const name = l.replace("(Pending)", "").trim();
                        return { name, applied: !pending };
                  });

            results.push({ module: mod, migrations });

            if (!opts.json) {
                  console.log(`\n  ${chalk.bold(mod)}`);
                  for (const m of migrations) {
                        const icon = m.applied ? chalk.green("✅") : chalk.yellow("⏳");
                        console.log(`    ${icon} ${m.name}`);
                  }
                  const applied = migrations.filter((m) => m.applied).length;
                  const pending = migrations.filter((m) => !m.applied).length;
                  console.log(chalk.dim(`    Total: ${migrations.length} (${applied} applied, ${pending} pending)`));
            }
      }

      if (opts.json) {
            console.log(JSON.stringify(results, null, 2));
      }
}

// ── DB Backup ──

export async function dbBackupCommand(opts: {
      module?: string;
      all?: boolean;
      output?: string;
      dryRun?: boolean;
}): Promise<void> {
      const config = loadConfig();

      const appSettingsPath = join(config.paths.backend.hostDir, "appsettings.json");
      let appSettings: any;
      try {
            let content = readFileSync(appSettingsPath, "utf-8").replace(/^\uFEFF/, "");
            // Strip single-line comments only outside of quoted strings
            content = content.replace(/("(?:[^"\\]|\\.)*")|\/\/.*$/gm, (_, str) => str ?? "");
            appSettings = JSON.parse(content);
      } catch {
            print.error("Cannot read appsettings.json");
            process.exit(1);
      }

      const provider = appSettings?.Database?.Provider ?? "SqlServer";
      const connString = appSettings?.Database?.ConnectionString ?? "";
      const outputDir = opts.output ?? join(config.rootDir, "backups");
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-").substring(0, 19);
      const modules = getTargetModules(config, opts.module, opts.all);

      if (opts.dryRun) {
            print.dryRunBanner();
            for (const mod of modules) {
                  const backupFile = join(outputDir, `${mod}_${timestamp}.bak`);
                  print.fileAction("CREATE", backupFile, `${provider} backup`);
            }
            return;
      }

      print.header("Database Backup", "💾");

      if (!existsSync(outputDir)) {
            mkdirSync(outputDir, { recursive: true });
      }

      for (const mod of modules) {
            const backupFile = join(outputDir, `${mod}_${timestamp}.bak`);
            console.log(`  Backing up ${chalk.bold(mod)} → ${chalk.dim(backupFile)}`);

            switch (provider.toLowerCase()) {
                  case "sqlserver": {
                        const dbName = extractDbName(connString, "sqlserver");
                        if (dbName) {
                              const result = tryRun(
                                    `sqlcmd -S localhost -Q "BACKUP DATABASE [${dbName}] TO DISK='${backupFile}'"`,
                                    { cwd: config.rootDir }
                              );
                              print.statusLine(result.ok, mod, result.ok ? "backed up" : "failed");
                        } else {
                              print.statusLine(false, mod, "cannot extract database name from connection string");
                        }
                        break;
                  }
                  case "postgresql": {
                        const dbName = extractDbName(connString, "postgresql");
                        const result = tryRun(`pg_dump ${dbName} > "${backupFile}"`, { cwd: config.rootDir });
                        print.statusLine(result.ok, mod, result.ok ? "backed up" : "failed");
                        break;
                  }
                  default:
                        print.warn(`Backup not supported for provider: ${provider}`);
            }
      }

      print.done("Backup complete");
}

// ── Helpers ──

function getTargetModules(config: any, module?: string, all?: boolean): string[] {
      if (module) return [module];
      if (all) {
            const { existsSync: exists, readdirSync: readdir } = require("fs");
            const modulesDir = config.paths.backend.modulesDir;
            if (!exists(modulesDir)) return [];
            return readdir(modulesDir, { withFileTypes: true })
                  .filter((d: any) => d.isDirectory())
                  .map((d: any) => d.name);
      }
      return [];
}

function getInfraDir(config: any, module: string): string | null {
      const infraDir = join(config.paths.backend.modulesDir, module, `${module}.Infrastructure`);
      return existsSync(infraDir) ? infraDir : null;
}

function extractDbName(connString: string, provider: string): string | null {
      if (provider === "sqlserver") {
            const match = connString.match(/(?:Database|Initial Catalog)=([^;]+)/i);
            return match ? match[1] : null;
      }
      if (provider === "postgresql") {
            const match = connString.match(/Database=([^;]+)/i);
            return match ? match[1] : null;
      }
      return null;
}
