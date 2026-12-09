# ADR-047: Functional Modularity, Capability-Aware Commercial Settlement, Unified Personnel Directory & Sovereign Commercial Workspaces

- **Status:** Accepted
- **Date:** 2026-12-09
- **Deciders:** SCRIPE Platform Architecture Board (Chief Architect, Security Lead, Review Lead, Executive Orchestrator)
- **Modules Affected:** `Core.Domain`, `Core.Application`, `Core.Infrastructure`, `Host/API`, `Entitlements`, `Identity`, `CatalogPricing`, `Finance`, `Venue`, `Academy`, `Hrms`, `PartyKernel`, `OrganizationCore`, `CRM`, `SportsCore`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`
- **Reference Commits (`refactor/functional-modularity-independence`):** `SCRIPE-Backend` `720767968`..`420db516f`; `SCRIPE-Frontend` `c13af4c50`..`61dae8972`; `SCRIPE-Dev-Tools` `04ec676`, `74e3623`

---

## 1. Context

Although SCRIPE's 21 backend modules already enforced zero compile-time peer `<ProjectReference>` links across 63 `.csproj` projects (`ADR-001`), runtime and commercial composition had accumulated severe accidental coupling that prevented non-sports enterprises and selective-capability deployments from adopting SCRIPE modules independently:

1. **Unjustified Startup `FATAL` Locks:** `Host/API/Extensions/ModuleRegistration.cs` threw startup exceptions locking `CatalogPricing -> Venue`, `Finance -> CatalogPricing`, `Finance -> Venue`, `Academy -> Hrms`, `Academy -> CatalogPricing`, and `Academy -> Finance`, while `DynamicModuleName` silently dragged `"Venue"` into `"CatalogPricing"` and `"Finance"` server roles.
2. **Silent Entitlement Pack Expansion & Sports-Only Packaging:** `FeaturePackExpansion.ApplyVenuePackDefaults` silently activated `CatalogPricing` and `Finance` whenever `Venue.Enabled` was true, and `EditionSeeder` seeded only sports-vertical editions (`sports-*`), leaving non-sports tenants without clean editions.
3. **Hard Peer-Module Commercial Coupling & Dishonest Payment States:** `Venue` and `Academy` injected non-nullable `IPriceSnapshotCaptureService`, `ICatalogPricingContract`, `IFinanceContract`, and `IFinanceReservationSummaryReader`, with no explicit model for free/complimentary commitments or externally settled (ERP-invoiced) commitments — risking fake `Paid` states or shadow Finance invoices when `Finance.Enabled = false`.
4. **Hard `Academy -> Hrms` Staff Coupling:** 8 `Academy` production consumers (`AssignGroupCoach`, `GetTrainingGroups`, `GetTrainingGroupById`, `GetAvailableCoaches`, `SessionAttendanceService`, `TrainingSessionService`, `AcademyAssignmentScopeGuard`, `SessionLifecycleNotificationService`) required `Hrms`'s `IStaffReader`, blocking academies running without `Hrms` (or with external HRIS) even though `PartyKernel` and `OrganizationCore` were already present.
5. **Hard `SportsCore` Coupling in Horizontal/Generic Modules:** `CRM` (`CrmSportsContract`) and `Venue` (`VenueSportsContract`) required non-nullable `ISportsCoreContract`, breaking generic non-sports CRM or space-booking deployments.
6. **Venue-Trapped Navigation for Commercial Modules:** `FinanceMenuProvider` and `CatalogPricingMenuProvider` declared `Workspace.Key = "venue"` with empty `GetMenuItems()`, while `WorkspaceSeeder` stamped `FeatureFlag = "Venue.Enabled"` on `"venue"`, locking out Finance and CatalogPricing UI whenever `Venue.Enabled = false`.
7. **Snapshot Line Kind Crash:** `CatalogPricing`'s `PriceQuoteLineType.ManualAdjustment = 5` threw `ArgumentOutOfRangeException` inside `PriceSnapshotCaptureService.ToCommercialLineKind` because `CommercialSnapshotLineKind` omitted `ManualAdjustment`.
8. **Frontend/CLI Tooling Drift:** `SCRIPE-Frontend` upgraded to Tailwind CSS `4.3.5`, while `SCRIPE-Dev-Tools` `FE-037` still enforced Tailwind `3.4.17` bans.

---

## 2. Decision

### 2.1 Six Orthogonal Capability Axes & Split-Host Startup Decoupling

SCRIPE explicitly separates six independent governance axes rather than conflating them:
1. **Startup Registration** (`MODULE_NAME` / `ServerRoles:*:Services` in `ModuleRegistration.cs`)
2. **Tenant Entitlement** (`Edition` / `TenantSubscription` in `Entitlements`)
3. **Feature Activation** (`IFeatureChecker` per-tenant flags such as `Finance.Enabled`, `CatalogPricing.Enabled`, `Venue.Enabled`, `Hrms.Enabled`, `SportsCore.Enabled`)
4. **Runtime Capability Availability** (`ICommercialCapabilityResolver` combining deployment presence + tenant feature activation)
5. **Authorization** (PBAC `[PermissionRequired]`, FLS, and operational scope guards)
6. **External Provider Availability** (optional downstream ERP/SMS/gateway readiness)

In `Host/API/Extensions/ModuleRegistration.cs` (`7e16c8289`, `919c39e29`):
- **Removed** unjustified `FATAL` startup throws for `CatalogPricing -> Venue`, `Finance -> CatalogPricing`, `Finance -> Venue`, `Academy -> Hrms`, `Academy -> CatalogPricing`, and `Academy -> Finance`.
- **Replaced** `DynamicModuleName` default fallbacks for `"CatalogPricing"` and `"Finance"` with their true horizontal foundations (`"PartyKernel"` + `"OrganizationCore"`), removing `"Venue"` and `"CatalogPricing"` auto-additions.
- **Preserved** essential security and domain-foundation guards: `Identity <-> CustomFields` (FLS guard), `CustomFields -> Media` (owner-pair tenant isolation fence), `Venue -> PartyKernel / OrganizationCore`, `CRM -> PartyKernel`, `Academy -> SportsCore / PartyKernel / OrganizationCore`, and `Hrms -> OrganizationCore`, along with all `scripe-cli` regex anchors (`L43-48`).
- **No Fake `NullOperationalScopeAccessResolver`:** Split-host roles hosting scope-enforcing modules MUST include `Identity` (or its explicit server-role foundation `Identity`, `Entitlements`, `CustomFields`, `Media`, `Communication`, `PartyKernel`, `OrganizationCore`); silent deny-all stubs that would mask misconfigured hosts behind 404s are prohibited. For `ISmsSender`, `NullSmsSender` (`d0d26fa18`, `TryAddScoped`) fails loud with `ServiceUnavailableException` (`503`) and logs zero PII when `Communication` is absent.

### 2.2 `CommercialSettlementMode`, `ExternalSettlementStatus` & `ICommercialCapabilityResolver`

We introduce canonical domain enums in `Core.Domain/Enums/` (explicit integer values per `BE-026`) and a pure-DI capability resolver in `Core.Application`:

```text
SCRIPE-Backend/src/Core/
├── Core.Domain/Enums/
│   ├── CommercialSettlementMode.cs      # NativeFinance = 0, ExternalSettlement = 1, FreeNonCommercial = 2
│   └── ExternalSettlementStatus.cs      # NotApplicable = 0, PendingExternalReference = 1, ExternallyConfirmed = 2
└── Core.Application/
    ├── Abstractions/Commercial/ICommercialCapabilityResolver.cs
    └── Services/CommercialCapabilityResolver.cs
