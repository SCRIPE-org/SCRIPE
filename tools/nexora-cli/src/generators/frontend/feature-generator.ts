/**
 * Frontend Feature Generator
 *
 * Generates frontend CRUD files for a feature entity within an EXISTING module.
 * Creates a nested sub-module structure: module/feature-name/src/...
 * Wires Service + Repository into the module's DI container.
 */

import { join } from "path";
import { existsSync, writeFileSync, readFileSync } from "fs";
import { createFile, readFile, normalizeEndings } from "../../utils/file-ops.js";
import { renderTemplate } from "../../utils/template-engine.js";
import { createNamingContext, toCamelCase, type NamingContext } from "../../utils/naming.js";
import { log } from "../../utils/logger.js";
import type { ResolvedConfig } from "../../config/nexora-config.js";
import type { ParsedProperty } from "../../parsers/property-parser.js";

export interface FrontendFeatureResult {
      filesCreated: string[];
      filesModified: string[];
}

/**
 * Generate frontend CRUD files for a feature entity within an existing module.
 *
 * Creates a nested sub-module structure:
 *   module/
 *   ├── di.ts                           ← parent DI (modified)
 *   └── feature-name/
 *       └── src/
 *           ├── domain/entities/
 *           ├── domain/interfaces/
 *           ├── data/models/
 *           ├── data/mappers/
 *           ├── data/services/
 *           ├── data/repositories/
 *           └── presentation/viewmodels/
 *               presentation/views/
 */
