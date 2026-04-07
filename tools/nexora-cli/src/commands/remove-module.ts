/**
 * remove-module Command
 *
 * Removes a module and undoes all auto-wiring (backend + frontend).
 *
 * Usage:
 *   nexora remove-module Products
 *   nexora remove-module Products --dry-run
 *   nexora remove-module Products --confirm           # Skip confirmation prompt
 *   nexora remove-module Products --backend-only      # Only remove backend
 *   nexora remove-module Products --frontend-only     # Only remove frontend
 *   nexora remove-module --last                       # Remove last created module (both)
 */

import { join } from "path";
import { existsSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { loadConfig } from "../config/nexora-config.js";
import { createNamingContext, toPascalCase, type NamingContext } from "../utils/naming.js";
import { readFile, stripJsonComments } from "../utils/file-ops.js";
import { log } from "../utils/logger.js";
import {
      solutionFolderGuid,
      domainProjectGuid,
      applicationProjectGuid,
      infrastructureProjectGuid,
} from "../utils/guid.js";
import * as readline from "readline";

interface RemoveModuleOptions {
      dryRun?: boolean;
      confirm?: boolean;
      last?: boolean;
      backendOnly?: boolean;
      frontendOnly?: boolean;
}

/** Core modules that --last should never auto-select */
const PROTECTED_MODULES = ["Identity"];
/** Pre-existing frontend modules that --last should never auto-select */
const PROTECTED_FRONTEND_MODULES = ["_template", "auth", "docs", "home", "profile", "system"];

export async function removeModuleCommand(
      name: string | undefined,
      options: RemoveModuleOptions
): Promise<void> {
      const config = loadConfig();

      const doBackend = !options.frontendOnly;
      const doFrontend = !options.backendOnly;

      // Resolve module name from --last if not provided
      let resolvedName = name;
      if (!resolvedName && options.last) {
            // Use backend dir first, then frontend dir for --last auto-detect
            if (doBackend) {
                  resolvedName = findLastModule(config.paths.backend.modulesDir);
            }
            if (!resolvedName && doFrontend) {
                  resolvedName = findLastFrontendModule(config.paths.frontend.modulesDir);
            }
            if (!resolvedName) {
                  log.error("No removable modules found (Identity is protected).");
                  return;
            }
            log.info(`Auto-detected last module: ${resolvedName}`);
      }
      if (!resolvedName) {
            log.error("Module name is required. Use --last to auto-detect.");
            return;
      }

      const moduleName = toPascalCase(resolvedName);
      const naming = createNamingContext(moduleName);

      log.header(`NEXORA CLI — Remove Module: ${naming.name}`);

      if (options.dryRun) {
            log.info("DRY RUN — no files will be deleted or modified");
            log.blank();
      }

      // Gather what will be removed
      const removals: string[] = [];
      const modifications: string[] = [];

      // ─── Backend removals ────────────────────────────────────────
      if (doBackend) {
            // 1. Module directory
            const moduleDir = join(config.paths.backend.modulesDir, naming.name);
            if (existsSync(moduleDir)) removals.push(moduleDir);

            // 2. Controller files (check for any entity-named controllers in Host)
            const controllersDir = join(config.paths.backend.hostDir, "Controllers", naming.name);
            if (existsSync(controllersDir)) {
                  const controllers = readdirSync(controllersDir);
                  for (const file of controllers) {
                        const filePath = join(controllersDir, file);
                        if (file.endsWith("Controller.cs")) {
                              try {
                                    const content = readFileSync(filePath, "utf-8");
                                    if (content.includes(`[BelongsToModule("${naming.name}")]`)) {
                                          removals.push(filePath);
                                    }
                              } catch { /* ignore read errors */ }
                        }
                  }
            }
      }

      // ─── Frontend removals ───────────────────────────────────────
      if (doFrontend) {
            // Frontend module directory
            const frontendModuleDir = join(config.paths.frontend.modulesDir, naming.kebabName);
            if (existsSync(frontendModuleDir)) removals.push(frontendModuleDir);

            // Frontend route directory
            const frontendRouteDir = join(config.paths.frontend.appDir, "(modules)", naming.kebabName);
            if (existsSync(frontendRouteDir)) removals.push(frontendRouteDir);
      }

      // Print what will happen
      log.blank();
      log.header("Files to DELETE:");
      for (const r of removals) {
            log.info(`  🗑️  ${r}`);
      }

      // ─── Backend modifications ─────────────────────────────────
      if (doBackend) {
            const backendFiles = [
                  { label: ".sln", path: config.paths.backend.solutionFile },
                  { label: "API.csproj", path: config.paths.backend.apiCsproj },
                  { label: "Program.cs", path: config.paths.backend.programCs },
                  { label: "appsettings.json", path: join(config.paths.backend.hostDir, "appsettings.json") },
                  { label: "docker-compose.yml", path: join(config.paths.backend.root, "docker-compose.yml") },
                  { label: "BackgroundJobsConfiguration.cs", path: join(config.paths.backend.hostDir, "Extensions", "BackgroundJobsConfiguration.cs") },
                  { label: "PermissionSeeder.cs", path: join(config.paths.backend.modulesDir, "Identity", "Identity.Infrastructure", "Persistence", "Seeding", "PermissionSeeder.cs") },
            ];
            for (const f of backendFiles) {
                  if (existsSync(f.path)) modifications.push(f.path);
            }
      }

      // ─── Frontend modifications ────────────────────────────────
      if (doFrontend) {
            const frontendFiles = [
                  { label: ".env", path: join(config.paths.frontend.root, ".env") },
                  { label: "api-factory.ts", path: join(config.paths.frontend.root, "src", "core", "services", "api-factory.ts") },
                  { label: "permissions.ts", path: join(config.paths.frontend.coreDir, "common", "types", "permissions.ts") },
                  { label: "module-registry.ts", path: join(config.paths.frontend.coreDir, "locales", "module-registry.ts") },
            ];
            for (const f of frontendFiles) {
                  if (existsSync(f.path)) modifications.push(f.path);
            }
      }

      log.blank();
      log.header("Files to MODIFY:");
      for (const m of modifications) {
            const label = m.split(/[/\\]/).pop() ?? m;
            log.info(`  ✏️  ${label}`);
      }

      if (removals.length === 0 && modifications.length === 0) {
            log.warn(`Module "${naming.name}" not found — nothing to remove.`);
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
                  `⚠️  This will permanently delete the ${naming.name} module. Continue? (y/N) `
            );
            if (!confirmed) {
                  log.info("Aborted.");
                  return;
            }
      }

      let deletedCount = 0;
      let modifiedCount = 0;

      // ─── CAPTURE FEATURES ─────────────────────────────────────
      const features: NamingContext[] = [];
      if (doBackend) {
            const entitiesDir = join(config.paths.backend.modulesDir, naming.name, `${naming.name}.Domain`, "Entities");
            if (existsSync(entitiesDir)) {
                  try {
                        const files = readdirSync(entitiesDir);
                        for (const f of files) {
                              if (f.endsWith(".cs") && !f.startsWith("_")) {
                                    features.push(createNamingContext(f.replace(".cs", "")));
                              }
                        }
                  } catch { /* ignore read errors */ }
            }
      } else if (doFrontend) {
            const entitiesDir = join(config.paths.frontend.modulesDir, naming.kebabName, "src", "domain", "entities");
            if (existsSync(entitiesDir)) {
                  try {
                        const files = readdirSync(entitiesDir);
                        for (const f of files) {
                              if (f.endsWith(".ts") && !f.startsWith("_") && !f.startsWith("index")) {
                                    features.push(createNamingContext(f.replace(".ts", "")));
                              }
                        }
                  } catch { /* ignore read errors */ }
            }
      }

      // ─── DELETE FILES ─────────────────────────────────────────
      // On Windows, files may be locked by VS Code, .NET build, or watchers.
      // We wrap each deletion in try/catch with a retry so the CLI never crashes
      // and always proceeds to unwiring even if deletion partially fails.
      const failedDeletions: string[] = [];

      for (const r of removals) {
            if (existsSync(r)) {
                  const isDir = statSync(r).isDirectory();
                  try {
                        rmSync(r, { recursive: isDir, force: true });
                        log.info(`Deleted: ${r}`);
                        deletedCount++;
                  } catch {
                        // Retry once after a short delay (Windows file lock release)
                        try {
                              await new Promise((resolve) => setTimeout(resolve, 500));
                              rmSync(r, { recursive: isDir, force: true });
                              log.info(`Deleted (retry): ${r}`);
                              deletedCount++;
                        } catch {
                              failedDeletions.push(r);
                              log.warn(`Could not delete: ${r} (files may be locked)`);
                        }
                  }
            }
      }

      // Post-delete: ensure parent module directory is fully cleaned
      if (doBackend) {
            const moduleDir = join(config.paths.backend.modulesDir, naming.name);
            if (existsSync(moduleDir)) {
                  try {
                        await new Promise((resolve) => setTimeout(resolve, 300));
                        rmSync(moduleDir, { recursive: true, force: true });
                        log.info(`Cleaned up remaining files: ${moduleDir}`);
                  } catch {
                        failedDeletions.push(moduleDir);
                        log.warn(`Could not fully clean ${moduleDir} — delete manually.`);
                  }
            }
      }

      // ─── BACKEND UNWIRING ─────────────────────────────────────
      if (doBackend) {
            // Remove from .sln
            try {
                  unwireSlnFile(config.paths.backend.solutionFile, naming.name);
                  log.modified(".sln (removed project references)");
                  modifiedCount++;
            } catch (e) {
                  log.warn(`Could not modify .sln: ${(e as Error).message}`);
            }

            // Remove from API.csproj
            try {
                  unwireApiCsproj(config.paths.backend.apiCsproj, naming.name);
                  log.modified("API.csproj (removed ProjectReferences)");
                  modifiedCount++;
            } catch (e) {
                  log.warn(`Could not modify API.csproj: ${(e as Error).message}`);
            }

            // Remove from Program.cs
            try {
                  unwireProgramCs(config.paths.backend.programCs, naming.name);
                  log.modified("Program.cs (removed module registration)");
                  modifiedCount++;
            } catch (e) {
                  log.warn(`Could not modify Program.cs: ${(e as Error).message}`);
            }

            // Remove from appsettings.json (Database + ServiceDiscovery)
            try {
                  const appsettingsPath = join(config.paths.backend.hostDir, "appsettings.json");
                  if (existsSync(appsettingsPath)) {
                        unwireAppsettings(appsettingsPath, naming.name);
                        log.modified("appsettings.json (removed module config)");
                        modifiedCount++;
                  }
            } catch (e) {
                  log.warn(`Could not modify appsettings.json: ${(e as Error).message}`);
            }

            // Remove from docker-compose.yml
            try {
                  const dockerPath = join(config.paths.backend.root, "docker-compose.yml");
                  if (existsSync(dockerPath)) {
                        unwireDockerCompose(dockerPath, naming);
                        log.modified("docker-compose.yml (removed module service + gateway env)");
                        modifiedCount++;
                  }
            } catch (e) {
                  log.warn(`Could not modify docker-compose.yml: ${(e as Error).message}`);
            }

            // Remove from BackgroundJobsConfiguration.cs
            try {
                  const bgConfigPath = join(config.paths.backend.hostDir, "Extensions", "BackgroundJobsConfiguration.cs");
                  if (existsSync(bgConfigPath)) {
                        unwireBackgroundJobs(bgConfigPath, naming);
                        log.modified("BackgroundJobsConfiguration.cs (removed cleanup job)");
                        modifiedCount++;
                  }
            } catch (e) {
                  log.warn(`Could not modify BackgroundJobsConfiguration.cs: ${(e as Error).message}`);
            }

            // Remove from PermissionSeeder.cs
            try {
                  const seederPath = join(
                        config.paths.backend.modulesDir,
                        "Identity", "Identity.Infrastructure", "Persistence", "Seeding", "PermissionSeeder.cs"
                  );
                  if (existsSync(seederPath)) {
                        unwirePermissionSeeder(seederPath, naming);
                        for (const feature of features) {
                              unwirePermissionSeeder(seederPath, feature);
                        }
                        log.modified("PermissionSeeder.cs (removed module permissions)");
                        modifiedCount++;
                  }
            } catch (e) {
                  log.warn(`Could not modify PermissionSeeder.cs: ${(e as Error).message}`);
            }
      }

      // ─── FRONTEND UNWIRING ────────────────────────────────────
      if (doFrontend) {
            // Remove from .env and .env.example + api-factory.ts
            try {
                  unwireFrontendEnv(config.paths.frontend.root, naming);
                  log.modified(".env (removed module API URL)");
                  modifiedCount++;
            } catch (e) {
                  log.warn(`Could not modify frontend .env: ${(e as Error).message}`);
            }

            // Remove from permissions.ts
            try {
                  const permissionsPath = join(
                        config.paths.frontend.coreDir, "common", "types", "permissions.ts"
                  );
                  if (existsSync(permissionsPath)) {
                        unwireFrontendPermissions(permissionsPath, naming);
                        for (const feature of features) {
                              unwireFrontendFeaturePermissions(permissionsPath, feature);
                        }
                        log.modified("permissions.ts (removed module permissions)");
                        modifiedCount++;
                  }
            } catch (e) {
                  log.warn(`Could not modify permissions.ts: ${(e as Error).message}`);
            }

            // Remove from module-registry.ts (eager locale loading)
            try {
                  const registryPath = join(
                        config.paths.frontend.coreDir, "locales", "module-registry.ts"
                  );
                  if (existsSync(registryPath)) {
                        unwireModuleRegistry(registryPath, naming);
                        log.modified("module-registry.ts (removed module locale imports)");
                        modifiedCount++;
                  }
            } catch (e) {
                  log.warn(`Could not modify module-registry.ts: ${(e as Error).message}`);
            }
      }

      // Summary
      const summaryItems = [
            { label: "Directories/Files deleted", value: deletedCount },
            { label: "Files modified", value: modifiedCount },
      ];
      log.summary(`Module "${naming.name}" removed!`, summaryItems);

      if (failedDeletions.length > 0) {
            log.warn(`${failedDeletions.length} path(s) could not be deleted (locked files). Delete manually:`);
            for (const f of failedDeletions) {
                  log.info(`  → ${f}`);
            }
      }
}

