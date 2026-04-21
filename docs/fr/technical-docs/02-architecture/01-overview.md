# Vue d'ensemble de l'Architecture

Couches de la Clean Architecture, pipeline du backend, flux SOLID du frontend et règles de limites des modules.

NEXORA suit une Clean Architecture stricte avec quatre couches : Présentation, Application, Domaine et Infrastructure. La règle de dépendance garantit que les couches internes ne dépendent jamais des couches externes. Cette architecture est appliquée de manière cohérente à la fois sur le backend (.NET) et le frontend (Next.js).

## Couches de la Clean Architecture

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

## Architecture du Backend

Le backend suit une architecture de pipeline de requêtes où chaque requête HTTP passe par des middlewares, des contrôleurs, des comportements (behaviors) MediatR, puis le gestionnaire CQRS. Cela garantit une validation, un audit et une gestion des erreurs cohérents.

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

## Architecture du Frontend

Le frontend utilise un modèle Vue/ViewModel SOLID où les Vues sont de la pure UI (sans état, sans logique) et les ViewModels contiennent toute la logique métier. Le modèle connecteur sépare le routage Next.js (Server Components) de la logique applicative (Client Components).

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

## Limites des Modules

Les modules sont des îles isolées. Ils ne peuvent pas s'importer mutuellement. Cela permet un développement indépendant, l'isolation des pannes et la capacité d'extraire des modules dans des référentiels séparés.

| Avec Limites de Modules | Sans Limites de Modules |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## Communication Inter-Modules

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> Le modèle de Bus d'Événements (Event Bus) est prévu pour les futures versions. Actuellement, les modules communiquent exclusivement par navigation URL et ID partagés.

---

## See Also

- [Architecture du Backend](../../technical-docs/02-architecture)
- [Architecture du Frontend](../../technical-docs/02-architecture)
- [Système de Modules](../../technical-docs/02-architecture)

