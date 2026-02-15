/**
 * Backend Module Generator
 *
 * Creates the 3-project backend module structure and performs auto-wiring
 * into the solution file, Program.cs, and API.csproj.
 */

import { join } from "path";
import { existsSync, writeFileSync } from "fs";
import { createFile, ensureDir, readFile, insertBefore, insertAfter, normalizeEndings } from "../../utils/file-ops.js";
import { renderTemplate } from "../../utils/template-engine.js";
import { createNamingContext, type NamingContext } from "../../utils/naming.js";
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

      const result: BackendModuleResult = {
            filesCreated: [],
            filesModified: [],
      };

      const templateContext = {
            module: naming,
            targetFramework: config.defaults.targetFramework,
            cacheable,
      };

      log.header(`Backend Module: ${naming.name}`);

      // ─── 1. Create Domain Project ───────────────────────────────
      const domainDir = join(moduleDir, `${naming.name}.Domain`);
      await createProjectFile(domainDir, `${naming.name}.Domain.csproj`, "backend/module/Domain.csproj.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(domainDir, "GlobalUsings.cs", "backend/module/GlobalUsings.cs.hbs", templateContext, templatesDir, result, dryRun);

      // Domain Entity
      await createProjectFile(
            join(domainDir, "Entities"),
            `${naming.name}.cs`,
            "backend/module/Entity.cs.hbs",
            templateContext, templatesDir, result, dryRun
      );

      // Domain Repository Interface
      await createProjectFile(
            join(domainDir, "Interfaces"),
            `I${naming.name}Repository.cs`,
            "backend/module/IEntityRepository.cs.hbs",
            templateContext, templatesDir, result, dryRun
      );

      // ─── 2. Create Application Project ──────────────────────────
      const appDir = join(moduleDir, `${naming.name}.Application`);
      await createProjectFile(appDir, `${naming.name}.Application.csproj`, "backend/module/Application.csproj.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(appDir, "DependencyInjection.cs", "backend/module/ApplicationDI.cs.hbs", templateContext, templatesDir, result, dryRun);

      // Commands (CQRS)
      const commandsDir = join(appDir, "Commands");
      await createProjectFile(commandsDir, `${naming.name}Commands.cs`, "backend/module/EntityCommands.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(commandsDir, `Create${naming.name}CommandHandler.cs`, "backend/module/CreateEntityCommandHandler.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(commandsDir, `Update${naming.name}CommandHandler.cs`, "backend/module/UpdateEntityCommandHandler.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(commandsDir, `Delete${naming.name}CommandHandler.cs`, "backend/module/DeleteEntityCommandHandler.cs.hbs", templateContext, templatesDir, result, dryRun);

      // Queries (CQRS)
      const queriesDir = join(appDir, "Queries");
      await createProjectFile(queriesDir, `${naming.name}Queries.cs`, "backend/module/EntityQueries.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(queriesDir, `Get${naming.namePlural}QueryHandler.cs`, "backend/module/GetEntitiesQueryHandler.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(queriesDir, `Get${naming.name}ByIdQueryHandler.cs`, "backend/module/GetEntityByIdQueryHandler.cs.hbs", templateContext, templatesDir, result, dryRun);

      // DTOs
      const dtosDir = join(appDir, "DTOs");
      await createProjectFile(dtosDir, `${naming.name}ListResponse.cs`, "backend/module/EntityListResponse.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(dtosDir, `${naming.name}Response.cs`, "backend/module/EntityResponse.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(dtosDir, `Create${naming.name}Request.cs`, "backend/module/CreateEntityRequest.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(dtosDir, `Update${naming.name}Request.cs`, "backend/module/UpdateEntityRequest.cs.hbs", templateContext, templatesDir, result, dryRun);

      // AutoMapper Profile
      await createProjectFile(
            join(appDir, "Mapping"),
            `${naming.name}MappingProfile.cs`,
            "backend/module/EntityMappingProfile.cs.hbs",
            templateContext, templatesDir, result, dryRun
      );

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

      // Repository Implementation
      await createProjectFile(
            join(infraDir, "Persistence", "Repositories"),
            `${naming.name}Repository.cs`,
            "backend/module/EntityRepository.cs.hbs",
            templateContext, templatesDir, result, dryRun
      );

      // ─── 3b. Background Jobs (Soft-Delete Cleanup) ─────────────
      if (cleanerBgService) {
            await createProjectFile(
                  join(infraDir, "BackgroundJobs"),
                  `${naming.name}SoftDeleteCleanupJob.cs`,
                  "backend/module/SoftDeleteCleanupJob.cs.hbs",
                  templateContext, templatesDir, result, dryRun
            );
      }

      // ─── 4. Create Controller in Host ───────────────────────────
      const controllersDir = join(config.paths.backend.hostDir, "Controllers");
      await createProjectFile(
            controllersDir,
            `${naming.namePlural}Controller.cs`,
            "backend/module/EntityController.cs.hbs",
            templateContext, templatesDir, result, dryRun
      );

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

            // 4d. Seed permissions in Identity's DatabaseSeeder.cs
            try {
                  const seederPath = join(
                        config.paths.backend.modulesDir,
                        "Identity", "Identity.Infrastructure", "Persistence", "DatabaseSeeder.cs"
                  );
                  if (existsSync(seederPath)) {
                        wirePermissionSeeder(seederPath, naming);
                        log.modified("DatabaseSeeder.cs (added module permissions)");
                        result.filesModified.push(seederPath);
                  } else {
                        log.warn("DatabaseSeeder.cs not found — skipping permission seeding");
                  }
            } catch (e) {
                  log.warn(`Could not modify DatabaseSeeder.cs: ${(e as Error).message}`);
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
 * Append CRUD permissions for the new module to Identity's DatabaseSeeder.cs.
 * Inserts CreatePermission() calls before the closing "};"
 * of the permissions list, matching the existing seeder pattern.
 */
function wirePermissionSeeder(seederPath: string, naming: NamingContext): void {
      let content = readFile(seederPath);

      // Check if permissions for this module already exist
      const resourceKey = naming.kebabNamePlural;
      if (content.includes(`"${resourceKey}"`)) {
            return; // Already seeded
      }

      // Build the 4 CRUD permission entries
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

      // Build the C# code block
      const lines = permissions.map(p =>
            `                CreatePermission(\r\n` +
            `                    "${resourceKey}",\r\n` +
            `                    "${p.action}",\r\n` +
            `                    "${p.descEn}",\r\n` +
            `                    "${p.descAr}",\r\n` +
            `                    "${category}",\r\n` +
            `                    "${p.nameEn}",\r\n` +
            `                    "${p.nameAr}"\r\n` +
            `                )`
      ).join(",\r\n");

      const block = `\r\n                // === ${naming.name.toUpperCase()} MANAGEMENT (4 permissions) ===\r\n${lines},`;

      // Find the closing "};" of the permissions list
      // Look for the pattern: "            };" that ends the "var permissions = new List<Permission>" block
      const permListEnd = content.indexOf("var permissions = new List<Permission>");
      if (permListEnd === -1) return;

      // Find the "};" that closes this list (search forward from the list start)
      let braceDepth = 0;
      let listClosingIdx = -1;
      let foundStart = false;
      for (let i = permListEnd; i < content.length; i++) {
            if (content[i] === "{" && !foundStart) {
                  foundStart = true;
                  braceDepth = 1;
                  continue;
            }
            if (foundStart) {
                  if (content[i] === "{") braceDepth++;
                  if (content[i] === "}") {
                        braceDepth--;
                        if (braceDepth === 0) {
                              // This is the closing "}" — but we need to find the ";" after it
                              listClosingIdx = i;
                              break;
                        }
                  }
            }
      }

      if (listClosingIdx === -1) return;

      // Find the last newline before the closing "};" to insert before it
      const lastNewline = content.lastIndexOf("\r\n", listClosingIdx);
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
      //    Insert before the closing "}" of RegisterRecurringJobs method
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

            // Find the closing brace of RegisterRecurringJobs method
            // Search for the UseBackgroundJobsConfiguration method as a boundary
            const nextMethodMarker = "public static IApplicationBuilder UseBackgroundJobsConfiguration(";
            const nextMethodIdx = content.indexOf(nextMethodMarker, registerIdx);
            if (nextMethodIdx !== -1) {
                  // The method closing "    }" should be just before the next method
                  const methodCloseIdx = content.lastIndexOf("    }", nextMethodIdx);
                  if (methodCloseIdx !== -1 && methodCloseIdx > registerIdx) {
                        content = content.slice(0, methodCloseIdx) + scheduleBlock + content.slice(methodCloseIdx);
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

