# Custom Fields — Phase 1 (Platform Core) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the value-storage entity, registry extension, and API for Custom Fields so any registered entity type can store and retrieve typed per-record values, with zero UI consumer yet (that's Phase 3).

**Architecture:** A new `CustomFieldValue` entity (typed columns, one row per record × definition) lives in the existing `CustomFields` module and is never referenced by other modules — ownership is polymorphic via `EntityTypeKey` + `OwnerEntityId`, matching `WorkItem`'s established pattern. `IEntityTypeRegistry` gains a `PermissionResource` per entity type so value reads/writes authorize against the *owning* module's permission (e.g. `party-people.view`), not a Custom Fields admin permission. Three gates run in order on every value request: type is registered → caller holds the owner resource's permission → record exists in caller's tenant (via the already-built `IEntityExistenceRegistry`).

**Tech Stack:** .NET 10 / EF Core (SqlServer + PostgreSql + Oracle), AstraFlow.Mediator (CQRS), xUnit + NSubstitute + FluentAssertions, TypeScript/React frontend groundwork (Vitest), `scripe` CLI for migrations.

## Global Constraints

- Never use raw `dotnet`/`pnpm` commands for build/migrate/test. `scripe build backend`/`scripe build frontend` only verify compilation (`dotnet build` / Next.js production build) — they do NOT run tests. `scripe test backend`/`scripe test frontend` run the actual test suites (`dotnet test` against the full solution; `vitest run`). Use `scripe db add-migration`/`scripe db update` for migrations. Use the right one for what a step actually needs to prove.
- Commit messages: no Claude/Anthropic references, no `Co-Authored-By` with an AI tool name (`CLAUDE.md` §18).
- No cross-module EF navigation/FK. `CustomFieldValue → CustomField` is an in-module FK (both in `CustomFields.Domain`), which is allowed.
- Every entity is `ISoftDeletable` via the base `Entity<TId>` — `CustomFieldValue` rows are **never soft-deleted on clear**; clearing nulls the four `Value*` columns in place (Oracle has no filtered/partial index, so a soft-deleted row would still collide with the unique index the next time that field is set).
- All 20 existing `IEntityTypeCatalog.Register(...)` calls must supply a real, verified `permissionResource` — the registry throws at startup if one is missing. Values below are copied from the actual `IModulePermissionProvider` files, not guessed.
- Design of record: [`reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md`](SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md). Read it if a task references "the design doc."

---

### Task 1: `IEntityTypeRegistry` gains `PermissionResource`, fails fast when missing

**Files:**
- Modify: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityTypeRegistry.cs`
- Modify: `SCRIPE-Backend/src/Core/Core.Application/Services/EntityTypeRegistry.cs`
- Test: `SCRIPE-Backend/tests/Core.Application.Tests/Services/EntityTypeRegistryTests.cs` (new file)

**Interfaces:**
- Produces: `EntityTypeItem.PermissionResource` (string, non-empty), `IEntityTypeRegistry.Register(string key, string owningModule, string displayNameEn, string displayNameAr, string permissionResource)` — 5-arg, breaking change to the 4-arg signature.

- [ ] **Step 1: Write the failing tests**

```csharp
using Core.Application.Services;
using FluentAssertions;
using Xunit;

namespace Core.Application.Tests.Services;

public sealed class EntityTypeRegistryTests
{
    private readonly EntityTypeRegistry _registry = new();

    [Fact]
    public void Register_ShouldStorePermissionResource()
    {
        _registry.Register("test.thing", "TestModule", "Thing", "شيء", "things");

        var item = _registry.Get("test.thing");

        item.Should().NotBeNull();
        item!.PermissionResource.Should().Be("things");
    }

    [Fact]
    public void Register_ShouldThrow_WhenPermissionResourceIsNull()
    {
        var act = () => _registry.Register("test.thing", "TestModule", "Thing", "شيء", null!);

        act.Should().Throw<ArgumentException>();
    }

    [Fact]
    public void Register_ShouldThrow_WhenPermissionResourceIsEmpty()
    {
        var act = () => _registry.Register("test.thing", "TestModule", "Thing", "شيء", "");

        act.Should().Throw<ArgumentException>();
    }

    [Fact]
    public void Register_ShouldThrow_WhenPermissionResourceIsWhitespace()
    {
        var act = () => _registry.Register("test.thing", "TestModule", "Thing", "شيء", "   ");

        act.Should().Throw<ArgumentException>();
    }

    [Fact]
    public void Register_ShouldBeIdempotent_FirstRegistrationWins()
    {
        _registry.Register("test.thing", "TestModule", "Thing", "شيء", "things");
        _registry.Register("test.thing", "OtherModule", "Other", "آخر", "others");

        _registry.Get("test.thing")!.PermissionResource.Should().Be("things");
    }
}
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `scripe test backend`
Expected: FAIL to compile — `EntityTypeRegistryTests.cs` calls the 5-arg `Register` overload, which doesn't exist yet.

- [ ] **Step 3: Update `IEntityTypeRegistry.cs`**

```csharp
namespace Core.Application.Abstractions;

/// <summary>
/// A single registered entity-type entry. Provides a stable, cross-module key
/// (e.g. "party.person", "hrms.staff-member") plus display metadata, the
/// owning module, and the permission resource that guards this entity type's
/// data (including its custom-field values) — e.g. "party-people", so a
/// value read/write authorizes against "party-people.view"/".update", never
/// against Custom Fields' own admin permission.
/// </summary>
public sealed class EntityTypeItem
{
    public string Key { get; }
    public string OwningModule { get; }
    public string DisplayNameEn { get; }
    public string DisplayNameAr { get; }
    public string PermissionResource { get; }

    public EntityTypeItem(
        string key, string owningModule, string displayNameEn, string displayNameAr, string permissionResource)
    {
        Key = key;
        OwningModule = owningModule;
        DisplayNameEn = displayNameEn;
        DisplayNameAr = displayNameAr;
        PermissionResource = permissionResource;
    }
}

/// <summary>
/// Centralized registry of stable cross-module entity-type keys.
/// Modules self-register their entity types at startup via
/// <see cref="IEntityTypeCatalog"/>. Consumers (audit, external references,
/// WorkManagement, Analytics, CustomFields) resolve/validate keys here rather
/// than hard-coding entity-type strings. Registered as a singleton.
/// </summary>
public interface IEntityTypeRegistry
{
    /// <summary>
    /// Register an entity type. Idempotent; first registration of a key wins.
    /// </summary>
    /// <param name="permissionResource">
    /// The permission resource that guards this entity type's own data (e.g.
    /// "party-people"). Required and validated non-empty — a registration that
    /// omits it fails startup rather than defaulting to a permissive resource.
    /// </param>
    void Register(string key, string owningModule, string displayNameEn, string displayNameAr, string permissionResource);

    /// <summary>True when the key is a registered, valid entity type.</summary>
    bool IsRegistered(string key);

    /// <summary>Resolve a single entity type, or null when unknown.</summary>
    EntityTypeItem? Get(string key);

    /// <summary>All registered entity types, ordered by owning module then key.</summary>
    IReadOnlyList<EntityTypeItem> GetAll();
}

/// <summary>
/// Implemented by each module to declare the entity types it owns.
/// Discovered at startup and invoked once against the shared
/// <see cref="IEntityTypeRegistry"/> (same auto-discovery pattern as
/// IWebhookEventCatalog).
/// </summary>
public interface IEntityTypeCatalog
{
    void Register(IEntityTypeRegistry registry);
}
```

- [ ] **Step 4: Update `EntityTypeRegistry.cs`**

```csharp
using System.Collections.Concurrent;
using Core.Application.Abstractions;
using Microsoft.Extensions.DependencyInjection;

namespace Core.Application.Services;

/// <summary>
/// Thread-safe singleton registry of cross-module entity-type keys.
/// Modules call Register() at startup (via IEntityTypeCatalog) to declare
/// the entity types they own.
/// </summary>
public sealed class EntityTypeRegistry : IEntityTypeRegistry
{
    private readonly ConcurrentDictionary<string, EntityTypeItem> _types = new(StringComparer.OrdinalIgnoreCase);

    public void Register(string key, string owningModule, string displayNameEn, string displayNameAr, string permissionResource)
    {
        if (string.IsNullOrWhiteSpace(permissionResource))
        {
            throw new ArgumentException(
                $"Entity type '{key}' registered by '{owningModule}' must supply a non-empty " +
                "permissionResource (the permission resource, e.g. \"party-people\", that guards " +
                "reads/writes on this entity type's custom-field values). See " +
                "reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md §5.4.",
                nameof(permissionResource));
        }

        _types.TryAdd(key, new EntityTypeItem(key, owningModule, displayNameEn, displayNameAr, permissionResource));
    }

    public bool IsRegistered(string key) => !string.IsNullOrWhiteSpace(key) && _types.ContainsKey(key);

    public EntityTypeItem? Get(string key) =>
        !string.IsNullOrWhiteSpace(key) && _types.TryGetValue(key, out var item) ? item : null;

    public IReadOnlyList<EntityTypeItem> GetAll() =>
        _types.Values
            .OrderBy(t => t.OwningModule, StringComparer.OrdinalIgnoreCase)
            .ThenBy(t => t.Key, StringComparer.OrdinalIgnoreCase)
            .ToList();
}

/// <summary>
/// Discovers and invokes all registered <see cref="IEntityTypeCatalog"/> implementations.
/// Must be called after WebApplication.Build() so the singleton registry is resolved
/// from the final container.
/// </summary>
public static class EntityTypeCatalogInitializer
{
    public static void InitializeEntityTypeCatalogs(this IServiceProvider services)
    {
        var registry = services.GetRequiredService<IEntityTypeRegistry>();
        foreach (var catalog in services.GetServices<IEntityTypeCatalog>())
        {
            catalog.Register(registry);
        }
    }
}
```

- [ ] **Step 5: Run tests to verify they pass**

This step doesn't compile on its own yet: `CoreEntityTypeCatalog.cs` (Task 2) still calls the old 4-arg `Register` overload, so the solution won't build until Task 2 lands too. Do Task 2 now, then run:

Run: `scripe test backend`
Expected: PASS — all 5 `EntityTypeRegistryTests` facts.

- [ ] **Step 6: Commit (after Task 2 lands — these two are one atomic change)**

---

### Task 2: `CoreEntityTypeCatalog` supplies real permission resources for all 20 keys

**Files:**
- Modify: `SCRIPE-Backend/src/Core/Core.Application/CoreEntityTypeCatalog.cs`
- Modify: `SCRIPE-Backend/tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs` (add one fact)

**Interfaces:**
- Consumes: `IEntityTypeRegistry.Register(key, owningModule, displayNameEn, displayNameAr, permissionResource)` from Task 1.

**Verified permission resources** (copied from the actual `IModulePermissionProvider` files — not guessed):

