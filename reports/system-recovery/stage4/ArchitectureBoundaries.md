# Architecture Boundary Scan — Stage 4 Cross-Cutting Pass

**Scope:** `SCRIPE-Backend/src/Modules/*` (all 16 modules), `SCRIPE-Backend/src/Core/*` (shared kernel),
`SCRIPE-Backend/src/Host/API` (composition root), `SCRIPE-Backend/tests/*` (secondary).

**Question:** Does any module reach into another module's Domain/Infrastructure directly — via EF
navigation/FK, a project reference, an unqualified `using`, a concrete-type dependency, a DI
registration, or shared mutable static state — instead of going through a plain ID plus a defined
contract? This dimension was not specifically targeted by any Stage 3 per-module audit.

**Method:** Read-only. No source file was edited. Evidence was gathered by (1) an exhaustive,
repo-wide grep/awk cross-reference of every `using` statement and every fully-qualified
`{Module}.(Domain|Application|Infrastructure)` token in `src/Modules` against the module the
containing file physically lives in (3,785 + 20,606 lines mechanically classified, not sampled), (2) a
full dump of every `<ProjectReference>` in all 50 module `.csproj` files plus `src/Core` and
`src/Host`, (3) a full-text extraction of every EF `HasOne`/`HasMany`/`HasForeignKey`/`WithOne`/`WithMany`
call (371 call sites) and every string-based `b.HasOne("...")`/`b.HasMany("...")` relationship baked
into the 16 modules' EF migration snapshots (4,095 lines, the ground-truth compiled EF model, not just
hand-written config classes), cross-referenced the same way, (4) targeted `Read` of every file found by
name `*/CrossModule/*.cs` (the module-local name for the one deliberate cross-module-read pattern in
this codebase) plus their interface declarations and every consumer, (5) a full read of
`Host/API/Extensions/ModuleRegistration.cs` (the sole DI composition root) and a repo-wide grep for who
calls each module's `Add{Module}Module(...)` entrypoint, and (6) a grep for mutable `public`/`internal
static` fields in `src/Core` (the only place visible to every module) plus every consumer. 185 Domain
entity files and 150 `IEntityTypeConfiguration<T>` classes exist across the 16 modules; none needed
individual reading given the project-reference graph in Finding 2 makes a typed cross-module navigation
property a compile error, and the mechanical sweep in Finding 1 independently confirms zero
string/reflection-based escape hatches were used instead.

---

## (a) Verdict table

| # | Area (scope item) | Violations found | Severity | Notes |
|---|---|---|---|---|
| 1 | Cross-module EF navigation / FK (Domain entities + Infrastructure EF config) | **0** | — | Structurally impossible today (see Finding 2) and independently confirmed by direct evidence (Finding 1) |
| 2 | `.csproj` module→module direct references / circular references | **0** | — | 100% clean layered DAG; every module only reaches `Core.*` |
| 3 | Cross-module `using` / fully-qualified internal-type access (Application/Infrastructure) | **0** | — | 8 apparent hits, all inside `///` doc comments, none in executable code |
| 4 | Contract-based vs. concrete-type cross-module reads | **0 concrete-type violations**; 7/7 sampled interactions go through a Core-declared contract resolved via DI | — | 3 distinct, consistently-applied contract patterns identified (reader-adapter, marker-interface+pipeline-behavior, composite fan-out) |
| 5 | Cross-module DI registration / shared mutable static state | **0** | — | Single composition root; only shared mutable static state in `Core` is OpenTelemetry instrumentation, unread by any module |
| I-1 | Informational | — | P3 | `tests/TestCommon/TestCommon.csproj` references `Identity.Domain` + `Entitlements.Domain` directly (test-only, not production code) |
| I-2 | Informational | — | P3 | `IStaffReader` (produced by Hrms) and `IPartyReader` (produced by PartyKernel) are registered in DI but have zero real consumers today — contracts exist, wiring is incomplete (Hrms side already ledger-tracked as F-18; PartyKernel side newly noted here, same shape) |
| I-3 | Informational | — | P3 | The newer `I*Reader` cross-module contracts (`ISiteReader`/`IPartyReader`/`IStaffReader`/`IAdminReader`/`IUserReader`/`IFacilityResourceProfileReader`) have no HTTP-proxy implementation for microservices split-deployment mode, unlike the older `IFeatureChecker`/`IPermissionReader`/`IAdminPermissionCache` (which do: `HttpFeatureChecker`, `HttpPermissionReader`). Monolith mode (the only mode actually used today) is unaffected. |

