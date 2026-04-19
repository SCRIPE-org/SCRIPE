#!/usr/bin/env node

/**
 * NEXORA CLI v3.5 — Enterprise Platform Management
 *
 * 110 commands across 14 categories:
 *   Scaffolding     new-module, new-feature, new-event, new-spec, new-validator,
 *                   new-enum, new-middleware, new-hook, new-component, new-page,
 *                   new-dto, new-mapper, new-repository, new-service, new-seeder,
 *                   new-test, new-controller, new-job, new-integration-test, scaffold full
 *   Dev Workflow    dev, dev all, start, storybook, e2e
 *   Build & Test    build, test, check, lint, format, analyze
 *   Package Mgmt    add, remove, outdated, restore, deps
 *   Database        db add-migration, db update, db remove-migration,
 *                   db seed, db reset, db status, db backup,
 *                   db compare, db snapshot, db history, db generate-seed,
 *                   db anonymize, db export, db import
 *   Docker          docker up/down/build/logs/status
 *   Code Quality    validate-locales, locale add, locale sync
 *   Architecture    graph, stats, diff, inspect, unused, complexity, coverage merge, search, open
 *   Diagnostics     info, doctor, list, clean, config show
 *   Environment     env init, env validate, secrets generate
 *   Security        audit, license check, secret-scan, cors check, permissions audit
 *   Enterprise      cache flush/stats, tenant list/clone/export, webhook test, feature toggle/list
 *   DevOps          benchmark, changelog, publish, init-contributor, report, ci-pipeline, upgrade
 *   Release         release, rebrand
 *   Monitoring      health, logs, trace
 */

import { join } from "path";
import { Command } from "commander";
import chalk from "chalk";

// ── Existing Commands ──
import { newModuleCommand } from "../src/commands/new-module.js";
import { newFeatureCommand } from "../src/commands/new-feature.js";
import { removeModuleCommand } from "../src/commands/remove-module.js";
import { removeFeatureCommand } from "../src/commands/remove-feature.js";
import { addBgServiceCommand } from "../src/commands/add-bg-service.js";
import { removeBgServiceCommand } from "../src/commands/remove-bg-service.js";
import { syncApiCommand } from "../src/commands/sync-api.js";
import { runTestsCommand } from "../src/commands/run-tests.js";
import { dbAddMigrationCommand, dbUpdateCommand, dbRemoveMigrationCommand, dbUpdateAllCommand } from "../src/commands/db.js";
import { rebrandCommand } from "../src/commands/rebrand.js";

// ── New v3 Commands ──
import { devAllCommand } from "../src/commands/dev-all.js";
import { infoCommand } from "../src/commands/info.js";
import { doctorCommand } from "../src/commands/doctor.js";
import { listCommand } from "../src/commands/list.js";
import { cleanCommand } from "../src/commands/clean.js";
import { lintCommand, formatCommand } from "../src/commands/code-quality.js";
import { addPackageCommand, removePackageCommand, outdatedCommand } from "../src/commands/packages.js";
import { validateLocalesCommand } from "../src/commands/validate-locales.js";
import { envInitCommand, envValidateCommand } from "../src/commands/env.js";
import { checkCommand } from "../src/commands/check.js";
import { dockerUpCommand, dockerDownCommand, dockerBuildCommand, dockerLogsCommand, dockerStatusCommand } from "../src/commands/docker.js";
import { dbSeedCommand, dbResetCommand, dbStatusCommand, dbBackupCommand } from "../src/commands/db-lifecycle.js";
import { secretsGenerateCommand, auditCommand } from "../src/commands/security.js";
import { newEventCommand, newSpecCommand, newValidatorCommand, newEnumCommand, newMiddlewareCommand, newHookCommand, newComponentCommand, newPageCommand } from "../src/commands/codegen.js";
import { storybookCommand, e2eCommand, restoreCommand, depsCommand, analyzeCommand, releaseCommand, localeAddCommand, localeSyncCommand, healthCommand, logsCommand } from "../src/commands/advanced.js";
import { localeStatsCommand, localeFixUndefinedCommand, localeExportCommand } from "../src/commands/locale-commands.js";
import { registerStudioCommand } from "../src/commands/studio.js";
import { startCommand } from "../src/commands/start.js";
import { openBrowser } from "../src/utils/open-browser.js";

// ── v3.5 Extended Commands ──
import { newDtoCommand, newMapperCommand, newRepositoryCommand, newServiceCommand, newSeederCommand, newTestCommand, newControllerCommand, newJobCommand, newIntegrationTestCommand } from "../src/commands/codegen-extended.js";
import { graphCommand, statsCommand, diffCommand, inspectCommand, unusedCommand, complexityCommand, coverageMergeCommand, configShowCommand, searchCommand, openCommand } from "../src/commands/architecture.js";
import { archCheckCommand } from "../src/commands/arch-check.js";
import { dbCompareCommand, dbSnapshotCommand, dbHistoryCommand, dbGenerateSeedCommand, dbAnonymizeCommand, dbExportCommand, dbImportCommand } from "../src/commands/db-extended.js";
import { tenantListCommand, tenantCloneCommand, tenantExportCommand, cacheFlushCommand, cacheStatsCommand, webhookTestCommand, featureToggleCommand, featureListCommand, benchmarkCommand, changelogCommand, publishCommand, initContributorCommand, reportCommand, ciPipelineCommand, upgradeCommand, licenseCheckCommand, secretScanCommand, corsCheckCommand, permissionsAuditCommand, scaffoldFullCommand, traceCommand } from "../src/commands/enterprise.js";
import { registerDocsCommands } from "../src/commands/docs-sync.js";

const program = new Command();

program
      .name("nexora")
      .description(
            chalk.bold("🚀 NEXORA CLI v3.6") +
            " — Enterprise platform management (123 commands)"
      )
      .version("3.6.0");

// ──────────────────────────────────────────────
// nexora docs ...
// ──────────────────────────────────────────────
registerDocsCommands(program);

