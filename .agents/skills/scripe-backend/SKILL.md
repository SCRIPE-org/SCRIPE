---
name: scripe-backend
description: Guides .NET 10 backend development, Clean Architecture 3-project structure, AstraFlow 2.4.7 ecosystem integration, Result pattern, and EF Core persistence.
---

# SCRIPE Backend Architecture & Engineering Standards

> Mandatory engineering manual for all backend development in the SCRIPE platform (.NET 10, EF Core, AstraFlow 2.4.7, C# 13).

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

## 3. Package Management & AstraFlow 2.4.7 Integration

1. **Central Package Management (CPM) Invariant:** Backend projects manage NuGet dependencies centrally through `SCRIPE-Backend/Directory.Packages.props`. Specifying hardcoded `Version="..."` attributes on `<PackageReference>` tags is strictly prohibited to prevent NuGet error `NU1008`.
2. **Roslyn Incremental Generator & Analyzer Hygiene:** To prevent compiler call ambiguity (`error CS0121`), analyzer references must adhere to strict scoping:
   - `src/Host/API/API.csproj` references `AstraFlow.Generators` with `OutputItemType="Analyzer"`, `ReferenceOutputAssembly="false"`, and `PrivateAssets="all"`.
   - Application modules utilizing `[AstraGenerateMapping]` must reference `AstraFlow.Generators` with `OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all"`.
   - Never add `AstraFlow.Generators` globally to `Directory.Build.props`.
3. **Sensitive-Member Deny by Default (AFC004):** Keep `RequireExplicitSensitiveMemberAllow = true`. AstraFlow.Mapper.Conventions blocks sensitive destinations such as password, token, key, secret, and hash members unless a specific mapping explicitly allows them. Do not disable the guard to silence findings; make the mapping decision explicit and retain diagnostics.
4. **Convention Mapping Warning Policy:** In AstraFlow 2.4.7, `StrictMode = false` leaves all warning findings visible but non-fatal, including AFC001/AFC002/AFC006/AFC007. It does not preserve strict handling for selected warning codes. Keep warnings visible and review them; use strict mode when warnings must fail startup. 2.4.7 has no source-member omission allowlist for AFC002, so report that limitation rather than hiding it with a broad workaround.
5. **Domain Event Layer Purity:** Domain events in `{Module}.Domain/Events/` use `AstraFlow.Contracts`; application event handlers use `AstraFlow.Mediator`. Domain projects must not reference `AstraFlow.Mediator`.
6. **Compile-Time Source Generated Mappings:** Feature DTO mappings should use compile-time generated static partial classes where suitable, with `[AstraGenerateMapping]`, explicit value converters, derived mapping declarations, and generated collection mapping. Use convention mappings or explicit mapping rules where they better preserve security or domain-specific decisions. Runtime reflection mapping (`GetConstructors()`, `ctor.Invoke()`) is prohibited.
7. **Notification Publishing Concurrency Safety:** In `Core.Application/DependencyInjection.cs`, notification dispatch is configured to `NotificationPublishStrategy.Sequential` to avoid concurrent access to scoped EF Core `DbContext` instances across handlers.
8. **Total AstraFlow Ecosystem Lock & Framework Evolution:** Follow [astraflow-ecosystem-and-evolution.md](references/astraflow-ecosystem-and-evolution.md). The 16-package family in `SCRIPE-Backend/Directory.Packages.props` is pinned consistently: `AstraFlow`, `AstraFlow.Analyzers`, `AstraFlow.AspNetCore`, `AstraFlow.Assertions`, `AstraFlow.Cli`, `AstraFlow.Contracts`, `AstraFlow.Diagnostics`, `AstraFlow.FluentValidation`, `AstraFlow.Generators`, `AstraFlow.Mapper`, `AstraFlow.Mapper.Conventions`, `AstraFlow.Mapper.EntityFrameworkCore`, `AstraFlow.Mediator`, `AstraFlow.OpenTelemetry`, `AstraFlow.Security`, and `AstraFlow.Testing`. Use each applicable package capability in the owning layer. When defects or limitations arise, report them using the standard framework enhancement report.

---

## 4. Database & Concurrency Rules

1. **Schema Isolation (`BE-043`):** Tables must reside in the module's dedicated schema managed centrally by `{Module}DbContext : BaseDbContext` (`HasDefaultSchema(Schema)` + `AddModuleMultiProviderDatabase`). Hardcoding schema arguments in shared `IEntityTypeConfiguration<T>` files (e.g. `builder.ToTable("Courts", "venue")` or `HasColumnType("jsonb")`) is prohibited by `BE-043` so SQL Server, PostgreSQL, and Oracle provider snapshots remain 100% deterministic. Never use `dbo` or `public`.
2. **Optimistic Concurrency:** All `AuditableEntity` instances include `RowVersion` (`byte[]`). Updates must verify `RowVersion` and handle concurrency conflicts.
3. **UTC Discipline:** All timestamps must use `DateTime.UtcNow`.
4. **No Direct Cross-Module FKs:** Inter-module entity references must be logical `Guid` identifiers, never EF navigation properties.

---

## 5. AstraFlow CLI 2.4.7 Diagnostics & Toolchain

Use the SCRIPE wrapper so package installation, version alignment, and raw AstraFlow commands follow the local tool manifest. The backend pins all family packages to 2.4.7; `.config/dotnet-tools.json` pins the CLI tool to 2.4.7.

```bash
scripe astraflow status
scripe astraflow versions
scripe astraflow doctor
scripe astraflow scan SCRIPE-Backend
scripe astraflow validate SCRIPE-Backend
scripe astraflow inspect handlers --detail
scripe astraflow inspect notifications --detail
scripe astraflow inspect mappings --detail
scripe astraflow inspect projections --detail
scripe astraflow report SCRIPE-Backend
scripe astraflow graph SCRIPE-Backend --format mermaid
scripe astraflow baseline <name> SCRIPE-Backend
scripe astraflow compare <name> SCRIPE-Backend
scripe astraflow export SCRIPE-Backend
scripe astraflow run -- assertions analyze SCRIPE-Backend/tests --format text
```

---

## 6. Verification Gate

```bash
# Verify backend builds cleanly (with Roslyn analyzers active)
scripe build backend

# Run backend test suite
scripe test backend
```
