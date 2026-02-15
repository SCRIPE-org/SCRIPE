/**
 * remove-feature Command
 *
 * Removes a CRUD entity (feature) from an existing module.
 *
 * Usage:
 *   nexora remove-feature Products Invoice
 *   nexora remove-feature Products Invoice --dry-run
 *   nexora remove-feature Products Invoice --confirm
 *   nexora remove-feature Products --last    # Removes last created entity
 */

import { join } from "path";
import { existsSync, rmSync, writeFileSync, readdirSync, statSync } from "fs";
import { loadConfig } from "../config/nexora-config.js";
import { createNamingContext, toPascalCase, type NamingContext } from "../utils/naming.js";
import { readFile } from "../utils/file-ops.js";
import { log } from "../utils/logger.js";
import * as readline from "readline";

interface RemoveFeatureOptions {
      dryRun?: boolean;
      confirm?: boolean;
      last?: boolean;
}

export async function removeFeatureCommand(
      moduleName: string,
      entityName: string | undefined,
      options: RemoveFeatureOptions
): Promise<void> {
      const module = createNamingContext(toPascalCase(moduleName));
      const config = loadConfig();

      const moduleDir = join(config.paths.backend.modulesDir, module.name);
      if (!existsSync(moduleDir)) {
            log.error(`Module "${module.name}" not found at ${moduleDir}`);
            return;
      }

      // Resolve entity name from --last if not provided
      let resolvedEntity = entityName;
      if (!resolvedEntity && options.last) {
            resolvedEntity = findLastEntity(moduleDir, module.name);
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



      const domainDir = join(moduleDir, `${module.name}.Domain`);
      const appDir = join(moduleDir, `${module.name}.Application`);
      const infraDir = join(moduleDir, `${module.name}.Infrastructure`);
      const controllersDir = join(config.paths.backend.hostDir, "Controllers");

      // Gather files to delete
      const filesToDelete: string[] = [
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

      // Modifications
      const modsToMake: string[] = [];
      const dbContextPath = join(infraDir, "Persistence", `${module.name}DbContext.cs`);
      if (existsSync(dbContextPath)) modsToMake.push(dbContextPath);

      const diPath = join(infraDir, "DependencyInjection.cs");
      if (existsSync(diPath)) modsToMake.push(diPath);

      const seederPath = join(
            config.paths.backend.modulesDir,
            "Identity", "Identity.Infrastructure", "Persistence", "DatabaseSeeder.cs"
      );
      if (existsSync(seederPath)) modsToMake.push(seederPath);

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

      // Remove DbSet from DbContext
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
      if (existsSync(seederPath)) {
            try {
                  unwirePermissions(seederPath, entity);
                  log.modified("DatabaseSeeder.cs (removed entity permissions)");
                  modifiedCount++;
            } catch (e) {
                  log.warn(`Could not modify DatabaseSeeder.cs: ${(e as Error).message}`);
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

      const entries = readdirSync(entitiesDir)
            .filter((f) => f.endsWith(".cs") && !f.startsWith("."))
            .map((f) => ({
                  name: f.replace(".cs", ""),
                  birthtime: statSync(join(entitiesDir, f)).birthtimeMs,
            }))
            .sort((a, b) => b.birthtime - a.birthtime);

      return entries[0]?.name;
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
      let content = readFile(dbContextPath);

      // Remove DbSet line
      const dbSetPattern = new RegExp(
            `\\s*public DbSet<${entity.name}> ${entity.namePlural}[^;]*;`,
            "g"
      );
      content = content.replace(dbSetPattern, "");

      writeFileSync(dbContextPath, content, "utf-8");
}

function unwireDI(diPath: string, entity: NamingContext): void {
      let content = readFile(diPath);

      // Remove repository registration line
      const repoPattern = new RegExp(
            `\\s*services\\.AddScoped<I${entity.name}Repository,\\s*${entity.name}Repository>\\(\\);`,
            "g"
      );
      content = content.replace(repoPattern, "");

      writeFileSync(diPath, content, "utf-8");
}

function unwirePermissions(seederPath: string, entity: NamingContext): void {
      let content = readFile(seederPath);

      // Remove the permission block for this entity
      const blockPattern = new RegExp(
            `\\r?\\n\\s*// === ${entity.name.toUpperCase()} MANAGEMENT[^=]*===\\r?\\n` +
            `[\\s\\S]*?(?=\\r?\\n\\s*// ===|\\r?\\n\\s*\\};)`,
            ""
      );
      content = content.replace(blockPattern, "");

      writeFileSync(seederPath, content, "utf-8");
}
