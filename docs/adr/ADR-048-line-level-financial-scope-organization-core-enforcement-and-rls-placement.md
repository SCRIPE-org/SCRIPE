# ADR-048: Line-Level Financial Operational Scope, Redacted Consolidated Invoices, OrganizationCore Fail-Closed Enforcement & Coarse-RLS / App-PDP Placement

- **Status:** Accepted *(Partially Superseded by [`ADR-052`](./ADR-052-branch-db-rls-and-enterprise-support-lockbox.md) for §2.3 Phase-1 `(TenantId, BranchId)` native DB RLS; §2.1, §2.2, §2.4, and App-PDP ownership of M:N `DepartmentId`, `SiteId`, `FacilityResourceProfileId` & Consolidated Invoice redaction remain Active)*
- **Date:** 2026-12-09
- **Deciders:** SCRIPE Platform Architecture Board (Chief Architect, Security Lead, Org Scope Security Lead, Review Lead, Executive Orchestrator)
- **Modules Affected:** `Core.Domain`, `Core.Application`, `Core.Infrastructure`, `Identity`, `OrganizationCore`, `CatalogPricing`, `Finance`, `Hrms`, `Venue`, `Academy`, `SCRIPE-Frontend`
- **Complements:** `ADR-012`, `ADR-014`, `ADR-019`, `ADR-025`, `ADR-026`, `ADR-027`, `ADR-046` (Reserved), `ADR-047`
- **Reference Commits (`refactor/functional-modularity-independence`):** `SCRIPE-Backend` `720767968`, `9da663117`, `6ff661984`, `919c39e29`, `2124ba64d`, `820247635`, `62d91a49b`, `519e41c4b`, `420db516f` (+ ongoing `O.2b`/`O.2c`); `SCRIPE-Frontend` `c13af4c50`, `0e5421c9c`, `e694eb0e9` (+ ongoing `O.3b`)

---

## 1. Context

A full 21-module backend and frontend operational-scope audit revealed systemic fail-open authorization gaps and architectural conflation across `Finance`, `CatalogPricing`, `Identity`, `OrganizationCore`, `Hrms`, `Venue`, and `SCRIPE-Frontend`:

1. **Null-Scope Authorization Bypass:** `FinanceOperationalScopeGuard` and `CustomerInvoiceRepository` / `RecordedPaymentRepository` / `FinanceAnalyticsRepository` treated `FacilityResourceProfileId == null` as implicitly accessible to any authenticated branch operator, exposing tenant-wide, Academy, and non-Venue invoices/payments/analytics without tenant-wide entitlement.
2. **Header-Only Financial Attribution & Refund Leakage:** `CustomerInvoiceLine` had zero branch/site/department/provenance columns, `PaymentAllocation` and `PaymentRefund` operated only at `(PaymentId, InvoiceId)` header level, and `FinanceAnalyticsRepository` did not filter `PaymentRefunds` by operational scope — preventing safe consolidated cross-branch invoices and allowing Branch A operators to allocate or refund funds belonging to Branch B's lines.
3. **Unimplemented Tenant-Wide Scope & Grant Verification Gaps (`Identity`):** `OperationalScopeAccessResolver` lacked an explicit `HasTenantWideScopeAsync` check, allowed tenant-owner PATs to bypass operational scope ceilings, omitted `GrantedAt <= now` on active grant queries, failed open when `IOperationalScopeTargetOwnershipVerifier`s were absent, and lacked caller scope ceilings on `RevokeOperationalScopeCommandHandler`.
4. **Cross-Branch IDORs in `OrganizationCore`, `Hrms`, and `Venue`:** `OrganizationCore` commands/queries/lookups (`Branch`, `Site`, `Department`, `Team`), `Hrms` sensitive reads (compensation, payslips, payroll, staff documents/downloads) & lookups, and `Venue` guest-access endpoints lacked fail-closed branch/operational scope enforcement, while `HrmsBranchScopeHelper` failed open to unfiltered queries when candidate branch sets were empty.
5. **Frontend Context & Cache Bleed:** Multiple ViewModels omitted `useCurrentTenantId()` in TanStack Query keys, `api.service.ts` performed partial reset on `TENANT_CONTEXT_*` 403s, `use-authorization-sync.ts` invalidated stale key names, and SignalR hubs did not re-bind on tenant context switches.

---

## 2. Decision

### 2.1 Explicit `OperationalScopeLevel` & `HasTenantWideScopeAsync` (Zero Null-Scope Bypass)

