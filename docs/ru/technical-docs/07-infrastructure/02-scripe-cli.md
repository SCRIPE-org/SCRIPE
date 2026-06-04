# Инструментарий SCRIPE CLI

Генерация кода (scaffolding), 79 шаблонов, работа с БД и автоматическая связка (Auto-Wiring).

Собственный CLI на Node.js, который генерирует full-stack модули и выполняет «хирургическое» внедрение кода в сотни файлов проекта.

## Основные команды скаффолдинга

Фундаментальные инструменты для генерации архитектуры.

### Генерация модуля: new-module

Создает 3-х уровневую DDD-структуру бэкенда и скелет фронтенда.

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
├── index.ts                        # Public barrel exports
└── {sub-module-name}/
    ├── index.ts                    # Sub-module barrel
    ├── locales/                    # Sub-module-owned translations
    │   ├── {sub-module-name}.en.ts
    │   ├── {sub-module-name}.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/{Entity}.ts
        │   └── interfaces/
        │       └── I{Entity}Repository.ts
        ├── data/
        │   ├── models/{Entity}Model.ts
        │   ├── mappers/{Entity}Mapper.ts
        │   └── repositories/{Entity}Repository.ts
        └── presentation/
            ├── viewmodels/use{Entity}ViewModel.ts
            └── views/{Entity}ListView.tsx
```

### Генерация функции: new-feature

Создает полноценный CRUD-цикл (26 файлов: контроллеры, AstraFlow mediator, UI, схемы Zod).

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

### Инструменты уничтожения (Откат)

Безопасное удаление сгенерированных модулей без разрушения компиляции.

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ scripe remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ scripe remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ scripe remove-module --last --confirm
```

### Генерация фоновых задач

Создает шаблоны Hangfire-работников.

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Soft-Delete Cleanup Job (provider-agnostic)
$ scripe add-bg-service Products

$ scripe remove-bg-service Products
```

## Синтаксис Property DSL

Определение свойств моделей прямо в командной строке.

> [!NOTE]
> Синтаксис: ИмяСвойства:Тип[:Модификатор1][:Модификатор2]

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

## 79 неизменяемых шаблонов

Вместо ручного написания стандартных архитектур CLI обеспечивает соблюдение чистой архитектуры (Clean Architecture) с помощью 79 точных шаблонов Handlebars, охватывающих 54 файла бэкенда и 25 конфигураций фронтенда, гарантируя высокое качество.

| Backend Templates (54 Files) | Purpose |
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

| Frontend Templates (25 Files) | Purpose |
| --- | --- |
| [di.ts.hbs] | Frontend Module DI Container |
| [page.tsx.hbs] | Next.js App Router Page wrapper |
| [Entity.ts.hbs] | Comprehensive Zod Entity Schema |
| [EntityModel.ts.hbs] | API DTO Typings |
| [EntityMapper.ts.hbs] | DTO ↔ Entity mapper logic |
| [useEntityViewModel.ts.hbs] | TanStack React Query controller payload |
| [EntityListView.tsx.hbs] | SOLID-compliant Pure UI React Component |

## Автоматизированная защита (Security)

Сгенерированные REST API автоматически снабжаются строгими атрибутами RBAC.

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## Автоматическое связывание (Auto-Wiring)

Главная ценность CLI — автоматическое внесение сгенерированного кода в системные файлы.

- Внедрение в .sln файлы.
- Регистрация в Program.cs.
- Интеграция строк в appsettings.json.
- Ссылки в docker-compose.yml.
- Генерация констант разрешений для TypeScript (permissions.ts).
- Внедрение серверных маршрутов Next.js.
- Маппинг переменных .env.

> [!TIP]
> Операции отката чисто вычищают все внедрения (injections).

## Синхронизация БД и API

Интеллектуальные функции синхронизации инфраструктуры.

- Бесшовное управление EF Core и 3-мя типами баз данных одновременно.
- Считывает удаленный Swagger (OpenAPI) и переписывает Zod и TypeScript-модели.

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
$ scripe sync-api https://localhost:5001/swagger/v1/swagger.json -m crm
```

## Конфигурация проекта CLI

Файл scripe.config.json в корне монорепозитория.

<!-- scripe.config.json -->
```json
{
  "backend": {
    "root": "./SCRIPE-Backend",
    "solutionFile": "SCRIPE-Backend.sln",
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

## Умные мутации имен

Автоматическое склонение и преобразование в PascalCase, kebab-case, SNAKE_CASE.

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

### Утилиты экосистемы

Управление пайплайнами сборок (npm, dotnet) из одной консоли.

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

## Полный справочник команд (v4.0)

Интерфейс командной строки (CLI) SCRIPE предлагает 123 команды в 10 различных категориях, охватывающих все аспекты жизненного цикла разработки и эксплуатации. Ниже представлена полная справочная таблица.

| Category | Key Commands | Scope & Actions |
| --- | --- | --- |
| Scaffolding | new-module, new-feature, new-event, new-spec, new-validator, new-enum, new-middleware, new-hook, new-component, new-page, new-dto, new-mapper, new-repository, new-service, new-seeder, new-test, new-controller, new-job, new-integration-test, scaffold | Generate full-stack domain layers, controllers, viewmodels, database migrations, and clean architecture contracts. |
| Database | db add-migration, db update, db remove-migration, db seed, db reset, db status, db backup | Run migrations across SqlServer/Oracle/PostgreSql, seed development/production data, reset tables, or schedule backups. |
| Development | dev frontend, dev backend, dev all | Start hot-reloaded development hosts for Kestrel and Next.js concurrently. |
| Building | build backend, build frontend, build all, build cli | Compile specific parts of the modular monolith and build the CLI from source. |
| Testing | test, test backend, test frontend, e2e | Execute unit and integration tests, run coverage, or trigger Playwright E2E browser tests. |
| Code Quality | lint, format, validate-locales, arch-check | Enforce linting/formatting rules, sync translations parity, or execute deep architecture audits. |
| Docker | docker up, docker down, docker build, docker logs, docker status | Orchestrate local containerized services (Redis, RabbitMQ, Gateway). |
| Security | env init, env validate, secrets generate, audit | Scaffold environment variables, check appsettings, generate cryptography keys, and audit package vulnerabilities. |
| Diagnostics | info, doctor, list, clean | Analyze system prerequisites, inspect registered modules/routes/permissions, and prune bin/obj/cache folders. |
| Ecosystem | trace, benchmark, changelog, publish, config | Inspect OpenTelemetry logs, execute k6 load tests, generate release changelogs, and manage config options. |

---

## See Also

- [Миграции баз данных Enterprise-уровня](../../technical-docs/07-infrastructure)
- [Супермощный детерминированный инструментарий](../../commercial-docs/15-developer)

