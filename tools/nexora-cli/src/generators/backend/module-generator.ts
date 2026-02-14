/**
 * Backend Module Generator
 *
 * Creates the 3-project backend module structure and performs auto-wiring
 * into the solution file, Program.cs, and API.csproj.
 */

import { join } from "path";
import { writeFileSync } from "fs";
import { createFile, ensureDir, readFile, insertBefore, insertAfter, normalizeEndings } from "../../utils/file-ops";
import { renderTemplate } from "../../utils/template-engine";
import { createNamingContext, type NamingContext } from "../../utils/naming";
import { addModuleToSln } from "./sln-modifier";
import { log } from "../../utils/logger";
import type { ResolvedConfig } from "../../config/nexora-config";

export interface BackendModuleResult {
      filesCreated: string[];
      filesModified: string[];
}

/**
 * Generate the complete backend module (3-project structure + auto-wiring).
 */
export async function generateBackendModule(
      moduleName: string,
      config: ResolvedConfig,
      dryRun = false
): Promise<BackendModuleResult> {
      const naming = createNamingContext(moduleName);
      const moduleDir = join(config.paths.backend.modulesDir, naming.name);
      const templatesDir = config.paths.cli.templatesDir;

      const result: BackendModuleResult = {
            filesCreated: [],
            filesModified: [],
      };

      const templateContext = {
            module: naming,
            targetFramework: config.defaults.targetFramework,
      };

      log.header(`Backend Module: ${naming.name}`);

      // ─── 1. Create Domain Project ───────────────────────────────
      const domainDir = join(moduleDir, `${naming.name}.Domain`);
      await createProjectFile(domainDir, `${naming.name}.Domain.csproj`, "backend/module/Domain.csproj.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(domainDir, "GlobalUsings.cs", "backend/module/GlobalUsings.cs.hbs", templateContext, templatesDir, result, dryRun);
      ensureDirLogged(join(domainDir, "Entities"), result, dryRun);
      ensureDirLogged(join(domainDir, "Interfaces"), result, dryRun);

      // ─── 2. Create Application Project ──────────────────────────
      const appDir = join(moduleDir, `${naming.name}.Application`);
      await createProjectFile(appDir, `${naming.name}.Application.csproj`, "backend/module/Application.csproj.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(appDir, "DependencyInjection.cs", "backend/module/ApplicationDI.cs.hbs", templateContext, templatesDir, result, dryRun);
      ensureDirLogged(join(appDir, "Commands"), result, dryRun);
      ensureDirLogged(join(appDir, "Queries"), result, dryRun);
      ensureDirLogged(join(appDir, "DTOs"), result, dryRun);
      ensureDirLogged(join(appDir, "Mapping"), result, dryRun);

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
      ensureDirLogged(join(infraDir, "Persistence", "Repositories"), result, dryRun);

      // ─── 4. Auto-wiring ─────────────────────────────────────────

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
 * Add ProjectReference from API.csproj → Infrastructure.csproj
 */
function wireApiCsproj(apiCsprojPath: string, moduleName: string): void {
      const content = readFile(apiCsprojPath);
      const refLine = `    <ProjectReference Include="..\\..\\Modules\\${moduleName}\\${moduleName}.Infrastructure\\${moduleName}.Infrastructure.csproj" />`;

      if (content.includes(refLine)) return;

      // Find the first </ItemGroup> and insert before it
      // We want to insert in the ProjectReference ItemGroup
      const projectRefMarker = '<ProjectReference Include=';
      if (content.includes(projectRefMarker)) {
            // Find the closing </ItemGroup> after the last ProjectReference
            const lastRef = content.lastIndexOf(projectRefMarker);
            const closingTag = content.indexOf("</ItemGroup>", lastRef);
            if (closingTag !== -1) {
                  const before = content.slice(0, closingTag);
                  const after = content.slice(closingTag);
                  const newContent = before + refLine + "\r\n  " + after;
                  writeFileSync(apiCsprojPath, newContent, "utf-8");
                  return;
            }
      }

      // Fallback: insert before </Project>
      insertBefore(apiCsprojPath, "</Project>", `  <ItemGroup>\r\n  ${refLine}\r\n  </ItemGroup>\r\n\r\n`);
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