In `Core.Domain/Enums/OperationalScopeLevel.cs` (`720767968`) and `Core.Application/Abstractions/IOperationalScopeAccessResolver.cs`:
- Every commercial and financial record declares an explicit `OperationalScopeLevel`:
  - `Tenant = 0` — corporate/tenant-wide record; **never** implicitly visible to branch-scoped operators.
  - `Branch = 1` — scoped to an `OrganizationCore` `BranchId`.
  - `Site = 2` — scoped to an `OrganizationCore` `SiteId`.
  - `Department = 3` — scoped to an `OrganizationCore` `DepartmentId` (within a `BranchId`).
  - `FacilityResource = 4` — scoped to an optional `Venue` `FacilityResourceProfileId`.
  - `Consolidated = 5` — multi-scope header whose lines carry independent operational scopes.
- `IOperationalScopeAccessResolver.HasTenantWideScopeAsync(tenantId, overridePermission = "branches.scope-override", ct)` defaults fail-closed to `false` and is implemented in `Identity`'s `OperationalScopeAccessResolver.Branch.cs` (`9da663117`):
  - Returns `true` **ONLY** for `IsSystemProtectedAdmin`, a tenant owner when `!IsMembershipContext && !IsPersonalAccessToken`, an explicit non-`venue.scope.override` override permission (`branches.scope-override` audited), or an active `OperationalScopeTargetKind.TenantContext` grant (`GrantedAt <= now`, `!IsRevoked`, non-expired, `!IsPersonalAccessToken`).
  - **Never** consults `VenueOperatorScopeMode` and **never** accepts `venue.scope.override` for branch/finance/catalog/organization scope elevation.
- **Grant Integrity Hardening (`9da663117`):**
  - Enforced `g.GrantedAt <= now` on `OperationalScopeGrantRepository.GetActiveForAdminAndTenantAsync` and `AdminReader.GetAdminsWithPermissionAsync`.
  - Aligned `OperationalScopeAccessResolver.Policy.cs` with `Branch.cs` (`!tenant.IsActive || tenant.IsSuspended`, `!IsMembershipContext`, `HasPermissionForTenant`, `!IsPersonalAccessToken` on owner shortcut).
  - Hardened `GrantOperationalScopeCommandHandler.Verification.cs` (fail closed on zero verifiers, null scope resolver, or null coordinates) and `RevokeOperationalScopeCommandHandler.cs` (enforced caller scope ceiling + tenant-wide restriction on `TenantContext` revocations).

### 2.2 Line-Level Finance Schema, `IEntityTypeRegistry` Provenance & Redacted Consolidated Invoices

In `Finance.Domain`, `Finance.Application`, and `Finance.Infrastructure` (`2124ba64d`, `820247635`):
1. **Additive Org-Scope & Provenance Schema (`HasPrecision(18, 4)`, `MaxLength(100)` on `SourceEntityTypeKey`, zero cross-module FKs per `BE-034`):**
   - `CustomerInvoice`: `ScopeLevel`, `BranchId?`, `SiteId?`, `DepartmentId?`, `SourceEntityTypeKey?`, `SourceEntityId?`.
   - `CustomerInvoiceLine`: `ScopeLevel`, `BranchId?`, `SiteId?`, `DepartmentId?`, `FacilityResourceProfileId?`, `SourceEntityTypeKey?`, `SourceEntityId?`, `AllocatedAmount`, `RefundedAmount` (with EF-ignored `NetSettledAmount` and `OutstandingAmount`).
   - `RecordedPayment`: `ScopeLevel`, `BranchId?`, `SiteId?`, `DepartmentId?`, `SourceEntityTypeKey?`, `SourceEntityId?`.
   - **`PaymentAllocationLine`** (`finance.PaymentAllocationLines`): intra-module FK `PaymentAllocationId -> PaymentAllocation` (`Cascade`), `CustomerInvoiceLineId -> CustomerInvoiceLine` (`Restrict`), `Amount (18, 4)`, `ScopeLevel`, `BranchId?`, `SiteId?`, `DepartmentId?`, `FacilityResourceProfileId?`.
   - **`PaymentRefundLine`** (`finance.PaymentRefundLines`): intra-module FK `PaymentRefundId -> PaymentRefund` (`Cascade`), `CustomerInvoiceLineId -> CustomerInvoiceLine` (`Restrict`), `Amount (18, 4)`, `ScopeLevel`, `BranchId?`, `SiteId?`, `DepartmentId?`, `FacilityResourceProfileId?`.
   - Every non-null `SourceEntityTypeKey` written through API/commands is validated fail-closed against `IEntityTypeRegistry.IsRegistered(key)`.
