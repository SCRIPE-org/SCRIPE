/**
 * Backend Feature Auto-Wirers
 * Extracted from feature-generator.ts.
 *
 * Handles wiring a newly generated entity into existing module files:
 * - wireDbContext        → adds DbSet<Entity> to the module DbContext
 * - wireDI              → adds repository registration to Infrastructure DI
 * - wirePermissionSeeder → seeds CRUD permissions in PermissionSeeder.cs
 * - wireWebhookEvents    → registers lifecycle events in WebhookEventCatalog.cs
 * - wireWebhookRegistry  → wires IWebhookEventRegistry in Infrastructure DI
 */
import { join } from "path";
import { existsSync, writeFileSync } from "fs";
import { readFile } from "../../utils/file-ops.js";
// ─── DbContext ────────────────────────────────────────────────────────────────
/**
 * Add DbSet<Entity> to the existing module DbContext.
 */
export function wireDbContext(infraDir, module, entity) {
    const dbContextPath = join(infraDir, "Persistence", `${module.name}DbContext.cs`);
    let content = readFile(dbContextPath);
    const dbSetLine = `    public DbSet<${entity.name}> ${entity.namePlural} => Set<${entity.name}>();`;
    if (content.includes(entity.namePlural + " =>"))
        return;
    const dbSetPattern = /public DbSet<[^>]+>[^;]+;/g;
    let lastMatch = null;
    let match;
    while ((match = dbSetPattern.exec(content)) !== null)
        lastMatch = match;
    if (lastMatch) {
        const insertAt = lastMatch.index + lastMatch[0].length;
        content = content.slice(0, insertAt) + "\r\n" + dbSetLine + content.slice(insertAt);
    }
    else {
        const closingBrace = content.lastIndexOf("}");
        const secondLastBrace = content.lastIndexOf("}", closingBrace - 1);
        if (secondLastBrace !== -1) {
            content = content.slice(0, secondLastBrace) + dbSetLine + "\r\n" + content.slice(secondLastBrace);
        }
    }
    const entityUsing = `using ${module.name}.Domain.Entities;`;
    if (!content.includes(entityUsing))
        content = entityUsing + "\r\n" + content;
    writeFileSync(dbContextPath, content, "utf-8");
}
// ─── DI ───────────────────────────────────────────────────────────────────────
/**
 * Add repository registration to the existing module Infrastructure DI.
 */
export function wireDI(infraDir, module, entity) {
    const diPath = join(infraDir, "DependencyInjection.cs");
    let content = readFile(diPath);
    const registration = `        services.AddScoped<I${entity.name}Repository, ${entity.name}Repository>();`;
    if (content.includes(`I${entity.name}Repository`))
        return;
    const repoPattern = /services\.AddScoped<I\w+Repository[^;]+;/g;
    let lastRepoMatch = null;
    let m;
    while ((m = repoPattern.exec(content)) !== null)
        lastRepoMatch = m;
    if (lastRepoMatch) {
        const insertAt = lastRepoMatch.index + lastRepoMatch[0].length;
        content = content.slice(0, insertAt) + "\r\n" + registration + content.slice(insertAt);
    }
    else {
        const returnIdx = content.indexOf("return services;");
        if (returnIdx !== -1) {
            content = content.slice(0, returnIdx) + registration + "\r\n\r\n        " + content.slice(returnIdx);
        }
    }
    const domainUsing = `using ${module.name}.Domain.Interfaces;`;
    const repoUsing = `using ${module.name}.Infrastructure.Persistence.Repositories;`;
    if (!content.includes(domainUsing))
        content = domainUsing + "\r\n" + content;
    if (!content.includes(repoUsing))
        content = repoUsing + "\r\n" + content;
    writeFileSync(diPath, content, "utf-8");
}
/**
 * Add explicit mapper rule registration to the existing module Application DI.
 */
