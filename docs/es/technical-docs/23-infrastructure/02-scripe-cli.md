# Herramientas SCRIPE CLI

Productividad inmensa con andamiaje de 66 archivos generados de golpe y conexiones automatizadas al ecosistema.

La CLI basada en Node que elimina por completo la repetición del código en arquitecturas limpias y enlaza Frontend y Backend.

## Comandos Base de Andamiaje

La piedra angular para crear cualquier funcionalidad.

### Andamiaje de Módulos (new-module)

Crea la partición de microservicio base y las carpetas de negocio en React y .NET en un solo pulso.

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

### Andamiaje de Operaciones (new-feature)

Dispara la lógica CRUD generando las llamadas de Red, la UI, los Controladores, SCRIPE mediator, y EF Core Configurations.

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

### Herramientas de Reversión

Desandamiaje perfecto. Destruye los archivos y retira los links sin romper las compilaciones.

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ scripe remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ scripe remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ scripe remove-module --last --confirm
```

### Generador de Hangfire Jobs

Esqueleto de proceso programado integrado al contenedor y a los permisos.

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Hangfire Soft-Delete Cleanup Job
$ scripe add-bg-service Products

$ scripe remove-bg-service Products
```

## Sintaxis DSL para Propiedades

Mediante -p se declara un objeto a lo largo del stack de la aplicación.

> [!NOTE]
> Sintaxis: NombreCampo:TipoC#[:modificador1][:modificador]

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

## Motor de Plantillas con Handlebars

66 archivos perfectos asegurados por plantillas de arquitectura invariable.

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

## Automapeo de Seguridad

La CLI protege los controladores autogenerados para requerir perfiles de autenticación automáticamente.

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## Auto-Conexión (Auto-Wiring) Profunda

El verdadero valor del CLI no es generar texto, sino insertarlo en un monstruo de 1000 archivos donde debe encajar exactamente.

- Integración nativa del compilador SLN.
- Modifica Program.cs a tu nombre.
- Interviene los JSON base.
- Extiende el docker-compose.
- Añade constantes React al árbol de RBAC.
- Anidado del Router del frontend.
- Actualiza variables env.

> [!TIP]
> Limpia y purga las inyecciones al hacer rollback.

## Operaciones de Base de Datos Remota

Operaciones de sincronismo y parseo generalizado a Zod y Swagger.

- Administra comandos EF Core nativos envueltos en lógica amigable.
- Copia una respuesta remota de OpenAPI y la transfiere a modelos completos de Typescript listos para consumirse.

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

## Fichero de Configuración CLI

Lógica para detectar y encontrar la carpeta raíz del Monorepo basándose en scripe.config.json.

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

## Inteligencia de Pluralización de Nombres

No importa si pasas el nombre en minúscula, guion o Pascal: lo transforma correctamente.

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

### Aceleradores de Flujo

Comandos de arranque npm y dotnet unificados.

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

- [Migraciones de Bases de Datos](../../technical-docs/23-infrastructure)
- [Herramientas Deterministas Supercargadas](../../commercial-docs/25-developer)