**Zero P0/P1/P2 findings.** Nothing in this scan requires a fix.

---

## (b) Module dependency graph

### Production code — `.csproj` `<ProjectReference>` graph (exhaustive, all 50 module projects + Core + Host)

Every one of the 16 modules follows the *exact same* three-layer shape with zero exceptions:

```
{Module}.Domain          -> Core.Domain                                   (only)
{Module}.Application     -> {Module}.Domain,        Core.Application      (only)
{Module}.Infrastructure  -> {Module}.Application,    Core.Infrastructure   (only)
```

Core itself is a strict downward chain with no outward references at all:

```
Core.Domain               -> (nothing)
Core.Application          -> Core.Domain
Core.Infrastructure       -> Core.Application
```

`Host/API` (the composition root) is the only project in the repository that references more than one
module — it references all 16 modules' `.Infrastructure` + `.Application` projects plus both
`Core.Application` and `Core.Infrastructure`:

```
                          ┌─────────────────────────────────────────────────────────┐
                          │                      Host / API                          │
                          │  (references all 16 modules' Infrastructure+Application  │
                          │   projects, plus Core.Application + Core.Infrastructure) │
                          └───────────────────────────┬───────────────────────────────┘
                                                        │  (composition root — the only
                                                        │   many-to-many edge in the graph)
        ┌───────────────┬───────────────┬──────────────┼──────────────┬───────────────┬───────────────┐
        ▼               ▼               ▼               ▼              ▼               ▼               ▼
   Analytics      Communication    Compliance      CustomFields   Entitlements   FacilityOperations  Hrms
   Identity       Integrations     Marketplace     Media          OrganizationCore  PartyKernel
   Plugins        ResourceSchedulingBooking          WorkManagement
        │               │               │               │              │               │               │
        └───────────────┴───────────────┴───────────────┴──────────────┴───────────────┴───────────────┘
                                                        │
                                     each module's Infrastructure -> its own Application -> its own Domain
                                                        │
                                                        ▼
                                          Core.Infrastructure -> Core.Application -> Core.Domain
                                        (the ONLY project every module is allowed to, and does, share)
```

Confirmed by grepping every `<ProjectReference Include="...">` line in all 50 module `.csproj` files
(`Analytics.Domain.csproj` … `WorkManagement.Infrastructure.csproj`): **not one module project
references another module's project, directly or transitively, anywhere.** The only shared node is
`Core.*`. Since no module references another, a cycle (which requires at least two modules referencing
each other) is trivially impossible — confirmed by inspection of the full reference list, not merely
inferred.

### Test code (secondary; not production risk)

Per-module `*.Application.Tests` projects follow the same shape as production
(`{Module}.Application`/`.Infrastructure` + `Core.*` + `TestCommon`), with two exceptions worth
recording precisely rather than silently:

- `tests/Core.Application.Tests/Core.Application.Tests.csproj` references **all 16 modules'**
  Application+Infrastructure projects plus `Host/API`. This mirrors the Host composition-root pattern
  (a full-solution test harness, e.g. for the generic `FeatureCheckBehavior` pipeline behavior which
  needs real command types from multiple modules to exercise) and is not a production coupling.
- `tests/TestCommon/TestCommon.csproj` references `Core.Domain`, `Core.Application`,
  **`Identity.Domain`**, and **`Entitlements.Domain`** directly (not `Core`-mediated). `TestCommon` is
  consumed by nearly every other module's test project, so every module's tests transitively depend on
  Identity.Domain + Entitlements.Domain (almost certainly for shared `TenantId`/`UserId`/subscription
  test-fixture builders). This is test-infrastructure-only, has no runtime/production effect, and both
  target projects are leaf `.Domain` projects with zero further dependencies — logged as I-1, not a
  blocking finding.