2. **Conjunctive Scope Enforcement & Analytics Hardening (`820247635`):**
   - `FinanceOperationalScopeGuard` and `CatalogPricingOperationalScopeGuard` treat `OrganizationCore` (`BranchId`/`SiteId`/`DepartmentId`) as primary scope, accept optional `IFacilityResourceProfileReader?` for Venue resources (passing `schedulableResourceId ?? facilityResourceProfileId` as `OperationalScopeTarget.ResourceId` to align with `TargetKind.Resource` grants), and require `HasTenantWideScopeAsync` for `OperationalScopeLevel.Tenant` / unscoped records.
   - Removed all `!FacilityResourceProfileId.HasValue` bypasses across `CustomerInvoiceRepository`, `RecordedPaymentRepository`, and `FinanceAnalyticsRepository`; added `!e.IsDeleted` to `AsQueryableIgnoreFilters()` tenant-keyed queries; filtered `PaymentRefunds` by operational scope; and removed plaintext `Guid.TryParse` fallback in `FinanceAnalyticsQueryHandlers.ResolveId`.
3. **Cross-Branch Consolidated Invoice Redaction Invariant (`820247635`, `0e5421c9c`):**
   - When a branch-scoped operator reads a `Consolidated` invoice spanning accessible Branch A and restricted Branch B:
     - Authorized lines are returned in full (`IsRedacted = false`).
     - All unauthorized lines are collapsed into **exactly one synthetic summary line** (`Id = "redacted"`, `IsRedacted = true`, localized `"Other branches (restricted)"`, all org-scope/provenance IDs nulled) carrying the exact summed totals.
     - **Accounting Math Invariant:** `Sum(VisibleLines.TotalAmount) + RedactedLinesAmount == Invoice.TotalAmount`.
     - If the operator has zero accessible lines and lacks tenant-wide scope, the query returns enumeration-safe `Error.NotFound`.
   - **Line-Level Settlement Authorization:** `AllocatePaymentCommandHandler` and `RefundPaymentCommandHandler` authorize every targeted `CustomerInvoiceLine` individually, reject unauthorized lines fail-closed, persist `PaymentAllocationLine` / `PaymentRefundLine` attribution rows (`Sum(lines) == header Amount`), and forbid Branch A from allocating or refunding funds attributed to Branch B's lines.

### 2.3 Multi-Provider 3-DB Migrations & Coarse-RLS / App-PDP Placement Law

> **Supersession Note (`2027-01-02`, [`ADR-052`](./ADR-052-branch-db-rls-and-enterprise-support-lockbox.md) §2.4):** `ADR-052` partially supersedes the `BranchId` prohibition below for Track 3 Phase-1 native DB-level RLS (`(TenantId, BranchId)` composite SARGable predicates across PostgreSQL, SQL Server, and Oracle), while retaining App-PDP ownership for M:N `DepartmentId`, `SiteId`, `FacilityResourceProfileId`, and Consolidated Invoice redaction math.

In `SCRIPE-Backend` (`62d91a49b`):
- **Placement Law:**
  - **Database-Layer Native RLS (`RlsPolicyRegistry`):** Owns hard, non-bypassable **`TenantId` isolation** (`HybridStrict` Tier A–E across SQL Server, PostgreSQL, and Oracle). Every new tenant-owned table (`PaymentAllocationLines`, `PaymentRefundLines`) MUST be registered in `RlsPolicyRegistry.CommercialAndFinance.cs` as Tier A direct `TenantId`, bringing verified coverage to **380/380 tables across 22 modules (100%)** with zero weakened assertions and `66/66` DbContexts synced via `scripe db diff --all-providers` (`BE-043`).
  - **Application-Layer PDP Guards:** Own dynamic multi-valued operational scope (`BranchId`, `SiteId`, `DepartmentId`, `FacilityResourceProfileId`, `OperationalScopeLevel`, redacted consolidated invoice rollups, and visibility policies). Multi-valued branch/department sets MUST **never** be pushed into database RLS session variables or predicates.
- **Provider Agnosticism (`ADR-005`):** All schema additions (`CatalogPricing`, `Finance`, `Venue`, `Academy`, `OrganizationCore`) generate matching 3-provider migrations (`SqlServer`, `PostgreSql`, `Oracle`) strictly via `scripe db add-migration`. Filtered unique indexes are applied only where compatible across all three providers (`scripe db diff --all-providers` = 0 drift).

