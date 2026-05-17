// ─── Scaffolding Command Registrar ────────────────────────────────
// Registers: new-module, new-feature, remove-module, remove-feature,
//            add-bg-service, remove-bg-service, sync-api, rebrand, scaffold full
import { newModuleCommand } from "../commands/new-module.js";
import { newFeatureCommand } from "../commands/new-feature.js";
import { removeModuleCommand } from "../commands/remove-module.js";
import { removeFeatureCommand } from "../commands/remove-feature.js";
import { addBgServiceCommand } from "../commands/add-bg-service.js";
import { removeBgServiceCommand } from "../commands/remove-bg-service.js";
import { syncApiCommand } from "../commands/sync-api.js";
import { rebrandCommand } from "../commands/rebrand.js";
import { scaffoldFullCommand } from "../commands/enterprise.js";
export function registerScaffoldingCommands(program) {
    program.command("new-module")
        .description("Create a new full-stack module (backend 3-project structure + frontend module)")
        .argument("<name>", "Module name in PascalCase (e.g., Products, Inventory)")
        .option("--backend-only", "Generate only backend module")
        .option("--frontend-only", "Generate only frontend module")
        .option("--entity <name>", "Name of the first entity (default: singularized module name)")
        .option("--with-no-entity", "Create module without initial entity (bare skeleton)")
        .option("--no-cache", "Skip cache integration on queries/commands (default: cacheable)")
        .option("--no-cleaner-bg-service", "Skip soft-delete cleanup job generation")
        .option("--with-webhooks", "Include IWebhookEmitter on generated CRUD commands")
        .option("--dry-run", "Preview files without creating them")
        .action(async (name, opts) => {
        await newModuleCommand(name, {
            backendOnly: opts.backendOnly,
            frontendOnly: opts.frontendOnly,
            noCache: opts.cache === false,
            noCleanerBgService: opts.cleanerBgService === false,
            entity: opts.entity,
            withNoEntity: opts.withNoEntity,
            withWebhooks: opts.withWebhooks,
            dryRun: opts.dryRun,
        });
    });
    program.command("new-feature")
        .description("Generate full CRUD files for an entity (18 backend + 10 frontend files)")
        .argument("<module>", "Module name (e.g., Products)")
        .argument("<entity>", "Entity name in PascalCase (e.g., Invoice)")
        .requiredOption("-p, --properties <props>", 'Property definitions (e.g., "Title:string:required:max(200),Amount:decimal:required")')
        .option("--backend-only", "Generate only backend files")
        .option("--frontend-only", "Generate only frontend files")
        .option("--no-controller", "Skip controller generation")
        .option("--no-cache", "Skip cache integration on queries/commands (default: cacheable)")
        .option("--no-cleaner-bg-service", "Skip soft-delete cleanup job check/append")
        .option("--with-webhooks", "Include IWebhookEmitter on generated CRUD commands")
        .option("--dry-run", "Preview files without creating them")
        .action(async (module, entity, opts) => {
        await newFeatureCommand(module, entity, {
            ...opts,
            noCache: opts.cache === false,
            noCleanerBgService: opts.cleanerBgService === false,
            withWebhooks: opts.withWebhooks,
        });
    });
    program.command("sync-api")
        .description("Generate frontend proxy code from Swagger/OpenAPI JSON")
        .argument("<url>", "Swagger JSON URL (e.g., https://localhost:5001/swagger/v1/swagger.json)")
        .requiredOption("-m, --module <module>", "Target frontend module name")
        .option("--dry-run", "Preview files without creating them")
        .action(async (url, opts) => {
        await syncApiCommand(url, opts);
    });
    program.command("remove-module")
        .description("Remove a module and undo all auto-wiring (destructive)")
        .argument("[name]", "Module name to remove (e.g., Products)")
        .option("--last", "Auto-detect and remove the last created module")
        .option("--backend-only", "Only remove backend module")
        .option("--frontend-only", "Only remove frontend module")
        .option("--dry-run", "Preview what will be removed without making changes")
        .option("--confirm", "Skip confirmation prompt")
        .action(async (name, opts) => {
        await removeModuleCommand(name, {
            dryRun: opts.dryRun,
            confirm: opts.confirm,
            last: opts.last,
            backendOnly: opts.backendOnly,
            frontendOnly: opts.frontendOnly,
        });
    });
    program.command("remove-feature")
        .description("Remove a CRUD entity from an existing module (destructive)")
        .argument("<module>", "Module name")
        .argument("<entity>", "Entity name")
        .option("--backend-only", "Only remove backend files")
        .option("--frontend-only", "Only remove frontend files")
        .option("--dry-run", "Preview what will be removed")
        .option("--confirm", "Skip confirmation prompt")
        .action(async (module, entity, opts) => {
        await removeFeatureCommand(module, entity, opts);
    });
    program.command("add-bg-service")
        .description("Add soft-delete cleanup background job to a module")
        .argument("<module>", "Module name")
        .option("--dry-run", "Preview files")
        .action(async (module, opts) => {
        await addBgServiceCommand(module, opts);
    });
    program.command("remove-bg-service")
        .description("Remove soft-delete cleanup background job from a module")
        .argument("<module>", "Module name")
        .option("--confirm", "Skip confirmation prompt")
        .option("--dry-run", "Preview")
        .action(async (module, opts) => {
        await removeBgServiceCommand(module, opts);
    });
    program.command("rebrand")
        .description("Rebrand the entire platform -- find-and-replace NEXORA across all files")
        .requiredOption("-n, --name <name>", "New brand name (e.g., ACME)")
        .option("--prefix <prefix>", "Cookie/storage prefix (default: lowercase name)")
        .option("--domain <domain>", "Platform domain (default: <name>.com)")
        .option("--skip-rename", "Skip directory/file renaming")
        .option("--dry-run", "Preview changes without applying them")
        .option("--confirm", "Skip confirmation prompt")
        .action(async (opts) => {
        await rebrandCommand({
            name: opts.name,
            prefix: opts.prefix,
            domain: opts.domain,
            dryRun: opts.dryRun,
            skipRename: opts.skipRename,
            confirm: opts.confirm,
        });
    });
    program.command("scaffold")
        .description("Full entity scaffold")
        .command("full")
        .argument("<module>", "Module name")
        .argument("<entity>", "Entity name")
        .option("-p, --properties <props>", "Comma-separated Name:Type pairs")
        .option("--dry-run", "Preview files")
        .action((mod, entity, opts) => scaffoldFullCommand(mod, entity, opts));
}
//# sourceMappingURL=scaffolding.js.map