/**
 * Frontend Module & Feature Auto-Wirers
 * Shared between frontend/module-generator.ts and frontend/feature-generator.ts.
 *
 * - wireDIContainer     → wires Service + Repository into module's di.ts
 * - wirePermissionsTs   → adds permissions to permissions.ts (module-level)
 * - wireEntityPermissions → adds permissions to permissions.ts (feature-level)
 * - wireModuleRegistry  → registers module locale imports in module-registry.ts
 */
import { writeFileSync, readFileSync } from "fs";
import { join } from "path";
import { readFile } from "../../utils/file-ops.js";
// ─── DI Container (di.ts) ─────────────────────────────────────────────────────
/**
 * Wire the new entity Service + Repository into the module's DI container (di.ts).
 */
export function wireDIContainer(moduleDir, module, entity) {
    const diPath = join(moduleDir, "di.ts");
    let content = readFile(diPath);
    const repoName = `${entity.camelName}Repository`;
    const serviceName = `${entity.camelName}Service`;
    if (content.includes(repoName))
        return;
    const serviceImport = `import { ${entity.name}Service } from "./${entity.kebabName}/src/data/services/${entity.name}Service";`;
    const repoImport = `import { ${entity.name}Repository } from "./${entity.kebabName}/src/data/repositories/${entity.name}Repository";`;
    const iServiceImport = `import type { I${entity.name}Service } from "./${entity.kebabName}/src/domain/interfaces/I${entity.name}Service";`;
    const iRepoImport = `import type { I${entity.name}Repository } from "./${entity.kebabName}/src/domain/interfaces/I${entity.name}Repository";`;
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
    const containerCreation = content.indexOf("_container = {");
    if (containerCreation !== -1) {
        const containerLine = content.lastIndexOf("\n", containerCreation);
        const serviceCreation = `      const ${serviceName} = new ${entity.name}Service(apiService);\n`;
        content = content.slice(0, containerLine + 1) + serviceCreation + content.slice(containerLine + 1);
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
            content = content.slice(0, endOfGetter + 2) + accessorBlock + content.slice(endOfGetter + 2);
        }
    }
    writeFileSync(diPath, content, "utf-8");
}
// ─── permissions.ts (module-level) ───────────────────────────────────────────
/**
 * Append module permission constants and route mapping to permissions.ts.
 * Used by the module generator.
 */
export function wirePermissionsTs(permissionsPath, naming) {
    let content = readFileSync(permissionsPath, "utf-8");
    const resource = naming.kebabNamePlural;
    const upper = naming.upperSnakeName;
    const upperPlural = naming.snakeNamePlural.toUpperCase();
    if (content.includes(`${upperPlural}_VIEW`))
        return;
    const permBlock = [
        ``,
        `  // ${naming.name} Management`,
        `  ${upperPlural}_VIEW: "${resource}.view",`,
        `  ${upperPlural}_CREATE: "${resource}.create",`,
        `  ${upperPlural}_UPDATE: "${resource}.update",`,
        `  ${upperPlural}_DELETE: "${resource}.delete",`,
    ].join("\n");
    const closingPattern = "} as const;";
    const closingIdx = content.indexOf(closingPattern);
    if (closingIdx === -1)
        return;
    content = content.slice(0, closingIdx) + permBlock + "\n" + content.slice(closingIdx);
    const routeLine = `  "/${naming.kebabName}": [SYSTEM_PERMISSIONS.${upperPlural}_VIEW],`;
    const pagePermEnd = content.lastIndexOf("};");
    if (pagePermEnd === -1)
        return;
    const lastNewline = content.lastIndexOf("\n", pagePermEnd);
    if (lastNewline === -1)
        return;
    content =
        content.slice(0, lastNewline) +
            `\n\n  // ${naming.name} Module\n${routeLine}` +
            content.slice(lastNewline);
    writeFileSync(permissionsPath, content, "utf-8");
    void upper; // suppress unused var warning -- kept for future cross-reference
}
// ─── permissions.ts (feature-level) ─────────────────────────────────────────
/**
 * Append entity permission constants and route mapping to permissions.ts.
 * Used by the feature generator.
 */
export function wireEntityPermissions(permissionsPath, module, entity) {
    let content = readFileSync(permissionsPath, "utf-8");
    const resource = entity.kebabNamePlural;
    const upperPlural = entity.snakeNamePlural.toUpperCase();
    if (content.includes(`${upperPlural}_VIEW`))
        return;
    const permBlock = [
        ``,
        `  // ${entity.name} Management`,
        `  ${upperPlural}_VIEW: "${resource}.view",`,
        `  ${upperPlural}_CREATE: "${resource}.create",`,
        `  ${upperPlural}_UPDATE: "${resource}.update",`,
        `  ${upperPlural}_DELETE: "${resource}.delete",`,
    ].join("\n");
    const closingPattern = "} as const;";
    const closingIdx = content.indexOf(closingPattern);
    if (closingIdx === -1)
        return;
    content = content.slice(0, closingIdx) + permBlock + "\n" + content.slice(closingIdx);
    const routeLine = `  "/${module.kebabName}/${entity.kebabNamePlural}": [SYSTEM_PERMISSIONS.${upperPlural}_VIEW],`;
    const pagePermEnd = content.lastIndexOf("};");
    if (pagePermEnd === -1)
        return;
    const lastNewline = content.lastIndexOf("\n", pagePermEnd);
    if (lastNewline === -1)
        return;
    content =
        content.slice(0, lastNewline) +
            `\n\n  // ${entity.name} Feature\n${routeLine}` +
            content.slice(lastNewline);
    writeFileSync(permissionsPath, content, "utf-8");
}
// ─── module-registry.ts ───────────────────────────────────────────────────────
/**
 * Append module locale imports to the eager-loading module-registry.ts.
 */
export function wireModuleRegistry(registryPath, naming) {
    let content = readFileSync(registryPath, "utf-8");
    const alias = naming.kebabName.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const importAlias = `${alias}En`;
    if (content.includes(importAlias))
        return;
    const mergedMarker = "// ─── Merged Dictionaries";
    const importLine = `import { en as ${alias}En, ar as ${alias}Ar } from "@modules/${naming.kebabName}/locales";\n`;
    const markerIdx = content.indexOf(mergedMarker);
    if (markerIdx === -1)
        return;
    content = content.slice(0, markerIdx) + importLine + "\n" + content.slice(markerIdx);
    const enClosing = content.indexOf("\n);", content.indexOf("allModulesEn"));
    if (enClosing !== -1)
        content = content.slice(0, enClosing) + `\n  ${alias}En,` + content.slice(enClosing);
    const arClosing = content.indexOf("\n);", content.indexOf("allModulesAr"));
    if (arClosing !== -1)
        content = content.slice(0, arClosing) + `\n  ${alias}Ar,` + content.slice(arClosing);
    writeFileSync(registryPath, content, "utf-8");
}
//# sourceMappingURL=module-wirers.js.map