/**
 * Backend Feature Generator
 *
 * Generates a complete CRUD entity within an EXISTING backend module.
 * Unlike the module-generator (which creates a new module), this adds
 * an entity to a module that already exists — wiring into its DbContext,
 * DI container, and locale files.
 */

import { join } from "path";
import { existsSync, writeFileSync } from "fs";
import { createFile, readFile, normalizeEndings } from "../../utils/file-ops.js";
import { renderTemplate } from "../../utils/template-engine.js";
import { createNamingContext, type NamingContext } from "../../utils/naming.js";
import { log } from "../../utils/logger.js";
import type { ResolvedConfig } from "../../config/nexora-config.js";
import type { ParsedProperty } from "../../parsers/property-parser.js";

export interface BackendFeatureResult {
      filesCreated: string[];
      filesModified: string[];
}

/**
 * Generate a complete CRUD feature (entity) within an existing backend module.
 */
export async function generateBackendFeature(
      moduleName: string,
      entityName: string,
      properties: ParsedProperty[],
      config: ResolvedConfig,
      dryRun = false
): Promise<BackendFeatureResult> {
      const moduleNaming = createNamingContext(moduleName);
      const entityNaming = createNamingContext(entityName);
      const moduleDir = join(config.paths.backend.modulesDir, moduleNaming.name);
      const templatesDir = config.paths.cli.templatesDir;

      // Validate module exists
      if (!existsSync(moduleDir) && !dryRun) {
            throw new Error(
                  `Module "${moduleNaming.name}" does not exist at ${moduleDir}. ` +
                  `Run "nexora new-module ${moduleNaming.name}" first.`
            );
      }

      const result: BackendFeatureResult = {
            filesCreated: [],
            filesModified: [],
      };

      // Build template context with property information
      const enrichedProperties = properties.map((p) => {
            const enumCsharpType = p.isEnum ? `${entityNaming.name}${p.name}` : p.csharpType;
            return {
                  ...p,
                  csharpType: p.isEnum ? enumCsharpType : p.csharpType,
                  csharpResponseType: p.isEnum ? "string" : p.csharpType,
            };
      });

      // Use first string property for search, fallback to "Name"
      const firstSearchable = properties.find(
            (p) => p.csharpType === "string" && !p.isForeignKey
      );
      const firstSearchableProperty = firstSearchable?.name ?? "Name";

      // For list response, select first 5 non-FK properties
      const listProperties = enrichedProperties
            .filter((p) => !p.isForeignKey)
            .slice(0, 5);

      const context = {
            module: moduleNaming,
            entity: entityNaming,
            properties: enrichedProperties,
            listProperties,
            firstSearchableProperty,
      };

      log.header(`Feature: ${entityNaming.name} → ${moduleNaming.name}`);

      // ─── Domain Layer ───────────────────────────────────────────
      const domainDir = join(moduleDir, `${moduleNaming.name}.Domain`);

      await createFeatureFile(
            join(domainDir, "Entities"),
            `${entityNaming.name}.cs`,
            "backend/feature/FeatureEntity.cs.hbs",
            context, templatesDir, result, dryRun
      );

      await createFeatureFile(
            join(domainDir, "Interfaces"),
            `I${entityNaming.name}Repository.cs`,
            "backend/feature/FeatureIRepository.cs.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Application Layer ──────────────────────────────────────
      const appDir = join(moduleDir, `${moduleNaming.name}.Application`);

      // Commands
      const commandsDir = join(appDir, "Commands");
      await createFeatureFile(commandsDir, `${entityNaming.name}Commands.cs`, "backend/feature/FeatureCommands.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(commandsDir, `Create${entityNaming.name}CommandHandler.cs`, "backend/feature/FeatureCreateHandler.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(commandsDir, `Update${entityNaming.name}CommandHandler.cs`, "backend/feature/FeatureUpdateHandler.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(commandsDir, `Delete${entityNaming.name}CommandHandler.cs`, "backend/feature/FeatureDeleteHandler.cs.hbs", context, templatesDir, result, dryRun);

      // Queries
      const queriesDir = join(appDir, "Queries");
      await createFeatureFile(queriesDir, `${entityNaming.name}Queries.cs`, "backend/feature/FeatureQueries.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(queriesDir, `Get${entityNaming.namePlural}QueryHandler.cs`, "backend/feature/FeatureGetAllHandler.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(queriesDir, `Get${entityNaming.name}ByIdQueryHandler.cs`, "backend/feature/FeatureGetByIdHandler.cs.hbs", context, templatesDir, result, dryRun);

      // DTOs
      const dtosDir = join(appDir, "DTOs");
      await createFeatureFile(dtosDir, `${entityNaming.name}ListResponse.cs`, "backend/feature/FeatureListResponse.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(dtosDir, `${entityNaming.name}Response.cs`, "backend/feature/FeatureResponse.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(dtosDir, `Create${entityNaming.name}Request.cs`, "backend/feature/FeatureCreateRequest.cs.hbs", context, templatesDir, result, dryRun);
      await createFeatureFile(dtosDir, `Update${entityNaming.name}Request.cs`, "backend/feature/FeatureUpdateRequest.cs.hbs", context, templatesDir, result, dryRun);

      // Mapping Profile
      await createFeatureFile(
            join(appDir, "Mapping"),
            `${entityNaming.name}MappingProfile.cs`,
            "backend/feature/FeatureMappingProfile.cs.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Infrastructure Layer ───────────────────────────────────
      const infraDir = join(moduleDir, `${moduleNaming.name}.Infrastructure`);

      // Entity Configuration
      await createFeatureFile(
            join(infraDir, "Persistence", "Configurations"),
            `${entityNaming.name}Configuration.cs`,
            "backend/feature/FeatureEntityConfig.cs.hbs",
            context, templatesDir, result, dryRun
      );

      // Repository Implementation
      await createFeatureFile(
            join(infraDir, "Persistence", "Repositories"),
            `${entityNaming.name}Repository.cs`,
            "backend/feature/FeatureRepository.cs.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Controller ─────────────────────────────────────────────
      const controllersDir = join(config.paths.backend.hostDir, "Controllers");
      await createFeatureFile(
            controllersDir,
            `${entityNaming.namePlural}Controller.cs`,
            "backend/feature/FeatureController.cs.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Auto-Wiring ────────────────────────────────────────────
      if (!dryRun) {
            log.blank();
            log.header("Auto-Wiring into existing module");

            // 1. Wire DbContext — add DbSet
            try {
                  wireDbContext(infraDir, moduleNaming, entityNaming);
                  log.modified(`${moduleNaming.name}DbContext.cs (added DbSet<${entityNaming.name}>)`);
                  result.filesModified.push(join(infraDir, "Persistence", `${moduleNaming.name}DbContext.cs`));
            } catch (e) {
                  log.warn(`Could not modify DbContext: ${(e as Error).message}`);
            }

            // 2. Wire DI — add repository registration
            try {
                  wireDI(infraDir, moduleNaming, entityNaming);
                  log.modified(`DependencyInjection.cs (added I${entityNaming.name}Repository)`);
                  result.filesModified.push(join(infraDir, "DependencyInjection.cs"));
            } catch (e) {
                  log.warn(`Could not modify DI: ${(e as Error).message}`);
            }
      }

      return result;
}

// ─── Helpers ──────────────────────────────────────────────────

async function createFeatureFile(
      dir: string,
      fileName: string,
      templatePath: string,
      context: Record<string, unknown>,
      templatesDir: string,
      result: BackendFeatureResult,
      dryRun: boolean
): Promise<void> {
      const filePath = join(dir, fileName);
      const content = renderTemplate(templatesDir, templatePath, context);
      const normalized = normalizeEndings(content, fileName.endsWith(".cs"));

      if (dryRun) {
            log.dryRun(filePath);
      } else {
            const created = createFile(filePath, normalized);
            if (created) {
                  log.created(filePath);
                  result.filesCreated.push(filePath);
            } else {
                  log.skipped(filePath);
            }
      }
}

/**
 * Add DbSet<Entity> to the existing module DbContext.
 */
function wireDbContext(
      infraDir: string,
      module: NamingContext,
      entity: NamingContext
): void {
      const dbContextPath = join(infraDir, "Persistence", `${module.name}DbContext.cs`);
      let content = readFile(dbContextPath);

      const dbSetLine = `    public DbSet<${entity.name}> ${entity.namePlural} => Set<${entity.name}>();`;
      if (content.includes(entity.namePlural + " =>")) return;

      // Find the last DbSet line and insert after it
      const dbSetPattern = /public DbSet<[^>]+>[^;]+;/g;
      let lastMatch: RegExpExecArray | null = null;
      let match: RegExpExecArray | null;
      while ((match = dbSetPattern.exec(content)) !== null) {
            lastMatch = match;
      }

      if (lastMatch) {
            const insertAt = lastMatch.index + lastMatch[0].length;
            content =
                  content.slice(0, insertAt) +
                  "\r\n" + dbSetLine +
                  content.slice(insertAt);
      } else {
            // Fallback: insert before the first method or closing brace
            const closingBrace = content.lastIndexOf("}");
            const secondLastBrace = content.lastIndexOf("}", closingBrace - 1);
            if (secondLastBrace !== -1) {
                  content =
                        content.slice(0, secondLastBrace) +
                        dbSetLine + "\r\n" +
                        content.slice(secondLastBrace);
            }
      }

      // Add using for entity if needed
      const entityUsing = `using ${module.name}.Domain.Entities;`;
      if (!content.includes(entityUsing)) {
            content = entityUsing + "\r\n" + content;
      }

      writeFileSync(dbContextPath, content, "utf-8");
}

/**
 * Add repository registration to the existing module DI.
 */
function wireDI(
      infraDir: string,
      module: NamingContext,
      entity: NamingContext
): void {
      const diPath = join(infraDir, "DependencyInjection.cs");
      let content = readFile(diPath);

      const registration = `        services.AddScoped<I${entity.name}Repository, ${entity.name}Repository>();`;
      if (content.includes(`I${entity.name}Repository`)) return;

      // Find the existing repository registration and insert after
      const repoPattern = /services\.AddScoped<I\w+Repository[^;]+;/g;
      let lastRepoMatch: RegExpExecArray | null = null;
      let m: RegExpExecArray | null;
      while ((m = repoPattern.exec(content)) !== null) {
            lastRepoMatch = m;
      }

      if (lastRepoMatch) {
            const insertAt = lastRepoMatch.index + lastRepoMatch[0].length;
            content =
                  content.slice(0, insertAt) +
                  "\r\n" + registration +
                  content.slice(insertAt);
      } else {
            // Fallback: insert before the return or closing brace
            const returnIdx = content.indexOf("return services;");
            if (returnIdx !== -1) {
                  content =
                        content.slice(0, returnIdx) +
                        registration + "\r\n\r\n        " +
                        content.slice(returnIdx);
            }
      }

      // Add usings
      const domainUsing = `using ${module.name}.Domain.Interfaces;`;
      const repoUsing = `using ${module.name}.Infrastructure.Persistence.Repositories;`;

      if (!content.includes(domainUsing)) {
            content = domainUsing + "\r\n" + content;
      }
      if (!content.includes(repoUsing)) {
            content = repoUsing + "\r\n" + content;
      }

      writeFileSync(diPath, content, "utf-8");
}
