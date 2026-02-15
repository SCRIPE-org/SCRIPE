#!/usr/bin/env node

/**
 * NEXORA CLI — Production-Quality Code Generation
 *
 * Commands:
 *   new-module <name>            Full-stack module scaffolding (backend + frontend)
 *   new-feature <module> <entity>  Generate CRUD entity with all files
 *   sync-api <url>               Generate frontend proxies from Swagger
 */

import { Command } from "commander";
import chalk from "chalk";
import { newModuleCommand } from "../src/commands/new-module.js";
import { newFeatureCommand } from "../src/commands/new-feature.js";
import { syncApiCommand } from "../src/commands/sync-api.js";

const program = new Command();

program
      .name("nexora")
      .description(
            chalk.bold("🚀 NEXORA CLI") +
            " — Production-quality code generation for the NEXORA platform"
      )
      .version("1.1.0");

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
      .option("--no-audit", "Skip audit logging integration (default: auditable)")
      .option("--no-notification", "Skip notification integration (default: notifiable)")
      .option("--no-cache", "Skip cache integration on queries/commands (default: cacheable)")
      .option("--dry-run", "Preview files without creating them")
      .action(async (name: string, opts: Record<string, unknown>) => {
            await newModuleCommand(name, {
                  backendOnly: opts.backendOnly as boolean | undefined,
                  frontendOnly: opts.frontendOnly as boolean | undefined,
                  noAudit: opts.audit === false,
                  noNotification: opts.notification === false,
                  noCache: opts.cache === false,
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
      .option("--no-audit", "Skip audit logging integration (default: auditable)")
      .option("--no-notification", "Skip notification integration (default: notifiable)")
      .option("--no-cache", "Skip cache integration on queries/commands (default: cacheable)")
      .option("--dry-run", "Preview files without creating them")
      .action(
            async (
                  module: string,
                  entity: string,
                  opts: Record<string, unknown>
            ) => {
                  await newFeatureCommand(module, entity, {
                        ...opts,
                        noAudit: opts.audit === false,
                        noNotification: opts.notification === false,
                        noCache: opts.cache === false,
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

program.parse();