| Key | Resource |
|---|---|
| `organization.legal-entity` | `legal-entities` |
| `organization.business-unit` | `business-units` |
| `organization.branch` | `branches` |
| `organization.site` | `sites` |
| `organization.department` | `departments` |
| `organization.team` | `teams` |
| `party.party` | `parties` |
| `party.person` | `party-people` |
| `party.organization` | `party-organizations` |
| `party.role` | `party-roles` |
| `party.relationship` | `party-relationships` |
| `party.contact-point` | `contact-points` |
| `party.merge-candidate` | `merge-candidates` |
| `hrms.staff-member` | `staff-members` |
| `hrms.employment-record` | `employment-records` |
| `hrms.staff-assignment` | `staff-assignments` |
| `hrms.staff-competency` | `staff-competencies` |
| `hrms.qualification` | `qualifications` |
| `hrms.certification` | `certifications` |
| `hrms.staff-availability` | `staff-availabilities` |

- [ ] **Step 1: Update `CoreEntityTypeCatalog.cs`**

```csharp
using Core.Application.Abstractions;

namespace Core.Application;

/// <summary>
/// Declares the canonical, cross-module entity-type keys for the SCRIPE
/// foundation and the Phase 2A operating-model modules. Centralizing them here
/// keeps the keys stable and discoverable; audit logs, external references,
/// WorkManagement links, and Analytics events reference these instead of
/// hard-coded strings.
///
/// Keys follow "{module}.{entity}" in kebab-case. When a product module (2B+)
/// is added it should ship its own IEntityTypeCatalog rather than extending
/// this core catalog.
///
/// Implements <see cref="IEntityTypeCatalog"/> for auto-discovery at startup.
/// </summary>
internal sealed class CoreEntityTypeCatalog : IEntityTypeCatalog
{
    public void Register(IEntityTypeRegistry registry)
    {
        // ── Organization Core ──────────────────────────────────────────
        registry.Register("organization.legal-entity", "OrganizationCore", "Legal Entity", "الكيان القانوني", "legal-entities");
        registry.Register("organization.business-unit", "OrganizationCore", "Business Unit", "وحدة الأعمال", "business-units");
        registry.Register("organization.branch", "OrganizationCore", "Branch", "الفرع", "branches");
        registry.Register("organization.site", "OrganizationCore", "Site", "الموقع", "sites");
        registry.Register("organization.department", "OrganizationCore", "Department", "القسم", "departments");
        registry.Register("organization.team", "OrganizationCore", "Team", "الفريق", "teams");

        // ── Party & Relationship Kernel ────────────────────────────────
        registry.Register("party.party", "PartyKernel", "Party", "الطرف", "parties");
        registry.Register("party.person", "PartyKernel", "Party Person", "الشخص", "party-people");
        registry.Register("party.organization", "PartyKernel", "Party Organization", "المؤسسة", "party-organizations");
        registry.Register("party.role", "PartyKernel", "Party Role", "دور الطرف", "party-roles");
        registry.Register("party.relationship", "PartyKernel", "Party Relationship", "علاقة الطرف", "party-relationships");
        registry.Register("party.contact-point", "PartyKernel", "Contact Point", "نقطة الاتصال", "contact-points");
        registry.Register("party.merge-candidate", "PartyKernel", "Merge Candidate", "مرشح الدمج", "merge-candidates");

        // ── HRMS Core ──────────────────────────────────────────────────
        registry.Register("hrms.staff-member", "Hrms", "Staff Member", "الموظف", "staff-members");
        registry.Register("hrms.employment-record", "Hrms", "Employment Record", "سجل التوظيف", "employment-records");
        registry.Register("hrms.staff-assignment", "Hrms", "Staff Assignment", "تكليف الموظف", "staff-assignments");
        registry.Register("hrms.staff-competency", "Hrms", "Staff Competency", "كفاءة الموظف", "staff-competencies");
        registry.Register("hrms.qualification", "Hrms", "Qualification", "المؤهل", "qualifications");
        registry.Register("hrms.certification", "Hrms", "Certification", "الشهادة", "certifications");
        registry.Register("hrms.staff-availability", "Hrms", "Staff Availability", "توفر الموظف", "staff-availabilities");
    }
}
```

- [ ] **Step 2: Add a completeness fact to `EntityExistenceRegistryCompletenessTests.cs`**

Add this fact inside the existing `EntityExistenceRegistryCompletenessTests` class (same file, same conventions as its three existing facts):

```csharp
    [Fact]
    [Trait("Category", "RuntimeArchitecture")]
    public void EveryRegisteredEntityType_HasANonEmptyPermissionResource()
    {
        // Defense in depth alongside EntityTypeRegistry.Register's own fail-fast throw:
        // proves the real, DI-wired CoreEntityTypeCatalog actually supplies one for every
        // key it registers, not just that the registry *would* reject a bad call.
        var typeRegistry = BuildPopulatedTypeRegistry();

        var withoutResource = typeRegistry.GetAll()
            .Where(t => string.IsNullOrWhiteSpace(t.PermissionResource))
            .Select(t => t.Key)
            .ToList();

        withoutResource.Should().BeEmpty(
            "every registered entity type must supply a non-empty PermissionResource, or " +
            "custom-field value reads/writes for that type have no permission to authorize against");
    }
```

- [ ] **Step 3: Build and run**

Run: `scripe test backend`
Expected: PASS — solution compiles (Task 1 + Task 2 together), all 5 `EntityTypeRegistryTests` facts pass, all 4 `EntityExistenceRegistryCompletenessTests` facts (3 existing + 1 new) pass.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityTypeRegistry.cs SCRIPE-Backend/src/Core/Core.Application/Services/EntityTypeRegistry.cs SCRIPE-Backend/src/Core/Core.Application/CoreEntityTypeCatalog.cs SCRIPE-Backend/tests/Core.Application.Tests/Services/EntityTypeRegistryTests.cs SCRIPE-Backend/tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs
git commit -m "feat(core): resolve permission resource per registered entity type"
```

---

### Task 3: `CustomFieldValue` domain entity + stale comment fix

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldValue.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Enums/CustomFieldValueType.cs`

**Interfaces:**
- Produces: `CustomFieldValue` with `Id, TenantId, CustomFieldId, CustomFieldNavigation, EntityTypeKey, OwnerEntityId, ValueText, ValueNumber, ValueBoolean, ValueDate`.

No test-first step here — this is a plain data class with no behavior; its correctness is exercised by Task 5's repository and Task 10/11's handler tests.

- [ ] **Step 1: Create `CustomFieldValue.cs`**

```csharp
using Core.Domain.Abstractions;
using Core.Domain.Primitives;

namespace CustomFields.Domain.Entities;

/// <summary>
/// One stored value for one CustomField definition on one host record. The host is
/// referenced polymorphically by its stable entity-type key plus the record's own id --
/// never a cross-module foreign key -- so CustomFields stays decoupled from every other
/// module's schema (same pattern as WorkItem). Exactly one Value* column is populated,
/// selected by the owning definition's ValueType; a cleared field is a row with all
/// Value* columns null (rows are never deleted on clear -- see
/// reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md §5.3).
/// </summary>
public class CustomFieldValue : AuditableEntity<Guid>, ITenantAwareEntity
{
    public Guid? TenantId { get; set; }

    /// <summary>Owning definition. Same module and DbContext, so a real FK is legal here.</summary>
    public Guid CustomFieldId { get; set; }
    public CustomField CustomFieldNavigation { get; set; } = null!;

    /// <summary>Denormalized from the definition so owner lookups are a single-table index seek.</summary>
    public string EntityTypeKey { get; set; } = null!;

    /// <summary>Id of the host record in its own module (no cross-module FK).</summary>
    public Guid OwnerEntityId { get; set; }

    public string? ValueText { get; set; }      // Text, Select
    public decimal? ValueNumber { get; set; }   // Number
    public bool? ValueBoolean { get; set; }     // Boolean
    public DateTime? ValueDate { get; set; }    // Date, stored UTC
}
```

- [ ] **Step 2: Fix the stale doc comment on `CustomFieldValueType.cs`**

```csharp
namespace CustomFields.Domain.Enums;

/// <summary>
/// How a custom field's stored value is interpreted. Values are persisted in
/// typed columns on CustomFieldValue (one populated per row, selected by this
/// enum), not as an untyped JSON blob -- see
/// reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md §4 (D1).
/// </summary>
public enum CustomFieldValueType
{
    Text = 0,
    Number = 1,
    Boolean = 2,
    Date = 3,
    Select = 4,
}
```

- [ ] **Step 3: Build**

Run: `scripe build backend`
Expected: PASS — new file compiles; `CustomFieldValue` is not yet wired into the DbContext (Task 4), so nothing references it yet, but it must compile standalone.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldValue.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Enums/CustomFieldValueType.cs
git commit -m "feat(custom-fields): add CustomFieldValue domain entity"
```

---

### Task 4: EF configuration + `DbSet` wiring

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/CustomFieldValueConfiguration.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs`

**Interfaces:**
- Consumes: `CustomFieldValue` (Task 3).
- Produces: `CustomFieldsDbContext.CustomFieldValues` `DbSet<CustomFieldValue>`.

- [ ] **Step 1: Create `CustomFieldValueConfiguration.cs`**

```csharp
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using CustomFields.Domain.Entities;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public class CustomFieldValueConfiguration : IEntityTypeConfiguration<CustomFieldValue>
{
    public void Configure(EntityTypeBuilder<CustomFieldValue> builder)
    {
        builder.HasKey(e => e.Id);

        // Tenant-scoped query index (global tenant filter runs on every read).
        builder.HasIndex(e => e.TenantId);

        builder.Property(e => e.EntityTypeKey)
            .IsRequired()
            .HasMaxLength(100);

        // Matches CustomField.Options's width -- already proven on all three
        // providers by an existing shipped migration.
        builder.Property(e => e.ValueText)
            .HasMaxLength(4000);

        // Explicit precision: SqlServer/PostgreSql/Oracle default differently.
        builder.Property(e => e.ValueNumber)
            .HasPrecision(18, 6);

        // One row per (tenant, entity type, owner record, field definition).
        builder.HasIndex(e => new { e.TenantId, e.EntityTypeKey, e.OwnerEntityId, e.CustomFieldId })
            .IsUnique();

        // Supports cascade-purge when a definition is hard-deleted by the
        // soft-delete cleanup job, and "is this definition in use" checks.
        builder.HasIndex(e => e.CustomFieldId);

        builder.HasOne(e => e.CustomFieldNavigation)
            .WithMany()
            .HasForeignKey(e => e.CustomFieldId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
```

- [ ] **Step 2: Add the `DbSet` to `CustomFieldsDbContext.cs`**