---

## (c) Detailed findings

### 1. Cross-module EF navigation properties / foreign keys (scope item 1) — 0 found

**Domain-layer navigation properties.** Sampled every `ICollection<T>`/`IReadOnlyCollection<T>`/`List<T>`
navigation-shaped property declared on a Domain entity across all 16 modules (67 hits). Every single one
resolves to an entity type from the *same* module, e.g.:

- `FacilityOperations.Domain/Entities/VenueProfile.cs:25` — `ICollection<Facility> Facilities` (Facility is a FacilityOperations entity)
- `FacilityOperations.Domain/Entities/Facility.cs:25` — `ICollection<FacilityResourceProfile> ResourceProfiles`
- `Identity.Domain/Entities/Tenant.cs:68-74` — `ICollection<Tenant> ChildTenants`, `ICollection<Role> Roles`, `ICollection<AdminRole> AdminRoles`, `ICollection<TenantPermission> TenantPermissions`, `ICollection<UserGroup> UserGroups`, `ICollection<TenantDomain> Domains` — all Identity entities
- `Compliance.Domain/Entities/DataSubjectRequest.cs:67-68` — `ICollection<DsrStatusHistory> StatusHistory`, `ICollection<DsrModuleExecution> ModuleExecutions` — all Compliance entities
- `Integrations.Domain/Entities/ApiKey.cs:62-64` — `ICollection<ApiKeyUsageLog>`, `ICollection<ApiKeyDailyStats>`, `ICollection<ApiKeyScopeChangeLog>` — all Integrations entities

Cross-module references are consistently modeled as a plain `Guid`/`Guid?` id field with an explicit
doc comment, e.g.:

- `Analytics.Domain/Entities/AnalyticsEvent.cs:45-46` — `public Guid? SubjectEntityId { get; set; }` — *"Id of the subject entity in its own module (no cross-module FK)"*
- `FacilityOperations.Domain/Entities/VenueProfile.cs:8` — doc comment: *"`SiteId`, validated via `ISiteReader` — no cross-module FK"*
- `FacilityOperations.Domain/Entities/FacilityResourceProfile.cs:12` — *"`IFacilityResourceProfileReader`"* referenced in the same no-FK context
- `ResourceSchedulingBooking.Domain/Entities/SchedulableResource.cs:11` — *"no FK — validated fail-closed via `IFacilityResourceProfileReader`"*
- `Hrms.Domain/Entities/StaffMember.cs:17-19` — *"never an EF navigation/FK (rule 9). Validated tenant-scoped via IAdminReader/IUserReader before persistence"* (explicitly cites the same rule this scan enforces)
- `PartyKernel.Domain/Entities/Party.cs:16-17` — `Guid? LinkedAdminId`, `Guid? LinkedUserId` (plain ids, validated the same way, see Finding 4)

**Infrastructure-layer EF configuration.** 371 `HasOne(`/`HasMany(`/`HasForeignKey(`/`WithOne(`/`WithMany(`
fluent calls exist across the 16 modules' `*Configuration.cs` files. All use the lambda-property-accessor
form (`builder.HasOne(x => x.Something)`), never an explicit generic type argument
(`grep -n '\.HasOne<[A-Za-z]|\.HasMany<[A-Za-z]'` → 0 matches) — meaning every relationship is anchored
to a property that must physically exist on the entity type the configuration class is generic over, and
that entity type is only ever declared in the same module's Domain project (Finding 2 makes any other
module's Domain project invisible to the compiler). Sampled the first 40 and traced several fully (e.g.
`Compliance.Infrastructure/Persistence/Configurations/RetentionPolicyConfiguration.cs:20-22` →
`RetentionPolicy.RegulationProfile`, both Compliance entities; `Entitlements.Infrastructure/Persistence/
Configurations/CommissionConfigurations.cs:79-81` → `CommissionInvoice.LedgerEntries`, both Entitlements).

