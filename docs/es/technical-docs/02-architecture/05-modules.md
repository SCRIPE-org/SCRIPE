# Sistema de Módulos

Reglas de aislamiento de módulos, plantillas backend/frontend, registro de módulos y comunicación entre módulos.

SCRIPE utiliza un estricto sistema de módulos donde cada módulo es una isla aislada con límites claros. Los módulos no pueden importar código entre sí; solo se comunican a través de URLs, IDs compartidos o el bus de eventos central. Esto garantiza la independencia, testeabilidad y la capacidad de extraer módulos a repositorios separados.

## Reglas de Aislamiento de Módulos

| Importaciones Permitidas | Importaciones Prohibidas |
| --- | --- |
| ✅ @core/* — Shared infrastructure (Result, API client, UI) | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files only | ❌ ../../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages (React, TanStack Query, etc.) | ❌ Embedding another module's entity or component |

## Plantilla de Módulo Backend

Cada módulo del backend sigue DDD (Domain-Driven Design) con tres proyectos: Dominio, Aplicación e Infraestructura. El Dominio es C# puro sin dependencias externas.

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

## Plantilla de Módulo Frontend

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

## Registro de Módulos

The current backend modules verified in code are Identity, Entitlements, Compliance, Plugins, and Marketplace, plus host controller labels such as Auth, System, Communication, Media, and Customization. CRM, HRMS, Inventory, Finance, Documents, Workflow, and Service Management are future modules, not current backend modules.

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
| Inventory | Future | Not present | Not present | Future module; not available in backend today |
| CRM / HRMS / Finance | Future | Not present | Not present | Do not claim as current modules until backend code exists |

## Patrones de Comunicación entre Módulos

### Step 1: Patrón 1: Navegación por URL

Navegar a la página de otro módulo mediante enlaces URL estándar. No se necesitan importaciones.

```typescript
// In HR module — link to Vendor details via URL
import Link from '@core/routing/link';

<Link href={`/vendor/${employee.assignedVendorId}`}>
  View Assigned Vendor
</Link>
```

### Step 2: Patrón 2: Solo IDs Compartidos

Almacenar solo el ID de la entidad del módulo externo. Nunca incrustar la entidad completa.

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

### Step 3: Patrón 3: Bus de Eventos Central (Core Event Bus)

Domain events currently dispatch in-process. RabbitMQ is a placeholder fallback, so do not use this as proof of true distributed microservices.

```typescript
// Core Event Bus (future pattern)
eventBus.emit("employee:created", { id: "123", name: "John" });

// Subscribing in another module
eventBus.on("employee:created", (data) => {
  // React to employee creation without importing HR module
});
```

> [!WARNING]
> Los límites de los módulos son ley absoluta. Si necesitas compartir código entre módulos, DEBE ir en @core/. Cualquier importación desde @modules/{other}/ es una violación y será rechazada en la revisión de código.

---

## See Also

- [Visión General de la Arquitectura](../../technical-docs/02-architecture)
- [Estructura del Proyecto](../../technical-docs/01-get-started)

