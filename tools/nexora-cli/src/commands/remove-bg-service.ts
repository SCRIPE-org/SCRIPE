/**
 * remove-bg-service Command
 *
 * Removes the soft-delete cleanup background service from an existing module.
 *
 * Usage:
 *   nexora remove-bg-service Products
 *   nexora remove-bg-service Products --dry-run
 *   nexora remove-bg-service Products --confirm   # Skip confirmation prompt
 */

import { join } from "path";
import { existsSync, writeFileSync, rmSync } from "fs";
import { loadConfig } from "../config/nexora-config.js";
import { createNamingContext, type NamingContext } from "../utils/naming.js";
import { readFile } from "../utils/file-ops.js";
import { log } from "../utils/logger.js";
import * as readline from "readline";

export interface RemoveBgServiceOptions {
      dryRun?: boolean;
      confirm?: boolean;
}

export async function removeBgServiceCommand(
      moduleName: string,
      options: RemoveBgServiceOptions
): Promise<void> {
      const config = loadConfig();
      const naming = createNamingContext(moduleName);
      const dryRun = options.dryRun === true;

      log.header(`Remove Background Service: ${naming.name}`);

      // ─── Validate module exists ──────────────────────────────
      const moduleDir = join(config.paths.backend.modulesDir, naming.name);
      if (!existsSync(moduleDir)) {
            log.error(`Module "${naming.name}" not found at ${moduleDir}`);
            process.exit(1);
      }

      const infraDir = join(moduleDir, `${naming.name}.Infrastructure`);
      const bgJobsDir = join(infraDir, "BackgroundJobs");
      const jobFileName = `${naming.name}SoftDeleteCleanupJob.cs`;
      const jobFilePath = join(bgJobsDir, jobFileName);

      if (!existsSync(jobFilePath)) {
            log.warn(`No background service found for module "${naming.name}"`);
            log.info("Nothing to do.");
            return;
      }

      // ─── Confirmation prompt ──────────────────────────────────
      if (!dryRun && !options.confirm) {
            log.warn(`This will remove the background service from "${naming.name}".`);
            log.info("Files that will be deleted:");
            log.info(`  - ${bgJobsDir}/`);
            log.info("Files that will be modified:");
            log.info("  - DependencyInjection.cs");
            log.info("  - BackgroundJobsConfiguration.cs");
            log.blank();

            const confirmed = await askConfirmation(
                  `Remove background service from "${naming.name}"? (y/N) `
            );
            if (!confirmed) {
                  log.info("Aborted.");
                  return;
            }
      }

      let deletedCount = 0;
      let modifiedCount = 0;

      // ─── 1. Delete BackgroundJobs directory ─────────────────────
      if (dryRun) {
            log.dryRun(`DELETE ${bgJobsDir}/`);
      } else {
            try {
                  rmSync(bgJobsDir, { recursive: true, force: true });
                  log.success(`Deleted ${bgJobsDir}/`);
                  deletedCount++;
            } catch (e) {
                  log.warn(`Could not delete BackgroundJobs directory: ${(e as Error).message}`);
            }
      }

      // ─── 2. Unwire from DependencyInjection.cs ──────────────────
      const diPath = join(infraDir, "DependencyInjection.cs");
      if (existsSync(diPath)) {
            if (dryRun) {
                  log.dryRun(`MODIFY ${diPath}`);
            } else {
                  try {
                        unwireDependencyInjection(diPath, naming);
                        log.modified("DependencyInjection.cs (removed bg service registration)");
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify DependencyInjection.cs: ${(e as Error).message}`);
                  }
            }
      }

      // ─── 3. Unwire from BackgroundJobsConfiguration.cs ───────────
      const bgConfigPath = join(
            config.paths.backend.hostDir, "Extensions", "BackgroundJobsConfiguration.cs"
      );
      if (existsSync(bgConfigPath)) {
            if (dryRun) {
                  log.dryRun(`MODIFY ${bgConfigPath}`);
            } else {
                  try {
                        unwireBackgroundJobsConfig(bgConfigPath, naming);
                        log.modified("BackgroundJobsConfiguration.cs (removed cleanup job)");
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify BackgroundJobsConfiguration.cs: ${(e as Error).message}`);
                  }
            }
      }

      // ─── Summary ─────────────────────────────────────────────
      if (dryRun) {
            log.info("\nDry run complete — no files were changed.");
      } else {
            log.summary(`Background service removed from "${naming.name}"!`, [
                  { label: "Directories deleted", value: deletedCount },
                  { label: "Files modified", value: modifiedCount },
            ]);
      }
}