**Ground-truth check (independent of hand-written config classes):** EF Core's own generated migration
snapshots (`*ModelSnapshot.cs` / `*.Designer.cs`) spell out every relationship in the *compiled* model as
`b.HasOne("Namespace.Type", "Nav")` string pairs — this is the actual EF model, and does not require a
project reference to construct (a theoretical way to sneak in a cross-module FK without a `.csproj`
change). Extracted all 4,095 such lines across every provider (SqlServer/PostgreSql/Oracle) × every
migration version and classified each by (module owning the snapshot file) vs. (module named in the
entity string). Result: **36 lines reference a different module than the file's own — all 36 reference
`Core.Domain.Entities.*`, never another of the 16 modules.** E.g.
`Communication.Infrastructure/Migrations/SqlServer/SqlServerCommunicationDbContextModelSnapshot.cs:685` —
`b.HasOne("Core.Domain.Entities.SentEmailLog", "SentEmailLog")` (Communication's `DeliveryAttempt` points
at `Core`-owned `SentEmailLog`/`MessageTemplate` — these are shared-kernel entities per
`Core.Application/Features/Email` and `Features/MessageTemplates`, confirmed allowed since `Core` is the
shared kernel every module already depends on) and
`Integrations.Infrastructure/Migrations/SqlServer/SqlServerIntegrationsDbContextModelSnapshot.cs:729` —
`b.HasOne("Core.Domain.Entities.WebhookSubscription", "Subscription")` (`Core.Application/Features/
Webhooks`, same shared-kernel shape). The reverse direction was also checked: `Core.Infrastructure`'s own
migration snapshots were grepped for any `b.HasOne("...")`/`b.HasMany("...")` naming a module namespace —
**0 hits** — Core never reaches down into a module either.

Also checked and ruled out: explicit shadow-entity configuration via
`modelBuilder.Entity("SomeType", ...)` — every occurrence is inside an auto-generated
`*ModelSnapshot.cs`/`*.Designer.cs` file and always names the file's own module (e.g.
`Compliance.Infrastructure/Migrations/SqlServer/SqlServerComplianceDbContextModelSnapshot.cs:25` —
`modelBuilder.Entity("Compliance.Domain.Entities.ComplianceReport", ...)`); raw `FOREIGN KEY` SQL text
anywhere in a `.cs` file — 0 hits (this codebase's migrations use typed `AddForeignKey`/fluent config,
never raw SQL DDL for relationships); and raw-SQL cross-table joins
(`FromSqlRaw`/`ExecuteSqlRawAsync`/etc.) — all 23 hits are confined to `Identity.Infrastructure`
(`Persistence/Seeding/GuardianTriggerSeeder.cs`, `Persistence/Repositories/TenantRepository.cs:265-288`)
and operate exclusively on Identity's own `Tenant`/admin-protection tables (dynamically resolved via
`Context.Model.FindEntityType(typeof(Tenant))`, never a hardcoded foreign table name).

### 2. `.csproj` dependency graph (scope item 2) — 0 found

See §(b) above for the full graph. Verified by reading every `<ProjectReference>` element in all 50
module `.csproj` files plus `Core`'s 3 and `Host/API.csproj`'s 34 (32 module references — 16 modules ×
`.Application`+`.Infrastructure` — plus 2 to `Core.Application`/`Core.Infrastructure`). Zero module→module direct references
of any kind (not even Domain-to-Domain, which some hexagonal-architecture codebases allow for pure
interface/DTO sharing — this codebase doesn't use that escape hatch either; every cross-module contract
instead lives in `Core.Application.Abstractions`, see Finding 4). Zero circular references (structurally
impossible given zero module→module edges exist at all).

### 3. Cross-module `using` / internal-type access (scope item 3) — 0 found in code

Two independent, exhaustive (not sampled) sweeps:

- **`using` statements.** Every line matching `^using (Analytics|Communication|Compliance|CustomFields
  |Entitlements|FacilityOperations|Hrms|Identity|Integrations|Marketplace|Media|OrganizationCore
  |PartyKernel|Plugins|ResourceSchedulingBooking|WorkManagement)\.` inside `src/Modules/**/*.cs` — 3,785
  matches across 1,939 files. Cross-referenced the module named in each `using` against the module the
  file physically lives in (via the `src/Modules/<X>/...` path segment). **0 mismatches, 0 unparseable
  lines.** Every module's Domain/Application/Infrastructure files only ever `using` their own module's
  namespaces (plus `Core.*`/BCL/NuGet, which the pattern doesn't match).
- **Fully-qualified references** (catches inline `Namespace.Type` usage without a `using` directive, and
  reflection-style `typeof(X.Y.Z)`). Every occurrence of `\b(<module>)\.(Domain|Application
  |Infrastructure)\b` anywhere in a `src/Modules/**/*.cs` file's *body* (not just the `using` block) —
  20,606 matches. Cross-referenced the same way. **8 mismatches, all inside `///` XML doc comments, zero
  in executable code:**
  - `FacilityOperations.Infrastructure/CrossModule/FacilityResourceProfileReader.cs:12` — doc comment
    naming `OrganizationCore.Infrastructure.CrossModule.SiteReader` as a design-pattern cross-reference
  - `Entitlements.Infrastructure/Providers/EntitlementsFeatureProvider.cs:13-18` — a doc-comment table
    listing which module owns which `IModuleFeatureProvider` (`Identity.*`, `Compliance.*`, `Plugins.*`,
    `Marketplace.*`, `Communication.*`, `Media.*`)
  - `Entitlements.Application/Queries/Commissions/GetEligibleTenantsForConnect/
    GetEligibleTenantsForConnectQueryHandler.cs:13` — *"to avoid a direct dependency on Identity.Domain —
    correct cross-module pattern"* (the codebase's own audit trail confirming the rule is understood and
    intentionally followed)

  No code reference of this shape exists anywhere; only documentation prose mentioning another module's
  namespace as text. This is also independently guaranteed by Finding 2: since no module's `.csproj`
  references another module's assembly, the compiler could not resolve a genuine fully-qualified
  cross-module type reference even if someone wrote one — so DbContext classes, repository
  implementations, and any other module-internal type are physically unreachable from outside their own
  module today, with no reliance on internal-vs-public visibility modifiers to enforce it.

### 4. Contract-based vs. concrete-type cross-module reads (scope item 4) — sampled 7, all contract-based

Two producer-side folders make the intended pattern explicit: a dedicated `CrossModule/` folder exists
in 5 modules' Infrastructure projects (`FacilityOperations`, `Hrms`, `Identity` ×2, `OrganizationCore`,
`PartyKernel`), and every interface + DTO those folders implement is declared in
`Core.Application/Abstractions/` — **not** in the producing module — so a consumer only ever needs its
existing `Core.Application` reference, never a reference to the producing module:

| Interface (+ DTO) | Declared | Real impl (producing module) | Registered | 
|---|---|---|---|
| `ISiteReader` / `SiteSummary` | `Core.Application/Abstractions/ISiteReader.cs:10,21` | `OrganizationCore.Infrastructure/CrossModule/SiteReader.cs:16` | `OrganizationCore.Infrastructure/DependencyInjection.cs:78` |
| `IFacilityResourceProfileReader` / `FacilityResourceProfileSummary` | `Core.Application/Abstractions/IFacilityResourceProfileReader.cs:14,32` | `FacilityOperations.Infrastructure/CrossModule/FacilityResourceProfileReader.cs:15` | `FacilityOperations.Infrastructure/DependencyInjection.cs:60` |
| `IAdminReader` / `AdminSummary` | `Core.Application/Abstractions/IAdminReader.cs:9,21` | `Identity.Infrastructure/CrossModule/AdminReader.cs:17` | `Identity.Infrastructure/DependencyInjection.cs:83` |
| `IUserReader` / `UserSummary` | `Core.Application/Abstractions/IUserReader.cs:9,20` | `Identity.Infrastructure/CrossModule/UserReader.cs:16` | `Identity.Infrastructure/DependencyInjection.cs:84` |
| `IStaffReader` / `StaffSummary` | `Core.Application/Abstractions/IStaffReader.cs:9,20` | `Hrms.Infrastructure/CrossModule/StaffReader.cs:16` | `Hrms.Infrastructure/DependencyInjection.cs:58` |
| `IPartyReader` / `PartySummary` | `Core.Application/Abstractions/IPartyReader.cs:9,20` | `PartyKernel.Infrastructure/CrossModule/PartyReader.cs:16` | `PartyKernel.Infrastructure/DependencyInjection.cs:75` |

