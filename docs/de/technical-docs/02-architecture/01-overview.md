# Architektur-Übersicht

Clean-Architecture-Schichten, Backend-Pipeline, Frontend-SOLID-Fluss und Modulgrenzen.

SCRIPE folgt einer strikten Clean Architecture mit vier Schichten: Presentation, Application, Domain und Infrastructure. Die Dependency Rule stellt sicher, dass innere Schichten nie von äußeren abhängen. Dieses Muster gilt konsistent für Backend und Frontend.

## Clean Architecture Schichten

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
| Application | Use cases, orchestration, validation | AstraFlow mediator, FluentValidation, explicit DTO mapping | → Domain only |
| Domain | Business rules, entities, interfaces | Pure C# / TypeScript, no dependencies | → Nothing (innermost) |
| Infrastructure | Data access, external APIs, caching | EF Core, Redis, SignalR, Hangfire | → Domain (implements interfaces) |

## Backend-Architektur

Das Backend folgt einer Request-Pipeline-Architektur, bei der jede HTTP-Anfrage durch Middleware, Controller, AstraFlow mediator-Verhaltensweisen (Behaviors) und schließlich den CQRS-Handler fließt. Dies gewährleistet konsistente Validierung, Auditierung und Fehlerbehandlung.

**Backend Request Pipeline**

```mermaid
graph LR
    request["HTTP Request"]
    middleware(["Middleware Stack"])
    controller(["Controller"])
    astraflow(["AstraFlow mediator Send"])
    validation{{"Validation"}}
    audit(["Audit Behavior"])
    handler(["CQRS Handler"])
    response(["Result<T>"])
    request --> middleware
    middleware --> controller
    controller --> astraflow
    astraflow --> validation
    validation --> audit
    audit --> handler
    handler --> response
```

## Frontend-Architektur

Das Frontend verwendet ein SOLID View/ViewModel-Muster, bei dem Views reine Benutzeroberflächen sind (kein State, keine Logik) und ViewModels die gesamte Geschäftslogik enthalten. Das Connector-Muster trennt das Next.js-Routing (Server Components) von der Anwendungslogik (Client Components).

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

## Modulgrenzen

Module sind isolierte Inseln. Sie können nicht voneinander importieren. Dies ermöglicht unabhängige Entwicklung, isolierte Fehler und die Möglichkeit, Module in separate Repositories auszulagern.

| Mit Modulgrenzen | Ohne Modulgrenzen |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## Modulübergreifende Kommunikation

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> Das Event-Bus-Muster ist für zukünftige Releases geplant. Derzeit kommunizieren Module ausschließlich über URL-Navigation und gemeinsame IDs.

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [Frontend-Architektur](../../technical-docs/02-architecture)
- [Modul-System](../../technical-docs/02-architecture)

