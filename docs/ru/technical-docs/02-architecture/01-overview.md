# Обзор архитектуры

Слои чистой архитектуры (Clean Architecture), пайплайн бэкенда, поток SOLID во фронтенде и правила границ модулей.

NEXORA следует строгой «Чистой архитектуре» с четырьмя слоями: Presentation (Представление), Application (Приложение), Domain (Доменная модель) и Infrastructure (Инфраструктура). Правило зависимостей гарантирует, что внутренние слои никогда не зависят от внешних. Эта архитектура последовательно применяется как в бэкенде (.NET), так и во фронтенде (Next.js).

## Слои чистой архитектуры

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

## Архитектура бэкенда

Бэкенд следует архитектуре конвейера запросов (pipeline), где каждый HTTP-запрос проходит через middleware, контроллеры, поведения (behaviors) MediatR и, наконец, обработчик CQRS. Это обеспечивает согласованную валидацию, аудит и обработку ошибок.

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

## Архитектура фронтенда

Во фронтенде используется паттерн SOLID View/ViewModel, где Views (представления) — это чистый UI (без состояния и логики), а ViewModels содержат всю бизнес-логику. Паттерн коннектора отделяет маршрутизацию Next.js (Server Components) от логики приложения (Client Components).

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

## Границы модулей

Модули — это изолированные острова. Они не могут импортировать друг друга. Это позволяет осуществлять независимую разработку, изолировать сбои и извлекать модули в отдельные репозитории.

| С границами модулей | Без границ модулей |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## Кросс-модульная коммуникация

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> Паттерн Event Bus (шина событий) запланирован для будущих релизов. В настоящее время модули общаются исключительно через навигацию по URL и общие ID.

---

## See Also

- [Архитектура бэкенда](../../technical-docs/02-architecture)
- [Архитектура фронтенда](../../technical-docs/02-architecture)
- [Система модулей](../../technical-docs/02-architecture)