```

Policy invariants (`720767968`):
- **Zero-Instantiation Presence Probing:** `CommercialCapabilityResolver` uses `IServiceProviderIsService.IsService(typeof(...))` to determine deployment presence (`CatalogPricingDeployed`, `FinanceDeployed`, `VenueDeployed`, `SportsCoreDeployed`) without instantiating peer module service graphs, paired with a single-pass `IFeatureChecker.GetEnabledFlagsAsync(...)` call.
- **Fail-Closed Settlement Policy (`ResolveSettlementModeAsync(tenantId, requestedMode, totalAmount, ct)`):**
  - `tenantId == Guid.Empty` -> fails closed (`ErrorCodes.TenantInvalidContext`).
  - `totalAmount < 0m` -> fails closed (`ErrorCodes.Range`).
  - `FreeNonCommercial` is permitted **ONLY** when `totalAmount == 0m` (defaults to `FreeNonCommercial` when `totalAmount == 0m`; priced bookings/enrollments requesting `FreeNonCommercial` fail closed with `ErrorCodes.CommercialFreeSettlementRequiresZeroTotal`).
  - `NativeFinance` is permitted **ONLY** when `CanUseNativeFinance` (`FinanceDeployed && FinanceEnabled`); otherwise fails closed with `ErrorCodes.CommercialNativeFinanceUnavailable`.
  - `ExternalSettlement` is permitted **ONLY** when `!CanUseNativeFinance` (preventing operators on Finance-enabled tenants from bypassing Finance receivable creation via client-supplied settlement mode; fails closed with `ErrorCodes.CommercialExternalSettlementConflict`).
- **Honest External Settlement Lifecycle (`519e41c4b`, `298bacd98`, `61dae8972`):**
  - `Venue.Reservation` and `Academy.AcademyEnrollment` persist `SettlementMode`, `ExternalSettlementStatus`, `ExternalSettlementReference` (max 200), `ExternalSettlementConfirmedAtUtc`, and `ExternalSettlementConfirmedByActorId` (3-provider EF migrations across SQL Server, PostgreSQL, and Oracle).
  - Unpaid `ExternalSettlement` commitments start in `PendingExternalReference` and **never** display or report `"Paid"`. Only explicit idempotent operator confirmation (`POST api/v1/reservations/{id}/confirm-external-settlement` or `POST api/v1/academy/enrollments/{id}/confirm-external-settlement`) with a non-empty `ExternalSettlementReference` transitions status to `ExternallyConfirmed`.
  - `Academy` `SourceReference` is unified as `$"academy-enrollment:{EnrollmentId:N}"`.

### 2.3 Versioned Outbox `CommercialCommitmentEvents` & Zero-Reflection Allowlist Projection

In `Core.Domain/Events/CommercialCommitmentEvents.cs` (`720767968`) and `Core.Application/Events/CommercialCommitmentPayloadProjector.cs`:
- **Versioned Outbox Events (`SchemaVersion = 1`):**
  - `ReservationCommercialCommitmentCreatedEvent`
  - `ReservationExternalSettlementConfirmedEvent`
  - `EnrollmentBillingRequestedEvent` (`AcademyEnrollment` upgraded to `AggregateRoot<Guid>` with `builder.Ignore(e => e.DomainEvents)`)
  - `CommercialCommitmentReceivableMaterializedEvent`
  - Additive trailing defaults (`BranchId`, `SiteId`, `DepartmentId`, `SettlementMode = NativeFinance`) on `ReservationCommercialSnapshotBoundEvent` preserve backwards-compatible JSON deserialization of persisted Outbox rows.
- **Zero-Reflection Allowlist & Zero-PII Law:** `CommercialCommitmentPayloadProjector.TryProjectAllowlistedPayload(...)` uses an explicit static `switch` returning `CommercialCommitmentOutboxPayload`. Runtime reflection (`GetProperties()`), PII fields (`Email`, `Phone`, `Name`, `Notes`), secrets, and client replay tokens (`IdempotencyKey`) are strictly excluded and guarded by automated reflection tests.
- **Disabled-Feature Event Hygiene (`820247635`, `7e16c8289`):** `MaterializeReservationReceivableHandler`, `ApplyReservationCommercialAdjustmentHandler`, and `FinanceContract` gate on `IFeatureChecker` (`Finance.Enabled`) and nullable `IPriceSnapshotFinanceReader?`, preventing shadow Finance receivables and infinite Outbox retry loops when Finance or CatalogPricing is disabled or undeployed.

### 2.4 Unified `IPersonnelDirectoryReader` (`Hrms` Primary + `PartyKernel` Fallback)

In `Core.Application/Abstractions/Personnel/IPersonnelDirectoryReader.cs`, `Core.Application/Services/CompositePersonnelDirectoryReader.cs` (`720767968`), `HrmsPersonnelDirectoryReader.cs`, and `PartyKernelPersonnelDirectoryReader.cs` (`77b8c82f4`):
- Modules register **only** `IPersonnelDirectorySource` (`PersonnelSource.Hrms` gated by `"Hrms.Enabled"`, `PersonnelSource.PartyKernel` always available with `RequiredFeatureFlag = null`), while `Core.Application` registers `TryAddScoped<IPersonnelDirectoryReader, CompositePersonnelDirectoryReader>()`.
- In both monolith multi-tenant mode (`Hrms.Enabled = false` for Tenant B) and split-host mode (`Hrms` absent), `CompositePersonnelDirectoryReader` deterministically dispatches to `Hrms` when deployed and enabled for `tenantId`, falling back to `PartyKernel` (`Party` + `PartyPerson` + optional `IBranchReader?` tenant-ownership check), failing closed if neither exists.
- **Zero-Circularity Invariant:** `Identity`'s `OperationalScopeAccessResolver` consumes `IPersonnelDirectoryReader?` (with `IStaffReader?` fallback) for HR home-branch resolution (`9da663117`), while `PartyKernelPersonnelDirectoryReader.GetAssignedOrganizationUnitIdsForUserAsync` returns `Array.Empty<Guid>()` because `Identity` already evaluates `OperationalScopeGrant(Branch)` directly — eliminating any DI cycle.
- All 8 `Academy` production `IStaffReader` consumers migrated to `IPersonnelDirectoryReader`, keeping `GET api/v1/academy/groups/available-coaches` wire-compatible without adding redundant picker endpoints (KISS/YAGNI). `IStaffReader` remains intact for `Hrms`-internal handlers.

### 2.5 Neutral Packaging, Optional `SportsCore`, `ManualAdjustment` & Sovereign Commercial Workspaces

- **Neutral Editions & Pack Expansion Removal (`d0d26fa18`):** Deleted `FeaturePackExpansion` (zero silent `Venue -> CatalogPricing + Finance` expansion); added neutral `enterprise-core` and `enterprise-commerce` editions under the `"general"` edition category in `EditionSeeder` (seeded `isContactSalesOnly: true`, `isSelfService: false`, `allowTrial: false`, zero unapproved price rows pending founder commercial pricing decision) while preserving all 4 sports editions and Al-Ahly SC UAT.
- **Identity & Horizontal Neutralization (`0c2488cf1`):** Added neutral `organizationAffiliation` / `organizationMemberships` JSON aliases alongside backwards-compatible `clubAffiliation`; closed `AccountFeatureGateEvaluator` fail-open default so disabled modules (`Finance`, `CatalogPricing`, `Hrms`, `SportsCore`, `WorkManagement`, `OrganizationCore`, `PartyKernel`) fail closed on PAT/account capability checks.
- **Optional `SportsCore` in `Venue` & `CRM` (`519e41c4b`, `c9cb11fc8`, `61dae8972`):** Made `ISportsCoreContract?` optional and gated on `SportsCore.Enabled`; disabled sports CRM endpoints fail cleanly with `crm.sportsCapabilityDisabled` while 100% of generic CRM and space-booking workflows operate normally.
- **`IPriceSnapshotCaptureService` (`720767968`, `919c39e29`):** Added `CommercialSnapshotLineKind.ManualAdjustment = 5` (mapped to `InvoiceLineType.Adjustment`), plus trailing optional `BranchId`, `SiteId`, `DepartmentId`, `FacilityResourceProfileId`, `SourceEntityTypeKey`, and `SourceEntityId` on `PriceSnapshotCaptureRequest` and `ConfirmedPriceSnapshotSummary`.
- **Sovereign Commercial Workspaces & `IEntityTypeRegistry` Catalogs (`919c39e29`, `2124ba64d`, `820247635`, `c13af4c50`, `0e5421c9c`):**
  - `CatalogPricingMenuProvider` owns sovereign workspace `"catalog-pricing"` (`/catalog-pricing`, `/catalog-pricing/offerings`, `/catalog-pricing/quotes`, `FeatureFlag: "CatalogPricing.Enabled"`).
  - `FinanceMenuProvider` owns sovereign workspace `"finance"` (`/finance`, `/finance/receivables`, `/finance/payments`, `FeatureFlag: "Finance.Enabled"`).
  - `/venue/money*` and `/venue/pricing` remain active aliases for sports tenants when `Venue.Enabled` and the corresponding commercial feature are active; `APP_ROUTE_MANIFEST` and `PAGE_PERMISSIONS` enforce `requiresTenantContext: true` and 1:1 parity.
  - Added `CatalogPricingEntityTypeCatalog` and `FinanceEntityTypeCatalog` to `IEntityTypeRegistry`.
- **CLI Tooling Alignment (`04ec676`, `74e3623`):** Reconciled `SCRIPE-Dev-Tools` `FE-037` with Tailwind CSS `4.3.5` (permitting valid v4 `nx-*/<alpha>`, `backdrop-blur-xs`, and quarter-step spacing while blocking removed v3 `*-opacity-*`, non-quarter-step multipliers, and unbacked Light-mode `text-white`).

---

## 3. Explicit Scope Freeze Boundaries

Per platform governance, this ADR explicitly **excludes** (and defers to dedicated future architecture tracks):
- SCRIPE Connect / Unified Integrations consolidation, `Plugins`/`Marketplace` module retirement, `ServicePrincipal` auth redesign, `SecretVault` KMS/envelope redesign, Plane-3 Customer Subscriptions/Memberships, Hardware/IoT/Edge gateways, Runtime AI/MCP servers, and generic cross-module Workflow/iPaaS extraction.
- Day-0 security containment findings (`SEC-01..09`) remain isolated in their own containment track and are never mixed into modularity commits.

---

## 4. Consequences

### Positive
- `CatalogPricing`, `Finance`, `CRM`, `Venue`, and `Academy` compose independently in both monolith (per-tenant feature matrix) and split-host (`MODULE_NAME`) topologies with zero cross-module startup locks where business independence applies.
- Non-sports enterprises can run `enterprise-core` or `enterprise-commerce` (`CatalogPricing` + `Finance` without `Venue`, `CRM` without `SportsCore`) with full sovereign UI navigation and zero fake payment statuses.
- `Academy` operates seamlessly with or without `Hrms` via `IPersonnelDirectoryReader`.

### Trade-Offs & Mitigations
- **External ERP Reconciliation Responsibility:** Under `ExternalSettlement`, SCRIPE emits versioned Outbox events (`ReservationCommercialCommitmentCreatedEvent`, `EnrollmentBillingRequestedEvent`) and tracks explicit operator settlement confirmation (`ExternalSettlementReference`), but does not perform live bi-directional ERP ledger sync; mitigated by durable Outbox payloads and explicit `PendingExternalReference` vs `ExternallyConfirmed` states.
- **Commercial Pricing Placeholders Deferred:** `enterprise-core` and `enterprise-commerce` ship contact-sales-only without self-service prices until founder packaging approval is finalized.
