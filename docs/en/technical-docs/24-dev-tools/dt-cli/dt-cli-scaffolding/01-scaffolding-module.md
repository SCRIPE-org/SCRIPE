# Scaff Module

Scaffold complete 3-project Clean Architecture backend modules and 5-layer Vite + TanStack Router MVVM sub-modules with deterministic DI and Undo Journal tracking.

Deep architectural dive and developer guide for scaffModule, detailing operational workflows, parameters, and verification gates.

**Scaff Module**

```mermaid
graph TD
    cli(["Cli Node"])
    backend(["Backend Node"])
    frontend(["Frontend Node"])
    di(["Di Node"])
    cli -->|"Ddd Transition"| backend
    cli -->|"Mvvm Transition"| frontend
    backend -->|"Wire Transition"| di
    frontend -->|"Wire Transition"| di
```

**Interactive CLI & Terminal Simulation**

#### Full-Stack Module

```bash
$ scripe new-module Billing --workspace billing
SCRIPE Engine: Executed successfully for [Full]. Generated artifacts verified with 0 warnings.
```

#### Vertical Feature Slice

```bash
$ scripe new-feature Billing Invoice -p "Title:string:required,Amount:decimal,DueDate:datetime"
SCRIPE Engine: Executed successfully for [Feat]. Generated artifacts verified with 0 warnings.
```

#### Dry-Run Preview

```bash
$ scripe new-module Inventory --dry-run
SCRIPE Engine: Executed successfully for [Dry]. Generated artifacts verified with 0 warnings.
```

#### Safe Module Unwire

```bash
$ scripe remove-module Billing --confirm
SCRIPE Engine: Executed successfully for [Remove]. Generated artifacts verified with 0 warnings.
```

## Scaff Module

### NewModule Command

Generates a full Clean Architecture module: Domain, Application, Infrastructure, WebAPI, and Vite + TanStack Router submodule.

<!-- Syntax & Example -->
```bash
$ scripe new-module <Name> [options]

# Real-world usage:
$ scripe new-module Invoicing --workspace billing --entity Invoice --with-webhooks
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <Name> | string (required) | - | PascalCase name of the module (e.g., Invoicing, Inventory) |
| --from-blueprint <file> | string (filepath) | - | Generate complete module and all entities from a .scripe-blueprint.json file |
| --backend-only | boolean | false | Generate only backend Clean Architecture class libraries (Domain, Application, Infrastructure) |
| --frontend-only | boolean | false | Generate only Vite + TanStack Router frontend sub-module directory structure and DI registration |
| --entity <name> | string | <Name> | Custom name for the initial root entity (default: singularized module name) |
| --with-no-entity | boolean | false | Create empty module skeleton without domain entities or initial CRUD slices |
| --no-cache | boolean | false | Skip Redis cache decorator and invalidation setup on generated queries |
| --no-cleaner-bg-service | boolean | false | Skip soft-delete cleanup background job registration in BackgroundServices |
| --no-custom-fields | boolean | false | Skip generating an entity-type-catalog registration for this entity |
| --with-webhooks | boolean | false | Include IWebhookEmitter on generated CRUD commands |
| --idempotent | boolean | false | Require durable idempotency receipt validation for all mutation commands |
| --lookup-provider | boolean | false | Generate a tenant-scoped IEntityLookupProvider for reference pickers |
| --workspace-type <type> | Admin | Module | Module | Workspace type determining layout wrapper and top-level navigation |
| --context-scope <scope> | Both | PlatformOnly | TenantOnly | TenantOnly | Visibility scope: PlatformOnly, TenantOnly, or Both |
| --feature-flag <flag> | string | {ModuleName}.Access | License gating feature flag name registered in database |
| --home-route <route> | string (URI) | /{entityPluralKebab} | Landing route under tenant context |
| --platform-home-route <route> | string (URI) | null | Landing route under platform context |
| --required-permission <permission> | string | null | Explicit permission required to access the workspace |
| --color-hue <hue> | integer (0-360) | random | OKLCH color hue angle for module brand accenting |
| --workspace <workspace> | string | shared | Frontend workspace directory (e.g. admin, billing, hrms, shared) |
| --dry-run | boolean | false | Simulate file creation and print colored diff tree without disk mutation |

### NewFeature Command

Scaffolds a complete vertical CRUD slice: Entity, Repository, AstraFlow CQRS handlers, Controller, and Vite + TanStack Router View.

<!-- Syntax & Example -->
```bash
$ scripe new-feature <Module> <Entity> -p "<properties>" [options]

