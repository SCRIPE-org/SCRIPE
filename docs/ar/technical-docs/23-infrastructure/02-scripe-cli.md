# أداة سطر الأوامر (SCRIPE CLI)

66 قالب لزيادة الإنتاجية ودعم قواعد البيانات المتعددة وعمليات الربط العميق.

توفر الأداة بناء كود نموذجي وهيكل لـ Backend و Frontend بسرعة قياسية.

## أوامر الإنشاء الأساسية

تضم أمرين أساسيين لعمل هيكل النظام.

### إنشاء وحدة: new-module

توليد طبقات الـ Backend والـ Frontend للوحدات الجديدة.

<!-- New Module Command -->
```bash
$ scripe new-module <name> [options]

# Options:
# --backend-only          Generate only the backend module
# --frontend-only         Generate only the frontend module
# --entity <name>         Custom name for the first entity
# --with-no-entity        Create bare skeleton without initial CRUD entity
# --no-cache              Skip Redis cache integration on queries/commands
# --no-cleaner-bg-service Skip soft-delete cleanup background job generation
```

<!-- Generated Frontend Module Structure -->
```typescript
src/modules/{kebab-name}/
├── di.ts                           # DI container (wires all sub-modules)
├── index.ts                        # Public API barrel file
└── {sub-module}/                   # Sub-module named folder (e.g., {kebab-name})
    ├── index.ts                    # Sub-module barrel
    ├── locales/                    # Sub-module-owned translations
    │   ├── {sub-module}.en.ts
    │   ├── {sub-module}.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/{Entity}.ts # Zod schema entity
        │   └── interfaces/
        │       ├── I{Entity}Repository.ts
        │       └── I{Entity}Service.ts
        ├── data/
        │   ├── models/{Entity}Model.ts
        │   ├── mappers/{Entity}Mapper.ts
        │   └── repositories/{Entity}Repository.ts
        └── presentation/
            ├── viewmodels/use{Entity}ViewModel.ts
            └── views/{Entity}ListView.tsx
```

### إنشاء ميزة: new-feature

توليد نماذج العمليات (CRUD) باستخدام DSL لخصائص محددة.

<!-- New Feature Command -->
```bash
$ scripe new-feature <module> <entity> -p <properties> [options]

# Options:
# -p, --properties <props>  (Required) Property definitions string
# --backend-only            Generate only backend files
# --frontend-only           Generate only frontend files
# --no-controller           Skip REST controller generation
# --no-cache                Skip cache integration
# --no-cleaner-bg-service   Skip adding entity to soft-delete cleanup job

# Example: E-commerce Invoice
$ scripe new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
```

### الأدوات المدمرة

لإلغاء أثر إنشاء الخصائص أو الوحدات وتصحيح المسار.

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ scripe remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ scripe remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ scripe remove-module --last --confirm
```

### عمليات المهام الخلفية

لربط أي وحدة بنظام معالجة المهام الخلفية بضغطة زر.

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Hangfire Soft-Delete Cleanup Job
$ scripe add-bg-service Products

$ scripe remove-bg-service Products
```

## صياغة خصائص الـ DSL

تتيح التوصيف السريع لمواصفات الكيانات.

> [!NOTE]
> قواعد بناء الجملة: اسم_الخاصية:النوع[:مُعَدِّل1][:مُعَدِّل2]

| C# Type | TypeScript | Zod Schema | Form Input |
| --- | --- | --- | --- |
| string | string | z.string() | text |
| int | number | z.number().int() | number |
| decimal | number | z.number() | number |
| bool | boolean | z.boolean() | switch |
| datetime | Date | z.coerce.date() | date |
| guid | string | z.string().uuid() | text |

| Modifier / Special Type | Effect | Example Usage |
| --- | --- | --- |
| Foreign Key (FK) | Generates Guid mapping + selects UI | ClientId:FK:Client:required |
| Enum | Generates C# enum + TS Union | Status:enum(Draft|Paid):required:default(Draft) |
| maxLength(N) | Maximum string length constraint | Code:string:maxLength(10) |
| email | Email validation | Email:string:required:email |
| Type[] | Generates Arrays | Tags:string[]? |

## 66 قالباً ثابتاً

يتم استخدام قوالب Handlebars لحفظ الجودة.

| Backend Templates (46 Files) | Purpose |
| --- | --- |
| [Entity.cs.hbs] | Domain Object Base Class |
| [EntityCommands.cs.hbs] | AstraFlow mediator Create/Update/Delete Records |
| [CreateEntityCommandHandler.cs.hbs] | Create specific handler |
| [EntityQueries.cs.hbs] | AstraFlow mediator Query Records |
| [GetEntitiesQueryHandler.cs.hbs] | List Handler |
| [EntityController.cs.hbs] | REST API Controller |
| [DbContext.cs.hbs] | Full Database EF Core Context |
| ApplicationDI.cs.hbs / InfrastructureDI.cs.hbs | Dependency Injection Layers |
| en.json.hbs / ar.json.hbs | Localization dictionaries |

