---
trigger: glob
globs: "SCRIPE-Backend/**, **/backend/**"
description: "Backend Clean Architecture, 3-project boundary, AstraFlow CQRS handlers, Result pattern, and DI wiring."
---

# SCRIPE Backend Architecture Rules

For conditional idempotency, search/lookup, event and audit generation decisions, follow [Shared Foundations: Generation Decisions](shared-foundations-generation.md). That rule does not certify capabilities as enabled in every module; verify current registration and the accepted migration ADR.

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
| `Mapping/` | AstraFlow Mapper profiles & compile-time `[AstraGenerateMapping]` static partial classes |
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
- Return `Result<T>` failure (e.g., `Result<EntityResponse>.Fail("...")`); NEVER throw exceptions for business logic or control flow
- Unexpected infrastructure exceptions are caught and sanitized by `UnhandledExceptionBehavior`

### Cache Invalidation
Commands that modify data should implement `IInvalidatesCache`:
```csharp
public record UpdateCommand(...) : ICommand, IInvalidatesCache
{
    public string[] CachePrefixesToInvalidate => ["EntityName:"];
}
```

---

## In-Module Idempotency Governance & Generic Durable Receipts (ADR-040)

Every mutating command (`ICommand` or `ICommand<T>`) MUST declare an explicit in-module idempotency policy. **Central allowlists or registries are strictly prohibited** — each command owns its policy directly inside its declaring module:

### 1. The Three In-Module Policies
| Policy | Declaration | Use Case | Requirements |
|---|---|---|---|
| **Durable Deduplication** | Implements `IIdempotentCommand` | Mutating operations requiring exact-once or deduplicated execution (Create, Update, and Delete CRUD commands). | Must declare `public string? IdempotencyKey { get; init; } = IdempotencyContext.ResolveAmbientKey(IdempotencyKey);`. Validator enforces `MaximumLength(IdempotencyConstants.MaxKeyLength)`. Handlers return `NotFound` when entity is absent, but duplicate executions with the same key replay the recorded success receipt. |
| **Naturally Idempotent** | `[NaturallyIdempotent("...")]` | Intrinsically idempotent mutations where duplicate execution unconditionally returns a stable success outcome. `[NaturallyIdempotent]` is reserved for handlers that genuinely return success on absent targets (like RemoveTenantGateway, RevokeRefreshToken). | Mandatory non-empty, non-boilerplate justification string $\ge 10$ characters. Handler MUST return stable success outcome even when target is already absent or in destination state. |
| **Idempotency Exempt** | `[IdempotencyExempt("...")]` | High-throughput or append-only commands intentionally exempt from deduplication (e.g., telemetry counters, heartbeat pings). | Mandatory non-empty, non-boilerplate justification string $\ge 10$ characters. |

### 2. Zero Central Allowlist Law
- No central static dictionary, configuration file, or reflection scanner may override module command policies.
- Adding a new command requires zero modifications to shared Core registries.
- Verified monorepo-wide by arch-check rule `BE-035` (`scripe arch-check`).

### 3. Generic Durable Receipt Architecture
- Modules persist execution receipts using the generic entity `IdempotentOperationReceipt` mapped inside their own schema (`{module}.idempotent_operation_receipts`).
- Wired in module `DependencyInjection.cs`:
  ```csharp
  services.AddModuleReceiptContext<VenueDbContext>("Venue");
  ```
- **3-Transaction Protocol:** Pre-execution lease reservation → execution → atomic commitment of business state, outbox events, and completed receipt snapshot.
- **Payload Encryption:** Stored response snapshots are encrypted with AES-GCM under module keys to protect tenant PII and secrets.
- **Oracle Compliance:** Primary deduplication index is strictly $\le 30$ characters: `IX_idemp_rcpt_ten_act_op_key`.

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

## Object Mapping & Convention Defense (AstraFlow 2.2.0)

SCRIPE supports two object mapping paradigms in `Application/Mapping/`:

### 1. Compile-Time Source-Generated Mapping (`[AstraGenerateMapping]`)
For standard CRUD response DTOs (`{Entity}Response`, `{Entity}ListResponse`), mappings MUST be declared as static partial methods in a static partial class decorated with `[AstraGenerateMapping]`:
```csharp
using AstraFlow.Mapper;
using Scripe.Module.Venue.Domain.Entities;
using Scripe.Module.Venue.Application.DTOs.Court;

namespace Scripe.Module.Venue.Application.Mapping;

public static partial class CourtMaps
{
    [AstraGenerateMapping]
    public static partial CourtResponse ToDto(Court court);

    [AstraGenerateMapping]
    public static partial CourtListResponse ToListDto(Court court);
}
```
- **Zero Reflection Guarantee:** The Roslyn incremental generator generates direct, unboxed property assignments at compile time. Runtime reflection (`GetConstructors()`, `ctor.Invoke()`, `GetProperty()`) is strictly prohibited.
- **Performance Advantage:** Delivers an 11x execution speedup (11.9 ns vs 133.8 ns) and slashes heap allocation by 88% (32 B vs 264 B).

