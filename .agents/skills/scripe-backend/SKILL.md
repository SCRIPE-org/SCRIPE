---
name: scripe-backend
description: Guides .NET 10 backend development, Clean Architecture 3-project structure, AstraFlow CQRS, Result pattern, and EF Core persistence.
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

For sample command, query, and background job implementations, see [handler-patterns.md](file:///d:/01_PROJECTS/SCRIPE/.agents/skills/scripe-backend/references/handler-patterns.md).

---

## 3. Database & Concurrency Rules

1. **Schema Isolation:** Tables must reside in the module's dedicated schema (`builder.ToTable("Courts", "venue")`). Never use `dbo` or `public`.
2. **Optimistic Concurrency:** All `AuditableEntity` instances include `RowVersion` (`byte[]`). Updates must verify `RowVersion` and handle concurrency conflicts.
3. **UTC Discipline:** All timestamps must use `DateTime.UtcNow`.
4. **No Direct Cross-Module FKs:** Inter-module entity references must be logical `Guid` identifiers, never EF navigation properties.

---

## 4. Verification Gate

```bash
# Verify backend builds cleanly
scripe build backend

# Run backend test suite
scripe test backend
```
