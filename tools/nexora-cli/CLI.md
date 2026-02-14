# 🚀 NEXORA CLI

> Production-quality code generation for the NEXORA monorepo.

---

## Installation (Global)

```bash
cd tools/nexora-cli
npm install
npm run build
npm link
```

After this, `nexora` is available **globally** — run it from anywhere.

> **Important:** Always run `nexora` commands from the **NEXORA root directory** (`e:\Templates\NEXORA`), so the CLI can find `nexora.config.json` and the project structure.

```bash
cd e:\Templates\NEXORA
nexora --help
```

### Rebuilding after changes

If you modify any CLI source files, rebuild before using:

```bash
cd tools/nexora-cli
npm run build
```

---

## Commands Overview

| Command | Purpose | Output |
|---|---|---|
| `nexora new-module <name>` | Scaffold a complete module | 25 backend + 12 frontend files |
| `nexora new-feature <module> <entity> -p "<props>"` | Add a CRUD entity to existing module | 17 backend + 8 frontend files |
| `nexora sync-api <url> -m <module>` | Generate TS types from Swagger | Types + Zod + API clients |

---

## 1. `nexora new-module`

Creates a brand-new module with the full project structure (backend + frontend).

```
nexora new-module <name> [options]
```

### Options

| Flag | Description |
|---|---|
| `--backend-only` | Only generate backend (Domain + Application + Infrastructure) |
| `--frontend-only` | Only generate frontend module |
| `--no-audit` | Skip audit logging integration (default: auditable) |
| `--dry-run` | Preview all files without writing anything |

### Examples

```bash
# Full module (backend + frontend) — auditable by default
nexora new-module Inventory

# Backend only
nexora new-module Inventory --backend-only

# Non-auditable module (no AuditLogs table)
nexora new-module Inventory --no-audit

# Preview what would be created
nexora new-module Inventory --dry-run
```

### Audit Integration (Default)

By default, generated modules include **full audit logging support**:

- **DbContext** implements `IAuditDbContext` with `DbSet<AuditLog>`
- **DI** registers `IAuditDbContext` → module's DbContext
- **DI** registers `IAuditLogRepository` for querying audit logs
- **Migrations** will auto-create an `AuditLogs` table in the module's database

This means every entity change (Create/Update/Delete) is automatically logged via the `AuditableEntityInterceptor`.

Use `--no-audit` to skip this integration for lightweight modules that don't need audit trails.

### What gets created

**Backend (25 files):**
```
NEXORA-Backend/src/Modules/Inventory/
├── Inventory.Domain/
│   ├── Entities/Inventory.cs
│   ├── Interfaces/IInventoryRepository.cs
│   └── Inventory.Domain.csproj
├── Inventory.Application/
│   ├── Commands/
│   │   ├── InventoryCommands.cs
│   │   ├── CreateInventoryCommandHandler.cs
│   │   ├── UpdateInventoryCommandHandler.cs
│   │   └── DeleteInventoryCommandHandler.cs
│   ├── Queries/
│   │   ├── InventoryQueries.cs
│   │   ├── GetInventoriesQueryHandler.cs
│   │   └── GetInventoryByIdQueryHandler.cs
│   ├── DTOs/
│   │   ├── InventoryListResponse.cs
│   │   ├── InventoryResponse.cs
│   │   ├── CreateInventoryRequest.cs
│   │   └── UpdateInventoryRequest.cs
│   ├── Mapping/InventoryMappingProfile.cs
│   ├── DependencyInjection.cs
│   └── Inventory.Application.csproj
└── Inventory.Infrastructure/
    ├── Persistence/
    │   ├── InventoryDbContext.cs
    │   ├── Configurations/InventoryConfiguration.cs
    │   └── Repositories/InventoryRepository.cs
    ├── DependencyInjection.cs
    └── Inventory.Infrastructure.csproj
```

**Auto-wired into:**
- `NEXORA-Backend.sln` — project references added
- `API.csproj` — project references added  
- `Program.cs` — module registration added
- `DatabaseSeeder.cs` — CRUD permissions seeded (`{kebab-plural}.view/create/update/delete`, bilingual EN/AR)

