# Modul-System

Regeln zur Modulisolierung, Backend-/Frontend-Templates, Modul-Registry und modulübergreifende Kommunikation.

NEXORA verwendet ein strenges Modulsystem, bei dem jedes Modul eine isolierte Insel mit klaren Grenzen ist. Module können nicht voneinander importieren – sie kommunizieren nur über URLs, gemeinsame IDs oder den Core-Event-Bus. Dies sichert Unabhängigkeit, Testbarkeit und die Möglichkeit zur Auslagerung.

## Regeln zur Modulisolierung

| Erlaubte Importe | Verbotene Importe |
| --- | --- |
| ✅ @core/* — Shared infrastructure (Result, API client, UI) | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files only | ❌ ../../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages (React, TanStack Query, etc.) | ❌ Embedding another module's entity or component |

## Backend-Modul Template

Jedes Backend-Modul folgt dem DDD (Domain-Driven Design) mit drei Projekten: Domain, Application und Infrastructure. Die Domain ist reines C# ohne externe Abhängigkeiten.

<!-- Backend Module Template -->
```text
src/Modules/{ModuleName}/
├── {Module}.Domain/
│   ├── Entities/              # Domain entities (DDD)
│   ├── Interfaces/            # Repository contracts
│   ├── Specifications/        # Query specifications
│   ├── Events/                # Domain events
│   └── Enums/                 # Module-specific enums
│
├── {Module}.Application/
│   ├── Commands/              # CQRS write operations
│   │   ├── Create{Entity}/
│   │   │   ├── Create{Entity}Command.cs
│   │   │   ├── Create{Entity}CommandValidator.cs
│   │   │   └── Create{Entity}CommandHandler.cs
│   │   └── Update{Entity}/
│   ├── Queries/               # CQRS read operations
│   │   ├── Get{Entity}ById/
│   │   └── List{Entities}/
│   ├── DTOs/                  # Data transfer objects
│   ├── Mappings/              # Explicit DTO mapping rules
│   └── DependencyInjection.cs # Assembly marker
│
└── {Module}.Infrastructure/
    ├── Persistence/
    │   ├── {Module}DbContext.cs
    │   ├── Configurations/     # EF entity configs
    │   ├── Repositories/       # Interface implementations
    │   └── Migrations/         # EF migrations
    ├── Services/               # External service adapters
    └── DependencyInjection.cs  # Service registration
```

## Frontend-Modul Template

<!-- Frontend Module Template -->
```text
src/modules/{module-name}/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API (Views, entities)
└── src/
    ├── domain/
    │   ├── entities/         # Zod schemas + domain logic
    │   └── interfaces/       # Repository contracts
    ├── data/
    │   ├── models/           # API DTOs (raw shapes)
    │   ├── mappers/          # DTO ↔ Entity transforms
    │   └── repositories/     # API implementations
    └── presentation/
        ├── viewmodels/       # React hooks (all logic)
        ├── views/            # Pure UI (<60 lines)
        └── components/       # Section UI components
```

## Modul-Registry

Die Modul-Registry verfolgt alle aktiven Module zur Laufzeit. Sie wird während des Anwendungsstarts gefüllt, wenn die IModuleRegistration-Implementierung jedes Moduls aufgelöst und registriert wird.

| Module | Type | Backend | Frontend | Description |
| --- | --- | --- | --- | --- |
| Identity | Core | ✅ | ✅ | Authentication, users, roles, tenants |
| Admin | Feature | — | ✅ | Admin panel with dashboard |
| Dashboard | Sub-module | ✅ (via Identity) | ✅ | KPIs, charts, activity feed |
| User Management | Sub-module | ✅ (via Identity) | ✅ | User CRUD operations |
| Role Management | Sub-module | ✅ (via Identity) | ✅ | Role + permission assignment |
| Tenant Management | Sub-module | ✅ (via Identity) | ✅ | Multi-tenant administration |
| Docs | Feature | — | ✅ | Documentation portal |
| Home | Feature | — | ✅ | Landing page |
| Inventory (Planned) | Core | ✅ | ✅ | Product and stock management |
| Orders (Planned) | Core | ✅ | ✅ | Order processing pipeline |

## Modulübergreifende Kommunikationsmuster

### Step 1: Muster 1: URL-Navigation

Navigieren Sie über Standard-URL-Links zur Seite eines anderen Moduls. Keine Importe erforderlich.

```typescript
// In HR module — link to Vendor details via URL
import Link from 'next/link';

<Link href={`/vendor/${employee.assignedVendorId}`}>
  View Assigned Vendor
</Link>
```

### Step 2: Muster 2: Nur gemeinsame IDs

Speichern Sie nur die Entitäts-ID des fremden Moduls. Betten Sie niemals die gesamte Entität ein.

```typescript
// ✅ Store ONLY the vendor ID, not the whole entity
const EmployeeSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  assignedVendorId: z.string().uuid().optional(), // Just the ID
});

// ❌ DON'T embed the entire Vendor entity
// vendor: VendorSchema  ← This creates coupling!
```

### Step 3: Muster 3: Core Event Bus

Veröffentlichen und Abonnieren von Ereignissen über einen gemeinsamen Event-Bus in @core/. (Zukünftiges Muster).

```typescript
// Core Event Bus (future pattern)
eventBus.emit("employee:created", { id: "123", name: "John" });

// Subscribing in another module
eventBus.on("employee:created", (data) => {
  // React to employee creation without importing HR module
});
```

> [!WARNING]
> Modulgrenzen sind absolut verbindlich. Wenn Sie Code zwischen Modulen teilen müssen, MUSS dieser in @core/ abgelegt werden. Jeder Import aus @modules/{other}/ ist ein Verstoß und wird beim Code-Review abgelehnt.

---

## See Also

- [Architektur-Übersicht](../../technical-docs/02-architecture)
- [Projektstruktur](../../technical-docs/01-get-started)

