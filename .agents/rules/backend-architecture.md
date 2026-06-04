---
trigger: always_on
---

# SCRIPE Backend Architecture Rules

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
| `Events/` | Domain events (AstraFlow `INotification`) |
| `Interfaces/` | Repository interfaces (`I{Entity}Repository`) |
| `Specifications/` | Ardalis.Specification search specs |

### Application Layer (depends on Domain + Core)
| Folder | Contains |
|---|---|
| `Commands/{Feature}/` | CQRS command records + handlers (Create, Update, Delete) |
| `Queries/{Feature}/` | CQRS query records + handlers (GetAll, GetById) |
| `DTOs/{Feature}/` | Request/Response DTOs (`{Entity}Response`, `Create{Entity}Request`, etc.) |
| `Mapping/` | AstraFlow Mapper profiles |
| `Services/` | Application services (orchestrators, not HTTP) |
| `DependencyInjection.cs` | AstraFlow + AstraFlow Mapper registration |

### Infrastructure Layer (depends on Application + Domain)
| Folder | Contains |
|---|---|
| `Persistence/` | DbContext, EF entity configurations, repository implementations |
| `BackgroundJobs/` | IAutoRegisteredJob implementations (auto-discovered by all providers) |
| `DependencyInjection.cs` | DbContext + repository + job DI registration |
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
   scripe db add-migration <Name> -m <Module>     # Creates for all 3 providers
   scripe db update -m <Module>                     # Auto-detects provider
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
5. Update AstraFlow Mapper profile if applicable
6. Run migration: `scripe db add-migration Add{FieldName} -m {Module}`
7. Apply migration: `scripe db update -m {Module}`
8. **Build to verify:** `scripe build backend` (MUST be 0 errors)

---

## Permission Seeding

Permissions follow the pattern: `{Module}.{Entities}.{Action}`

Actions: `View`, `Create`, `Update`, `Delete`

Permissions are seeded in `DatabaseSeeder.cs` or `PermissionSeeder.cs` with `RequiredModule = "{Module}"`.

---

## Background Jobs Architecture (IAutoRegisteredJob Pattern)

### Contract
ALL recurring background jobs MUST implement `IAutoRegisteredJob`:
```csharp
public interface IAutoRegisteredJob
{
    string JobId { get; }              // Convention: "{module}-{purpose}"
    string CronExpression { get; }     // 5-field standard CRON
    bool Enabled => true;              // Default: enabled
    Task ExecuteAsync(CancellationToken ct = default);
}
```

### Auto-Discovery (Zero Manual Registration)
Jobs are discovered at runtime from the DI container — NO manual registration in `BackgroundJobsConfiguration.cs`:
- **Native**: `NativeRecurringJobService` scans `GetServices<IAutoRegisteredJob>()`
- **Hangfire**: `RegisterRecurringJobs()` scans and calls `RecurringJob.AddOrUpdate<T>()`
- **Quartz**: Scans and schedules via `QuartzRecurringJobAdapter`

### File Placement
- Jobs MUST live in `{Module}.Infrastructure/BackgroundJobs/`
- ONE class per file (e.g., `MyCleanupJob.cs`)
- **NEVER place jobs in `Services/`** or at infrastructure root

### DI Registration (CRITICAL — two lines required)
Every job MUST have BOTH registrations in the module's `DependencyInjection.cs`:
```csharp
// 1. Register the concrete type
services.AddScoped<MyJob>();
// 2. Register the IAutoRegisteredJob factory delegate (enables auto-discovery)
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<MyJob>());
```

**Without line 2, the job will NEVER be discovered by any provider!**

### Base Classes
| Class | Use When |
|---|---|
| `IAutoRegisteredJob` | Lightweight jobs — implement directly |
| `RecurringJobBase` | Jobs needing structured logging, timing, and error handling |
| `SoftDeleteCleanupJob<TContext>` | Module soft-delete cleanup (auto-discovers ISoftDeletable entities) |

### Provider Agnosticism Rules
- **NEVER import Hangfire/Quartz namespaces in job classes**
- **NEVER use `[AutomaticRetry]` on jobs** — global retry is configured in `BackgroundJobsConfiguration.cs`
- **NEVER hardcode `RecurringJob.AddOrUpdate<T>()`** in module code
- All provider switching is via `appsettings.json`: `"BackgroundJobs": { "Provider": "Native|Hangfire|Quartz" }`

### Per-Job Configuration (appsettings.json)
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "my-module-my-job": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"
      }
    }
  }
}
```
If no override exists, the job's default `CronExpression` and `Enabled` values are used.

### Adding a New Background Job (Step-by-Step)

1. Create `{Module}.Infrastructure/BackgroundJobs/MyJob.cs`:
   ```csharp
   public class MyJob(IMyRepository repo, ILogger<MyJob> logger) : IAutoRegisteredJob
   {
       public string JobId => "my-module-my-job";
       public string CronExpression => "0 3 * * *";

       public async Task ExecuteAsync(CancellationToken ct = default)
       {
           // Job logic here
       }
   }
   ```
2. Register in `DependencyInjection.cs` (BOTH lines):
   ```csharp
   services.AddScoped<MyJob>();
   services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<MyJob>());
   ```
3. (Optional) Add per-job override in `appsettings.json`
4. Build: `scripe build backend` — MUST be 0 errors
5. **Done.** No other wiring needed — auto-discovery handles the rest.

### Using the CLI
```bash
scripe add-bg-service <Module>          # Adds SoftDeleteCleanupJob + wires DI
scripe remove-bg-service <Module>       # Removes job + unwires DI
```

---

## Key Rules

- **NEVER skip building after changes:** Always run `scripe build backend` or `dotnet build`
- **NEVER put business logic in controllers** — controllers only dispatch to AstraFlow
- **NEVER reference Infrastructure from Application** — dependency flows inward only
- **ALWAYS use CQRS** — no service-layer shortcuts for data access
- **ALWAYS create DTOs** — never return domain entities from API
- **ALWAYS use `IUnitOfWork.SaveChangesAsync()`** for writes
- **ALWAYS register IAutoRegisteredJob factory delegates** for background jobs
- **Use the CLI** for new modules (`scripe new-module`) and features (`scripe new-feature`) — don't scaffold manually