// ──────────────────────────────────────────────
// nexora db ...
// ──────────────────────────────────────────────
const db = program.command("db").description("Manage multi-database EF Core migrations");

db.command("add-migration")
      .description("Add a new migration (all providers by default, or a specific one with -p)")
      .argument("<name>", "Migration name")
      .requiredOption("-m, --module <module>", "Target backend module name")
      .option("-p, --provider <provider>", "Specific provider (SqlServer, Oracle, PostgreSql)")
      .action(async (name: string, opts: Record<string, unknown>) => {
            await dbAddMigrationCommand(name, opts.module as string, opts.provider as string | undefined);
      });

db.command("remove-migration")
      .description("Remove the last migration (all providers by default, or a specific one with -p)")
      .requiredOption("-m, --module <module>", "Target backend module name")
      .option("-p, --provider <provider>", "Specific provider (SqlServer, Oracle, PostgreSql)")
      .action(async (opts: Record<string, unknown>) => {
            await dbRemoveMigrationCommand(opts.module as string, opts.provider as string | undefined);
      });

db.command("update")
      .description("Update the database to the latest migration or a specific one")
      .option("-m, --module <module>", "Target backend module name")
      .option("--all", "Update all modules at once")
      .option("-p, --provider <provider>", "Specific provider (SqlServer, Oracle, PostgreSql)")
      .argument("[migration]", "Target migration name (optional)")
      .action(async (migration: string | undefined, opts: Record<string, unknown>) => {
            const hasModule = Boolean(opts.module);
            const hasAll = Boolean(opts.all);

            if (!hasModule && !hasAll) {
                  console.error("Error: Either -m/--module or --all must be specified.");
                  process.exit(1);
            }
            if (hasModule && hasAll) {
                  console.error("Error: Cannot use both -m/--module and --all.");
                  process.exit(1);
            }

            if (hasAll) {
                  await dbUpdateAllCommand(opts.provider as string | undefined);
            } else {
                  await dbUpdateCommand(opts.module as string, opts.provider as string | undefined, migration);
            }
      });

// ──────────────────────────────────────────────
// nexora new-module <Name>
// ──────────────────────────────────────────────
program
      .command("new-module")
      .description(
            "Create a new full-stack module (backend 3-project structure + frontend module)"
      )
      .argument("<name>", "Module name in PascalCase (e.g., Products, Inventory)")
      .option("--backend-only", "Generate only backend module")
      .option("--frontend-only", "Generate only frontend module")
      .option("--entity <name>", "Name of the first entity (default: singularized module name)")
      .option("--with-no-entity", "Create module without initial entity (bare skeleton)")
      .option("--no-cache", "Skip cache integration on queries/commands (default: cacheable)")
      .option("--no-cleaner-bg-service", "Skip soft-delete cleanup job generation")
      .option("--with-webhooks", "Include IWebhookEmitter on generated CRUD commands")
      .option("--dry-run", "Preview files without creating them")
      .action(async (name: string, opts: Record<string, unknown>) => {
            await newModuleCommand(name, {
                  backendOnly: opts.backendOnly as boolean | undefined,
                  frontendOnly: opts.frontendOnly as boolean | undefined,
                  noCache: opts.cache === false,
                  noCleanerBgService: opts.cleanerBgService === false,
                  entity: opts.entity as string | undefined,
                  withNoEntity: opts.withNoEntity as boolean | undefined,
                  withWebhooks: opts.withWebhooks as boolean | undefined,
                  dryRun: opts.dryRun as boolean | undefined,
            });
      });

// ──────────────────────────────────────────────
// nexora new-feature <module> <entity>
// ──────────────────────────────────────────────
program
      .command("new-feature")
      .description(
            "Generate full CRUD files for an entity (18 backend + 10 frontend files)"
      )
      .argument("<module>", "Module name (e.g., Products)")
      .argument("<entity>", "Entity name in PascalCase (e.g., Invoice)")
      .requiredOption(
            "-p, --properties <props>",
            'Property definitions (e.g., "Title:string:required:max(200),Amount:decimal:required")'
      )
      .option("--backend-only", "Generate only backend files")
      .option("--frontend-only", "Generate only frontend files")
      .option("--no-controller", "Skip controller generation")
      .option("--no-cache", "Skip cache integration on queries/commands (default: cacheable)")
      .option("--no-cleaner-bg-service", "Skip soft-delete cleanup job check/append")
      .option("--with-webhooks", "Include IWebhookEmitter on generated CRUD commands")
      .option("--dry-run", "Preview files without creating them")
      .action(
            async (
                  module: string,
                  entity: string,
                  opts: Record<string, unknown>
            ) => {
                  await newFeatureCommand(module, entity, {
                        ...opts,
                        noCache: opts.cache === false,
                        noCleanerBgService: opts.cleanerBgService === false,
                        withWebhooks: opts.withWebhooks as boolean | undefined,
                  });
            }
      );

// ──────────────────────────────────────────────
// nexora sync-api <url>
// ──────────────────────────────────────────────
program
      .command("sync-api")
      .description("Generate frontend proxy code from Swagger/OpenAPI JSON")
      .argument(
            "<url>",
            "Swagger JSON URL (e.g., https://localhost:5001/swagger/v1/swagger.json)"
      )
      .requiredOption("-m, --module <module>", "Target frontend module name")
      .option("--dry-run", "Preview files without creating them")
      .action(async (url: string, opts: Record<string, unknown>) => {
            await syncApiCommand(url, opts);
      });

// ──────────────────────────────────────────────
// nexora remove-module <Name>
// ──────────────────────────────────────────────
program
      .command("remove-module")
      .description(
            "Remove a module and undo all auto-wiring (destructive)"
      )
      .argument("[name]", "Module name to remove (e.g., Products)")
      .option("--last", "Auto-detect and remove the last created module")
      .option("--backend-only", "Only remove backend module")
      .option("--frontend-only", "Only remove frontend module")
      .option("--dry-run", "Preview what will be removed without making changes")
      .option("--confirm", "Skip confirmation prompt")
      .action(async (name: string | undefined, opts: Record<string, unknown>) => {
            await removeModuleCommand(name, {
                  dryRun: opts.dryRun as boolean | undefined,
                  confirm: opts.confirm as boolean | undefined,
                  last: opts.last as boolean | undefined,
                  backendOnly: opts.backendOnly as boolean | undefined,
                  frontendOnly: opts.frontendOnly as boolean | undefined,
            });
      });

