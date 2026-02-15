/**
 * add-bg-service Command
 *
 * Adds a soft-delete cleanup background service to an existing module.
 *
 * Usage:
 *   nexora add-bg-service Products
 *   nexora add-bg-service Products --dry-run
 */

import { join } from "path";
import { existsSync, writeFileSync, readFileSync, mkdirSync } from "fs";
import { loadConfig } from "../config/nexora-config.js";
import { createNamingContext, type NamingContext } from "../utils/naming.js";
import { readFile, createFile, normalizeEndings } from "../utils/file-ops.js";
import { renderTemplate } from "../utils/template-engine.js";
import { log } from "../utils/logger.js";

export interface AddBgServiceOptions {
      dryRun?: boolean;
}

export async function addBgServiceCommand(
      moduleName: string,
      options: AddBgServiceOptions
): Promise<void> {
      const config = loadConfig();
      const naming = createNamingContext(moduleName);
      const dryRun = options.dryRun === true;

      log.header(`Add Background Service: ${naming.name}`);

      // ─── Validate module exists ──────────────────────────────
      const moduleDir = join(config.paths.backend.modulesDir, naming.name);
      if (!existsSync(moduleDir)) {
            log.error(`Module "${naming.name}" not found at ${moduleDir}`);
            process.exit(1);
      }

      const infraDir = join(moduleDir, `${naming.name}.Infrastructure`);
      if (!existsSync(infraDir)) {
            log.error(`Infrastructure project not found at ${infraDir}`);
            process.exit(1);
      }

      // ─── Check if bg service already exists ───────────────────
      const bgJobsDir = join(infraDir, "BackgroundJobs");
      const jobFileName = `${naming.name}SoftDeleteCleanupJob.cs`;
      const jobFilePath = join(bgJobsDir, jobFileName);

      if (existsSync(jobFilePath)) {
            log.warn(`Background service already exists: ${jobFilePath}`);
            log.info("Nothing to do.");
            return;
      }

      let createdCount = 0;
      let modifiedCount = 0;

      // ─── 1. Create the cleanup job file ────────────────────────
      if (dryRun) {
            log.dryRun(jobFilePath);
      } else {
            const templateContext = {
                  module: naming,
                  targetFramework: config.defaults.targetFramework,
            };
            const content = renderTemplate(
                  config.paths.cli.templatesDir,
                  "backend/module/SoftDeleteCleanupJob.cs.hbs",
                  templateContext
            );
            const normalized = normalizeEndings(content, true); // CRLF for C#

            if (!existsSync(bgJobsDir)) {
                  mkdirSync(bgJobsDir, { recursive: true });
            }
            createFile(jobFilePath, normalized);
            log.created(jobFilePath);
            createdCount++;
      }

      // ─── 2. Wire into DependencyInjection.cs ────────────────────
      const diPath = join(infraDir, "DependencyInjection.cs");
      if (existsSync(diPath)) {
            if (dryRun) {
                  log.dryRun(`MODIFY ${diPath}`);
            } else {
                  try {
                        wireDependencyInjection(diPath, naming);
                        log.modified("DependencyInjection.cs (added bg service registration)");
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify DependencyInjection.cs: ${(e as Error).message}`);
                  }
            }
      } else {
            log.warn("DependencyInjection.cs not found — skipping DI wiring");
      }

      // ─── 3. Wire into BackgroundJobsConfiguration.cs ─────────────
      const bgConfigPath = join(
            config.paths.backend.hostDir, "Extensions", "BackgroundJobsConfiguration.cs"
      );
      if (existsSync(bgConfigPath)) {
            if (dryRun) {
                  log.dryRun(`MODIFY ${bgConfigPath}`);
            } else {
                  try {
                        wireBackgroundJobsConfig(bgConfigPath, naming);
                        log.modified("BackgroundJobsConfiguration.cs (added cleanup job)");
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify BackgroundJobsConfiguration.cs: ${(e as Error).message}`);
                  }
            }
      } else {
            log.warn("BackgroundJobsConfiguration.cs not found — skipping");
      }

      // ─── Summary ─────────────────────────────────────────────
      if (dryRun) {
            log.info("\nDry run complete — no files were changed.");
      } else {
            log.summary(`Background service added to "${naming.name}"!`, [
                  { label: "Files created", value: createdCount },
                  { label: "Files modified", value: modifiedCount },
            ]);
      }
}

// ─── Helpers ──────────────────────────────────────────────────

/**
 * Wire the bg service into the module's DependencyInjection.cs
 *
 * Adds:
 * 1. using {Module}.Infrastructure.BackgroundJobs;
 * 2. services.AddScoped<{Module}SoftDeleteCleanupJob>();
 */
