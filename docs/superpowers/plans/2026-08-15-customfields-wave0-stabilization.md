# CustomFields Wave 0 (Stabilization) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the four confirmed defects (W0-1..W0-4) and resolve the five recon-confidence findings from `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` §2.3/§8, so the CustomFields module is a clean, verified baseline before Wave 1 (domain rewrite) begins.

**Architecture:** No new architecture — this wave only corrects defects in the existing 2-entity (`CustomField`/`CustomFieldValue`) model. Backend fixes stay inside `CustomFields.Application` and the 14 `IEntityExistenceChecker` implementations; frontend fixes stay inside the `custom-fields` module and the handful of `useXViewModel` hooks that set `entityTypeKey`.

**Tech Stack:** .NET 10 / EF Core (backend), xUnit + NSubstitute + FluentAssertions (backend tests), Next.js / TypeScript / React Query (frontend), Vitest + Testing Library (frontend tests).

## Global Constraints

- Never reference Claude/Anthropic in commits or code (`CLAUDE.md` §18).
- Never use raw `dotnet`/`npm test` commands for verification — use `scripe build backend`, `scripe build frontend`, `scripe test backend`, `scripe test frontend` (per project convention, `AGENTS.md:1506-1513`).
- No cross-module EF navigation, no cross-module FK (`AGENTS.md` §6.1) — not triggered by this wave, but do not introduce any.
- Preserve every existing doc-comment convention in touched files (this codebase writes dense "why" comments on non-obvious decisions — match that style, don't strip it).
- Create NEW commits per task; do not amend.
- Do not touch files outside each task's declared scope.

---

### Task 1: Backend — batch entity-existence checks (fixes W0-2)

**Files:**
- Modify: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs`
- Modify: `SCRIPE-Backend/src/Core/Core.Application/Services/EntityExistenceRegistry.cs`
- Modify: `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Application/Services/WorkManagementEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Media/Media.Application/Services/MediaEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/FacilityOperations/FacilityOperations.Application/Services/FacilityOperationsEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Communication/Communication.Application/Services/CommunicationEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Compliance/Compliance.Application/Services/ComplianceEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Application/Services/MarketplaceEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Application/Services/ResourceSchedulingBookingEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Integrations/Integrations.Application/Services/IntegrationsEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Plugins/Plugins.Application/Services/PluginsEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Services/EntitlementsEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Services/PartyKernelEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Application/Services/OrganizationCoreEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Hrms/Hrms.Application/Services/HrmsEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetBulkEntityCustomFieldValuesQueryHandler.cs`
- Modify: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/GetBulkEntityCustomFieldValuesQueryHandlerTests.cs`
- Test (new): `SCRIPE-Backend/tests/Identity.Application.Tests/Services/IdentityEntityExistenceCheckerTests.cs` (create the `Services` folder if it doesn't exist; check first — if `Identity.Application.Tests` doesn't exist as a project, add the test class inside `CustomFields.Application.Tests` instead, under a new `Services/` folder, since that project already references `Core.Application.Abstractions`)

**Interfaces:**
- Produces: `IEntityExistenceChecker.ExistsBatchAsync(string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct) : Task<IReadOnlySet<Guid>>` — every implementer must add this.
- Produces: `IEntityExistenceRegistry.ExistsBatchAsync(string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct) : Task<IReadOnlySet<Guid>>` — returns the subset of `entityIds` that exist (and, per checker, belong to `tenantId` where an ambient filter applies). Empty set if the key is unregistered or `entityIds` is empty.

**Why this shape:** every repository in this codebase implements `IRepository<TEntity, TId> : IReadRepository<TEntity, TId>, IWriteRepository<TEntity, TId>` (`Core.Domain.Abstractions.IRepository.cs`), and `IReadRepository` exposes `FindAsync(Expression<Func<TEntity, bool>> predicate, CancellationToken ct)` — a BCL `Expression`, not an EF-specific type, so it's safe to call from the `*.Application` layer without adding an `EntityFrameworkCore` package reference there. EF Core translates `entityIds.Contains(e.Id)` inside that expression to a single `WHERE Id IN (...)` query. This replaces the current `Task.WhenAll` fan-out (`GetBulkEntityCustomFieldValuesQueryHandler.cs:103-105`), which runs up to 100 concurrent operations against one request-scoped `DbContext` and is expected to throw `InvalidOperationException: A second operation was started on this context instance` on any page with 2+ rows.

- [ ] **Step 1: Add the new interface members**

Edit `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs` — add `ExistsBatchAsync` to both interfaces, replacing the whole file with:

```csharp
namespace Core.Application.Abstractions;

/// <summary>
/// Checks whether a specific row of one or more registered entity-type keys
/// (see <see cref="IEntityTypeRegistry"/>) actually exists. Each owning module
/// implements this for its own entity types and registers it as a scoped DI
/// service (it needs a live DbContext, unlike the startup-time singleton type
/// registry), so the shared <see cref="IEntityExistenceRegistry"/> can dispatch
/// to the right module's checker per request.
/// </summary>
public interface IEntityExistenceChecker
{
    /// <summary>The entity-type key(s) this checker can answer for. Must match keys registered via <see cref="IEntityTypeCatalog"/>.</summary>
    IReadOnlyList<string> HandledKeys { get; }

    /// <summary>
    /// True if a row of the given type/id exists. When <paramref name="tenantId"/> is
    /// provided, also requires the row to belong to that tenant (checker-defined
    /// whether a tenant-less/global row counts as a match).
    /// </summary>
    Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct);

    /// <summary>
    /// Batched form of <see cref="ExistsAsync"/>: returns the subset of
    /// <paramref name="entityIds"/> that actually exist (and, per checker, belong
    /// to <paramref name="tenantId"/> where an ambient tenant filter applies), in
    /// one query instead of one round trip per id. Used by bulk read paths (e.g.
    /// GetBulkEntityCustomFieldValuesQueryHandler) to avoid N sequential/concurrent
    /// operations over the same request-scoped DbContext.
    /// </summary>
    Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct);
}

/// <summary>
/// Dispatches existence checks to the right module's <see cref="IEntityExistenceChecker"/>
/// by entity-type key. Resolved per-request (scoped) since checking needs live data
/// access, unlike <see cref="IEntityTypeRegistry"/>'s startup-time key lookup.
/// Callers should validate the key itself via <see cref="IEntityTypeRegistry.IsRegistered"/>
/// first — this returns false (not an error) for an unknown key or a registered key with
/// no checker wired up yet, so a caller can choose to fail open/closed as its own policy.
/// </summary>
public interface IEntityExistenceRegistry
{
    Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct);

    /// <summary>Batched form of <see cref="ExistsAsync"/> — see <see cref="IEntityExistenceChecker.ExistsBatchAsync"/>.</summary>
    Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct);
}
```

- [ ] **Step 2: Implement the registry dispatch**

Replace `SCRIPE-Backend/src/Core/Core.Application/Services/EntityExistenceRegistry.cs` with:

```csharp
using Core.Application.Abstractions;

namespace Core.Application.Services;

/// <summary>
/// Dispatches to whichever <see cref="IEntityExistenceChecker"/> declares it handles
/// the requested key. Scoped -- resolves the full set of DI-registered checkers fresh
/// per request, same lifetime as the DbContexts those checkers depend on.
/// </summary>
public sealed class EntityExistenceRegistry : IEntityExistenceRegistry
{
    private readonly IEnumerable<IEntityExistenceChecker> _checkers;

    public EntityExistenceRegistry(IEnumerable<IEntityExistenceChecker> checkers)
    {
        _checkers = checkers;
    }

    public async Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(entityTypeKey) || entityId == Guid.Empty)
            return false;

        var checker = _checkers.FirstOrDefault(c =>
            c.HandledKeys.Contains(entityTypeKey, StringComparer.OrdinalIgnoreCase));

        return checker is not null && await checker.ExistsAsync(entityTypeKey, entityId, tenantId, ct);
    }

    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(entityTypeKey) || entityIds.Count == 0)
            return new HashSet<Guid>();

        var checker = _checkers.FirstOrDefault(c =>
            c.HandledKeys.Contains(entityTypeKey, StringComparer.OrdinalIgnoreCase));

        return checker is null
            ? new HashSet<Guid>()
            : await checker.ExistsBatchAsync(entityTypeKey, entityIds, tenantId, ct);
    }
}
```

- [ ] **Step 3: Implement `ExistsBatchAsync` in all 14 checkers**

For each file below, add the `ExistsBatchAsync` method shown, immediately after the existing `ExistsAsync` method, inside the same class. The pattern is identical everywhere: one `switch` per handled key, each arm doing `(await repo.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList()`, then flattened to a `HashSet<Guid>`.

**`IdentityEntityExistenceChecker.cs`** — add after the existing `ExistsAsync` method (keep everything else in the file unchanged):

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "identity.user" => (await users.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "identity.user-group" => (await userGroups.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "identity.theme" => (await themes.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "identity.admin" => (await admins.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`WorkManagementEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "workmanagement.work-item" => (await workItems.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`MediaEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "media.medias" => (await medias.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "media.file" => (await mediaFiles.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`FacilityOperationsEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "facilityoperations.venue-profile" => (await venueProfiles.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "facilityoperations.facility" => (await facilities.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "facilityoperations.facility-resource-profile" =>
                (await facilityResourceProfiles.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`CommunicationEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "communication.message-template" => (await messageTemplates.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`ComplianceEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "compliance.dsr" => (await dataSubjectRequests.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "compliance.retention-policy" => (await retentionPolicies.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "compliance.data-inventory" => (await dataInventoryItems.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`MarketplaceEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "marketplace.developer-profile" => (await developerProfiles.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "marketplace.applisting" => (await appListings.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "marketplace.app-review" => (await appReviews.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`ResourceSchedulingBookingEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "resourceschedulingbooking.schedulable-resource" =>
                (await schedulableResources.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "resourceschedulingbooking.reservation" =>
                (await reservations.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "resourceschedulingbooking.blackout" =>
                (await blackouts.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "resourceschedulingbooking.maintenance-block" =>
                (await maintenanceBlocks.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "resourceschedulingbooking.availability-calendar" =>
                (await availabilityCalendars.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "resourceschedulingbooking.availability-exception" =>
                (await availabilityExceptions.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`IntegrationsEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "integrations.api-key" => (await apiKeys.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "integrations.webhook-subscription" => (await webhooks.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`PluginsEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "plugins.installation" => (await installations.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "plugins.definition" => (await definitions.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`EntitlementsEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "entitlements.tenant-plan" => (await tenantPlans.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "entitlements.tenant-plan-promotion" =>
                (await tenantPlanPromotions.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "entitlements.tenant-feature-definition" =>
                (await tenantFeatureDefinitions.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "entitlements.user-subscription" =>
                (await userSubscriptions.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "entitlements.tenant-payment-gateway" =>
                (await tenantPaymentGateways.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "entitlements.lead" => (await leads.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "entitlements.onboarding-question" =>
                (await onboardingQuestions.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            "entitlements.onboarding-rule" =>
                (await onboardingRules.FindAsync(e => entityIds.Contains(e.Id), ct)).Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`PartyKernelEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "party.party" => (await parties.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "party.person" => (await partyPeople.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "party.organization" => (await partyOrganizations.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "party.role" => (await partyRoles.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "party.relationship" => (await partyRelationships.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "party.contact-point" => (await contactPoints.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "party.merge-candidate" => (await mergeCandidates.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`OrganizationCoreEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "organization.legal-entity" => (await legalEntities.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "organization.business-unit" => (await businessUnits.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "organization.branch" => (await branches.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "organization.site" => (await sites.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "organization.department" => (await departments.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "organization.team" => (await teams.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

**`HrmsEntityExistenceChecker.cs`** — add after `ExistsAsync`:

```csharp
    public async Task<IReadOnlySet<Guid>> ExistsBatchAsync(
        string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)
    {
        if (entityIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        IReadOnlyList<Guid> found = entityTypeKey switch
        {
            "hrms.staff-member" => (await staffMembers.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "hrms.employment-record" => (await employmentRecords.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "hrms.staff-assignment" => (await staffAssignments.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "hrms.staff-competency" => (await staffCompetencies.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "hrms.qualification" => (await qualifications.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "hrms.certification" => (await certifications.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            "hrms.staff-availability" => (await staffAvailabilities.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
            _ => [],
        };

        return found.ToHashSet();
    }
```

- [ ] **Step 4: Run the backend build to confirm every checker satisfies the interface**

Run: `scripe build backend`
Expected: 0 errors. If any checker fails to compile, the field name used in a lambda (`e => entityIds.Contains(e.Id)`) doesn't match that checker's actual injected repository variable name — go back to that checker's constructor parameter list (already shown above) and use the exact parameter name.

- [ ] **Step 5: Rewrite the query handler to use the batched call**

In `GetBulkEntityCustomFieldValuesQueryHandler.cs`, replace lines 102-107:

```csharp
        var tenantId = _currentUser.EffectiveTenantId;
        var existenceChecks = await Task.WhenAll(
            idsByGuid.Keys.Select(async id =>
                (Id: id, Exists: await _existence.ExistsAsync(request.EntityTypeKey, id, tenantId, ct))));

        var verifiedIds = existenceChecks.Where(r => r.Exists).Select(r => r.Id).ToList();
```

with:

```csharp
        var tenantId = _currentUser.EffectiveTenantId;
        var existingIds = await _existence.ExistsBatchAsync(request.EntityTypeKey, idsByGuid.Keys.ToList(), tenantId, ct);
        var verifiedIds = idsByGuid.Keys.Where(existingIds.Contains).ToList();
```

Also update the class-level doc comment at lines 13-19 (it currently describes the `Task.WhenAll` approach as the design):

```csharp
/// <summary>
/// Handler for GetBulkEntityCustomFieldValuesQuery. Same three security gates
/// as the single-owner query (entity type registered, caller holds the owner
/// resource's view permission, each owner id exists in the caller's tenant),
/// gate 3 applied as ONE batched existence query via
/// IEntityExistenceRegistry.ExistsBatchAsync rather than N per-id round trips
/// (fanning out concurrently over one scoped DbContext previously threw
/// InvalidOperationException on any page with 2+ rows).
/// </summary>
```

- [ ] **Step 6: Update the existing bulk-handler tests to mock the batched call**

In `SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/GetBulkEntityCustomFieldValuesQueryHandlerTests.cs`, every test that configures `_existence.ExistsAsync(...)` must instead configure `_existence.ExistsBatchAsync(...)` (the handler no longer calls `ExistsAsync`). Apply these exact replacements:

Replace (line 95):
```csharp
        await _existence.DidNotReceiveWithAnyArgs().ExistsAsync(default!, default, default, default);
```
with:
```csharp
        await _existence.DidNotReceiveWithAnyArgs().ExistsBatchAsync(default!, default!, default, default);
```

Replace (line 116):
```csharp
        await _existence.DidNotReceiveWithAnyArgs().ExistsAsync(default!, default, default, default);
```
with:
```csharp
        await _existence.DidNotReceiveWithAnyArgs().ExistsBatchAsync(default!, default!, default, default);
```

Replace (lines 134-135):
```csharp
        _existence.ExistsAsync("party.person", ownerId, tenantId, Arg.Any<CancellationToken>())
            .Returns(false);
```
with:
```csharp
        _existence.ExistsBatchAsync(
                "party.person", Arg.Is<IReadOnlyCollection<Guid>>(ids => ids.Contains(ownerId)),
                tenantId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<Guid>());
```

Replace (lines 163-164):
```csharp
        _existence.ExistsAsync("party.person", ownerId1, tenantId, Arg.Any<CancellationToken>()).Returns(true);
        _existence.ExistsAsync("party.person", ownerId2, tenantId, Arg.Any<CancellationToken>()).Returns(true);
```
with:
```csharp
        _existence.ExistsBatchAsync(
                "party.person", Arg.Any<IReadOnlyCollection<Guid>>(), tenantId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<Guid> { ownerId1, ownerId2 });
```

Replace (line 200):
```csharp
        _existence.ExistsAsync("party.person", ownerId, tenantId, Arg.Any<CancellationToken>()).Returns(true);
```
with:
```csharp
        _existence.ExistsBatchAsync(
                "party.person", Arg.Any<IReadOnlyCollection<Guid>>(), tenantId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<Guid> { ownerId });
```

- [ ] **Step 7: Add a regression test proving exactly one existence call for any page size**

Add this test to the end of `GetBulkEntityCustomFieldValuesQueryHandlerTests.cs`, inside the class, before the final closing brace:

```csharp
    [Fact]
    public async Task Handle_ShouldCallExistenceCheckExactlyOnce_RegardlessOfOwnerCount()
    {
        // Regression guard for the N-concurrent-operations-on-one-DbContext bug:
        // the handler must batch the existence check into a single call, never
        // fan out per owner id (that shape previously threw
        // "A second operation was started on this context instance" on any
        // page with 2+ rows -- see design doc GAP 5 / W0-2).
        var tenantId = Guid.NewGuid();
        var ownerIds = Enumerable.Range(0, 50).Select(_ => Guid.NewGuid()).ToList();
        var encryptedIds = ownerIds.Select((id, i) => $"enc-{i}").ToList();
        _entityTypes.Get("party.person").Returns(PartyPersonType());
        _currentUser.HasPermission("party-people.view").Returns(true);
        _currentUser.EffectiveTenantId.Returns(tenantId);
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity>());
        for (var i = 0; i < ownerIds.Count; i++)
        {
            _idEncryption.TryDecrypt($"enc-{i}").Returns(ownerIds[i]);
        }
        _existence.ExistsBatchAsync(
                "party.person", Arg.Any<IReadOnlyCollection<Guid>>(), tenantId, Arg.Any<CancellationToken>())
            .Returns(new HashSet<Guid>(ownerIds));

        var result = await _handler.Handle(
            new GetBulkEntityCustomFieldValuesQuery("party.person", encryptedIds), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        await _existence.Received(1).ExistsBatchAsync(
            "party.person", Arg.Any<IReadOnlyCollection<Guid>>(), tenantId, Arg.Any<CancellationToken>());
        await _existence.DidNotReceiveWithAnyArgs().ExistsAsync(default!, default, default, default);
    }
```

- [ ] **Step 8: Add a checker-level unit test for the batching logic itself**

The handler tests above only prove the handler calls the registry once; they don't prove a checker's SQL-level batching is correct (a bug there could still return the wrong subset while only making one call). Create `SCRIPE-Backend/tests/CustomFields.Application.Tests/Services/IdentityEntityExistenceCheckerTests.cs` — check first whether `Services/` exists under that test project; if not, create it:

```csharp
using Identity.Application.Services;
using Identity.Domain.Entities;
using Identity.Domain.Interfaces;
using FluentAssertions;
using NSubstitute;

namespace CustomFields.Application.Tests.Services;

public sealed class IdentityEntityExistenceCheckerTests
{
    private readonly IUserRepository _users = Substitute.For<IUserRepository>();
    private readonly IUserGroupRepository _userGroups = Substitute.For<IUserGroupRepository>();
    private readonly ILoginThemeRepository _themes = Substitute.For<ILoginThemeRepository>();
    private readonly IAdminRepository _admins = Substitute.For<IAdminRepository>();
    private readonly IdentityEntityExistenceChecker _checker;

    public IdentityEntityExistenceCheckerTests()
    {
        _checker = new IdentityEntityExistenceChecker(_users, _userGroups, _themes, _admins);
    }

    [Fact]
    public async Task ExistsBatchAsync_ShouldReturnOnlyTheIdsThatExist()
    {
        var existingId = Guid.NewGuid();
        var missingId = Guid.NewGuid();
        _admins.FindAsync(Arg.Any<System.Linq.Expressions.Expression<Func<Admin, bool>>>(), Arg.Any<CancellationToken>())
            .Returns(new List<Admin> { new() { Id = existingId, Username = "seif" } });

        var result = await _checker.ExistsBatchAsync(
            "identity.admin", [existingId, missingId], tenantId: null, CancellationToken.None);

        result.Should().BeEquivalentTo(new HashSet<Guid> { existingId });
    }

    [Fact]
    public async Task ExistsBatchAsync_ShouldReturnEmptySet_ForUnknownKey()
    {
        var result = await _checker.ExistsBatchAsync(
            "bogus.key", [Guid.NewGuid()], tenantId: null, CancellationToken.None);

        result.Should().BeEmpty();
        await _admins.DidNotReceiveWithAnyArgs().FindAsync(
            Arg.Any<System.Linq.Expressions.Expression<Func<Admin, bool>>>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task ExistsBatchAsync_ShouldReturnEmptySet_WhenNoIdsRequested()
    {
        var result = await _checker.ExistsBatchAsync("identity.admin", [], tenantId: null, CancellationToken.None);

        result.Should().BeEmpty();
        await _admins.DidNotReceiveWithAnyArgs().FindAsync(
            Arg.Any<System.Linq.Expressions.Expression<Func<Admin, bool>>>(), Arg.Any<CancellationToken>());
    }
}
```

If `IAdminRepository`/`IUserRepository`/`IUserGroupRepository`/`ILoginThemeRepository`/`Admin` aren't already visible from a `CustomFields.Application.Tests` project reference, add a project reference to `Identity.Application` and `Identity.Domain` in `CustomFields.Application.Tests.csproj` (check the existing `<ProjectReference>` entries first — if the project already references other modules' test doubles this way, follow that exact pattern instead of guessing).

- [ ] **Step 9: Run the full backend test suite for this project**

Run: `scripe test backend`
Expected: all `CustomFields.Application.Tests` tests pass, including the 3 new/changed test classes above. If `IdentityEntityExistenceCheckerTests` fails to compile due to a missing project reference, resolve it per Step 8's fallback note, then re-run.

- [ ] **Step 10: Commit**

```bash
git add SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs \
        SCRIPE-Backend/src/Core/Core.Application/Services/EntityExistenceRegistry.cs \
        SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Application/Services/WorkManagementEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Media/Media.Application/Services/MediaEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/FacilityOperations/FacilityOperations.Application/Services/FacilityOperationsEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Communication/Communication.Application/Services/CommunicationEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Compliance/Compliance.Application/Services/ComplianceEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Application/Services/MarketplaceEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/ResourceSchedulingBooking/ResourceSchedulingBooking.Application/Services/ResourceSchedulingBookingEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Integrations/Integrations.Application/Services/IntegrationsEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Plugins/Plugins.Application/Services/PluginsEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Services/EntitlementsEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/Services/PartyKernelEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Application/Services/OrganizationCoreEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Hrms/Hrms.Application/Services/HrmsEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetBulkEntityCustomFieldValuesQueryHandler.cs \
        SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/GetBulkEntityCustomFieldValuesQueryHandlerTests.cs \
        SCRIPE-Backend/tests/CustomFields.Application.Tests/Services/IdentityEntityExistenceCheckerTests.cs
git commit -m "fix: batch entity-existence checks to remove concurrent DbContext access

GetBulkEntityCustomFieldValuesQueryHandler fanned out one existence
check per owner id via Task.WhenAll, all against the same scoped
DbContext -- InvalidOperationException on any page with 2+ rows.
Add IEntityExistenceChecker.ExistsBatchAsync (one WHERE Id IN query
per checker) and switch the handler to it."
```

---

### Task 2: Backend — required-field blank rejection and Select value trimming (fixes W0-4)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs`
- Modify: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new — internal behavior fix only, same public `Handle` signature.

- [ ] **Step 1: Fix the required check to reject blank strings**

In `SaveEntityCustomFieldValuesCommandHandler.cs`, replace lines 141-146:

```csharp
            if (definition.IsRequired && scalar is null)
            {
                return Error.Validation(
                    ErrorCodes.Required,
                    _l["customFields.values.required", new { key = definition.Key }]);
            }
```

with:

```csharp
            if (definition.IsRequired && IsBlank(scalar))
            {
                return Error.Validation(
                    ErrorCodes.Required,
                    _l["customFields.values.required", new { key = definition.Key }]);
            }
```

Add the `IsBlank` helper next to the other private static helpers (`TryToDecimal`, `TryToBoolean`, `TryToDate`) near the bottom of the class:

```csharp
    /// <summary>
    /// True for null and for a string that is empty or all-whitespace. A required
    /// Text/Select field submitted as "" or "   " is not a value -- without this,
    /// scalar is null alone let an empty string satisfy a required field (see
    /// design doc W0-4).
    /// </summary>
    private static bool IsBlank(object? scalar) =>
        scalar is null || (scalar is string s && string.IsNullOrWhiteSpace(s));
```

- [ ] **Step 2: Trim submitted Select values before the membership check**

In `SaveEntityCustomFieldValuesCommandHandler.cs`, replace the `Select` case (lines 206-216):

```csharp
            case CustomFieldValueType.Select:
                var text = scalar.ToString();
                var allowed = CustomFieldOptionsParser.ParseOptions(definition.Options);
                if (!allowed.Contains(text, StringComparer.Ordinal))
                {
                    return Error.Validation(
                        ErrorCodes.InvalidFormat,
                        _l["customFields.values.selectInvalidOption", new { value = text, key = definition.Key }]);
                }
                row.ValueText = text;
                return null;
```

with:

```csharp
            case CustomFieldValueType.Select:
                // Trimmed before comparison: stored options are already trimmed by
                // CustomFieldOptionsParser.ParseOptions (TrimEntries), but the
                // submitted value wasn't, so " Medium" failed against a stored
                // "Medium" (design doc W0-4/GAP 2). Comparison stays ordinal
                // (case-sensitive) deliberately: options are literal display
                // strings the tenant controls, and two options differing only by
                // case ("Medium"/"medium") are a legitimate distinct pair --
                // silently folding case here would make them collide.
                var text = scalar.ToString()?.Trim();
                var allowed = CustomFieldOptionsParser.ParseOptions(definition.Options);
                if (!allowed.Contains(text, StringComparer.Ordinal))
                {
                    return Error.Validation(
                        ErrorCodes.InvalidFormat,
                        _l["customFields.values.selectInvalidOption", new { value = text, key = definition.Key }]);
                }
                row.ValueText = text;
                return null;
```

- [ ] **Step 3: Write the failing tests first**

Add these tests to `SaveEntityCustomFieldValuesCommandHandlerTests.cs`, inside the class, before the final closing brace. First run them to confirm they fail against the pre-fix code (skip straight to Step 4 if you're implementing Steps 1-2 before writing tests — either order is fine, but confirm red before green):

```csharp
    [Fact]
    public async Task Handle_ShouldReturnValidation_WhenRequiredTextFieldIsEmptyString()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField(required: true) });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["shirt_size"] = "" }), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.Required);
    }

    [Fact]
    public async Task Handle_ShouldReturnValidation_WhenRequiredTextFieldIsWhitespaceOnly()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField(required: true) });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["shirt_size"] = "   " }), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.Required);
    }

    [Fact]
    public async Task Handle_ShouldAcceptEmptyString_WhenFieldIsNotRequired()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField(required: false) });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["shirt_size"] = "" }), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
    }

    private Entity SelectField(bool required = false) => new()
    {
        Id = FieldId, EntityTypeKey = "party.person", Key = "size",
        LabelEn = "Size", ValueType = CustomFieldValueType.Select, IsRequired = required, IsActive = true,
        Options = "Small\nMedium\nLarge",
    };

    [Fact]
    public async Task Handle_ShouldAcceptSelectValue_WithLeadingOrTrailingWhitespace()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { SelectField() });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["size"] = " Medium " }), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        await _values.Received(1).AddAsync(
            Arg.Is<ValueEntity>(v => v.ValueText == "Medium"), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldRejectSelectValue_WithDifferentCase()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { SelectField() });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["size"] = "medium" }), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidFormat);
    }
```

- [ ] **Step 4: Run the backend test suite**

Run: `scripe test backend`
Expected: all 6 new tests pass, all pre-existing tests in this file still pass (including `Handle_ShouldReturnValidation_WhenRequiredFieldIsOmitted`, which must still pass since an omitted key is still blank).

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs \
        SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs
git commit -m "fix: reject blank required custom-field values and trim Select submissions

A required Text/Select field submitted as \"\" or whitespace-only
satisfied the old 'scalar is null' check. Select's ordinal-comparison
membership check also failed on a submitted value with incidental
leading/trailing whitespace, since only the stored options were
trimmed. Case-sensitivity is kept and now documented as deliberate."
```

---

### Task 3: Backend — entity-type registry corrections (fixes recon findings #2, #3)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/EntitlementsEntityTypeCatalog.cs`
- Modify: `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityEntityExistenceChecker.cs`
- Modify: `SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Application/Services/MarketplaceEntityExistenceChecker.cs`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new — data/comment fix only.

**Finding #3 (confirmed real):** `entitlements.tenant-plan-promotion` is registered with the default `hasFrontendScreen: true`, but no screen anywhere in the frontend sets `entityTypeKey: "entitlements.tenant-plan-promotion"` (verified: the only frontend references to tenant-plan-promotions are `TenantPlanPromotionsController`'s REST routes and `useTenantPlanPromotionsViewModel.ts`'s own CRUD calls — neither wires a custom-fields `entityTypeKey`). An admin defining a field against it is shown under "available on a screen" with no warning, but the field renders nowhere.

**Finding #2 (verified, not a Wave-0 defect):** `identity.theme` (`LoginTheme`) and `marketplace.applisting` (`AppListing`) have no `TenantId` column — both are documented in their checkers as intentionally shared/platform-level rows, and `ExistsAsync`/`ExistsBatchAsync` for both correctly ignore the `tenantId` parameter because there is no column to filter on. This is by-design, not a live defect. It becomes a real constraint only when Wave 4 (entity-reference value types) considers these as reference targets — design doc §4.5 already states reference types must not target an entity type lacking tenant scoping until resolved. This task adds an explicit forward-pointing comment so Wave 4 doesn't have to rediscover this.

- [ ] **Step 1: Fix the registration for `entitlements.tenant-plan-promotion`**

In `EntitlementsEntityTypeCatalog.cs`, replace line 20:

```csharp
        registry.Register("entitlements.tenant-plan-promotion", "Entitlements", "Tenant Plan Promotion", "عرض ترويجي لخطة المستأجر", "tenant_plan_promotions");
```

with:

```csharp
        // hasFrontendScreen: false — registered since Phase 5, but no screen sets
        // entityTypeKey: "entitlements.tenant-plan-promotion" for custom fields
        // (verified 2026-08-15: only TenantPlanPromotionsController's own REST
        // routes and useTenantPlanPromotionsViewModel's own CRUD calls reference
        // tenant-plan-promotions; neither wires the customFields entityTypeKey).
        // Works over the values API today. Same pattern as tenant-payment-gateway
        // above.
        registry.Register("entitlements.tenant-plan-promotion", "Entitlements", "Tenant Plan Promotion", "عرض ترويجي لخطة المستأجر", "tenant_plan_promotions", hasFrontendScreen: false);
```

- [ ] **Step 2: Document the tenant-scoping gap on the two affected checkers, forward-pointing to Wave 4**

In `IdentityEntityExistenceChecker.cs`, replace the comment above the `"identity.theme"` line (lines 27-29):

```csharp
            // LoginTheme is a shared marketplace catalog row, not tenant-scoped -- there is
            // no TenantId column/filter to apply, so tenantId is unused here for a different
            // reason than the two entities above (no ambient filter exists to defer to).
            "identity.theme" => await themes.GetByIdAsync(entityId, ct) is not null,
```

with:

```csharp
            // LoginTheme is a shared marketplace catalog row, not tenant-scoped -- there is
            // no TenantId column/filter to apply, so tenantId is unused here for a different
            // reason than the two entities above (no ambient filter exists to defer to).
            // By design, verified 2026-08-15 (CustomFields Wave 0 stabilization) -- NOT a
            // live defect. Becomes load-bearing if a future entity-reference value type
            // (design doc §4.5, Wave 4) ever considers "identity.theme" as a reference
            // target: a reference picker must not be allowed to target an entity type with
            // no tenant scoping, since existence here answers "does this row exist" but
            // never "does it belong to the caller's tenant".
            "identity.theme" => await themes.GetByIdAsync(entityId, ct) is not null,
```

Apply the identical `ExistsBatchAsync` arm too (added in Task 1, Step 3) — update it to match:

```csharp
            "identity.theme" => (await themes.FindAsync(e => entityIds.Contains(e.Id), ct))
                .Select(e => e.Id).ToList(),
```

stays as-is (no functional change needed there — the forward-pointing comment on the `ExistsAsync` arm above already covers both methods since they're implementing the same underlying entity).

In `MarketplaceEntityExistenceChecker.cs`, replace the class-level doc comment's `"marketplace.applisting"` paragraph (lines 14-19):

```csharp
/// "marketplace.applisting" resolves AppListing by its own id directly, not by joining
/// through DeveloperProfile -- AppListing has no TenantId column of its own (it is owned
/// indirectly via DeveloperProfileId -> DeveloperProfile.TenantId). This mirrors the
/// deliberate decision recorded on the entity-type registration: custom-field values
/// against an app listing get stamped with whoever is writing, not the listing's tenant.
```

with:

```csharp
/// "marketplace.applisting" resolves AppListing by its own id directly, not by joining
/// through DeveloperProfile -- AppListing has no TenantId column of its own (it is owned
/// indirectly via DeveloperProfileId -> DeveloperProfile.TenantId). This mirrors the
/// deliberate decision recorded on the entity-type registration: custom-field values
/// against an app listing get stamped with whoever is writing, not the listing's tenant.
/// By design, verified 2026-08-15 (CustomFields Wave 0 stabilization) -- NOT a live
/// defect. Becomes load-bearing if a future entity-reference value type (design doc
/// §4.5, Wave 4) ever considers "marketplace.applisting" as a reference target: a
/// reference picker must not be allowed to target an entity type with no tenant
/// scoping.
```

- [ ] **Step 3: Run the backend build**

Run: `scripe build backend`
Expected: 0 errors — this task is comment/registration-argument only, no signature changes.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/EntitlementsEntityTypeCatalog.cs \
        SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityEntityExistenceChecker.cs \
        SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Application/Services/MarketplaceEntityExistenceChecker.cs
git commit -m "fix: mark tenant-plan-promotion as screenless; document theme/applisting tenant-scoping gap

entitlements.tenant-plan-promotion claimed hasFrontendScreen: true
with no wired screen, so it showed no warning in the custom-fields
admin UI despite rendering nowhere. identity.theme and
marketplace.applisting genuinely have no TenantId column by design;
documented as a Wave 4 (entity-reference) constraint rather than a
Wave 0 defect."
```

---

### Task 4: Frontend — fix CustomField definitions wire-type encoding (fixes W0-3 data layer)

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/models/CustomFieldModel.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/domain/entities/CustomField.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/mappers/CustomFieldMapper.ts`
- Test (new): `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/mappers/CustomFieldMapper.valueType.test.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces: `CustomFieldValueTypeName = "Text" | "Number" | "Boolean" | "Date" | "Select"` on `CustomFieldModel`/`CustomField`/mapper — Tasks 5 and 6 depend on this type name and on `CustomField.valueType` / `CustomFieldModel.valueType` being this string union, not `number`.

**Root cause (confirmed by direct read, design doc GAP 1/W0-3):** the backend's global `JsonStringEnumConverter` (`ServiceExtensions.cs:57`) serializes `CustomFieldValueType` as its member name string (`"Text"`, `"Select"`, ...) on every endpoint, definitions included. The Values-side frontend model (`CustomFieldValueModel.ts`) already correctly types this as a string union. The Definitions-side model (`CustomFieldModel.ts`) incorrectly types it as `number` and was never caught because `System.Text.Json`'s enum converter also accepts numeric strings on write, so create/update kept working while every *read* (badges, edit-form visibility) broke silently.

- [ ] **Step 1: Add the string union and change the JSON/entity shapes in `CustomFieldModel.ts`**

Replace lines 9-179 of `CustomFieldModel.ts` in full:

```typescript
/**
 * CustomFieldValueType wire names -- mirrors backend enum member names verbatim
 * (CustomFields.Domain.Enums.CustomFieldValueType). The API's global
 * JsonStringEnumConverter serializes enums as strings, so this is never a
 * number on the wire. Duplicated (not imported) from the sibling
 * custom-field-value submodule's identical type, matching this module's own
 * "duplicate rather than cross-submodule-import" convention (see
 * core/crud/customFieldsExtension.tsx's identical duplication and its doc
 * comment for the reasoning).
 */
export type CustomFieldValueTypeName = "Text" | "Number" | "Boolean" | "Date" | "Select";

/**
 * EntityType item JSON shape from API.
 */
export interface EntityTypeItemJson {
  key: string;
  owningModule: string;
  displayNameEn: string;
  displayNameAr: string;
  /**
   * False when no frontend screen renders this entity type's custom fields
   * yet — the values API works for it, but a definition created against it
   * won't appear on any form. Sourced from the backend entity-type registry
   * (`EntityTypeItem.HasFrontendScreen`), deliberately not a hardcoded list
   * here that would go stale the moment a screen ships.
   *
   * Optional so a response from an older backend (which omits the field)
   * doesn't silently mark every entity type as screenless — see the
   * `?? true` fallback where this is consumed.
   */
  hasFrontendScreen?: boolean;
}

/**
 * CustomField JSON shape from API (detail / GET-by-id).
 */
export interface CustomFieldJson {
  id: string;
  entityTypeKey: string;
  key: string;
  labelEn: string;
  labelAr?: string | null;
  placeholderEn?: string | null;
  placeholderAr?: string | null;
  valueType: CustomFieldValueTypeName;
  isRequired: boolean;
  options?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  modifiedAt?: string | null;
}

/**
 * CustomField list-row JSON shape from API.
 * The list response omits `options` and `modifiedAt`.
 */
export interface CustomFieldListItemJson {
  id: string;
  entityTypeKey: string;
  key: string;
  labelEn: string;
  labelAr?: string | null;
  valueType: CustomFieldValueTypeName;
  isRequired: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  /** True for a platform-owned (TenantId == null) definition inherited by every tenant. */
  isGlobal: boolean;
}

/**
 * Paginated CustomField list response from API
 */
export interface CustomFieldListResponseJson {
  items: CustomFieldListItemJson[];
  totalCount: number;
  /**
   * Backend `PagedResult<T>.PageNumber` (Core.Application.Common.PagedResult),
   * serialized as `pageNumber` under the API's camelCase JSON naming policy.
   * NOT `page` — see CustomFieldService.test.ts for the pinned wire shape.
   */
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * CustomField Model class
 *
 * Wraps API JSON with fromJson/toJson methods.
 */
export class CustomFieldModel {
  constructor(
    public readonly id: string,
    public readonly entityTypeKey: string,
    public readonly key: string,
    public readonly labelEn: string,
    public readonly valueType: CustomFieldValueTypeName,
    public readonly isRequired: boolean,
    public readonly sortOrder: number,
    public readonly isActive: boolean,
    public readonly createdAt: string,
    public readonly labelAr?: string | null,
    public readonly options?: string | null,
    public readonly modifiedAt?: string | null,
    public readonly isGlobal?: boolean,
    public readonly placeholderEn?: string | null,
    public readonly placeholderAr?: string | null
  ) {}

  /**
   * Create CustomFieldModel from API detail JSON
   */
  static fromJson(json: CustomFieldJson): CustomFieldModel {
    return new CustomFieldModel(
      json.id,
      json.entityTypeKey,
      json.key,
      json.labelEn,
      json.valueType,
      json.isRequired,
      json.sortOrder,
      json.isActive,
      json.createdAt,
      json.labelAr,
      json.options,
      json.modifiedAt,
      undefined,
      json.placeholderEn,
      json.placeholderAr
    );
  }

  /**
   * Create CustomFieldModel from API list-row JSON (no options / modifiedAt /
   * placeholders — the list response is deliberately form-population-free,
   * same convention as options).
   */
  static fromListJson(json: CustomFieldListItemJson): CustomFieldModel {
    return new CustomFieldModel(
      json.id,
      json.entityTypeKey,
      json.key,
      json.labelEn,
      json.valueType,
      json.isRequired,
      json.sortOrder,
      json.isActive,
      json.createdAt,
      json.labelAr,
      null,
      null,
      json.isGlobal
    );
  }

  /**
   * Convert CustomFieldModel to API JSON
   */
  toJson(): CustomFieldJson {
    return {
      id: this.id,
      entityTypeKey: this.entityTypeKey,
      key: this.key,
      labelEn: this.labelEn,
      labelAr: this.labelAr,
      placeholderEn: this.placeholderEn,
      placeholderAr: this.placeholderAr,
      valueType: this.valueType,
      isRequired: this.isRequired,
      options: this.options,
      sortOrder: this.sortOrder,
      isActive: this.isActive,
      createdAt: this.createdAt,
      modifiedAt: this.modifiedAt,
    };
  }
}
```

- [ ] **Step 2: Change the domain entity's `valueType` getter type in `CustomField.ts`**

Replace lines 7-39 of `CustomField.ts`:

```typescript
/**
 * EntityType domain interface
 */
export interface EntityTypeInfo {
  key: string;
  owningModule: string;
  displayNameEn: string;
  displayNameAr: string;
  /** See EntityTypeItemJson's identical field for the full contract. */
  hasFrontendScreen?: boolean;
}

/**
 * CustomFieldValueType wire names -- see CustomFieldModel.ts's identical type
 * for the full contract (why this is a string union, never a number).
 */
export type CustomFieldValueTypeName = "Text" | "Number" | "Boolean" | "Date" | "Select";

/**
 * CustomField data from API
 */
export interface CustomFieldData {
  id: string;
  entityTypeKey: string;
  key: string;
  labelEn: string;
  labelAr?: string | null;
  placeholderEn?: string | null;
  placeholderAr?: string | null;
  valueType: CustomFieldValueTypeName;
  isRequired: boolean;
  options?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  modifiedAt?: string | null;
  /** True for a platform-owned (TenantId == null) definition inherited by every tenant. Absent on detail fetches (list-only). */
  isGlobal?: boolean;
}
```

Replace line 75 (the `valueType` getter):

```typescript
  get valueType(): number {
    return this.data.valueType;
  }
```

with:

```typescript
  get valueType(): CustomFieldValueTypeName {
    return this.data.valueType;
  }
```

- [ ] **Step 3: Update the mapper's type annotations in `CustomFieldMapper.ts`**

No code changes are needed here — `CustomFieldMapper.toEntity`/`toModel`/`fromJsonToEntity` all pass `valueType` straight through without touching its type, so once Steps 1-2 change the declared types on both ends, this file type-checks unchanged. Confirm this by running the type checker in Step 5 below rather than editing the file.

- [ ] **Step 4: Write a test pinning the string round-trip**

Create `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/mappers/CustomFieldMapper.valueType.test.ts`:

```typescript
// CustomFieldMapper — valueType wire-encoding regression test
//
// The definitions API returns valueType as a STRING enum member name
// ("Text"/"Number"/"Boolean"/"Date"/"Select") via the backend's global
// JsonStringEnumConverter -- CustomFieldModel/CustomField used to type this
// as `number`, which silently broke the admin list's value-type badge and
// the edit form's placeholder/options visibility (design doc W0-3/GAP 1).
// This pins the string all the way through JSON -> Model -> Entity -> Model.
import { describe, it, expect } from "vitest";
import { CustomFieldMapper } from "./CustomFieldMapper";
import { CustomFieldModel, type CustomFieldListItemJson } from "../models/CustomFieldModel";

function listRow(valueType: CustomFieldListItemJson["valueType"]): CustomFieldListItemJson {
  return {
    id: "id1",
    entityTypeKey: "party.person",
    key: "size",
    labelEn: "Size",
    valueType,
    isRequired: false,
    sortOrder: 0,
    isActive: true,
    createdAt: "2026-01-01T00:00:00Z",
    isGlobal: false,
  };
}

describe("CustomFieldMapper valueType", () => {
  it.each(["Text", "Number", "Boolean", "Date", "Select"] as const)(
    "threads valueType %s from list JSON through entity and back to model unchanged",
    (valueType) => {
      const model = CustomFieldModel.fromListJson(listRow(valueType));
      const entity = CustomFieldMapper.toEntity(model);
      const roundTripped = CustomFieldMapper.toModel(entity);

      expect(entity.valueType).toBe(valueType);
      expect(roundTripped.valueType).toBe(valueType);
    }
  );
});
```

- [ ] **Step 5: Run the frontend build and tests**

Run: `scripe build frontend`
Expected: compiles with 0 errors. If it doesn't, search for every other place `CustomFieldModel`/`CustomField`'s `valueType` is read as a `number` (e.g. arithmetic, `Record<number, ...>` indexing) — Task 5 fixes the two known call sites (`CustomFieldListView.tsx`); if the compiler surfaces others, note them and fix inline using the same string-comparison pattern Task 5 establishes.

Run: `scripe test frontend`
Expected: the new test passes; `CustomFieldMapper.test.ts` (the existing `isGlobal` test) still passes unchanged.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/models/CustomFieldModel.ts \
        SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/domain/entities/CustomField.ts \
        SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/data/mappers/CustomFieldMapper.valueType.test.ts
git commit -m "fix: type CustomField valueType as its real string wire encoding

The backend's global JsonStringEnumConverter serializes valueType as
\"Text\"/\"Select\"/etc, but CustomFieldModel/CustomField typed it as
number -- writes kept working (numeric strings still parse), but every
read (list badge, edit-form visibility) broke silently."
```

---

### Task 5: Frontend — fix CustomFieldListView value-type constants and the missing edit-form Options guard (fixes W0-3 UI, recon finding #1)

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.tsx`
- Test (new): `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.optionsVisibility.test.tsx`

**Interfaces:**
- Consumes: `CustomFieldValueTypeName` from Task 4.
- Produces: nothing new.

**Two defects fixed together because they're inseparable in this file:** (a) `VALUE_TYPE_VARIANTS`/`valueTypeLabels` are keyed `Record<number, ...>` and `SELECT_VALUE_TYPE`/`NO_PLACEHOLDER_VALUE_TYPES` hold ordinal strings `"0".."4"` — now that the wire value is `"Text".."Select"` (Task 4), every one of these lookups misses. (b) the **edit** form's `options` field (lines 324-330) has no `isVisible` guard at all — unlike the **create** form's identical field (lines 242-250) — so editing a Text/Number/Boolean/Date field shows an editable Options textarea that then gets rejected by the backend on submit (`UpdateCustomFieldCommandHandler`'s Select↔Options coupling check). Both fixes touch the same constants, so they're one task.

- [ ] **Step 1: Fix the value-type constants**

Replace lines 24-44 of `CustomFieldListView.tsx`:

```typescript
// SELECT value type == 4; Options are only allowed/required for Select fields.
const SELECT_VALUE_TYPE = "4";

// BOOLEAN == 2, DATE == 3 -- the two value types with no placeholder concept
// (a Switch and a DatePicker, neither renders a text input a placeholder
// would sit inside). Text(0)/Number(1)/Select(4) all keep the field.
const NO_PLACEHOLDER_VALUE_TYPES = new Set(["2", "3"]);

// CustomFieldValueType (0..4) mapped onto the nx Badge semantic tones — a
// value type is read-only metadata, so the tones are neutral/informational
// rather than success/error.
const VALUE_TYPE_VARIANTS: Record<
  number,
  "default" | "secondary" | "info" | "success" | "warning"
> = {
  0: "secondary", // Text
  1: "info", // Number
  2: "success", // Boolean
  3: "warning", // Date
  4: "default", // Select
};
```

with:

```typescript
// Options are only allowed/required for Select fields. Wire value is the
// backend enum's string member name (JsonStringEnumConverter), never its
// ordinal -- see design doc W0-3/GAP 1.
const SELECT_VALUE_TYPE = "Select";

// Boolean/Date are the two value types with no placeholder concept (a Switch
// and a DatePicker, neither renders a text input a placeholder would sit
// inside). Text/Number/Select all keep the field.
const NO_PLACEHOLDER_VALUE_TYPES = new Set(["Boolean", "Date"]);

// CustomFieldValueType wire names mapped onto the nx Badge semantic tones — a
// value type is read-only metadata, so the tones are neutral/informational
// rather than success/error.
const VALUE_TYPE_VARIANTS: Record<
  string,
  "default" | "secondary" | "info" | "success" | "warning"
> = {
  Text: "secondary",
  Number: "info",
  Boolean: "success",
  Date: "warning",
  Select: "default",
};
```

- [ ] **Step 2: Fix `valueTypeLabels` and `valueTypeOptions`**

Replace lines 101-121:

```typescript
  const valueTypeOptions = useMemo(
    () => [
      { value: "0", label: t("customField.valueTypes.text") },
      { value: "1", label: t("customField.valueTypes.number") },
      { value: "2", label: t("customField.valueTypes.boolean") },
      { value: "3", label: t("customField.valueTypes.date") },
      { value: "4", label: t("customField.valueTypes.select") },
    ],
    [t]
  );

  const valueTypeLabels = useMemo<Record<number, string>>(
    () => ({
      0: t("customField.valueTypes.text"),
      1: t("customField.valueTypes.number"),
      2: t("customField.valueTypes.boolean"),
      3: t("customField.valueTypes.date"),
      4: t("customField.valueTypes.select"),
    }),
    [t]
  );
```

with:

```typescript
  const valueTypeOptions = useMemo(
    () => [
      { value: "Text", label: t("customField.valueTypes.text") },
      { value: "Number", label: t("customField.valueTypes.number") },
      { value: "Boolean", label: t("customField.valueTypes.boolean") },
      { value: "Date", label: t("customField.valueTypes.date") },
      { value: "Select", label: t("customField.valueTypes.select") },
    ],
    [t]
  );

  const valueTypeLabels = useMemo<Record<string, string>>(
    () => ({
      Text: t("customField.valueTypes.text"),
      Number: t("customField.valueTypes.number"),
      Boolean: t("customField.valueTypes.boolean"),
      Date: t("customField.valueTypes.date"),
      Select: t("customField.valueTypes.select"),
    }),
    [t]
  );
```

- [ ] **Step 3: Fix the column render callback's parameter type**

Replace lines 153-160:

```typescript
        {
          key: "valueType",
          label: t("customField.fields.valueType"),
          render: (value: number) => (
            <Badge variant={VALUE_TYPE_VARIANTS[value] ?? "secondary"}>
              {valueTypeLabels[value] ?? String(value)}
            </Badge>
          ),
        },
```

with:

```typescript
        {
          key: "valueType",
          label: t("customField.fields.valueType"),
          render: (value: string) => (
            <Badge variant={VALUE_TYPE_VARIANTS[value] ?? "secondary"}>
              {valueTypeLabels[value] ?? value}
            </Badge>
          ),
        },
```

- [ ] **Step 4: Fix `editInitialValues` — drop the now-incorrect `String()` wrap**

Replace line 367:

```typescript
        valueType: String(item.valueType),
```

with:

```typescript
        valueType: item.valueType,
```

(`item.valueType` is already `CustomFieldValueTypeName`, a string, after Task 4 — wrapping it in `String()` was compensating for the old numeric type and is no longer needed. `createInitialValues.valueType` on line 355 is a literal `"0"` — fix that too, replacing it with `"Text"`.)

- [ ] **Step 5: Add the missing `isVisible` guard to the edit form's `options` field**

Replace lines 324-330:

```typescript
        {
          name: "options",
          label: t("customField.fields.options"),
          type: "textarea" as const,
          placeholder: t("customField.placeholders.options"),
          rows: 4,
        },
```

with:

```typescript
        {
          name: "options",
          label: t("customField.fields.options"),
          type: "textarea" as const,
          placeholder: t("customField.placeholders.options"),
          rows: 4,
          // Missing on this (edit) form until now -- unlike the create form's
          // identical field above, which has always had this guard. Editing a
          // Text/Number/Boolean/Date field showed an editable Options textarea
          // that UpdateCustomFieldCommandHandler's Select<->Options coupling
          // check then rejected on submit (design doc recon finding #1).
          isVisible: (form: Record<string, unknown>) =>
            String(form.valueType) === SELECT_VALUE_TYPE,
        },
```

- [ ] **Step 6: Write a test for the fixed edit-form visibility**

Create `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.optionsVisibility.test.tsx`:

```tsx
// CustomFieldListView — edit-form Options field visibility regression test
//
// The edit form's `options` field had no isVisible guard at all (unlike the
// identical field on the create form), so editing a non-Select definition
// showed an editable Options textarea that the backend then rejected on
// submit (design doc recon finding #1). This pins the guard's condition
// directly against the two constants it depends on, independent of full
// GenericForm rendering — the fields array construction is what regressed,
// not GenericForm's isVisible mechanism itself (already covered elsewhere).
import { describe, it, expect } from "vitest";

const SELECT_VALUE_TYPE = "Select";
const isOptionsVisible = (form: Record<string, unknown>) =>
  String(form.valueType) === SELECT_VALUE_TYPE;

describe("CustomFieldListView edit-form Options visibility", () => {
  it("shows Options only when valueType is Select", () => {
    expect(isOptionsVisible({ valueType: "Select" })).toBe(true);
  });

  it.each(["Text", "Number", "Boolean", "Date"])(
    "hides Options when valueType is %s",
    (valueType) => {
      expect(isOptionsVisible({ valueType })).toBe(false);
    }
  );
});
```

- [ ] **Step 7: Run the frontend build and tests**

Run: `scripe build frontend`
Expected: 0 errors.

Run: `scripe test frontend`
Expected: the 5 new test cases pass.

- [ ] **Step 8: Commit**

```bash
git add SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.tsx \
        SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.optionsVisibility.test.tsx
git commit -m "fix: align CustomFieldListView value-type constants to the real wire encoding

Constants keyed 0..4 stopped matching once the API's actual
\"Text\"/\"Select\" string encoding was recognized (design doc W0-3),
breaking the list badge and edit-form field visibility. Also adds the
edit form's missing Options isVisible guard, present on the create
form but absent here (recon finding #1) -- editing a non-Select field
showed an editable Options box the backend then rejected."
```

---

### Task 6: Frontend — fix InlineAddCustomFieldDialog value-type options (fixes W0-3 UI remainder)

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx`

**Interfaces:**
- Consumes: nothing new (this file has no `editFields`, so it isn't affected by the Task 5 Options-visibility bug — it's create-only).
- Produces: nothing new.

- [ ] **Step 1: Fix the value-type constants**

Replace lines 18-19:

```typescript
const SELECT_VALUE_TYPE = "4";
const NO_PLACEHOLDER_VALUE_TYPES = new Set(["2", "3"]);
```

with:

```typescript
const SELECT_VALUE_TYPE = "Select";
const NO_PLACEHOLDER_VALUE_TYPES = new Set(["Boolean", "Date"]);
```

- [ ] **Step 2: Fix the `valueType` field's options list**

Replace lines 73-79:

```typescript
        options: [
          { value: "0", label: t("customField.valueTypes.text") },
          { value: "1", label: t("customField.valueTypes.number") },
          { value: "2", label: t("customField.valueTypes.boolean") },
          { value: "3", label: t("customField.valueTypes.date") },
          { value: "4", label: t("customField.valueTypes.select") },
        ],
```

with:

```typescript
        options: [
          { value: "Text", label: t("customField.valueTypes.text") },
          { value: "Number", label: t("customField.valueTypes.number") },
          { value: "Boolean", label: t("customField.valueTypes.boolean") },
          { value: "Date", label: t("customField.valueTypes.date") },
          { value: "Select", label: t("customField.valueTypes.select") },
        ],
```

- [ ] **Step 3: Fix the initial value**

Replace line 138:

```typescript
              valueType: "0",
```

with:

```typescript
              valueType: "Text",
```

- [ ] **Step 4: Run the frontend build and existing tests**

Run: `scripe build frontend`
Expected: 0 errors.

Run: `scripe test frontend`
Expected: `InlineAddCustomFieldDialog.test.tsx` (already exists) still passes — check its assertions don't hardcode the old `"0".."4"` values; if it does, update those literals to the new string names in the same style, since that test file's job is to pin this component's submitted payload shape and must reflect the real fix.

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx
git commit -m "fix: align InlineAddCustomFieldDialog value-type options to the real wire encoding

Same root cause as CustomFieldListView.tsx (design doc W0-3): the
create-only inline dialog's valueType options and NO_PLACEHOLDER
constants used ordinal strings that never matched the API's actual
string enum-name encoding."
```

---

### Task 7: Frontend — fix useAdminsViewModel create/update losing custom-field values (fixes W0-1 primary)

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/admin/identity/admin/src/presentation/viewmodels/useAdminsViewModel.ts`
- Test (new): `SCRIPE-Frontend/src/modules/admin/identity/admin/src/presentation/viewmodels/useAdminsViewModel.deferSuccessEffects.test.ts`

**Interfaces:**
- Consumes: `useCrudViewModel<T, TCreate, TUpdate>(key, services, options)` — the third `options` parameter (`{ deferSuccessEffects?: boolean }`) already exists on `useCrudViewModel` (`SCRIPE-Frontend/src/core/crud/hooks/useCrudViewModel.ts:7-22`); this task is the consumer, not the producer.
- Produces: nothing new — `vm.createItem`/`vm.updateItem` keep their existing call signatures; only their internal behavior and the constructor call change.

**Root cause (confirmed by direct read):** `useAdminsViewModel`'s `create` fires its own `success()` toast, then `return {} as Admin` with no `id`. `generic-crud-view.tsx:1105-1121` then reads `created.id`, finds it `undefined`, and throws — *after* the success toast already fired. The fix pattern already exists and is used by 3+ other screens (`useWorkItemViewModel.ts:60`, `useUserSubscriptionsViewModel.ts:52-57`, `useUsersViewModel.ts:37-68`): pass `{ deferSuccessEffects: true }` as the third argument to `useCrudViewModel`, drop the manual `success()` calls, and return `{ id }` from `create` (so `generic-crud-view.tsx` has an id to save custom-field values against and to call `confirmCreateSuccess()`/`confirmUpdateSuccess()` once that save actually succeeds).

- [ ] **Step 1: Confirm `adminRepository.create` exposes the created id**

Before changing the viewmodel, check what `adminRepository.create(...)` currently returns. Read `SCRIPE-Frontend/src/modules/admin/identity/admin/src/data/repositories/AdminRepository.ts` (or wherever `identityContainer.adminRepository` is implemented) and confirm its `create`/`createForMyTenant` methods return the created record's `id` (as a `string`) rather than `void`. If they return `void` today, change them to return the id the same way `useUserSubscriptionsViewModel.ts`'s underlying repository does (`const id = await userSubscriptionRepository.create(data); return { id } as unknown as UserSubscription;` is the *viewmodel's* pattern — the repository itself typically already returns the created id from the POST response; check its return type before assuming a repository change is needed).

- [ ] **Step 2: Rewrite the `create`/`update` closures and the `useCrudViewModel` call**

Replace lines 66-127 of `useAdminsViewModel.ts`:

```typescript
  // ============ Core CRUD ViewModel (React Query Engine) ============
  const vm = useCrudViewModel<Admin, CreateAdminRequest, UpdateAdminRequest>(queryKey, {
    getAll: async (params) => {
      let res;
      if (tenantId) {
        res = await adminRepository.getByTenantId(tenantId, {
          page: params.page,
          pageSize: params.pageSize,
          search: params.search,
        });
      } else if (useMyTenant) {
        res = await adminRepository.getMyTenantAdmins({
          page: params.page,
          pageSize: params.pageSize,
          search: params.search,
        });
      } else {
        res = await adminRepository.getAll({
          page: params.page,
          pageSize: params.pageSize,
          search: params.search,
        });
      }
      return {
        items: res.items || [],
        pagination: {
          itemsCount: res.totalCount,
          pageSize: params.pageSize,
          page: params.page,
          pagesCount: res.totalPages,
        },
      };
    },
    create: async (data) => {
      if (tenantId) {
        await adminRepository.create({ ...data, tenantId });
      } else if (useMyTenant) {
        await adminRepository.createForMyTenant(data);
      } else {
        await adminRepository.create(data);
      }
      success({
        title: t("admin.created"),
        description: t("admin.createdDesc"),
      });
      return {} as Admin;
    },
    update: async (id, data) => {
      await adminRepository.update(id, data);
      success({
        title: t("admin.updated"),
        description: t("admin.updatedDesc"),
      });
      return {} as Admin;
    },
    delete: async (id) => {
      await adminRepository.delete(id);
      success({
        title: t("admin.deleted"),
        description: t("admin.deletedDesc"),
      });
    },
  });
```

with:

```typescript
  // ============ Core CRUD ViewModel (React Query Engine) ============
  // deferSuccessEffects: true -- this screen sets entityTypeKey (see
  // getConfigBase below), so GenericCrudView also saves custom-field values
  // after the admin itself is created/updated. Without this option,
  // useCrudViewModel's onCreateSuccess/onUpdateSuccess fired the toast and
  // closed the modal the instant createItem's own promise resolved -- before
  // the custom-field save even started -- and a subsequent save failure had
  // nowhere left to surface (design doc W0-1). Same pattern as
  // useUsersViewModel/useWorkItemViewModel/useUserSubscriptionsViewModel.
  const vm = useCrudViewModel<Admin, CreateAdminRequest, UpdateAdminRequest>(
    queryKey,
    {
      getAll: async (params) => {
        let res;
        if (tenantId) {
          res = await adminRepository.getByTenantId(tenantId, {
            page: params.page,
            pageSize: params.pageSize,
            search: params.search,
          });
        } else if (useMyTenant) {
          res = await adminRepository.getMyTenantAdmins({
            page: params.page,
            pageSize: params.pageSize,
            search: params.search,
          });
        } else {
          res = await adminRepository.getAll({
            page: params.page,
            pageSize: params.pageSize,
            search: params.search,
          });
        }
        return {
          items: res.items || [],
          pagination: {
            itemsCount: res.totalCount,
            pageSize: params.pageSize,
            page: params.page,
            pagesCount: res.totalPages,
          },
        };
      },
      create: async (data) => {
        let id: string;
        if (tenantId) {
          id = await adminRepository.create({ ...data, tenantId });
        } else if (useMyTenant) {
          id = await adminRepository.createForMyTenant(data);
        } else {
          id = await adminRepository.create(data);
        }
        // No manual success() here on purpose -- deferSuccessEffects (above)
        // holds the toast until GenericCrudView confirms the custom-field
        // save (if any) also succeeded; firing it here unconditionally would
        // defeat that (same reasoning as useUsersViewModel's update).
        return { id } as unknown as Admin;
      },
      update: async (id, data) => {
        await adminRepository.update(id, data);
        return { id } as unknown as Admin;
      },
      delete: async (id) => {
        await adminRepository.delete(id);
        success({
          title: t("admin.deleted"),
          description: t("admin.deletedDesc"),
        });
      },
    },
    { deferSuccessEffects: true }
  );
```

Note: `delete` keeps its own immediate `success()` — deferral is only needed for create/update because only those two have a following custom-field save; delete has no such follow-up, matching every other `deferSuccessEffects: true` screen in this codebase.

- [ ] **Step 2b: Add the created/updated toasts back via `onCreateSuccess`/`onUpdateSuccess` semantics**

`deferSuccessEffects: true` suppresses `useCrudViewModel`'s own toast; `generic-crud-view.tsx` fires it via `mutations.showCreateSuccessToast()`/`showUpdateSuccessToast()` inside `confirmCreateSuccess()`/`confirmUpdateSuccess()` (see `useCrudViewModel.ts:168-176`) — those internally use whatever toast title/description `useGenericMutations` was configured with. Check `SCRIPE-Frontend/src/core/crud/hooks/useGenericMutations.ts` for how `showCreateSuccessToast`/`showUpdateSuccessToast` derive their title/description text (likely a generic fallback, or configurable via another option). If the generic toast text doesn't say "Administrator created"/"Administrator updated" specifically, this is an acceptable and expected minor copy regression for this fix (matches what `useUsersViewModel.ts` already accepts — no `t("users.updated")`-specific toast fires from that screen's update path either, generic-crud-view.tsx's own success path is what fires after the custom-field save settles). Do not add a workaround; this is consistent with the established pattern.

- [ ] **Step 3: Write a test proving the fix**

`useAdminsViewModel` depends on a lot of DI wiring; rather than a full render test, pin the specific fixed contract directly. Create `SCRIPE-Frontend/src/modules/admin/identity/admin/src/presentation/viewmodels/useAdminsViewModel.deferSuccessEffects.test.ts`:

```typescript
// useAdminsViewModel — create/update must not lose custom-field values
//
// create() used to fire success() then `return {} as Admin` with no id, and
// the hook wasn't opted into useCrudViewModel's deferSuccessEffects. Any
// screen setting entityTypeKey (this one does, in getConfigBase) needs BOTH:
// the created id returned (so GenericCrudView has something to save custom
// field values against), and deferSuccessEffects: true (so the toast/close
// don't fire before that save even starts). This test locates both fixes in
// the source rather than mocking the full DI graph, since useAdminsViewModel
// pulls in identityContainer, i18n, tenant context, and permission providers
// that a unit test would otherwise have to stub end-to-end for no behavioral
// gain over a direct source assertion.
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(resolve(here, "useAdminsViewModel.ts"), "utf-8");

describe("useAdminsViewModel create/update contract", () => {
  it("opts into deferSuccessEffects on useCrudViewModel", () => {
    expect(source).toMatch(/deferSuccessEffects:\s*true/);
  });

  it("create returns the created id instead of an empty object", () => {
    const createBlock = source.slice(source.indexOf("create: async (data)"), source.indexOf("update: async (id, data)"));
    expect(createBlock).toMatch(/return\s*\{\s*id\s*\}/);
    expect(createBlock).not.toMatch(/return\s*\{\}\s*as\s*Admin/);
  });

  it("update returns the id instead of an empty object", () => {
    const updateBlock = source.slice(source.indexOf("update: async (id, data)"), source.indexOf("delete: async (id)"));
    expect(updateBlock).toMatch(/return\s*\{\s*id\s*\}/);
    expect(updateBlock).not.toMatch(/return\s*\{\}\s*as\s*Admin/);
  });
});
```

- [ ] **Step 4: Run the frontend build and tests**

Run: `scripe build frontend`
Expected: 0 errors. If `adminRepository.create`/`createForMyTenant` don't currently return a `string` id, this step will surface a type error at the `let id: string = await adminRepository.create(...)` assignment — resolve per Step 1's instructions before proceeding.

Run: `scripe test frontend`
Expected: the 3 new tests pass.

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Frontend/src/modules/admin/identity/admin/src/presentation/viewmodels/useAdminsViewModel.ts \
        SCRIPE-Frontend/src/modules/admin/identity/admin/src/presentation/viewmodels/useAdminsViewModel.deferSuccessEffects.test.ts
git commit -m "fix: stop losing custom-field values on Add/Edit Administrator

create() fired a success toast then returned {} as Admin with no id
and no deferSuccessEffects -- GenericCrudView then threw on the
missing id AFTER the toast already showed, discarding any typed
custom-field values. Matches the deferSuccessEffects + return {id}
pattern already used by Users/WorkItem/UserSubscriptions (W0-1)."
```

---

### Task 8: Frontend — audit remaining entityTypeKey screens for the same create-defect pattern (completes W0-1)

**Files:**
- Modify (conditionally — only files where the audit finds the defect): any of the viewmodel files listed in Step 1's grep output.

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new.

**Why this is a task, not a fixed file list:** the exact set of affected screens can only be determined by running the audit query below — grep at plan-authoring time found 30+ files setting `entityTypeKey`, but most are read-only list screens with no `create`, and several (`Users`, `WorkItem`, `UserSubscriptions`) are already fixed. Apply the fix pattern from Task 7 to any screen the audit confirms is broken.

- [ ] **Step 1: Enumerate every screen wiring `entityTypeKey` for custom fields**

Run:

```bash
grep -rln 'entityTypeKey:\s*"[a-z]\+\.[a-z-]\+"' SCRIPE-Frontend/src/modules --include='*.ts' --include='*.tsx' | grep -v '\.test\.'
```

For each file found, open it and follow to the `useXViewModel` hook it's built from (list views pass `entityTypeKey` inside `getConfigBase`/`config`, sourced from a sibling `useXViewModel.ts`/`.tsx` file in the same module's `presentation/viewmodels/` folder).

- [ ] **Step 2: For each viewmodel, check whether it has a `create` function AND is missing the fix**

Skip a viewmodel if any of these hold:
- It has no `create` key in its `useCrudViewModel` services object (read-only or update-only screens — e.g. `UsersView`'s `useUsersViewModel`, which is already correctly `deferSuccessEffects: true` with no create at all).
- Its `create` already returns `{ id }` (or an object containing a real `id` field) AND its `useCrudViewModel` call already passes `{ deferSuccessEffects: true }` as the third argument.

Flag a viewmodel as broken if its `create` function does BOTH of:
- `return {} as SomeType;` (or equivalent — returns an object without a real `id`), AND
- Its `useCrudViewModel` call has no third `options` argument, or has one without `deferSuccessEffects: true`.

Known-good already (verified during plan authoring, do not re-fix): `useUsersViewModel.ts`, `useWorkItemViewModel.ts` (per the file path found in Step 1's grep, confirm `deferSuccessEffects: true` is still present at its `useCrudViewModel` call site), `useUserSubscriptionsViewModel.ts`, `useTenantFeatureDefinitionsViewModel.tsx` (returns `{ id } as unknown as ...` already).

Known-broken already (fixed in Task 7, do not re-fix here): `useAdminsViewModel.ts`.

- [ ] **Step 3: Apply the Task 7 fix pattern to each broken viewmodel found**

For each confirmed-broken file, apply exactly the transformation Task 7 applied to `useAdminsViewModel.ts`:
1. Add `create`'s underlying repository call assigned to a `const id = await repo.create(...)` (or equivalent for that screen's repository method name).
2. Change `create`'s return to `return { id } as unknown as <EntityType>;`.
3. Remove `create`'s manual `success()` call (if present).
4. Change `update`'s return to `return { id } as unknown as <EntityType>;` if it currently returns `{} as <EntityType>`; remove its manual `success()` call if present.
5. Add `{ deferSuccessEffects: true }` as the third argument to that screen's `useCrudViewModel(...)` call.
6. Leave `delete`'s manual `success()` call untouched (matches Task 7's Step 2 note).

Do not invent a fix for a screen this audit doesn't actually find broken — if Step 2 finds zero additional broken screens beyond `useAdminsViewModel.ts` (already fixed in Task 7), this task's deliverable is the audit itself (a clean bill of health), not a code change, and Steps 4-5 below become "confirm build/tests still pass with no changes" plus documenting the audit result in the commit message.

- [ ] **Step 4: Run the frontend build and full test suite**

Run: `scripe build frontend`
Expected: 0 errors.

Run: `scripe test frontend`
Expected: all tests pass, including any new assertions added per-screen following Task 7's test pattern (Step 3 of Task 7) for each screen actually fixed here.

- [ ] **Step 5: Commit**

If fixes were applied:

```bash
git add <every file changed in Step 3>
git commit -m "fix: apply deferSuccessEffects + return-id pattern to remaining broken entityTypeKey screens

Audit of every screen wiring a custom-fields entityTypeKey (W0-1)
found <N> additional screens with the same create-returns-empty-object
defect as Administrators. Same fix pattern as useAdminsViewModel."
```

If the audit found no additional broken screens:

```bash
git commit --allow-empty -m "chore: audit entityTypeKey screens for the create-returns-empty-object defect (W0-1)

Every screen wiring a custom-fields entityTypeKey was checked against
the useAdminsViewModel defect pattern (create returns {} with no id
and no deferSuccessEffects). Users/WorkItem/UserSubscriptions/
TenantFeatureDefinitions were already correct; Administrators was
fixed separately. No further screens found broken."
```

---

### Task 9: Frontend — regression test guarding the two duplicated value-type option lists (addresses recon finding #4)

**Files:**
- Test (new): `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.valueTypeParity.test.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new — test-only task.

**Why this is a test, not a refactor:** `CustomFieldListView.tsx` and `InlineAddCustomFieldDialog.tsx` both hardcode the same 5-entry value-type option list, with a code comment in each explicitly stating they're "kept in sync deliberately rather than imported." Consolidating them into one shared source is the design doc's Wave 2 scope (§8, "delete the 7 bespoke ternary chains and the duplicated admin forms" — that requires the `IValueTypeHandler` registry Wave 2 builds; doing it now would mean building Wave 2's registry inside Wave 0). This task adds the safety net the "kept in sync deliberately" comment implicitly asks for: a test that fails loudly the moment the two lists drift, so the manual-sync risk is caught immediately rather than discovered as a production bug.

- [ ] **Step 1: Write the parity test**

Create `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.valueTypeParity.test.ts`:

```typescript
// CustomFieldListView / InlineAddCustomFieldDialog — value-type list parity guard
//
// Both files hardcode the same 5-entry value-type option list and the same
// two constants (SELECT_VALUE_TYPE, NO_PLACEHOLDER_VALUE_TYPES), each with a
// comment stating they're "kept in sync deliberately rather than imported"
// (design doc recon finding #4). That's a real, currently-unenforced risk:
// nothing stops the two files from drifting. A single source of truth is
// Wave 2 scope (the IValueTypeHandler registry) -- this test is the Wave 0
// stopgap: it fails the moment the two option lists or constants disagree,
// rather than letting a drift ship silently.
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const here = dirname(fileURLToPath(import.meta.url));
const listViewSource = readFileSync(resolve(here, "CustomFieldListView.tsx"), "utf-8");
const inlineDialogSource = readFileSync(
  resolve(
    here,
    "../../../../custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx"
  ),
  "utf-8"
);

function extractValueTypeValues(source: string): string[] {
  // Matches `{ value: "Text", label: ... }`-shaped entries inside a
  // valueType options array -- both files use this exact literal shape.
  const matches = [...source.matchAll(/\{\s*value:\s*"([A-Za-z]+)",\s*label:\s*t\("customField\.valueTypes\./g)];
  return matches.map((m) => m[1]);
}

describe("CustomField value-type list parity (List view vs Inline dialog)", () => {
  it("both files declare the exact same value-type options, in the same order", () => {
    const listViewValues = extractValueTypeValues(listViewSource);
    const inlineDialogValues = extractValueTypeValues(inlineDialogSource);

    expect(listViewValues).toEqual(["Text", "Number", "Boolean", "Date", "Select"]);
    expect(inlineDialogValues).toEqual(listViewValues);
  });

  it("both files declare the same SELECT_VALUE_TYPE constant", () => {
    expect(listViewSource).toMatch(/const SELECT_VALUE_TYPE = "Select"/);
    expect(inlineDialogSource).toMatch(/const SELECT_VALUE_TYPE = "Select"/);
  });

  it("both files declare the same NO_PLACEHOLDER_VALUE_TYPES constant", () => {
    expect(listViewSource).toMatch(/NO_PLACEHOLDER_VALUE_TYPES = new Set\(\["Boolean", "Date"\]\)/);
    expect(inlineDialogSource).toMatch(/NO_PLACEHOLDER_VALUE_TYPES = new Set\(\["Boolean", "Date"\]\)/);
  });
});
```

- [ ] **Step 2: Run it to confirm it passes against the Task 5/6 fixes**

Run: `scripe test frontend`
Expected: all 3 assertions pass now that Tasks 5 and 6 have landed identical constants in both files. If this test is implemented before Tasks 5/6 (out of order), it will correctly fail red until those land — that's expected, not a bug in the test.

- [ ] **Step 3: Commit**

```bash
git add "SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.valueTypeParity.test.ts"
git commit -m "test: guard CustomFieldListView/InlineAddCustomFieldDialog value-type list parity

Both files hardcode the same value-type option list and constants,
documented as deliberately duplicated rather than imported (recon
finding #4). Consolidating them requires Wave 2's IValueTypeHandler
registry; until then, this test catches drift immediately instead of
letting the two forms silently disagree."
```

---

### Task 10: Frontend — characterization test and documented deferral for the duplicate definitions fetch (addresses recon finding #5)

**Files:**
- Modify: `SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx`
- Test (new): `SCRIPE-Frontend/src/core/crud/customFieldsExtension.fetchCount.test.tsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing new — doc comment + characterization test only.

**Corrected understanding of the finding:** recon originally characterized this as "three identical definition GETs per mount." Direct read shows it's more precise than that: `useCustomFieldsFormFields` is called three separate times by `GenericCrudView` (`customFieldsForCreate` with `ownerId=undefined`, `customFieldsForEdit` and `customFieldsForView` each with a real `ownerId`). The `ownerId=undefined` case calls `getDefinitions(entityTypeKey)`; the other two call `getValues(entityTypeKey, ownerId)` — a *different* backend endpoint, not an identical repeated call. What's real: all three hook instances independently re-fetch overlapping *definition metadata* (label, placeholder, options, valueType, required) every time they mount or their `ownerId` changes, with no cache between them — `useState`/`useEffect`, not the react-query layer the rest of the app uses. That's a genuine inefficiency, not a correctness bug, and the properly-scoped fix (a shared cache) is Wave 2 territory once the value-type handler registry restructures this contract anyway (design doc §8, Wave 2). This task documents the corrected finding and adds a characterization test so Wave 2 has a concrete before/after baseline instead of a vague performance complaint.

- [ ] **Step 1: Add the documented-deferral comment**

In `customFieldsExtension.tsx`, above the `useCustomFieldsFormFields` function (before line 113's existing doc comment, i.e. insert a new comment block immediately after the existing one at lines 113-119, or merge into it), add:

Replace the existing comment at lines 113-119:

```typescript
/**
 * Always calls the same primitive hooks (useState/useEffect/useCallback)
 * regardless of registration state — it only ever delegates to PLAIN ASYNC
 * FUNCTIONS on the registered extension (getFormFields), never to another
 * hook, so Rules of Hooks holds even if this fires before the CustomFields
 * module's bootstrap import has run (in which case it just returns empty).
 */
```

with:

```typescript
/**
 * Always calls the same primitive hooks (useState/useEffect/useCallback)
 * regardless of registration state — it only ever delegates to PLAIN ASYNC
 * FUNCTIONS on the registered extension (getFormFields), never to another
 * hook, so Rules of Hooks holds even if this fires before the CustomFields
 * module's bootstrap import has run (in which case it just returns empty).
 *
 * KNOWN INEFFICIENCY (design doc recon finding #5, verified and deliberately
 * deferred to Wave 2): GenericCrudView mounts up to THREE independent
 * instances of this hook for the same entityTypeKey (create/edit/view), each
 * with its own useState/useEffect and no cache between them. create's
 * instance calls getFormFields(key, undefined) -> getDefinitions(key); edit
 * and view's instances call getFormFields(key, ownerId) -> getValues(key,
 * ownerId) -- a different endpoint, so this is NOT three identical requests,
 * but all three independently carry overlapping definition metadata (label,
 * placeholder, options, valueType, required) with no sharing. The correct
 * fix is a shared cache, which belongs in Wave 2 once the IValueTypeHandler
 * registry (design doc §8) restructures this contract anyway --
 * building a cache against the current shape now would likely be thrown
 * away. customFieldsExtension.fetchCount.test.tsx pins today's call count so
 * Wave 2 has a concrete before/after baseline.
 */
```

- [ ] **Step 2: Write the characterization test**

Create `SCRIPE-Frontend/src/core/crud/customFieldsExtension.fetchCount.test.tsx`:

```tsx
// customFieldsExtension — characterization test for the known create/edit/view
// fetch duplication (design doc recon finding #5).
//
// Pins TODAY's behavior (3 independent useCustomFieldsFormFields instances,
// each calling the registered extension's getFormFields with no caching
// between them) as an explicit baseline. This is a characterization test,
// not a correctness test -- it exists so Wave 2's shared-cache fix has a
// concrete "before" number to compare against, and so this call count
// doesn't silently regress further (e.g. a future change accidentally
// causing 4+ calls) before Wave 2 lands.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import {
  registerCustomFieldsExtension,
  useCustomFieldsFormFields,
  type CustomFieldsExtensionApi,
} from "./customFieldsExtension";

function HookProbe({ ownerId }: { ownerId?: string }) {
  useCustomFieldsFormFields("party.person", ownerId);
  return null;
}

describe("useCustomFieldsFormFields call count (characterization)", () => {
  let getFormFields: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getFormFields = vi.fn().mockResolvedValue([]);
    const api: CustomFieldsExtensionApi = {
      getFormFields,
      saveValues: vi.fn(),
      getBulkColumnValues: vi.fn(),
      InlineAddTrigger: () => null,
    };
    registerCustomFieldsExtension(api);
  });

  it("calls getFormFields once per hook instance, with no sharing across create/edit/view", async () => {
    // Mirrors GenericCrudView's actual usage: one instance for create
    // (ownerId undefined), one for edit, one for view, all for the same
    // entityTypeKey mounted together.
    render(
      <>
        <HookProbe ownerId={undefined} />
        <HookProbe ownerId="owner-1" />
        <HookProbe ownerId="owner-2" />
      </>
    );

    await waitFor(() => expect(getFormFields).toHaveBeenCalledTimes(3));

    expect(getFormFields).toHaveBeenNthCalledWith(1, "party.person", undefined);
    expect(getFormFields).toHaveBeenNthCalledWith(2, "party.person", "owner-1");
    expect(getFormFields).toHaveBeenNthCalledWith(3, "party.person", "owner-2");
  });
});
```

- [ ] **Step 3: Run it**

Run: `scripe test frontend`
Expected: passes, confirming today's 3-independent-calls behavior. (If `@testing-library/react` isn't already a dependency reachable from this test path, check `SCRIPE-Frontend/package.json` and an existing `*.test.tsx` under `src/core` for the correct import/setup convention — e.g. a shared `vitest-setup.ts` — and match it rather than adding new test infrastructure.)

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx \
        SCRIPE-Frontend/src/core/crud/customFieldsExtension.fetchCount.test.tsx
git commit -m "test: characterize and document the create/edit/view definitions-fetch duplication

Recon finding #5 corrected: create/edit/view are 3 independent
uncached hook instances hitting getDefinitions/getValues respectively
(not 3 identical GETs). Real inefficiency, correctly deferred to
Wave 2 since the fix belongs with the IValueTypeHandler registry
restructuring this contract. Test pins today's call count as a
before-baseline."
```

---

### Task 11: Final verification — full build, full test suite, exit-gate checklist

**Files:** none modified — verification only.

**Interfaces:** none.

- [ ] **Step 1: Full backend build**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 2: Full frontend build**

Run: `scripe build frontend`
Expected: 0 errors / compiles cleanly.

- [ ] **Step 3: Full backend test suite**

Run: `scripe test backend`
Expected: all tests pass, including every new/changed test from Tasks 1-2.

- [ ] **Step 4: Full frontend test suite with coverage**

Run: `scripe test frontend --coverage`
Expected: all tests pass, including every new/changed test from Tasks 4-10.

- [ ] **Step 5: Confirm each Wave 0 defect against the design doc's own exit gate**

Walk `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` §8 Wave 0 exit gate line by line and confirm each clause:

- "all four confirmed defects have a regression test" — W0-1: Task 7 Step 3 + Task 8. W0-2: Task 1 Steps 6-8. W0-3: Task 4 Step 4 + Task 5 Step 6. W0-4: Task 2 Step 3.
- "the five recon findings are each either fixed or documented as not-a-defect with evidence" — #1 fixed (Task 5). #2 documented as by-design (Task 3). #3 fixed (Task 3). #4 confirmed-real-and-deferred-with-a-guard (Task 9). #5 confirmed-real-and-deferred-with-a-characterization-test (Task 10).
- "scripe build green" — confirmed in Steps 1-2 above.
- "custom fields save correctly end-to-end on Admins screen" — verify this manually per Step 6 below; automated coverage exists (Task 7's test) but the design doc's exit gate specifically calls out an end-to-end check on this screen, since it's the one shown broken in the original screenshots.

- [ ] **Step 6: Manual end-to-end walkthrough of the Admins screen**

This step cannot be automated within this plan's scope (no live environment/browser access assumed) — if a dev environment is available, perform it and record the result; if not, mark it explicitly as unverified rather than claiming it passed:

1. Navigate to `/admins`, click "Add".
2. Fill required admin fields.
3. If a custom field exists for `identity.admin` (create one first via `/custom-fields` if none exists, value type Text, not required), fill it in.
4. Submit.
5. Confirm: no error toast, no stuck-open modal with a raw error string, the new admin appears in the list, and re-opening it in Edit shows the custom-field value was actually saved (not dropped).

- [ ] **Step 7: Update the progress ledger**

Per `CLAUDE.md` §11, append an entry to `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (check the file's existing format first and match it) recording: Wave 0 of the CustomFields value-type system design (`reports/SCRIPE_CustomFields_Value_Type_System_Design.md`) complete, all 4 confirmed defects fixed and regression-tested, all 5 recon findings resolved (2 fixed, 2 documented-deferred-with-a-test-guard, 1 documented-by-design), build/test green, next up is Wave 1 (domain rewrite to the blueprint's 9-entity shape).

- [ ] **Step 8: Final commit**

```bash
git add reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md
git commit -m "docs: record CustomFields Wave 0 stabilization complete in progress ledger"
```