// ──────────────────────────────────────────────
// nexora remove-feature <module> <entity>
// ──────────────────────────────────────────────
program
      .command("remove-feature")
      .description(
            "Remove a CRUD entity from an existing module (destructive)"
      )
      .argument("<module>", "Module name (e.g., Products)")
      .argument("[entity]", "Entity name to remove (e.g., Invoice)")
      .option("--last", "Auto-detect and remove the last created entity")
      .option("--backend-only", "Only remove backend entity files")
      .option("--frontend-only", "Only remove frontend entity files")
      .option("--dry-run", "Preview what will be removed without making changes")
      .option("--confirm", "Skip confirmation prompt")
      .action(
            async (
                  module: string,
                  entity: string | undefined,
                  opts: Record<string, unknown>
            ) => {
                  await removeFeatureCommand(module, entity, {
                        dryRun: opts.dryRun as boolean | undefined,
                        confirm: opts.confirm as boolean | undefined,
                        last: opts.last as boolean | undefined,
                        backendOnly: opts.backendOnly as boolean | undefined,
                        frontendOnly: opts.frontendOnly as boolean | undefined,
                  });
            }
      );

// ──────────────────────────────────────────────
// nexora add-bg-service <module>
// ──────────────────────────────────────────────
program
      .command("add-bg-service")
      .description(
            "Add soft-delete cleanup background service to an existing module"
      )
      .argument("<module>", "Module name (e.g., Products)")
      .option("--dry-run", "Preview files without creating them")
      .action(async (module: string, opts: Record<string, unknown>) => {
            await addBgServiceCommand(module, {
                  dryRun: opts.dryRun as boolean | undefined,
            });
      });

// ──────────────────────────────────────────────
// nexora remove-bg-service <module>
// ──────────────────────────────────────────────
program
      .command("remove-bg-service")
      .description(
            "Remove soft-delete cleanup background service from a module (destructive)"
      )
      .argument("<module>", "Module name (e.g., Products)")
      .option("--dry-run", "Preview what will be removed without making changes")
      .option("--confirm", "Skip confirmation prompt")
      .action(async (module: string, opts: Record<string, unknown>) => {
            await removeBgServiceCommand(module, {
                  dryRun: opts.dryRun as boolean | undefined,
                  confirm: opts.confirm as boolean | undefined,
            });
      });
// ──────────────────────────────────────────────
// nexora build [target]
// ──────────────────────────────────────────────
program
      .command("build")
      .description(
            "Build projects (cli, backend, frontend, or all)"
      )
      .argument(
            "[target]",
            "What to build: cli | backend | frontend | all (default: cli)",
            "cli"
      )
      .action(async (target: string) => {
            const { execSync } = await import("child_process");
            const { loadConfig } = await import("../src/config/nexora-config.js");
            const config = loadConfig();

            const run = (cmd: string, cwd: string, label: string) => {
                  console.log(`\n🔨 Building ${label}...\n`);
                  execSync(cmd, { cwd, stdio: "inherit" });
                  console.log(`✅ ${label} build complete`);
            };

            try {
                  if (target === "cli" || target === "all") {
                        const cliDir = join(config.rootDir, "tools", "nexora-cli");
                        run("npx tsc", cliDir, "CLI");
                  }
                  if (target === "backend" || target === "all") {
                        run("dotnet build", config.paths.backend.root, "Backend");
                  }
                  if (target === "frontend" || target === "all") {
                        run("pnpm run build", config.paths.frontend.root, "Frontend");
                  }
                  if (!["cli", "backend", "frontend", "all"].includes(target)) {
                        console.error(`❌ Unknown target "${target}". Use: cli | backend | frontend | all`);
                        process.exit(1);
                  }
            } catch {
                  console.error(`\n❌ Build failed`);
                  process.exit(1);
            }
      });

// ──────────────────────────────────────────────
// nexora install [target]
// ──────────────────────────────────────────────
program
      .command("install")
      .description(
            "Install dependencies (cli, frontend, or all)"
      )
      .argument(
            "[target]",
            "What to install: cli | frontend | all (default: all)",
            "all"
      )
      .action(async (target: string) => {
            const { execSync } = await import("child_process");
            const { loadConfig } = await import("../src/config/nexora-config.js");
            const config = loadConfig();

            const run = (cmd: string, cwd: string, label: string) => {
                  console.log(`\n📦 Installing ${label} dependencies...\n`);
                  execSync(cmd, { cwd, stdio: "inherit" });
                  console.log(`✅ ${label} dependencies installed`);
            };

            try {
                  if (target === "cli" || target === "all") {
                        const cliDir = join(config.rootDir, "tools", "nexora-cli");
                        run("npm install", cliDir, "CLI");
                  }
                  if (target === "frontend" || target === "all") {
                        run("pnpm install", config.paths.frontend.root, "Frontend");
                  }
                  if (!["cli", "frontend", "all"].includes(target)) {
                        console.error(`❌ Unknown target "${target}". Use: cli | frontend | all`);
                        process.exit(1);
                  }
            } catch {
                  console.error(`\n❌ Install failed`);
                  process.exit(1);
            }
      });

