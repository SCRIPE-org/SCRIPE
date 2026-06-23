# Workspace, Tenancy & Context Scaffolding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement fully parameterized and context-aware workspace and navigation-rail scaffolding within the SCRIPE CLI (`tools/scripe-cli`) and Developer Studio (`tools/scripe-studio`).

**Architecture:** Extend the Commander CLI interface with new parameters, integrate interactive Prompts (Inquirer) for TTY fallback, update Handlebars C# templates for backend providers, and wire the parameter flows from the Developer Studio dashboard controller down to the generators.

**Tech Stack:** Node.js, TypeScript, Commander.js, Inquirer, Handlebars, Express, .NET 10 Clean Architecture.

## Global Constraints

* Target framework for all generated C# projects is .NET 10.
* Workspace types must map exactly to: `WorkspaceType.Admin` or `WorkspaceType.Module`.
* Context scopes must map exactly to: `WorkspaceContextScope.Both`, `WorkspaceContextScope.PlatformOnly`, or `WorkspaceContextScope.TenantOnly`.
* Output directories for frontend generated layers must conform to Next.js 16 modular sub-module structure.

---

### Task 1: CLI Scaffolding Registrar Option Schema

**Files:**
* Modify: `tools/scripe-cli/src/registrars/scaffolding.ts:17-61`
* Test: `node dist/bin/scripe.js new-module --help` and `node dist/bin/scripe.js new-feature --help`

**Interfaces:**
* Consumes: Command registration structure from Commander
* Produces: Extended Commander parser that extracts context options

- [ ] **Step 1: Write Option Schema Modifications**

In `tools/scripe-cli/src/registrars/scaffolding.ts`, add the new parameters to the `new-module` and `new-feature` command definitions:

```typescript
// Replace lines 17-39 in tools/scripe-cli/src/registrars/scaffolding.ts with:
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
    .option("--workspace-type <type>", "Workspace type: Admin | Module (default: Module)")
    .option("--context-scope <scope>", "Visibility context scope: Both | PlatformOnly | TenantOnly (default: TenantOnly)")
    .option("--feature-flag <flag>", "License gating feature flag (default: auto-generated {ModuleName}.Access)")
    .option("--home-route <route>", "Landing route under tenant context (default: /{entityPluralKebab})")
    .option("--platform-home-route <route>", "Landing route under platform context (default: null)")
    .option("--required-permission <permission>", "Explicit permission required to access the workspace (default: null)")
    .option("--color-hue <hue>", "OKLCH color hue angle (0-360, default: random)")
    .option("--dry-run", "Preview files without creating them")
    .action(async (name: string, opts: Record<string, unknown>) => {
      await newModuleCommand(name, {
        backendOnly: opts.backendOnly as boolean | undefined,
        frontendOnly: opts.frontendOnly as boolean | undefined,
        noCache: opts.cache === false,
        noCleanerBgService: opts.cleanerBgService === false,
        entity: opts.entity as string | undefined,
        withNoEntity: opts.withNoEntity as boolean | undefined,
        withWebhooks: opts.withWebhooks as boolean | undefined,
        workspaceType: opts.workspaceType as string | undefined,
        contextScope: opts.contextScope as string | undefined,
        featureFlag: opts.featureFlag as string | undefined,
        homeRoute: opts.homeRoute as string | undefined,
        platformHomeRoute: opts.platformHomeRoute as string | undefined,
        requiredPermission: opts.requiredPermission as string | undefined,
        colorHue: opts.colorHue ? parseInt(opts.colorHue as string, 10) : undefined,
        dryRun: opts.dryRun as boolean | undefined,
      });
    });

// Replace lines 41-61 in tools/scripe-cli/src/registrars/scaffolding.ts with:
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
    .option("--requires-tenant-context", "Restrict menu item to tenant context")
    .option("--requires-platform-context", "Restrict menu item to platform context")
    .option("--feature-flag <flag>", "License gating feature flag for this menu item")
    .option("--dry-run", "Preview files without creating them")
    .action(async (module: string, entity: string, opts: Record<string, unknown>) => {
      await newFeatureCommand(module, entity, {
        ...opts,
        noCache: opts.cache === false,
        noCleanerBgService: opts.cleanerBgService === false,
        withWebhooks: opts.withWebhooks as boolean | undefined,
        requiresTenantContext: opts.requiresTenantContext as boolean | undefined,
        requiresPlatformContext: opts.requiresPlatformContext as boolean | undefined,
        featureFlag: opts.featureFlag as string | undefined,
      });
    });
```