| Frontend Templates (20 Files) | Purpose |
| --- | --- |
| [di.ts.hbs] | Frontend Module DI Container |
| [page.tsx.hbs] | Next.js App Router Page wrapper |
| [Entity.ts.hbs] | Comprehensive Zod Entity Schema |
| [EntityModel.ts.hbs] | API DTO Typings |
| [EntityMapper.ts.hbs] | DTO ↔ Entity mapper logic |
| [useEntityViewModel.ts.hbs] | TanStack React Query controller payload |
| [EntityListView.tsx.hbs] | SOLID-compliant Pure UI React Component |

## الأمان والدفاع العميق

توليد الأدوار وضبط الامتيازات على العمليات بشكل تلقائي.

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## عملية الربط التلقائي

لا تقم بنسخ الكود فقط، الأداة تقوم بالتسجيل عبر المشاريع.

- الحقن في ملف .sln للحلول.
- الحقن في ملف Program.cs.
- ربط سلاسل الاتصال بـ appsettings.json.
- ربط الخدمة بـ docker-compose.yml.
- تحديد الـ constants وصلاحيات الـ Next.js.
- إنشاء الروابط في توجيهات الواجهة.
- تحديث متغيرات البيئة.

> [!TIP]
> الأوامر العكسية تمنع ترك أي مخلفات برمجية.

## تزامن الـ Database و الـ API

عمليات التزامن القوية لحفظ استقرار البنية التحتية.

- تحديثات الـ EF Core وقواعد البيانات المختلفة بذكاء.
- دمج Swagger مع Typescript و Zod بخطوة واحدة.

<!-- Database Migration Commands -->
```bash
# Generate migration for all 3 providers (SqlServer, Oracle, PostgreSql)
$ scripe db add-migration Initial -m CRM

# Generate migration for a specific provider only
$ scripe db add-migration Initial -m CRM -p SqlServer

# Apply migrations (auto-detects provider from appsettings.json)
$ scripe db update -m CRM

# Override provider for update
$ scripe db update -m CRM -p Oracle

# Remove last migration from all 3 providers
$ scripe db remove-migration -m CRM

# Remove last migration from a specific provider only
$ scripe db remove-migration -m CRM -p SqlServer

# Rebuild frontend schemas to mirror live Backend structure
$ scripe sync-api https://localhost:5035/swagger/v1/swagger.json -m crm
```

## تكوين مشاريع الـ CLI

يقرأ الإعدادات من scripe.config.json لتحديد المواقع المطلوبة.

<!-- scripe.config.json -->
```json
{
  "backend": {
    "root": "./SCRIPE-Backend",
    "solutionFile": "SCRIPE-Backend.slnx",
    "modulesDir": "src/Modules",
    "hostDir": "src/Host/API",
    "coreDir": "src/Core"
  },
  "frontend": {
    "root": "./SCRIPE-Frontend",
    "modulesDir": "src/modules",
    "appDir": "src/app",
    "coreDir": "src/core",
    "localesDir": "src/core/locales"
  },
  "defaults": {
    "targetFramework": "net10.0",
    "languages": ["en", "ar"]
  }
}
```

## طفرات التسمية الذكية

يتيح صياغة الـ PascalCase والمسميات المشابهة بدون أخطاء إملائية برمجية.

| Variant | Example (InvoiceItem) | Usage |
| --- | --- | --- |
| name | InvoiceItem | C# classes, PascalCase structures |
| namePlural | InvoiceItems | Collections, API Controllers |
| camelName | invoiceItem | TypeScript endpoints/variables |
| camelNamePlural | invoiceItems | React Query models |
| kebabName | invoice-item | File names, URLs |
| kebabNamePlural | invoice-items | Browser Route paths |
| snakeName | invoice_item | Database columns |
| snakeNamePlural | invoice_items | Database tables |
| upperSnakeName | INVOICE_ITEM | Environment variables, constants |

### أدوات النظام البيئي

بناء وتشغيل خوادم التطوير من موجه أوامر واحد.

<!-- Utility Build Trees -->
```bash
# Fast installation trees targeting specific ecosystems
$ scripe install all        # Both CLI and Frontend via npm/pnpm
$ scripe install frontend   # Only Frontend

# Fast compilation targets
$ scripe build all          # Typescript CLI -> dotnet build -> pnpm build
$ scripe build backend      # dotnet build 

# Local Server Proxies
$ scripe dev frontend       # Next.js Server
$ scripe dev backend        # Kestrel .NET Engine
```

---

## See Also

- [ترحيلات قواعد بيانات المؤسسات (Migrations)](../../technical-docs/23-infrastructure)
- [أدوات حتمية فائقة القوة](../../commercial-docs/25-developer)

