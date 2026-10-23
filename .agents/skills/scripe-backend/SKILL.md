---
name: scripe-backend
description: SCRIPE Backend Architecture, AstraFlow CQRS, EF Core Multi-DB, and Result Pattern
---

# SCRIPE Backend Architecture & Engineering Standards

> Mandatory engineering manual for all backend development in the SCRIPE platform (.NET 10, EF Core, AstraFlow CQRS, C# 13).

---

## 1. 3-Project Module Boundary Invariant

Every backend module (`Scripe.Module.{Name}`) must consist of exactly three projects with zero architectural bypasses:

```
SCRIPE-Backend/src/Modules/{Name}/
├── Scripe.Module.{Name}.Domain/          # Pure Domain (0 dependencies)
│   ├── Entities/                         # AuditableEntity derivatives
│   ├── ValueObjects/                     # Immutable value objects
│   ├── Events/                           # INotification domain events
│   └── Specifications/                   # Ardalis.Specification query filters
│
├── Scripe.Module.{Name}.Application/     # CQRS & Application Logic
│   ├── Commands/                         # AstraFlow commands + handlers
│   ├── Queries/                          # AstraFlow queries + handlers
│   ├── Validators/                       # FluentValidation rules
│   ├── DTOs/                             # Request and response models
│   └── Interfaces/                       # Domain repository & service contracts
│
└── Scripe.Module.{Name}.Infrastructure/  # Persistence & External Adapters
    ├── Persistence/
    │   ├── {Name}DbContext.cs            # EF Core DbContext
    │   └── EntityConfigurations/         # IEntityTypeConfiguration<T>
    ├── Repositories/                     # Repository implementations
    └── External/                         # Third-party integrations
```

---

## 2. Result Pattern (Zero Business Exceptions)

Handlers and business operations **MUST NEVER** throw exceptions for business control flow or expected validation errors.

```csharp
// ✅ CORRECT: Explicit Result Pattern
if (venue == null)
    return Result<VenueResponse>.Fail("Venue not found");

if (!venue.CanAcceptBooking(bookingDate))
    return Result<BookingResponse>.Fail("Venue capacity exceeded for requested slot");

return Result<BookingResponse>.Success(response);

// ❌ FORBIDDEN: Never throw for business logic
throw new NotFoundException("Venue not found");
throw new InvalidOperationException("Slot full");
```

- Exceptions are reserved exclusively for unhandled runtime failures, caught by `UnhandledExceptionBehavior`.

---

## 3. CQRS via AstraFlow

- **Commands:** Mutate state. Always validate using FluentValidation.
- **Queries:** Pure data retrieval. Always use `.AsNoTracking()` and return projections.
- Handlers implement `IRequestHandler<TRequest, Result<TResponse>>` or `IRequestHandler<TRequest, Result>`.

---

## 4. Multi-Database Persistence Agnosticism

SCRIPE supports **SQL Server**, **Oracle**, and **PostgreSQL** interchangeably.

- **No Database-Specific Dialects:** Never use raw SQL functions specific to one engine (e.g., `GETDATE()`, `NOW()`, `SYSDATE`).
- **Entity ID Standard:** Always use `Guid` for primary keys (`uniqueidentifier`, `RAW(16)`, `uuid`).
- **DateTime Discipline:** Always compute and persist timestamps in UTC (`DateTime.UtcNow`).
- **Configurations:**
  - Explicit string max length: `builder.Property(x => x.Name).HasMaxLength(200).IsRequired();`
  - Explicit decimal precision: `builder.Property(x => x.Price).HasPrecision(18, 2);`
  - Explicit unique indexes: `builder.HasIndex(x => x.Code).IsUnique();`

---

## 5. AuditableEntity Invariant

All domain entities must inherit from `AuditableEntity`:
```csharp
public abstract class AuditableEntity : BaseEntity
{
    public Guid CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public Guid? UpdatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public Guid? DeletedBy { get; set; }
    public DateTime? DeletedAt { get; set; }
    public bool IsDeleted { get; set; }
    public byte[] RowVersion { get; set; } = [];
}
```

- Every state modification must respect soft delete filters and optimistic concurrency via `RowVersion`.

---

## 6. Background Jobs & Worker Discipline

- Implement background processing via `IAutoRegisteredJob`.
- Registered jobs run safely with isolated dependency injection scopes.
- Never block HTTP request threads for deferred tasks.

---

## 8. Dual-Mode Persistence & Schema Isolation Standard

SCRIPE persistence supports zero-friction transition between modular monolith and microservices:
1. **Single-DB Mode (Modular Monolith):** All modules connect to one physical database (`Database:ConnectionString`), but every module operates in its own isolated schema (`identity.*`, `venue.*`, `analytics.*`). Tables are **never** collapsed into `dbo`/`public`.
2. **Multi-DB Mode (Distributed Scale-Out):** Any module can point to an independent database (`Database:Modules:{Module}:ConnectionString`) with zero code changes.
3. **Module DbContext Requirement:** Every module DbContext must declare:
   ```csharp
   protected override string? ModuleName => "ModuleName";
   protected override string? Schema => base.Schema ?? "modulename";
   ```
4. **Per-Module Outbox/Inbox:** Every module owns and migrates its own `outbox_messages` and `inbox_messages` inside its schema. Migration exclusions are prohibited.
5. **Zero Cross-Module Physical Constraints:** Never create EF foreign keys (`.HasForeignKey`) across module boundaries. Inter-module references must be logical IDs (`Guid`).

---

## 9. Verification Commands

```powershell
# Build backend
dotnet build SCRIPE-Backend.slnx

# Run backend tests
dotnet test SCRIPE-Backend.slnx

# Check migrations
node SCRIPE-Dev-Tools/scripe.js db status --all
```