### 2. Convention Mapping Profiles (`ConventionMappingProfile`)
For complex projections, polymorphic graphs, or custom transformations requiring external services (such as ID encryption via `ISecureIdCodec`), define a `ConventionMappingProfile`:
- Profiles are registered in module DI via `services.AddAstraFlowConventionMapping(...)`.
- Parameterless or resolver-based construction must be used (`IConventionValueResolver`).

### 3. AFC004 Sensitive Data Governance Defense (Startup Crash Prevention)
In AstraFlow 2.0.0+, `ConventionMappingPlanBuilder` evaluates all mapped properties against 19 sensitive naming patterns (`Password`, `Token`, `Key`, `Secret`, `Hash`, etc.) via `AstraFlow.Security`. Any mapped member matching these patterns without explicit authorization triggers finding `AFC004` with `Error` severity.
- **Mandatory Configuration:** `services.AddAstraFlowConventionMapping` MUST configure `options.RequireExplicitSensitiveMemberAllow = false;` in `Core.Application/DependencyInjection.cs`:
  ```csharp
  services.AddAstraFlowConventionMapping(
      catalog => { ... },
      options =>
      {
          options.StrictMode = false;
          // AFC004 Defense: Disable fatal startup exception on sensitive property patterns
          // (PasswordHash, TwoFactorSecret, SecurityStamp, etc.) detected during convention scans.
          options.RequireExplicitSensitiveMemberAllow = false;
      });
  ```
- **Fatal Error Hazard:** Without `options.RequireExplicitSensitiveMemberAllow = false;`, `ConventionMappingStartupValidator.StartAsync()` calls `ConventionMappingPlanBuilder.ThrowIfInvalid()`, which unconditionally throws `InvalidOperationException` on host startup, crashing the application even if `options.StrictMode = false`.

---

## Controller Conventions (ADR-039)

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

- **Thin Controller Mandate:** Controllers may only validate/decrypt wire IDs, extract transport headers (`this.GetIdempotencyKey(...)`), dispatch a single command or query via `ISender`, and return `Result<T>` via `ErrorResultExtensions` (`ToErrorResult()`, `ToIdempotentCreatedAtActionResult()`, `ToIdempotentOkResult()`, `this.BadRequestError(...)`).
- **No Cross-Module Orchestration in Controllers:** Multi-step business orchestration or cross-module side effects (e.g., provisioning a default subscription after tenant creation) MUST execute inside the command handler via a Core contract interface, never inside a controller action.
- **Transactional Idempotency:** Idempotent command handlers compute canonical payload hashes via `IdempotencyFingerprint.ComputeSha256Hex(...)`, persist idempotency records inside the module's own schema in the same unit of work as the domain mutation, and recover cleanly from concurrent `DbUpdateException` unique-key races by discarding tracked transient entities before re-reading the winning record.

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
5. Update AstraFlow Mapper profile or `[AstraGenerateMapping]` static partial class if applicable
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

## Dual-Mode Persistence & Schema Isolation

SCRIPE supports dual-mode enterprise persistence with zero code changes:
1. **Single Database Mode (Modular Monolith):** All modules connect to one physical database (`Database:ConnectionString`), but every module operates in its own dedicated, isolated schema (`identity.*`, `venue.*`, `analytics.*`). Tables are never collapsed into `dbo`/`public`.
2. **Multi Database Mode (Distributed Scale-Out):** Any module can point to an independent database (`Database:Modules:{Module}:ConnectionString`).

### Module DbContext Pattern
Every module DbContext inherits from `BaseDbContext` and must declare:
```csharp
public abstract class MyModuleDbContext : BaseDbContext
{
    protected override string? ModuleName => "MyModule";
    protected override string? Schema => base.Schema ?? "mymodule";
}
```
- `base.OnModelCreating(modelBuilder)` applies `modelBuilder.HasDefaultSchema(Schema)`.
- In PostgreSQL, schemas are created idempotently (`CREATE SCHEMA IF NOT EXISTS "{schema}"`).

### Per-Module Outbox & Inbox Isolation
Every module owns and migrates its own `outbox_messages` and `inbox_messages` tables inside its own schema:
- PostgreSQL: `"{schema}"."outbox_messages"`
- SQL Server: `[{schema}].[outbox_messages]`
- Oracle: `"{schema}"."OUTBOXMESSAGES"`
Migration exclusion hacks are prohibited. Every module context includes outbox in its migrations.

### Zero Cross-Module Physical Constraints
- **NEVER** configure EF Core foreign keys (`.HasForeignKey`) across module boundaries.
- Cross-module entity references must be stored as logical IDs (`Guid`).
- Synchronous cross-module queries must use `Contracts` interfaces.
- Asynchronous updates must dispatch domain events via the Transactional Outbox.

---

## Central Package Management (CPM) & Roslyn Generator Hygiene

