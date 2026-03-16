#!/usr/bin/env node

/**
 * NEXORA CLI — Production-Quality Code Generation
 *
 * Commands:
 *   new-module <name>            Full-stack module scaffolding (backend + frontend)
 *   new-feature <module> <entity>  Generate CRUD entity with all files
 *   sync-api <url>               Generate frontend proxies from Swagger
 *   remove-module [name]         Remove a module and undo all auto-wiring
 *   remove-feature <module> [entity] Remove a CRUD entity from a module
 *   add-bg-service <module>      Add soft-delete cleanup background service
 *   remove-bg-service <module>   Remove background service from a module
 */

import { join } from "path";
import { Command } from "commander";
import chalk from "chalk";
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

const program = new Command();

program
      .name("nexora")
      .description(
            chalk.bold("🚀 NEXORA CLI") +
            " — Production-quality code generation for the NEXORA platform"
      )
      .version("1.6.0");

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
      .option("--dry-run", "Preview files without creating them")
      .action(async (name: string, opts: Record<string, unknown>) => {
            await newModuleCommand(name, {
                  backendOnly: opts.backendOnly as boolean | undefined,
                  frontendOnly: opts.frontendOnly as boolean | undefined,
                  noCache: opts.cache === false,
                  noCleanerBgService: opts.cleanerBgService === false,
                  entity: opts.entity as string | undefined,
                  withNoEntity: opts.withNoEntity as boolean | undefined,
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
            "What to start: frontend | backend (default: frontend)",
            "frontend"
      )
      .action(async (target: string) => {
            const { execSync } = await import("child_process");
            const { loadConfig } = await import("../src/config/nexora-config.js");
            const config = loadConfig();

            try {
                  if (target === "frontend") {
                        console.log(`\n🚀 Starting frontend dev server...\n`);
                        execSync("pnpm dev", { cwd: config.paths.frontend.root, stdio: "inherit" });
                  } else if (target === "backend") {
                        console.log(`\n🚀 Starting backend...\n`);
                        execSync("dotnet run", { cwd: config.paths.backend.root, stdio: "inherit" });
                  } else {
                        console.error(`❌ Unknown target "${target}". Use: frontend | backend`);
                        process.exit(1);
                  }
            } catch {
                  // Dev servers exit with non-zero on Ctrl+C, that's fine
            }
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

program.parse();