export async function generateFrontendFeature(
      moduleName: string,
      entityName: string,
      properties: ParsedProperty[],
      config: ResolvedConfig,
      dryRun = false
): Promise<FrontendFeatureResult> {
      const moduleNaming = createNamingContext(moduleName);
      const entityNaming = createNamingContext(entityName);
      const templatesDir = config.paths.cli.templatesDir;
      const moduleDir = join(config.paths.frontend.modulesDir, moduleNaming.kebabName);

      // Validate module exists
      if (!existsSync(moduleDir) && !dryRun) {
            throw new Error(
                  `Frontend module "${moduleNaming.kebabName}" does not exist at ${moduleDir}. ` +
                  `Run "nexora new-module ${moduleNaming.name}" first.`
            );
      }

      const result: FrontendFeatureResult = {
            filesCreated: [],
            filesModified: [],
      };

      // Enrich properties with camelCase names for frontend
      const enrichedProperties = properties.map((p) => ({
            ...p,
            camelName: toCamelCase(p.name),
      }));

      // List properties = first 5 non-FK
      const listProperties = enrichedProperties.filter((p) => !p.isForeignKey).slice(0, 5);

      // First display property
      const firstDisplay = enrichedProperties.find((p) => p.csharpType === "string" && !p.isForeignKey);
      const firstDisplayProperty = firstDisplay ? toCamelCase(firstDisplay.name) : "id";

      const context = {
            module: moduleNaming,
            entity: entityNaming,
            properties: enrichedProperties,
            listProperties,
            firstDisplayProperty,
      };

      log.header(`Frontend Feature: ${entityNaming.name} → ${moduleNaming.kebabName}/${entityNaming.kebabName}`);

      // ─── Sub-module root ─────────────────────────────────────────
      // Feature lives as a nested sub-module: module/feature-name/src/
      const featureDir = join(moduleDir, entityNaming.kebabName);

      // ─── Domain Layer ────────────────────────────────────────────
      const domainDir = join(featureDir, "src", "domain");
      createFrontendFile(
            join(domainDir, "entities"),
            `${entityNaming.name}.ts`,
            "frontend/feature/FeatureEntity.ts.hbs",
            context, templatesDir, result, dryRun
      );
      createFrontendFile(
            join(domainDir, "interfaces"),
            `I${entityNaming.name}Repository.ts`,
            "frontend/feature/FeatureIRepository.ts.hbs",
            context, templatesDir, result, dryRun
      );
      createFrontendFile(
            join(domainDir, "interfaces"),
            `I${entityNaming.name}Service.ts`,
            "frontend/feature/FeatureIService.ts.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Data Layer ──────────────────────────────────────────────
      const dataDir = join(featureDir, "src", "data");
      createFrontendFile(
            join(dataDir, "models"),
            `${entityNaming.name}Model.ts`,
            "frontend/feature/FeatureModel.ts.hbs",
            context, templatesDir, result, dryRun
      );
      createFrontendFile(
            join(dataDir, "mappers"),
            `${entityNaming.name}Mapper.ts`,
            "frontend/feature/FeatureMapper.ts.hbs",
            context, templatesDir, result, dryRun
      );
      createFrontendFile(
            join(dataDir, "services"),
            `${entityNaming.name}Service.ts`,
            "frontend/feature/FeatureService.ts.hbs",
            context, templatesDir, result, dryRun
      );
      createFrontendFile(
            join(dataDir, "repositories"),
            `${entityNaming.name}Repository.ts`,
            "frontend/feature/FeatureRepository.ts.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Presentation Layer ──────────────────────────────────────
      const presentationDir = join(featureDir, "src", "presentation");
      createFrontendFile(
            join(presentationDir, "viewmodels"),
            `use${entityNaming.name}ViewModel.ts`,
            "frontend/feature/FeatureViewModel.ts.hbs",
            context, templatesDir, result, dryRun
      );
      createFrontendFile(
            join(presentationDir, "views"),
            `${entityNaming.name}ListView.tsx`,
            "frontend/feature/FeatureListView.tsx.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Route Page ──────────────────────────────────────────────
      const routeDir = join(
            config.paths.frontend.appDir,
            "(modules)",
            moduleNaming.kebabName,
            entityNaming.kebabNamePlural
      );
      createFrontendFile(
            routeDir,
            "page.tsx",
            "frontend/feature/FeaturePage.tsx.hbs",
            context, templatesDir, result, dryRun
      );

      // ─── Auto-Wiring ─────────────────────────────────────────────
      if (!dryRun) {
            log.blank();
            log.header("Auto-Wiring into existing module");

            // Wire DI container (Service + Repository)
            try {
                  wireDIContainer(moduleDir, moduleNaming, entityNaming);
                  log.modified(`di.ts (added ${entityNaming.name}Service + ${entityNaming.name}Repository)`);
                  result.filesModified.push(join(moduleDir, "di.ts"));
            } catch (e) {
                  log.warn(`Could not modify di.ts: ${(e as Error).message}`);
            }

            // Wire permissions.ts
            try {
                  const permissionsPath = join(
                        config.paths.frontend.coreDir,
                        "common", "types", "permissions.ts"
                  );
                  if (existsSync(permissionsPath)) {
                        wirePermissionsTs(permissionsPath, moduleNaming, entityNaming);
                        log.modified("permissions.ts (added entity permissions)");
                        result.filesModified.push(permissionsPath);
                  } else {
                        log.warn("permissions.ts not found — skipping permission wiring");
                  }
            } catch (e) {
                  log.warn(`Could not modify permissions.ts: ${(e as Error).message}`);
            }
      }

      return result;
}

// ─── Helpers ──────────────────────────────────────────────────

function createFrontendFile(
      dir: string,
      fileName: string,
      templatePath: string,
      context: Record<string, unknown>,
      templatesDir: string,
      result: FrontendFeatureResult,
      dryRun: boolean
): void {
      const filePath = join(dir, fileName);
      const content = renderTemplate(templatesDir, templatePath, context);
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

/**
 * Wire the new entity Service + Repository into the module's DI container (di.ts).
 *
 * Adds:
 * - Import statements for Service, Repository, IService, IRepository
 * - Container interface entries for both Service and Repository
 * - Instantiation with Service → Repository dependency chain
 */
function wireDIContainer(
      moduleDir: string,
      module: NamingContext,
      entity: NamingContext
): void {
      const diPath = join(moduleDir, "di.ts");
      let content = readFile(diPath);

      const repoName = `${entity.camelName}Repository`;
      const serviceName = `${entity.camelName}Service`;
      if (content.includes(repoName)) return;

      // ── 1. Add imports ───────────────────────────────────────────
      const serviceImport = `import { ${entity.name}Service } from "./${entity.kebabName}/src/data/services/${entity.name}Service";`;
      const repoImport = `import { ${entity.name}Repository } from "./${entity.kebabName}/src/data/repositories/${entity.name}Repository";`;
      const iServiceImport = `import type { I${entity.name}Service } from "./${entity.kebabName}/src/domain/interfaces/I${entity.name}Service";`;
      const iRepoImport = `import type { I${entity.name}Repository } from "./${entity.kebabName}/src/domain/interfaces/I${entity.name}Repository";`;

      // Insert all imports after the last existing import
      const lastImport = content.lastIndexOf("import ");
      const endOfImportLine = content.indexOf("\n", lastImport);
      if (endOfImportLine !== -1) {
            content =
                  content.slice(0, endOfImportLine + 1) +
                  "\n// " + entity.name + "\n" +
                  serviceImport + "\n" +
                  repoImport + "\n" +
                  iServiceImport + "\n" +
                  iRepoImport + "\n" +
                  content.slice(endOfImportLine + 1);
      }

      // ── 2. Add to Container interface ────────────────────────────
      const containerInterface = content.indexOf("Container {");
      if (containerInterface !== -1) {
            const closingBrace = content.indexOf("}", containerInterface);
            if (closingBrace !== -1) {
                  content =
                        content.slice(0, closingBrace) +
                        `  // ${entity.name}\n` +
                        `  ${serviceName}: I${entity.name}Service;\n` +
                        `  ${repoName}: I${entity.name}Repository;\n` +
                        content.slice(closingBrace);
            }
      }

      // ── 3. Add Service + Repository creation in get...Container() ─
      const containerCreation = content.indexOf("_container = {");
      if (containerCreation !== -1) {
            // Find the position just before _container = { to add the service variable
            const containerLine = content.lastIndexOf("\n", containerCreation);

            // Insert service creation before _container = {
            const serviceCreation = `      const ${serviceName} = new ${entity.name}Service(apiService);\n`;
            content =
                  content.slice(0, containerLine + 1) +
                  serviceCreation +
                  content.slice(containerLine + 1);

            // Now add repository to _container object
            const updatedContainerCreation = content.indexOf("_container = {");
            if (updatedContainerCreation !== -1) {
                  const closingObj = content.indexOf("};", updatedContainerCreation);
                  if (closingObj !== -1) {
                        content =
                              content.slice(0, closingObj) +
                              `      // ${entity.name}\n` +
                              `      ${serviceName},\n` +
                              `      ${repoName}: new ${entity.name}Repository(${serviceName}),\n    ` +
                              content.slice(closingObj);
                  }
            }
      }

      // ── 4. Add getter to container accessor ──────────────────────
      const lastGetter = content.lastIndexOf("get ");
      if (lastGetter !== -1) {
            const endOfGetter = content.indexOf("},", lastGetter);
            if (endOfGetter !== -1) {
                  const accessorBlock = [
                        ``,
                        `  // ${entity.name}`,
                        `  get ${repoName}() {`,
                        `    return get${module.name}Container().${repoName};`,
                        `  },`,
                  ].join("\n");

                  content =
                        content.slice(0, endOfGetter + 2) +
                        accessorBlock +
                        content.slice(endOfGetter + 2);
            }
      }

      writeFileSync(diPath, content, "utf-8");
}

/**
 * Append entity permission constants and route mapping to permissions.ts.
 */
function wirePermissionsTs(
      permissionsPath: string,
      module: NamingContext,
      entity: NamingContext
): void {
      let content = readFileSync(permissionsPath, "utf-8");

      const resource = entity.kebabNamePlural;
      const upperPlural = entity.snakeNamePlural.toUpperCase();

      // Check if already wired
      if (content.includes(`${upperPlural}_VIEW`)) {
            return;
      }

      // 1. Add permission constants to SYSTEM_PERMISSIONS
      const permBlock = [
            ``,
            `  // ${entity.name} Management`,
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
      const routeLine = `  "/${module.kebabName}/${entity.kebabNamePlural}": [SYSTEM_PERMISSIONS.${upperPlural}_VIEW],`;
      const pagePermEnd = content.lastIndexOf("};");
      if (pagePermEnd === -1) return;

      const lastNewline = content.lastIndexOf("\n", pagePermEnd);
      if (lastNewline === -1) return;

      content =
            content.slice(0, lastNewline) +
            `\n\n  // ${entity.name} Feature\n${routeLine}` +
            content.slice(lastNewline);

      writeFileSync(permissionsPath, content, "utf-8");
}
