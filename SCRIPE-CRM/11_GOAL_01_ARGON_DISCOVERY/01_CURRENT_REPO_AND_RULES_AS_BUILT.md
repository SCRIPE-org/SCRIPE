# 01 — Current Repository, Architecture & Rules As-Built Baseline (`R2 Reconciled`)

> **Provenance**: `VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX` (verified directly against checked-out repository files and root Git metadata on `2026-10-27`). Build, test, and database migration commands were `NOT_VERIFIED` (`NOT_RUN`) during Goal 02 and this R2 documentation pass because zero code changed.  
> **Revision**: **`R2 Final Reconciliation Pass (2026-10-27)`** — Synchronized root Git HEAD (`7e8a078afdf343fc641699aee254c122e0d27d19`) and exact submodule gitlink SHAs with Codex Goal 02 (`01_SOURCE_EVIDENCE_AND_REPO_BASELINE.md`), added `BaseDbContext.cs:151-154` Oracle boolean filter evidence, and incorporated Codex's full authorization/tenancy acceptance test matrix.

---

## 1. Git Superproject, Submodule Gitlinks & Worktree Baseline

### 1.1 Superproject & Submodule Gitlinks (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`)
- **Superproject Root**: [`d:\01_PROJECTS\SCRIPE`](file:///d:/01_PROJECTS/SCRIPE)
  - Branch: `Feature/CRM` (tracking `origin/Feature/CRM`)
  - Current Root HEAD (`2026-10-27` Goal 02 / R2): `7e8a078afdf343fc641699aee254c122e0d27d19` *(initial Goal 01 baseline began at `fd10f743ba68afd3429c7882bc297bb45df0725e` prior to documentation/skill commits on `Feature/CRM`)*.
- **Root-Pinned Submodule Gitlinks (`git submodule status`)**:
  1. `SCRIPE-Backend` — gitlink `10d4f42cb9d26aec720faf1ec3aa5ba9f43fa2e0` (`heads/Feature/CRM`) *(Note: Codex recorded `SCRIPE-Backend` Git status as `NOT_VERIFIED` in its sandbox due to `.git/modules/SCRIPE-Backend` access restrictions, while read-only C# source files were present and inspected by both Argon and Codex)*.
  2. `SCRIPE-Frontend` — gitlink `b64bb564d4a9cb5b29a57189fd757a99bea259b6` (`heads/Feature/CRM`)
  3. `SCRIPE-Dev-Tools` — gitlink `407af73ff00ab21980a93158050efb8fdd262a1d` (`heads/main`)
  4. `SCRIPE-Docs-Portal` — gitlink `b63505b61c15bf87f6f1573b66886144af008320` (`heads/main`)
  5. `SCRIPE-Coach-App` — gitlink `7b461c310aed127dbb283c72077e08a3f95f96bf` (`heads/development`)
  6. `SCRIPE-Website` — gitlink `3ee5ad7cf829dd6c17b86562d6308917a1384ad9` (`heads/main`)

### 1.2 Linked Worktrees Hygiene Constraint
- Linked worktrees under `C:\Users\seifmoustafa\.codex\worktrees\...` ( observed during Goal 01) must never be pruned, reset, or modified. All planning artifacts remain strictly inside the root workspace and Antigravity artifact directory.

---

## 2. Authoritative Rules & Precedence Reconciliation (`VERIFIED_LOCAL_SOURCE`)

### 2.1 Governing Rules Inspected
- Root [`AGENTS.md`](file:///d:/01_PROJECTS/SCRIPE/AGENTS.md) & Frontend [`SCRIPE-Frontend/AGENTS.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/AGENTS.md)
- [`.agents/rules/backend-architecture.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/backend-architecture.md), [`api-conventions.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/api-conventions.md), [`domain-modeling-and-performance.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/domain-modeling-and-performance.md), [`frontend-architecture.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/frontend-architecture.md), [`frontend-patterns.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/frontend-patterns.md), [`ui-components.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/ui-components.md), [`shared-foundations-generation.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/shared-foundations-generation.md), [`cli-tools.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/cli-tools.md), and [`deployment-and-environment.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/deployment-and-environment.md).

### 2.2 Critical Rule vs. Code Realities Verified Against Source
1. **Result Pattern Only (`Result<T>` / `Result`)**:
   - Root [`AGENTS.md:66`](file:///d:/01_PROJECTS/SCRIPE/AGENTS.md#L66), [`.agents/rules/api-conventions.md:11`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/api-conventions.md#L11), and [`Result.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Common/Result.cs) forbid business exceptions. All CRM handlers must return `Result<T>` or `Result` (`Error.Validation`, `Error.NotFound`, `Error.Conflict`, `Error.Forbidden`, `Error.Unauthorized`).
2. **`AuditableEntity<TId>` vs. `IConcurrencyAwareEntity` (`RowVersion`)**:
   - [`AuditableEntity.cs:7-14`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Primitives/AuditableEntity.cs#L7-L14) defines audit and soft-delete properties, while [`IConcurrencyAwareEntity.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Abstractions/IConcurrencyAwareEntity.cs) provides `byte[]? RowVersion` advanced by [`BaseDbContext.cs:686-693`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L686-L693). Every mutable CRM aggregate must implement **both** `AuditableEntity<Guid>` and `IConcurrencyAwareEntity`.
3. **Database Provider Scope (`PostgreSQL`, `SQL Server`, `Oracle`)**:
   - Root [`AGENTS.md:73`](file:///d:/01_PROJECTS/SCRIPE/AGENTS.md#L73) requires provider-portable EF Core models and migrations across `PostgreSql`, `SqlServer`, and `Oracle` via `scripe db`.
   - Per [`.agents/rules/shared-foundations-generation.md:23`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/shared-foundations-generation.md#L23):
     > *"Provider verification: for relevant persistence changes, run the PostgreSQL integration path against an approved disposable database. Review SQL Server/Oracle migration and translation artifacts separately; state `NOT_VERIFIED` when those engines were not run."*
   - **CRM Rule**: Generate portable migrations for all three providers via `scripe db`, gate slice runtime relational tests on an approved disposable **PostgreSQL** database, and explicitly record `SQL Server` and `Oracle` runtime execution as `NOT_VERIFIED` whenever those engines were not executed.

---

## 3. Evidence-Based Security & Boundary Classifications (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`)

> [!IMPORTANT]
> No CRM route, entity, or query exists in checked-out code today, so there is **no confirmed CRM exploit**. None of the three platform behaviors below warrant speculative Core refactors; each establishes concrete design and acceptance-test requirements for CRM.

| # | Code Area & Source Locator | Classification | Verified Source & Call-Site Evidence | Required CRM Design Controls & Acceptance Tests |
|---|---|---|---|---|
| **1** | **`BaseDbContext` Opt-In Tenant Filter & Omitted Global Soft-Delete Filter**<br>[`BaseDbContext.cs:151-156, 349-378, 451-483`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L151-L156) | **`INTENTIONAL POLICY REQUIRING VALIDATION`**<br>*(Design hazard if a new module omits `ApplyTenantFilters` or queries `DbSet` directly without `!IsDeleted`)* | 1. `BaseDbContext.cs:151-154` explicitly documents: *"Global query filters for IsDeleted are intentionally NOT applied here. The Oracle EF Core provider has issues with boolean handling in query filters. Soft delete filtering must be done at the repository level."* Standard `Repository.cs:34,43,55` filters `!e.IsDeleted`.<br>2. `BaseDbContext.ApplyTenantFilters` (`:349-378`) must be explicitly invoked by derived contexts; at `:451-483`, null/platform context sees only `TenantId == null` rows and tenant context sees matching `TenantId` rows. | 1. **Zero Core changes.**<br>2. `CrmDbContext` must call `ApplyTenantFilters(modelBuilder)` and configure `TenantId` as `IsRequired()` on all CRM tables.<br>3. All CRM queries/exports/counts must explicitly filter `TenantId == currentTenantId && !IsDeleted` and apply signed `RC2-D4` object ACL **before** count, pagination, dashboard aggregation, export, and Party bulk resolution.<br>4. Add disposable PostgreSQL tests proving Tenant A cannot read/mutate Tenant B rows (even with foreign encrypted IDs), soft-deleted rows cannot be read/updated/counted, and system admins without `X-Tenant-Context` see zero tenant CRM rows. |
| **2** | **`PartyReader.GetByIdAsync` Bounded Summary vs. User-Facing FLS**<br>[`IPartyReader.cs:20-23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPartyReader.cs#L20-L23) & [`PartyReader.cs:25-37`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/CrossModule/PartyReader.cs#L25-L37) | **`PLAUSIBLE DESIGN HAZARD IF MISUSED`**<br>*(Intentional bounded FK/tenant check; not an actor/purpose FLS projection)* | `PartyReader.GetByIdAsync` checks `party.TenantId == tenantId` and returns `PartySummary(PartyId, TenantId, DisplayName)` for internal cross-module existence checks in `Venue`, `Finance`, and `CatalogPricing`. User-facing Party reads (`GetPartyProfileByIdQueryHandler.cs:64-128`, `PartyPersonLookupProvider.cs`) enforce `IPermissionChecker` + `IRestrictedFieldsResolver`. | 1. **Keep `IPartyReader` unchanged** for internal existence checks.<br>2. Deliver `ICrmPartyReadService` in `SCRIPE-732` accepting server-trusted actor + purpose context, enforcing Party permissions and `IRestrictedFieldsResolver`, returning opaque not-found on foreign-tenant IDs, and redacting restricted fields (including suppressing match confidence/contact facts when FLS forbids those fields). |
| **3** | **`PermissionAuthorizationHandler` System-Protected Admin Short-Circuit**<br>[`PermissionAuthorizationHandler.cs:55-88`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs#L55-L88) & [`AdminSecurityService.cs:41`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/AdminSecurityService.cs#L41) | **`INTENTIONAL POLICY REQUIRING VALIDATION`** | `PermissionAuthorizationHandler` short-circuits when `GetIsSystemProtectedAdminAsync` returns `true` (`:55-61`); otherwise it checks permission grants and `PlatformOnly` codes (`:63-88`). `AdminSecurityService.cs:41` computes `isSystemProtectedAdmin = admin.IsProtected && admin.IsSuperAdmin && admin.TenantId == null`. | 1. **Zero Core changes** without an owner-approved regression plan.<br>2. Add targeted CRM authorization tests covering all 6 combinations noted by Codex: (a) tenant admin with stale `PlatformOnly` grant, (b) protected super-admin with no tenant context, (c) protected super-admin after explicit audited `X-Tenant-Context` selection, (d) revoked grants with cache refresh, (e) non-protected platform admin, and (f) endpoint-level authorization against tenant resources. |

---

## 4. Checked-Out Module Inventory (`VERIFIED_LOCAL_SOURCE` + `VERIFIED_BY_CODEX`)

### 4.1 Backend (`SCRIPE-Backend/src/Modules/`)
- **CRM Module**: **Absent** (`0` CRM directories in `SCRIPE-Backend/src/Modules/` or `SCRIPE-Backend/src/Host/API/Controllers/`).
- **Reusable Core Contracts**: AstraFlow CQRS (`ICommand`, `IQuery`, `ISender`), `Result<T>`, `IIdEncryptionService`, `PermissionRequiredAttribute`, `IPermissionChecker`, `IRestrictedFieldsResolver`, `IEntityLookupRegistry`, `IEntityTypeRegistry`, `IEntityExistenceRegistry`, and `BaseDbContext` (`IncludeOutboxInMigrations => true` per ADR-011).

### 4.2 Frontend (`SCRIPE-Frontend/src/modules/`)
- **CRM Module**: **Absent** (`0` `crm` directories in `SCRIPE-Frontend/src/modules/` or `SCRIPE-Frontend/src/app/(modules)/`).
- **Mandatory Rules**: Sub-module isolation (`di.ts` + `index.ts` + `{sub-module}/` only; zero root `src/` or `locales/`), strict MVVM (`View -> ViewModel -> Repository -> Mapper -> Service -> IApiService`), `@core/ui/*` primitives, `--nx-*` semantic tokens (`text-nx-on-fill` on Signal Lime, shadowless matte `<Card>`), React 19 Compiler discipline (no optional-chaining deps in `useEffect`/`useCallback`), and 100% EN/AR locale parity.
