# توثيق Scaff Module

مرجع معماري ودليل تشغيلي شامل لـ scaffModule ضمن بيئة منصة SCRIPE المتكاملة.

نظرة معمارية عميقة ودليل شامل للمطورين لـ scaffModule، موضحاً مسارات العمل والمعاملات وبوابات التحقق البرمجي.

**توثيق Scaff Module**

```mermaid
graph TD
    cli(["عقدة Cli"])
    backend(["عقدة Backend"])
    frontend(["عقدة Frontend"])
    di(["عقدة Di"])
    cli -->|"انتقال Ddd"| backend
    cli -->|"انتقال Mvvm"| frontend
    backend -->|"انتقال Wire"| di
    frontend -->|"انتقال Wire"| di
```

**محاكاة تفاعلية لسطر الأوامر والطرفية**

#### Full-Stack Module

```bash
$ scripe new-module Billing --workspace billing
محرك SCRIPE: تم التنفيذ بنجاح لـ [Full]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Vertical Feature Slice

```bash
$ scripe new-feature Billing Invoice -p "Title:string:required,Amount:decimal,DueDate:datetime"
محرك SCRIPE: تم التنفيذ بنجاح لـ [Feat]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Dry-Run Preview

```bash
$ scripe new-module Inventory --dry-run
محرك SCRIPE: تم التنفيذ بنجاح لـ [Dry]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

#### Safe Module Unwire

```bash
$ scripe remove-module Billing --confirm
محرك SCRIPE: تم التنفيذ بنجاح لـ [Remove]. تم التحقق من المصنوعات المولدة دون أي تحذيرات.
```

## توثيق Scaff Module

### أمر NewModule

يولد وحدة هندسة نظيفة كاملة: النطاق، والتطبيق، والبنية التحتية، وWebAPI، والوحدة الفرعية لـ Vite + TanStack Router.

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

### أمر NewFeature

ينشئ شريحة CRUD عمودية متكاملة: الكيان، والمستودع، ومعالجات AstraFlow CQRS، والمتحكم، وواجهة Vite + TanStack Router.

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

### أمر RemoveModule

يحذف مجلدات الوحدة ويفك ارتباط مراجع المشروع بأمان من slnx وAPI وحاوية حقن التبعيات.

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

### أمر RemoveFeature

يحذف كيانا ومعالجاته المرتبطة والمستودع والمتحكم وواجهة العرض الأمامية بأمان تام.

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

### أمر ScaffoldFull

ينشئ وحدة مؤسسية شاملة مع الكيانات، والبذور، والوظائف الخلفية، والويب هوك، والاختبارات.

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

### أمر AddBgService

إضافة خدمة تنظيف خلفية IAutoRegisteredJob إلى وحدة نمطية موجودة وربطها بحاوية التبعيات.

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

### أمر RemoveBgService

إزالة خدمة العمل في الخلفية بأمان وإلغاء تسجيلات حقن التبعية من الوحدة النمطية.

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
> **توثيق Scaff Module**
> 
> مرجع معماري ودليل تشغيلي شامل لـ scaffModule ضمن بيئة منصة SCRIPE المتكاملة.

---

## See Also

- [توثيق Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [توثيق Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)
- [توثيق Code App](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

