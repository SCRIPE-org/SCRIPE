# Custom Fields Phase 5 — Catalog Expansion — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Register 11 entity types across 4 modules that have zero entries in the cross-module entity-type registry today (Identity, FacilityOperations, ResourceSchedulingBooking, WorkManagement), so custom fields can eventually reach them the same way Phase 3/4 reached PartyKernel/Hrms/OrganizationCore.

**Scope, decided this session** (enterprise-precedent research — Salesforce/Dynamics — applied to SCRIPE's actual entity list, confirmed with the user):
- Identity: `Admin`, `User`, `Tenant` — real business/account records, not auth machinery. Excluded: everything session/token/credential-shaped (`RefreshToken`, `OtpCode`, etc.), every junction table, `Role`/`Permission` definitions, audit logs, platform/UI config.
- FacilityOperations: `VenueProfile`, `Facility`, `FacilityResourceProfile`.
- ResourceSchedulingBooking: `SchedulableResource`, `Reservation`, `Blackout`, `MaintenanceBlock`. Excluded: `BookingRequest`/`BookingHold` (both self-documented as satellite tables of `Reservation`, not independent records), calendar/pattern definitions, capacity ledger/accounting, audit trail, idempotency records.
- WorkManagement: `WorkItem` (the only entity in the module — also the precedent this whole capability's architecture was modeled on).

**This phase does NOT wire `entityTypeKey` onto any frontend screen** — no frontend screens exist yet for most of these entities. It only makes the backend registry-and-existence-check machinery correct and complete, so a future screen (or Phase 6's generator) can set `entityTypeKey` and have it just work, the same guarantee Phase 3/4 already give PartyKernel/Hrms/OrganizationCore.

**Architecture:** Each module ships its own `{Module}EntityTypeCatalog : IEntityTypeCatalog` and `{Module}EntityExistenceChecker : IEntityExistenceChecker`, explicitly registered in that module's own `Application/DependencyInjection.cs` — **not** auto-discovered by assembly scanning (confirmed: `EntityTypeCatalogInitializer` only iterates whatever was explicitly registered into DI as `IEntityTypeCatalog`; `CoreEntityTypeCatalog.cs:13-16` documents this is the intended per-module pattern). This exactly mirrors the already-working `PartyKernelEntityExistenceChecker`/`HrmsEntityExistenceChecker`/`OrganizationCoreEntityExistenceChecker` pattern — no new architecture, pure application of an established one.

**Tech Stack:** .NET backend only. No frontend changes this phase.

## Global Constraints

- No cross-module EF navigation/FK. Each new checker only touches its own module's repositories.
- `IEntityExistenceChecker.ExistsAsync`'s `tenantId` parameter is accepted for interface conformance but not manually compared in any arm — the ambient EF global tenant query filter (`BaseDbContext.ApplyTenantFilters`, reflection-based on any `TenantId`-named property, confirmed to apply regardless of whether the entity implements `ITenantAwareEntity`) already does the real enforcement for every entity in scope except `Tenant` itself (see Task 5 — `Tenant` has no `TenantId` property at all; its existence check is structurally global, not tenant-scoped, and must be implemented and commented as such, not by copying the other arms' rationale).
- `permissionResource` passed to `registry.Register(...)` must be non-empty — the registry throws `ArgumentException` at startup otherwise (`EntityTypeRegistry.cs:18-26`). Every value used in this plan is either a real, already-verified-in-use resource string (cross-checked against each module's `IModulePermissionProvider` and its controllers' `[PermissionRequired]` attributes) or, for `Blackout`/`MaintenanceBlock` only, a new one added to the provider as part of Task 3 — never invented and left unregistered.
- `tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs`'s `AllCheckers()` method is a **hard-coded literal list**, not reflection-based. Adding a new catalog/checker to a module is necessary but not sufficient — that test file itself must be edited (Task 6) or its two key tests will fail the moment this phase's catalogs register their keys. Do not skip Task 6 assuming the test auto-discovers anything.
- This test project is skipped by `scripe test backend`'s CLI wrapper whenever Docker is unavailable (a path-based filter, not specific to which tests need a real database — confirmed in an earlier session). These 4 new completeness-test cases can be written and statically verified by careful reading, matching how Phase 1's equivalent addition was handled, but should be **actually executed** with Docker running before this phase is considered fully verified — note this explicitly in the final report, don't claim full verification without it.
- Commit messages: no Claude/Anthropic references, no `Co-Authored-By` with an AI tool name.
- Use the `scripe` CLI for build — never raw `dotnet`.

---

### Task 1: WorkManagement — catalog, checker, DI (simplest module, sets the pattern)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Application/WorkManagementEntityTypeCatalog.cs`
- Create: `SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Application/Services/WorkManagementEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Application/DependencyInjection.cs`
- Test: `SCRIPE-Backend/tests/WorkManagement.Application.Tests/WorkManagementEntityTypeCatalogTests.cs` (new)

**Interfaces:**
- Consumes: `IEntityTypeRegistry`/`IEntityTypeCatalog` (`Core.Application.Abstractions`), `IEntityExistenceChecker` (`Core.Application.Abstractions`), `IWorkItemRepository` (`WorkManagement.Domain.Interfaces`, confirmed this session at `WorkManagement.Domain/Interfaces/IWorkItemRepository.cs` — extends `IRepository<WorkItem, Guid>`, which provides `GetByIdAsync(Guid, CancellationToken)` via the shared `IReadRepository<TEntity,TId>` base).
- Produces: entity-type key `"workmanagement.work-item"` — no collision with any of the 20 existing keys (all use the same `{module-lowercase}.{entity}` convention, e.g. `"hrms.staff-member"`).

- [ ] **Step 1: Write the catalog**

```csharp
using Core.Application.Abstractions;

namespace WorkManagement.Application;

/// <summary>
/// Registers WorkManagement's one entity type. Ships its own catalog per the
/// pattern CoreEntityTypeCatalog.cs documents for modules beyond the
/// foundational three (OrganizationCore/PartyKernel/Hrms).
/// </summary>
public sealed class WorkManagementEntityTypeCatalog : IEntityTypeCatalog
{
    public void Register(IEntityTypeRegistry registry)
    {
        registry.Register("workmanagement.work-item", "WorkManagement", "Work Item", "بند العمل", "work-items");
    }
}
```

(`"work-items"` confirmed against `WorkManagementPermissionProvider.cs:26-65` and `WorkItemsController.cs` `[PermissionRequired]` attributes — this session's research, not guessed.)

- [ ] **Step 2: Write the checker**:

```csharp
using Core.Application.Abstractions;
using WorkManagement.Domain.Interfaces;

namespace WorkManagement.Application.Services;

/// <summary>
/// Tenant scoping is handled by the repository's underlying DbContext
/// (automatic EF query filter on WorkItem.TenantId, same as every other read
/// in this module) -- the explicit tenantId parameter is accepted for
/// interface consistency but the ambient filter already does the real
/// enforcement. Same pattern as PartyKernelEntityExistenceChecker.
/// </summary>
public sealed class WorkManagementEntityExistenceChecker(
    IWorkItemRepository workItems
) : IEntityExistenceChecker
{
    public IReadOnlyList<string> HandledKeys { get; } = ["workmanagement.work-item"];

    public async Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)
    {
        return entityTypeKey switch
        {
            "workmanagement.work-item" => await workItems.GetByIdAsync(entityId, ct) is not null,
            _ => false,
        };
    }
}
```

- [ ] **Step 3: Register both in DI**

In `WorkManagement.Application/DependencyInjection.cs`, inside `AddWorkManagementApplication()`, add:

```csharp
services.AddSingleton<IEntityTypeCatalog, WorkManagementEntityTypeCatalog>();
services.AddScoped<IEntityExistenceChecker, WorkManagementEntityExistenceChecker>();
```

(Matches the exact registration lifetime split already used elsewhere: catalogs are `AddSingleton`, checkers are `AddScoped` — confirmed at `Core.Application/DependencyInjection.cs:225-226` and `PartyKernel.Application/DependencyInjection.cs:26` respectively.)

- [ ] **Step 4: Write a test confirming registration + the completeness-relevant properties**

```csharp
using Core.Application.Abstractions;
using Microsoft.Extensions.DependencyInjection;
using WorkManagement.Application.Services;
using Xunit;

namespace WorkManagement.Application.Tests;

public class WorkManagementEntityTypeCatalogTests
{
    [Fact]
    public void Register_AddsWorkItem_WithNonEmptyPermissionResource()
    {
        var services = new ServiceCollection();
        services.AddSingleton<IEntityTypeRegistry, Core.Application.Services.EntityTypeRegistry>();
        var provider = services.BuildServiceProvider();
        var registry = provider.GetRequiredService<IEntityTypeRegistry>();

        new WorkManagementEntityTypeCatalog().Register(registry);

        var item = registry.Get("workmanagement.work-item");
        Assert.NotNull(item);
        Assert.Equal("WorkManagement", item!.OwningModule);
        Assert.False(string.IsNullOrWhiteSpace(item.PermissionResource));
    }

    [Fact]
    public void HandledKeys_MatchesCatalogRegistration()
    {
        var checker = new WorkManagementEntityExistenceChecker(null!);
        Assert.Equal(["workmanagement.work-item"], checker.HandledKeys);
    }
}
```

(If `IEntityTypeRegistry` does not expose a public `Get(string)` lookup — confirm by reading `IEntityTypeRegistry.cs` in full, which Task 1's implementer should already be doing — adjust to whatever query surface actually exists, e.g. `GetAll().Single(t => t.Key == "...")`.)

- [ ] **Step 5: Run the test**

Run: `scripe test backend` filtered to `WorkManagement.Application.Tests` if the CLI supports a project filter, or run the whole suite and confirm this test passes among the results (Docker not required for this specific test — it's pure DI/registry, no database).

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/WorkManagement
git commit -m "feat(work-management): register WorkItem in the cross-module entity-type registry"
```

---

### Task 2: FacilityOperations — catalog, checker, DI (3 entities)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/FacilityOperations/FacilityOperations.Application/FacilityOperationsEntityTypeCatalog.cs`
- Create: `SCRIPE-Backend/src/Modules/FacilityOperations/FacilityOperations.Application/Services/FacilityOperationsEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/FacilityOperations/FacilityOperations.Application/DependencyInjection.cs`
- Test: `SCRIPE-Backend/tests/FacilityOperations.Application.Tests/FacilityOperationsEntityTypeCatalogTests.cs` (new)

**Interfaces:**
- Consumes: `IVenueProfileRepository`, `IFacilityRepository`, `IFacilityResourceProfileRepository` — all confirmed this session at `FacilityOperations.Domain/Interfaces/`, each extending `IRepository<TEntity, Guid>` (provides `GetByIdAsync`).
- Produces: keys `"facilityoperations.venue-profile"`, `"facilityoperations.facility"`, `"facilityoperations.facility-resource-profile"`.

- [ ] **Step 1: Write the catalog**

```csharp
using Core.Application.Abstractions;

namespace FacilityOperations.Application;

public sealed class FacilityOperationsEntityTypeCatalog : IEntityTypeCatalog
{
    public void Register(IEntityTypeRegistry registry)
    {
        registry.Register("facilityoperations.venue-profile", "FacilityOperations", "Venue Profile", "الملف التشغيلي للمنشأة", "venue-profiles");
        registry.Register("facilityoperations.facility", "FacilityOperations", "Facility", "المرفق", "facilities");
        registry.Register("facilityoperations.facility-resource-profile", "FacilityOperations", "Facility Resource Profile", "ملف مورد المرفق", "facility-resource-profiles");
    }
}
```

(All three resource strings confirmed this session against `FacilityOperationsPermissionProvider.cs` — whose own doc comment literally lists `OWNED RESOURCES: venue-profiles, facilities, facility-resource-profiles` — and each entity's own controller.)

- [ ] **Step 2: Write the checker**:

```csharp
using Core.Application.Abstractions;
using FacilityOperations.Domain.Interfaces;

namespace FacilityOperations.Application.Services;

/// <summary>
/// Tenant scoping is handled by each repository's underlying DbContext
/// (automatic EF query filter on the entity's own TenantId column) -- the
/// explicit tenantId parameter is accepted for interface consistency but the
/// ambient filter already does the real enforcement.
/// </summary>
public sealed class FacilityOperationsEntityExistenceChecker(
    IVenueProfileRepository venueProfiles,
    IFacilityRepository facilities,
    IFacilityResourceProfileRepository facilityResourceProfiles
) : IEntityExistenceChecker
{
    public IReadOnlyList<string> HandledKeys { get; } =
    [
        "facilityoperations.venue-profile",
        "facilityoperations.facility",
        "facilityoperations.facility-resource-profile",
    ];

    public async Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)
    {
        return entityTypeKey switch
        {
            "facilityoperations.venue-profile" => await venueProfiles.GetByIdAsync(entityId, ct) is not null,
            "facilityoperations.facility" => await facilities.GetByIdAsync(entityId, ct) is not null,
            "facilityoperations.facility-resource-profile" => await facilityResourceProfiles.GetByIdAsync(entityId, ct) is not null,
            _ => false,
        };
    }
}
```

- [ ] **Step 3: Register both in DI** — in `FacilityOperations.Application/DependencyInjection.cs`'s `AddFacilityOperationsApplication()`:

```csharp
services.AddSingleton<IEntityTypeCatalog, FacilityOperationsEntityTypeCatalog>();
services.AddScoped<IEntityExistenceChecker, FacilityOperationsEntityExistenceChecker>();
```

- [ ] **Step 4: Write the test**, same shape as Task 1 Step 4, asserting all 3 keys resolve with `OwningModule == "FacilityOperations"` and non-empty `PermissionResource`, and `HandledKeys` matches all 3.

- [ ] **Step 5: Run the test.** Same as Task 1 Step 5.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/FacilityOperations
git commit -m "feat(facility-operations): register VenueProfile, Facility, FacilityResourceProfile in the entity-type registry"
```

---

### Task 3: ResourceSchedulingBooking — add missing permission resources for Blackout and MaintenanceBlock

**This is real, additional scope, not a registry-only task — do this before Task 4, which depends on it.**

`Blackout` and `MaintenanceBlock` are fully-modeled domain entities (repository + EF configuration exist) with **zero HTTP surface and zero permission resource today** — confirmed by an exhaustive grep of `ResourceSchedulingBookingPermissionProvider.cs` and the controllers directory; neither string appears anywhere. Rather than pointing their `PermissionResource` at an unrelated existing resource (which would let anyone with, say, `schedulable-resources.view` also see Blackout/MaintenanceBlock custom-field values with no Blackout-specific grant), this task adds the two resources properly.

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Infrastructure/Providers/ResourceSchedulingBookingPermissionProvider.cs`
- Test: extend whatever existing test file covers this provider's `GetPermissions()` output (locate via `SCRIPE-Backend/tests/ResourceSchedulingBooking.*.Tests/` — search for an existing test asserting permission counts/resources for this provider before adding a new file)

**Interfaces:**
- Produces: `PermissionDefinition` entries for resource `blackouts` (actions: `view`, `create`, `update`, `delete`) and `maintenance-blocks` (same four actions) — matching the action set every other resource in this provider uses (confirm by reading the existing `schedulable-resources`/`reservations` blocks in the same file for the exact `PermissionDefinition` field values expected — `DescriptionEn`/`DescriptionAr`/`NameEn`/`NameAr`/`Category` conventions).

- [ ] **Step 1: Read the existing provider file in full**, specifically the `schedulable-resources` block (lines 27-66 per this session's research), to copy its exact structure, category naming, and bilingual description/name conventions.

- [ ] **Step 2: Add the two new permission blocks**, following that exact structure. Do not invent a different shape — match the file's own established pattern for a straightforward CRUD resource (note: `reservations` was cited as having an unusual `create`/`view`-only shape with an explanatory comment for why `update`/`delete` are absent — `Blackout`/`MaintenanceBlock` are ordinary operational records with no such constraint, so follow the `schedulable-resources` four-action shape, not the `reservations` two-action shape).

- [ ] **Step 3: Update or add the provider's test** to assert the new resources appear in `GetPermissions()` with the expected action set.

- [ ] **Step 4: Run the test.** `scripe test backend`, confirm the provider test passes and no existing permission-count assertion elsewhere in the suite broke (a provider's total permission count is sometimes asserted in a cross-cutting test — check `AllModulesFeatureEnforcementCatalogParityTests`-style tests, mentioned in this session's earlier work, for anything that hard-codes a total count that would need updating).

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Infrastructure/Providers
git commit -m "feat(resource-scheduling-booking): add blackouts and maintenance-blocks permission resources"
```

---

### Task 4: ResourceSchedulingBooking — catalog, checker, DI (4 entities, depends on Task 3)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Application/ResourceSchedulingBookingEntityTypeCatalog.cs`
- Create: `SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Application/Services/ResourceSchedulingBookingEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Application/DependencyInjection.cs`
- Test: `SCRIPE-Backend/tests/ResourceSchedulingBooking.Application.Tests/ResourceSchedulingBookingEntityTypeCatalogTests.cs` (new)

**Interfaces:**
- Consumes: `blackouts`/`maintenance-blocks` permission resources from Task 3 (must be committed and real before this task's `Register(...)` calls for those two keys are valid — this task cannot start until Task 3 is done). `ISchedulableResourceRepository`, `IReservationRepository`, `IBlackoutRepository`, `IMaintenanceBlockRepository` — all confirmed this session at `ResourceSchedulingBooking.Domain/Interfaces/`, each extending `IRepository<TEntity, Guid>`.
- Produces: keys `"resourceschedulingbooking.schedulable-resource"`, `"resourceschedulingbooking.reservation"`, `"resourceschedulingbooking.blackout"`, `"resourceschedulingbooking.maintenance-block"`.

- [ ] **Step 1: Write the catalog**

```csharp
using Core.Application.Abstractions;

namespace ResourceSchedulingBooking.Application;

public sealed class ResourceSchedulingBookingEntityTypeCatalog : IEntityTypeCatalog
{
    public void Register(IEntityTypeRegistry registry)
    {
        registry.Register("resourceschedulingbooking.schedulable-resource", "ResourceSchedulingBooking", "Schedulable Resource", "المورد القابل للجدولة", "schedulable-resources");
        registry.Register("resourceschedulingbooking.reservation", "ResourceSchedulingBooking", "Reservation", "الحجز", "reservations");
        registry.Register("resourceschedulingbooking.blackout", "ResourceSchedulingBooking", "Blackout", "فترة الإغلاق", "blackouts");
        registry.Register("resourceschedulingbooking.maintenance-block", "ResourceSchedulingBooking", "Maintenance Block", "فترة الصيانة", "maintenance-blocks");
    }
}
```

- [ ] **Step 2: Write the checker**:

```csharp
using Core.Application.Abstractions;
using ResourceSchedulingBooking.Domain.Interfaces;

namespace ResourceSchedulingBooking.Application.Services;

public sealed class ResourceSchedulingBookingEntityExistenceChecker(
    ISchedulableResourceRepository schedulableResources,
    IReservationRepository reservations,
    IBlackoutRepository blackouts,
    IMaintenanceBlockRepository maintenanceBlocks
) : IEntityExistenceChecker
{
    public IReadOnlyList<string> HandledKeys { get; } =
    [
        "resourceschedulingbooking.schedulable-resource",
        "resourceschedulingbooking.reservation",
        "resourceschedulingbooking.blackout",
        "resourceschedulingbooking.maintenance-block",
    ];

    public async Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)
    {
        return entityTypeKey switch
        {
            "resourceschedulingbooking.schedulable-resource" => await schedulableResources.GetByIdAsync(entityId, ct) is not null,
            "resourceschedulingbooking.reservation" => await reservations.GetByIdAsync(entityId, ct) is not null,
            "resourceschedulingbooking.blackout" => await blackouts.GetByIdAsync(entityId, ct) is not null,
            "resourceschedulingbooking.maintenance-block" => await maintenanceBlocks.GetByIdAsync(entityId, ct) is not null,
            _ => false,
        };
    }
}
```

- [ ] **Step 3: Register both in DI** — `ResourceSchedulingBooking.Application/DependencyInjection.cs`'s `AddResourceSchedulingBookingApplication()`:

```csharp
services.AddSingleton<IEntityTypeCatalog, ResourceSchedulingBookingEntityTypeCatalog>();
services.AddScoped<IEntityExistenceChecker, ResourceSchedulingBookingEntityExistenceChecker>();
```

- [ ] **Step 4: Write the test**, same shape as Task 1, asserting all 4 keys.

- [ ] **Step 5: Run the test.**

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Application
git commit -m "feat(resource-scheduling-booking): register SchedulableResource, Reservation, Blackout, MaintenanceBlock in the entity-type registry"
```

---

### Task 5: Identity — catalog, checker, DI (3 entities, including Tenant's special no-filter case)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/Identity/Identity.Application/IdentityEntityTypeCatalog.cs`
- Create: `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Identity/Identity.Application/DependencyInjection.cs`
- Test: `SCRIPE-Backend/tests/Identity.Application.Tests/IdentityEntityTypeCatalogTests.cs` (new)

**Interfaces:**
- Consumes: `IAdminRepository`, `IUserRepository`, `ITenantRepository` — all confirmed this session at `Identity.Domain/Interfaces/`, each extending `IRepository<TEntity, Guid>`.
- Produces: keys `"identity.admin"`, `"identity.user"`, `"identity.tenant"`.

**Important — `Admin`/`User` have `TenantId` but do not implement `ITenantAwareEntity`; this does not matter.** The ambient EF tenant filter (`BaseDbContext.ApplyTenantFilters`) is purely reflection-based on the property name `TenantId`, not on any marker interface — confirmed this session by reading the filter's implementation and a domain-layer comment that states this explicitly. `IdentityDbContext.OnModelCreating` already calls `ApplyTenantFilters`. So `Admin` and `User` follow the exact same "just call `GetByIdAsync`, ignore the explicit `tenantId` parameter" pattern as every other checker in this plan — no special-casing needed for those two.

**`Tenant` is genuinely different — it has no `TenantId` property at all.** No query filter is ever installed on the `Tenant` DbSet (the reflection loop finds nothing to filter on). A `Tenant` row is not scoped to another tenant; only `ParentTenantId`/`HierarchyPath` exist for its own internal hierarchy. Implement this arm identically in form (`await tenants.GetByIdAsync(entityId, ct) is not null`) but comment it differently — do not claim "the ambient filter handles it," since for this one key there is no ambient filter at all; the lookup is structurally global by the nature of what a Tenant row is.

- [ ] **Step 1: Write the catalog**

```csharp
using Core.Application.Abstractions;

namespace Identity.Application;

public sealed class IdentityEntityTypeCatalog : IEntityTypeCatalog
{
    public void Register(IEntityTypeRegistry registry)
    {
        registry.Register("identity.admin", "Identity", "Admin", "المسؤول", "admins");
        registry.Register("identity.user", "Identity", "User", "المستخدم", "users");
        registry.Register("identity.tenant", "Identity", "Tenant", "المستأجر", "tenants");
    }
}
```

- [ ] **Step 2: Write the checker**, with the `Tenant` arm's distinct comment:

```csharp
using Core.Application.Abstractions;
using Identity.Domain.Interfaces;

namespace Identity.Application.Services;

public sealed class IdentityEntityExistenceChecker(
    IAdminRepository admins,
    IUserRepository users,
    ITenantRepository tenants
) : IEntityExistenceChecker
{
    public IReadOnlyList<string> HandledKeys { get; } = ["identity.admin", "identity.user", "identity.tenant"];

    public async Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)
    {
        return entityTypeKey switch
        {
            // Admin/User: tenant scoping is handled by the ambient EF query
            // filter on TenantId (reflection-based on the property name, not
            // on ITenantAwareEntity -- neither entity implements that marker
            // interface, but the filter applies to them anyway). The explicit
            // tenantId parameter is unused here for the same reason it's
            // unused in every other module's checker in this plan.
            "identity.admin" => await admins.GetByIdAsync(entityId, ct) is not null,
            "identity.user" => await users.GetByIdAsync(entityId, ct) is not null,
            // Tenant: structurally different from every other key in this
            // plan. Tenant has no TenantId property at all -- a tenant row
            // isn't scoped to ANOTHER tenant, so no ambient filter is ever
            // installed on this DbSet. This lookup is global by the nature
            // of what the entity is, not because tenant scoping was skipped.
            "identity.tenant" => await tenants.GetByIdAsync(entityId, ct) is not null,
            _ => false,
        };
    }
}
```

- [ ] **Step 3: Register both in DI** — `Identity.Application/DependencyInjection.cs`'s `AddIdentityApplication()`:

```csharp
services.AddSingleton<IEntityTypeCatalog, IdentityEntityTypeCatalog>();
services.AddScoped<IEntityExistenceChecker, IdentityEntityExistenceChecker>();
```

- [ ] **Step 4: Write the test**, same shape as Task 1, asserting all 3 keys, plus one explicit assertion documenting the `Tenant` special case in the test itself (e.g. a comment or a dedicated `[Fact]` noting `Tenant` has no tenant-filter dependency) so a future reader doesn't need to rediscover this from the implementation alone.

- [ ] **Step 5: Run the test.**

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Identity/Identity.Application
git commit -m "feat(identity): register Admin, User, Tenant in the entity-type registry"
```

---

### Task 6: Update `EntityExistenceRegistryCompletenessTests`'s hard-coded checker list

**This is not optional bookkeeping — without it, Tasks 1-5's new keys will make the completeness test suite fail**, since `AllCheckers()` is a manually-maintained literal list, not reflection-based (confirmed this session by reading the file in full).

**Files:**
- Modify: `SCRIPE-Backend/tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs`

**Interfaces:**
- Consumes: `WorkManagementEntityExistenceChecker`, `FacilityOperationsEntityExistenceChecker`, `ResourceSchedulingBookingEntityExistenceChecker`, `IdentityEntityExistenceChecker` — all built in Tasks 1-5.

- [ ] **Step 1: Read the current file in full** to get its exact current `using` block and `AllCheckers()` body (this plan's earlier research read it at a point before Tasks 1-5 existed; re-read fresh to avoid stale line numbers).

- [ ] **Step 2: Add one `using` per new namespace**:

```csharp
using WorkManagement.Application.Services;
using FacilityOperations.Application.Services;
using ResourceSchedulingBooking.Application.Services;
using Identity.Application.Services;
```

- [ ] **Step 3: Add one `new XChecker(null!, ...)` entry per new checker to `AllCheckers()`**, with the exact constructor arg count matching each checker's real constructor (1 for WorkManagement, 3 for FacilityOperations, 4 for ResourceSchedulingBooking, 3 for Identity):

```csharp
new WorkManagementEntityExistenceChecker(null!),
new FacilityOperationsEntityExistenceChecker(null!, null!, null!),
new ResourceSchedulingBookingEntityExistenceChecker(null!, null!, null!, null!),
new IdentityEntityExistenceChecker(null!, null!, null!),
```

- [ ] **Step 4: Run the full completeness test suite**

Run: `scripe test backend` — this specific test class lives under `API.IntegrationTests`, which the CLI wrapper skips entirely without Docker running (confirmed in an earlier session). If Docker is not available when this task executes, state that explicitly in the report rather than claiming the test passed — static reasoning (all 11 new keys now appear in some checker's `HandledKeys`, cross-checked by hand against the catalogs from Tasks 1-5) is the fallback verification, not a substitute for actually running it.

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Backend/tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs
git commit -m "test(api): register the 4 new entity-existence checkers in the completeness test's checker list"
```

---

### Task 7: Build verification

- [ ] **Step 1:** `scripe build backend`. Expected: 0 warnings, 0 errors.
- [ ] **Step 2:** If Docker is available, run `scripe test backend` and confirm all 4 `EntityExistenceRegistryCompletenessTests` cases pass with the new checkers included, plus every per-module catalog test from Tasks 1-5. If Docker is not available, state precisely which tests were and were not executed — do not claim full verification either way without saying which gate was actually run.
- [ ] **Step 3:** Report pass/fail per gate.