- [ ] **Step 2: Build CLI**

Run: `pnpm run build` inside `tools/scripe-cli`
Expected: Builds without TypeScript errors.

- [ ] **Step 3: Run Help Verification**

Run: `node dist/bin/scripe.js new-module --help`
Expected: Help description lists new workspace parameters (`--workspace-type`, `--context-scope`, `--feature-flag`, etc.).

- [ ] **Step 4: Commit**

```bash
git add tools/scripe-cli/src/registrars/scaffolding.ts
git commit -m "feat(cli): define commander option schemas for workspace and context-scoping"
```

---

### Task 2: New Module Interactive Options and Prompt Wizard

**Files:**
* Modify: `tools/scripe-cli/src/commands/new-module.ts`
* Test: `node dist/bin/scripe.js new-module Sales` (run interactively)

**Interfaces:**
* Consumes: Command line parameters from scaffolding registrar
* Produces: Resolved workspace and context options (either from flags or prompts) for the generators

- [ ] **Step 1: Implement Wizard Logic inside Command Handler**

Modify `tools/scripe-cli/src/commands/new-module.ts` to include prompts:

```typescript
import inquirer from "inquirer";

// Add to option interface:
interface NewModuleOptions {
  // ... existing fields
  workspaceType?: string;
  contextScope?: string;
  featureFlag?: string;
  homeRoute?: string;
  platformHomeRoute?: string;
  requiredPermission?: string;
  colorHue?: number;
  dryRun?: boolean;
}

// In newModuleCommand function, resolve interactive questions if in interactive mode:
export async function newModuleCommand(
  name: string,
  options: NewModuleOptions
): Promise<void> {
  const moduleName = toPascalCase(name);
  const config = loadConfig();

  let workspaceType = options.workspaceType || "Module";
  let contextScope = options.contextScope || "TenantOnly";
  let featureFlag = options.featureFlag || `${moduleName}.Access`;
  let colorHue = options.colorHue || Math.floor(Math.random() * 360);
  let homeRoute = options.homeRoute || `/${moduleName.toLowerCase()}`;
  let platformHomeRoute = options.platformHomeRoute || "";
  let requiredPermission = options.requiredPermission || "";

  const isInteractive = process.stdout.isTTY &&
    !options.workspaceType &&
    !options.contextScope &&
    !options.backendOnly &&
    !options.frontendOnly;

  if (isInteractive) {
    const answers = await inquirer.prompt([
      {
        type: "list",
        name: "workspaceType",
        message: "Select Workspace Type:",
        choices: ["Module", "Admin"],
        default: "Module"
      },
      {
        type: "list",
        name: "contextScope",
        message: "Select Context Scope:",
        choices: ["TenantOnly", "PlatformOnly", "Both"],
        default: "TenantOnly"
      },
      {
        type: "input",
        name: "featureFlag",
        message: "Feature flag gating key:",
        default: `${moduleName}.Access`
      },
      {
        type: "input",
        name: "colorHue",
        message: "Color hue (0-360, hit Enter for random):",
        default: () => Math.floor(Math.random() * 360).toString(),
        validate: (input) => {
          const num = parseInt(input, 10);
          return (!isNaN(num) && num >= 0 && num <= 360) || "Must be 0-360";
        }
      }
    ]);

    workspaceType = answers.workspaceType;
    contextScope = answers.contextScope;
    featureFlag = answers.featureFlag;
    colorHue = parseInt(answers.colorHue, 10);
  }

  // Pass these values down to generateBackendModule
  const result = await generateBackendModule(moduleName, config, options.dryRun, {
    cacheable: !options.noCache,
    cleanerBgService: !options.noCleanerBgService,
    entityName: options.entity,
    withNoEntity: options.withNoEntity,
    withWebhooks: options.withWebhooks,
    // Add new fields:
    workspaceType,
    contextScope,
    featureFlag,
    colorHue,
    homeRoute,
    platformHomeRoute: platformHomeRoute || null,
    requiredPermission: requiredPermission || null
  });
  // ...
}
```