**Frontend (12 files):**
```
NEXORA-Frontend/src/modules/inventory/
├── di.ts
├── index.ts
└── src/
    ├── domain/
    │   ├── entities/Inventory.ts
    │   └── interfaces/IInventoryRepository.ts
    ├── data/
    │   ├── models/InventoryModel.ts
    │   ├── mappers/InventoryMapper.ts
    │   ├── repositories/InventoryRepository.ts
    │   └── services/InventoryService.ts
    └── presentation/
        ├── viewmodels/useInventoryViewModel.ts
        └── views/InventoryListView.tsx   ← resource: "inventories" (auto permission checks)

NEXORA-Frontend/src/app/(modules)/inventory/
└── page.tsx
```

**Auto-wired into:**
- `permissions.ts` — adds `SYSTEM_PERMISSIONS` constants (`INVENTORIES_VIEW/CREATE/UPDATE/DELETE`)
- `permissions.ts` — adds `PAGE_PERMISSIONS` route guard (`"/inventory": [SYSTEM_PERMISSIONS.INVENTORIES_VIEW]`)

---

## 2. `nexora new-feature`

Adds a **property-driven CRUD entity** to an **existing** module. Every generated file uses your property definitions for typed fields, form inputs, table columns, and validation.

```
nexora new-feature <module> <entity> -p "<properties>" [options]
```

### Options

| Flag | Description |
|---|---|
| `-p, --properties` | **Required.** Comma-separated property definitions |
| `--backend-only` | Only generate backend files |
| `--frontend-only` | Only generate frontend files |
| `--dry-run` | Preview all files without writing anything |

### Examples

```bash
# Full CRUD entity with properties
nexora new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),DueDate:date:required,Status:enum(Draft|Sent|Paid):required:default(Draft)"

# Backend only
nexora new-feature Products Invoice -p "Title:string:required:max(200),Price:decimal" --backend-only

# Preview
nexora new-feature Products Invoice -p "Title:string:required" --dry-run
```

### Property DSL Reference

Format: `PropertyName:type[:constraint1][:constraint2]...`

#### Types

| Type | C# | TypeScript | Zod | Form Input |
|---|---|---|---|---|
| `string` | `string` | `string` | `z.string()` | `text` |
| `int` | `int` | `number` | `z.number().int()` | `number` |
| `long` | `long` | `number` | `z.number()` | `number` |
| `decimal` | `decimal` | `number` | `z.number()` | `number` |
| `double` | `double` | `number` | `z.number()` | `number` |
| `bool` | `bool` | `boolean` | `z.boolean()` | `switch` |
| `date` | `DateTime` | `string` | `z.coerce.date()` | `date` |
| `guid` | `Guid` | `string` | `z.string().uuid()` | `text` |
| `fk(Entity)` | `Guid` | `string` | `z.string().uuid()` | `select` |
| `enum(A\|B\|C)` | generated enum | `"A" \| "B" \| "C"` | `z.enum([...])` | `select` |

#### Constraints

| Constraint | Effect |
|---|---|
| `required` | `[Required]` attribute, non-nullable |
| `max(N)` | `[MaxLength(N)]` |
| `min(N)` | minimum value validation |
| `default(V)` | sets default value |
| `?` suffix on type | nullable (e.g., `string?`) |

#### Examples

```bash
# Basic string with constraints
"Name:string:required:max(100)"

# Decimal with range
"Price:decimal:required:min(0):max(999999)"

# Boolean with default
"IsActive:bool:default(true)"

# Enum with options
"Priority:enum(Low|Medium|High|Critical):required:default(Medium)"

# Foreign key reference
"CustomerId:fk(Customer):required"

# Nullable date
"CompletedAt:date?"

# Full complex example
"Title:string:required:max(200),Description:string?:max(2000),Price:decimal:required:min(0),Quantity:int:required:min(1),Category:enum(Electronics|Clothing|Food):required,SupplierId:fk(Supplier):required,IsAvailable:bool:default(true),ExpiryDate:date?"
```

### Auto-Wiring

The `new-feature` command automatically modifies existing module files:

| File | What's added |
|---|---|
| `DbContext.cs` | `public DbSet<Entity> Entities => Set<Entity>();` |
| `DependencyInjection.cs` | `services.AddScoped<IEntityRepository, EntityRepository>();` |
| Frontend `di.ts` | Repository import + container entry |

---

## 3. `nexora sync-api`

Parses a Swagger/OpenAPI JSON document and generates typed frontend code.

```
nexora sync-api <url-or-file> -m <module> [options]
```

### Options

| Flag | Description |
|---|---|
| `-m, --module` | **Required.** Target frontend module name |
| `--dry-run` | Preview files without creating them |

### Examples

```bash
# From running backend
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m Products

# From file
nexora sync-api ./swagger.json -m Inventory

# Preview
nexora sync-api ./swagger.json -m Products --dry-run
```

### What gets generated

```
src/modules/{module}/src/data/generated/
├── api-types.ts      # TypeScript interfaces for all schemas
├── api-schemas.ts    # Zod validation schemas
├── products-api.ts   # Typed API client (one per controller tag)
└── orders-api.ts
```

### Usage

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

## Global Options

These work with any command:

| Flag | Description |
|---|---|
| `--help, -h` | Show help for any command |
| `--version, -V` | Show CLI version |

```bash
nexora --help
nexora new-module --help
nexora new-feature --help
nexora sync-api --help
```

---

## Configuration (`nexora.config.json`)

The CLI reads this from the project root:

```json
{
  "projectName": "NEXORA",
  "backend": {
    "framework": "dotnet",
    "solutionDir": "NEXORA-Backend",
    "modulesDir": "src/Modules",
    "hostDir": "src/Host/API"
  },
  "frontend": {
    "framework": "nextjs",
    "appDir": "NEXORA-Frontend",
    "modulesDir": "src/modules",
    "pagesDir": "src/app"
  }
}
```

---

## Typical Workflow

```bash
# 1. Create a new module
nexora new-module Products

# 2. Build backend to verify
cd NEXORA-Backend && dotnet build

# 3. Add entities with properties
nexora new-feature Products Invoice -p "Number:string:required:max(50),Amount:decimal:required,DueDate:date:required,Status:enum(Draft|Sent|Paid|Overdue):required:default(Draft),CustomerId:fk(Customer):required"

nexora new-feature Products LineItem -p "Description:string:required:max(500),Quantity:int:required:min(1),UnitPrice:decimal:required:min(0),InvoiceId:fk(Invoice):required"

# 4. Build to verify everything compiles
cd NEXORA-Backend && dotnet build

# 5. Sync API types to frontend
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m Products

# 6. Build frontend
cd NEXORA-Frontend && pnpm build
```

---

## Project Structure

```
tools/nexora-cli/
├── bin/nexora.ts                 # CLI entry point
├── dist/                         # Compiled JS (after npm run build)
├── package.json                  # npm link target
├── tsconfig.json                 # NodeNext module resolution
├── nexora.config.json            # Project paths config
├── src/
│   ├── commands/
│   │   ├── new-module.ts         # Module scaffolding
│   │   ├── new-feature.ts        # Feature generation
│   │   └── sync-api.ts           # Swagger sync
│   ├── generators/
│   │   ├── backend/
│   │   │   ├── module-generator.ts
│   │   │   └── feature-generator.ts
│   │   └── frontend/
│   │       ├── module-generator.ts
│   │       └── feature-generator.ts
│   ├── parsers/
│   │   ├── property-parser.ts    # Name:type:constraint DSL
│   │   └── swagger-parser.ts     # OpenAPI 3.0 parser
│   ├── config/nexora-config.ts
│   └── utils/
│       ├── naming.ts             # PascalCase/camelCase/kebab
│       ├── template-engine.ts    # Handlebars + helpers
│       ├── file-ops.ts           # File I/O + line endings
│       └── logger.ts             # Chalk + Ora output
└── templates/
    ├── backend/
    │   ├── module/  (25 templates)
    │   └── feature/ (17 templates)
    └── frontend/
        ├── module/  (12 templates)
        └── feature/ (9 templates)
```