export function wireApplicationMappingRule(appDir, _module, entity) {
    const diPath = join(appDir, "DependencyInjection.cs");
    let content = readFile(diPath);
    const registration = `        services.AddScoped<IObjectMappingRule, Mapping.${entity.name}MappingRule>();`;
    if (content.includes(`${entity.name}MappingRule`))
        return;
    const mappingUsing = "using Core.Application.Mapping;";
    if (!content.includes(mappingUsing)) {
        content = mappingUsing + "\r\n" + content;
    }
    const existingMappingPattern = /services\.AddScoped<IObjectMappingRule,\s*Mapping\.\w+MappingRule>\(\);/g;
    let lastMappingMatch = null;
    let match;
    while ((match = existingMappingPattern.exec(content)) !== null)
        lastMappingMatch = match;
    if (lastMappingMatch) {
        const insertAt = lastMappingMatch.index + lastMappingMatch[0].length;
        content = content.slice(0, insertAt) + "\r\n" + registration + content.slice(insertAt);
    }
    else {
        const returnIdx = content.indexOf("return services;");
        if (returnIdx !== -1) {
            content = content.slice(0, returnIdx) + registration + "\r\n\r\n        " + content.slice(returnIdx);
        }
    }
    writeFileSync(diPath, content, "utf-8");
}
// ─── PermissionSeeder.cs ──────────────────────────────────────────────────────
/**
 * Append CRUD permissions for the new entity to Identity's PermissionSeeder.cs.
 */
export function wirePermissionSeeder(seederPath, naming, moduleName) {
    let content = readFile(seederPath);
    const resourceKey = naming.kebabNamePlural;
    if (content.includes(`"${resourceKey}"`))
        return;
    const category = `${naming.name} Management`;
    const permissions = [
        { action: "view", descEn: `View the list of ${naming.camelNamePlural} and their basic information.`, descAr: `عرض قائمة ${naming.namePlural} ومعلوماتهم الأساسية.`, nameEn: `View ${naming.namePlural}`, nameAr: `عرض ${naming.namePlural}` },
        { action: "create", descEn: `Create new ${naming.camelName} records.`, descAr: `إنشاء سجلات ${naming.name} جديدة.`, nameEn: `Create ${naming.name}`, nameAr: `إنشاء ${naming.name}` },
        { action: "update", descEn: `Modify existing ${naming.camelName} details.`, descAr: `تعديل تفاصيل ${naming.name} الحالي.`, nameEn: `Update ${naming.name}`, nameAr: `تعديل ${naming.name}` },
        { action: "delete", descEn: `Delete a ${naming.camelName} record (soft delete).`, descAr: `حذف سجل ${naming.name} (حذف مؤقت).`, nameEn: `Delete ${naming.name}`, nameAr: `حذف ${naming.name}` },
    ];
    const pCalls = permissions.map(p => `            P(\r\n` +
        `                "${resourceKey}",\r\n` +
        `                "${p.action}",\r\n` +
        `                "${p.descEn}",\r\n` +
        `                "${p.descAr}",\r\n` +
        `                "${category}",\r\n` +
        `                "${p.nameEn}",\r\n` +
        `                "${p.nameAr}",\r\n` +
        `                "${moduleName}"\r\n` +
        `            )`).join(",\r\n");
    const block = `\r\n            // ═══ ${naming.name.toUpperCase()} MANAGEMENT (4 permissions) ═══\r\n` +
        pCalls + ",";
    const getDefsIdx = content.indexOf("GetDefinitions()");
    if (getDefsIdx === -1)
        return;
    const afterGetDefs = content.substring(getDefsIdx);
    const closingMatch = afterGetDefs.lastIndexOf("};");
    if (closingMatch === -1)
        return;
    const absoluteClosingIdx = getDefsIdx + closingMatch;
    const lastNewline = content.lastIndexOf("\r\n", absoluteClosingIdx);
    if (lastNewline === -1)
        return;
    content = content.slice(0, lastNewline) + block + content.slice(lastNewline);
    writeFileSync(seederPath, content, "utf-8");
}
// ─── WebhookEventCatalog.cs ───────────────────────────────────────────────────
/**
 * Register webhook events for a new entity in the module's WebhookEventCatalog.cs.
 */