```csharp
using Core.Application.Abstractions;
using Core.Infrastructure.Database;
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CustomFields.Infrastructure.Persistence;

/// <summary>
/// /// CustomFields module database context.
/// /// NOTE: Audit logs and notifications are centralized in the Identity module.
/// /// This DbContext does NOT implement IAuditDbContext or INotificationDbContext.
/// /// </summary>
public abstract class CustomFieldsDbContext : BaseDbContext
{
    public CustomFieldsDbContext(
    DbContextOptions options,
    DatabaseOptions databaseOptions,
    ICurrentUser? currentUser = null)
    : base(options, databaseOptions, currentUser)
    {
    }

    /// <summary>
    /// Override schema - null means use provider default (dbo for SQL Server).
    /// Set to a specific value if this module uses a custom schema.
    /// </summary>
    protected override string? Schema => null;

    // ── DbSets ──────────────────────────────────────────────
    public DbSet<CustomField> CustomFields => Set<CustomField>();
    public DbSet<CustomFieldValue> CustomFieldValues => Set<CustomFieldValue>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CustomFieldsDbContext).Assembly);
        // Tenant isolation: apply the global TenantId query filter to all tenant-aware
        // entities (matches every mature module; CustomField/CustomFieldValue own tenant data).
        ApplyTenantFilters(modelBuilder);
    }
}
```

`CustomFieldValueConfiguration` is picked up automatically by the existing `ApplyConfigurationsFromAssembly` call — no other wiring needed. `ApplyTenantFilters` already scopes any `ITenantAwareEntity` in the model, so `CustomFieldValue` gets the tenant filter for free.

- [ ] **Step 3: Build**

Run: `scripe build backend`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/CustomFieldValueConfiguration.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs
git commit -m "feat(custom-fields): configure CustomFieldValue persistence"
```

---

### Task 5: Repository — `ICustomFieldValueRepository` / `CustomFieldValueRepository`, plus one addition to the existing definitions repository

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldValueRepository.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldValueRepository.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldRepository.cs` (add one method)
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldRepository.cs` (implement it)

**Interfaces:**
- Produces: `ICustomFieldRepository.GetActiveByEntityTypeAsync(string entityTypeKey, CancellationToken ct)` → `IReadOnlyList<CustomField>`.
- Produces: `ICustomFieldValueRepository.GetByOwnerAsync(string entityTypeKey, Guid ownerId, CancellationToken ct)` → `IReadOnlyList<CustomFieldValue>` (tracked, not `AsNoTracking` — the command handler in Task 11 mutates these in place).
- Produces: `ICustomFieldValueRepository : IRepository<CustomFieldValue, Guid>` (inherits `AddAsync`, `GetByIdAsync`, etc.).

- [ ] **Step 1: Add `GetActiveByEntityTypeAsync` to `ICustomFieldRepository.cs`**

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

using Entity = Entities.CustomField;

/// <summary>
/// CustomField repository interface.
/// </summary>
public interface ICustomFieldRepository : IRepository<Entity, Guid>
{
    /// <summary>
    /// Get a paginated list of custom-field definitions with optional search and
    /// optional filtering by the entity-type key they extend.
    /// </summary>
    Task<(IReadOnlyList<Entity> Items, int TotalCount)> GetPagedAsync(
        int page,
        int pageSize,
        string? search = null,
        string? entityTypeKey = null,
        CancellationToken ct = default);

    /// <summary>
    /// Check whether a custom field with the given machine key already exists for
    /// the same entity-type key (uniqueness is scoped per tenant + entity type +
    /// key). The active tenant scope is applied by the DbContext global filter.
    /// </summary>
    Task<bool> KeyExistsAsync(
        string entityTypeKey,
        string key,
        Guid? excludeId = null,
        CancellationToken ct = default);

    /// <summary>
    /// All active (non-deleted, IsActive) definitions for one entity type, ordered
    /// by SortOrder then Key -- the order a value-bearing form renders its fields in.
    /// Unbounded (unlike GetPagedAsync) since a value read/write needs the full set.
    /// </summary>
    Task<IReadOnlyList<Entity>> GetActiveByEntityTypeAsync(
        string entityTypeKey,
        CancellationToken ct = default);
}
```

- [ ] **Step 2: Implement it in `CustomFieldRepository.cs`**

Add this method to the existing class (leave `GetPagedAsync` and `KeyExistsAsync` untouched):

```csharp
    public async Task<IReadOnlyList<Entity>> GetActiveByEntityTypeAsync(
        string entityTypeKey,
        CancellationToken ct = default)
    {
        return await AsNoTracking()
            .Where(e => e.EntityTypeKey == entityTypeKey && e.IsActive)
            .OrderBy(e => e.SortOrder)
            .ThenBy(e => e.Key)
            .ToListAsync(ct);
    }
```

- [ ] **Step 3: Create `ICustomFieldValueRepository.cs`**

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

using Entity = Entities.CustomFieldValue;

/// <summary>
/// CustomFieldValue repository interface.
/// </summary>
public interface ICustomFieldValueRepository : IRepository<Entity, Guid>
{
    /// <summary>
    /// All stored values for one owner record, tracked (not AsNoTracking) --
    /// SaveEntityCustomFieldValuesCommandHandler mutates these rows in place
    /// on the same DbContext instance rather than calling Update() explicitly.
    /// </summary>
    Task<IReadOnlyList<Entity>> GetByOwnerAsync(
        string entityTypeKey,
        Guid ownerId,
        CancellationToken ct = default);
}
```

- [ ] **Step 4: Create `CustomFieldValueRepository.cs`**

```csharp
using Core.Infrastructure.Persistence;
using CustomFields.Domain.Interfaces;
using CustomFields.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CustomFields.Infrastructure.Persistence.Repositories;

using Entity = CustomFields.Domain.Entities.CustomFieldValue;

/// <summary>
/// CustomFieldValue repository implementation. All queries run under the
/// CustomFieldsDbContext global tenant filter, so results are scoped to the
/// active tenant automatically.
/// </summary>
public class CustomFieldValueRepository : Repository<Entity, Guid>, ICustomFieldValueRepository
{
    public CustomFieldValueRepository(CustomFieldsDbContext context)
        : base(context) { }

    public async Task<IReadOnlyList<Entity>> GetByOwnerAsync(
        string entityTypeKey,
        Guid ownerId,
        CancellationToken ct = default)
    {
        return await AsQueryable()
            .Where(v => v.EntityTypeKey == entityTypeKey && v.OwnerEntityId == ownerId)
            .ToListAsync(ct);
    }
}
```

- [ ] **Step 5: Build**

Run: `scripe build backend`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldRepository.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldRepository.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldValueRepository.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldValueRepository.cs
git commit -m "feat(custom-fields): add CustomFieldValue repository"
```

---

### Task 6: DI registration

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`

**Interfaces:**
- Consumes: `ICustomFieldValueRepository` / `CustomFieldValueRepository` (Task 5).

- [ ] **Step 1: Register the repository**

In `AddCustomFieldsModule`, immediately after the existing `services.AddScoped<ICustomFieldRepository, CustomFieldRepository>();` line, add:

```csharp
        services.AddScoped<ICustomFieldValueRepository, CustomFieldValueRepository>();
```

Add the using at the top if not already covered by the existing `using CustomFields.Domain.Interfaces;` / `using CustomFields.Infrastructure.Persistence.Repositories;` lines (both already present in this file).

- [ ] **Step 2: Build**

Run: `scripe build backend`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs
git commit -m "feat(custom-fields): register CustomFieldValue repository in DI"
```

---

### Task 7: Generate and apply migrations

**Files:**
- Create (generated): `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/{SqlServer,Oracle,PostgreSql}/*_AddCustomFieldValues.cs` (+ `.Designer.cs`, updated `*ModelSnapshot.cs`)

- [ ] **Step 1: Generate migrations for all three providers**

```bash
scripe db add-migration AddCustomFieldValues -m CustomFields
```

Expected output: `Successfully generated SqlServer migration.` / `Oracle` / `PostgreSql` — one line each, all three succeed.

- [ ] **Step 2: Inspect the generated migration's Up() for at least one provider**

Read the generated `*_AddCustomFieldValues.cs` for one provider (e.g. PostgreSql) and confirm it creates the `CustomFieldValues` table with: `ValueNumber` at precision (18,6), `ValueText` at max length 4000, the unique index on `(TenantId, EntityTypeKey, OwnerEntityId, CustomFieldId)`, the non-unique index on `TenantId`, the non-unique index on `CustomFieldId`, and a foreign key to `CustomFields(Id)` with `ON DELETE CASCADE`. If any of these are missing, the EF configuration in Task 4 has a mistake — fix it there (not by hand-editing the generated migration) and regenerate.

- [ ] **Step 3: Apply migrations**

```bash
scripe db update -m CustomFields
```

Expected: applies cleanly against the local dev database, no errors.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/
git commit -m "feat(custom-fields): add CustomFieldValues table migration (SqlServer/Oracle/PostgreSql)"
```

---

### Task 8: Persistence-level tenant isolation test

**Files:**
- Modify: `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs`

**Interfaces:**
- Consumes: `PostgreSqlCustomFieldsDbContext(DbContextOptions<PostgreSqlCustomFieldsDbContext>, DatabaseOptions, ICurrentUser?)`, the file's own private `TestCurrentUser` and `CreateDatabaseOptions()` helpers.

This proves the global tenant filter actually applies to the new table, using the exact harness this file already uses for Hrms/WorkManagement/Marketplace/Compliance/Entitlements — a real Postgres database via `TestWebApplicationFactory`, reset by Respawn between tests.

- [ ] **Step 1: Write the failing test**

Add this fact to the existing `TenantQueryFilterTests` class:

```csharp
    [Fact]
    public async Task TenantFilters_ShouldScopeCustomFieldValueTenantRows()
    {
        var tenantA = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
        var tenantB = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
        var fieldId = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc");

        await using (var context = CreateCustomFieldsContext(tenantA))
        {
            context.CustomFields.Add(new CustomField
            {
                Id = fieldId,
                TenantId = tenantA,
                EntityTypeKey = "party.person",
                Key = "shirt_size",
                LabelEn = "Shirt Size",
                ValueType = CustomFieldValueType.Text,
                IsActive = true,
            });
            await context.SaveChangesAsync();
        }

        await using (var context = CreateCustomFieldsContext(tenantA))
        {
            context.CustomFieldValues.AddRange(
                new CustomFieldValue
                {
                    Id = Guid.NewGuid(), TenantId = tenantA, CustomFieldId = fieldId,
                    EntityTypeKey = "party.person", OwnerEntityId = Guid.NewGuid(), ValueText = "tenant-a-value",
                },
                new CustomFieldValue
                {
                    Id = Guid.NewGuid(), TenantId = tenantB, CustomFieldId = fieldId,
                    EntityTypeKey = "party.person", OwnerEntityId = Guid.NewGuid(), ValueText = "tenant-b-value",
                }
            );
            await context.SaveChangesAsync();
        }

        await using var tenantAContext = CreateCustomFieldsContext(tenantA);

        var visibleValues = await tenantAContext
            .CustomFieldValues
            .Select(v => v.ValueText)
            .ToListAsync();

        visibleValues.Should().Equal("tenant-a-value");

        await using var systemContext = CreateCustomFieldsContext(null);

        var systemVisibleCount = await systemContext.CustomFieldValues.CountAsync();

        systemVisibleCount.Should().Be(0);
    }

    private PostgreSqlCustomFieldsDbContext CreateCustomFieldsContext(Guid? tenantId)
    {
        var options = new DbContextOptionsBuilder<PostgreSqlCustomFieldsDbContext>()
            .UseNpgsql(Factory.ConnectionString)
            .Options;

        return new PostgreSqlCustomFieldsDbContext(
            options,
            CreateDatabaseOptions(),
            new TestCurrentUser(tenantId)
        );
    }
