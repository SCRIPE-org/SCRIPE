# 🚀 NEXORA CLI

> **v1.6.0** — Production-quality code generation for the NEXORA modular monolith platform.

Scaffolds full-stack modules and CRUD features across a **.NET backend** and **Next.js frontend**, with automatic wiring into solutions, configs, docker-compose, permissions, DI containers, and environment files.

---

## Table of Contents

- [Installation](#installation)
- [Configuration](#configuration)
- [Commands](#commands)
  - [new-module](#new-module)
  - [new-feature](#new-feature)
  - [remove-module](#remove-module)
  - [remove-feature](#remove-feature)
  - [add-bg-service](#add-bg-service)
  - [remove-bg-service](#remove-bg-service)
  - [db](#db)
  - [sync-api](#sync-api)
  - [build](#build)
  - [install](#install)
  - [dev](#dev)
  - [test](#test)
  - [rebrand](#rebrand)
- [Property Syntax](#property-syntax)
- [Templates](#templates)
- [Security Defaults](#security-defaults)
- [Architecture](#architecture)

---

## Installation

**Prerequisites:** Node.js ≥ 20.0.0

```bash
cd tools/nexora-cli
npm install
npm run build
npm link          # Makes 'nexora' available globally
```

After linking, run `nexora --help` from anywhere inside the NEXORA project.

> **Important:** Always run `nexora` commands from the **NEXORA root directory** so the CLI can find `nexora.config.json`.

### Rebuilding after changes

If you modify any CLI source files, rebuild before using:

```bash
nexora build cli       # or: cd tools/nexora-cli && npm run build
```

---

## Configuration

The CLI discovers `nexora.config.json` by walking up from `cwd`. All paths are resolved relative to this file.

```jsonc
// nexora.config.json
{
  "backend": {
    "root": "./NEXORA-Backend",
    "solutionFile": "NEXORA-Backend.sln",
    "modulesDir": "src/Modules",
    "hostDir": "src/Host/API",
    "coreDir": "src/Core"
  },
  "frontend": {
    "root": "./NEXORA-Frontend",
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

| Key | Purpose |
|---|---|
| `backend.solutionFile` | `.sln` file to wire new projects into |
| `backend.hostDir` | API host directory (`Program.cs`, `API.csproj`, `appsettings.json`) |
| `frontend.appDir` | Next.js `src/app` for route page generation |
| `frontend.localesDir` | Locale directory (currently unused, reserved for future i18n wiring) |
| `defaults.targetFramework` | Target framework for generated `.csproj` files |
| `defaults.languages` | Languages for localization file generation (backend `en.json`/`ar.json`) |

---

## Commands

### `new-module`

Create a new full-stack module (backend 3-project structure + frontend module).

```bash
nexora new-module <name> [options]
```

| Argument | Description |
|---|---|
| `<name>` | Module name in PascalCase (e.g., `Products`, `Inventory`) |

| Option | Description |
|---|---|
| `--backend-only` | Generate only the backend module |
| `--frontend-only` | Generate only the frontend module |
| `--entity <name>` | Custom name for the first entity (default: singularized module name) |
| `--with-no-entity` | Create bare skeleton without initial CRUD entity |
| `--no-cache` | Skip Redis cache integration on queries/commands |
| `--no-cleaner-bg-service` | Skip soft-delete cleanup background job generation |
| `--dry-run` | Preview files without creating them |

**Examples:**

```bash
nexora new-module Products                    # Full stack: backend + frontend
nexora new-module HR --backend-only           # Backend only
nexora new-module Dashboard --frontend-only   # Frontend only
nexora new-module Products --entity Item      # First entity named "Item" not "Product"
nexora new-module Reporting --with-no-entity  # Bare skeleton, add entities later
nexora new-module Products --dry-run          # Preview without creating files
```

#### What gets generated

**Backend (3-project structure):**

| Project | Contents |
|---|---|
| `{Module}.Domain` | Entity, Repository interface, Specification, `.csproj` |
| `{Module}.Application` | Commands, Queries, DTOs, Mapping profile, DI, `.csproj` |
| `{Module}.Infrastructure` | Repository impl, DbContext, EF Configuration, DI, Background job, `.csproj` |

**Backend auto-wiring:**

| File Modified | What's Added |
|---|---|
| `NEXORA-Backend.sln` | 3 project references with GUIDs |
| `API.csproj` | `<ProjectReference>` entries |
| `Program.cs` | `using` + conditional module registration block |
| `appsettings.json` | `Database.Modules.{Module}` connection string + `ServiceDiscovery.Services.{Module}` entry |
| `docker-compose.yml` | Module service block + gateway `ServiceDiscovery__Services__` env var |
| `BackgroundJobsConfiguration.cs` | DI registration + recurring job schedule |
| `PermissionSeeder.cs` | 4 CRUD permission entries (`View`, `Create`, `Update`, `Delete`) — tagged with `RequiredModule = "{Module}"` |

**Frontend module structure:**

```
src/modules/{kebab-name}/
├── di.ts                           # DI container (uses getModuleApiService)
├── index.ts                        # Public API barrel file
└── src/
    ├── domain/
    │   ├── entities/{Entity}.ts    # Zod schema entity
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

**Frontend auto-wiring:**

| File Modified | What's Added |
|---|---|
| `src/app/(modules)/{kebab-name}/page.tsx` | Next.js route page (server component) |
| `.env` / `.env.example` | `NEXT_PUBLIC_{MODULE}_API_URL=` env var |
| `src/core/services/api-factory.ts` | `ENV_MAP` entry for module API URL |
| `src/core/common/types/permissions.ts` | `SYSTEM_PERMISSIONS` constants + `PAGE_PERMISSIONS` route mapping |

---

### `new-feature`

Generate full CRUD files for a new entity within an existing module.

```bash
nexora new-feature <module> <entity> -p <properties> [options]
```

| Argument | Description |
|---|---|
| `<module>` | Existing module name (e.g., `Products`) |
| `<entity>` | Entity name in PascalCase (e.g., `Invoice`) |

| Option | Description |
|---|---|
| `-p, --properties <props>` | **(Required)** Property definitions string |
| `--backend-only` | Generate only backend files |
| `--frontend-only` | Generate only frontend files |
| `--no-controller` | Skip REST controller generation |
| `--no-cache` | Skip cache integration |
| `--no-cleaner-bg-service` | Skip adding entity to soft-delete cleanup job |
| `--dry-run` | Preview files without creating them |

**Examples:**

```bash
# Full CRUD feature with properties
nexora new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"

# Backend only with FK
nexora new-feature Products LineItem \
  -p "InvoiceId:FK:Invoice:required,Description:string:required,Quantity:int:required:min(1)" \
  --backend-only

# Preview what will happen
nexora new-feature Products Invoice -p "Title:string:required" --dry-run
```

#### Generated files per entity

| Stack | Files | Count |
|---|---|---|
| **Backend** | Entity, IRepository, SearchSpec, Commands (3), Queries (2), DTOs (4), Mapping, Repository, EF Config, Controller | **18** |
| **Frontend** | Entity, IRepository, Model, Mapper, Repository, ViewModel, ListView, Route page | **8** |

---

### `remove-module`

Remove a module and undo **all** auto-wiring (backend + frontend). **Destructive.**

```bash
nexora remove-module [name] [options]
```

| Argument | Description |
|---|---|
| `[name]` | Module name to remove (e.g., `Products`) |

| Option | Description |
|---|---|
| `--last` | Auto-detect the most recently created module |
| `--backend-only` | Only remove backend module files and wiring |
| `--frontend-only` | Only remove frontend module files and wiring |
| `--dry-run` | Preview what will be removed without making changes |
| `--confirm` | Skip interactive confirmation prompt |

**Examples:**

```bash
nexora remove-module Products                 # Remove full stack (prompts for confirmation)
nexora remove-module Products --confirm       # Remove without asking
nexora remove-module --last --confirm         # Remove last created module
nexora remove-module Products --backend-only  # Only remove backend
nexora remove-module Products --frontend-only # Only remove frontend
nexora remove-module Products --dry-run       # Preview what would be removed
```

#### What gets removed/unwired

**Backend:** Module directory, `.sln` references, `API.csproj` ProjectReferences, `Program.cs` registration, `appsettings.json` database + ServiceDiscovery config, `docker-compose.yml` service block + env vars, `BackgroundJobsConfiguration.cs` job registration, `DatabaseSeeder.cs` permissions.

**Frontend:** Module directory (`src/modules/{name}/`), route directory (`src/app/(modules)/{name}/`), `.env`/`.env.example` API URL, `api-factory.ts` ENV_MAP entry, `permissions.ts` permission constants + route mapping.

> **Protected modules:** `Identity` (backend), `_template`, `auth`, `docs`, `home`, `profile`, `system` (frontend) are protected from `--last` auto-detection and cannot be accidentally removed.

---

### `remove-feature`

Remove a CRUD entity from an existing module (backend + frontend). **Destructive.**

```bash
nexora remove-feature <module> [entity] [options]
```

| Argument | Description |
|---|---|
| `<module>` | Module name (e.g., `Products`) |
| `[entity]` | Entity name to remove (e.g., `Invoice`) |

| Option | Description |
|---|---|
| `--last` | Auto-detect the most recently created entity |
| `--backend-only` | Only remove backend entity files |
| `--frontend-only` | Only remove frontend entity files |
| `--dry-run` | Preview what will be removed |
| `--confirm` | Skip confirmation prompt |

**Examples:**

```bash
nexora remove-feature Products Invoice               # Full stack removal
nexora remove-feature Products --last --confirm       # Remove last entity
nexora remove-feature Products Invoice --backend-only # Backend only
```

#### What gets removed/unwired

**Backend:** Entity `.cs`, IRepository, Commands (3), Queries (2), DTOs (4), Mapping, Repository, EF Config, Controller, DbSet from DbContext, DI registration, Seeder permissions.

**Frontend:** Entity `.ts`, IRepository, IService, Model, Mapper, Repository, Service, ViewModel, ListView, `permissions.ts` entries.

---

### `add-bg-service`

Add a soft-delete cleanup background service to an existing module.

```bash
nexora add-bg-service <module> [options]
```

| Option | Description |
|---|---|
| `--dry-run` | Preview files without creating them |

**Example:**

```bash
nexora add-bg-service Products
```

Generates `{Module}SoftDeleteCleanupJob.cs` and wires it into `DependencyInjection.cs` and `BackgroundJobsConfiguration.cs`.

---

### `remove-bg-service`

Remove the soft-delete cleanup background service from a module. **Destructive.**

```bash
nexora remove-bg-service <module> [options]
```

| Option | Description |
|---|---|
| `--dry-run` | Preview what will be removed |
| `--confirm` | Skip confirmation prompt |

**Example:**

```bash
nexora remove-bg-service Products --confirm
```

---

### `db`

Manage multi-database EF Core migrations across SQL Server, Oracle, and PostgreSQL simultaneously.

> **Note:** These commands work identically whether `Database.Mode` is set to `"Single"` or `"Multi"` in `appsettings.json`. Each module always maintains its own `DbContext` and migration history — in Single mode, all modules simply point to the same physical database and shared connection string.

```bash
nexora db <command> [options]
```

**Commands:**

#### `add-migration`
Generate a new EF Core migration. By default generates for all three providers; use `-p` to target a specific one.

```bash
nexora db add-migration <name> -m <module> [options]
```

| Argument | Description |
|---|---|
| `<name>` | Name of the migration (e.g., `Initial`, `AddTags`) |

| Option | Description |
|---|---|
| `-m, --module <name>` | **(Required)** Target module name (e.g., `Products`, `Identity`) |
| `-p, --provider <name>` | **(Optional)** Specific provider: `SqlServer`, `Oracle`, or `PostgreSql` |

**Examples:**
```bash
nexora db add-migration Initial -m Identity                 # All 3 providers
nexora db add-migration AddTags -m Products -p SqlServer    # SqlServer only
nexora db add-migration AddTags -m Products -p Oracle       # Oracle only
```
*Without `-p`, this executes `dotnet ef migrations add` three times, outputting to `Migrations/SqlServer`, `Migrations/Oracle`, and `Migrations/PostgreSql`.*

#### `update`
Update the database schema to the latest migration or a specific target migration. The command **automatically detects** your current `DatabaseProvider` from the backend `appsettings.json`, so you don't need to specify it manually!

Use `--all` to update **every module** at once, or `-m` to target a specific module.

```bash
nexora db update --all [options]
nexora db update -m <module> [options]
```

| Option | Description |
|---|---|
| `-m, --module <name>` | Target a specific module (e.g., `Products`) |
| `--all` | Discover and update **all** modules at once |
| `-p, --provider <name>` | **(Optional)** Override auto-detected provider (`SqlServer`, `Oracle`, `PostgreSql`) |
| `[migration]` | **(Optional)** Specific migration to apply (leave empty for latest) |

> **Note:** Either `-m` or `--all` must be specified (not both).

**Examples:**
```bash
nexora db update --all                         # All modules, auto-detect provider
nexora db update --all -p SqlServer            # All modules, force SqlServer
nexora db update -m Identity                   # Single module, auto-detects provider
nexora db update -m Identity -p Oracle         # Single module, force Oracle
nexora db update -m Products 20240101_Init     # Specific migration target
```

#### `remove-migration`
Remove the latest migration. By default removes from all three providers (active provider first for safety, then force-removes others). Use `-p` to target a specific provider.

```bash
nexora db remove-migration -m <module> [options]
```

| Option | Description |
|---|---|
| `-m, --module <name>` | **(Required)** Target module name (e.g., `Identity`) |
| `-p, --provider <name>` | **(Optional)** Specific provider: `SqlServer`, `Oracle`, or `PostgreSql` |

**Examples:**
```bash
nexora db remove-migration -m Identity                    # All 3 providers
nexora db remove-migration -m Identity -p SqlServer       # SqlServer only
nexora db remove-migration -m Products -p PostgreSql      # PostgreSql only
```
*When targeting a non-active provider, `--force` is applied automatically to skip database checks.*

---

### `sync-api`

Generate frontend proxy code from a Swagger/OpenAPI JSON endpoint.

```bash
nexora sync-api <url> -m <module> [options]
```

| Argument | Description |
|---|---|
| `<url>` | Swagger JSON URL (e.g., `https://localhost:5001/swagger/v1/swagger.json`) |

| Option | Description |
|---|---|
| `-m, --module <module>` | **(Required)** Target frontend module name |
| `--dry-run` | Preview files without creating them |

**Example:**

```bash
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m products
```

**What gets generated:**

```
src/modules/{module}/src/data/generated/
├── api-types.ts      # TypeScript interfaces for all schemas
├── api-schemas.ts    # Zod validation schemas
├── products-api.ts   # Typed API client (one per controller tag)
└── orders-api.ts
```

**Using generated code:**

```typescript
// Import generated types
import type { InvoiceResponse } from "./generated/api-types";

// Import Zod schemas for validation
import { InvoiceResponseSchema } from "./generated/api-schemas";

// Use typed API client
import { InvoicesApi } from "./generated/invoices-api";

const api = new InvoicesApi(apiService);
const invoices = await api.getInvoices({ page: 1, pageSize: 20 });
```

---

### `build`

Build projects (CLI, backend, frontend, or all).

```bash
nexora build [target]       # Default: cli
```

| Target | Command Executed |
|---|---|
| `cli` | `npx tsc` in `tools/nexora-cli/` |
| `backend` | `dotnet build` in backend root |
| `frontend` | `pnpm run build` in frontend root |
| `all` | All three in sequence |

---

### `install`

Install project dependencies.

```bash
nexora install [target]     # Default: all
```

| Target | Command Executed |
|---|---|
| `cli` | `npm install` in `tools/nexora-cli/` |
| `frontend` | `pnpm install` in frontend root |
| `all` | Both CLI + frontend |

---

### `dev`

Start a development server.

```bash
nexora dev [target]         # Default: frontend
```

| Target | Command Executed |
|---|---|
| `frontend` | `pnpm dev` in frontend root |
| `backend` | `dotnet run` in backend root |

---

### `test`

Run automated tests across the platform.

```bash
nexora test [target] [options]     # Default: all
```

| Target | Description |
|---|---|
| `backend` | Run .NET backend tests |
| `frontend` | Run frontend tests |
| `e2e` | Run end-to-end tests |
| `all` | Run all test suites |

| Option | Description |
|---|---|
| `-w, --watch` | Run in watch mode (where supported) |
| `-c, --coverage` | Collect code coverage (frontend only) |

**Examples:**

```bash
nexora test                         # Run all tests
nexora test backend                 # Backend tests only
nexora test frontend --coverage     # Frontend with coverage
nexora test frontend --watch        # Watch mode
```

---

### `rebrand`

Perform a **complete platform rebrand** — find-and-replace the brand name across the entire codebase, rename files and directories, and update all configuration references. After running this command, **zero instances** of the old brand name will remain.

```bash
nexora rebrand --name <NewName> [options]
```

| Option | Description |
|---|---|
| `-n, --name <name>` | **(Required)** New brand name (e.g., `ACME`) |
| `--prefix <prefix>` | Cookie/storage prefix (default: lowercase name) |
| `--domain <domain>` | Platform domain (default: `<name>.com`) |
| `--skip-rename` | Skip directory/file renaming (content replacement only) |
| `--dry-run` | Preview all changes without applying them |
| `--confirm` | Skip interactive confirmation prompt |

**Examples:**

```bash
# Full rebrand with all options
nexora rebrand --name "ACME" --prefix "acme" --domain "acme.io"

# Preview what would change (safe — no files modified)
nexora rebrand --name "ACME" --dry-run

# Rebrand content only, keep old file/directory names
nexora rebrand --name "ACME" --skip-rename --confirm

# Non-interactive (CI/scripting)
nexora rebrand --name "MyPlatform" --confirm
```

#### How it works

The rebrand executes in **4 phases**:

| Phase | Description |
|---|---|
| **1. File scan** | Recursively collects all source files (`.cs`, `.ts`, `.tsx`, `.json`, `.csproj`, `.sln`, `.md`, `.html`, `.css`, `.yml`, etc.) — skips `node_modules`, `.git`, `dist`, `bin`, `obj` |
| **2. Content replacement** | Applies an ordered replacement map (30+ patterns) across all files. Longer/more-specific patterns are applied first to prevent partial-match corruption |
| **3. File & directory renaming** | Renames any file or directory containing "nexora" in its name (processes deepest paths first to avoid path conflicts) |
| **4. Summary & checklist** | Outputs statistics and a post-rebrand checklist |

#### What gets replaced

The replacement map covers all case variants and compound patterns:

| Category | Examples |
|---|---|
| **Database names** | `TemplateNEXORA` → `TemplateAcme` |
| **Project/directory names** | `NEXORA-Backend`, `NEXORA-Frontend` |
| **CLI tool references** | `nexora-cli`, `nexora-oauth-test` |
| **Config file references** | `nexora.config.json`, `nexora-config` |
| **Cookie/session names** | `nexora_auth`, `nexora_refresh_token`, `nexora.oidc.session` |
| **Oracle DB usernames** | `NEXORA_SHARED`, `NEXORA_IDENTITY` |
| **Environment prefixes** | `NEXORA_*` env vars |
| **Domain references** | `nexora.com`, `nexora.io` |
| **C# class names** | `NexoraDiagnostics`, `NexoraLocalizer`, `NexoraConfig` |
| **Generic brand variants** | `NEXORA` (upper), `Nexora` (pascal), `nexora` (lower) |

> **Replacement order matters:** Longer, more-specific strings are replaced before shorter generic ones. For example, `nexora_refresh_token` is replaced before the generic `nexora_` prefix to prevent corrupted output like `acme_refresh_token` being double-processed.

#### Naming derivation

From the `--name` input, the CLI derives all case variants automatically:

| Input: `--name "ACME"` | Derived Value |
|---|---|
| Uppercase | `ACME` |
| Lowercase | `acme` |
| PascalCase | `Acme` |
| Prefix (from `--prefix` or lowercase) | `acme` |
| Domain (from `--domain` or `<lower>.com`) | `acme.com` |

#### Post-rebrand checklist

After a successful rebrand, the CLI outputs these manual follow-up steps:

1. **Rebuild the CLI:** `cd tools/<name>-cli && npm run build`
2. **Reinstall CLI globally:** `npm install -g .`
3. **Verify backend build:** `dotnet build`
4. **Verify frontend build:** `pnpm build`
5. **Clear browser cookies** (old cookie names won't work)
6. **Use the new CLI command name** (e.g., `acme` instead of `nexora`)

> **⚠️ This command is irreversible.** Always run with `--dry-run` first to preview changes. Use version control (git) to ensure you can revert if needed.

---

## Property Syntax

The `--properties` flag uses a compact DSL to define entity properties:

```
Name:Type[:modifier1][:modifier2]...
```

Multiple properties are comma-separated.

### Supported Types

| Type | C# Type | TypeScript | Zod Schema | Form Input |
|---|---|---|---|---|
| `string` | `string` | `string` | `z.string()` | `text` |
| `int` | `int` | `number` | `z.number().int()` | `number` |
| `long` | `long` | `number` | `z.number().int()` | `number` |
| `decimal` | `decimal` | `number` | `z.number()` | `number` |
| `double` | `double` | `number` | `z.number()` | `number` |
| `float` | `float` | `number` | `z.number()` | `number` |
| `bool` / `boolean` | `bool` | `boolean` | `z.boolean()` | `switch` |
| `datetime` | `DateTime` | `Date` | `z.coerce.date()` | `date` |
| `guid` | `Guid` | `string` | `z.string().uuid()` | `text` |

### Special Types

**Foreign Key:**

```
ClientId:FK:Client:required
```

Format: `Name:FK:TargetEntity[:modifiers]` → Generates `Guid` / `Guid?` with select input.

**Enum:**

```
Status:enum(Draft|Sent|Paid|Overdue):required:default(Draft)
```

Format: `Name:enum(Value1|Value2|...)[:modifiers]` → Generates C# enum, Zod `z.enum()`, TS union type.

### Modifiers

| Modifier | Effect | Example |
|---|---|---|
| `required` | Marks as non-optional | `Title:string:required` |
| `max(N)` | Maximum value/length | `Title:string:max(200)` |
| `min(N)` | Minimum value/length | `Amount:decimal:min(0)` |
| `maxLength(N)` | Maximum string length | `Code:string:maxLength(10)` |
| `minLength(N)` | Minimum string length | `Password:string:minLength(8)` |
| `email` | Email validation | `Email:string:required:email` |
| `url` | URL validation | `Website:string:url` |
| `default(V)` | Default value | `Status:enum(...):default(Draft)` |

### Nullable & Array

| Syntax | Effect |
|---|---|
| `Type?` | Nullable (`string?` → `string?` in C#, `.optional().nullable()` in Zod) |
| `Type[]` | Array (`string[]` → `List<string>` in C#, `z.array(z.string())` in Zod) |

### Full Examples

```bash
# E-commerce Invoice
-p "Title:string:required:max(200),Amount:decimal:required:min(0),DueDate:datetime:required,Status:enum(Draft|Sent|Paid|Overdue):required:default(Draft),ClientId:FK:Client:required,Notes:string?:max(1000)"

# User Profile
-p "FirstName:string:required:max(100),LastName:string:required:max(100),Email:string:required:email,Bio:string?:max(500),IsActive:bool:required,BirthDate:datetime?"

# Product with Tags
-p "Name:string:required:max(200),Price:decimal:required:min(0),SKU:string:required:maxLength(20),Tags:string[]?,CategoryId:FK:Category:required"
```

---

## Templates

The CLI uses **66 Handlebars templates** to generate code:

### Backend Templates (46 files)

<details>
<summary>Module templates (24 files)</summary>

| Template | Generates |
|---|---|
| `Entity.cs.hbs` | Domain entity class |
| `IEntityRepository.cs.hbs` | Repository interface |
| `EntitySearchSpec.cs.hbs` | Search specification (Name + Description) |
| `EntityCommands.cs.hbs` | MediatR command records |
| `CreateEntityCommandHandler.cs.hbs` | Create handler |
| `UpdateEntityCommandHandler.cs.hbs` | Update handler |
| `DeleteEntityCommandHandler.cs.hbs` | Delete handler |
| `EntityQueries.cs.hbs` | MediatR query records |
| `GetEntitiesQueryHandler.cs.hbs` | List query handler |
| `GetEntityByIdQueryHandler.cs.hbs` | Detail query handler |
| `EntityResponse.cs.hbs` | Detail DTO |
| `EntityListResponse.cs.hbs` | List DTO |
| `CreateEntityRequest.cs.hbs` | Create request DTO |
| `UpdateEntityRequest.cs.hbs` | Update request DTO |
| `EntityMappingProfile.cs.hbs` | AutoMapper profile |
| `EntityRepository.cs.hbs` | Repository implementation |
| `EntityController.cs.hbs` | REST API controller in `Controllers/{Module}/` (with `[EnableRateLimiting("per-user")]`) |
| `DbContext.cs.hbs` | Module DbContext |
| `DbContextFactory.cs.hbs` | Design-time factory for EF Core migrations |
| `Domain.csproj.hbs` | Domain project file |
| `Application.csproj.hbs` | Application project file |
| `Infrastructure.csproj.hbs` | Infrastructure project file |
| `ApplicationDI.cs.hbs` / `InfrastructureDI.cs.hbs` | DI registration |
| `GlobalUsings.cs.hbs` | Global using directives |
| `SoftDeleteCleanupJob.cs.hbs` | Background cleanup job |
| `en.json.hbs` / `ar.json.hbs` | Localization files |

</details>

<details>
<summary>Feature templates (18 files)</summary>

| Template | Generates |
|---|---|
| `FeatureEntity.cs.hbs` | Entity class |
| `FeatureIRepository.cs.hbs` | Repository interface |
| `FeatureSearchSpec.cs.hbs` | Search specification (first searchable property) |
| `FeatureCommands.cs.hbs` | Command records |
| `FeatureCreateHandler.cs.hbs` | Create handler |
| `FeatureUpdateHandler.cs.hbs` | Update handler |
| `FeatureDeleteHandler.cs.hbs` | Delete handler |
| `FeatureQueries.cs.hbs` | Query records |
| `FeatureGetAllHandler.cs.hbs` | List query handler |
| `FeatureGetByIdHandler.cs.hbs` | Detail query handler |
| `FeatureResponse.cs.hbs` | Detail DTO |
| `FeatureListResponse.cs.hbs` | List DTO |
| `FeatureCreateRequest.cs.hbs` | Create request DTO |
| `FeatureUpdateRequest.cs.hbs` | Update request DTO |
| `FeatureMappingProfile.cs.hbs` | AutoMapper profile |
| `FeatureRepository.cs.hbs` | Repository implementation |
| `FeatureEntityConfig.cs.hbs` | EF entity configuration |
| `FeatureController.cs.hbs` | REST controller in `Controllers/{Module}/` (with `[EnableRateLimiting("per-user")]`) |

</details>

### Frontend Templates (20 files)

<details>
<summary>Module templates (12 files)</summary>

| Template | Generates |
|---|---|
| `di.ts.hbs` | DI container with `getModuleApiService()` |
| `index.ts.hbs` | Module barrel file |
| `page.tsx.hbs` | Next.js route page (server component) |
| `Entity.ts.hbs` | Zod schema entity |
| `IEntityRepository.ts.hbs` | Repository interface |
| `IEntityService.ts.hbs` | Service interface |
| `EntityModel.ts.hbs` | API DTO model |
| `EntityMapper.ts.hbs` | DTO ↔ Entity mapper |
| `EntityRepository.ts.hbs` | Repository implementation |
| `EntityService.ts.hbs` | Service implementation |
| `useEntityViewModel.ts.hbs` | TanStack Query ViewModel |
| `EntityListView.tsx.hbs` | List view component |

</details>

<details>
<summary>Feature templates (8 files)</summary>

| Template | Generates |
|---|---|
| `FeatureEntity.ts.hbs` | Entity schema |
| `FeatureIRepository.ts.hbs` | Repository interface |
| `FeatureModel.ts.hbs` | API model |
| `FeatureMapper.ts.hbs` | Entity mapper |
| `FeatureRepository.ts.hbs` | Repository implementation |
| `FeatureViewModel.ts.hbs` | TanStack Query ViewModel |
| `FeatureListView.tsx.hbs` | List view component |
| `FeaturePage.tsx.hbs` | Route page |

</details>

---

## Security Defaults

Generated controllers include these security features out of the box:

| Feature | Attribute | Description |
|---------|-----------|-------------|
| Authorization | `[Authorize]` | JWT required for all endpoints |
| Rate Limiting | `[EnableRateLimiting("per-user")]` | 100 req/min per user (sliding window) |
| Admin Guard | `[AdminOnly]` | Module controllers (feature controllers omit this) |
| Permissions | `[PermissionRequired("...")]` | Per-endpoint permission checks |
| Max Page Size | `pageSize = Math.Min(pageSize, 100)` | Prevents over-fetching |

Additional security middleware applied globally in `Program.cs`:

| Middleware | Purpose |
|-----------|--------|
| CSRF (Double-Submit Cookie) | Validates `X-CSRF-Token` header matches `csrf_token` cookie |
| Replay Protection | Validates `X-Request-Timestamp` + `X-Request-Nonce` uniqueness |
| Auth Rate Limiting | `Login` policy (10 req/5 min) on auth controllers |

See [Defense-in-Depth docs](../NEXORA-Backend/docs/features/defense-in-depth.md) for full details.

---

## Architecture

### Project Structure

```
tools/nexora-cli/
├── bin/
│   └── nexora.ts                  # CLI entry point (Commander.js)
├── src/
│   ├── commands/                  # 10 command handlers
│   │   ├── new-module.ts          # Orchestrates backend + frontend generation
│   │   ├── new-feature.ts         # CRUD entity generation
│   │   ├── remove-module.ts       # Full module removal + unwiring
│   │   ├── remove-feature.ts      # Entity removal + unwiring
│   │   ├── add-bg-service.ts      # Add background cleanup job
│   │   ├── remove-bg-service.ts   # Remove background cleanup job
│   │   ├── db.ts                  # Multi-database EF Core migration management
│   │   ├── rebrand.ts             # Full platform rebranding (find-replace + rename)
│   │   ├── sync-api.ts            # Swagger → TypeScript proxy generation
│   │   └── run-tests.ts           # Test runner
│   ├── config/
│   │   └── nexora-config.ts       # Config loader (finds nexora.config.json)
│   ├── generators/
│   │   ├── backend/
│   │   │   ├── module-generator.ts  # Backend module scaffolding + 12 wiring functions
│   │   │   ├── feature-generator.ts # Backend CRUD file generation + wiring
│   │   │   └── sln-modifier.ts      # .sln file project injection
│   │   └── frontend/
│   │       ├── module-generator.ts  # Frontend module scaffolding + wiring
│   │       └── feature-generator.ts # Frontend CRUD file generation + wiring
│   ├── parsers/
│   │   └── property-parser.ts     # Property DSL parser (412 lines)
│   └── utils/
│       ├── file-ops.ts            # File I/O, stripJsonComments, normalize line endings
│       ├── guid.ts                # Visual Studio GUID generation for .sln files
│       ├── logger.ts              # Colored console output (chalk)
│       ├── naming.ts              # 9 naming convention converters
│       └── template-engine.ts     # Handlebars template renderer
├── templates/
│   ├── backend/                   # 45 Handlebars templates
│   └── frontend/                  # 20 Handlebars templates
├── package.json
├── tsconfig.json
└── nexora.config.json             # Project-level configuration
```

### Naming Conventions

The CLI automatically generates all naming variants from a PascalCase input:

| Variant | Example (`InvoiceItem`) | Usage |
|---|---|---|
| `name` | `InvoiceItem` | C# class names, PascalCase identifiers |
| `namePlural` | `InvoiceItems` | Collection names, Controller names |
| `camelName` | `invoiceItem` | TS variable names |
| `camelNamePlural` | `invoiceItems` | TS collection variables |
| `kebabName` | `invoice-item` | File names, URLs, CSS classes |
| `kebabNamePlural` | `invoice-items` | Route paths |
| `snakeName` | `invoice_item` | Database columns |
| `snakeNamePlural` | `invoice_items` | Database tables |
| `upperSnakeName` | `INVOICE_ITEM` | Environment variables, permission constants |

### Dependencies

| Package | Version | Purpose |
|---|---|---|
| `commander` | ^13.1.0 | CLI framework (arguments, options, help) |
| `handlebars` | ^4.7.8 | Template engine for code generation |
| `chalk` | ^5.4.1 | Colored terminal output |
| `inquirer` | ^12.4.2 | Interactive prompts (reserved for future use) |
| `ora` | ^8.2.0 | Spinner animations (reserved for future use) |
| `pluralize` | ^8.0.0 | Smart singular/plural conversion |
| `uuid` | ^11.1.0 | GUID generation for .sln project references |

### Dev Dependencies

| Package | Version | Purpose |
|---|---|---|
| `typescript` | ^5.7.3 | TypeScript compiler |
| `tsx` | ^4.19.3 | Direct TypeScript execution for dev |
| `vitest` | ^3.0.5 | Test framework |
| `@types/node` | ^22.13.4 | Node.js type definitions |
| `@types/pluralize` | ^0.0.33 | Pluralize type definitions |
| `@types/uuid` | ^10.0.0 | UUID type definitions |

---

## Typical Workflow

```bash
# 1. Create a new module (backend + frontend)
nexora new-module Products

# 2. Build backend to verify
nexora build backend

# 3. Add entities with properties
nexora new-feature Products Invoice \
  -p "Number:string:required:max(50),Amount:decimal:required,DueDate:datetime:required,Status:enum(Draft|Sent|Paid|Overdue):required:default(Draft),CustomerId:FK:Customer:required"

nexora new-feature Products LineItem \
  -p "Description:string:required:max(500),Quantity:int:required:min(1),UnitPrice:decimal:required:min(0),InvoiceId:FK:Invoice:required"

# 4. Build to verify everything compiles
nexora build all

# 5. Sync API types to frontend (after running backend)
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m Products

# 6. Start development
nexora dev frontend
```

---

## Quick Reference

```bash
# Module lifecycle
nexora new-module Products                    # Create
nexora remove-module Products --confirm       # Destroy

# Feature lifecycle
nexora new-feature Products Invoice -p "..."  # Create
nexora remove-feature Products Invoice --confirm  # Destroy

# Background jobs
nexora add-bg-service Products                # Add cleanup job
nexora remove-bg-service Products --confirm   # Remove cleanup job

# Database Migrations
nexora db add-migration Initial -m Products   # All 3 DBs
nexora db add-migration Init -m Products -p SqlServer  # SqlServer only
nexora db update -m Products                  # Auto-detect provider & update
nexora db update -m Products -p Oracle        # Force Oracle update
nexora db remove-migration -m Products        # Remove from all 3 DBs
nexora db remove-migration -m Products -p SqlServer  # SqlServer only

# API sync
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m products

# Testing
nexora test                                   # Run all tests
nexora test backend                           # Backend only
nexora test frontend --coverage               # Frontend with coverage

# Rebranding
nexora rebrand --name "ACME" --dry-run         # Preview rebrand
nexora rebrand --name "ACME" --confirm         # Execute rebrand
nexora rebrand --name "ACME" --skip-rename     # Content only, no renames

# Utility
nexora build all                              # Build everything
nexora install                                # Install all deps
nexora dev frontend                           # Start Next.js dev server
nexora dev backend                            # Start .NET dev server
```