function wireDependencyInjection(diPath: string, naming: NamingContext): void {
      let content = readFile(diPath);
      const jobType = `${naming.name}SoftDeleteCleanupJob`;
      const usingLine = `using ${naming.name}.Infrastructure.BackgroundJobs;`;

      // Skip if already wired
      if (content.includes(jobType)) return;

      // 1. Add using statement
      if (!content.includes(usingLine)) {
            // Insert after the last "using" line before "namespace"
            const namespaceIdx = content.indexOf("namespace ");
            if (namespaceIdx !== -1) {
                  const beforeNamespace = content.slice(0, namespaceIdx);
                  const lastUsing = beforeNamespace.lastIndexOf("using ");
                  if (lastUsing !== -1) {
                        const endOfLine = content.indexOf("\n", lastUsing);
                        if (endOfLine !== -1) {
                              content = content.slice(0, endOfLine + 1) + usingLine + "\r\n" + content.slice(endOfLine + 1);
                        }
                  }
            }
      }

      // 2. Add services.AddScoped<{Module}SoftDeleteCleanupJob>() registration
      //    Insert before "// Register module in the Module Registry" or before "return services;"
      const registryMarker = "// Register module in the Module Registry";
      const returnMarker = "return services;";
      const insertMarker = content.includes(registryMarker)
            ? registryMarker
            : returnMarker;

      const insertIdx = content.indexOf(insertMarker);
      if (insertIdx !== -1) {
            // Find the indentation of the marker line
            const lineStart = content.lastIndexOf("\n", insertIdx) + 1;
            const indent = content.slice(lineStart, insertIdx).replace(/\S.*/g, "");

            const scopedLine =
                  `${indent}// Register soft-delete cleanup background job\r\n` +
                  `${indent}services.AddScoped<${jobType}>();\r\n\r\n`;

            content = content.slice(0, insertIdx) + scopedLine + content.slice(insertIdx);
      }

      writeFileSync(diPath, content, "utf-8");
}

/**
 * Wire the cleanup job into BackgroundJobsConfiguration.cs
 *
 * Adds:
 * 1. DI registration in AddBackgroundJobsConfiguration()
 * 2. Recurring job scheduling in RegisterRecurringJobs()
 * 3. Using statement for the module's BackgroundJobs namespace
 */
function wireBackgroundJobsConfig(bgConfigPath: string, naming: NamingContext): void {
      let content = readFile(bgConfigPath);
      const jobType = `${naming.name}.Infrastructure.BackgroundJobs.${naming.name}SoftDeleteCleanupJob`;

      // Skip if already wired
      if (content.includes(jobType)) return;

      // 1. Add DI registration: services.AddScoped<ModuleSoftDeleteCleanupJob>()
      //    Insert before "} // Close if (settings.UseHangfire)"
      const closeHangfireMarker = "} // Close if (settings.UseHangfire)";
      const closeIdx = content.indexOf(closeHangfireMarker);
      if (closeIdx !== -1) {
            const diBlock =
                  `\r\n            // Register ${naming.name} cleanup job when module is loaded\r\n` +
                  `            {\r\n` +
                  `                var ${naming.camelName}Loaded = string.IsNullOrEmpty(moduleName)\r\n` +
                  `                    || moduleName.Equals("${naming.name}", StringComparison.OrdinalIgnoreCase);\r\n` +
                  `                if (${naming.camelName}Loaded)\r\n` +
                  `                {\r\n` +
                  `                    services.AddScoped<${jobType}>();\r\n` +
                  `                }\r\n` +
                  `            }\r\n`;

            content = content.slice(0, closeIdx) + diBlock + "        " + content.slice(closeIdx);
      }

      // 2. Add recurring job scheduling in RegisterRecurringJobs
      const registerMethodMarker = "public static void RegisterRecurringJobs(";
      const registerIdx = content.indexOf(registerMethodMarker);
      if (registerIdx !== -1) {
            const scheduleBlock =
                  `\r\n        // Register ${naming.name} cleanup job\r\n` +
                  `        {\r\n` +
                  `            var ${naming.camelName}Loaded = string.IsNullOrEmpty(moduleName)\r\n` +
                  `                || moduleName.Equals("${naming.name}", StringComparison.OrdinalIgnoreCase);\r\n` +
                  `            if (${naming.camelName}Loaded)\r\n` +
                  `            {\r\n` +
                  `                RecurringJob.AddOrUpdate<${jobType}>(\r\n` +
                  `                    "${naming.kebabName}-soft-delete-cleanup",\r\n` +
                  `                    job => job.ExecuteAsync(CancellationToken.None),\r\n` +
                  `                    cleanupOptions.CronExpression,\r\n` +
                  `                    new RecurringJobOptions\r\n` +
                  `                    {\r\n` +
                  `                        TimeZone = TimeZoneInfo.Local,\r\n` +
                  `                        MisfireHandling = MisfireHandlingMode.Relaxed,\r\n` +
                  `                    }\r\n` +
                  `                );\r\n` +
                  `            }\r\n` +
                  `        }\r\n`;

            // Find the closing brace of RegisterRecurringJobs
            const nextMethodMarker = "public static IApplicationBuilder UseBackgroundJobsConfiguration(";
            const nextMethodIdx = content.indexOf(nextMethodMarker, registerIdx);
            if (nextMethodIdx !== -1) {
                  const methodCloseIdx = content.lastIndexOf("    }", nextMethodIdx);
                  if (methodCloseIdx !== -1 && methodCloseIdx > registerIdx) {
                        content = content.slice(0, methodCloseIdx) + scheduleBlock + content.slice(methodCloseIdx);
                  }
            }
      }

      writeFileSync(bgConfigPath, content, "utf-8");
}
