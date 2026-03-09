/**
 * remove-feature Command
 *
 * Removes a CRUD entity (feature) from an existing module (backend + frontend).
 *
 * Usage:
 *   nexora remove-feature Products Invoice
 *   nexora remove-feature Products Invoice --dry-run
 *   nexora remove-feature Products Invoice --confirm        # Skip confirmation
 *   nexora remove-feature Products Invoice --backend-only   # Only remove backend
 *   nexora remove-feature Products Invoice --frontend-only  # Only remove frontend
 *   nexora remove-feature Products --last                   # Remove last created entity
 */

import { join } from "path";
import { existsSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { loadConfig } from "../config/nexora-config.js";
import { createNamingContext, toPascalCase, type NamingContext } from "../utils/naming.js";
import { readFile } from "../utils/file-ops.js";
import { log } from "../utils/logger.js";
import * as readline from "readline";

interface RemoveFeatureOptions {
      dryRun?: boolean;
      confirm?: boolean;
      last?: boolean;
      backendOnly?: boolean;
      frontendOnly?: boolean;
}

export async function removeFeatureCommand(
      moduleName: string,
      entityName: string | undefined,
      options: RemoveFeatureOptions
): Promise<void> {
      const module = createNamingContext(toPascalCase(moduleName));
      const config = loadConfig();

      const doBackend = !options.frontendOnly;
      const doFrontend = !options.backendOnly;

      const backendModuleDir = join(config.paths.backend.modulesDir, module.name);
      const frontendModuleDir = join(config.paths.frontend.modulesDir, module.kebabName);

      // Verify the module exists in at least one stack
      if (doBackend && !existsSync(backendModuleDir) && !doFrontend) {
            log.error(`Backend module "${module.name}" not found at ${backendModuleDir}`);
            return;
      }
      if (doFrontend && !existsSync(frontendModuleDir) && !doBackend) {
            log.error(`Frontend module "${module.name}" not found at ${frontendModuleDir}`);
            return;
      }
      if (!existsSync(backendModuleDir) && !existsSync(frontendModuleDir)) {
            log.error(`Module "${module.name}" not found in backend or frontend.`);
            return;
      }

      // Resolve entity name from --last if not provided
      let resolvedEntity = entityName;
      if (!resolvedEntity && options.last) {
            if (doBackend && existsSync(backendModuleDir)) {
                  resolvedEntity = findLastEntity(backendModuleDir, module.name);
            }
            if (!resolvedEntity && doFrontend && existsSync(frontendModuleDir)) {
                  resolvedEntity = findLastFrontendEntity(frontendModuleDir);
            }
            if (!resolvedEntity) {
                  log.error(`No entities found in module "${module.name}".`);
                  return;
            }
            log.info(`Auto-detected last entity: ${resolvedEntity}`);
      }
      if (!resolvedEntity) {
            log.error("Entity name is required. Use --last to auto-detect.");
            return;
      }

      const entity = createNamingContext(toPascalCase(resolvedEntity));

      log.header(`NEXORA CLI — Remove Feature: ${entity.name} from ${module.name}`);

      if (options.dryRun) {
            log.info("DRY RUN — no files will be deleted or modified");
            log.blank();
      }

      const domainDir = join(backendModuleDir, `${module.name}.Domain`);
      const appDir = join(backendModuleDir, `${module.name}.Application`);
      const infraDir = join(backendModuleDir, `${module.name}.Infrastructure`);
      const controllersDir = join(config.paths.backend.hostDir, "Controllers", module.name);

      // ─── Gather files to delete ──────────────────────────────
      const filesToDelete: string[] = [];

      if (doBackend) {
            const backendFiles = [
                  // Domain
                  join(domainDir, "Entities", `${entity.name}.cs`),
                  join(domainDir, "Interfaces", `I${entity.name}Repository.cs`),
                  // Commands
                  join(appDir, "Commands", `${entity.name}Commands.cs`),
                  join(appDir, "Commands", `Create${entity.name}CommandHandler.cs`),
                  join(appDir, "Commands", `Update${entity.name}CommandHandler.cs`),
                  join(appDir, "Commands", `Delete${entity.name}CommandHandler.cs`),
                  // Queries
                  join(appDir, "Queries", `${entity.name}Queries.cs`),
                  join(appDir, "Queries", `Get${entity.namePlural}QueryHandler.cs`),
                  join(appDir, "Queries", `Get${entity.name}ByIdQueryHandler.cs`),
                  // DTOs
                  join(appDir, "DTOs", `${entity.name}Response.cs`),
                  join(appDir, "DTOs", `${entity.name}ListResponse.cs`),
                  join(appDir, "DTOs", `Create${entity.name}Request.cs`),
                  join(appDir, "DTOs", `Update${entity.name}Request.cs`),
                  // Mapping
                  join(appDir, "Mapping", `${entity.name}MappingProfile.cs`),
                  // Repository
                  join(infraDir, "Persistence", "Repositories", `${entity.name}Repository.cs`),
                  // Entity Configuration
                  join(infraDir, "Persistence", "Configuration", `${entity.name}Configuration.cs`),
                  // Controller
                  join(controllersDir, `${entity.namePlural}Controller.cs`),
            ].filter(f => existsSync(f));

            filesToDelete.push(...backendFiles);
      }

      if (doFrontend) {
            const frontendEntityFiles = [
                  // Domain
                  join(frontendModuleDir, "src", "domain", "entities", `${entity.name}.ts`),
                  join(frontendModuleDir, "src", "domain", "interfaces", `I${entity.name}Repository.ts`),
                  join(frontendModuleDir, "src", "domain", "interfaces", `I${entity.name}Service.ts`),
                  // Data
                  join(frontendModuleDir, "src", "data", "models", `${entity.name}Model.ts`),
                  join(frontendModuleDir, "src", "data", "mappers", `${entity.name}Mapper.ts`),
                  join(frontendModuleDir, "src", "data", "repositories", `${entity.name}Repository.ts`),
                  join(frontendModuleDir, "src", "data", "services", `${entity.name}Service.ts`),
                  // Presentation
                  join(frontendModuleDir, "src", "presentation", "viewmodels", `use${entity.name}ViewModel.ts`),
                  join(frontendModuleDir, "src", "presentation", "views", `${entity.name}ListView.tsx`),
            ].filter(f => existsSync(f));

            filesToDelete.push(...frontendEntityFiles);
      }

      // Print what will happen
      log.blank();
      log.header("Files to DELETE:");
      if (filesToDelete.length === 0) {
            log.warn("No entity files found to delete.");
      } else {
            for (const f of filesToDelete) {
                  log.info(`  🗑️  ${f}`);
            }
      }

      // ─── Gather modifications ────────────────────────────────
      const modsToMake: string[] = [];

      if (doBackend) {
            const dbContextPath = join(infraDir, "Persistence", `${module.name}DbContext.cs`);
            if (existsSync(dbContextPath)) modsToMake.push(dbContextPath);

            const diPath = join(infraDir, "DependencyInjection.cs");
            if (existsSync(diPath)) modsToMake.push(diPath);

            const seederPath = join(
                  config.paths.backend.modulesDir,
                  "Identity", "Identity.Infrastructure", "Persistence", "Seeding", "PermissionSeeder.cs"
            );
            if (existsSync(seederPath)) modsToMake.push(seederPath);
      }

      if (doFrontend) {
            const permissionsPath = join(
                  config.paths.frontend.coreDir, "common", "types", "permissions.ts"
            );
            if (existsSync(permissionsPath)) modsToMake.push(permissionsPath);
      }

      log.blank();
      log.header("Files to MODIFY:");
      for (const m of modsToMake) {
            log.info(`  ✏️  ${m.split(/[/\\]/).pop()}`);
      }

      if (filesToDelete.length === 0 && modsToMake.length === 0) {
            log.warn(`Entity "${entity.name}" not found in module "${module.name}".`);
            return;
      }

      if (options.dryRun) {
            log.blank();
            log.info("DRY RUN complete — no changes made.");
            return;
      }

      // Confirmation
      if (!options.confirm) {
            const confirmed = await askConfirmation(
                  `⚠️  This will permanently delete ${entity.name} from ${module.name}. Continue? (y/N) `
            );
            if (!confirmed) {
                  log.info("Aborted.");
                  return;
            }
      }

      // Delete files
      let deletedCount = 0;
      for (const f of filesToDelete) {
            rmSync(f, { force: true });
            log.info(`Deleted: ${f.split(/[/\\]/).pop()}`);
            deletedCount++;
      }

      let modifiedCount = 0;

      // ─── Backend unwiring ────────────────────────────────────
      if (doBackend) {
            // Remove DbSet from DbContext
            const dbContextPath = join(infraDir, "Persistence", `${module.name}DbContext.cs`);
            if (existsSync(dbContextPath)) {
                  try {
                        unwireDbSet(dbContextPath, entity);
                        log.modified(`${module.name}DbContext.cs (removed DbSet)`);
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify DbContext: ${(e as Error).message}`);
                  }
            }

            // Remove repository DI
            const diPath = join(infraDir, "DependencyInjection.cs");
            if (existsSync(diPath)) {
                  try {
                        unwireDI(diPath, entity);
                        log.modified("DependencyInjection.cs (removed repository registration)");
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify DI: ${(e as Error).message}`);
                  }
            }

            // Remove permissions from seeder
            const seederPath = join(
                  config.paths.backend.modulesDir,
                  "Identity", "Identity.Infrastructure", "Persistence", "Seeding", "PermissionSeeder.cs"
            );
            if (existsSync(seederPath)) {
                  try {
                        unwirePermissions(seederPath, entity);
                        log.modified("PermissionSeeder.cs (removed entity permissions)");
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify PermissionSeeder.cs: ${(e as Error).message}`);
                  }
            }
      }

      // ─── Frontend unwiring ───────────────────────────────────
      if (doFrontend) {
            // Remove permissions from permissions.ts
            const permissionsPath = join(
                  config.paths.frontend.coreDir, "common", "types", "permissions.ts"
            );
            if (existsSync(permissionsPath)) {
                  try {
                        unwireFrontendPermissions(permissionsPath, entity);
                        log.modified("permissions.ts (removed entity permissions)");
                        modifiedCount++;
                  } catch (e) {
                        log.warn(`Could not modify permissions.ts: ${(e as Error).message}`);
                  }
            }
      }

      log.summary(`Feature "${entity.name}" removed from "${module.name}"!`, [
            { label: "Files deleted", value: deletedCount },
            { label: "Files modified", value: modifiedCount },
      ]);
}

// ─── Helpers ──────────────────────────────────────────────────

/**
 * Find the most recently created entity file in the module's Domain/Entities directory.
 * Returns the entity name (without .cs extension), or undefined if none found.
 */
function findLastEntity(moduleDir: string, moduleName: string): string | undefined {
      const entitiesDir = join(moduleDir, `${moduleName}.Domain`, "Entities");
      if (!existsSync(entitiesDir)) return undefined;

      const entities = readdirSync(entitiesDir)
            .filter((f) => f.endsWith(".cs") && !f.startsWith("_"))
            .map((f) => ({
                  name: f.replace(".cs", ""),
                  birthtime: statSync(join(entitiesDir, f)).birthtimeMs,
            }))
            .sort((a, b) => b.birthtime - a.birthtime);

      return entities[0]?.name;
}

/**
 * Find the most recently created entity in the frontend module's domain/entities directory.
 */
function findLastFrontendEntity(frontendModuleDir: string): string | undefined {
      const entitiesDir = join(frontendModuleDir, "src", "domain", "entities");
      if (!existsSync(entitiesDir)) return undefined;

      const entities = readdirSync(entitiesDir)
            .filter((f) => f.endsWith(".ts") && !f.startsWith("_") && !f.startsWith("index"))
            .map((f) => ({
                  name: f.replace(".ts", ""),
                  birthtime: statSync(join(entitiesDir, f)).birthtimeMs,
            }))
            .sort((a, b) => b.birthtime - a.birthtime);

      return entities[0]?.name;
}

async function askConfirmation(prompt: string): Promise<boolean> {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      return new Promise((resolve) => {
            rl.question(prompt, (answer) => {
                  rl.close();
                  resolve(answer.toLowerCase() === "y" || answer.toLowerCase() === "yes");
            });
      });
}

function unwireDbSet(dbContextPath: string, entity: NamingContext): void {
      if (!existsSync(dbContextPath)) return;
      let content = readFile(dbContextPath);

      // Remove the DbSet property line
      const pattern = new RegExp(
            `\\s*public DbSet<${entity.name}> ${entity.namePlural} \\{ get; set; \\}[^\\n]*\\n`,
            "g"
      );
      content = content.replace(pattern, "");

      writeFileSync(dbContextPath, content, "utf-8");
}

function unwireDI(diPath: string, entity: NamingContext): void {
      if (!existsSync(diPath)) return;
      let content = readFile(diPath);

      // Remove repository registration line
      const pattern = new RegExp(
            `\\s*services\\.AddScoped<I${entity.name}Repository,\\s*${entity.name}Repository>\\(\\);[^\\n]*\\n`,
            "g"
      );
      content = content.replace(pattern, "");

      writeFileSync(diPath, content, "utf-8");
}

function unwirePermissions(seederPath: string, entity: NamingContext): void {
      if (!existsSync(seederPath)) return;
      let content = readFile(seederPath);

      // Remove the entire permission block for this entity
      const escapedName = entity.name.toUpperCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const blockPattern = new RegExp(
            `\\r?\\n\\s*// [═=]{3,} ${escapedName} MANAGEMENT[^\\r\\n]*[═=]{3,}\\r?\\n` +
            `[\\s\\S]*?(?=\\r?\\n\\s*// [═=]{3,}|\\r?\\n\\s*\\};)`,
            ""
      );
      content = content.replace(blockPattern, "");

      writeFileSync(seederPath, content, "utf-8");
}

/**
 * Remove entity permissions from frontend permissions.ts.
 */
function unwireFrontendPermissions(permissionsPath: string, entity: NamingContext): void {
      if (!existsSync(permissionsPath)) return;
      let content = readFileSync(permissionsPath, "utf-8");

      const upperPlural = entity.snakeNamePlural.toUpperCase();

      // Check if this entity's permissions exist
      if (!content.includes(`${upperPlural}_VIEW`)) return;

      // Remove SYSTEM_PERMISSIONS block
      const permPattern = new RegExp(
            `\\n\\n\\s*// ${entity.name} Management\\n` +
            `\\s*${upperPlural}_VIEW:[^\\n]*\\n` +
            `\\s*${upperPlural}_CREATE:[^\\n]*\\n` +
            `\\s*${upperPlural}_UPDATE:[^\\n]*\\n` +
            `\\s*${upperPlural}_DELETE:[^\\n]*`,
            ""
      );
      content = content.replace(permPattern, "");

      // Remove PAGE_PERMISSIONS route mapping
      const routePattern = new RegExp(
            `\\n\\n\\s*// ${entity.name} Feature\\n` +
            `\\s*"/.*\\/${entity.kebabNamePlural}":[^\\n]*`,
            ""
      );
      content = content.replace(routePattern, "");

      writeFileSync(permissionsPath, content, "utf-8");
}