// ──────────────────────────────────────────────
// nexora dev [target]
// ──────────────────────────────────────────────
program
      .command("dev")
      .description(
            "Start development server (frontend or backend)"
      )
      .argument(
            "[target]",
            "What to start: frontend | backend | all (default: frontend)",
            "frontend"
      )
      .option("--no-browser", "Don't auto-open browser")
      .action(async (target: string, opts: { browser?: boolean }) => {
            const { execSync } = await import("child_process");
            const { loadConfig } = await import("../src/config/nexora-config.js");
            const config = loadConfig();
            const noBrowser = opts.browser === false;

            try {
                  if (target === "all") {
                        await devAllCommand({ docker: false, noBrowser });
                  } else if (target === "frontend") {
                        console.log(`\n🚀 Starting frontend dev server...\n`);
                        // Resolve port: .env.local → .env → env var → 3000
                        let fePort = process.env.PORT ?? "3000";
                        try {
                              const { existsSync, readFileSync } = await import("fs");
                              const { join } = await import("path");
                              for (const envFile of [".env.local", ".env"]) {
                                    const p = join(config.paths.frontend.root, envFile);
                                    if (existsSync(p)) {
                                          const m = readFileSync(p, "utf-8").match(/^PORT=(\d+)/m);
                                          if (m) { fePort = m[1]; break; }
                                    }
                              }
                        } catch { /* ignore */ }
                        if (!noBrowser) {
                              setTimeout(() => openBrowser(`http://localhost:${fePort}`), 3000);
                        }
                        execSync("pnpm dev", { cwd: config.paths.frontend.root, stdio: "inherit" });
                  } else if (target === "backend") {
                        console.log(`\n🚀 Starting backend...\n`);
                        execSync("dotnet run", { cwd: config.paths.backend.hostDir, stdio: "inherit" });
                  } else {
                        console.error(`❌ Unknown target "${target}". Use: frontend | backend | all`);
                        process.exit(1);
                  }
            } catch {
                  // Dev servers exit with non-zero on Ctrl+C, that's fine
            }
      });

// ──────────────────────────────────────────────
// nexora start [target]
// ──────────────────────────────────────────────
program
      .command("start")
      .description(
            "Start production servers (frontend, backend, or all)"
      )
      .argument(
            "[target]",
            "What to start: frontend | backend | all (default: all)",
            "all"
      )
      .option("--no-browser", "Don't auto-open the browser")
      .option("--published", "Use pre-compiled published output (faster startup)")
      .option("-p, --port <port>", "Frontend port override")
      .action(async (target: string, opts: Record<string, unknown>) => {
            await startCommand(target, {
                  browser: opts.browser as boolean | undefined,
                  published: opts.published as boolean | undefined,
                  port: opts.port as string | undefined,
            });
      });

// ──────────────────────────────────────────────
// nexora test [target]
// ──────────────────────────────────────────────
program
      .command("test")
      .description(
            "Run automated tests (backend, frontend, e2e, or all)"
      )
      .argument(
            "[target]",
            "What to test: backend | frontend | e2e | all (default: all)",
            "all"
      )
      .option("-w, --watch", "Run in watch mode (where supported)")
      .option("-c, --coverage", "Collect code coverage (frontend only)")
      .action(async (target: string, opts: Record<string, unknown>) => {
            await runTestsCommand(target as any, {
                  watch: opts.watch as boolean | undefined,
                  coverage: opts.coverage as boolean | undefined,
            });
      });

// ──────────────────────────────────────────────
// nexora rebrand --name <NewName>
// ──────────────────────────────────────────────
program
      .command("rebrand")
      .description(
            "Rebrand the entire platform — find-and-replace NEXORA across all files"
      )
      .requiredOption("-n, --name <name>", "New brand name (e.g., ACME)")
      .option("--prefix <prefix>", "Cookie/storage prefix (default: lowercase name)")
      .option("--domain <domain>", "Platform domain (default: <name>.com)")
      .option("--skip-rename", "Skip directory/file renaming")
      .option("--dry-run", "Preview changes without applying them")
      .option("--confirm", "Skip confirmation prompt")
      .action(async (opts: Record<string, unknown>) => {
            await rebrandCommand({
                  name: opts.name as string,
                  prefix: opts.prefix as string | undefined,
                  domain: opts.domain as string | undefined,
                  dryRun: opts.dryRun as boolean | undefined,
                  skipRename: opts.skipRename as boolean | undefined,
                  confirm: opts.confirm as boolean | undefined,
            });
      });

// ══════════════════════════════════════════════
//  NEW v3.0 COMMANDS
// ══════════════════════════════════════════════

// ── Diagnostics & Info ──

program.command("info").description("Show platform information dashboard")
      .option("--json", "JSON output for CI")
      .action((opts) => infoCommand(opts));

program.command("doctor").description("Full prerequisite and health check")
      .option("--full", "Include connectivity tests and build checks")
      .option("--json", "JSON output for CI")
      .action((opts) => doctorCommand(opts));

program.command("list").description("Discover resources (modules, routes, permissions, etc.)")
      .argument("<type>", "modules | features | routes | permissions | endpoints | events | seeders | middleware | bg-jobs")
      .argument("[target]", "Target module for 'features' type")
      .option("--json", "JSON output")
      .action((type, target, opts) => listCommand(type, target, opts));

// ── Code Quality ──

program.command("lint").description("Lint code (ESLint + dotnet format)")
      .argument("[target]", "frontend | backend (default: all)")
      .option("--fix", "Auto-fix issues")
      .option("--dry-run", "Preview what --fix would change")
      .action((target, opts) => lintCommand(target, opts));

program.command("format").description("Format code (Prettier + dotnet format)")
      .argument("[target]", "frontend | backend (default: all)")
      .option("--check", "Verify-only mode (CI)")
      .option("--dry-run", "Same as --check with diff output")
      .action((target, opts) => formatCommand(target, opts));

program.command("validate-locales").description("Deep locale health audit: parity, usage, and dead key detection")
      .option("--docs", "Also check docs 7-language parity")
      .option("-m, --module <name>", "Check specific module only")
      .option("--fix", "Auto-add missing AR keys with [MISSING] placeholder")
      .option("--deep", "Show cross-module references and full usage analysis")
      .option("--missing", "Show keys used in code but missing from all locale files")
      .option("--unused", "Show dead keys (defined in locale, never used in code)")
      .option("--report", "Output machine-readable JSON report")
      .option("--dry-run", "Preview what --fix would add without making changes")
      .action((opts) => validateLocalesCommand(opts));

