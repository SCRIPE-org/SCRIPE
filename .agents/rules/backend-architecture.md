---
trigger: always_on
---

# NEXORA Backend Architecture Rules

> These rules define how to create, modify, and extend backend modules and features.
> Follow these EXACTLY when making any backend changes.

---

## Module Structure (3-Project Pattern)

Every backend module has exactly 3 projects:

```
src/Modules/{Module}/
├── {Module}.Domain/           # Entities, Enums, Events, Interfaces, Specifications
├── {Module}.Application/      # Commands, Queries, DTOs, Mapping, Services, DI
└── {Module}.Infrastructure/   # Repository impl, DbContext, EF Config, Background Jobs, DI
```

### Domain Layer (innermost — no dependencies)
| Folder | Contains |
|---|---|
| `Entities/` | Domain entity classes (inherit from `AuditableEntity` or `BaseEntity`) |
| `Enums/` | Domain enumerations |
| `Events/` | Domain events (MediatR `INotification`) |
| `Interfaces/` | Repository interfaces (`I{Entity}Repository`) |
| `Specifications/` | Ardalis.Specification search specs |

### Application Layer (depends on Domain + Core)
| Folder | Contains |
|---|---|
| `Commands/{Feature}/` | CQRS command records + handlers (Create, Update, Delete) |
| `Queries/{Feature}/` | CQRS query records + handlers (GetAll, GetById) |
| `DTOs/{Feature}/` | Request/Response DTOs (`{Entity}Response`, `Create{Entity}Request`, etc.) |
| `Mapping/` | AutoMapper profiles |
| `Services/` | Application services (orchestrators, not HTTP) |
| `DependencyInjection.cs` | MediatR + AutoMapper registration |

### Infrastructure Layer (depends on Application + Domain)
| Folder | Contains |
|---|---|
| `Persistence/` | DbContext, EF entity configurations, repository implementations |
| `BackgroundJobs/` | Hangfire recurring jobs |
| `DependencyInjection.cs` | DbContext + repository DI registration |
| `Migrations/` | EF Core migrations (SqlServer, Oracle, PostgreSql subfolders) |

---

## CQRS Pattern (Commands & Queries)

### Command Records
```csharp
public record Create{Entity}Command(
    string Property1,
    string Property2
) : ICommand<Guid>;    // Returns entity ID
```

### Query Records
```csharp
public record Get{Entity}ByIdQuery(Guid Id) : IQuery<{Entity}Response>;
public record Get{Entities}Query(int Page, int PageSize, string? Search) : IQuery<PagedResult<{Entity}ListResponse>>;
```

### Handler Pattern
- One handler class per command/query
- Inject repository via constructor
- Use `IUnitOfWork` for write operations
- Throw domain exceptions (not HTTP exceptions)

### Cache Invalidation
Commands that modify data should implement `IInvalidatesCache`:
```csharp
public record UpdateCommand(...) : ICommand, IInvalidatesCache
{
    public string[] CachePrefixesToInvalidate => ["EntityName:"];
}
```

---

## DTO Conventions

| DTO | Pattern | Usage |
|---|---|---|
| `{Entity}Response` | Full detail response | GET by ID |
| `{Entity}ListResponse` | Lightweight list item | GET paginated |
| `Create{Entity}Request` | Input for creation | POST |
| `Update{Entity}Request` | Input for update | PUT |

- DTOs live in `Application/DTOs/{Feature}/`
- Never expose domain entities through the API
- Use nullable types (`string?`) for optional fields

---

## Controller Conventions

Controllers live in `Host/API/Controllers/{Module}/`:

```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]
[EnableRateLimiting("per-user")]
[AdminOnly]  // For module controllers
public class {Entities}Controller : ControllerBase
{
    private readonly ISender _mediator;
    
    [HttpGet]
    [PermissionRequired("{Module}.{Entities}.View")]
    public async Task<IActionResult> GetAll(...)
    
    [HttpPost]
    [PermissionRequired("{Module}.{Entities}.Create")]
    public async Task<IActionResult> Create(...)
}
```

---

## Database & Migration Rules

1. **Always use the CLI for migrations:**
   ```bash
   nexora db add-migration <Name> -m <Module>     # Creates for all 3 providers
   nexora db update -m <Module>                     # Auto-detects provider
   ```
2. **Never hand-edit migration files**
3. **Each module has its own DbContext** — even in single-database mode
4. **Entity configurations** go in `Infrastructure/Persistence/EntityConfigurations/`

---

## Adding a New Field to an Existing Entity

1. Add property to domain entity (`{Module}.Domain/Entities/{Entity}.cs`)
2. Add to relevant DTOs (`Application/DTOs/{Feature}/`)
3. Update command/query records if the field is user-writable
4. Update handler(s) to map the new field
5. Update AutoMapper profile if applicable
6. Run migration: `nexora db add-migration Add{FieldName} -m {Module}`
7. Apply migration: `nexora db update -m {Module}`
8. **Build to verify:** `nexora build backend` (MUST be 0 errors)

---

## Permission Seeding

Permissions follow the pattern: `{Module}.{Entities}.{Action}`

Actions: `View`, `Create`, `Update`, `Delete`

Permissions are seeded in `DatabaseSeeder.cs` or `PermissionSeeder.cs` with `RequiredModule = "{Module}"`.

---

## Key Rules

- **NEVER skip building after changes:** Always run `nexora build backend` or `dotnet build`
- **NEVER put business logic in controllers** — controllers only dispatch to MediatR
- **NEVER reference Infrastructure from Application** — dependency flows inward only
- **ALWAYS use CQRS** — no service-layer shortcuts for data access
- **ALWAYS create DTOs** — never return domain entities from API
- **ALWAYS use `IUnitOfWork.SaveChangesAsync()`** for writes
- **Use the CLI** for new modules (`nexora new-module`) and features (`nexora new-feature`) — don't scaffold manually
