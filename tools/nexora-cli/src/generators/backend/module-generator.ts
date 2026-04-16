/**
 * Backend Module Generator
 *
 * Creates the 3-project backend module structure and performs auto-wiring
 * into the solution file, Program.cs, and API.csproj.
 */

import { join } from "path";
import { existsSync, writeFileSync, readFileSync } from "fs";
import { createFile, ensureDir, readFile, insertBefore, insertAfter, normalizeEndings, stripJsonComments } from "../../utils/file-ops.js";
import { renderTemplate } from "../../utils/template-engine.js";
import { createNamingContext, toSingular, toPascalCase, type NamingContext } from "../../utils/naming.js";
import { addModuleToSln } from "./sln-modifier.js";
import { log } from "../../utils/logger.js";
import type { ResolvedConfig } from "../../config/nexora-config.js";

export interface BackendModuleResult {
      filesCreated: string[];
      filesModified: string[];
}

export interface BackendModuleOptions {
      /** Whether queries/commands should include cache interfaces (default: true) */
      cacheable?: boolean;
      /** Whether to generate a soft-delete cleanup background job (default: true) */
      cleanerBgService?: boolean;
      /** Explicit first entity name (overrides auto-singularization) */
      entityName?: string;
      /** Skip first entity creation entirely — bare module skeleton */
      withNoEntity?: boolean;
      /** Whether to include IWebhookEmitter on generated CRUD commands */
      withWebhooks?: boolean;
}

/**
 * Generate the complete backend module (3-project structure + auto-wiring).
 */