program.command("analyze").description("Bundle and code analysis")
      .argument("[target]", "frontend | backend")
      .option("--size", "Show bundle size table")
      .option("--deps", "Dependency count breakdown per module")
      .action((target, opts) => analyzeCommand(target, opts));

program.command("check").description("Pre-push quality gate (lint + format + build + test + locales)")
      .option("--quick", "Skip tests (lint + build only)")
      .option("--fix", "Auto-fix lint + format issues, then build")
      .option("--json", "JSON results for CI")
      .action((opts) => checkCommand(opts));

// ── Package Management ──

program.command("add").description("Add packages to frontend, backend, or CLI")
      .argument("<target>", "frontend | backend | cli")
      .argument("<packages...>", "Package names to add")
      .option("-D, --dev", "Dev dependency (frontend only)")
      .option("-m, --module <name>", "Target module (backend only)")
      .option("-l, --layer <layer>", "Target layer: Domain | Application | Infrastructure (default: Application)")
      .option("--dry-run", "Preview only")
      .action((target, packages, opts) => addPackageCommand(target, packages, opts));

program.command("remove-pkg").description("Remove packages from frontend, backend, or CLI")
      .argument("<target>", "frontend | backend | cli")
      .argument("<packages...>", "Package names to remove")
      .option("-m, --module <name>", "Target module (backend only)")
      .option("-l, --layer <layer>", "Target layer (backend)")
      .option("--dry-run", "Preview only")
      .action((target, packages, opts) => removePackageCommand(target, packages, opts));

program.command("outdated").description("Check for outdated dependencies")
      .argument("[target]", "frontend | backend | cli (default: all)")
      .option("--json", "JSON output for CI")
      .action((target, opts) => outdatedCommand(target, opts));

// ── Cleanup & Restore ──

program.command("clean").description("Clean build artifacts and caches")
      .argument("[target]", "backend | frontend | docker (default: all)")
      .option("--deep", "Also remove node_modules + NuGet caches")
      .option("--dry-run", "Preview what would be deleted + total size")
      .action((target, opts) => cleanCommand(target, opts));

program.command("restore").description("Restore all dependencies (dotnet restore + pnpm install + dotnet tool restore)")
      .argument("[target]", "frontend | backend (default: all)")
      .option("--frozen", "Frozen lockfile mode for CI (pnpm)")
      .action((target, opts) => restoreCommand(target, opts));

program.command("deps").description("Show dependency tree/list")
      .argument("[target]", "frontend | backend")
      .option("-m, --module <name>", "Specific module (backend)")
      .option("--tree", "Full dependency tree")
      .option("--json", "JSON output")
      .action((target, opts) => depsCommand(target, opts));

// ── Environment ──

const env = program.command("env").description("Environment configuration management");

env.command("init").description("Copy .env.example to .env")
      .option("--force", "Overwrite existing .env")
      .option("--dry-run", "Preview only")
      .action((opts) => envInitCommand(opts));

env.command("validate").description("Validate .env and appsettings.json required variables")
      .option("--backend", "Only check backend appsettings.json")
      .option("--json", "JSON output")
      .action((opts) => envValidateCommand(opts));

// ── Docker ──

const docker = program.command("docker").description("Docker compose management");

docker.command("up").description("Start Docker services")
      .argument("[services...]", "Specific services to start")
      .option("--monolith", "Use docker-compose.monolith.yml")
      .option("--observability", "Use docker-compose.observability.yml")
      .option("--monitoring", "Use docker-compose.monitoring.yml")
      .option("--all", "Merge all compose files")
      .option("-d, --detach", "Detached mode (default: true)")
      .option("-f, --file <path>", "Custom compose file")
      .option("--dry-run", "Show command only")
      .action((services, opts) => dockerUpCommand(services, opts));

docker.command("down").description("Stop Docker services")
      .option("--monolith", "docker-compose.monolith.yml")
      .option("--all", "All compose files")
      .option("-v, --volumes", "Also remove volumes")
      .option("--dry-run", "Preview")
      .action((opts) => dockerDownCommand(opts));

docker.command("build").description("Build Docker images")
      .argument("[service]", "Specific service to build")
      .option("--no-cache", "Force rebuild without cache")
      .option("--dry-run", "Show command only")
      .action((service, opts) => dockerBuildCommand(service, opts));

docker.command("logs").description("View Docker service logs")
      .argument("[service]", "Specific service")
      .option("-f, --follow", "Follow log output")
      .option("--tail <n>", "Last N lines")
      .action((service, opts) => dockerLogsCommand(service, opts));

docker.command("status").description("Show running containers and health")
      .option("--json", "JSON output")
      .action((opts) => dockerStatusCommand(opts));

// ── Extended DB Commands (added to existing 'db' group) ──

db.command("seed").description("Run database seeders")
      .option("-m, --module <name>", "Module-specific seeders only")
      .option("--dev", "Include DevSeeder (fake test data)")
      .option("--reset", "Truncate tables first, then seed")
      .option("--dry-run", "Preview which seeders would run")
      .action((opts) => dbSeedCommand(opts));

db.command("reset").description("Drop + recreate + migrate + seed (destructive)")
      .option("-m, --module <name>", "Single module")
      .option("--all", "All modules")
      .option("--confirm", "Skip confirmation prompt")
      .option("--dry-run", "Preview steps")
      .action((opts) => dbResetCommand(opts));

db.command("status").description("Show migration status per module")
      .option("-m, --module <name>", "Single module")
      .option("--all", "All modules")
      .option("--json", "JSON output")
      .action((opts) => dbStatusCommand(opts));

db.command("backup").description("Backup database")
      .option("-m, --module <name>", "Single module")
      .option("--all", "All modules")
      .option("-o, --output <dir>", "Output directory")
      .option("--dry-run", "Preview backup command")
      .action((opts) => dbBackupCommand(opts));

// ── Security ──

const secrets = program.command("secrets").description("Cryptographic secret management");

