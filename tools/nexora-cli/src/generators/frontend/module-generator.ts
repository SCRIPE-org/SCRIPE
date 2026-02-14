/**
 * Frontend Module Generator
 *
 * Creates the frontend module structure with domain, data, and presentation layers.
 */

import { join } from "path";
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
