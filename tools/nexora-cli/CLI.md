# NEXORA CLI — Usage Guide

> Production-quality code generation for the NEXORA monorepo.

## Quick Start

```bash
# From the NEXORA root directory:
npx tsx tools/nexora-cli/bin/nexora.ts <command> [options]
```

---

## Commands

### 1. `new-module` — Create a new module

Scaffolds a complete backend module (Domain/Application/Infrastructure) and/or a frontend module with 25+ backend files and 12+ frontend files.

```bash
nexora new-module <moduleName> [options]
```

| Option | Description |
|---|---|
| `--backend-only` | Skip frontend generation |
| `--frontend-only` | Skip backend generation |
| `--dry-run` | Preview files without creating them |

**Example:**
```bash
nexora new-module Inventory
nexora new-module Inventory --backend-only --dry-run
```

**What it generates:**

| Layer | Files |
|---|---|
| `{Module}.Domain` | Entity, IRepository, `.csproj` |
| `{Module}.Application` | Commands, Queries, DTOs, Mapping, DI, `.csproj` |
| `{Module}.Infrastructure` | DbContext, Repository, Config, DI, `.csproj` |
| API Host | Controller |
| Frontend | Entity, Repository, Service, ViewModel, View, DI, Page |

**Auto-wiring:** `.sln`, `API.csproj`, `Program.cs`

---

### 2. `new-feature` — Add an entity to an existing module

Generates a complete property-driven CRUD entity (17 backend + 8 frontend files) within an existing module.

```bash
nexora new-feature <moduleName> <entityName> --properties "<propDSL>" [options]
```

| Option | Description |
|---|---|
| `--properties, -p` | **Required.** Comma-separated property definitions |
| `--backend-only` | Skip frontend generation |
| `--frontend-only` | Skip backend generation |
| `--dry-run` | Preview files without creating them |

**Example:**
```bash
nexora new-feature Products Invoice \
  --properties "Title:string:required:max(200),Amount:decimal:required:min(0),DueDate:date:required,Status:enum(Draft|Sent|Paid):required:default(Draft),CustomerId:fk(Customer):required"
```

**Property DSL syntax:** `Name:type[:constraint1][:constraint2]...`

| Type | C# Type | TS Type | Zod Type |
|---|---|---|---|
| `string` | `string` | `string` | `z.string()` |
| `int` | `int` | `number` | `z.number().int()` |
| `decimal` | `decimal` | `number` | `z.number()` |
| `bool` | `bool` | `boolean` | `z.boolean()` |
| `date` | `DateTime` | `string` | `z.coerce.date()` |
| `guid` | `Guid` | `string` | `z.string().uuid()` |
| `fk(Entity)` | `Guid` | `string` | `z.string().uuid()` |
| `enum(A\|B\|C)` | `EntityNamePropName` enum | union type | `z.enum([...])` |

| Constraint | Effect |
|---|---|
| `required` | `[Required]` + non-nullable |
| `max(N)` | `[MaxLength(N)]` |
| `min(N)` | `[Range(N, ...)]` |
| `default(V)` | Sets default value |

**Auto-wiring:** DbContext (adds `DbSet<Entity>`), DI (adds repository registration), Frontend DI (adds repository)

---

### 3. `sync-api` — Generate frontend code from Swagger

Parses a Swagger/OpenAPI JSON document and generates TypeScript interfaces, Zod schemas, and typed API clients.

```bash
nexora sync-api <url-or-file> -m <moduleName> [options]
```

| Option | Description |
|---|---|
| `-m, --module` | **Required.** Target frontend module |
| `--dry-run` | Preview files without creating them |

**Example:**
```bash
# From URL
nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m Products

# From file
nexora sync-api ./swagger.json -m Products --dry-run
```

**What it generates:**
```
src/modules/{module}/src/data/generated/
├── api-types.ts      # TypeScript interfaces for all schemas
├── api-schemas.ts    # Zod validation schemas
└── {tag}-api.ts      # Typed API client per controller tag
```

**Usage in code:**
```typescript
import type { InvoiceResponse } from "./generated/api-types";
import { InvoiceResponseSchema } from "./generated/api-schemas";
import { InvoicesApi } from "./generated/invoices-api";
```

---

## Configuration

The CLI reads `nexora.config.json` from the project root:

```jsonc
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

## Project Structure

```
tools/nexora-cli/
├── bin/nexora.ts              # CLI entry point
├── src/
│   ├── commands/              # Command implementations
│   │   ├── new-module.ts
│   │   ├── new-feature.ts
│   │   └── sync-api.ts
│   ├── generators/
│   │   ├── backend/
│   │   │   ├── module-generator.ts
│   │   │   └── feature-generator.ts
│   │   └── frontend/
│   │       ├── module-generator.ts
│   │       └── feature-generator.ts
│   ├── parsers/
│   │   ├── property-parser.ts
│   │   └── swagger-parser.ts
│   ├── config/nexora-config.ts
│   └── utils/
│       ├── naming.ts
│       ├── template-engine.ts
│       ├── file-ops.ts
│       └── logger.ts
└── templates/
    ├── backend/
    │   ├── module/   (25 files)
    │   └── feature/  (17 files)
    └── frontend/
        ├── module/   (12 files)
        └── feature/  (9 files)
```
