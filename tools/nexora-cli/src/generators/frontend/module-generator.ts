/**
 * Frontend Module Generator
 *
 * Creates the frontend module structure with domain, data, and presentation layers.
 */

import { join } from "path";
import { existsSync, writeFileSync, readFileSync } from "fs";
import { createFile, ensureDir, normalizeEndings } from "../../utils/file-ops.js";
import { renderTemplate } from "../../utils/template-engine.js";
import { createNamingContext, type NamingContext } from "../../utils/naming.js";
import { log } from "../../utils/logger.js";
import type { ResolvedConfig } from "../../config/nexora-config.js";

export interface FrontendModuleResult {
      filesCreated: string[];
      filesModified: string[];
}

/**
 * Generate the complete frontend module structure.
 */
export async function generateFrontendModule(
      moduleName: string,
      config: ResolvedConfig,
      dryRun = false
): Promise<FrontendModuleResult> {
      const moduleNaming = createNamingContext(moduleName);
      const entityNaming = createNamingContext(moduleName); // Initial entity = module name (singular)
      const templatesDir = config.paths.cli.templatesDir;

      const moduleDir = join(config.paths.frontend.modulesDir, moduleNaming.kebabName);

      const result: FrontendModuleResult = {
            filesCreated: [],
            filesModified: [],
      };

      const context = {
            module: moduleNaming,
            entity: entityNaming,
            properties: [], // Empty for stub generation
      };

      log.header(`Frontend Module: ${moduleNaming.kebabName}`);

      // ─── Module Root ────────────────────────────────────────────
      createFrontendFile(moduleDir, "di.ts", "frontend/module/di.ts.hbs", context, templatesDir, result, dryRun);
      createFrontendFile(moduleDir, "index.ts", "frontend/module/index.ts.hbs", context, templatesDir, result, dryRun);

      // ─── Domain Layer ───────────────────────────────────────────
      const domainDir = join(moduleDir, "src", "domain");
      createFrontendFile(
            join(domainDir, "entities"),
            `${entityNaming.name}.ts`,
            "frontend/module/Entity.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            join(domainDir, "interfaces"),
            `I${entityNaming.name}Repository.ts`,
            "frontend/module/IEntityRepository.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            join(domainDir, "interfaces"),
            `I${entityNaming.name}Service.ts`,
            "frontend/module/IEntityService.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );

      // ─── Data Layer ─────────────────────────────────────────────
      const dataDir = join(moduleDir, "src", "data");
      createFrontendFile(
            join(dataDir, "models"),
            `${entityNaming.name}Model.ts`,
            "frontend/module/EntityModel.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            join(dataDir, "mappers"),
            `${entityNaming.name}Mapper.ts`,
            "frontend/module/EntityMapper.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            join(dataDir, "repositories"),
            `${entityNaming.name}Repository.ts`,
            "frontend/module/EntityRepository.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            join(dataDir, "services"),
            `${entityNaming.name}Service.ts`,
            "frontend/module/EntityService.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );

      // ─── Presentation Layer ─────────────────────────────────────
      const presentationDir = join(moduleDir, "src", "presentation");
      createFrontendFile(
            join(presentationDir, "viewmodels"),
            `use${entityNaming.name}ViewModel.ts`,
            "frontend/module/useEntityViewModel.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            join(presentationDir, "views"),
            `${entityNaming.name}ListView.tsx`,
            "frontend/module/EntityListView.tsx.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      ensureDirLogged(join(presentationDir, "components"), dryRun);

      // ─── Co-located Locales (lazy-loaded EN + AR) ─────────────────
      const localesDir = join(moduleDir, "locales");
      createFrontendFile(
            localesDir,
            `${moduleNaming.kebabName}.en.ts`,
            "frontend/module/module.en.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            localesDir,
            `${moduleNaming.kebabName}.ar.ts`,
            "frontend/module/module.ar.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );
      createFrontendFile(
            localesDir,
            "index.ts",
            "frontend/module/locales-index.ts.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );

      // ─── Route Connector ────────────────────────────────────────
      const routeDir = join(config.paths.frontend.appDir, "(modules)", moduleNaming.kebabName);
      createFrontendFile(
            routeDir,
            "page.tsx",
            "frontend/module/page.tsx.hbs",
            context,
            templatesDir,
            result,
            dryRun
      );

      // ─── Auto-wire Permissions ───────────────────────────────────
      if (!dryRun) {
            try {
                  const permissionsPath = join(
                        config.paths.frontend.coreDir,
                        "common", "types", "permissions.ts"
                  );
                  if (existsSync(permissionsPath)) {
                        wirePermissionsTs(permissionsPath, entityNaming);
                        log.modified("permissions.ts (added module permissions)");
                        result.filesModified.push(permissionsPath);
                  } else {
                        log.warn("permissions.ts not found — skipping permission wiring");
                  }
            } catch (e) {
                  log.warn(`Could not modify permissions.ts: ${(e as Error).message}`);
            }
      }

      // ─── Auto-wire Module Locale Registry (eager loading) ─────────
      if (!dryRun) {
            try {
                  const registryPath = join(
                        config.paths.frontend.coreDir,
                        "locales", "module-registry.ts"
                  );
                  if (existsSync(registryPath)) {
                        wireModuleRegistry(registryPath, moduleNaming);
                        log.modified("module-registry.ts (added module locale imports)");
                        result.filesModified.push(registryPath);
                  } else {
                        log.warn("module-registry.ts not found — skipping locale registry wiring");
                  }
            } catch (e) {
                  log.warn(`Could not modify module-registry.ts: ${(e as Error).message}`);
            }
      }

      return result;
}

function createFrontendFile(
      dir: string,
      fileName: string,
      templatePath: string,
      context: Record<string, unknown>,
      templatesDir: string,
      result: FrontendModuleResult,
      dryRun: boolean
): void {
      const filePath = join(dir, fileName);
      const content = renderTemplate(templatesDir, templatePath, context);
      // Frontend files use LF
      const normalized = normalizeEndings(content, false);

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

function ensureDirLogged(dir: string, dryRun: boolean): void {
      if (dryRun) {
            log.dryRun(`${dir}/`);
      } else {
            ensureDir(dir);
      }
}

/**
 * Append module permission constants and route mapping to permissions.ts.
 * Adds entries to SYSTEM_PERMISSIONS and PAGE_PERMISSIONS.
 */
/**
 * Append module locale imports to the eager-loading module-registry.ts.
 * Adds an import line and entries in both allModulesEn and allModulesAr.
 */
function wireModuleRegistry(registryPath: string, naming: NamingContext): void {
      let content = readFileSync(registryPath, "utf-8");

      // Derive a camelCase alias from kebab-name (e.g., "my-module" → "myModule")
      const alias = naming.kebabName.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const importAlias = `${alias}En`;

      // Check if already wired
      if (content.includes(importAlias)) return;

      // 1. Add import line before the merged dictionaries section
      const mergedMarker = "// ─── Merged Dictionaries";
      const importLine = `import { en as ${alias}En, ar as ${alias}Ar } from "@modules/${naming.kebabName}/locales";\n`;

      const markerIdx = content.indexOf(mergedMarker);
      if (markerIdx === -1) return;

      content = content.slice(0, markerIdx) + importLine + "\n" + content.slice(markerIdx);

      // 2. Add to allModulesEn Object.assign
      const enClosing = content.indexOf("\n);", content.indexOf("allModulesEn"));
      if (enClosing !== -1) {
            content = content.slice(0, enClosing) + `\n  ${alias}En,` + content.slice(enClosing);
      }

      // 3. Add to allModulesAr Object.assign
      const arClosing = content.indexOf("\n);", content.indexOf("allModulesAr"));
      if (arClosing !== -1) {
            content = content.slice(0, arClosing) + `\n  ${alias}Ar,` + content.slice(arClosing);
      }

      writeFileSync(registryPath, content, "utf-8");
}

/**
 * Append module permission constants and route mapping to permissions.ts.
 * Adds entries to SYSTEM_PERMISSIONS and PAGE_PERMISSIONS.
 */
function wirePermissionsTs(permissionsPath: string, naming: NamingContext): void {
      let content = readFileSync(permissionsPath, "utf-8");

      const resource = naming.kebabNamePlural; // e.g. "inventories"
      const upper = naming.upperSnakeName;     // e.g. "INVENTORY"
      const upperPlural = naming.snakeNamePlural.toUpperCase(); // e.g. "INVENTORIES"

      // Check if already wired
      if (content.includes(`${upperPlural}_VIEW`)) {
            return; // Already exists
      }

      // 1. Add permission constants to SYSTEM_PERMISSIONS
      const permBlock = [
            ``,
            `  // ${naming.name} Management`,
            `  ${upperPlural}_VIEW: "${resource}.view",`,
            `  ${upperPlural}_CREATE: "${resource}.create",`,
            `  ${upperPlural}_UPDATE: "${resource}.update",`,
            `  ${upperPlural}_DELETE: "${resource}.delete",`,
      ].join("\n");

      // Insert before the closing "} as const;" of SYSTEM_PERMISSIONS
      const closingPattern = "} as const;";
      const closingIdx = content.indexOf(closingPattern);
      if (closingIdx === -1) return;

      content = content.slice(0, closingIdx) + permBlock + "\n" + content.slice(closingIdx);

      // 2. Add route to PAGE_PERMISSIONS
      const routeLine = `  "/${naming.kebabName}": [SYSTEM_PERMISSIONS.${upperPlural}_VIEW],`;
      const pagePermEnd = content.lastIndexOf("};");
      if (pagePermEnd === -1) return;

      // Find the last newline before the closing "};" of PAGE_PERMISSIONS
      const lastNewline = content.lastIndexOf("\n", pagePermEnd);
      if (lastNewline === -1) return;

      content =
            content.slice(0, lastNewline) +
            `\n\n  // ${naming.name} Module\n${routeLine}` +
            content.slice(lastNewline);

      writeFileSync(permissionsPath, content, "utf-8");
}
