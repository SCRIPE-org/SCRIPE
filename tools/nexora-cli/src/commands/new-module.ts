/**
 * new-module Command
 *
 * Orchestrates backend + frontend module generation.
 *
 * Usage:
 *   nexora new-module Products
 *   nexora new-module Products --backend-only
 *   nexora new-module Products --frontend-only
 *   nexora new-module Products --dry-run
 */

import { loadConfig } from "../config/nexora-config.js";
import { generateBackendModule } from "../generators/backend/module-generator.js";
import { generateFrontendModule } from "../generators/frontend/module-generator.js";
import { log } from "../utils/logger.js";
import { toPascalCase } from "../utils/naming.js";

interface NewModuleOptions {
      backendOnly?: boolean;
      frontendOnly?: boolean;
      noCache?: boolean;
      noCleanerBgService?: boolean;
      entity?: string;
      withNoEntity?: boolean;
      withWebhooks?: boolean;
      dryRun?: boolean;
}

export async function newModuleCommand(
      name: string,
      options: NewModuleOptions
): Promise<void> {
      const moduleName = toPascalCase(name);
      const config = loadConfig();

      log.header(`NEXORA CLI — New Module: ${moduleName}`);

      if (options.dryRun) {
            log.info("DRY RUN — no files will be created or modified");
            log.blank();
      }

      let backendCount = 0;
      let frontendCount = 0;
      let modifiedCount = 0;

      // ─── Backend ───────────────────────────────────────────────
      if (!options.frontendOnly) {
            try {
                  const cacheable = !options.noCache;
                  const cleanerBgService = !options.noCleanerBgService;
                  const result = await generateBackendModule(moduleName, config, options.dryRun, {
                        cacheable,
                        cleanerBgService,
                        entityName: options.entity,
                        withNoEntity: options.withNoEntity,
                        withWebhooks: options.withWebhooks,
                  });
                  backendCount = result.filesCreated.length;
                  modifiedCount += result.filesModified.length;
            } catch (error) {
                  log.error(`Backend generation failed: ${(error as Error).message}`);
                  process.exit(1);
            }
      }

      // ─── Frontend ──────────────────────────────────────────────
      if (!options.backendOnly) {
            try {
                  const result = await generateFrontendModule(moduleName, config, options.dryRun);
                  frontendCount = result.filesCreated.length;
                  modifiedCount += result.filesModified.length;
            } catch (error) {
                  log.error(`Frontend generation failed: ${(error as Error).message}`);
                  process.exit(1);
            }
      }

      // ─── Summary ───────────────────────────────────────────────
      const summaryItems = [];

      if (!options.frontendOnly) {
            summaryItems.push({ label: "Backend files created", value: backendCount });
      }
      if (!options.backendOnly) {
            summaryItems.push({ label: "Frontend files created", value: frontendCount });
      }
      summaryItems.push({ label: "Existing files modified", value: modifiedCount });

      log.summary(`Module "${moduleName}" generated successfully!`, summaryItems);

      if (!options.dryRun) {
            log.info("Next steps:");
            console.log("  1. Review generated files");
            console.log(`  2. Add entities: nexora new-feature ${moduleName} <Entity> --properties "..."`);
            console.log("  3. Run: dotnet build (backend) and pnpm build (frontend)");
      }
}