```

Add these two usings to the top of the file, alongside the existing `Hrms.Domain.Entities` / `Hrms.Infrastructure.Persistence` pair:

```csharp
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using CustomFields.Infrastructure.Persistence;
```

- [ ] **Step 2: Run to verify it compiles and passes**

Run: `scripe test backend`

This runs `dotnet test` against the full backend solution, including `API.IntegrationTests` (only skipped automatically if the Docker daemon isn't running, in which case start Docker first — `TestWebApplicationFactory` needs a real Postgres instance for this test). Since Tasks 3–7 already landed `CustomFieldValues`, this should compile on the first attempt; the fact itself should PASS immediately since the tenant filter is inherited infrastructure (`ApplyTenantFilters`), not new logic being introduced here. If it fails at runtime rather than compile time, the bug is in Task 4's EF configuration — investigate there, not in this test.
Expected: PASS — this fact plus the existing `TenantQueryFilterTests` facts and the rest of the solution's tests.

- [ ] **Step 3: Commit**

```bash
git add SCRIPE-Backend/tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs
git commit -m "test(custom-fields): verify tenant isolation on CustomFieldValues"
```

---

### Task 9: Response/request DTOs

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/EntityCustomFieldValueResponse.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/SaveCustomFieldValuesRequest.cs`

**Interfaces:**
- Produces: `EntityCustomFieldValueResponse(string CustomFieldId, string Key, string LabelEn, string? LabelAr, CustomFieldValueType ValueType, bool IsRequired, string[]? Options, int SortOrder, object? Value)`.
- Produces: `SaveCustomFieldValuesRequest(Dictionary<string, object>? Values)` — `Dictionary<string, object>` matches the codebase's existing convention for a dynamic-shaped JSON body (`PreviewTemplateRequest.SampleData` in `MessageTemplatesController.cs:216`).

- [ ] **Step 1: Create `EntityCustomFieldValueResponse.cs`**

```csharp
using CustomFields.Domain.Enums;

namespace CustomFields.Application.DTOs;

/// <summary>
/// One entity type's custom-field definition merged with its stored value (if any)
/// for a specific owner record, or with Value = null when listing definitions for
/// a not-yet-created record (the create-form shape). Value's runtime JSON type
/// follows ValueType: string (Text/Select), number (Number), boolean (Boolean),
/// ISO-8601 UTC string (Date), or null.
/// </summary>
public sealed record EntityCustomFieldValueResponse(
    string CustomFieldId,
    string Key,
    string LabelEn,
    string? LabelAr,
    CustomFieldValueType ValueType,
    bool IsRequired,
    string[]? Options,
    int SortOrder,
    object? Value
);
```

- [ ] **Step 2: Create `SaveCustomFieldValuesRequest.cs`**

```csharp
namespace CustomFields.Application.DTOs;

/// <summary>
/// Full-replace body for saving a record's custom-field values, keyed by each
/// definition's machine Key. A key present in the request with the definition's
/// PUT scalar; a key absent from the request clears that definition's stored
/// value for this record. An unrecognized key is rejected, not silently ignored.
/// </summary>
public sealed record SaveCustomFieldValuesRequest(
    Dictionary<string, object>? Values
);
```

- [ ] **Step 3: Build**

Run: `scripe build backend`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/EntityCustomFieldValueResponse.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/DTOs/SaveCustomFieldValuesRequest.cs
git commit -m "feat(custom-fields): add value DTOs"
```

---

### Task 10: `GetEntityCustomFieldValuesQuery` + handler (TDD)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQuery.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/GetEntityCustomFieldValuesQueryHandlerTests.cs` (new file)

**Interfaces:**
- Consumes: `ICustomFieldRepository.GetActiveByEntityTypeAsync` (Task 5), `ICustomFieldValueRepository.GetByOwnerAsync` (Task 5), `IEntityTypeRegistry.Get` (Task 1), `IEntityExistenceRegistry.ExistsAsync` (existing), `ICurrentUser.HasPermission`/`EffectiveTenantId`/`TenantId` (existing), `IIdEncryptionService.TryDecrypt` (existing).
- Produces: `GetEntityCustomFieldValuesQuery(string EntityTypeKey, string? OwnerId) : IQuery<Result<IReadOnlyList<EntityCustomFieldValueResponse>>>, IRequireFeature`.

- [ ] **Step 1: Write the failing tests**

```csharp
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using CustomFields.Application.Queries;
using CustomFields.Domain.Enums;
using CustomFields.Domain.Interfaces;
using FluentAssertions;
using NSubstitute;

namespace CustomFields.Application.Tests.Queries;

using Entity = CustomFields.Domain.Entities.CustomField;
using ValueEntity = CustomFields.Domain.Entities.CustomFieldValue;

public sealed class GetEntityCustomFieldValuesQueryHandlerTests
{
    private readonly ICustomFieldRepository _definitions = Substitute.For<ICustomFieldRepository>();
    private readonly ICustomFieldValueRepository _values = Substitute.For<ICustomFieldValueRepository>();
    private readonly IEntityTypeRegistry _entityTypes = Substitute.For<IEntityTypeRegistry>();
    private readonly IEntityExistenceRegistry _existence = Substitute.For<IEntityExistenceRegistry>();
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IIdEncryptionService _idEncryption = Substitute.For<IIdEncryptionService>();
    private readonly ILocalizer _l = Substitute.For<ILocalizer>();
    private readonly GetEntityCustomFieldValuesQueryHandler _handler;

    public GetEntityCustomFieldValuesQueryHandlerTests()
    {
        _handler = new GetEntityCustomFieldValuesQueryHandler(
            _definitions, _values, _entityTypes, _existence, _currentUser, _idEncryption, _l);
    }

    private static EntityTypeItem PartyPersonType() =>
        new("party.person", "PartyKernel", "Party Person", "الشخص", "party-people");

    [Fact]
    public async Task Handle_ShouldReturnValidation_WhenEntityTypeNotRegistered()
    {
        _entityTypes.Get("bogus.type").Returns((EntityTypeItem?)null);

        var result = await _handler.Handle(
            new GetEntityCustomFieldValuesQuery("bogus.type", null), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidFormat);
    }

    [Fact]
    public async Task Handle_ShouldReturnForbidden_WhenCallerLacksOwnerResourcePermission()
    {
        _entityTypes.Get("party.person").Returns(PartyPersonType());
        _currentUser.HasPermission("party-people.view").Returns(false);

        var result = await _handler.Handle(
            new GetEntityCustomFieldValuesQuery("party.person", null), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.Forbidden);
    }

    [Fact]
    public async Task Handle_ShouldReturnDefinitionsOnly_WhenOwnerIdIsNull()
    {
        _entityTypes.Get("party.person").Returns(PartyPersonType());
        _currentUser.HasPermission("party-people.view").Returns(true);
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity>
            {
                new() { Id = Guid.NewGuid(), EntityTypeKey = "party.person", Key = "shirt_size",
                        LabelEn = "Shirt Size", ValueType = CustomFieldValueType.Text, IsActive = true },
            });
        _idEncryption.Encrypt(Arg.Any<Guid>()).Returns("encrypted-field-id");

        var result = await _handler.Handle(
            new GetEntityCustomFieldValuesQuery("party.person", null), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().ContainSingle();
        result.Value[0].Key.Should().Be("shirt_size");
        result.Value[0].Value.Should().BeNull();
        await _values.DidNotReceive().GetByOwnerAsync(
            Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldReturnNotFound_WhenOwnerIdIsMalformed()
    {
        _entityTypes.Get("party.person").Returns(PartyPersonType());
        _currentUser.HasPermission("party-people.view").Returns(true);
        _idEncryption.TryDecrypt("not-a-real-id").Returns((Guid?)null);

        var result = await _handler.Handle(
            new GetEntityCustomFieldValuesQuery("party.person", "not-a-real-id"), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidId);
    }

    [Fact]
    public async Task Handle_ShouldReturnNotFound_WhenOwnerRecordDoesNotExistInCallerTenant()
    {
        var ownerId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        _entityTypes.Get("party.person").Returns(PartyPersonType());
        _currentUser.HasPermission("party-people.view").Returns(true);
        _currentUser.EffectiveTenantId.Returns(tenantId);
        _idEncryption.TryDecrypt("encrypted-owner-id").Returns(ownerId);
        _existence.ExistsAsync("party.person", ownerId, tenantId, Arg.Any<CancellationToken>())
            .Returns(false);

        var result = await _handler.Handle(
            new GetEntityCustomFieldValuesQuery("party.person", "encrypted-owner-id"), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.NotFound);
    }

    [Fact]
    public async Task Handle_ShouldMergeStoredValue_WhenOwnerRecordExists()
    {
        var ownerId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var fieldId = Guid.NewGuid();
        _entityTypes.Get("party.person").Returns(PartyPersonType());
        _currentUser.HasPermission("party-people.view").Returns(true);
        _currentUser.EffectiveTenantId.Returns(tenantId);
        _idEncryption.TryDecrypt("encrypted-owner-id").Returns(ownerId);
        _existence.ExistsAsync("party.person", ownerId, tenantId, Arg.Any<CancellationToken>())
            .Returns(true);
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity>
            {
                new() { Id = fieldId, EntityTypeKey = "party.person", Key = "shirt_size",
                        LabelEn = "Shirt Size", ValueType = CustomFieldValueType.Text, IsActive = true },
            });
        _values.GetByOwnerAsync("party.person", ownerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>
            {
                new() { CustomFieldId = fieldId, ValueText = "M" },
            });
        _idEncryption.Encrypt(fieldId).Returns("encrypted-field-id");

        var result = await _handler.Handle(
            new GetEntityCustomFieldValuesQuery("party.person", "encrypted-owner-id"), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().ContainSingle();
        result.Value[0].Value.Should().Be("M");
    }
}
```

