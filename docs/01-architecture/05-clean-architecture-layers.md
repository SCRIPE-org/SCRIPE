# Clean Architecture Layers

> **Depth**: How the Domain, Application, Infrastructure, and Host layers interact with strict dependency rules.

---

## Layer Dependency Rules

```mermaid
graph TB
    HOST["Host Layer<br/>(API, Controllers, Middleware)"]
    INFRA["Infrastructure Layer<br/>(EF Core, Redis, SignalR, External Services)"]
    APP["Application Layer<br/>(MediatR Handlers, DTOs, Behaviors)"]
    DOMAIN["Domain Layer<br/>(Entities, Value Objects, Events, Specifications)"]

    HOST --> INFRA
    HOST --> APP
    INFRA --> APP
    APP --> DOMAIN
    
    HOST -.->|"❌ NEVER"| DOMAIN
    INFRA -.->|"❌ NEVER"| HOST

    style DOMAIN fill:#4ecdc4,color:#fff
    style APP fill:#45b7d1,color:#fff
    style INFRA fill:#f9ca24,color:#333
    style HOST fill:#ff6b6b,color:#fff
```

### The Golden Rule
```
Inner layers NEVER reference outer layers.
Domain knows NOTHING about databases, HTTP, or caching.
```

---

## Layer Responsibilities

### Domain Layer (`Core.Domain`)
**Files**: ~39 | **Dependencies**: NONE (pure C#)

| Component | Location | Purpose |
|-----------|----------|---------|
| `Entities/` | `Core.Domain/Entities/` | Business objects with behavior |
| `Primitives/` | `Core.Domain/Primitives/` | `Entity<T>`, `AuditableEntity<T>`, `AggregateRoot<T>` |
| `Abstractions/` | `Core.Domain/Abstractions/` | `IAuditable`, `ISoftDeletable`, `ITenantAwareEntity` |
| `Events/` | `Core.Domain/Events/` | `IDomainEvent`, `DomainEventBase` |
| `Specifications/` | `Core.Domain/Specifications/` | `Specification<T>`, `IsDeletedSpec<T>` |
| `Enums/` | `Core.Domain/Enums/` | `DatabaseProvider`, etc. |

### Application Layer (`Core.Application`)
**Files**: ~113 | **Dependencies**: Domain only

| Component | Location | Purpose |
|-----------|----------|---------|
| `Abstractions/` | Interfaces | `ICurrentUser`, `IDateTimeProvider`, `IDistributedLock` |
| `Behaviors/` | MediatR Pipeline | `ValidationBehavior`, `LoggingBehavior`, `CachingBehavior` |
| `Authorization/` | Permission System | `DynamicPermissionPolicyProvider`, `PermissionRequiredAttribute` |
| `DTOs/` | Data Transfer | Request/Response objects |
| `Features/` | NEXORA Handlers | Commands and Queries |
| `Events/` | Domain Event Handlers | React to domain events |
| `Caching/` | Cache Abstractions | `ICacheService`, cache key strategies |
| `Common/` | Shared | `Result<T>`, `AppError`, `PagedResult<T>` |

### Infrastructure Layer (`Core.Infrastructure`)
**Files**: ~117 | **Dependencies**: Application + Domain

| Component | Location | Purpose |
|-----------|----------|---------|
| `Database/` | EF Core | `BaseDbContext`, provider detection, conventions |
| `Persistence/` | Unit of Work | `UnitOfWork`, `AuditableEntityInterceptor` |
| `Services/` | Implementations | 24 service implementations |
| `Outbox/` | Transactional Events | `OutboxInterceptor`, `OutboxProcessor` |
| `Locking/` | Concurrency | `InMemoryDistributedLock`, `RedisDistributedLock` |
| `Events/` | Event Bus | `InProcessEventBus`, `RabbitMqEventBus` |
| `Hubs/` | SignalR | `NotificationHub`, `AuditHub` |
| `Storage/` | Blob Storage | 4 provider implementations |
| `Sagas/` | Orchestration | `SagaOrchestrator` |
| `Resilience/` | Fault Tolerance | Polly retry/circuit-breaker |
| `Observability/` | Telemetry | OpenTelemetry configuration |

### Host Layer (`Host/API`)
**Files**: ~50 | **Dependencies**: All layers

| Component | Location | Purpose |
|-----------|----------|---------|
| `Program.cs` | Entry Point | All service registration and middleware |
| `Controllers/` | HTTP Endpoints | 18 API controllers |
| `Middleware/` | Request Pipeline | 10 custom middleware |
| `Extensions/` | Configuration | 10 extension methods |
| `Filters/` | Action Filters | Controller-level filters |
| `Health/` | Health Checks | Liveness/readiness probes |
| `Serialization/` | JSON | `ResultJsonConverterFactory` |

---

## Project References

```
Host/API.csproj
├── references → Core.Application
├── references → Core.Infrastructure
├── references → Identity.Application
└── references → Identity.Infrastructure

Core.Infrastructure.csproj
├── references → Core.Application
└── references → Core.Domain

Core.Application.csproj
└── references → Core.Domain

Core.Domain.csproj
└── (no project references — pure C#)
```
