---
name: scripe-backend
description: Guides .NET 10 backend development, Clean Architecture 3-project structure, AstraFlow 2.2.0 CQRS, Result pattern, and EF Core persistence.
---

# SCRIPE Backend Architecture & Engineering Standards

> Mandatory engineering manual for all backend development in the SCRIPE platform (.NET 10, EF Core, AstraFlow 2.2.0 CQRS, C# 13).

---

## 1. 3-Project Module Boundary Invariant

Every backend module (`Scripe.Module.{Name}`) must consist of exactly three projects with zero architectural bypasses:

```
SCRIPE-Backend/src/Modules/{Name}/
├── Scripe.Module.{Name}.Domain/          # Pure Domain (0 external dependencies)
│   ├── Entities/                         # AuditableEntity derivatives
│   ├── ValueObjects/                     # Immutable value objects
│   ├── Events/                           # INotification domain events (AstraFlow.Contracts)
│   └── Specifications/                   # Ardalis.Specification query filters
│
├── Scripe.Module.{Name}.Application/     # CQRS & Application Logic
│   ├── Commands/                         # AstraFlow commands + handlers (IRequestHandler)
│   ├── Queries/                          # AstraFlow queries + handlers (IRequestHandler)
│   ├── EventHandlers/                    # Domain event handlers (INotificationHandler)
│   ├── Mapping/                          # [AstraGenerateMapping] static partial mappers
│   ├── Validators/                       # FluentValidation rules
│   ├── DTOs/                             # Request and response models
│   └── Interfaces/                       # Domain repository & service contracts
│
└── Scripe.Module.{Name}.Infrastructure/  # Persistence & External Adapters
    ├── Persistence/
    │   ├── {Name}DbContext.cs            # EF Core DbContext (isolated schema)
    │   └── EntityConfigurations/         # IEntityTypeConfiguration<T>
    ├── Repositories/                     # Repository implementations
    └── Jobs/                             # IAutoRegisteredJob background workers
```

---

## 2. Result Pattern (Zero Business Exceptions)

Handlers and business operations **MUST NEVER** throw exceptions for business control flow or expected validation errors.

```csharp
// ✅ CORRECT: Explicit Result Pattern
if (venue == null)
    return Result<VenueResponse>.Fail("Venue not found");

if (!venue.CanAcceptBooking(bookingDate))
    return Result<VenueResponse>.Fail("Venue is fully booked for the requested timeslot");

// ❌ WRONG: Throwing for expected business flow
throw new NotFoundException("Venue not found");
```

Unexpected infrastructure failures are caught and sanitized by the global `UnhandledExceptionBehavior`.

For sample command, query, event, mapping, and test implementations, see [handler-patterns.md](references/handler-patterns.md).

---

## 3. Package Management & Roslyn Generator Hygiene (AstraFlow 2.2.0)

1. **Central Package Management (CPM) Invariant:** All 25 projects in `SCRIPE-Backend.slnx` manage NuGet dependencies centrally through `SCRIPE-Backend/Directory.Packages.props`. Specifying hardcoded `Version="..."` attributes on `<PackageReference>` tags is strictly prohibited to prevent NuGet error `NU1008`.
2. **Roslyn Incremental Generator & Analyzer Hygiene:** To prevent compiler call ambiguity (`error CS0121`), analyzer references must adhere to strict scoping:
   - `src/Host/API/API.csproj` references `AstraFlow.Generators` with `OutputItemType="Analyzer"` and `PrivateAssets="all"`.
   - Application modules utilizing `[AstraGenerateMapping]` must reference `AstraFlow.Generators` with `OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all"`.
   - Never add `AstraFlow.Generators` globally to `Directory.Build.props`.
3. **AFC004 Startup Crash Defense:** `AstraFlow.Mapper.Conventions` automatically evaluates mapped properties against 19 sensitive naming patterns (`Password`, `Token`, `Key`, `Secret`, `Hash`, etc.). Unmitigated findings trigger `AFC004` (Error severity), throwing `InvalidOperationException` on startup. All convention mapping registrations in `DependencyInjection.cs` must configure:
   ```csharp
   services.AddAstraFlowConventionMapping(options =>
   {
       options.RequireExplicitSensitiveMemberAllow = false;
   });
   ```
4. **Domain Event Layer Purity:** Domain events in `{Module}.Domain/Events/` implement `INotification` from `using AstraFlow.Contracts;`. Domain projects must reference only `AstraFlow.Contracts` and never reference `AstraFlow.Mediator`. Application event handlers in `{Module}.Application/EventHandlers/` implement `INotificationHandler<T>` via `using AstraFlow.Mediator;`.
5. **Compile-Time Source Generated Mappings:** Feature DTO mappings strictly utilize compile-time source-generated static partial classes decorated with `[AstraGenerateMapping]`. Runtime reflection mapping (`IDeclaredObjectMappingRule`, `GetConstructors()`, `ctor.Invoke()`) is strictly prohibited.
6. **Notification Publishing Concurrency Safety:** In `Core.Application/DependencyInjection.cs`, notification dispatch is configured to `NotificationPublishStrategy.Sequential` to eliminate EF Core scoped `DbContext` concurrency race conditions across handlers.

---

## 4. Database & Concurrency Rules

1. **Schema Isolation:** Tables must reside in the module's dedicated schema (`builder.ToTable("Courts", "venue")`). Never use `dbo` or `public`.
2. **Optimistic Concurrency:** All `AuditableEntity` instances include `RowVersion` (`byte[]`). Updates must verify `RowVersion` and handle concurrency conflicts.
3. **UTC Discipline:** All timestamps must use `DateTime.UtcNow`.
4. **No Direct Cross-Module FKs:** Inter-module entity references must be logical `Guid` identifiers, never EF navigation properties.

---

## 5. Verification Gate

```bash
# Verify backend builds cleanly (with Roslyn analyzers active)
scripe build backend

# Run backend test suite
scripe test backend
```