secrets.command("generate").description("Generate deployment secrets (JWT, AES)")
      .option("--jwt", "JWT secret only")
      .option("--aes", "AES key only")
      .option("--apply", "Write to appsettings.json")
      .option("--env", "Write to .env")
      .option("--dry-run", "Preview only")
      .action((opts) => secretsGenerateCommand(opts));

program.command("audit").description("Security vulnerability scan (pnpm audit + dotnet --vulnerable)")
      .argument("[target]", "frontend | backend (default: all)")
      .option("--json", "JSON output for CI")
      .option("--fix", "Auto-fix (frontend only)")
      .option("--dry-run", "Preview fixes")
      .action((target, opts) => auditCommand(target, opts));

// ── Code Generation (granular scaffolding) ──

program.command("new-event").description("Generate domain event + handler")
      .argument("<module>", "Module name")
      .argument("<event>", "Event name (e.g., UserCreated)")
      .option("-p, --properties <props>", 'Properties (e.g., "UserId:Guid,Email:string")')
      .option("--dry-run", "Preview files")
      .action((module, event, opts) => newEventCommand(module, event, opts));

program.command("new-spec").description("Generate Ardalis Specification")
      .argument("<module>", "Module name")
      .argument("<entity>", "Entity name")
      .option("--filter <filters>", 'Filters (e.g., "search,status,dateRange")')
      .option("--dry-run", "Preview files")
      .action((module, entity, opts) => newSpecCommand(module, entity, opts));

program.command("new-validator").description("Generate FluentValidation validator")
      .argument("<module>", "Module name")
      .argument("<command>", "Command name (e.g., CreateInvoice)")
      .option("-p, --properties <props>", 'Props (e.g., "Title:required:maxLength(200)")')
      .option("--dry-run", "Preview files")
      .action((module, command, opts) => newValidatorCommand(module, command, opts));

program.command("new-enum").description("Generate domain enum")
      .argument("<module>", "Module name")
      .argument("<name>", "Enum name (e.g., InvoiceStatus)")
      .argument("<values>", 'Values (e.g., "Draft,Sent,Paid,Cancelled")')
      .option("--dry-run", "Preview files")
      .action((module, name, values, opts) => newEnumCommand(module, name, values, opts));

program.command("new-middleware").description("Generate ASP.NET Core middleware")
      .argument("<name>", "Middleware name (e.g., IpWhitelist)")
      .option("--wire", "Auto-add to Program.cs pipeline")
      .option("--dry-run", "Preview files")
      .action((name, opts) => newMiddlewareCommand(name, opts));

program.command("new-hook").description("Generate React custom hook with TanStack Query")
      .argument("<module>", "Module name")
      .argument("<name>", "Hook name (e.g., useAnalytics)")
      .option("--dry-run", "Preview files")
      .action((module, name, opts) => newHookCommand(module, name, opts));

program.command("new-component").description("Generate React component")
      .argument("<module>", "Module name")
      .argument("<name>", "Component name (e.g., StatsCard)")
      .option("-t, --type <type>", "ui | view (default: ui)")
      .option("--dry-run", "Preview files")
      .action((module, name, opts) => newComponentCommand(module, name, opts));

program.command("new-page").description("Generate Next.js route page")
      .argument("<route>", "Route path (e.g., reports, settings/billing, invoices/[id])")
      .option("--permission <perm>", "Permission to add to PAGE_PERMISSIONS")
      .option("--dry-run", "Preview files")
      .action((route, opts) => newPageCommand(route, opts));

// ── Dev Tools ──

program.command("storybook").description("Component library (Storybook)")
      .option("--build", "Build static output")
      .option("--port <port>", "Custom port (default: 6006)")
      .action((opts) => storybookCommand(opts));

program.command("e2e").description("Run Playwright E2E tests")
      .argument("[suite]", "Specific test file/suite")
      .option("--headed", "Visible browser")
      .option("--ui", "Playwright UI mode")
      .option("--debug", "Step-by-step debug")
      .option("--update-snapshots", "Update visual baselines")
      .action((suite, opts) => e2eCommand(suite, opts));

// ── Release ──

program.command("release").description("Version bump + changelog + git tag")
      .argument("<type>", "patch | minor | major")
      .option("--tag", "Create git tag and push")
      .option("--changelog-only", "Generate CHANGELOG.md only")
      .option("--dry-run", "Preview changes")
      .action((type, opts) => releaseCommand(type, opts));

// ── Localization ──

const locale = program.command("locale").description("Localization management — add languages, sync keys, audit health");

locale.command("add").description("Scaffold a new language across all module locale files")
      .argument("<lang>", "Language code (e.g., fr, de, es, zh)")
      .option("--docs", "Also create docs 7-language locale files")
      .option("--dry-run", "Preview files that would be created without writing")
      .action((lang, opts) => localeAddCommand(lang, opts));

locale.command("sync").description("Sync missing AR keys (delegates to validate-locales --fix)")
      .option("--docs", "Also sync docs 7-language files")
      .option("-m, --module <name>", "Sync specific module only")
      .option("--dry-run", "Preview what would be added without writing")
      .action((opts) => localeSyncCommand(opts));

locale.command("stats").description("Show locale health dashboard: key counts, parity %, per-module breakdown")
      .option("-m, --module <name>", "Filter to specific module")
      .option("--json", "Machine-readable JSON output")
      .action((opts) => localeStatsCommand(opts));

locale.command("fix-undefined").description("Scaffold undefined keys (used in code, missing from all locales) into EN files with [TODO] placeholder")
      .option("-m, --module <name>", "Fix specific module only")
      .option("--dry-run", "Preview what would be scaffolded without writing")
      .action((opts) => localeFixUndefinedCommand(opts));

locale.command("export").description("Export the full locale audit report to a JSON file")
      .option("-o, --output <path>", "Output file path (default: ./locale-audit.json)")
      .option("-m, --module <name>", "Export specific module only")
      .action((opts) => localeExportCommand(opts));

// ── Monitoring ──

program.command("health").description("Check application health endpoints")
      .argument("[url]", "Base URL (default: http://localhost:5000)")
      .option("--ready", "Check /health/ready (readiness probe)")
      .option("--watch", "Poll every 5s with live status")
      .option("--json", "JSON output")
      .action((url, opts) => healthCommand(url, opts));