# Real-world usage:
$ scripe new-feature Invoicing LineItem -p "Description:string:required:max(250),Quantity:int:required:default(1),UnitPrice:decimal:required"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <Module> | string (required) | - | Target existing module name (e.g., Invoicing) |
| <Entity> | string (required) | - | PascalCase entity name (e.g., LineItem, Invoice) |
| -p, --properties <props> | string (DSL) | - | Property definitions: Name:Type[:modifier1:modifier2] |
| --from-blueprint <file> | string (filepath) | - | Generate entity vertical slice from blueprint definition file |
| --backend-only | boolean | false | Generate only 18 backend Clean Architecture files |
| --frontend-only | boolean | false | Generate only 10 frontend MVVM sub-module files |
| --no-controller | boolean | false | Skip ASP.NET Core API controller generation |
| --no-cache | boolean | false | Skip cache decorator and invalidation setup on queries/commands |
| --no-cleaner-bg-service | boolean | false | Skip soft-delete cleanup background job check |
| --no-custom-fields | boolean | false | Skip generating entity-type-catalog registration |
| --with-webhooks | boolean | false | Include IWebhookEmitter on mutation commands |
| --idempotent | boolean | false | Require durable idempotency check on Create/Update mutations |
| --lookup-provider | boolean | false | Generate a tenant-scoped IEntityLookupProvider |
| --lookup-display-field <field> | string | Name | Explicit non-PII string lookup label field |
| --lookup-search-fields <fields> | string (comma-separated) | Name | Comma-separated non-PII lookup search fields |
| --requires-tenant-context | boolean | true | Restrict navigation and queries to tenant context |
| --requires-platform-context | boolean | false | Restrict navigation and queries to platform context |
| --feature-flag <flag> | string | - | Feature flag required for menu item visibility |
| --paradigm <paradigm> | ddd | standard | ddd | Domain paradigm: rich DDD entity vs standard POCO |
| --state-machine <spec> | string (DSL) | - | Domain state transitions: Field:Action=From~To/Action2=From1|From2~To |
| --dry-run | boolean | false | Preview generated files without writing to filesystem |

### RemoveModule Command

Deletes module directories and safely unbinds project references from .slnx, API, and DI container.

<!-- Syntax & Example -->
```bash
$ scripe remove-module [name] [options]

# Real-world usage:
$ scripe remove-module Invoicing --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [name] | string (optional) | - | Name of module to delete and unwire |
| --last | boolean | false | Auto-detect and remove the last created module |
| --backend-only | boolean | false | Only delete backend projects and solution links |
| --frontend-only | boolean | false | Only delete frontend sub-module directory |
| --dry-run | boolean | false | Preview all files and registrations that would be removed |
| --confirm | boolean | false | Bypass interactive confirmation prompt (for CI/CD) |

### RemoveFeature Command

Safely deletes an entity and its associated handlers, repository, controller, and frontend view.

<!-- Syntax & Example -->
```bash
$ scripe remove-feature <Module> <Entity> [options]

# Real-world usage:
$ scripe remove-feature Invoicing LineItem --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <Module> | string (required) | - | Target module name |
| <Entity> | string (required) | - | Target entity name |
| --backend-only | boolean | false | Only remove backend files and EF DbSet registration |
| --frontend-only | boolean | false | Only remove frontend ViewModel, View, and hook files |
| --dry-run | boolean | false | Preview file deletion list without modifying disk |
| --confirm | boolean | false | Bypass confirmation prompt |

### ScaffoldFull Command

Scaffolds a comprehensive enterprise module with entities, seeders, background jobs, webhooks, and tests.

<!-- Syntax & Example -->
```bash
$ scripe scaffold full <module> <entity> -p "<properties>" [options]

# Real-world usage:
$ scripe scaffold full Billing Customer -p "Name:string:required,Email:string:required:email"
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <module> | string (required) | - | Module name |
| <entity> | string (required) | - | Entity name |
| -p, --properties <props> | string (DSL) | - | Comma-separated Name:Type pairs |
| --idempotent | boolean | false | Require durable idempotency check on mutation commands |
| --dry-run | boolean | false | Preview files without writing |

### AddBgService Command

Adds an IAutoRegisteredJob soft-delete cleanup background worker service to an existing module.

<!-- Syntax & Example -->
```bash
$ scripe add-bg-service <Module> [options]

# Real-world usage:
$ scripe add-bg-service Billing --dry-run
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <Module> | string (required) | - | Target existing module name in PascalCase (e.g. Products, Billing) |
| --dry-run | boolean | false | Preview background job class and DI registration without filesystem changes |

### RemoveBgService Command

Safely removes the background worker service and unwires its DI registrations from the module.

<!-- Syntax & Example -->
```bash
$ scripe remove-bg-service <Module> [options]

# Real-world usage:
$ scripe remove-bg-service Billing --confirm
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <Module> | string (required) | - | Target module name in PascalCase |
| --confirm | boolean | false | Bypass interactive confirmation prompt for non-interactive CI/CD runs |
| --dry-run | boolean | false | Preview file deletions and DI unwiring without writing |

> [!NOTE]
> **Scaff Module**
> 
> Scaffold complete 3-project Clean Architecture backend modules and 5-layer Vite + TanStack Router MVVM sub-modules with deterministic DI and Undo Journal tracking.

---

## See Also

- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