- [ ] **Step 2: Run to verify they fail**

Run: `scripe test backend`
Expected: FAIL to compile — `GetEntityCustomFieldValuesQuery`/`Handler` don't exist yet.

- [ ] **Step 3: Create `GetEntityCustomFieldValuesQuery.cs`**

```csharp
using Core.Application.Abstractions;
using Core.Application.Common;
using AstraFlow.Mediator;
using CustomFields.Application.DTOs;

namespace CustomFields.Application.Queries;

/// <summary>
/// Get the active custom-field definitions for an entity type, optionally merged
/// with one owner record's stored values. OwnerId null = definitions-only shape
/// for a not-yet-created record's create form; OwnerId set = merged shape for an
/// edit form, and requires the record to exist in the caller's tenant.
/// </summary>
public sealed record GetEntityCustomFieldValuesQuery(
    string EntityTypeKey,
    string? OwnerId
) : IQuery<Result<IReadOnlyList<EntityCustomFieldValueResponse>>>, IRequireFeature
{
    public string RequiredFeatureName => "CustomFields.Enabled";
}
```

- [ ] **Step 4: Create `GetEntityCustomFieldValuesQueryHandler.cs`**

```csharp
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using AstraFlow.Mediator;
using CustomFields.Application.DTOs;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using CustomFields.Domain.Interfaces;

namespace CustomFields.Application.Queries;

/// <summary>
/// Handler for GetEntityCustomFieldValuesQuery. Runs the three security gates in
/// order: entity type is registered, caller holds the owner resource's view
/// permission, and (when an owner id is supplied) the record exists in the
/// caller's tenant.
/// </summary>
public sealed class GetEntityCustomFieldValuesQueryHandler
    : IRequestHandler<GetEntityCustomFieldValuesQuery, Result<IReadOnlyList<EntityCustomFieldValueResponse>>>
{
    private readonly ICustomFieldRepository _definitions;
    private readonly ICustomFieldValueRepository _values;
    private readonly IEntityTypeRegistry _entityTypes;
    private readonly IEntityExistenceRegistry _existence;
    private readonly ICurrentUser _currentUser;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ILocalizer _l;

    public GetEntityCustomFieldValuesQueryHandler(
        ICustomFieldRepository definitions,
        ICustomFieldValueRepository values,
        IEntityTypeRegistry entityTypes,
        IEntityExistenceRegistry existence,
        ICurrentUser currentUser,
        IIdEncryptionService idEncryption,
        ILocalizer localizer)
    {
        _definitions = definitions;
        _values = values;
        _entityTypes = entityTypes;
        _existence = existence;
        _currentUser = currentUser;
        _idEncryption = idEncryption;
        _l = localizer;
    }

    public async Task<Result<IReadOnlyList<EntityCustomFieldValueResponse>>> Handle(
        GetEntityCustomFieldValuesQuery request,
        CancellationToken ct)
    {
        var entityType = _entityTypes.Get(request.EntityTypeKey);
        if (entityType is null)
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.unknownEntityType", new { key = request.EntityTypeKey }]);
        }

        if (!_currentUser.HasPermission($"{entityType.PermissionResource}.view"))
        {
            return Error.Forbidden(ErrorCodes.Forbidden, _l["customFields.values.forbidden"]);
        }

        Guid? ownerId = null;
        if (request.OwnerId is not null)
        {
            var decrypted = _idEncryption.TryDecrypt(request.OwnerId);
            if (decrypted is null || decrypted == Guid.Empty)
            {
                return Error.NotFound(
                    ErrorCodes.InvalidId,
                    _l["entity.invalidId", new { entity = _l.Entity("record") }]);
            }

            var tenantId = _currentUser.EffectiveTenantId;
            var exists = await _existence.ExistsAsync(request.EntityTypeKey, decrypted.Value, tenantId, ct);
            if (!exists)
            {
                return Error.NotFound(ErrorCodes.NotFound, _l.NotFound("record"));
            }

            ownerId = decrypted.Value;
        }

        var definitions = await _definitions.GetActiveByEntityTypeAsync(request.EntityTypeKey, ct);

        var valuesByFieldId = ownerId is null
            ? new Dictionary<Guid, CustomFieldValue>()
            : (await _values.GetByOwnerAsync(request.EntityTypeKey, ownerId.Value, ct))
                .ToDictionary(v => v.CustomFieldId);

        var response = definitions
            .Select(def => ToResponse(def, valuesByFieldId.GetValueOrDefault(def.Id)))
            .ToList();

        return response;
    }

    private EntityCustomFieldValueResponse ToResponse(CustomField definition, CustomFieldValue? value)
    {
        object? scalar = value is null
            ? null
            : definition.ValueType switch
            {
                CustomFieldValueType.Text or CustomFieldValueType.Select => value.ValueText,
                CustomFieldValueType.Number => value.ValueNumber,
                CustomFieldValueType.Boolean => value.ValueBoolean,
                CustomFieldValueType.Date => value.ValueDate,
                _ => null,
            };

        var options = definition.ValueType == CustomFieldValueType.Select
            ? (definition.Options ?? string.Empty).Split('\n', StringSplitOptions.RemoveEmptyEntries)
            : null;

        return new EntityCustomFieldValueResponse(
            _idEncryption.Encrypt(definition.Id),
            definition.Key,
            definition.LabelEn,
            definition.LabelAr,
            definition.ValueType,
            definition.IsRequired,
            options,
            definition.SortOrder,
            scalar);
    }
}
```

- [ ] **Step 5: Run to verify they pass**

Run: `scripe test backend`
Expected: PASS — all 6 `GetEntityCustomFieldValuesQueryHandlerTests` facts.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQuery.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/GetEntityCustomFieldValuesQueryHandlerTests.cs
git commit -m "feat(custom-fields): add GetEntityCustomFieldValuesQuery"
```

---

### Task 11: `SaveEntityCustomFieldValuesCommand` + handler — full replace (TDD)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs` (new file)

**Interfaces:**
- Consumes: everything Task 10 consumes, plus `ICustomFieldsUnitOfWork.SaveChangesAsync` (existing), `ICustomFieldValueRepository.AddAsync` (inherited from `IRepository`).
- Produces: `SaveEntityCustomFieldValuesCommand(string EntityTypeKey, string OwnerId, IReadOnlyDictionary<string, object?> Values) : ICommand, IRequireFeature, IInvalidatesCache`.

This is the highest-risk file in Phase 1 — it is the actual security boundary and the full-replace algorithm. Test it thoroughly.

- [ ] **Step 1: Write the failing tests**

```csharp
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using CustomFields.Application.Abstractions;
using CustomFields.Application.Commands;
using CustomFields.Domain.Enums;
using CustomFields.Domain.Interfaces;
using FluentAssertions;
using NSubstitute;

namespace CustomFields.Application.Tests.Commands;

using Entity = CustomFields.Domain.Entities.CustomField;
using ValueEntity = CustomFields.Domain.Entities.CustomFieldValue;

public sealed class SaveEntityCustomFieldValuesCommandHandlerTests
{
    private readonly ICustomFieldRepository _definitions = Substitute.For<ICustomFieldRepository>();
    private readonly ICustomFieldValueRepository _values = Substitute.For<ICustomFieldValueRepository>();
    private readonly IEntityTypeRegistry _entityTypes = Substitute.For<IEntityTypeRegistry>();
    private readonly IEntityExistenceRegistry _existence = Substitute.For<IEntityExistenceRegistry>();
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IIdEncryptionService _idEncryption = Substitute.For<IIdEncryptionService>();
    private readonly ICustomFieldsUnitOfWork _unitOfWork = Substitute.For<ICustomFieldsUnitOfWork>();
    private readonly ILocalizer _l = Substitute.For<ILocalizer>();
    private readonly SaveEntityCustomFieldValuesCommandHandler _handler;

    private static readonly Guid TenantId = Guid.NewGuid();
    private static readonly Guid OwnerId = Guid.NewGuid();
    private static readonly Guid FieldId = Guid.NewGuid();

    public SaveEntityCustomFieldValuesCommandHandlerTests()
    {
        _handler = new SaveEntityCustomFieldValuesCommandHandler(
            _definitions, _values, _entityTypes, _existence, _currentUser, _idEncryption, _unitOfWork, _l);

        _entityTypes.Get("party.person").Returns(
            new EntityTypeItem("party.person", "PartyKernel", "Party Person", "الشخص", "party-people"));
        _currentUser.HasPermission("party-people.update").Returns(true);
        _currentUser.TenantId.Returns(TenantId);
        _currentUser.EffectiveTenantId.Returns(TenantId);
        _idEncryption.TryDecrypt("encrypted-owner-id").Returns(OwnerId);
        _existence.ExistsAsync("party.person", OwnerId, TenantId, Arg.Any<CancellationToken>()).Returns(true);
    }

    private static SaveEntityCustomFieldValuesCommand Command(Dictionary<string, object?> values) =>
        new("party.person", "encrypted-owner-id", values);

    private Entity TextField(bool required = false) => new()
    {
        Id = FieldId, EntityTypeKey = "party.person", Key = "shirt_size",
        LabelEn = "Shirt Size", ValueType = CustomFieldValueType.Text, IsRequired = required, IsActive = true,
    };

    [Fact]
    public async Task Handle_ShouldReturnValidation_WhenEntityTypeNotRegistered()
    {
        _entityTypes.Get("bogus.type").Returns((EntityTypeItem?)null);

        var result = await _handler.Handle(
            new SaveEntityCustomFieldValuesCommand("bogus.type", "encrypted-owner-id", new()), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidFormat);
    }

    [Fact]
    public async Task Handle_ShouldReturnForbidden_WhenCallerLacksUpdatePermission()
    {
        _currentUser.HasPermission("party-people.update").Returns(false);

        var result = await _handler.Handle(Command(new()), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.Forbidden);
    }

    [Fact]
    public async Task Handle_ShouldReturnNotFound_WhenOwnerRecordDoesNotExistInCallerTenant()
    {
        _existence.ExistsAsync("party.person", OwnerId, TenantId, Arg.Any<CancellationToken>()).Returns(false);

        var result = await _handler.Handle(Command(new()), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.NotFound);
    }

    [Fact]
    public async Task Handle_ShouldReturnValidation_WhenBodyContainsAnUnknownKey()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField() });

        var result = await _handler.Handle(
            Command(new() { ["not_a_real_field"] = "x" }), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidFormat);
        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldReturnValidation_WhenRequiredFieldIsOmitted()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField(required: true) });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(Command(new()), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.Required);
    }

    [Fact]
    public async Task Handle_ShouldCreateNewValueRow_WhenNoneExistsYet()
    {
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField() });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["shirt_size"] = "M" }), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        await _values.Received(1).AddAsync(
            Arg.Is<ValueEntity>(v =>
                v.CustomFieldId == FieldId && v.OwnerEntityId == OwnerId &&
                v.EntityTypeKey == "party.person" && v.TenantId == TenantId && v.ValueText == "M"),
            Arg.Any<CancellationToken>());
        await _unitOfWork.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldUpdateExistingRow_WithoutCreatingANewOne()
    {
        var existing = new ValueEntity { Id = Guid.NewGuid(), CustomFieldId = FieldId, ValueText = "S" };
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField() });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity> { existing });

        var result = await _handler.Handle(
            Command(new() { ["shirt_size"] = "L" }), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        existing.ValueText.Should().Be("L");
        await _values.DidNotReceive().AddAsync(Arg.Any<ValueEntity>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldClearExistingRowInPlace_WhenFieldOmittedAndNotRequired()
    {
        var existing = new ValueEntity { Id = Guid.NewGuid(), CustomFieldId = FieldId, ValueText = "S" };
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { TextField(required: false) });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity> { existing });

        var result = await _handler.Handle(Command(new()), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        existing.ValueText.Should().BeNull();
        await _values.DidNotReceive().AddAsync(Arg.Any<ValueEntity>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldRejectSelectValue_NotInAllowedOptions()
    {
        var selectField = new Entity
        {
            Id = FieldId, EntityTypeKey = "party.person", Key = "size", LabelEn = "Size",
            ValueType = CustomFieldValueType.Select, Options = "S\nM\nL", IsActive = true,
        };
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { selectField });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["size"] = "XXL" }), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidFormat);
        await _unitOfWork.DidNotReceive().SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldRejectNumberValue_WhenNotParseable()
    {
        var numberField = new Entity
        {
            Id = FieldId, EntityTypeKey = "party.person", Key = "age", LabelEn = "Age",
            ValueType = CustomFieldValueType.Number, IsActive = true,
        };
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { numberField });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        var result = await _handler.Handle(
            Command(new() { ["age"] = "not-a-number" }), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.InvalidFormat);
    }

    [Fact]
    public async Task Handle_ShouldStoreBooleanValue_OnTheBooleanColumn()
    {
        var boolField = new Entity
        {
            Id = FieldId, EntityTypeKey = "party.person", Key = "is_captain", LabelEn = "Is Captain",
            ValueType = CustomFieldValueType.Boolean, IsActive = true,
        };
        _definitions.GetActiveByEntityTypeAsync("party.person", Arg.Any<CancellationToken>())
            .Returns(new List<Entity> { boolField });
        _values.GetByOwnerAsync("party.person", OwnerId, Arg.Any<CancellationToken>())
            .Returns(new List<ValueEntity>());

        await _handler.Handle(Command(new() { ["is_captain"] = true }), CancellationToken.None);

        await _values.Received(1).AddAsync(
            Arg.Is<ValueEntity>(v => v.ValueBoolean == true && v.ValueText == null),
            Arg.Any<CancellationToken>());
    }
}
```