program.command("logs").description("Tail application logs")
      .argument("<source>", "backend | docker")
      .argument("[service]", "Docker service name")
      .option("--level <level>", "Filter by log level (Error, Warning, etc.)")
      .option("--since <duration>", "Time filter (e.g., 1h, 30m)")
      .option("--json", "Raw structured JSON")
      .action((source, service, opts) => logsCommand(source, service, opts));

// ── Studio ──

registerStudioCommand(program);

// ══════════════════════════════════════════════════════
// NEW v3.5 Commands (47 total)
// ══════════════════════════════════════════════════════

// ── Extended Scaffolding Generators ──

program.command("new-dto").description("Generate Request/Response DTOs for an entity")
      .argument("<module>", "Module name")
      .argument("<entity>", "Entity name")
      .option("-p, --properties <props>", "Comma-separated Name:Type pairs")
      .option("--dry-run", "Preview files")
      .action((mod, entity, opts) => newDtoCommand(mod, entity, opts));

program.command("new-mapper").description("Generate AutoMapper profile for an entity")
      .argument("<module>", "Module name")
      .argument("<entity>", "Entity name")
      .option("--dry-run", "Preview files")
      .action((mod, entity, opts) => newMapperCommand(mod, entity, opts));

program.command("new-repository").description("Generate repository interface + implementation")
      .argument("<module>", "Module name")
      .argument("<entity>", "Entity name")
      .option("--dry-run", "Preview files")
      .action((mod, entity, opts) => newRepositoryCommand(mod, entity, opts));

program.command("new-service").description("Generate application service class")
      .argument("<module>", "Module name")
      .argument("<name>", "Service name")
      .option("--dry-run", "Preview files")
      .action((mod, name, opts) => newServiceCommand(mod, name, opts));

program.command("new-seeder").description("Generate database seeder class")
      .argument("<module>", "Module name")
      .argument("<name>", "Seeder name")
      .option("--dry-run", "Preview files")
      .action((mod, name, opts) => newSeederCommand(mod, name, opts));

program.command("new-test").description("Generate unit test class with xUnit + Moq")
      .argument("<module>", "Module name")
      .argument("<entity>", "Entity name")
      .option("-t, --type <type>", "Test type: unit | integration", "unit")
      .option("--dry-run", "Preview files")
      .action((mod, entity, opts) => newTestCommand(mod, entity, opts));

program.command("new-controller").description("Generate CRUD controller")
      .argument("<module>", "Module name")
      .argument("<entity>", "Entity name")
      .option("--dry-run", "Preview files")
      .action((mod, entity, opts) => newControllerCommand(mod, entity, opts));

program.command("new-job").description("Generate background job class")
      .argument("<module>", "Module name")
      .argument("<name>", "Job name")
      .option("-s, --schedule <cron>", "Cron schedule", "0 3 * * *")
      .option("--dry-run", "Preview files")
      .action((mod, name, opts) => newJobCommand(mod, name, opts));

program.command("new-integration-test").description("Generate integration test project")
      .argument("<module>", "Module name")
      .option("--dry-run", "Preview files")
      .action((mod, opts) => newIntegrationTestCommand(mod, opts));

// ── Architecture Intelligence ──

program.command("graph").description("Module dependency graph visualization")
      .option("--format <format>", "Output format: mermaid | json", "mermaid")
      .option("--json", "JSON output")
      .action((opts) => graphCommand(opts));

program.command("stats").description("Codebase metrics dashboard")
      .option("--json", "JSON output")
      .action((opts) => statsCommand(opts));

program.command("diff").description("Show module changes since a reference")
      .argument("<module>", "Module name")
      .option("--since <ref>", "Git reference (tag, branch, commit)", "HEAD~10")
      .action((mod, opts) => diffCommand(mod, opts));

program.command("inspect").description("Deep module inspection")
      .argument("<module>", "Module name")
      .action((mod) => inspectCommand(mod));

program.command("unused").description("Dead code detection")
      .option("-t, --type <type>", "What to scan: permissions | endpoints | imports", "permissions")
      .option("-m, --module <name>", "Specific module")
      .action((opts) => unusedCommand(opts));

program.command("complexity").description("Cyclomatic complexity report")
      .option("-m, --module <name>", "Specific module")
      .action((opts) => complexityCommand(opts));

program.command("coverage").description("Merge coverage reports")
      .command("merge")
      .option("-o, --output <path>", "Output directory")
      .action((opts) => coverageMergeCommand(opts));

program.command("arch-check").description("Scan codebase for architecture compliance violations")
      .option("--target <target>", "Scan target: all, frontend, backend", "all")
      .option("--depth <depth>", "Scan depth: quick, standard, deep", "deep")
      .option("-m, --module <modules...>", "Scan specific module(s)")
      .option("--exclude <modules...>", "Exclude module(s) from scan")
      .option("--rules <rules...>", "Run specific rule IDs only (e.g., FE-001 BE-007)")
      .option("--export <format>", "Export report: docx, html, json")
      .option("-o, --output <path>", "Export output directory", "./reports")
      .option("--json", "Output raw JSON to stdout")
      .action(async (opts) => {
            await archCheckCommand(opts);
      });

program.command("config").description("Configuration management")
      .command("show")
      .option("--resolved", "Show resolved values")
      .option("--json", "JSON output")
      .action((opts) => configShowCommand(opts));

// ── Extended Database Commands ──

