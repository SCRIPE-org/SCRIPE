/**
 * Frontend Module Generator
 *
 * Creates the frontend module structure with domain, data, and presentation layers.
 */

import { join } from "path";
import { existsSync } from "fs";
import { createFile, ensureDir, normalizeEndings } from "../../utils/file-ops.js";
import { renderTemplate } from "../../utils/template-engine.js";
import { createNamingContext, type NamingContext } from "../../utils/naming.js";
import { log } from "../../utils/logger.js";
import type { ResolvedConfig } from "../../config/nexora-config.js";
import { wirePermissionsTs, wireModuleRegistry } from "./module-wirers.js";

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

      // â”€â”€â”€ Module Root â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      createFrontendFile(moduleDir, "di.ts", "frontend/module/di.ts.hbs", context, templatesDir, result, dryRun);
      createFrontendFile(moduleDir, "index.ts", "frontend/module/index.ts.hbs", context, templatesDir, result, dryRun);

      // â”€â”€â”€ Domain Layer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

      // â”€â”€â”€ Data Layer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

      // â”€â”€â”€ Presentation Layer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

      // â”€â”€â”€ Co-located Locales (lazy-loaded EN + AR) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

      // â”€â”€â”€ Route Connector â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

      // â”€â”€â”€ Auto-wire Permissions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
                        log.warn("permissions.ts not found â€” skipping permission wiring");
                  }
            } catch (e) {
                  log.warn(`Could not modify permissions.ts: ${(e as Error).message}`);
            }
      }

      // â”€â”€â”€ Auto-wire Module Locale Registry (eager loading) â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
                        log.warn("module-registry.ts not found â€” skipping locale registry wiring");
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

// All wirer functions are in ./module-wirers.ts