- [ ] **Step 2: Run to verify they fail**

Run: `scripe test backend`
Expected: FAIL to compile — `SaveEntityCustomFieldValuesCommand`/`Handler` don't exist yet.

- [ ] **Step 3: Create `SaveEntityCustomFieldValuesCommand.cs`**

```csharp
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Caching;

namespace CustomFields.Application.Commands;

/// <summary>
/// Full-replace save of one owner record's custom-field values. A key present in
/// Values sets that definition's scalar; a key absent clears it. An unrecognized
/// key is rejected. Values carries boxed scalars: raw CLR primitives when
/// constructed directly (tests, in-process callers) or System.Text.Json.JsonElement
/// when bound from an HTTP request body -- the handler unwraps either.
/// </summary>
public sealed record SaveEntityCustomFieldValuesCommand(
    string EntityTypeKey,
    string OwnerId,
    IReadOnlyDictionary<string, object?> Values
) : ICommand, IRequireFeature, IInvalidatesCache
{
    public string RequiredFeatureName => "CustomFields.Enabled";
    public string[] CachePrefixesToInvalidate => ["CustomFields:"];
}
```

- [ ] **Step 4: Create `SaveEntityCustomFieldValuesCommandHandler.cs`**

```csharp
using System.Globalization;
using System.Text.Json;
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using AstraFlow.Mediator;
using CustomFields.Application.Abstractions;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using CustomFields.Domain.Interfaces;

namespace CustomFields.Application.Commands;

/// <summary>
/// Handler for SaveEntityCustomFieldValuesCommand. Runs the same three security
/// gates as GetEntityCustomFieldValuesQueryHandler (registered type, update
/// permission, tenant-scoped existence), then full-replaces every active
/// definition's value: present in the body -> validated and set; absent -> any
/// existing row is nulled in place, never deleted (see design doc §5.3).
/// </summary>
public sealed class SaveEntityCustomFieldValuesCommandHandler : IRequestHandler<SaveEntityCustomFieldValuesCommand, Result>
{
    private readonly ICustomFieldRepository _definitions;
    private readonly ICustomFieldValueRepository _values;
    private readonly IEntityTypeRegistry _entityTypes;
    private readonly IEntityExistenceRegistry _existence;
    private readonly ICurrentUser _currentUser;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ICustomFieldsUnitOfWork _unitOfWork;
    private readonly ILocalizer _l;

    public SaveEntityCustomFieldValuesCommandHandler(
        ICustomFieldRepository definitions,
        ICustomFieldValueRepository values,
        IEntityTypeRegistry entityTypes,
        IEntityExistenceRegistry existence,
        ICurrentUser currentUser,
        IIdEncryptionService idEncryption,
        ICustomFieldsUnitOfWork unitOfWork,
        ILocalizer localizer)
    {
        _definitions = definitions;
        _values = values;
        _entityTypes = entityTypes;
        _existence = existence;
        _currentUser = currentUser;
        _idEncryption = idEncryption;
        _unitOfWork = unitOfWork;
        _l = localizer;
    }

    public async Task<Result> Handle(SaveEntityCustomFieldValuesCommand request, CancellationToken ct)
    {
        var entityType = _entityTypes.Get(request.EntityTypeKey);
        if (entityType is null)
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.unknownEntityType", new { key = request.EntityTypeKey }]);
        }

        if (!_currentUser.HasPermission($"{entityType.PermissionResource}.update"))
        {
            return Error.Forbidden(ErrorCodes.Forbidden, _l["customFields.values.forbidden"]);
        }

        var decrypted = _idEncryption.TryDecrypt(request.OwnerId);
        if (decrypted is null || decrypted == Guid.Empty)
        {
            return Error.NotFound(
                ErrorCodes.InvalidId,
                _l["entity.invalidId", new { entity = _l.Entity("record") }]);
        }
        var ownerId = decrypted.Value;

        var tenantId = _currentUser.EffectiveTenantId;
        if (!await _existence.ExistsAsync(request.EntityTypeKey, ownerId, tenantId, ct))
        {
            return Error.NotFound(ErrorCodes.NotFound, _l.NotFound("record"));
        }

        var definitions = await _definitions.GetActiveByEntityTypeAsync(request.EntityTypeKey, ct);
        var definitionsByKey = definitions.ToDictionary(d => d.Key, StringComparer.Ordinal);

        var unknownKeys = request.Values.Keys.Where(k => !definitionsByKey.ContainsKey(k)).ToList();
        if (unknownKeys.Count > 0)
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.unknownKey", new { keys = string.Join(", ", unknownKeys) }]);
        }

        var existingByFieldId = (await _values.GetByOwnerAsync(request.EntityTypeKey, ownerId, ct))
            .ToDictionary(v => v.CustomFieldId);

        foreach (var definition in definitions)
        {
            var hasIncomingValue = request.Values.TryGetValue(definition.Key, out var raw);
            if (!hasIncomingValue && !existingByFieldId.ContainsKey(definition.Id))
            {
                continue;
            }

            var scalar = hasIncomingValue ? ExtractScalar(raw) : null;

            if (definition.IsRequired && scalar is null)
            {
                return Error.Validation(
                    ErrorCodes.Required,
                    _l["customFields.values.required", new { key = definition.Key }]);
            }

            var isNewRow = !existingByFieldId.TryGetValue(definition.Id, out var row);
            row ??= new CustomFieldValue
            {
                Id = Guid.NewGuid(),
                TenantId = _currentUser.TenantId,
                EntityTypeKey = request.EntityTypeKey,
                OwnerEntityId = ownerId,
                CustomFieldId = definition.Id,
            };

            var validationError = AssignScalar(row, definition, scalar);
            if (validationError is not null)
            {
                return validationError;
            }

            if (isNewRow)
            {
                await _values.AddAsync(row, ct);
            }
        }

        await _unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    private static Error? AssignScalar(CustomFieldValue row, CustomField definition, object? scalar)
    {
        row.ValueText = null;
        row.ValueNumber = null;
        row.ValueBoolean = null;
        row.ValueDate = null;

        if (scalar is null)
        {
            return null;
        }

        switch (definition.ValueType)
        {
            case CustomFieldValueType.Text:
                row.ValueText = scalar.ToString();
                return null;

            case CustomFieldValueType.Select:
                var text = scalar.ToString();
                var allowed = (definition.Options ?? string.Empty)
                    .Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
                if (!allowed.Contains(text, StringComparer.Ordinal))
                {
                    return Error.Validation(
                        ErrorCodes.InvalidFormat,
                        $"'{text}' is not one of the allowed options for '{definition.Key}'.");
                }
                row.ValueText = text;
                return null;

            case CustomFieldValueType.Number:
                if (!TryToDecimal(scalar, out var number))
                {
                    return Error.Validation(ErrorCodes.InvalidFormat, $"'{definition.Key}' expects a number.");
                }
                row.ValueNumber = number;
                return null;

            case CustomFieldValueType.Boolean:
                if (!TryToBoolean(scalar, out var boolean))
                {
                    return Error.Validation(ErrorCodes.InvalidFormat, $"'{definition.Key}' expects a boolean.");
                }
                row.ValueBoolean = boolean;
                return null;

            case CustomFieldValueType.Date:
                if (!TryToDate(scalar, out var date))
                {
                    return Error.Validation(ErrorCodes.InvalidFormat, $"'{definition.Key}' expects a date.");
                }
                row.ValueDate = DateTime.SpecifyKind(date, DateTimeKind.Utc);
                return null;

            default:
                return Error.Validation(ErrorCodes.InvalidFormat, $"Unsupported value type for '{definition.Key}'.");
        }
    }

    private static object? ExtractScalar(object? raw)
    {
        if (raw is null)
        {
            return null;
        }

        if (raw is JsonElement element)
        {
            return element.ValueKind switch
            {
                JsonValueKind.Null or JsonValueKind.Undefined => null,
                JsonValueKind.String => element.GetString(),
                JsonValueKind.Number => element.GetDecimal(),
                JsonValueKind.True => true,
                JsonValueKind.False => false,
                _ => throw new InvalidOperationException(
                    $"Unsupported JSON value kind '{element.ValueKind}' for a custom field value."),
            };
        }

        return raw;
    }

    private static bool TryToDecimal(object scalar, out decimal value)
    {
        switch (scalar)
        {
            case decimal d: value = d; return true;
            case double db: value = (decimal)db; return true;
            case int i: value = i; return true;
            case string s when decimal.TryParse(s, NumberStyles.Any, CultureInfo.InvariantCulture, out var parsed):
                value = parsed; return true;
            default: value = default; return false;
        }
    }

    private static bool TryToBoolean(object scalar, out bool value)
    {
        switch (scalar)
        {
            case bool b: value = b; return true;
            case string s when bool.TryParse(s, out var parsed): value = parsed; return true;
            default: value = default; return false;
        }
    }

    private static bool TryToDate(object scalar, out DateTime value)
    {
        switch (scalar)
        {
            case DateTime dt: value = dt; return true;
            case string s when DateTime.TryParse(
                s, CultureInfo.InvariantCulture,
                DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal, out var parsed):
                value = parsed; return true;
            default: value = default; return false;
        }
    }
}
```

