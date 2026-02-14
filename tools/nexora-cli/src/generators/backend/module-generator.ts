/**
 * Backend Module Generator
 *
 * Creates the 3-project backend module structure and performs auto-wiring
 * into the solution file, Program.cs, and API.csproj.
 */

import { join } from "path";
import { writeFileSync } from "fs";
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
      /** Whether the module should include audit logging support (default: true) */
      auditable?: boolean;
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
      const auditable = moduleOptions.auditable !== false; // default true

      const result: BackendModuleResult = {
            filesCreated: [],
            filesModified: [],
      };

      const templateContext = {
            module: naming,
            targetFramework: config.defaults.targetFramework,
            auditable,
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
 * 2. Add "builder.Services.Add{Module}Module(builder.Configuration);" registration
 * 3. Add "typeof({Module}.Application.DependencyInjection)" to AddCoreApplication call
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

      // 2. Add module registration after existing module registrations
      const moduleReg = `builder.Services.Add${moduleName}Module(builder.Configuration);`;
      if (!content.includes(moduleReg)) {
            // Find the Identity module registration to insert after it
            const identityReg = "builder.Services.AddIdentityModule(builder.Configuration);";
            const identityIdx = content.indexOf(identityReg);
            if (identityIdx !== -1) {
                  const insertAt = identityIdx + identityReg.length;
                  content =
                        content.slice(0, insertAt) +
                        `\r\n\r\n// Register ${moduleName} Module\r\n${moduleReg}` +
                        content.slice(insertAt);
            }
      }

      // 3. Add assembly to AddCoreApplication call
      const coreAppCall = "builder.Services.AddCoreApplication(";
      const assemblyRef = `typeof(${moduleName}.Application.DependencyInjection)`;
      if (!content.includes(assemblyRef)) {
            const coreAppIdx = content.indexOf(coreAppCall);
            if (coreAppIdx !== -1) {
                  // Find the closing ");
                  const closingParen = content.indexOf(");", coreAppIdx);
                  if (closingParen !== -1) {
                        // Insert before the closing paren
                        content =
                              content.slice(0, closingParen) +
                              `, ${assemblyRef}` +
                              content.slice(closingParen);
                  }
            }
      }

      writeFileSync(programCsPath, content, "utf-8");
}