Each implementation follows an identical, deliberate defense-in-depth shape (own doc comment cites the
pattern by name), e.g. `StaffReader.GetByIdAsync` (`Hrms.Infrastructure/CrossModule/StaffReader.cs:25-38`):
loads via the module's own tenant-filtered repository, then explicitly re-checks
`staff.TenantId != tenantId` and returns an identical `NotFound` for "doesn't exist" vs. "exists in
another tenant" — "never let a foreign reference be distinguishable from an absent one."

**Seven concrete, independently-traced cross-module interactions** (exceeds the requested minimum of 5;
includes all three the task named by name):

1. **FacilityOperations reads OrganizationCore** — `CreateVenueProfileCommandHandler.cs:18,26` injects
   `ISiteReader` to validate a caller-supplied `SiteId` before creating a `VenueProfile`.
2. **ResourceSchedulingBooking reads FacilityOperations** —
   `CreateSchedulableResourceCommandHandler.cs:19,28`, `PublishSchedulableResourceCommandHandler.cs:24,32`,
   and `GetSchedulableResourcePublicationChecklistQueryHandler.cs:15,22` all inject
   `IFacilityResourceProfileReader` to validate/inspect a `FacilityResourceProfileId`.
3. **PartyKernel reads Identity** — `CreatePartyCommandHandler.cs:20-31` and
   `UpdatePartyCommandHandler.cs:19-28` inject both `IAdminReader` and `IUserReader` to validate
   `LinkedAdminId`/`LinkedUserId` before persisting a `Party`.