- [ ] **Step 5: Run to verify they pass**

Run: `scripe test backend`
Expected: PASS — all 11 `SaveEntityCustomFieldValuesCommandHandlerTests` facts.

- [ ] **Step 6: Commit**

```bash
git add SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommand.cs SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs
git commit -m "feat(custom-fields): add SaveEntityCustomFieldValuesCommand (full replace)"
```

---

### Task 12: Controller

**Files:**
- Create: `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldValuesController.cs`

**Interfaces:**
- Consumes: `GetEntityCustomFieldValuesQuery`, `SaveEntityCustomFieldValuesCommand` (Tasks 10–11), `SaveCustomFieldValuesRequest` (Task 9).

No new unit test here: this controller has zero logic of its own beyond mapping HTTP to the mediator and using the shared `ErrorResult` extension (`API.Extensions.ErrorResultExtensions`), which already has dedicated regression coverage in `CustomFieldsControllerStatusMappingTests.cs` for exactly this Result→HTTP-status mapping. Duplicating that here would test the same shared helper again, not new risk; the actual new logic (the three gates, the full-replace algorithm) is already covered in Tasks 10–11.

- [ ] **Step 1: Create `CustomFieldValuesController.cs`**

```csharp
using API.Extensions;
using Asp.Versioning;
using Core.Infrastructure.Architecture;
using CustomFields.Application.Commands;
using CustomFields.Application.DTOs;
using CustomFields.Application.Queries;
using AstraFlow.Mediator;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace API.Controllers;

/// <summary>
/// Reads and writes a specific record's custom-field values. Unlike
/// CustomFieldsController (definitions, admin-only permission), these endpoints
/// authorize against the OWNER entity type's own permission resource -- resolved
/// per-request from IEntityTypeRegistry, since the permission string depends on
/// the entityTypeKey route parameter and can't be a static [PermissionRequired]
/// attribute. [AdminOnly] is the coarse gate (matches every sibling CRUD
/// controller); the handler enforces the specific resource permission.
/// </summary>
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/custom-fields/values")]
[BelongsToModule("CustomFields")]
[Authorize]
[AdminOnly]
[EnableRateLimiting("per-user")]
public class CustomFieldValuesController : ControllerBase
{
    private readonly ISender _mediator;

    public CustomFieldValuesController(ISender mediator)
    {
        _mediator = mediator;
    }

    /// <summary>
    /// Active definitions for an entity type, values unset -- the create-form shape.
    /// </summary>
    [HttpGet("{entityTypeKey}")]
    [ProducesResponseType(typeof(IReadOnlyList<EntityCustomFieldValueResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetDefinitions(string entityTypeKey, CancellationToken ct = default)
    {
        var query = new GetEntityCustomFieldValuesQuery(entityTypeKey, null);
        var result = await _mediator.Send(query, ct);

        return result.IsSuccess ? Ok(result.Value) : this.ErrorResult(result.Error);
    }

    /// <summary>
    /// Active definitions merged with one owner record's stored values -- the edit-form shape.
    /// </summary>
    [HttpGet("{entityTypeKey}/{ownerId}")]
    [ProducesResponseType(typeof(IReadOnlyList<EntityCustomFieldValueResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetValues(string entityTypeKey, string ownerId, CancellationToken ct = default)
    {
        var query = new GetEntityCustomFieldValuesQuery(entityTypeKey, ownerId);
        var result = await _mediator.Send(query, ct);

        return result.IsSuccess ? Ok(result.Value) : this.ErrorResult(result.Error);
    }

    /// <summary>
    /// Full-replace save of one owner record's custom-field values.
    /// </summary>
    [HttpPut("{entityTypeKey}/{ownerId}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status422UnprocessableEntity)]
    public async Task<IActionResult> SaveValues(
        string entityTypeKey,
        string ownerId,
        [FromBody] SaveCustomFieldValuesRequest request,
        CancellationToken ct = default)
    {
        var command = new SaveEntityCustomFieldValuesCommand(
            entityTypeKey, ownerId, request.Values ?? new Dictionary<string, object>());

        var result = await _mediator.Send(command, ct);

        return result.IsSuccess ? NoContent() : this.ErrorResult(result.Error);
    }
}
```

- [ ] **Step 2: Build**

Run: `scripe build backend`
Expected: PASS. Confirm route registration: `api/v1/custom-fields/values/{entityTypeKey}` (GET), `api/v1/custom-fields/values/{entityTypeKey}/{ownerId}` (GET/PUT) do not collide with `CustomFieldsController`'s `api/v1/custom-fields/{id}` (GET/PUT/DELETE) — they don't, since `values` is a literal path segment ASP.NET Core routing disambiguates before the `{id}` parameter would ever match.

- [ ] **Step 3: Commit**

```bash
git add SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldValuesController.cs
git commit -m "feat(custom-fields): add CustomFieldValuesController"
```

---

### Task 13: Frontend groundwork — no UI consumer yet

**Files:**
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/models/CustomFieldValueModel.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/services/custom-field-value.endpoints.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/domain/interfaces/ICustomFieldValueService.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/services/CustomFieldValueService.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/services/CustomFieldValueService.test.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/domain/interfaces/ICustomFieldValueRepository.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/data/repositories/CustomFieldValueRepository.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/hooks/useEntityCustomFields.ts`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/index.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/di.ts`
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/index.ts`

**Interfaces:**
- Produces: `EntityCustomFieldValueData` (the wire/domain shape — no separate entity-class wrapper; see the note in Step 1 on why this deliberately diverges from `CustomField`'s pattern).
- Produces: `useEntityCustomFields(entityTypeKey: string, ownerId?: string)` → `{ fields, isLoading, error, saveValues }`.
- Produces: `getCustomFieldsContainer().customFieldValueRepository`.

No screen imports any of this yet — that's Phase 3. Verification here is type-check/build only, plus the one service-layer wire-shape test mirroring `CustomFieldService.test.ts`'s convention.

- [ ] **Step 1: Create the model — `CustomFieldValueModel.ts`**

This module skips the `CustomField`-style entity-class-with-getters wrapper deliberately: that wrapper exists because `CustomFieldModel` (wire DTO) differs from what the admin list screen wants to render, and nothing downstream needs encapsulation yet since no screen consumes this until Phase 3, whose exact renderer shape isn't decided. The wire shape *is* the domain shape for now — adding a wrapper class today would be an unused abstraction.

```typescript
/**
 * CustomFieldValue wire shape — one entity type's active definition merged with
 * its stored value (if any) for a specific owner record. Value's runtime type
 * follows valueType: string (Text/Select), number (Number), boolean (Boolean),
 * ISO-8601 UTC string (Date), or null.
 */
export interface EntityCustomFieldValueData {
  customFieldId: string;
  key: string;
  labelEn: string;
  labelAr?: string | null;
  valueType: number;
  isRequired: boolean;
  options?: string[] | null;
  sortOrder: number;
  value: string | number | boolean | null;
}
```

- [ ] **Step 2: Create the endpoints — `custom-field-value.endpoints.ts`**

```typescript
import { V1 } from "@/core/config/api-endpoints/_shared";

export const CUSTOM_FIELD_VALUE_ENDPOINTS = {
  DEFINITIONS: (entityTypeKey: string) => `${V1}/custom-fields/values/${entityTypeKey}`,
  VALUES: (entityTypeKey: string, ownerId: string) =>
    `${V1}/custom-fields/values/${entityTypeKey}/${ownerId}`,
} as const;
```

- [ ] **Step 3: Create `ICustomFieldValueService.ts`**

```typescript
import type { EntityCustomFieldValueData } from "../../data/models/CustomFieldValueModel";

export interface ICustomFieldValueService {
  getDefinitions(entityTypeKey: string): Promise<EntityCustomFieldValueData[]>;
  getValues(entityTypeKey: string, ownerId: string): Promise<EntityCustomFieldValueData[]>;
  saveValues(
    entityTypeKey: string,
    ownerId: string,
    values: Record<string, unknown>
  ): Promise<void>;
}
```

- [ ] **Step 4: Write the failing service test**

```typescript
import { describe, it, expect, vi } from "vitest";
import { CustomFieldValueService } from "./CustomFieldValueService";
import type { IApiService } from "@core/interfaces/api.interface";
import type { EntityCustomFieldValueData } from "../models/CustomFieldValueModel";

function mockApiService(response: EntityCustomFieldValueData[]): IApiService {
  return {
    get: vi.fn().mockResolvedValue(response),
    put: vi.fn().mockResolvedValue(undefined),
  } as unknown as IApiService;
}

