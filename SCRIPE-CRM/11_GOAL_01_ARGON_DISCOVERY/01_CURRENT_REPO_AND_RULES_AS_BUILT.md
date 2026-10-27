# 01 — Current Repository, Architecture & Rules As-Built Baseline

> **Evidence Classification**: `E2_STATIC` (verified directly against local workspace files and Git metadata) + `E1_BUILD` / `E1_UNIT` (verified from local build and unit test runs recorded in [`10_CURRENT_DISCOVERY/00_GOAL_STATUS.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/10_CURRENT_DISCOVERY/00_GOAL_STATUS.md)).

---

## 1. Git Superproject, Submodules & Active Worktrees

### 1.1 Superproject & Submodule Checkouts
- **Superproject Root**: [`d:\01_PROJECTS\SCRIPE`](file:///d:/01_PROJECTS/SCRIPE)
  - Branch: `Feature/CRM`
  - Commit SHA: `fd10f743ba68afd3429c7882bc297bb45df0725e`
- **Submodules Configured in [`.gitmodules`](file:///d:/01_PROJECTS/SCRIPE/.gitmodules)**:
  1. `SCRIPE-Backend` — HEAD `10d4f42c490226386839386066201f6617f5f2f4` (`main`)
  2. `SCRIPE-Frontend` — HEAD `b64bb564d4a9cb5b29a57189fd757a99bea259b6` (`main`)
  3. `SCRIPE-Dev-Tools` — HEAD `ab29bf184805011343211021242b063708d58040` (`main`)
  4. `SCRIPE-Docs-Portal` — HEAD `28ca12df5198237502116322274b049234157305` (`main`)
  5. `SCRIPE-Coach-App` — mobile submodule
  6. `SCRIPE-Website` — public marketing website submodule

### 1.2 Active Linked Worktrees (Do-Not-Disturb Hazard)
- Both `SCRIPE-Backend` and `SCRIPE-Frontend` maintain active linked git worktrees under `C:\Users\seifmoustafa\.codex\worktrees\...` (including `shared-foundations-s1-2026-10-10`, `shared-foundations-s2s5-2026-10-10`, and `shared-foundations-s6-2026-10-10`) with uncommitted Shared Foundations work.
- **Mandatory Constraint**: Never run cross-worktree resets, `git worktree prune`, or destructive branch operations.

---

## 2. Authoritative Rules & Precedence Reconciliation

### 2.1 Governing Rules Inspected
- Root [`AGENTS.md`](file:///d:/01_PROJECTS/SCRIPE/AGENTS.md)
- Frontend [`SCRIPE-Frontend/AGENTS.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/AGENTS.md)
- [`.agents/rules/backend-architecture.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/backend-architecture.md)
- [`.agents/rules/api-conventions.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/api-conventions.md)
- [`.agents/rules/domain-modeling-and-performance.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/domain-modeling-and-performance.md)
- [`.agents/rules/frontend-architecture.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/frontend-architecture.md)
- [`.agents/rules/frontend-patterns.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/frontend-patterns.md)
- [`.agents/rules/ui-components.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/ui-components.md)
- [`.agents/rules/shared-foundations-generation.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/shared-foundations-generation.md)
- [`.agents/rules/cli-tools.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/cli-tools.md)
- [`.agents/rules/deployment-and-environment.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/deployment-and-environment.md)

### 2.2 Critical Rule & Code Discrepancies Resolved by Actual Source
1. **Exception Throwing vs. `Result<T>`**:
   - [`.agents/rules/backend-architecture.md:74`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/backend-architecture.md#L74) contains a legacy line suggesting domain exceptions, whereas root [`AGENTS.md`](file:///d:/01_PROJECTS/SCRIPE/AGENTS.md) and [`.agents/rules/api-conventions.md:11`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/api-conventions.md#L11) mandate `Result<T>` / `Result` and forbid exceptions for expected business errors.
   - **As-Built Resolution**: Root [`AGENTS.md`](file:///d:/01_PROJECTS/SCRIPE/AGENTS.md) and [`Result.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Common/Result.cs) win. All CRM handlers return `Result<T>` or `Result` using `Error.Validation`, `Error.NotFound`, `Error.Conflict`, or `Error.Forbidden`.
2. **`AuditableEntity<TId>` vs. `IConcurrencyAwareEntity` (`RowVersion`)**:
   - [`.agents/rules/api-conventions.md:142`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/api-conventions.md#L142) states all `AuditableEntity` types have `RowVersion`.
   - **As-Built Reality**: [`AuditableEntity.cs:7-14`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Primitives/AuditableEntity.cs#L7-L14) defines only `CreatedAt`, `CreatedBy`, `LastModifiedAt`, `LastModifiedBy`, `IsDeleted`, `DeletedAt`, `DeletedBy`. To have `RowVersion` automatically advanced by [`BaseDbContext.cs:686-693`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L686-L693), an entity **must** also implement [`IConcurrencyAwareEntity`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Abstractions/IConcurrencyAwareEntity.cs) (`byte[]? RowVersion { get; }`, `void AdvanceRowVersion(byte[]? nextVersion = null)`).
3. **Soft Delete Filter in `BaseDbContext`**:
   - **As-Built Reality**: [`BaseDbContext.cs:18-19`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L18-L19) explicitly documents: *"Wait: Do NOT apply global query filter for IsDeleted. It causes EF Core warnings when required navigations point to soft-deleted entities."* While [`Repository.cs:27`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/Repositories/Repository.cs#L27) applies `.Where(x => !x.IsDeleted)`, **any direct `DbContext.Set<T>()` query in CRM handlers or lookup providers must explicitly include `.Where(x => !x.IsDeleted)`**.
4. **Tenant Isolation Filter in `BaseDbContext`**:
   - **As-Built Reality**: [`ITenantAwareEntity.cs:13`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Domain/Abstractions/ITenantAwareEntity.cs#L13) has `Guid? TenantId { get; set; }`. [`BaseDbContext.cs:343-366`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L343-L366) provides `protected void ApplyTenantFilters(ModelBuilder modelBuilder)`, which filters `e.TenantId == _currentUser.TenantId` when `_currentUser != null && _currentUser.TenantId != null`.
   - **Two Mandatory CRM Safeguards**:
     1. `CrmDbContext.OnModelCreating` must explicitly call `ApplyTenantFilters(modelBuilder)` (just as [`PartyKernelDbContext.cs:88`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/Persistence/PartyKernelDbContext.cs#L88) does).
     2. Because `ApplyTenantFilters` evaluates to `true` when `_currentUser?.TenantId == null` (e.g., a platform user without a tenant context), every CRM handler must **also** resolve `Guid tenantId = _currentUser.TenantId ?? throw/fail` and filter `.Where(x => x.TenantId == tenantId)` explicitly so platform users cannot accidentally query across all tenants.

---

## 3. Backend As-Built Architecture (`SCRIPE-Backend`)

### 3.1 Existing 23 Backend Modules (`SCRIPE-Backend/src/Modules/`)
`AccessControl`, `ActivityFeed`, `Analytics`, `Audit`, `Billing`, `Catalog`, `Communication`, `Configuration`, `CustomerPortal`, `DataPortability`, `DocumentVault`, `Entitlements`, `FileStorage`, `Identity`, `Notifications`, `PartyKernel`, `Plugins`, `Reporting`, `Scheduling`, `TenantLifecycle`, `Venue`, `Webhooks`, `WorkManagement`.
- **CRM Status**: No `CRM` folder exists in `SCRIPE-Backend/src/Modules/` or `SCRIPE-Backend/src/Host/API/Controllers/`.

### 3.2 Core Building Blocks to Reuse
- **CQRS & Mediator**: AstraFlow (`ICommand<TResponse>`, `IQuery<TResponse>`, `ICommandHandler<TCommand, TResponse>`, `IQueryHandler<TQuery, TResponse>`, `ISender`).
- **Encrypted IDs**: [`IIdEncryptionService.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IIdEncryptionService.cs) (`Encrypt(Guid)`, `Decrypt(string)`, `TryDecrypt(string, out Guid)`). Every CRM route parameter and DTO ID must be encrypted `string`.
- **Permissions & PBAC**: [`PermissionAuthorizeAttribute.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizeAttribute.cs), [`DynamicPermissionPolicyProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/DynamicPermissionPolicyProvider.cs), [`PermissionAuthorizationHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Authorization/PermissionAuthorizationHandler.cs), and [`IPermissionChecker.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IPermissionChecker.cs).
- **Field-Level Security (FLS)**: [`IRestrictedFieldsResolver.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IRestrictedFieldsResolver.cs) (`GetRestrictedFieldsAsync(userId, entityName, ct)`).
- **Cross-Module Entity Lookups & Polymorphic Ownership**:
  - [`IEntityLookupRegistry.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs) (`SearchAsync`, `ResolveAsync`)
  - [`IEntityTypeRegistry.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityTypeRegistry.cs) and [`IEntityExistenceRegistry.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs) (used by `WorkManagement` and `CustomFields` to validate polymorphic `OwnerEntityTypeKey` + `OwnerEntityId`).
- **Transactional Outbox/Inbox (ADR-011)**:
  - [`BaseDbContext.cs:67-68`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs#L67-L68) defines `protected virtual bool IncludeTransactionalMessagingModel => false;`.
  - Per [`.agents/rules/shared-foundations-generation.md`](file:///d:/01_PROJECTS/SCRIPE/.agents/rules/shared-foundations-generation.md) and ADR-011, `CrmDbContext` **must** override `protected override bool IncludeTransactionalMessagingModel => true;` so `outbox_messages` and `inbox_messages` are generated in the `crm` schema across `PostgreSql`, `SqlServer`, and `Oracle`.

---

## 4. Frontend As-Built Architecture (`SCRIPE-Frontend`)

### 4.1 Existing 16 Top-Level Module Directories (`SCRIPE-Frontend/src/modules/`)
`access-control`, `analytics`, `audit`, `auth`, `billing`, `catalog`, `communication`, `configuration`, `customer-portal`, `document-vault`, `notifications`, `party-kernel`, `plugins`, `scheduling`, `system`, `venue`, `work-management`.
- **CRM Status**: No `crm` folder exists under `SCRIPE-Frontend/src/modules/` or `SCRIPE-Frontend/src/app/(modules)/`.

### 4.2 Mandatory Frontend Architecture & Design System Rules
1. **Sub-Module Structure**: `src/modules/crm/` may only contain `di.ts`, `index.ts`, and named sub-module folders (e.g., `overview`, `leads`, `accounts`, `contacts`, `opportunities`, `activities`, `reports`, `pipeline-settings`). Each sub-module owns its own `locales/*.en.ts` and `locales/*.ar.ts` registered in [`module-registry.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/locales/module-registry.ts).
2. **Strict MVVM Layering**: `View -> ViewModel (hook) -> Repository -> Mapper -> Service -> IApiService`. Presentation code must never import DTOs or `IApiService`.
3. **Design System Tokens (`globals.css`)**:
   - [`globals.css`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/app/globals.css) defines the 3-tier `--scripe-*` and `--nx-*` token architecture (`bg-nx-ground`, `bg-nx-surface`, `bg-nx-raised`, `bg-nx-raised-2`, `text-nx-ink`, `text-nx-ink-2`, `text-nx-ink-3`, `border-nx-line`, `border-nx-line-hi`, `bg-primary`, `text-nx-on-fill`).
   - **Contrast Invariant**: Signal Lime (`#c6ff00`) surfaces must always use `text-nx-on-fill` (`#0d0d0e`), never `text-white`.
   - **Card Invariant**: Flat matte surface (`border-nx-line bg-nx-surface text-nx-ink`), zero resting box-shadow, no gradient pseudo-elements.
