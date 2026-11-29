# SCRIPE HRMS - Backend Architecture, Security & Data Audit

**Audit Date:** 2026-10-31  
**Target Architecture:** SCRIPE Clean Architecture & Modular Monolith Enterprise Pattern  
**Target Solution:** `SCRIPE-Backend/src/Modules/Hrms/`  
**Database Evaluated:** PostgreSQL 18.6 (`SCRIPE_SHARED`, schema `hrms`)  

---

## 1. Clean Architecture & CQRS Pattern Compliance

The HRMS backend follows the strict 3-project modular monolith structure mandated by SCRIPE architecture rules:

```
src/Modules/Hrms/
├── Hrms.Domain/           # 100% Dependency-Free (Entities, Value Objects, Enums, Interfaces)
├── Hrms.Application/      # CQRS Commands, Queries, DTOs, AstraFlow Handlers, Validators
└── Hrms.Infrastructure/   # DbContext, EF Configurations, Repositories, Background Jobs
```

### 1.1 Layer Dependency Discipline
- **Inward Dependency Invariant:** `Hrms.Domain` references zero external infrastructure or NuGet packages (other than shared abstractions). `Hrms.Application` depends only on `Domain` and core contracts. `Hrms.Infrastructure` depends on `Application` and `Domain`.
- **Finding:** **100% COMPLIANT**. No forbidden outward references or infrastructure couplings exist in the Domain layer.

### 1.2 CQRS & AstraFlow Dispatch
- All write mutations are modeled as immutable records implementing `ICommand<Guid>` or `ICommand<Result<T>>`.
- All read operations are modeled as immutable records implementing `IQuery<TResponse>` or `IQuery<PagedResult<T>>`.
- State modifications exclusively invoke `IUnitOfWork.SaveChangesAsync()` within atomic transactions.
- **Finding:** **COMPLIANT**. Controllers contain zero business logic and act purely as AstraFlow dispatchers.

### 1.3 Result Pattern Compliance (Zero Flow-Control Exceptions)
- Handlers return `Result<T>.Success(...)` or `Result<T>.Fail(...)`.
- Expected domain errors (e.g., employee not found, duplicate code, invalid date range) return structured failure results rather than throwing runtime exceptions.
- Global `UnhandledExceptionBehavior` acts as a safety net for unexpected crashes.
- **Finding:** **COMPLIANT**.

---

## 2. Enterprise Schema Isolation & ADR-011 Outbox Pattern

SCRIPE mandates strict schema isolation in Single Database Mode to ensure dual-mode portability to distributed microservices without code modifications.

### 2.1 Schema Boundary & Zero Cross-Module Foreign Keys
A comprehensive relational query was executed on PostgreSQL `information_schema.table_constraints` to detect any cross-schema foreign keys pointing outside the `hrms` schema:

```sql
SELECT tc.constraint_name, tc.table_name, ccu.table_schema, ccu.table_name
FROM information_schema.table_constraints tc
JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'hrms' AND ccu.table_schema != 'hrms';
```

- **Query Result:** **0 rows returned**.
- **Architectural Truth:** **100% ISOLATED**. There are ZERO physical foreign keys between `hrms` and `identity`, `entitlements`, `venue`, or `analytics`.
- All inter-module references (e.g., `identity_user_id`, `party_person_id`) are stored as logical `Guid` identifiers, completely decoupled from foreign schemas.

### 2.2 Per-Module Outbox & Inbox Isolation (ADR-011)
- Verified that `hrms.outbox_messages` and `hrms.inbox_messages` exist directly inside the `hrms` schema.
- All domain events raised within HRMS are committed in the same physical database transaction as the business entity changes, guaranteeing at-least-once asynchronous event delivery without distributed two-phase commit overhead.
- **Finding:** **COMPLIANT**.

---

## 3. Multi-Tenancy & Security Verification

### 3.1 Tenant Data Boundary Enforcement
- Every entity in `hrms` inherits from `BaseEntity` or `AuditableEntity` and declares `public Guid TenantId { get; set; }`.
- EF Core `HrmsDbContext` applies global query filters:
  ```csharp
  builder.Entity<T>().HasQueryFilter(e => e.TenantId == _currentUserService.TenantId);
  ```
- **Live Assertion (`SEC-01`):** An authenticated session from tenant Al-Ahly SC (`944caec0-f3fd-454c-878a-da833a3c7c6c`) attempted to read Desert Falcons staff ID `60a693cb-3392-491d-a09c-29b1979b9084`. The backend returned `404 Not Found`, confirming zero data leakage across tenant boundaries.

### 3.2 Permission-Based Access Control (PBAC) & Defect DEF-01
- All API controllers enforce granular permissions via `[PermissionRequired("hrms.{entity}.{action}")]`.
- **Architectural Defect Discovered (`DEF-01` - P0):**
  - `HrmsPermissionProvider.cs` failed to include Phase 01–06 permission definitions in its returned collection from `GetPermissions()`.
  - The helper method `GetCompensationAndOverviewPermissions()` was defined in code but omitted from the active return array.
  - This caused tenant administrators to receive `403 Forbidden` on `/api/v1/hrms-overview`.
  - Seeded during UAT via `seed_uat_permissions.js`. Must be hotfixed in C# source before production release.

### 3.3 Confidential PII Protection & Masking
- Sensitive employee identifiers (`national_id`, `bank_account_number`, `iban`, `tax_id`, `social_insurance_number`) are stored in `hrms.staff_personal_records`.
- In standard directory listings and non-privileged endpoints, the National ID is masked to the last 4 digits (e.g., `*******1234`).
- Medical restrictions and military status fields are restricted to authorized HR managers (`hrms.personal.manage`).
- **Finding:** **COMPLIANT**.

### 3.4 Concurrency & Data Integrity
- The `StaffMember` entity includes a `RowVersion` (`bytea`) property mapped to PostgreSQL concurrency tokens.
- Updates require the current `RowVersion`; concurrent mutations result in a clean 409 Conflict rather than silent overwrites.
- **Finding:** **COMPLIANT**.

---

## 4. Multi-Database Provider Analysis

| Provider | Runtime Verification Status | Structural Migration Artifacts |
|---|---|---|
| **PostgreSQL 18.6** | **VERIFIED LIVE (PASS)** | Complete in `Migrations/PostgreSql/` |
| **SQL Server** | `NOT_VERIFIED` (Docker engine not running) | Present in `Migrations/SqlServer/` |
| **Oracle** | `NOT_VERIFIED` (Docker engine not running) | Present in `Migrations/Oracle/` |

- In accordance with SCRIPE audit policies, only engines executed live are marked VERIFIED. PostgreSQL 18.6 has been verified 100% end-to-end.