- [ ] **Step 2: Build and Test Command Prompts**

Build the project: `pnpm run build`
Run: `node dist/bin/scripe.js new-module TestPrompt --dry-run`
Expected: Prompts should trigger asking for Type, Scope, and Flag. Check that defaults work correctly.

- [ ] **Step 3: Commit**

```bash
git add tools/scripe-cli/src/commands/new-module.ts
git commit -m "feat(cli): prompt for workspace details in interactive shell"
```

---

### Task 3: Templates and Code Generation Integration

**Files:**
* Modify: `tools/scripe-cli/src/generators/backend/module-generator.ts`
* Modify: `tools/scripe-cli/templates/backend/module/MenuProvider.cs.hbs`
* Test: `node dist/bin/scripe.js new-module TestMeta --workspace-type Admin --context-scope Both --feature-flag Test.Flag --dry-run`

**Interfaces:**
* Consumes: Resolved workspace options
* Produces: Hydrated C# MenuProvider class populated with workspace and navigation constraints

- [ ] **Step 1: Pass Workspace parameters in Generator**

In `tools/scripe-cli/src/generators/backend/module-generator.ts`, extend the `BackendModuleOptions` and pass options directly to the `templateContext`:

```typescript
// Replace lines 26-37 in tools/scripe-cli/src/generators/backend/module-generator.ts with:
export interface BackendModuleOptions {
  cacheable?: boolean;
  cleanerBgService?: boolean;
  entityName?: string;
  withNoEntity?: boolean;
  withWebhooks?: boolean;
  workspaceType?: string;
  contextScope?: string;
  featureFlag?: string;
  colorHue?: number;
  homeRoute?: string;
  platformHomeRoute?: string;
  requiredPermission?: string;
}

// Add these properties to the templateContext around line 90:
  const templateContext: Record<string, unknown> = {
    module: naming,
    targetFramework: config.defaults.targetFramework,
    cacheable,
    withNoEntity,
    withWebhooks,
    workspaceType: moduleOptions.workspaceType || "Module",
    contextScope: moduleOptions.contextScope || "TenantOnly",
    featureFlag: moduleOptions.featureFlag || `${naming.name}.Access`,
    colorHue: moduleOptions.colorHue || 220,
    homeRoute: moduleOptions.homeRoute || `/${naming.kebabName}`,
    platformHomeRoute: moduleOptions.platformHomeRoute || null,
    requiredPermission: moduleOptions.requiredPermission || null,
    ...(entityNaming ? { entity: entityNaming } : {}),
  };
```

- [ ] **Step 2: Update MenuProvider C# Scaffolding Template**

Modify `tools/scripe-cli/templates/backend/module/MenuProvider.cs.hbs`:

```csharp
// Replace lines 25-33 in tools/scripe-cli/templates/backend/module/MenuProvider.cs.hbs with:
    public WorkspaceDefinition Workspace => new(
        Key: "{{module.kebabName}}",
        NameEn: "{{module.name}}",
        NameAr: "{{module.name}}",
        Icon: "LayoutGrid",
        SortOrder: 10,
        ColorHue: {{colorHue}},
        ColorChroma: 0.18,
        Type: WorkspaceType.{{workspaceType}},
        ContextScope: WorkspaceContextScope.{{contextScope}}
        {{#if featureFlag}},
        FeatureFlag: "{{featureFlag}}"
        {{/if}}
        {{#if homeRoute}},
        HomeRoute: "{{homeRoute}}"
        {{/if}}
        {{#if platformHomeRoute}},
        PlatformHomeRoute: "{{platformHomeRoute}}"
        {{/if}}
        {{#if requiredPermission}},
        RequiredPermission: "{{requiredPermission}}"
        {{/if}}
    );
```

