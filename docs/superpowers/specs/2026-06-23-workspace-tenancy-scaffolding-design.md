# Workspace, Tenancy & Context Scaffolding Design Specification

This design specification details the architecture, CLI schemas, C# templates, and Developer Studio integrations to support fully parameterized and context-aware workspace scaffolding.

---

## 1. Goal
When developers scaffold new modules or features, the CLI and Developer Studio should support configuration of the multi-tenancy context, workspace classification, default routes, and feature-gating parameters. This ensures that new modules register correctly within the Platform Admin plane or the Enterprise Tenant-Only application plane with proper context filtering and navigation setups out-of-the-box.

---

## 2. CLI Schema & Command Option Design

### A. New Module Scaffolding Options (`scripe new-module`)
The `new-module` command will support the following options:

| Flag | Parameter | Type | Default Value | Description |
|---|---|---|---|---|
| `--workspace-type` | `<type>` | `Admin \| Module` | `Module` | Classifies workspace structure. Admin = icon rail; Module = colored pill. |
| `--context-scope` | `<scope>` | `Both \| PlatformOnly \| TenantOnly` | `TenantOnly` | Visibility scope based on user's active context. |
| `--feature-flag` | `<flag>` | `string` | `{ModuleName}.Access` | Auto-generated feature key gating the workspace. |
| `--home-route` | `<route>` | `string` | `/{entityPluralKebab}` | Landing page route under tenant context. |
| `--platform-home-route` | `<route>` | `string` | `null` | Landing page route under platform context (e.g. system-only tools). |
| `--required-permission` | `<permission>` | `string` | `null` | Explicit permission required to access this workspace. |
| `--color-hue` | `<hue>` | `number` | `random(0-360)` | Color Hue for the Module colored pill (OKLCH). |

### B. New Feature Scaffolding Options (`scripe new-feature`)
The `new-feature` command will support the following options:

| Flag | Type | Default Value | Description |
|---|---|---|---|
| `--requires-tenant-context` | `boolean` | `false` | Sets `RequiresTenantContext = true` in the menu item configuration. |
| `--requires-platform-context` | `boolean` | `false` | Sets `RequiresPlatformContext = true` in the menu item configuration. |
| `--feature-flag` | `string` | `null` | Feature key gating access to this specific menu item. |

---

## 3. Interactive CLI Prompts (Smart Wizard)

If the developer runs `scripe new-module` in an interactive shell (TTY) and omits parameters, the CLI triggers a step-by-step interactive questionnaire using `inquirer`:

```typescript
const answers = await inquirer.prompt([
  {
    type: 'list',
    name: 'workspaceType',
    message: 'Select Workspace Type:',
    choices: ['Module (Business Application - colored pill)', 'Admin (Control Plane - icon button)'],
    default: 'Module (Business Application - colored pill)'
  },
  {
    type: 'list',
    name: 'contextScope',
    message: 'Select Context Scope:',
    choices: ['TenantOnly (visible when drilled into tenant)', 'PlatformOnly (super-admin only)', 'Both'],
    default: 'TenantOnly (visible when drilled into tenant)'
  },
  {
    type: 'input',
    name: 'featureFlag',
    message: 'Licensing Feature Flag (press Enter for default):',
    default: `${moduleName}.Access`
  },
  {
    type: 'input',
    name: 'colorHue',
    message: 'Enter OKLCH color hue angle (0-360, press Enter for random):',
    default: () => Math.floor(Math.random() * 360).toString()
  }
]);
```

---

## 4. Backend C# Templates & Generator Integration

### A. Template: `MenuProvider.cs.hbs`
The backend `MenuProvider` will dynamically render based on the options passed to the template context:

```csharp
using Core.Application.Abstractions.Seeding;

namespace {{module.name}}.Infrastructure.Providers;

public sealed class {{module.name}}MenuProvider : IModuleMenuProvider
{
    public string ModuleName => "{{module.name}}";

    public WorkspaceDefinition Workspace => new(
        Key: "{{module.kebabName}}",
        NameEn: "{{module.name}}",
        NameAr: "{{module.name}}",
        Icon: "LayoutGrid",
        SortOrder: 10,
        ColorHue: {{#if colorHue}}{{colorHue}}{{else}}220{{/if}},
        ColorChroma: 0.18,
        Type: WorkspaceType.{{workspaceType}},
        ContextScope: WorkspaceContextScope.{{contextScope}},
        {{#if featureFlag}}FeatureFlag: "{{featureFlag}}",{{/if}}
        {{#if homeRoute}}HomeRoute: "{{homeRoute}}",{{/if}}
        {{#if platformHomeRoute}}PlatformHomeRoute: "{{platformHomeRoute}}",{{/if}}
        {{#if requiredPermission}}RequiredPermission: "{{requiredPermission}}"{{/if}}
    );

    public IReadOnlyList<MenuItemDefinition> GetMenuItems() =>
        new List<MenuItemDefinition>
        {
            new(
                Slug: "{{module.kebabName}}-group",
                NameEn: "{{module.name}}",
                NameAr: "{{module.name}}",
                Icon: "LayoutGrid",
                SortOrder: 1,
                Children: new List<MenuItemDefinition>
                {
                    {{#unless withNoEntity}}
                    new(Slug: "{{entity.kebabNamePlural}}", NameEn: "{{entity.namePlural}}",
                        NameAr: "{{entity.namePlural}}",
                        Route: "/{{entity.kebabNamePlural}}", Icon: "List", SortOrder: 1,
                        Resource: "{{entity.kebabNamePlural}}",
                        RequiresTenantContext: {{#if requiresTenantContext}}true{{else}}false{{/if}},
                        RequiresPlatformContext: {{#if requiresPlatformContext}}true{{else}}false{{/if}}),
                    {{/unless}}
                }.AsReadOnly()
            ),
        }.AsReadOnly();
}
```

### B. Feature Scaffolding Auto-Wiring (`new-feature`)
When `scripe new-feature` is executed, the generator will append the new menu item to the parent module's `MenuProvider.cs`. It will search for `Children: new List<MenuItemDefinition>` and insert the new `MenuItemDefinition` with the resolved flags (`RequiresTenantContext`, `RequiresPlatformContext`, and `FeatureFlag`).

---

## 5. Developer Studio UI & API Integration

### A. Studio UI Module Scaffolder Form
The module creation modal UI in the Developer Studio dashboard will present:
* **Workspace Type**: Toggle slider for `Module` vs `Admin`.
* **Context Scope**: Dropdown selecting `TenantOnly`, `PlatformOnly`, or `Both`.
* **Color Picker**: An OKLCH Hue slider/picker that visualizes the colored pill.
* **Licensing Feature Flag**: Input field (defaulting to `{ModuleName}.Access`).

### B. Studio Engine API Controller (`actions.controller.ts`)
The Studio Express server will map UI options to CLI command-line parameters:
```typescript
const args = [
  "new-module",
  name,
  "--workspace-type", body.workspaceType,
  "--context-scope", body.contextScope,
  "--feature-flag", body.featureFlag,
  "--home-route", body.homeRoute,
  "--color-hue", body.colorHue
];
```

---

## 6. Verification & Self-Review

### Self-Review Checkpoints:
* **Placeholder Scan**: Verified. No `TODO` or `TBD` tags remain.
* **Consistency Check**: Verified. Enum values (`WorkspaceType`, `WorkspaceContextScope`) match the exact C# and TypeScript types defined in core layers.
* **Scope Check**: The changes integrate directly into existing scaffolding modules and templating routines without circular dependency issues.