4. **Hrms reads Identity** — `CreateStaffMemberCommandHandler.cs:20-31` and
   `UpdateStaffMemberCommandHandler.cs:19-28` inject the same `IAdminReader`/`IUserReader` pair (comment
   at line 63/60 explicitly notes it reuses "the same read-only IAdminReader/IUserReader adapters
   PartyKernel already uses"). **Hrms does *not* read PartyKernel data** — despite the task's premise —
   the two modules independently validate their own `Linked*` id pairs against Identity in parallel; no
   Hrms file references PartyKernel and no PartyKernel file references Hrms anywhere in the codebase
   (confirmed by direct grep, only comments cross-reference the *pattern*, e.g.
   `Hrms.Domain/Entities/StaffMember.cs:18-19` — *"see PartyKernel's LinkedAdminId/LinkedUserId under
   F-18b for the identical pattern"*).
5. **Entitlements reads Identity** — `CreateUserSubscriptionCommandHandler.cs:24,33` injects `IUserReader`
   (comment at line 75: *"reference directly. Validated via the read-only IUserReader adapter"*).
6. **Marketplace reads Entitlements** — via a third, distinct mechanism, not the reader-adapter pattern:
   `Marketplace.Application/Commands/ProcessPayoutCommand.cs:20-22` and 4 other commands in
   `MarketplaceCommands.cs` implement the marker interface `IRequireFeature`
   (`Core.Application/Abstractions/IRequireFeature.cs:16`, e.g. `RequiredFeatureName => "Marketplace.Enabled"`).
   A generic MediatR pipeline behavior, `Core.Application/Behaviors/FeatureCheckBehavior.cs:19-111`,
   intercepts *every* command implementing that marker and calls `IFeatureChecker.IsEnabledAsync`
   (`Core.Application/Abstractions/IFeatureChecker.cs:13`) before the handler ever runs. The only real
   implementation is `Entitlements.Infrastructure/Services/FeatureChecker.cs:20`, registered at
   `Entitlements.Infrastructure/DependencyInjection.cs:151`; a `NoOpFeatureChecker`
   (`Core.Infrastructure/Features/NoOpFeatureChecker.cs:10`, registered at
   `Core.Infrastructure/DependencyInjection.cs:161`) is the default when Entitlements isn't deployed.
   **`Marketplace.Application` contains zero references to Entitlements of any kind** — the coupling is
   entirely mediated by Core's pipeline, one level more decoupled than the reader-adapter pattern (13
   other modules use the identical `IFeatureChecker` mechanism directly via constructor injection instead
   of the marker-interface form, e.g. `FacilityOperations.Application/Commands/
   CreateFacilityCommandHandler.cs:19,29`, `OrganizationCore.Application/Commands/
   CreateTeamCommandHandler.cs:23,32`, `CustomFields.Application/Commands/
   CreateCustomFieldCommandHandler.cs:27,36`).
7. **Compliance reads across (potentially) every module for its data inventory** — two separate,
   independently-verified mechanisms answer this, both zero-coupling:
   - **Live DSR export/anonymize/restrict**: `Compliance.Infrastructure/BackgroundJobs/
     DsrExecutionJob.cs:12,19-21` resolves `IEnumerable<IUserDataProvider>`,
     `IEnumerable<IUserDataAnonymizer>`, `IEnumerable<IUserDataRestrictor>` (all three declared in
     `Core.Application/Abstractions/Compliance/`) and fans a DSR out to *every registered* implementation
     — a composite pattern, not a direct call to any specific module. Today exactly **two** modules
     register an implementation: Compliance itself
     (`Compliance.Infrastructure/DependencyInjection.cs:87-88` →
     `ComplianceUserDataProvider`/`ComplianceUserDataAnonymizer`) and Identity
     (`Identity.Infrastructure/DependencyInjection.cs:323,325,327` →
     `IdentityUserDataProvider`/`IdentityUserDataAnonymizer`/`IdentityUserDataRestrictor`). No boundary
     violation — but worth recording as context: the other 14 modules hold no registered provider, so a
     DSR export today would not include their PII even if they store any (a coverage/completeness gap,
     not an architecture-boundary one — out of this scan's scope, not re-litigated here).
   - **The "Data Inventory" catalog feature** (the literal UI feature named "data inventory") is a
     different mechanism again: `Compliance.Infrastructure/Persistence/Seeding/
     DataInventorySeeder.cs:14-20` seeds a `DataInventoryItem` table where `ModuleName`/`EntityName`/
     `FieldName` are **plain string columns** (e.g. `ModuleName = "Identity", EntityName = "User",
     FieldName = "Email"`), hand-curated seed data with no code/type coupling to any other module
     whatsoever — a descriptive registry, not a live query.

**Same self-registering composite pattern used two more places**, confirming this is a deliberate,
repo-wide convention rather than a one-off: `Core.Application/Abstractions/Seeding/IModuleFeatureProvider
.cs` / `IModuleMenuProvider.cs` / `IModulePermissionProvider.cs` are each implemented once per module
(e.g. `Analytics.Infrastructure/Providers/{Analytics}{Feature,Menu,Permission}Provider.cs`,
repeated for all 16 modules — 47 provider files found (16 Menu + 16 Permission, one pair per module, plus
15 Feature providers: one per module for 14 of the 16 — `FacilityOperations` and
`ResourceSchedulingBooking` have no `FeatureProvider` of their own, their "Venue.*"-namespaced feature
keys, e.g. `"Venue.MaxFacilities"` checked at `FacilityOperations.Application/Commands/
CreateFacilityCommandHandler.cs:89`, are instead declared by
`Entitlements.Infrastructure/Providers/SportsOperationsPacksFeatureProvider.cs` — plus Entitlements' own
regular `EntitlementsFeatureProvider.cs`, the 15th), discovered generically via DI fan-out for
feature-catalog/menu/permission seeding — no module ever names another module's provider class.

### 5. Cross-module DI registration / shared mutable static state (scope item 5) — 0 found

**DI registration.** Every module's `Infrastructure/DependencyInjection.cs` calls its own
`Add{Module}Application()` and nothing else's (16/16 confirmed, e.g.
`FacilityOperations.Infrastructure/DependencyInjection.cs:37` — `services.AddFacilityOperationsApplication();`).
Each module's outer entrypoint, `Add{Module}Module(...)`, is called from exactly **one** place in the
entire repository — `Host/API/Extensions/ModuleRegistration.cs:64-159` — one `if (isMonolith ||
moduleName.Equals("X"...)) { ... builder.Services.AddXModule(...); }` block per module, gated by a
`MODULE_NAME` environment variable that supports both monolith (all modules) and single-module
server-role deployment. Confirmed by grepping every call site of all 16 `Add*Module(` methods
repo-wide — **all 16 calls live in this one file, zero elsewhere.** No module registers a service into
another module's `IServiceCollection`/scope; the only many-to-one DI wiring is Host's own composition
root, which is the intended shape.

**Shared mutable static state.** Grepped `src/Core` (the only project every module can see) for
`public`/`internal static` fields/properties that aren't `readonly`/methods. The only real hits are in
`Core.Infrastructure/Observability/ScripeDiagnostics.cs:67-105` — a `static ActivitySource`, `static
Meter`, and several `static Counter<T>`/`Histogram<T>`/`UpDownCounter<T>` fields (`RequestCount`,
`RequestDuration`, `ErrorCount`, `AuthFailureCount`, `ActiveSignalRConnections`,
`MediatorRequestCount`, `MediatorRequestDuration`). Traced every consumer: all usage is confined to
`Core.Infrastructure/Observability/ObservabilityMiddleware.cs:39-111`,
`Core.Infrastructure/Observability/ObservabilityConfiguration.cs`, and
`Host/API/Middleware/CorrelationIdMiddleware.cs:39` — generic, per-HTTP-request OpenTelemetry
instrumentation (request count/duration/error/auth-failure counters tagged with a module name resolved
from the route, not module-specific business logic). **Grepped all 16 modules for any reference to
`ScripeDiagnostics` — zero matches.** No module reads or writes this state; it is not a cross-module
channel, just standard ASP.NET middleware-level metrics (the `MediatorRequestCount`/
`MediatorRequestDuration`/`ActiveSignalRConnections` counters are themselves currently dead — declared
and never `.Add()`/`.Record()`-ed anywhere — a minor completeness gap, not a boundary concern, noted only
in passing).

No other static-state channel (static caches, static dictionaries, `[ThreadStatic]`/`AsyncLocal` used
for cross-module data as opposed to ambient per-request context) was found in `Core`.

---

## (d) Final verdict

# PASS

Zero blocking findings. Across all five scope items — cross-module EF navigation/FK, `.csproj`
dependency direction and cycles, cross-module `using`/internal-type access, contract-vs-concrete-type
cross-module reads, and cross-module DI/shared static state — this codebase's 16 modules are cleanly
isolated. The `.csproj` graph alone (Finding 2) makes most of the other violation classes structurally
impossible at compile time (no module can even name another module's types), and the direct-evidence
sweeps (Findings 1, 3, 5) independently confirm no string-based, reflection-based, or raw-SQL escape
hatch was used to bypass that structural guarantee anywhere. Where modules do need each other's data
(Finding 4), the codebase consistently uses one of three well-factored, Core-mediated patterns — a
reader-adapter contract, a marker-interface-plus-pipeline-behavior, or a composite `IEnumerable<T>`
fan-out — never a direct project reference or concrete-type dependency, and every producing module
self-registers its own implementation against a Core-declared interface rather than being reached into
from outside.

**Overall dependency-graph shape: clean layered (strict DAG, Core as the sole shared root, Host as the
sole composition root — no module-to-module edges exist anywhere in production code).**

This is a genuinely different outcome from most other Stage 3/4 dimensions in this recovery effort,
which found real, evidence-based P0–P2 issues in nearly every module — this dimension has none. The
three P3/informational notes above (test-only `TestCommon` coupling, two unused-but-correctly-shaped
reader contracts, no HTTP-proxy variant yet for the newer readers) do not block this verdict and require
no action; I-2 is already partially tracked as Hrms F-18 in the master ledger.