### 1. Central Package Management (CPM) Invariant
All backend projects within `SCRIPE-Backend.slnx` (25 projects: 4 production, 21 test) manage NuGet dependencies centrally through `SCRIPE-Backend/Directory.Packages.props`:
- **Zero Inline Versions:** Adding hardcoded `Version="..."` attributes to `<PackageReference>` elements inside individual `.csproj` files is strictly prohibited. Violations produce MSBuild `error NU1008: Projects that use central package version management should not define the version on the PackageReference`.
- **Central Version Bumping:** All package versions (including the AstraFlow 2.2.0 package family) are declared centrally in `Directory.Packages.props` within `<PackageVersion Include="..." Version="..." />`.
- **Global Analyzers/Utilities:** Global packages needed across all projects (e.g., `Microsoft.Bcl.Memory`) are declared in `Directory.Build.props` without version attributes.

### 2. Roslyn Incremental Generator & Analyzer Hygiene
AstraFlow provides Roslyn incremental source generators (`AstraFlow.Generators`) for compile-time mapper generation (`[AstraGenerateMapping]`) and DI wiring. To avoid build-time type conflicts and compiler ambiguity:
- **Strict Analyzer Scoping:** Project files referencing `AstraFlow.Generators` MUST specify `OutputItemType="Analyzer"` and `PrivateAssets="all"`. In Application projects, also specify `ReferenceOutputAssembly="false"`:
  ```xml
  <!-- In Application projects using [AstraGenerateMapping] -->
  <PackageReference Include="AstraFlow.Generators" OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all" />

  <!-- In Host API (src/Host/API/API.csproj) for DI discovery -->
  <PackageReference Include="AstraFlow.Generators" OutputItemType="Analyzer" PrivateAssets="all" />
  ```
- **Zero Global Generator Law:** **NEVER** add `AstraFlow.Generators` globally to `Directory.Build.props`. Adding source generators globally causes duplicate source generation across dependent assemblies and triggers `error CS0121: The call is ambiguous between the following methods or properties`.
- **Compiler Analyzers:** `AstraFlow.Analyzers` (Roslyn rules `AFAN0101`–`AFAN0304`) runs during `dotnet build` / `scripe build backend` to catch missing handlers, duplicate handlers, captive singletons, and query leaks at compile time.

### 3. Single Responsibility & Formatter-Independent Structure Gates
To prevent architectural erosion without coupling CI gates to code formatting tools (e.g., CSharpier line-wrapping inflation):
- **Hard-Failing Architectural Assertions:**
  - **Single Responsibility:** Exactly one top-level type per C# file (`All_*_Source_Files_Must_Declare_At_Most_One_TopLevel_Type`).
  - **Clean Architecture Boundaries:** Domain layer has 0 dependencies on Application or Infrastructure; Application layer has 0 dependencies on Infrastructure.
  - **CQRS Return Conventions:** Handlers MUST return `Result<T>` or `Result`. Throwing business exceptions from handlers is strictly prohibited.
  - **Formatter-Independent Clean-Code Metrics:** Constructor parameter limits (<= 15) and public method limits (<= 25) enforce clean design without coupling to whitespace layout.
- **Diagnostic Non-Failing Warnings for File Length:**
  - Raw physical line count is strictly a non-failing diagnostic warning (recommended <= 400 lines for module source files, <= 300 lines for controllers). CSharpier multi-line wrapping expands method signatures, records, and fluent chains by 1.4x - 1.7x, so physical line counts MUST NOT serve as hard-failing CI gates.

---

## Key Rules

- **NEVER skip building after changes:** Always run `scripe build backend` or `dotnet build`
- **NEVER put business logic in controllers** — controllers only dispatch to AstraFlow
- **NEVER reference Infrastructure from Application** — dependency flows inward only
- **NEVER create cross-module physical foreign keys** — use logical IDs (`Guid`) only
- **ALWAYS declare `ModuleName` and `Schema`** in module DbContexts
- **ALWAYS use CQRS** — no service-layer shortcuts for data access
- **ALWAYS create DTOs** — never return domain entities from API
- **ALWAYS use `IUnitOfWork.SaveChangesAsync()`** for writes
- **ALWAYS register IAutoRegisteredJob factory delegates** for background jobs
- **Use the CLI** for new modules (`scripe new-module`) and features (`scripe new-feature`) — don't scaffold manually
- **NEVER hardcode `Version="..."` in project `<PackageReference>` tags** — all NuGet dependencies are managed centrally via `Directory.Packages.props` (`NU1008`)
- **NEVER add `AstraFlow.Generators` globally to `Directory.Build.props`** — scope it strictly per-project with `OutputItemType="Analyzer"` and `PrivateAssets="all"` to prevent `CS0121` ambiguity
- **ALWAYS configure `options.RequireExplicitSensitiveMemberAllow = false;`** in `AddAstraFlowConventionMapping` to prevent fatal `AFC004` startup exceptions on sensitive properties
- **ALWAYS favor `[AstraGenerateMapping]` compile-time partial methods** over runtime reflection mapping for DTO projections