- [ ] **Step 3: Run Generation Dry Run**

Build the package: `pnpm run build`
Run: `node dist/bin/scripe.js new-module TestMeta --workspace-type Admin --context-scope PlatformOnly --feature-flag Global.Super --dry-run`
Expected: Verify output files contain the customized workspace properties inside `TestMetaMenuProvider.cs` template preview.

- [ ] **Step 4: Commit**

```bash
git add tools/scripe-cli/src/generators/backend/module-generator.ts tools/scripe-cli/templates/backend/module/MenuProvider.cs.hbs
git commit -m "feat(cli): bind custom workspace properties to MenuProvider template"
```

---

### Task 4: New Feature Menu Item Scaffolding

**Files:**
* Modify: `tools/scripe-cli/src/commands/new-feature.ts`
* Modify: `tools/scripe-cli/src/generators/backend/feature-generator.ts`
* Modify: `tools/scripe-cli/src/generators/backend/feature-wirers.ts`
* Test: `node dist/bin/scripe.js new-feature Products Invoice --properties "Title:string" --requires-tenant-context`

**Interfaces:**
* Consumes: RequiresTenantContext and RequiresPlatformContext boolean flags from `new-feature`
* Produces: A new `MenuItemDefinition` appended directly inside the parent module's `MenuProvider.cs` file.

- [ ] **Step 1: Pass feature menu options down from command to generator**

In `tools/scripe-cli/src/commands/new-feature.ts`:
```typescript
// Pass the options to generateBackendFeature:
      const result = await generateBackendFeature(
            moduleName,
            entityName,
            properties,
            config,
            opts.dryRun,
            {
              cacheable,
              cleanerBgService,
              withWebhooks: opts.withWebhooks,
              requiresTenantContext: opts.requiresTenantContext,
              requiresPlatformContext: opts.requiresPlatformContext,
              featureFlag: opts.featureFlag
            }
      );
```

In `tools/scripe-cli/src/generators/backend/feature-generator.ts`:
```typescript
// Update options interface and generator parameters:
export interface BackendFeatureOptions {
  cacheable?: boolean;
  cleanerBgService?: boolean;
  withWebhooks?: boolean;
  requiresTenantContext?: boolean;
  requiresPlatformContext?: boolean;
  featureFlag?: string;
}

// In generateBackendFeature, pass properties to wiring call:
            // 6. Wire menu item in MenuProvider
            try {
                  const menuProviderPath = join(
                        infraDir, "Providers", `${moduleNaming.name}MenuProvider.cs`
                  );
                  if (existsSync(menuProviderPath)) {
                        wireMenuProviderItem(
                          menuProviderPath,
                          entityNaming,
                          featureOptions.requiresTenantContext ?? false,
                          featureOptions.requiresPlatformContext ?? false,
                          featureOptions.featureFlag || null
                        );
                        log.modified(`${moduleNaming.name}MenuProvider.cs (added menu item)`);
                        result.filesModified.push(menuProviderPath);
                  }
            } catch (e) {
                  log.warn(`Could not modify MenuProvider: ${(e as Error).message}`);
            }
```

- [ ] **Step 2: Implement Menu Wiring Helper in `feature-wirers.ts`**

In `tools/scripe-cli/src/generators/backend/feature-wirers.ts`, add the `wireMenuProviderItem` function:

