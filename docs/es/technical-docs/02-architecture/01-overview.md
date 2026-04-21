# Visión General de la Arquitectura

Capas de Arquitectura Limpia (Clean Architecture), pipeline del backend, flujo SOLID del frontend y reglas de límites de módulos.

NEXORA sigue una estricta Arquitectura Limpia con cuatro capas: Presentación, Aplicación, Dominio e Infraestructura. La regla de dependencia asegura que las capas internas nunca dependan de las externas. Esta arquitectura se aplica consistentemente tanto en el backend (.NET) como en el frontend (Next.js).

## Capas de Arquitectura Limpia

**Clean Architecture Layers**

```mermaid
graph TD
    presentation(["Presentation Layer — Next.js Views + ViewModels"])
    application(["Application Layer — CQRS Commands/Queries + Behaviors"])
    domain{{"Domain Layer — Entities + Interfaces + Specifications"}}
    infrastructure["Infrastructure Layer — EF Core + Repos + External Services"]
    presentation -->|"Depends on"| application
    application -->|"Depends on"| domain
    infrastructure -->|"Implements"| domain
```

| Layer | Responsibility | Key Technologies | Dependency Rule |
| --- | --- | --- | --- |
| Presentation | UI rendering, user interaction, routing | Next.js 16, React, Shadcn/ui | → Application only |
| Application | Use cases, orchestration, validation | MediatR, FluentValidation, AutoMapper | → Domain only |
| Domain | Business rules, entities, interfaces | Pure C# / TypeScript, no dependencies | → Nothing (innermost) |
| Infrastructure | Data access, external APIs, caching | EF Core, Redis, SignalR, Hangfire | → Domain (implements interfaces) |

## Arquitectura del Backend

El backend sigue una arquitectura de pipeline de solicitudes donde cada solicitud HTTP fluye a través de middlewares, controladores, comportamientos (behaviors) de MediatR y, finalmente, el manejador CQRS. Esto garantiza validación, auditoría y manejo de errores consistentes.

**Backend Request Pipeline**

```mermaid
graph LR
    request["HTTP Request"]
    middleware(["Middleware Stack"])
    controller(["Controller"])
    mediatr(["MediatR Send"])
    validation{{"Validation"}}
    audit(["Audit Behavior"])
    handler(["CQRS Handler"])
    response(["Result<T>"])
    request --> middleware
    middleware --> controller
    controller --> mediatr
    mediatr --> validation
    validation --> audit
    audit --> handler
    handler --> response
```

## Arquitectura del Frontend

El frontend utiliza un patrón SOLID View/ViewModel donde las Vistas son UI pura (sin estado ni lógica) y los ViewModels contienen toda la lógica de negocio. El patrón conector separa el enrutamiento de Next.js (Server Components) de la lógica de la aplicación (Client Components).

**Frontend SOLID Architecture**

```mermaid
graph LR
    page["page.tsx (Connector)"]
    view(["View (Pure UI)"])
    vm(["ViewModel (Logic)"])
    repo{{"Repository"}}
    api["API Service"]
    page -->|"renders"| view
    view -->|"uses hook"| vm
    vm -->|"calls"| repo
    repo -->|"fetches"| api
```

## Límites de los Módulos

Los módulos son islas aisladas. No pueden importar dependencias entre sí. Esto permite un desarrollo independiente, contención de fallos y la capacidad de extraer módulos a repositorios separados.

| Con Límites de Módulo | Sin Límites de Módulo |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## Comunicación entre Módulos

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> El patrón de Bus de Eventos (Event Bus) está planeado para futuras versiones. Actualmente, los módulos se comunican exclusivamente mediante navegación por URL e IDs compartidos.

---

## See Also

- [Arquitectura del Backend](../../technical-docs/02-architecture)
- [Arquitectura del Frontend](../../technical-docs/02-architecture)
- [Sistema de Módulos](../../technical-docs/02-architecture)

