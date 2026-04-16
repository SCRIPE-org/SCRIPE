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

export interface BackendFeatureOptions {
      /** Whether queries/commands should include cache interfaces (default: true) */
      cacheable?: boolean;
      /** Whether to check for / append to soft-delete cleanup job (default: true) */
      cleanerBgService?: boolean;
      /** Whether to include IWebhookEmitter on generated CRUD commands */
      withWebhooks?: boolean;
}

/**
 * Generate a complete CRUD feature (entity) within an existing backend module.
 */
export async function generateBackendFeature(
      moduleName: string,
      entityName: string,
      properties: ParsedProperty[],
      config: ResolvedConfig,
      dryRun = false,
      featureOptions: BackendFeatureOptions = {}
): Promise<BackendFeatureResult> {
      const moduleNaming = createNamingContext(moduleName);
      const entityNaming = createNamingContext(entityName);
      const moduleDir = join(config.paths.backend.modulesDir, moduleNaming.name);
      const templatesDir = config.paths.cli.templatesDir;
      const cacheable = featureOptions.cacheable !== false; // default true
      const cleanerBgService = featureOptions.cleanerBgService !== false; // default true
      const withWebhooks = featureOptions.withWebhooks === true; // default false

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
            cacheable,
            withWebhooks,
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

      await createFeatureFile(
            join(domainDir, "Specifications"),
            `${entityNaming.name}SearchSpec.cs`,
            "backend/feature/FeatureSearchSpec.cs.hbs",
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
      const controllersDir = join(config.paths.backend.hostDir, "Controllers", moduleNaming.name);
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

            // 3. Seed permissions in Identity's PermissionSeeder.cs
            try {
                  const seederPath = join(
                        config.paths.backend.modulesDir,
                        "Identity", "Identity.Infrastructure", "Persistence", "Seeding", "PermissionSeeder.cs"
                  );
                  if (existsSync(seederPath)) {
                        wirePermissionSeeder(seederPath, entityNaming, moduleNaming.name);
                        log.modified("PermissionSeeder.cs (added entity permissions)");
                        result.filesModified.push(seederPath);
                  } else {
                        log.warn("PermissionSeeder.cs not found — skipping permission seeding");
                  }
            } catch (e) {
                  log.warn(`Could not modify PermissionSeeder.cs: ${(e as Error).message}`);
            }

            // 4. Check for existing cleanup job and inform about the new entity
            if (cleanerBgService) {
                  const cleanupJobPath = join(
                        infraDir, "BackgroundJobs",
                        `${moduleNaming.name}SoftDeleteCleanupJob.cs`
                  );
                  if (existsSync(cleanupJobPath)) {
                        log.success(
                              `${moduleNaming.name}SoftDeleteCleanupJob auto-discovers ${entityNaming.name} — no changes needed`
                        );
                  } else {
                        log.warn(
                              `No SoftDeleteCleanupJob found for ${moduleNaming.name}. ` +
                              `Soft-deleted ${entityNaming.namePlural} will NOT be permanently cleaned up. ` +
                              `Re-create the module with cleanup, or add a job manually.`
                        );
                  }
            }

            // 5. Wire webhook event registration (when --with-webhooks)
            if (withWebhooks) {
                  try {
                        const appDiPath = join(appDir, "DependencyInjection.cs");
                        if (existsSync(appDiPath)) {
                              wireWebhookEvents(appDiPath, moduleNaming, entityNaming);
                              log.modified(`WebhookEventCatalog.cs (registered ${entityNaming.name} webhook events)`);
                              result.filesModified.push(join(appDir, "WebhookEventCatalog.cs"));
                        }
                  } catch (e) {
                        log.warn(`Could not register webhook events: ${(e as Error).message}`);
                  }
                  try {
                        const infraDiPath = join(infraDir, "DependencyInjection.cs");
                        if (existsSync(infraDiPath)) {
                              wireWebhookRegistry(infraDiPath, moduleNaming);
                              log.modified(`Infrastructure/DependencyInjection.cs (wired IWebhookEventRegistry)`);
                        }
                  } catch (e) {
                        log.warn(`Could not wire webhook registry: ${(e as Error).message}`);
                  }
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

/**
 * Append CRUD permissions for the new entity to Identity's PermissionSeeder.cs.
 * Inserts P() calls before the closing "};" of the GetDefinitions() list.
 */
function wirePermissionSeeder(seederPath: string, naming: NamingContext, moduleName: string): void {
      let content = readFile(seederPath);

      // Check if permissions for this entity already exist
      const resourceKey = naming.kebabNamePlural;
      if (content.includes(`"${resourceKey}"`)) {
            return; // Already seeded
      }

      // Build the 4 CRUD permission entries using P() helper
      const category = `${naming.name} Management`;
      const permissions = [
            {
                  action: "view",
                  descEn: `View the list of ${naming.camelNamePlural} and their basic information.`,
                  descAr: `عرض قائمة ${naming.namePlural} ومعلوماتهم الأساسية.`,
                  nameEn: `View ${naming.namePlural}`,
                  nameAr: `عرض ${naming.namePlural}`,
            },
            {
                  action: "create",
                  descEn: `Create new ${naming.camelName} records.`,
                  descAr: `إنشاء سجلات ${naming.name} جديدة.`,
                  nameEn: `Create ${naming.name}`,
                  nameAr: `إنشاء ${naming.name}`,
            },
            {
                  action: "update",
                  descEn: `Modify existing ${naming.camelName} details.`,
                  descAr: `تعديل تفاصيل ${naming.name} الحالي.`,
                  nameEn: `Update ${naming.name}`,
                  nameAr: `تعديل ${naming.name}`,
            },
            {
                  action: "delete",
                  descEn: `Delete a ${naming.camelName} record (soft delete).`,
                  descAr: `حذف سجل ${naming.name} (حذف مؤقت).`,
                  nameEn: `Delete ${naming.name}`,
                  nameAr: `حذف ${naming.name}`,
            },
      ];

      // Build P() calls
      const pCalls = permissions
            .map(
                  (p) =>
                        `            P(\r\n` +
                        `                "${resourceKey}",\r\n` +
                        `                "${p.action}",\r\n` +
                        `                "${p.descEn}",\r\n` +
                        `                "${p.descAr}",\r\n` +
                        `                "${category}",\r\n` +
                        `                "${p.nameEn}",\r\n` +
                        `                "${p.nameAr}",\r\n` +
                        `                "${moduleName}"\r\n` +
                        `            )`
            )
            .join(",\r\n");

      const block =
            `\r\n            // ═══ ${naming.name.toUpperCase()} MANAGEMENT (4 permissions) ═══\r\n` +
            pCalls +
            ",";

      // Find the closing "};" of the GetDefinitions() list
      const getDefsIdx = content.indexOf("GetDefinitions()");
      if (getDefsIdx === -1) return;

      // Find the last "};" (closing of the list initializer) after GetDefinitions()
      const afterGetDefs = content.substring(getDefsIdx);
      const closingMatch = afterGetDefs.lastIndexOf("};");
      if (closingMatch === -1) return;

      const absoluteClosingIdx = getDefsIdx + closingMatch;

      // Find the last newline before the closing "};" to insert before it
      const lastNewline = content.lastIndexOf("\r\n", absoluteClosingIdx);
      if (lastNewline === -1) return;

      content = content.slice(0, lastNewline) + block + content.slice(lastNewline);

      writeFileSync(seederPath, content, "utf-8");
}

/**
 * Register webhook events for a new entity in the module's WebhookEventCatalog.cs.
 * Adds 3 events (created, updated, deleted) to the existing catalog,
 * or creates the catalog file + wires DI to delegate to it if not yet present.
 *
 * Architecture: Event declarations belong in WebhookEventCatalog.cs (SRP),
 * NOT in DependencyInjection.cs which only wires services.
 */
function wireWebhookEvents(
      appDiPath: string,
      module: NamingContext,
      entity: NamingContext
): void {
      const appDir = appDiPath.replace(/DependencyInjection\.cs$/, "");
      const catalogPath = join(appDir, "WebhookEventCatalog.cs");

      const eventBlock =
            `        // ─── ${entity.name} Lifecycle ─────────────────────────────────\r\n` +
            `        registry.Register("${entity.kebabName}.created", "${entity.name}", "New ${entity.camelName} created");\r\n` +
            `        registry.Register("${entity.kebabName}.updated", "${entity.name}", "${entity.name} updated");\r\n` +
            `        registry.Register("${entity.kebabName}.deleted", "${entity.name}", "${entity.name} soft-deleted");`;

      // Case 1: WebhookEventCatalog.cs already exists — append events
      if (existsSync(catalogPath)) {
            let content = readFile(catalogPath);

            // Already registered?
            if (content.includes(`"${entity.kebabName}.created"`)) return;

            // Find the last registry.Register() call and insert after it
            const lastRegisterIdx = content.lastIndexOf("registry.Register(");
            if (lastRegisterIdx !== -1) {
                  const endOfLine = content.indexOf(";", lastRegisterIdx);
                  if (endOfLine !== -1) {
                        content = content.slice(0, endOfLine + 1) +
                              "\r\n\r\n" + eventBlock +
                              content.slice(endOfLine + 1);
                  }
            } else {
                  // Fallback: insert before closing brace of Register method
                  const closingBrace = content.lastIndexOf("}");
                  const secondLast = content.lastIndexOf("}", closingBrace - 1);
                  if (secondLast !== -1) {
                        content = content.slice(0, secondLast) +
                              eventBlock + "\r\n    " +
                              content.slice(secondLast);
                  }
            }

            writeFileSync(catalogPath, content, "utf-8");
            return;
      }

      // Case 2: No WebhookEventCatalog.cs exists — create it from scratch
      const catalogContent =
            `using Core.Application.Abstractions;\r\n` +
            `\r\n` +
            `namespace ${module.name}.Application;\r\n` +
            `\r\n` +
            `/// <summary>\r\n` +
            `/// Declares all webhook event types owned by the ${module.name} module.\r\n` +
            `/// Called once during startup by the module's DI registration.\r\n` +
            `/// </summary>\r\n` +
            `internal static class WebhookEventCatalog\r\n` +
            `{\r\n` +
            `    public static void Register(IWebhookEventRegistry registry)\r\n` +
            `    {\r\n` +
            eventBlock + `\r\n` +
            `    }\r\n` +
            `}\r\n`;

      writeFileSync(catalogPath, catalogContent, "utf-8");

      // Also wire DI to accept the registry and delegate to the catalog
      let diContent = readFile(appDiPath);

      // Add webhookRegistry parameter if not already present
      if (!diContent.includes("IWebhookEventRegistry")) {
            const methodPattern = new RegExp(
                  `(Add${module.name}Application\\(\\s*this\\s+IServiceCollection\\s+services)\\)`,
                  "s"
            );
            if (methodPattern.test(diContent)) {
                  diContent = diContent.replace(
                        methodPattern,
                        `$1,\r\n        Core.Application.Abstractions.IWebhookEventRegistry? webhookRegistry = null)`
                  );
            }

            // Add the catalog delegate call before "return services;"
            const returnIdx = diContent.indexOf("return services;");
            if (returnIdx !== -1) {
                  const delegateBlock =
                        `\r\n        // Webhook event catalog — delegates to dedicated file (SRP)\r\n` +
                        `        if (webhookRegistry is not null)\r\n` +
                        `            WebhookEventCatalog.Register(webhookRegistry);\r\n\r\n        `;
                  diContent = diContent.slice(0, returnIdx) + delegateBlock + diContent.slice(returnIdx);
            }

            writeFileSync(appDiPath, diContent, "utf-8");
      }
}

/**
 * Ensure the Infrastructure DI resolves IWebhookEventRegistry and passes it
 * to the Application DI method. Idempotent — skips if already wired.
 */
function wireWebhookRegistry(
      infraDiPath: string,
      module: NamingContext
): void {
      let content = readFile(infraDiPath);

      // Already wired?
      if (content.includes("IWebhookEventRegistry")) return;

      // Replace the simple AddXApplication() call with the webhook-aware version
      const simpleCall = `services.Add${module.name}Application();`;
      if (content.includes(simpleCall)) {
            const replacement =
                  `// Register Application services (resolvers, AutoMapper profiles, webhook events)\r\n` +
                  `        var webhookRegistry = services.BuildServiceProvider().GetService<Core.Application.Abstractions.IWebhookEventRegistry>();\r\n` +
                  `        services.Add${module.name}Application(webhookRegistry);`;
            content = content.replace(simpleCall, replacement);
      }

      writeFileSync(infraDiPath, content, "utf-8");
}

