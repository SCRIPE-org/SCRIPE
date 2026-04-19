---
title: "Architecture Overview"
description: "Clean Architecture layers, backend pipeline, frontend SOLID flow, and module boundary rules."
category: "architecture"
order: 1
last_updated: "2026-02-19"
lang: "en"
slug: "architecture/overview"
health_score: 60
health_grade: "Good"
---

# Architecture Overview

Clean Architecture layers, backend pipeline, frontend SOLID flow, and module boundary rules.

NEXORA follows a strict Clean Architecture with four layers: Presentation, Application, Domain, and Infrastructure. The dependency rule ensures inner layers never depend on outer layers. This architecture is applied consistently across both backend (.NET) and frontend (Next.js).

## Clean Architecture Layers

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

## Backend Architecture

The backend follows a request pipeline architecture where every HTTP request flows through middleware, controllers, MediatR behaviors, and finally the CQRS handler. This ensures consistent validation, auditing, and error handling.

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

## Frontend Architecture

The frontend uses a SOLID View/ViewModel pattern where Views are pure UI (no state, no logic) and ViewModels contain all business logic. The connector pattern separates Next.js routing (Server Components) from application logic (Client Components).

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

## Module Boundaries

Modules are isolated islands. They cannot import from each other. This enables independent development, isolated failures, and the ability to extract modules to separate repositories.

|  With Module Boundaries |  Without Module Boundaries |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## Cross-Module Communication

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> The Event Bus pattern is planned for future releases. Currently, modules communicate exclusively through URL navigation and shared IDs.

---

## See Also

- [Backend Architecture](../../technical-docs/02-architecture)
- [Frontend Architecture](../../technical-docs/02-architecture)
- [Module System](../../technical-docs/02-architecture)

