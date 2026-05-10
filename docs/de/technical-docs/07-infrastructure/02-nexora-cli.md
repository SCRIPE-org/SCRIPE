# NEXORA CLI Tooling

Produktivitäts-CLI mit 66 Scaffolding-Templates und automatischem Wiring.

Eine node-basierte CLI für das fehlerfreie Scaffolding und Verdrahten (Wiring) von Modulen und Features.

## Kern-Befehle

Zwei fundamentale Befehle zum Generieren kompletter Architekturen.

### Modul-Scaffolding: new-module

Generiert 3-Schichten-Backend und Frontend-Skelett.

<!-- New Module Command -->
```bash
$ nexora new-module <name> [options]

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

### Feature-Scaffolding: new-feature

Generiert Controller, CQRS-Handler, Views und Zod-Schemas aus einer DSL.

<!-- New Feature Command -->
```bash
$ nexora new-feature <module> <entity> -p <properties> [options]

# Options:
# -p, --properties <props>  (Required) Property definitions string
# --backend-only            Generate only backend files
# --frontend-only           Generate only frontend files
# --no-controller           Skip REST controller generation
# --no-cache                Skip cache integration
# --no-cleaner-bg-service   Skip adding entity to soft-delete cleanup job

# Example: E-commerce Invoice
$ nexora new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
```

### Destruktive Tools

Ermöglicht das saubere Entfernen (Rollback) experimenteller Features.

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ nexora remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ nexora remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ nexora remove-module --last --confirm
```

### Hintergrund-Dienste

Direktes Einbinden neuer Background-Worker in Hangfire.

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Hangfire Soft-Delete Cleanup Job
$ nexora add-bg-service Products

$ nexora remove-bg-service Products
```

## Property DSL-Syntax

Verwendet die --properties (-p) Flag für schnelle Modell-Definition.

> [!NOTE]
> Syntax: PropertyName:Typ[:Modifier1][:Modifier2]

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

## 66 Immutable Templates

Ersetzt das manuelle Schreiben durch Handlebars-Templates nach Clean Architecture.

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

## Automatisierte Security

Die generierten Controller werden sofort mit RBAC-Attributen geschützt.

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## Auto-Wiring (Verdrahtung)

Das wichtigste Feature: Die CLI trägt Klassen in DI, Routing und Docker vollautomatisch ein.

- Aktualisierung der .sln Datei.
- Registrierung in der Program.cs.
- Datenbank-Verbindungen in der appsettings.json.
- Microservice-Verweise im docker-compose.
- TypeScript Konstanten-Mapping für Next.js.
- Server-Routing Registrierung.
- Proxy-Umgebungsvariablen.

> [!TIP]
> Sauberes Entfernen aller Einträge ohne Breaking Changes.

## Datenbank & API-Synchronisierung

Hält Frontend und Backend voll synchron.

- Aktualisiert Datenbanken simultan.
- Konsumiert OpenAPI/Swagger für TypeScript-Generierung.

<!-- Database Migration Commands -->
```bash
# Generate migration for all 3 providers (SqlServer, Oracle, PostgreSql)
$ nexora db add-migration Initial -m CRM

# Generate migration for a specific provider only
$ nexora db add-migration Initial -m CRM -p SqlServer

# Apply migrations (auto-detects provider from appsettings.json)
$ nexora db update -m CRM

# Override provider for update
$ nexora db update -m CRM -p Oracle

# Remove last migration from all 3 providers
$ nexora db remove-migration -m CRM

# Remove last migration from a specific provider only
$ nexora db remove-migration -m CRM -p SqlServer

# Rebuild frontend schemas to mirror live Backend structure
$ nexora sync-api https://localhost:5001/swagger/v1/swagger.json -m crm
```

## CLI Projektkonfiguration

Liest die nexora.config.json im Projektstamm.

<!-- nexora.config.json -->
```json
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

## Intelligente Namensgebung

Behandelt PascalCase, kebab-case und Pluralisierung automatisch.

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

### Ecosystem-Werkzeuge

Steuerung von Build-Pipelines und Entwicklungsservern aus einem Prompt.

<!-- Utility Build Trees -->
```bash
# Fast installation trees targeting specific ecosystems
$ nexora install all        # Both CLI and Frontend via npm/pnpm
$ nexora install frontend   # Only Frontend

# Fast compilation targets
$ nexora build all          # Typescript CLI -> dotnet build -> pnpm build
$ nexora build backend      # dotnet build 

# Local Server Proxies
$ nexora dev frontend       # Next.js Server
$ nexora dev backend        # Kestrel .NET Engine
```

---

## See Also

- [Enterprise Datenbank-Migrationen](../../technical-docs/07-infrastructure)
- [Hochleistungsfähiges deterministisches Tooling](../../commercial-docs/15-developer)