describe("CustomFieldValueService", () => {
  it("getDefinitions calls the entity-type-only route", async () => {
    const api = mockApiService([]);
    const service = new CustomFieldValueService(api);

    await service.getDefinitions("party.person");

    expect(api.get).toHaveBeenCalledWith("/v1/custom-fields/values/party.person");
  });

  it("getValues calls the owner-scoped route and returns the merged list", async () => {
    const wireResponse: EntityCustomFieldValueData[] = [
      {
        customFieldId: "encrypted-id",
        key: "shirt_size",
        labelEn: "Shirt Size",
        valueType: 0,
        isRequired: false,
        sortOrder: 0,
        value: "M",
      },
    ];
    const api = mockApiService(wireResponse);
    const service = new CustomFieldValueService(api);

    const result = await service.getValues("party.person", "encrypted-owner-id");

    expect(api.get).toHaveBeenCalledWith(
      "/v1/custom-fields/values/party.person/encrypted-owner-id"
    );
    expect(result[0].value).toBe("M");
  });

  it("saveValues PUTs to the owner-scoped route with a values envelope", async () => {
    const api = mockApiService([]);
    const service = new CustomFieldValueService(api);

    await service.saveValues("party.person", "encrypted-owner-id", { shirt_size: "L" });

    expect(api.put).toHaveBeenCalledWith(
      "/v1/custom-fields/values/party.person/encrypted-owner-id",
      { values: { shirt_size: "L" } }
    );
  });
});
```

`V1` (`SCRIPE-Frontend/src/core/config/api-endpoints/_shared.ts:2`) is the literal string `"/v1"`, not `/api/v1` — confirmed by reading the constant, not assumed. `IApiService`'s implementation prepends whatever base URL/proxy adds the `/api` segment; the endpoint builders in this codebase only ever supply the version-and-below path.

- [ ] **Step 5: Run to verify it fails**

Run: `scripe test frontend`
Expected: FAIL — `CustomFieldValueService` doesn't exist yet.

- [ ] **Step 6: Create `CustomFieldValueService.ts`**

```typescript
import type { IApiService } from "@core/interfaces/api.interface";
import type { EntityCustomFieldValueData } from "../models/CustomFieldValueModel";
import type { ICustomFieldValueService } from "../../domain/interfaces/ICustomFieldValueService";
import { CUSTOM_FIELD_VALUE_ENDPOINTS } from "./custom-field-value.endpoints";

export class CustomFieldValueService implements ICustomFieldValueService {
  constructor(private readonly api: IApiService) {}

  async getDefinitions(entityTypeKey: string): Promise<EntityCustomFieldValueData[]> {
    return this.api.get<EntityCustomFieldValueData[]>(
      CUSTOM_FIELD_VALUE_ENDPOINTS.DEFINITIONS(entityTypeKey)
    );
  }

  async getValues(entityTypeKey: string, ownerId: string): Promise<EntityCustomFieldValueData[]> {
    return this.api.get<EntityCustomFieldValueData[]>(
      CUSTOM_FIELD_VALUE_ENDPOINTS.VALUES(entityTypeKey, ownerId)
    );
  }

  async saveValues(
    entityTypeKey: string,
    ownerId: string,
    values: Record<string, unknown>
  ): Promise<void> {
    await this.api.put(CUSTOM_FIELD_VALUE_ENDPOINTS.VALUES(entityTypeKey, ownerId), { values });
  }
}
```

- [ ] **Step 7: Run to verify it passes**

Run the same command as Step 5.
Expected: PASS — all 3 facts.

- [ ] **Step 8: Create `ICustomFieldValueRepository.ts`**

```typescript
import type { EntityCustomFieldValueData } from "../../data/models/CustomFieldValueModel";

export interface ICustomFieldValueRepository {
  getDefinitions(entityTypeKey: string): Promise<EntityCustomFieldValueData[]>;
  getValues(entityTypeKey: string, ownerId: string): Promise<EntityCustomFieldValueData[]>;
  saveValues(
    entityTypeKey: string,
    ownerId: string,
    values: Record<string, unknown>
  ): Promise<void>;
}
```

- [ ] **Step 9: Create `CustomFieldValueRepository.ts`**

```typescript
import type { ICustomFieldValueRepository } from "../../domain/interfaces/ICustomFieldValueRepository";
import type { ICustomFieldValueService } from "../../domain/interfaces/ICustomFieldValueService";

export class CustomFieldValueRepository implements ICustomFieldValueRepository {
  constructor(private readonly service: ICustomFieldValueService) {}

  getDefinitions(entityTypeKey: string) {
    return this.service.getDefinitions(entityTypeKey);
  }

  getValues(entityTypeKey: string, ownerId: string) {
    return this.service.getValues(entityTypeKey, ownerId);
  }

  saveValues(entityTypeKey: string, ownerId: string, values: Record<string, unknown>) {
    return this.service.saveValues(entityTypeKey, ownerId, values);
  }
}
```

- [ ] **Step 10: Wire the DI container — modify `di.ts`**

Add alongside the existing `CustomField` service/repository construction in `getCustomFieldsContainer()`:

```typescript
import { CustomFieldValueService } from "./custom-field-value/src/data/services/CustomFieldValueService";
import { CustomFieldValueRepository } from "./custom-field-value/src/data/repositories/CustomFieldValueRepository";
import type { ICustomFieldValueService } from "./custom-field-value/src/domain/interfaces/ICustomFieldValueService";
import type { ICustomFieldValueRepository } from "./custom-field-value/src/domain/interfaces/ICustomFieldValueRepository";

export interface CustomFieldsContainer {
  customFieldService: ICustomFieldService;
  customFieldRepository: ICustomFieldRepository;
  customFieldValueService: ICustomFieldValueService;
  customFieldValueRepository: ICustomFieldValueRepository;
}
```

Inside `getCustomFieldsContainer()`, after the existing `customFieldService`/`customFieldRepository` construction:

```typescript
    const customFieldValueService = new CustomFieldValueService(apiService);

    _container = {
      customFieldService,
      customFieldRepository: new CustomFieldRepository(customFieldService),
      customFieldValueService,
      customFieldValueRepository: new CustomFieldValueRepository(customFieldValueService),
    };
```

And add to the `customFieldsContainer` accessor object:

```typescript
export const customFieldsContainer = {
  get customFieldRepository() {
    return getCustomFieldsContainer().customFieldRepository;
  },
  get customFieldValueRepository() {
    return getCustomFieldsContainer().customFieldValueRepository;
  },
};
```

- [ ] **Step 11: Create the hook — `useEntityCustomFields.ts`**

```typescript
import { useCallback, useEffect, useState } from "react";
import { customFieldsContainer } from "../../../di";
import type { EntityCustomFieldValueData } from "../../data/models/CustomFieldValueModel";

interface UseEntityCustomFieldsResult {
  fields: EntityCustomFieldValueData[];
  isLoading: boolean;
  error: Error | null;
  saveValues: (values: Record<string, unknown>) => Promise<void>;
  refetch: () => Promise<void>;
}

/**
 * Fetches the active custom-field definitions for an entity type, merged with
 * one owner record's stored values when ownerId is supplied (edit-form shape),
 * or definitions-only when it isn't (create-form shape). No screen consumes this
 * yet -- wiring into GenericCrudView is Phase 3, whose exact integration shape
 * (an entityTypeKey prop on CrudConfig) is a separate, not-yet-built design.
 */
export function useEntityCustomFields(
  entityTypeKey: string,
  ownerId?: string
): UseEntityCustomFieldsResult {
  const [fields, setFields] = useState<EntityCustomFieldValueData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchFields = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = ownerId
        ? await customFieldsContainer.customFieldValueRepository.getValues(entityTypeKey, ownerId)
        : await customFieldsContainer.customFieldValueRepository.getDefinitions(entityTypeKey);
      setFields(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [entityTypeKey, ownerId]);

  useEffect(() => {
    void fetchFields();
  }, [fetchFields]);

  const saveValues = useCallback(
    async (values: Record<string, unknown>) => {
      if (!ownerId) {
        throw new Error("saveValues requires an ownerId; the record must exist first.");
      }
      await customFieldsContainer.customFieldValueRepository.saveValues(
        entityTypeKey,
        ownerId,
        values
      );
    },
    [entityTypeKey, ownerId]
  );

  return { fields, isLoading, error, saveValues, refetch: fetchFields };
}
```

- [ ] **Step 12: Create the submodule barrel — `custom-field-value/index.ts`**

```typescript
/**
 * CustomFieldValue Submodule Public Exports
 */

// Hooks
export { useEntityCustomFields } from "./src/presentation/hooks/useEntityCustomFields";

// Types
export type { EntityCustomFieldValueData } from "./src/data/models/CustomFieldValueModel";

// Interfaces
export type { ICustomFieldValueRepository } from "./src/domain/interfaces/ICustomFieldValueRepository";
export type { ICustomFieldValueService } from "./src/domain/interfaces/ICustomFieldValueService";
```

- [ ] **Step 13: Add it to the module-level barrel — modify `custom-fields/custom-fields/index.ts`**

```typescript
/**
 * CustomFields Module Public Exports
 */
export * from "./di";
export * from "./permission-constants";
export * from "./custom-field";
export * from "./custom-field-value";
```

- [ ] **Step 14: Build, type-check, and re-run tests**

Run: `scripe build frontend` then `scripe test frontend`
Expected: PASS — full type-check clean, and the Step 6 service test still passes after the DI/barrel wiring in Steps 10–13. No screen imports `useEntityCustomFields` yet, so this is groundwork only, exactly as scoped.

- [ ] **Step 15: Commit**

```bash
git add SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/ SCRIPE-Frontend/src/modules/custom-fields/custom-fields/di.ts SCRIPE-Frontend/src/modules/custom-fields/custom-fields/index.ts
git commit -m "feat(custom-fields): add frontend groundwork for custom-field values"
```

---

## Phase 1 exit gates (from the design doc §5.8 — verify all before declaring Phase 1 done)

- [ ] `scripe build backend` clean.
- [ ] `scripe build frontend` clean.
- [ ] `scripe test backend` clean — every fact below passes, not just compiles.
- [ ] `scripe test frontend` clean.
- [ ] Three migrations generated and applied (`scripe db add-migration` / `scripe db update -m CustomFields`).
- [ ] All new unit tests pass: `EntityTypeRegistryTests` (5), `EntityExistenceRegistryCompletenessTests` (4, one new), `GetEntityCustomFieldValuesQueryHandlerTests` (6), `SaveEntityCustomFieldValuesCommandHandlerTests` (11), `CustomFieldValueService.test.ts` (3).
- [ ] `TenantQueryFilterTests`'s new fact passes against a real Postgres database (`scripe test backend` with Docker running — it's skipped automatically otherwise).
- [ ] Manually verify the cascade-purge path: create a definition, set a value against it, soft-delete the definition, and (per the existing 30-day retention job) confirm the hard-delete path — either by temporarily lowering `BackgroundJobs:SoftDeleteCleanup` retention in a local run or by direct SQL simulating the cleanup job's delete — cascades to remove the associated `CustomFieldValues` row rather than throwing an FK constraint violation. This is called out explicitly in the design doc (§5.3) as unverified until exercised.
- [ ] `CustomFieldValueType.cs`'s doc comment no longer cites the stale `AGENTS.md §7.3`.

## Explicitly out of scope for this plan (see design doc §6–7)

Phases 2–6 (id plumbing, `GenericCrudView` integration, coverage sweep, catalog expansion for Venue/Booking/WorkManagement, CLI/studio generator wiring) are separate, each with its own design checkpoint per the standing "discuss each step" instruction. Nothing in this plan wires a screen to render a custom field — that is Phase 3's job, and Phase 3 also owns the open question this plan deliberately does not resolve: how `GenericCrudView` (core UI) reaches `useEntityCustomFields` (a feature-module hook) without creating a hard core→module build dependency.