```typescript
import { writeFileSync } from "fs";

export function wireMenuProviderItem(
  menuProviderPath: string,
  entity: NamingContext,
  requiresTenantContext: boolean,
  requiresPlatformContext: boolean,
  featureFlag: string | null
): void {
  let content = readFile(menuProviderPath);

  if (content.includes(`Slug: "${entity.kebabNamePlural}"`)) return;

  const flagParam = featureFlag ? `, FeatureFlag: "${featureFlag}"` : "";
  const tenantParam = requiresTenantContext ? ", RequiresTenantContext: true" : "";
  const platformParam = requiresPlatformContext ? ", RequiresPlatformContext: true" : "";

  const newMenuItem = `                    new(Slug: "${entity.kebabNamePlural}", NameEn: "${entity.namePlural}",\r\n` +
    `                        NameAr: "${entity.namePlural}",\r\n` +
    `                        Route: "/${entity.kebabNamePlural}", Icon: "List", SortOrder: 5,\r\n` +
    `                        Resource: "${entity.kebabNamePlural}"${flagParam}${tenantParam}${platformParam}),`;

  const marker = "Children: new List<MenuItemDefinition>\r\n                {";
  const markerIdx = content.indexOf(marker);

  if (markerIdx !== -1) {
    const insertAt = markerIdx + marker.length;
    content = content.slice(0, insertAt) + "\r\n" + newMenuItem + content.slice(insertAt);
    writeFileSync(menuProviderPath, content, "utf-8");
  }
}
```

- [ ] **Step 3: Test Scaffolding Menu Item**

Build the package: `pnpm run build`
Run `scripe new-feature Products Note -p "Title:string" --requires-tenant-context --dry-run`
Expected: Confirm the generated logs show `ProductsMenuProvider.cs` is modified and the preview contains the `Note` child registration with `RequiresTenantContext: true`.

- [ ] **Step 4: Commit**

```bash
git add tools/scripe-cli/src/commands/new-feature.ts tools/scripe-cli/src/generators/backend/feature-generator.ts tools/scripe-cli/src/generators/backend/feature-wirers.ts
git commit -m "feat(cli): append menu item definition to parent MenuProvider on feature generation"
```

---

### Task 5: Studio Dashboard UI Forms and Controller Flow

**Files:**
* Modify: `tools/scripe-studio/engine/src/controllers/actions.controller.ts`
* Test: Submit new module form from the studio dashboard

**Interfaces:**
* Consumes: Scaffold module POST request body from Studio UI client
* Produces: Executes CLI command with custom parameters

- [ ] **Step 1: Map body properties to CLI arguments in Express Controller**

Modify `tools/scripe-studio/engine/src/controllers/actions.controller.ts`:

```typescript
// Replace new-module execution section in actions.controller.ts:
      const workspaceType = b.workspaceType ? String(b.workspaceType) : "Module";
      const contextScope = b.contextScope ? String(b.contextScope) : "TenantOnly";
      const featureFlag = b.featureFlag ? String(b.featureFlag) : `${name}.Access`;
      const colorHue = b.colorHue ? String(b.colorHue) : undefined;
      const homeRoute = b.homeRoute ? String(b.homeRoute) : undefined;

      const args = [
        "new-module",
        name,
        "--workspace-type", workspaceType,
        "--context-scope", contextScope,
        "--feature-flag", featureFlag
      ];

      if (colorHue) {
        args.push("--color-hue", colorHue);
      }
      if (homeRoute) {
        args.push("--home-route", homeRoute);
      }
      if (b.entity) {
        args.push("--entity", String(b.entity));
      }
      if (b.withNoEntity) {
        args.push("--with-no-entity");
      }
```

- [ ] **Step 2: Verify Controller Logic**

Compile/start Developer Studio engine. Verify endpoint handles POST payloads with these parameters.

- [ ] **Step 3: Commit**

```bash
git add tools/scripe-studio/engine/src/controllers/actions.controller.ts
git commit -m "feat(studio): forward workspace configuration properties to new-module CLI execution"
```