### 2.4 `OrganizationCore`, Cross-Module Scope & Frontend Context Parity

- **`OrganizationCore` Ownership & Fail-Closed Scope (`420db516f`):**
  - `CreateBranch`, `DeleteBranch`, and parent-topology changes in `UpdateBranch` require `HasTenantWideScopeAsync`.
  - `Department`, `Site`, `Team`, and non-topology `UpdateBranch` mutations + `GetBranches`/`GetSites`/`GetTeams`/`GetDepartments` queries + `OrganizationBranchLookupProvider`/`OrganizationTeamLookupProvider` + `OrganizationCoreEntityExistenceChecker` enforce fail-closed `IOperationalScopeAccessResolver` checks and explicit `!= tenantId` parent verification.
  - `CreateSiteCommandHandler` bootstrap auto-creation on omitted/`"default"` `BranchId` is gated behind `HasTenantWideScopeAsync` + `Branches.MaxPerTenant` quota enforcement.
  - `OrganizationBranchOwnershipVerifier` executes under `RlsElevationScope.BeginAmbient(RlsElevationReason.IdentityResolution, ...)`; `SiteSummary` appends trailing optional `Guid? BranchId = null`.
- **`Hrms` & `Venue` Hardening (`6ff661984`, `519e41c4b`, plus ongoing `O.2b`/`O.2c`):**
  - Eliminated fail-open empty-branch/null-branch bypasses in `HrmsBranchScopeHelper` and `GetStaffMemberByIdQueryHandler`; enforced branch scope across sensitive HR reads (`Compensation`, `Payslip`, `Payroll`, `StaffDocuments` + download sessions), `HrmsStaffLookupProvider`, and `HrmsEntityExistenceChecker`, and added `VenueOperationalScopeGuard` across `Venue` guest-access handlers (`OSEC-11`).
- **Frontend Context & Cache Parity (`e694eb0e9`, `c13af4c50`, `0e5421c9c`):**
  - Enforced `useCurrentTenantId()` across tenant-scoped TanStack Query keys (`OSEC-15`), full `broadcastTenantContext(null)` reset on `TENANT_CONTEXT_*` 403s, corrected `use-authorization-sync.ts` cache invalidation keys, stable `username` caching in `useTenantContextSwitcher`, `requiresTenantContext: true` on commercial routes, and SignalR tenant-context re-binding on tenant switches.

---

## 3. Deferred Decisions (Section 8 Design Freeze — `ODB-01..09`)

The following capabilities remain intentionally **frozen and unimplemented** pending dedicated founder product decisions (documented in `ORGANIZATIONAL_ARCHITECTURE_DECISION_BLOCKERS.md`):
- Bound `(Permission × Branch)` scoped role assignments & `AdminDelegation` scope transfer (`ODB-01`, `ODB-04` — aligns with reserved `ADR-044`), Department/Region grant target hierarchy (`ODB-02`), multi-legal-entity isolation (`ODB-03`), point-in-time historical org snapshots (`ODB-05`), unified CRM/WorkManagement visibility (`ODB-06`), `VenueOperatorScopeMode` default flip (`ODB-07`), global shell branch-context switcher / `X-Branch-Context` & `AuditHub` scoping (`ODB-08`), and machine/PAT/API-Key/OAuth org scoping (`ODB-09`).

---

## 4. Consequences

### Positive
- Eliminates implicit null-scope and cross-branch IDOR leaks across `Finance`, `CatalogPricing`, `OrganizationCore`, `Hrms`, and `Venue` while preserving exact accounting math on cross-branch consolidated invoices.
- Establishes a crisp, permanent boundary between 3-DB native Tenant RLS (`380/380` tables) and Application-layer operational scope guards.
- Prevents cross-tenant Frontend cache bleed and stale authz state during tenant switching.

### Trade-Offs & Mitigations
- **Operational Scope Complexity on Consolidated Invoices:** Allowing mixed-branch lines on one invoice requires line-level attribution (`PaymentAllocationLine`/`PaymentRefundLine`) and redacted rollup computation; mitigated by preserving single-scope invoices as the preferred commercial default while making consolidated views mathematically exact and fail-closed.
- **Unverified Live DB Providers in Local Host:** Where Docker/live SQL Server, PostgreSQL, or Oracle instances are unavailable during offline CI/local runs, live RLS execution gates remain explicitly tagged `NOT VERIFIED` until executed against live database containers (`G-02`).