export function wireWebhookEvents(appDiPath, module, entity) {
    const appDir = appDiPath.replace(/DependencyInjection\.cs$/, "");
    const catalogPath = join(appDir, "WebhookEventCatalog.cs");
    const eventBlock = `        // ─── ${entity.name} Lifecycle ─────────────────────────────────\r\n` +
        `        registry.Register("${entity.kebabName}.created", "${entity.name}", "New ${entity.camelName} created");\r\n` +
        `        registry.Register("${entity.kebabName}.updated", "${entity.name}", "${entity.name} updated");\r\n` +
        `        registry.Register("${entity.kebabName}.deleted", "${entity.name}", "${entity.name} soft-deleted");`;
    if (existsSync(catalogPath)) {
        let content = readFile(catalogPath);
        if (content.includes(`"${entity.kebabName}.created"`))
            return;
        const lastRegisterIdx = content.lastIndexOf("registry.Register(");
        if (lastRegisterIdx !== -1) {
            const endOfLine = content.indexOf(";", lastRegisterIdx);
            if (endOfLine !== -1) {
                content = content.slice(0, endOfLine + 1) + "\r\n\r\n" + eventBlock + content.slice(endOfLine + 1);
            }
        }
        else {
            const closingBrace = content.lastIndexOf("}");
            const secondLast = content.lastIndexOf("}", closingBrace - 1);
            if (secondLast !== -1)
                content = content.slice(0, secondLast) + eventBlock + "\r\n    " + content.slice(secondLast);
        }
        writeFileSync(catalogPath, content, "utf-8");
        return;
    }
    // Create catalog from scratch
    const catalogContent = `using Core.Application.Abstractions;\r\n\r\n` +
        `namespace ${module.name}.Application;\r\n\r\n` +
        `/// <summary>\r\n/// Declares all webhook event types owned by the ${module.name} module.\r\n/// Called once during startup by the module's DI registration.\r\n/// </summary>\r\n` +
        `internal static class WebhookEventCatalog\r\n{\r\n` +
        `    public static void Register(IWebhookEventRegistry registry)\r\n    {\r\n` +
        eventBlock + `\r\n    }\r\n}\r\n`;
    writeFileSync(catalogPath, catalogContent, "utf-8");
    // Wire DI to delegate to the catalog
    let diContent = readFile(appDiPath);
    if (!diContent.includes("IWebhookEventRegistry")) {
        const methodPattern = new RegExp(`(Add${module.name}Application\\(\\s*this\\s+IServiceCollection\\s+services)\\)`, "s");
        if (methodPattern.test(diContent)) {
            diContent = diContent.replace(methodPattern, `$1,\r\n        Core.Application.Abstractions.IWebhookEventRegistry? webhookRegistry = null)`);
        }
        const returnIdx = diContent.indexOf("return services;");
        if (returnIdx !== -1) {
            const delegateBlock = `\r\n        // Webhook event catalog — delegates to dedicated file (SRP)\r\n` +
                `        if (webhookRegistry is not null)\r\n            WebhookEventCatalog.Register(webhookRegistry);\r\n\r\n        `;
            diContent = diContent.slice(0, returnIdx) + delegateBlock + diContent.slice(returnIdx);
        }
        writeFileSync(appDiPath, diContent, "utf-8");
    }
}
// ─── Infrastructure/DependencyInjection.cs ────────────────────────────────────
/**
 * Ensure the Infrastructure DI resolves IWebhookEventRegistry and passes it to Application DI.
 */
export function wireWebhookRegistry(infraDiPath, module) {
    let content = readFile(infraDiPath);
    if (content.includes("IWebhookEventRegistry"))
        return;
    const simpleCall = `services.Add${module.name}Application();`;
    if (content.includes(simpleCall)) {
        const replacement = `// Register Application services (mapping rules, webhook events)\r\n` +
            `        var webhookRegistry = services.BuildServiceProvider().GetService<Core.Application.Abstractions.IWebhookEventRegistry>();\r\n` +
            `        services.Add${module.name}Application(webhookRegistry);`;
        content = content.replace(simpleCall, replacement);
    }
    writeFileSync(infraDiPath, content, "utf-8");
}
//# sourceMappingURL=feature-wirers.js.map