// ─── Helpers ──────────────────────────────────────────────────

/**
 * Find the most recently created module directory (by birthtime).
 * Excludes protected modules like Identity.
 */
function findLastModule(modulesDir: string): string | undefined {
      if (!existsSync(modulesDir)) return undefined;

      const entries = readdirSync(modulesDir)
            .filter((name) => {
                  const fullPath = join(modulesDir, name);
                  return (
                        statSync(fullPath).isDirectory() &&
                        !PROTECTED_MODULES.includes(name)
                  );
            })
            .map((name) => ({
                  name,
                  birthtime: statSync(join(modulesDir, name)).birthtimeMs,
            }))
            .sort((a, b) => b.birthtime - a.birthtime);

      return entries[0]?.name;
}

/**
 * Find the most recently created frontend module directory (by birthtime).
 */
function findLastFrontendModule(modulesDir: string): string | undefined {
      if (!existsSync(modulesDir)) return undefined;

      const entries = readdirSync(modulesDir)
            .filter((name) => {
                  const fullPath = join(modulesDir, name);
                  return (
                        statSync(fullPath).isDirectory() &&
                        !PROTECTED_FRONTEND_MODULES.includes(name)
                  );
            })
            .map((name) => ({
                  name: toPascalCase(name),
                  birthtime: statSync(join(modulesDir, name)).birthtimeMs,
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

function unwireSlnFile(slnPath: string, moduleName: string): void {
      if (!existsSync(slnPath)) return;
      let content = readFile(slnPath);

      const folderGuid = solutionFolderGuid(moduleName);
      const domainGuid = domainProjectGuid(moduleName);
      const appGuid = applicationProjectGuid(moduleName);
      const infraGuid = infrastructureProjectGuid(moduleName);
      const allGuids = [folderGuid, domainGuid, appGuid, infraGuid];

      // 1. Remove all Project entries (solution folder + 3 projects)
      for (const pattern of [
            // Solution folder entry
            new RegExp(`\\r?\\n?# ${moduleName} Module\\r?\\n`, "g"),
            new RegExp(`Project\\("\\{[^}]+\\}"\\)\\s*=\\s*"${moduleName}"[^\\n]*\\nEndProject\\r?\\n?`, "g"),
            // Domain, Application, Infrastructure project entries
            new RegExp(`Project\\("\\{[^}]+\\}"\\)\\s*=\\s*"${moduleName}\\.[^"]*"[^\\n]*\\nEndProject\\r?\\n?`, "g"),
      ]) {
            content = content.replace(pattern, "");
      }

      // 2. Remove build configurations for all GUIDs
      for (const guid of allGuids) {
            const configPattern = new RegExp(
                  `\\t\\t\\{${guid}\\}[^\\n]*\\r?\\n`,
                  "gi"
            );
            content = content.replace(configPattern, "");
      }

      // 3. Remove NestedProjects entries for all GUIDs
      for (const guid of allGuids) {
            const nestPattern = new RegExp(
                  `\\t\\t\\{${guid}\\}\\s*=\\s*\\{[^}]+\\}\\r?\\n`,
                  "gi"
            );
            content = content.replace(nestPattern, "");
      }

      // Clean up empty lines left behind
      content = content.replace(/\r?\n{3,}/g, "\r\n\r\n");

      writeFileSync(slnPath, content, "utf-8");
}

function unwireApiCsproj(csprojPath: string, moduleName: string): void {
      if (!existsSync(csprojPath)) return;
      let content = readFile(csprojPath);

      // Remove ProjectReference lines for this module
      const pattern = new RegExp(
            `\\s*<ProjectReference Include="[^"]*${moduleName}[^"]*\\.csproj"\\s*/>`,
            "g"
      );
      content = content.replace(pattern, "");

      writeFileSync(csprojPath, content, "utf-8");
}

function unwireProgramCs(programCsPath: string, moduleName: string): void {
      if (!existsSync(programCsPath)) return;
      let content = readFile(programCsPath);

      // Remove using statement
      const usingPattern = new RegExp(`using ${moduleName}\\.Infrastructure;\\r?\\n`, "g");
      content = content.replace(usingPattern, "");

      // Remove the conditional block
      // Pattern: if (isMonolith || moduleName.Equals("ModuleName", ...)) { ... }
      const blockPattern = new RegExp(
            `\\r?\\nif \\(isMonolith \\|\\| moduleName\\.Equals\\("${moduleName}"[^)]+\\)\\)\\r?\\n\\{[^}]*\\}\\r?\\n`,
            "g"
      );
      content = content.replace(blockPattern, "");

      writeFileSync(programCsPath, content, "utf-8");
}

function unwireAppsettings(appsettingsPath: string, moduleName: string): void {
      const raw = readFile(appsettingsPath);
      const json = JSON.parse(stripJsonComments(raw));

      // Remove Database.Modules.{ModuleName}
      if (json.Database?.Modules?.[moduleName]) {
            delete json.Database.Modules[moduleName];
      }

      // Remove ServiceDiscovery.Services.{ModuleName}
      if (json.ServiceDiscovery?.Services?.[moduleName]) {
            delete json.ServiceDiscovery.Services[moduleName];
      }

      writeFileSync(appsettingsPath, JSON.stringify(json, null, 2) + "\n", "utf-8");
}

function unwireDockerCompose(dockerPath: string, naming: NamingContext): void {
      if (!existsSync(dockerPath)) return;
      let content = readFile(dockerPath);
      const kebab = naming.kebabName.toLowerCase();

      // Remove the module's service block
      // Pattern: from "  # ── {Name} Module —" to the end of the block (before next "  # ──" or "  redis:" etc.)
      const servicePattern = new RegExp(
            `\\n  # ── ${naming.name} Module[^\\n]*\\n` +
            `  ${kebab}:\\n` +
            `[\\s\\S]*?(?=\\n  # ──|\\nvolumes:|\\n\\n  redis:)`,
            ""
      );
      content = content.replace(servicePattern, "");

      // Remove gateway env vars for this module
      const sdEnvPattern = new RegExp(
            `\\n      - ServiceDiscovery__Services__${naming.name}=[^\\n]*`,
            "g"
      );
      content = content.replace(sdEnvPattern, "");

      const dbEnvPattern = new RegExp(
            `\\n      - Database__Modules__${naming.name}__ConnectionString=[^\\n]*`,
            "g"
      );
      content = content.replace(dbEnvPattern, "");

      // Clean up multiple blank lines
      content = content.replace(/\n{3,}/g, "\n\n");

      writeFileSync(dockerPath, content, "utf-8");
}

function unwireBackgroundJobs(bgConfigPath: string, naming: NamingContext): void {
      if (!existsSync(bgConfigPath)) return;
      let content = readFile(bgConfigPath);

      // Remove using statement
      const usingPattern = new RegExp(
            `using ${naming.name}\\.Infrastructure\\.BackgroundJobs;\\r?\\n`,
            "g"
      );
      content = content.replace(usingPattern, "");

      // Remove DI registration block
      const diPattern = new RegExp(
            `\\r?\\n\\s*// Register ${naming.name} cleanup job when module is loaded\\r?\\n` +
            `\\s*\\{[\\s\\S]*?${naming.name}SoftDeleteCleanupJob[\\s\\S]*?\\}\\r?\\n\\s*\\}\\r?\\n`,
            "g"
      );
      content = content.replace(diPattern, "");

      // Remove recurring job block
      const recurringPattern = new RegExp(
            `\\r?\\n\\s*// Register ${naming.name} cleanup job\\r?\\n` +
            `\\s*\\{[\\s\\S]*?${naming.kebabName}-soft-delete-cleanup[\\s\\S]*?\\}\\r?\\n\\s*\\}\\r?\\n`,
            "g"
      );
      content = content.replace(recurringPattern, "");

      writeFileSync(bgConfigPath, content, "utf-8");
}

function unwirePermissionSeeder(seederPath: string, naming: NamingContext): void {
      if (!existsSync(seederPath)) return;
      let content = readFile(seederPath);

      // Remove the entire permission block for this module
      // Match both "═══" (Unicode box-drawing) and "===" comment headers
      // The module name might appear as singular or plural (e.g. TESTBUG or TESTBUGS)
      const escapedName = naming.name.toUpperCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const blockPattern = new RegExp(
            `\\r?\\n\\s*// [═=]{3,} ${escapedName}S? MANAGEMENT[^\\r\\n]*[═=]{3,}\\r?\\n` +
            `[\\s\\S]*?(?=\\r?\\n\\s*// [═=]{3,}|\\r?\\n\\s*\\};)`,
            ""
      );
      content = content.replace(blockPattern, "");

      writeFileSync(seederPath, content, "utf-8");
}

/**
 * Remove module env var from frontend .env and .env.example + api-factory.ts
 */
function unwireFrontendEnv(frontendRoot: string, naming: NamingContext): void {
      const envVarName = `NEXT_PUBLIC_${naming.name.toUpperCase()}_API_URL`;
      const commentLine = `# ${naming.name} Module`;

      for (const fileName of [".env", ".env.example"]) {
            const filePath = join(frontendRoot, fileName);
            if (!existsSync(filePath)) continue;

            let content = readFileSync(filePath, "utf-8");
            if (!content.includes(envVarName)) continue;

            // Remove the comment line and the env var line
            const lines = content.split("\n");
            const filtered = lines.filter(line => {
                  const trimmed = line.trim();
                  // Remove the env var line
                  if (trimmed.startsWith(envVarName)) return false;
                  // Remove the comment line for this module
                  if (trimmed.startsWith(commentLine)) return false;
                  return true;
            });

            // Clean up double blank lines left behind
            let result = filtered.join("\n");
            result = result.replace(/\n{3,}/g, "\n\n");

            writeFileSync(filePath, result, "utf-8");
      }

      // Unwire ENV_MAP in api-factory.ts
      const apiFactoryPath = join(frontendRoot, "src", "core", "services", "api-factory.ts");
      if (existsSync(apiFactoryPath)) {
            let content = readFileSync(apiFactoryPath, "utf-8");
            const mapEntry = `${naming.name.toUpperCase()}: process.env.${envVarName}`;
            if (content.includes(mapEntry)) {
                  // Remove the line containing the map entry (with trailing comma and newline)
                  const pattern = new RegExp(`\\n\\s*${naming.name.toUpperCase()}:\\s*process\\.env\\.${envVarName},?\\s*`, "");
                  content = content.replace(pattern, "\n");
                  writeFileSync(apiFactoryPath, content, "utf-8");
            }
      }
}

/**
 * Remove module permissions from frontend permissions.ts.
 * Removes SYSTEM_PERMISSIONS entries and PAGE_PERMISSIONS route mapping.
 */
function unwireFrontendPermissions(permissionsPath: string, naming: NamingContext): void {
      if (!existsSync(permissionsPath)) return;
      let content = readFileSync(permissionsPath, "utf-8");

      const upperPlural = naming.snakeNamePlural.toUpperCase(); // e.g. "SOFAS"

      // Check if this module's permissions exist
      if (!content.includes(`${upperPlural}_VIEW`)) return;

      // Remove SYSTEM_PERMISSIONS block for this module
      // Pattern: blank line + "  // {Name} Management" + permission lines
      const permPattern = new RegExp(
            `\\n\\n\\s*// ${naming.name} Management\\n` +
            `\\s*${upperPlural}_VIEW:[^\\n]*\\n` +
            `\\s*${upperPlural}_CREATE:[^\\n]*\\n` +
            `\\s*${upperPlural}_UPDATE:[^\\n]*\\n` +
            `\\s*${upperPlural}_DELETE:[^\\n]*`,
            ""
      );
      content = content.replace(permPattern, "");

      // Remove PAGE_PERMISSIONS route mapping
      // Pattern: blank line(s) + "  // {Name} Module" + route line
      const routePattern = new RegExp(
            `\\n\\n\\s*// ${naming.name} Module\\n` +
            `\\s*"/${naming.kebabName}":[^\\n]*`,
            ""
      );
      content = content.replace(routePattern, "");

      writeFileSync(permissionsPath, content, "utf-8");
}

/**
 * Remove entity permissions from frontend permissions.ts.
 */
function unwireFrontendFeaturePermissions(permissionsPath: string, entity: NamingContext): void {
      if (!existsSync(permissionsPath)) return;
      let content = readFileSync(permissionsPath, "utf-8");

      const upperPlural = entity.snakeNamePlural.toUpperCase();

      if (!content.includes(`${upperPlural}_VIEW`)) return;

      const permPattern = new RegExp(
            `\\n\\n\\s*// ${entity.name} Management\\n` +
            `\\s*${upperPlural}_VIEW:[^\\n]*\\n` +
            `\\s*${upperPlural}_CREATE:[^\\n]*\\n` +
            `\\s*${upperPlural}_UPDATE:[^\\n]*\\n` +
            `\\s*${upperPlural}_DELETE:[^\\n]*`,
            ""
      );
      content = content.replace(permPattern, "");

      const routePattern = new RegExp(
            `\\n\\n\\s*// ${entity.name} Feature\\n` +
            `\\s*"/.*\\/${entity.kebabNamePlural}":[^\\n]*`,
            ""
      );
      content = content.replace(routePattern, "");

      writeFileSync(permissionsPath, content, "utf-8");
}

/**
 * Remove module locale imports from the eager-loading module-registry.ts.
 * Removes the import line and the spread entries from allModulesEn/allModulesAr.
 */
function unwireModuleRegistry(registryPath: string, naming: NamingContext): void {
      if (!existsSync(registryPath)) return;
      let content = readFileSync(registryPath, "utf-8");

      // Derive the camelCase alias used in imports (e.g., "my-module" → "myModule")
      const alias = naming.kebabName.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

      // Check if this module is wired
      if (!content.includes(`${alias}En`)) return;

      // 1. Remove the import line
      const importPattern = new RegExp(
            `import \\{ en as ${alias}En, ar as ${alias}Ar \\} from "[^"]*";\\r?\\n`,
            ""
      );
      content = content.replace(importPattern, "");

      // 2. Remove from allModulesEn Object.assign
      const enPattern = new RegExp(`\\n\\s*${alias}En,`, "");
      content = content.replace(enPattern, "");

      // 3. Remove from allModulesAr Object.assign
      const arPattern = new RegExp(`\\n\\s*${alias}Ar,`, "");
      content = content.replace(arPattern, "");

      // Clean up double blank lines
      content = content.replace(/\n{3,}/g, "\n\n");

      writeFileSync(registryPath, content, "utf-8");
}