export async function generateBackendModule(
      moduleName: string,
      config: ResolvedConfig,
      dryRun = false,
      moduleOptions: BackendModuleOptions = {}
): Promise<BackendModuleResult> {
      const naming = createNamingContext(moduleName);
      const moduleDir = join(config.paths.backend.modulesDir, naming.name);
      const templatesDir = config.paths.cli.templatesDir;
      const cacheable = moduleOptions.cacheable !== false; // default true
      const cleanerBgService = moduleOptions.cleanerBgService !== false; // default true
      const withNoEntity = moduleOptions.withNoEntity === true;
      const withWebhooks = moduleOptions.withWebhooks === true; // default false

      // Resolve entity naming:
      // 1. Explicit --entity flag wins
      // 2. Otherwise auto-singularize the module name
      let entityNaming: NamingContext | undefined;
      if (!withNoEntity) {
            let resolvedEntityName = moduleOptions.entityName
                  ? toPascalCase(moduleOptions.entityName)
                  : toSingular(naming.name);

            // SAFETY: Entity name MUST differ from module name to avoid C# namespace collision.
            // If singularization didn't change the name, flip it:
            //   Module "Order" → Entity "Orders" (pluralize)
            //   Module "Orders" → Entity "Order" (already singular, but if same, force trim)
            if (resolvedEntityName === naming.name) {
                  // Try the opposite: if module looks plural, force-trim trailing 's'
                  // If module looks singular, force-add 's'
                  if (naming.name.endsWith("s") || naming.name.endsWith("S")) {
                        resolvedEntityName = naming.name.slice(0, -1);
                  } else {
                        resolvedEntityName = naming.name + "s";
                  }
            }

            entityNaming = createNamingContext(resolvedEntityName);
            log.info(`Entity: ${entityNaming.name} (${entityNaming.namePlural})`);
      } else {
            log.info("No initial entity (--with-no-entity)");
      }

      const result: BackendModuleResult = {
            filesCreated: [],
            filesModified: [],
      };

      const templateContext: Record<string, unknown> = {
            module: naming,
            targetFramework: config.defaults.targetFramework,
            cacheable,
            withNoEntity,
            withWebhooks,
            ...(entityNaming ? { entity: entityNaming } : {}),
      };

      log.header(`Backend Module: ${naming.name}`);

      // ─── 1. Create Domain Project ───────────────────────────────
      const domainDir = join(moduleDir, `${naming.name}.Domain`);
      await createProjectFile(domainDir, `${naming.name}.Domain.csproj`, "backend/module/Domain.csproj.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(domainDir, "GlobalUsings.cs", "backend/module/GlobalUsings.cs.hbs", templateContext, templatesDir, result, dryRun);

      // Domain Entity + Repository Interface (skipped if --with-no-entity)
      if (!withNoEntity && entityNaming) {
            await createProjectFile(
                  join(domainDir, "Entities"),
                  `${entityNaming.name}.cs`,
                  "backend/module/Entity.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );

            await createProjectFile(
                  join(domainDir, "Interfaces"),
                  `I${entityNaming.name}Repository.cs`,
                  "backend/module/IEntityRepository.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );

            await createProjectFile(
                  join(domainDir, "Specifications"),
                  `${entityNaming.name}SearchSpec.cs`,
                  "backend/module/EntitySearchSpec.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );
      }

      // ─── 2. Create Application Project ──────────────────────────
      const appDir = join(moduleDir, `${naming.name}.Application`);
      await createProjectFile(appDir, `${naming.name}.Application.csproj`, "backend/module/Application.csproj.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(appDir, "DependencyInjection.cs", "backend/module/ApplicationDI.cs.hbs", templateContext, templatesDir, result, dryRun);

      // Webhook Event Catalog (only when --with-webhooks is specified)
      if (withWebhooks) {
            await createProjectFile(appDir, "WebhookEventCatalog.cs", "backend/module/WebhookEventCatalog.cs.hbs", templateContext, templatesDir, result, dryRun);
      }

      // Module-Specific Unit of Work Interface (Abstractions)
      await createProjectFile(
            join(appDir, "Abstractions"),
            `I${naming.name}UnitOfWork.cs`,
            "backend/module/IModuleUnitOfWork.cs.hbs",
            templateContext, templatesDir, result, dryRun
      );

      // Commands, Queries, DTOs, MappingProfile (skipped if --with-no-entity)
      if (!withNoEntity && entityNaming) {
            // Commands (NEXORA)
            const commandsDir = join(appDir, "Commands");
            await createProjectFile(commandsDir, `${entityNaming.name}Commands.cs`, "backend/module/EntityCommands.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(commandsDir, `Create${entityNaming.name}CommandHandler.cs`, "backend/module/CreateEntityCommandHandler.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(commandsDir, `Update${entityNaming.name}CommandHandler.cs`, "backend/module/UpdateEntityCommandHandler.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(commandsDir, `Delete${entityNaming.name}CommandHandler.cs`, "backend/module/DeleteEntityCommandHandler.cs.hbs", templateContext, templatesDir, result, dryRun);

            // Queries (NEXORA)
            const queriesDir = join(appDir, "Queries");
            await createProjectFile(queriesDir, `${entityNaming.name}Queries.cs`, "backend/module/EntityQueries.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(queriesDir, `Get${entityNaming.namePlural}QueryHandler.cs`, "backend/module/GetEntitiesQueryHandler.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(queriesDir, `Get${entityNaming.name}ByIdQueryHandler.cs`, "backend/module/GetEntityByIdQueryHandler.cs.hbs", templateContext, templatesDir, result, dryRun);

            // DTOs
            const dtosDir = join(appDir, "DTOs");
            await createProjectFile(dtosDir, `${entityNaming.name}ListResponse.cs`, "backend/module/EntityListResponse.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(dtosDir, `${entityNaming.name}Response.cs`, "backend/module/EntityResponse.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(dtosDir, `Create${entityNaming.name}Request.cs`, "backend/module/CreateEntityRequest.cs.hbs", templateContext, templatesDir, result, dryRun);
            await createProjectFile(dtosDir, `Update${entityNaming.name}Request.cs`, "backend/module/UpdateEntityRequest.cs.hbs", templateContext, templatesDir, result, dryRun);

            // AutoMapper Profile
            await createProjectFile(
                  join(appDir, "Mapping"),
                  `${entityNaming.name}MappingProfile.cs`,
                  "backend/module/EntityMappingProfile.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );
      }

      // Resources (locale files)
      const resourcesDir = join(appDir, "Resources");
      await createProjectFile(resourcesDir, "en.json", "backend/module/en.json.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(resourcesDir, "ar.json", "backend/module/ar.json.hbs", templateContext, templatesDir, result, dryRun);

      // ─── 3. Create Infrastructure Project ───────────────────────
      const infraDir = join(moduleDir, `${naming.name}.Infrastructure`);
      await createProjectFile(infraDir, `${naming.name}.Infrastructure.csproj`, "backend/module/Infrastructure.csproj.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(infraDir, "DependencyInjection.cs", "backend/module/InfrastructureDI.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(
            join(infraDir, "Persistence"),
            `${naming.name}DbContext.cs`,
            "backend/module/DbContext.cs.hbs",
            templateContext,
            templatesDir,
            result,
            dryRun
      );

      // Enterprise Multi-Database derived contexts
      await createProjectFile(
            join(infraDir, "Persistence"),
            `ProviderDbContexts.cs`,
            "backend/module/ProviderDbContexts.cs.hbs",
            templateContext,
            templatesDir,
            result,
            dryRun
      );

      // Module-Specific Unit of Work Implementation (Persistence)
      await createProjectFile(
            join(infraDir, "Persistence"),
            `${naming.name}UnitOfWork.cs`,
            "backend/module/ModuleUnitOfWork.cs.hbs",
            templateContext,
            templatesDir,
            result,
            dryRun
      );

      // Design-time factory for EF Core migration tools (add-migration, update-database)
      // Without this, migrations fail with "Cannot resolve scoped service from root provider"
      await createProjectFile(
            infraDir,
            `${naming.name}DbContextFactory.cs`,
            "backend/module/DbContextFactory.cs.hbs",
            templateContext,
            templatesDir,
            result,
            dryRun
      );

      // Repository Implementation (skipped if --with-no-entity)
      if (!withNoEntity && entityNaming) {
            await createProjectFile(
                  join(infraDir, "Persistence", "Repositories"),
                  `${entityNaming.name}Repository.cs`,
                  "backend/module/EntityRepository.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );
      }

      // ─── 3b. Background Jobs (Soft-Delete Cleanup) ─────────────
      if (cleanerBgService) {
            await createProjectFile(
                  join(infraDir, "BackgroundJobs"),
                  `${naming.name}SoftDeleteCleanupJob.cs`,
                  "backend/module/SoftDeleteCleanupJob.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );
      }

      // ─── 3c. Module Seeder (CLI seed support) ──────────────────
      await createProjectFile(
            join(infraDir, "Persistence"),
            `${naming.name}ModuleSeeder.cs`,
            "backend/module/ModuleSeeder.cs.hbs",
            templateContext, templatesDir, result, dryRun
      );

      // ─── 4. Create Controller in Host (skipped if --with-no-entity) ─────
      if (!withNoEntity && entityNaming) {
            const controllersDir = join(config.paths.backend.hostDir, "Controllers", naming.name);
            await createProjectFile(
                  controllersDir,
                  `${entityNaming.namePlural}Controller.cs`,
                  "backend/module/EntityController.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );
      }

      // ─── 5. Auto-wiring ─────────────────────────────────────────

      if (!dryRun) {
            log.blank();
            log.header("Auto-Wiring");

            // 4a. Add to .sln
            try {
                  addModuleToSln(config.paths.backend.solutionFile, naming.name);
                  log.modified(`${config.paths.backend.solutionFile.split(/[/\\]/).pop()} (added ${naming.name} projects)`);
                  result.filesModified.push(config.paths.backend.solutionFile);
            } catch (e) {
                  log.warn(`Could not modify .sln: ${(e as Error).message}`);
            }

            // 4b. Add ProjectReference to API.csproj
            try {
                  wireApiCsproj(config.paths.backend.apiCsproj, naming.name);
                  log.modified("API.csproj (added ProjectReference)");
                  result.filesModified.push(config.paths.backend.apiCsproj);
            } catch (e) {
                  log.warn(`Could not modify API.csproj: ${(e as Error).message}`);
            }

            // 4c. Add to Program.cs
            try {
                  wireProgramCs(config.paths.backend.programCs, naming.name);
                  log.modified("Program.cs (added module registration)");
                  result.filesModified.push(config.paths.backend.programCs);
            } catch (e) {
                  log.warn(`Could not modify Program.cs: ${(e as Error).message}`);
            }

            // 4d. Seed permissions in Identity's PermissionSeeder.cs (only if entity exists)
            if (!withNoEntity && entityNaming) {
                  try {
                        const seederPath = join(
                              config.paths.backend.modulesDir,
                              "Identity", "Identity.Infrastructure", "Persistence", "Seeding", "PermissionSeeder.cs"
                        );
                        if (existsSync(seederPath)) {
                              wirePermissionSeeder(seederPath, entityNaming, naming.name);
                              log.modified("PermissionSeeder.cs (added module permissions)");
                              result.filesModified.push(seederPath);
                        } else {
                              log.warn("PermissionSeeder.cs not found — skipping permission seeding");
                        }
                  } catch (e) {
                        log.warn(`Could not modify PermissionSeeder.cs: ${(e as Error).message}`);
                  }
            }

            // 4e. Wire cleanup job into BackgroundJobsConfiguration.cs
            if (cleanerBgService) {
                  try {
                        const bgConfigPath = join(
                              config.paths.backend.hostDir, "Extensions", "BackgroundJobsConfiguration.cs"
                        );
                        if (existsSync(bgConfigPath)) {
                              wireCleanupJobRegistration(bgConfigPath, naming);
                              log.modified("BackgroundJobsConfiguration.cs (added cleanup job)");
                              result.filesModified.push(bgConfigPath);
                        } else {
                              log.warn("BackgroundJobsConfiguration.cs not found — skipping cleanup job wiring");
                        }
                  } catch (e) {
                        log.warn(`Could not wire cleanup job: ${(e as Error).message}`);
                  }
            }

            // 4f. Wire database config in appsettings.json
            try {
                  const appsettingsPath = join(config.paths.backend.hostDir, "appsettings.json");
                  if (existsSync(appsettingsPath)) {
                        wireAppsettingsDatabase(appsettingsPath, naming.name);
                        log.modified("appsettings.json (added module database config)");
                        result.filesModified.push(appsettingsPath);
                  } else {
                        log.warn("appsettings.json not found — skipping database config");
                  }
            } catch (e) {
                  log.warn(`Could not modify appsettings.json: ${(e as Error).message}`);
            }

            // 4g. Wire docker-compose.yml service block (microservice mode)
            try {
                  const dockerPath = join(config.paths.backend.root, "docker-compose.yml");
                  if (existsSync(dockerPath)) {
                        wireDockerCompose(dockerPath, naming);
                        log.modified("docker-compose.yml (added module service)");
                        result.filesModified.push(dockerPath);
                  }
            } catch (e) {
                  log.warn(`Could not modify docker-compose.yml: ${(e as Error).message}`);
            }

            // 4h. Wire ServiceDiscovery in appsettings.json
            let allocatedPort = 0;
            try {
                  const appsettingsPath = join(config.paths.backend.hostDir, "appsettings.json");
                  if (existsSync(appsettingsPath)) {
                        allocatedPort = wireServiceDiscovery(appsettingsPath, naming.name);
                        if (allocatedPort) {
                              log.modified(`appsettings.json (added ServiceDiscovery for ${naming.name} on port ${allocatedPort})`);
                        }
                  }
            } catch (e) {
                  log.warn(`Could not wire ServiceDiscovery: ${(e as Error).message}`);
            }

            // 4i. Wire gateway docker-compose env var
            try {
                  const dockerPath = join(config.paths.backend.root, "docker-compose.yml");
                  if (existsSync(dockerPath)) {
                        wireGatewayDockerEnv(dockerPath, naming);
                  }
            } catch (e) {
                  log.warn(`Could not wire gateway env: ${(e as Error).message}`);
            }

            // 4j. Wire frontend .env with module API URL (includes allocated port)
            try {
                  wireFrontendEnv(config.paths.frontend.root, naming, allocatedPort);
                  log.modified(".env (added module API URL)");
            } catch (e) {
                  log.warn(`Could not wire frontend .env: ${(e as Error).message}`);
            }
      }

      return result;
}

// ─── Helpers ──────────────────────────────────────────────────

async function createProjectFile(
      dir: string,
      fileName: string,
      templatePath: string,
      context: Record<string, unknown>,
      templatesDir: string,
      result: BackendModuleResult,
      dryRun: boolean
): Promise<void> {
      const filePath = join(dir, fileName);
      const content = renderTemplate(templatesDir, templatePath, context);
      // C# files use CRLF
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

function ensureDirLogged(
      dir: string,
      result: BackendModuleResult,
      dryRun: boolean
): void {
      if (dryRun) {
            log.dryRun(`${dir}/`);
      } else {
            ensureDir(dir);
      }
}

/**
 * Add ProjectReferences from API.csproj → Infrastructure.csproj & Application.csproj
 */
function wireApiCsproj(apiCsprojPath: string, moduleName: string): void {
      let content = readFile(apiCsprojPath);
      const infraRef = `    <ProjectReference Include="..\\..\\Modules\\${moduleName}\\${moduleName}.Infrastructure\\${moduleName}.Infrastructure.csproj" />`;
      const appRef = `    <ProjectReference Include="..\\..\\Modules\\${moduleName}\\${moduleName}.Application\\${moduleName}.Application.csproj" />`;

      const refsToAdd: string[] = [];
      if (!content.includes(`${moduleName}.Infrastructure.csproj`)) refsToAdd.push(infraRef);
      if (!content.includes(`${moduleName}.Application.csproj`)) refsToAdd.push(appRef);

      if (refsToAdd.length === 0) return;

      // Find the ProjectReference ItemGroup and insert before its closing tag
      const projectRefMarker = '<ProjectReference Include=';
      if (content.includes(projectRefMarker)) {
            const lastRef = content.lastIndexOf(projectRefMarker);
            const closingTag = content.indexOf("</ItemGroup>", lastRef);
            if (closingTag !== -1) {
                  const before = content.slice(0, closingTag);
                  const after = content.slice(closingTag);
                  const newContent = before + refsToAdd.join("\r\n") + "\r\n  " + after;
                  writeFileSync(apiCsprojPath, newContent, "utf-8");
                  return;
            }
      }

      // Fallback: insert before </Project>
      insertBefore(apiCsprojPath, "</Project>", `  <ItemGroup>\r\n  ${refsToAdd.join("\r\n  ")}\r\n  </ItemGroup>\r\n\r\n`);
}

/**
 * Add module registration to Program.cs:
 * 1. Add "using {Module}.Infrastructure;" import
 * 2. Add a conditional block with mediatR assembly + module services registration
 */
function wireProgramCs(programCsPath: string, moduleName: string): void {
      let content = readFile(programCsPath);

      // 1. Add using statement
      const usingLine = `using ${moduleName}.Infrastructure;\r\n`;
      if (!content.includes(usingLine.trim())) {
            // Insert after the last "using" import
            const lastUsing = content.lastIndexOf("using ");
            const endOfLine = content.indexOf("\r\n", lastUsing);
            if (endOfLine !== -1) {
                  content =
                        content.slice(0, endOfLine + 2) +
                        usingLine +
                        content.slice(endOfLine + 2);
            }
      }

      // 2. Add module registration as its own conditional block
      const moduleReg = `builder.Services.Add${moduleName}Module(builder.Configuration);`;
      if (!content.includes(moduleReg)) {
            // Find the closing "}" of the last module registration block before AddCoreApplication
            const coreAppLine = "builder.Services.AddCoreApplication(";
            const coreAppIdx = content.indexOf(coreAppLine);
            if (coreAppIdx !== -1) {
                  // Find the line with "// Register Core Application" comment above it
                  const commentLine = "// Register Core Application";
                  const commentIdx = content.lastIndexOf(commentLine, coreAppIdx);
                  if (commentIdx !== -1) {
                        // Find the start of this comment line (go back to newline)
                        const lineStart = content.lastIndexOf("\r\n", commentIdx);
                        const insertPoint = lineStart !== -1 ? lineStart : commentIdx;
                        const newBlock =
                              `\r\nif (isMonolith || moduleName.Equals("${moduleName}", StringComparison.OrdinalIgnoreCase))\r\n` +
                              `{\r\n` +
                              `    mediatRAssemblies.Add(typeof(${moduleName}.Application.DependencyInjection));\r\n` +
                              `    ${moduleReg}\r\n` +
                              `}\r\n`;
                        content =
                              content.slice(0, insertPoint) +
                              newBlock +
                              content.slice(insertPoint);
                  }
            }
      }

      writeFileSync(programCsPath, content, "utf-8");
}

/**
 * Append CRUD permissions for the new module to Identity's PermissionSeeder.cs.
 * Inserts P() calls before the closing "};" of the GetDefinitions() list.
 */
function wirePermissionSeeder(seederPath: string, naming: NamingContext, moduleName: string): void {
      let content = readFile(seederPath);

      // Check if permissions for this module already exist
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
 * Wire the module's SoftDeleteCleanupJob into BackgroundJobsConfiguration.cs.
 * Adds both DI registration (AddBackgroundJobsConfiguration) and recurring job scheduling (RegisterRecurringJobs).
 */
function wireCleanupJobRegistration(bgConfigPath: string, naming: NamingContext): void {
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
      //    Insert INSIDE the "if (cleanupOptions.Enabled)" block where moduleName is declared
      const registerMethodMarker = "public static void RegisterRecurringJobs(";
      const registerIdx = content.indexOf(registerMethodMarker);
      if (registerIdx !== -1) {
            const scheduleBlock =
                  `\r\n            // Register ${naming.name} cleanup job\r\n` +
                  `            {\r\n` +
                  `                var ${naming.camelName}Loaded = string.IsNullOrEmpty(moduleName)\r\n` +
                  `                    || moduleName.Equals("${naming.name}", StringComparison.OrdinalIgnoreCase);\r\n` +
                  `                if (${naming.camelName}Loaded)\r\n` +
                  `                {\r\n` +
                  `                    RecurringJob.AddOrUpdate<${jobType}>(\r\n` +
                  `                        "${naming.kebabName}-soft-delete-cleanup",\r\n` +
                  `                        job => job.ExecuteAsync(CancellationToken.None),\r\n` +
                  `                        cleanupOptions.CronExpression,\r\n` +
                  `                        new RecurringJobOptions\r\n` +
                  `                        {\r\n` +
                  `                            TimeZone = TimeZoneInfo.Local,\r\n` +
                  `                            MisfireHandling = MisfireHandlingMode.Relaxed,\r\n` +
                  `                        }\r\n` +
                  `                    );\r\n` +
                  `                }\r\n` +
                  `            }\r\n`;

            // Find the "Deferred Email Processing" comment as boundary —
            // everything before it is inside the "if (cleanupOptions.Enabled)" block
            const emailMarker = "Deferred Email Processing";
            const emailIdx = content.indexOf(emailMarker, registerIdx);
            if (emailIdx !== -1) {
                  // Find the closing "}" of the cleanupOptions.Enabled block, just before the email section
                  const cleanupCloseIdx = content.lastIndexOf("}", emailIdx);
                  if (cleanupCloseIdx !== -1 && cleanupCloseIdx > registerIdx) {
                        content = content.slice(0, cleanupCloseIdx) + scheduleBlock + "        " + content.slice(cleanupCloseIdx);
                  }
            } else {
                  // Fallback: find the method closing brace (before UseBackgroundJobsConfiguration)
                  const nextMethodMarker = "public static IApplicationBuilder UseBackgroundJobsConfiguration(";
                  const nextMethodIdx = content.indexOf(nextMethodMarker, registerIdx);
                  if (nextMethodIdx !== -1) {
                        const methodCloseIdx = content.lastIndexOf("    }", nextMethodIdx);
                        if (methodCloseIdx !== -1 && methodCloseIdx > registerIdx) {
                              content = content.slice(0, methodCloseIdx) + scheduleBlock + content.slice(methodCloseIdx);
                        }
                  }
            }
      }

      // 3. Add the using statement for the module
      const usingLine = `using ${naming.name}.Infrastructure.BackgroundJobs;\r\n`;
      if (!content.includes(usingLine.trim())) {
            // Insert after the last "using" import at the top of the file
            const namespaceIdx = content.indexOf("namespace ");
            if (namespaceIdx !== -1) {
                  // Find the last using before the namespace
                  const beforeNamespace = content.slice(0, namespaceIdx);
                  const lastUsing = beforeNamespace.lastIndexOf("using ");
                  const endOfLine = content.indexOf("\r\n", lastUsing);
                  if (endOfLine !== -1) {
                        content = content.slice(0, endOfLine + 2) + usingLine + content.slice(endOfLine + 2);
                  }
            }
      }

      writeFileSync(bgConfigPath, content, "utf-8");
}

/**
 * Wire the module's database configuration into appsettings.json.
 * Adds an entry under Database.Modules.{ModuleName} with default SqlServer config.
 */
function wireAppsettingsDatabase(appsettingsPath: string, moduleName: string): void {
      const raw = readFile(appsettingsPath);
      const json = JSON.parse(stripJsonComments(raw));

      // Ensure Database.Modules exists
      if (!json.Database) json.Database = {};
      if (!json.Database.Modules) json.Database.Modules = {};

      // Skip if already configured
      if (json.Database.Modules[moduleName]) return;

      json.Database.Modules[moduleName] = {
            Provider: "SqlServer",
            ConnectionString: `Server=.\\Seif;Database=${moduleName};Trusted_Connection=True;TrustServerCertificate=True;`,
            Schema: null,
      };

      writeFileSync(appsettingsPath, JSON.stringify(json, null, 2) + "\n", "utf-8");
}

/**
 * Wire a new service block into docker-compose.yml for microservice mode.
 * Auto-calculates the next port by scanning existing "500X:8080" patterns.
 */
function wireDockerCompose(dockerPath: string, naming: NamingContext): void {
      let content = readFile(dockerPath);
      const kebab = naming.kebabName.toLowerCase();

      // Skip if already wired
      if (content.includes(`MODULE_NAME=${naming.name}`)) return;

      // Find next available port by scanning for "500X:8080" patterns
      const portPattern = /"(50\d+):8080"/g;
      let maxPort = 5000;
      let m: RegExpExecArray | null;
      while ((m = portPattern.exec(content)) !== null) {
            const port = parseInt(m[1], 10);
            if (port > maxPort) maxPort = port;
      }
      const nextPort = maxPort + 1;

      const serviceBlock =
            `\n  # ── ${naming.name} Module — Port ${nextPort} (uses SQL Server) ──\n` +
            `  ${kebab}:\n` +
            `    build:\n` +
            `      context: .\n` +
            `      dockerfile: Dockerfile\n` +
            `    ports:\n` +
            `      - "${nextPort}:8080"\n` +
            `    environment:\n` +
            `      - ASPNETCORE_ENVIRONMENT=Development\n` +
            `      - MODULE_NAME=${naming.name}\n` +
            `      - Cache__RedisConnectionString=redis:6379\n` +
            `      - EventBus__RabbitMqHost=rabbitmq\n` +
            `      # SQL Server: .\\Seif → host.docker.internal\\SEIF with SQL Auth\n` +
            `      - Database__Modules__${naming.name}__ConnectionString=Server=host.docker.internal\\SEIF;Database=${naming.name};User Id=sa;Password=15987412;TrustServerCertificate=True;\n` +
            `    depends_on:\n` +
            `      redis:\n` +
            `        condition: service_started\n` +
            `      rabbitmq:\n` +
            `        condition: service_healthy\n` +
            `    networks:\n` +
            `      - nexora-network\n`;

      // Insert before the Redis service block
      const redisMarker = "  # ── Redis";
      const redisIdx = content.indexOf(redisMarker);
      if (redisIdx !== -1) {
            content = content.slice(0, redisIdx) + serviceBlock + "\n" + content.slice(redisIdx);
      } else {
            // Fallback: insert before "volumes:" section
            const volumesIdx = content.indexOf("volumes:");
            if (volumesIdx !== -1) {
                  content = content.slice(0, volumesIdx) + serviceBlock + "\n" + content.slice(volumesIdx);
            }
      }

      writeFileSync(dockerPath, content, "utf-8");
}

/**
 * Wire ServiceDiscovery entry in appsettings.json for the API gateway.
 * Returns the port number assigned, or 0 if skipped.
 */
function wireServiceDiscovery(appsettingsPath: string, moduleName: string): number {
      const raw = readFile(appsettingsPath);
      const json = JSON.parse(stripJsonComments(raw));

      if (!json.ServiceDiscovery) json.ServiceDiscovery = {};
      if (!json.ServiceDiscovery.Services) json.ServiceDiscovery.Services = {};

      // Skip if already configured
      if (json.ServiceDiscovery.Services[moduleName]) return 0;

      // Determine port: scan existing services for max port
      let maxPort = 5000;
      for (const url of Object.values(json.ServiceDiscovery.Services) as string[]) {
            const m = url.match(/:([\d]+)$/);
            if (m) {
                  const port = parseInt(m[1], 10);
                  if (port > maxPort) maxPort = port;
            }
      }

      // Also scan Database.Modules to find the count
      const moduleCount = json.Database?.Modules ? Object.keys(json.Database.Modules).length : 0;
      const nextPort = Math.max(maxPort + 1, 5000 + moduleCount + 1);

      json.ServiceDiscovery.Services[moduleName] = `http://localhost:${nextPort}`;

      writeFileSync(appsettingsPath, JSON.stringify(json, null, 2) + "\n", "utf-8");
      return nextPort;
}

/**
 * Wire the gateway service section in docker-compose.yml with ServiceDiscovery
 * env var for the new module.
 */
function wireGatewayDockerEnv(dockerPath: string, naming: NamingContext): void {
      let content = readFile(dockerPath);
      const kebab = naming.kebabName.toLowerCase();
      const envVar = `ServiceDiscovery__Services__${naming.name}=http://${kebab}:8080`;

      // Skip if already wired
      if (content.includes(envVar)) return;

      // Also add Database__Modules__{Name}__ConnectionString for the gateway
      const dbEnvVar = `Database__Modules__${naming.name}__ConnectionString=Server=host.docker.internal\\SEIF;Database=${naming.name};User Id=sa;Password=15987412;TrustServerCertificate=True;`;

      // Find the gateway service's environment section
      // Look for the last ServiceDiscovery__Services__ line in the gateway block
      const gatewayMarker = "MODULE_NAME=Gateway";
      const gatewayIdx = content.indexOf(gatewayMarker);
      if (gatewayIdx === -1) return;

      // Find last ServiceDiscovery env var
      const gatewayEnd = content.indexOf("depends_on:", gatewayIdx);
      if (gatewayEnd === -1) return;

      const gatewayEnvSection = content.slice(gatewayIdx, gatewayEnd);

      // Find last line starting with "      - ServiceDiscovery__" or "      - Database__Modules__"
      const lines = gatewayEnvSection.split("\n");
      let lastRelevantLineOffset = -1;
      let cumOffset = gatewayIdx;
      for (const line of lines) {
            if (line.includes("ServiceDiscovery__Services__") || line.includes("Database__Modules__")) {
                  lastRelevantLineOffset = cumOffset + line.length;
            }
            cumOffset += line.length + 1; // +1 for newline
      }

      if (lastRelevantLineOffset === -1) return;

      // Insert the new env vars after the last relevant line
      const insertions =
            `\n      - ${envVar}` +
            (content.includes(dbEnvVar) ? "" : `\n      - ${dbEnvVar}`);

      content = content.slice(0, lastRelevantLineOffset) + insertions + content.slice(lastRelevantLineOffset);

      writeFileSync(dockerPath, content, "utf-8");
}

/**
 * Wire frontend .env and .env.example with module-specific API URL.
 *
 * Creates .env if missing (with base NEXT_PUBLIC_API_URL).
 * Appends NEXT_PUBLIC_{MODULE}_API_URL= for microservice readiness.
 * Values are left empty so monolith mode uses the fallback automatically.
 */
function wireFrontendEnv(frontendRoot: string, naming: NamingContext, port?: number): void {
      const envPath = join(frontendRoot, ".env");
      const envExamplePath = join(frontendRoot, ".env.example");

      const envVarName = `NEXT_PUBLIC_${naming.name.toUpperCase()}_API_URL`;
      const envValue = port ? `http://localhost:${port}/api` : "";
      const envLine = `${envVarName}=${envValue}`;
      const commentLine = `# ${naming.name} Module (leave empty to use NEXT_PUBLIC_API_URL as fallback)`;

      // Base .env content if file doesn't exist yet
      const baseEnvContent = [
            "# ============================================",
            "# NEXORA Frontend Environment Variables",
            "# ============================================",
            "",
            "# Base API URL (monolith mode - all modules use this)",
            "NEXT_PUBLIC_API_URL=https://localhost:5001/api",
            "",
            "# ── Module-Specific API URLs (microservice mode) ──",
            "# Leave empty to use NEXT_PUBLIC_API_URL as fallback",
            "",
      ].join("\n");

      // Wire .env
      if (!existsSync(envPath)) {
            writeFileSync(envPath, baseEnvContent + `${commentLine}\n${envLine}\n`, "utf-8");
      } else {
            let content = readFileSync(envPath, "utf-8");
            if (!content.includes(envVarName)) {
                  // Ensure trailing newline before appending
                  if (!content.endsWith("\n")) content += "\n";
                  content += `\n${commentLine}\n${envLine}\n`;
                  writeFileSync(envPath, content, "utf-8");
            }
      }

      // Wire .env.example (same logic)
      if (!existsSync(envExamplePath)) {
            writeFileSync(envExamplePath, baseEnvContent + `${commentLine}\n${envLine}\n`, "utf-8");
      } else {
            let content = readFileSync(envExamplePath, "utf-8");
            if (!content.includes(envVarName)) {
                  if (!content.endsWith("\n")) content += "\n";
                  content += `\n${commentLine}\n${envLine}\n`;
                  writeFileSync(envExamplePath, content, "utf-8");
            }
      }

      // Wire ENV_MAP in api-factory.ts (Next.js requires static string literals)
      const apiFactoryPath = join(frontendRoot, "src", "core", "services", "api-factory.ts");
      if (existsSync(apiFactoryPath)) {
            let content = readFileSync(apiFactoryPath, "utf-8");
            const mapEntry = `${naming.name.toUpperCase()}: process.env.${envVarName}`;
            if (!content.includes(mapEntry)) {
                  const marker = "// ── Add new modules below this line ──";
                  const markerIdx = content.indexOf(marker);
                  if (markerIdx !== -1) {
                        const insertPoint = markerIdx + marker.length;
                        const newEntry = `\n      ${mapEntry},`;
                        content = content.slice(0, insertPoint) + newEntry + content.slice(insertPoint);
                        writeFileSync(apiFactoryPath, content, "utf-8");
                  }
            }
      }
}