// ─── Helpers ──────────────────────────────────────────────────

function askConfirmation(prompt: string): Promise<boolean> {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      return new Promise((resolve) => {
            rl.question(prompt, (answer) => {
                  rl.close();
                  resolve(answer.toLowerCase() === "y" || answer.toLowerCase() === "yes");
            });
      });
}

/**
 * Remove bg service registration from the module's DependencyInjection.cs
 *
 * Removes:
 * 1. using {Module}.Infrastructure.BackgroundJobs;
 * 2. services.AddScoped<{Module}SoftDeleteCleanupJob>(); + its comment
 */
function unwireDependencyInjection(diPath: string, naming: NamingContext): void {
      let content = readFile(diPath);
      const jobType = `${naming.name}SoftDeleteCleanupJob`;

      // Remove using statement
      const usingPattern = new RegExp(
            `\\r?\\nusing ${naming.name}\\.Infrastructure\\.BackgroundJobs;`, ""
      );
      content = content.replace(usingPattern, "");

      // Remove the AddScoped line and its comment
      // Pattern: comment line + services.AddScoped<...>(); line
      const scopedPattern = new RegExp(
            `\\r?\\n\\s*// Register soft-delete cleanup background job\\r?\\n` +
            `\\s*services\\.AddScoped<${jobType}>\\(\\);\\r?\\n?`,
            ""
      );
      content = content.replace(scopedPattern, "\r\n");

      // Clean up any resulting double blank lines
      content = content.replace(/(\r?\n){3,}/g, "\r\n\r\n");

      writeFileSync(diPath, content, "utf-8");
}

/**
 * Remove the cleanup job wiring from BackgroundJobsConfiguration.cs
 *
 * Removes:
 * 1. DI registration block (services.AddScoped<...>)
 * 2. Recurring job scheduling block (RecurringJob.AddOrUpdate<...>)
 */
function unwireBackgroundJobsConfig(bgConfigPath: string, naming: NamingContext): void {
      let content = readFile(bgConfigPath);
      const jobType = `${naming.name}.Infrastructure.BackgroundJobs.${naming.name}SoftDeleteCleanupJob`;

      if (!content.includes(jobType)) return;

      // Remove the DI registration block
      // Pattern: "// Register {Module} cleanup job when module is loaded" ... closing "}"
      const diBlockPattern = new RegExp(
            `\\r?\\n\\s*// Register ${naming.name} cleanup job when module is loaded\\r?\\n` +
            `[\\s\\S]*?services\\.AddScoped<${escapeRegex(jobType)}>\\(\\);[\\s\\S]*?\\}\\r?\\n\\s*\\}\\r?\\n`,
            ""
      );
      content = content.replace(diBlockPattern, "\r\n");

      // Remove the recurring job scheduling block
      // Pattern: "// Register {Module} cleanup job" ... closing "}"
      const scheduleBlockPattern = new RegExp(
            `\\r?\\n\\s*// Register ${naming.name} cleanup job\\r?\\n` +
            `[\\s\\S]*?RecurringJob\\.AddOrUpdate<${escapeRegex(jobType)}>[\\s\\S]*?\\}\\r?\\n\\s*\\}\\r?\\n`,
            ""
      );
      content = content.replace(scheduleBlockPattern, "\r\n");

      // Clean up double blank lines
      content = content.replace(/(\r?\n){3,}/g, "\r\n\r\n");

      writeFileSync(bgConfigPath, content, "utf-8");
}

/** Escape special regex characters in a string */
function escapeRegex(str: string): string {
      return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