const dbExt = program.commands.find(c => c.name() === "db");
if (dbExt) {
  dbExt.command("compare").description("Compare database schemas")
        .argument("<source>", "Source environment")
        .argument("<target>", "Target environment")
        .option("-m, --module <name>", "Specific module")
        .action((src, tgt, opts) => dbCompareCommand(src, tgt, opts));

  dbExt.command("snapshot").description("Point-in-time database backup")
        .option("-m, --module <name>", "Specific module")
        .action((opts) => dbSnapshotCommand(opts));

  dbExt.command("history").description("Migration history timeline")
        .option("-m, --module <name>", "Specific module")
        .action((opts) => dbHistoryCommand(opts));

  dbExt.command("generate-seed").description("Generate seeder from current data")
        .argument("<module>", "Module name")
        .argument("<entity>", "Entity name")
        .option("--dry-run", "Preview files")
        .action((mod, entity, opts) => dbGenerateSeedCommand(mod, entity, opts));

  dbExt.command("anonymize").description("Scramble PII data in local database")
        .option("-m, --module <name>", "Specific module")
        .option("--dry-run", "Preview changes")
        .action((opts) => dbAnonymizeCommand(opts));

  dbExt.command("export").description("Export module data as SQL/JSON")
        .option("-m, --module <name>", "Specific module")
        .option("--format <format>", "Format: sql | json", "json")
        .option("-o, --output <path>", "Output directory")
        .action((opts) => dbExportCommand(opts));

  dbExt.command("import").description("Import data from SQL/JSON file")
        .argument("<file>", "File to import")
        .option("-m, --module <name>", "Target module")
        .action((file, opts) => dbImportCommand(file, opts));
}

// ── Quality & DevOps ──

program.command("benchmark").description("HTTP load test")
      .argument("<url>", "Target URL")
      .option("--rps <n>", "Requests per second", "50")
      .option("--duration <dur>", "Duration", "10s")
      .action((url, opts) => benchmarkCommand(url, opts));

program.command("changelog").description("Generate CHANGELOG from git commits")
      .option("--since <ref>", "Git reference", "HEAD~50")
      .option("-o, --output <path>", "Output file")
      .action((opts) => changelogCommand(opts));

program.command("publish").description("Build + package for deployment")
      .option("-t, --target <target>", "Target: docker | zip | azure", "docker")
      .option("--tag", "Tag git release")
      .action((opts) => publishCommand(opts));

program.command("init-contributor").description("Setup new contributor environment")
      .action(() => initContributorCommand());

program.command("report").description("Generate platform health report")
      .option("--format <format>", "Format: text | json | html", "text")
      .option("-o, --output <path>", "Output file")
      .action((opts) => reportCommand(opts));

program.command("ci-pipeline").description("Generate CI/CD pipeline config")
      .option("-p, --provider <provider>", "Provider: github | gitlab | azure", "github")
      .action((opts) => ciPipelineCommand(opts));

program.command("upgrade").description("Rebuild CLI from latest source")
      .action(() => upgradeCommand());

// ── Enterprise: Tenants ──

const tenant = program.command("tenant").description("Multi-tenant management");

tenant.command("list").description("List all tenants")
      .option("--json", "JSON output")
      .action((opts) => tenantListCommand(opts));

tenant.command("clone").description("Deep clone a tenant for debugging")
      .argument("<id>", "Tenant ID")
      .option("--target <env>", "Target environment", "dev")
      .action((id, opts) => tenantCloneCommand(id, opts));

tenant.command("export").description("Export tenant-scoped data")
      .argument("<id>", "Tenant ID")
      .option("--format <format>", "Format: json | sql", "json")
      .option("-o, --output <path>", "Output file")
      .action((id, opts) => tenantExportCommand(id, opts));

// ── Enterprise: Cache ──

const cache = program.command("cache").description("Redis cache management");

cache.command("flush").description("Flush cache keys")
      .option("--tenant <id>", "Tenant-specific flush")
      .option("--prefix <key>", "Key prefix to flush")
      .option("--all", "Flush entire cache")
      .action((opts) => cacheFlushCommand(opts));

cache.command("stats").description("Redis memory and key statistics")
      .action(() => cacheStatsCommand());

// ── Enterprise: Webhooks & Features ──

program.command("webhook").description("Webhook management")
      .command("test")
      .argument("<event-type>", "Event type to dispatch")
      .option("--url <url>", "Target webhook URL")
      .action((eventType, opts) => webhookTestCommand(eventType, opts));

const feature = program.command("feature").description("Feature flag management");

feature.command("toggle").description("Enable/disable a feature")
      .argument("<feature>", "Feature name")
      .option("--tenant <id>", "Tenant-specific")
      .option("--enable", "Enable the feature")
      .option("--disable", "Disable the feature")
      .option("--value <val>", "Set specific value")
      .action((feat, opts) => featureToggleCommand(feat, opts));

feature.command("list").description("List all features")
      .option("--tenant <id>", "Tenant-specific")
      .option("--json", "JSON output")
      .action((opts) => featureListCommand(opts));

// ── DX Shortcuts ──

program.command("search").description("Full-text search across codebase")
      .argument("<query>", "Search query")
      .option("--scope <scope>", "Scope: backend | frontend | all", "all")
      .option("--max <n>", "Max results", "25")
      .action((query, opts) => searchCommand(query, opts));

program.command("open").description("Quick navigation shortcuts")
      .argument("<target>", "Target: studio | swagger | frontend | dashboard | <module>")
      .action((target) => openCommand(target));

program.command("trace").description("OpenTelemetry trace viewer")
      .option("-p, --port <port>", "Port", "5001")
      .action((opts) => traceCommand(opts));

program.command("scaffold").description("Full entity scaffold")
      .command("full")
      .argument("<module>", "Module name")
      .argument("<entity>", "Entity name")
      .option("-p, --properties <props>", "Comma-separated Name:Type pairs")
      .option("--dry-run", "Preview files")
      .action((mod, entity, opts) => scaffoldFullCommand(mod, entity, opts));

// ── Security & Compliance ──

program.command("license").description("License management")
      .command("check")
      .action(() => licenseCheckCommand());

program.command("secret-scan").description("Scan for accidentally committed secrets")
      .action(() => secretScanCommand());

program.command("cors").description("CORS configuration")
      .command("check")
      .option("--url <url>", "Target URL")
      .action((opts) => corsCheckCommand(opts));

program.command("permissions").description("Permission management")
      .command("audit")
      .option("-m, --module <name>", "Specific module")
      .action((opts) => permissionsAuditCommand(opts));

program.parse();
