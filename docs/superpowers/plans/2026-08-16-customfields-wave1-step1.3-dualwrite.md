# CustomFields Wave 1 Step 1.3 (Dual-Write + Value Backfill) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** From this step forward, every live CustomFields write (creating a definition, saving a
value) also writes the blueprint-shape twin (`FieldDefinition`/`FieldVersion`/`FieldOption`/
`EntityFieldValue`) in the same transaction — so the new shape never drifts from the old one — plus
a one-shot historical copy of every existing value and a reconciliation check that proves it. Reads
still come from the old shape (`CustomField`/`CustomFieldValue`); cutover is Step 1.4, not this step.

**Architecture:** A pure `FieldDefinitionBundleBuilder` (extracted from Step 1.2's backfill handler,
zero behavior change there) is the single place that knows how to build a `FieldDefinition`+
`FieldVersion`(+`FieldOption`s) from a `CustomField` — both `CreateCustomFieldCommandHandler` (new
fields, D13) and the existing backfill handler now call it. `SaveEntityCustomFieldValuesCommandHandler`
mirrors every `CustomFieldValue` write into `EntityFieldValue` in the SAME `SaveChangesAsync` call —
no explicit transaction (C1), no per-row DI scope (C4) — joined by reusing `CustomFieldValue.Id` as
`EntityFieldValue.Id`, which sidesteps the tenant/global tie-break hazard (C3) entirely since the join
key is a genuine primary key, not a (tenant, definition) pair. A separate, batched, idempotent
one-shot command copies every pre-existing `CustomFieldValue` into `EntityFieldValue` (different
mechanism than the live path, D16, sized for real value volume — much larger than Step 1.2's
definitions-only volume). A read-only reconciliation query asserts row-count parity and reports
(does not gate on) the Select `ValueOptionId` match rate.

**Tech Stack:** .NET 10, EF Core, AstraFlow.Mediator, NSubstitute (unit tests), xUnit + Testcontainers
PostgreSQL (integration tests).

## Global Constraints

**Read `reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md` in full before
starting any task in this plan** — it has the complete reasoning behind every constraint below, not
just the value. This is the highest-stakes step in the Wave 1 sequence: it modifies live write paths
every tenant's CustomFields save/create requests go through today.

- **C1 — no explicit transaction, ever.** `EnableRetryOnFailure=true` is the real default
  (`Core.Infrastructure/Database/DatabaseOptions.cs:51`) and `UnitOfWork.BeginTransactionAsync` has
  no execution-strategy wrapping (`UnitOfWork.cs:28-31`) — it throws against real Postgres/SqlServer.
  Every dual-write in this plan is exactly one `SaveChangesAsync` call on the handler's existing,
  already-injected `ICustomFieldsUnitOfWork`. Never call `BeginTransactionAsync`/`CommitTransactionAsync`
  anywhere in this plan's code.
- **C2 — AuditLog is not reconciliation evidence.** It lives in a separate database, its writes are
  swallowed on failure (`AuditService.cs:187-224`), and retries can duplicate it. The reconciliation
  check (Task 7) queries `EntityFieldValues`/`FieldOptions` directly, never `AuditLog`.
- **C3 — join `EntityFieldValue` to `CustomFieldValue` by reusing the same `Id`.** Do NOT build a
  second `GroupBy(...).ToDictionary(v => v.FieldDefinitionId, ...)` lookup for `EntityFieldValue` the
  way the existing code does for `CustomFieldValue` (`SaveEntityCustomFieldValuesCommandHandler.cs:103-113`)
  — that pattern exists there because two rows (global + tenant-scoped) can share one
  `CustomFieldId`, and a bare `ToDictionary` throws in that case. Joining by `Id` (a genuine primary
  key) instead sidesteps this hazard entirely: exactly one `EntityFieldValue` can ever have a given
  `Id`. This plan's task briefs spell out this join explicitly — follow it, do not "helpfully" add a
  parallel tenant-tie-break lookup for the new table.
- **C4 — do not copy Step 1.2's per-row `IServiceScopeFactory.CreateScope()` idiom into any LIVE
  handler.** That idiom is correct for Step 1.2's one-shot batch job; a fresh scope means a fresh
  `DbContext` means a separate transaction, which would destroy the single-`SaveChangesAsync`
  atomicity C1 depends on. `CreateCustomFieldCommandHandler` and
  `SaveEntityCustomFieldValuesCommandHandler` both use their own already-injected repositories/unit
  of work directly — no scope creation anywhere in Tasks 4-5.
- **C5 — the background soft-delete cleanup job runs monthly (`0 3 1 * *`), 90-day retention**
  (`src/Host/API/appsettings.json:150-155`), not nightly/30-day. Any timing statement in this plan's
  code comments or task reports must use the real cadence.
- **C6 — rollback is bounded to `entity_field_values` only.** `entity_field_values → field_versions`
  and `field_options → field_versions` are real `ON DELETE CASCADE` FKs
  (`EntityFieldValueConfiguration.cs:39-43`, `FieldOptionConfiguration.cs:22-26`). A rollback script
  must never delete `FieldVersion`/`FieldDefinition` rows — only `DELETE FROM entity_field_values`,
  which is safe and lossless as long as nothing outside this plan reads that table yet (true today,
  re-verify at ship time).
- **D11 — `EntityFieldValue.ConcurrencyStamp` is NOT regenerated on update.** Set once at insert
  (`Guid.NewGuid()`, matching every other Wave 1 entity's convention), left untouched on every
  subsequent update in this plan. Regenerating it would make dual-write introduce a NEW failure mode
  (spurious `DbUpdateConcurrencyException` on saves that succeed today) — deliberately deferred to
  whichever step arms real concurrency control (Step 1.4/1.6).
- **D12 — for Select values, write BOTH `EntityFieldValue.ValueText` (the trimmed label, always) AND
  `ValueOptionId`** (the matching `FieldOption.Id` when one exists via ordinal `StringComparer.Ordinal`
  label match, `null` when it doesn't). This deliberately overrides `EntityFieldValue`'s own doc
  comment ("Populated for a Select value instead of ValueText") for the dual-write period only — an
  unmatched label under a `ValueOptionId`-only policy is byte-identical to a legitimately cleared
  field, silently losing data. Every `EntityFieldValue` write in Tasks 5 and 6 follows this rule.
- **D13 — `CreateCustomFieldCommandHandler` mints the `FieldDefinition`/`FieldVersion`(/`FieldOption`)
  twin inline, in the same request, via the shared `FieldDefinitionBundleBuilder`** (Task 1),
  committed in the SAME `SaveChangesAsync` call the handler already makes for the `CustomField` row.
- **D14 — `UpdateCustomFieldCommandHandler`'s `Options` edits stay untouched in this plan.** Editing a
  field's Options string does not update `FieldOption` rows — an accepted, documented gap, safe only
  because of D12 (no value is ever lost, just a growing, expected `ValueOptionId` null rate for edited
  fields). Do not add any `FieldOption`-sync logic to `UpdateCustomFieldCommandHandler` in this plan.
- **Value type enum, status enums** (unchanged from Steps 1.1/1.2): `CustomFieldValueType`:
  `Text=0,Number=1,Boolean=2,Date=3,Select=4`. `FieldDefinitionStatus`/`FieldVersionStatus`:
  `Draft=0,Published=1,Deprecated=2,Archived=3`. `FieldOptionStatus`: `Active=0,Deactivated=1,Deleted=2`.
- **`ConcurrencyStamp`**: every new/updated Wave 1 entity uses `Guid ConcurrencyStamp` +
  `.IsConcurrencyToken()`, set explicitly to `Guid.NewGuid()` at insert. Never `byte[] RowVersion`.
- **No raw `dotnet build`/`dotnet test`** — `scripe` CLI only, every task, every verification step.
- **File ownership**: `tests/API.IntegrationTests/TestWebApplicationFactory.cs`/`BaseIntegrationTest.cs`
  belong to a separate, possibly still-active session — read fresh, never modify, in Task 12.

---

### Task 1: Extract `FieldDefinitionBundleBuilder`, refactor the Step 1.2 backfill handler to use it

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Application/Services/FieldDefinitionBundleBuilder.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Application/Commands/BackfillFieldDefinitionsCommandHandler.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`

**Interfaces:**
- Consumes: `CustomFields.Domain.Entities.CustomField`/`FieldDefinition`/`FieldVersion`/`FieldOption`
  (existing), `CustomFieldOptionsParser.ParseOptions` (existing, internal, same assembly).
- Produces: `IFieldDefinitionBundleBuilder.Build(CustomField source) : FieldDefinitionBundle` — a
  PURE function, no repository/DB access, no side effects — consumed by Task 4
  (`CreateCustomFieldCommandHandler`) and this task's own refactor of the backfill handler.
  `FieldDefinitionBundle(FieldDefinition Definition, FieldVersion Version, IReadOnlyList<FieldOption> Options)`.

This is a mechanical extraction of already-shipped, already-reviewed logic — the field-by-field
mapping does not change at all, only where it lives. The backfill handler's own 6 unit tests (Step
1.2, `tests/CustomFields.Application.Tests/Commands/BackfillFieldDefinitionsCommandHandlerTests.cs`)
must still pass unchanged after this refactor — that is this task's own regression proof.

- [ ] **Step 1: Write `FieldDefinitionBundleBuilder`**

```csharp
using CustomFields.Application.Helpers;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;

namespace CustomFields.Application.Services;

/// <summary>
/// The one place that knows how to build a FieldDefinition + FieldVersion
/// (+ FieldOptions for Select) from a CustomField -- extracted from Wave 1
/// Step 1.2's BackfillFieldDefinitionsCommandHandler (which had this logic
/// inline) so Step 1.3's CreateCustomFieldCommandHandler can mint the same
/// shape for brand-new fields (design spec analysis doc, ruling D13)
/// without duplicating the field mapping in two places. Pure construction
/// only -- no repository access, no SaveChangesAsync, no side effects. The
/// caller is responsible for adding the returned entities to its own
/// tracked context and committing.
/// </summary>
public interface IFieldDefinitionBundleBuilder
{
    FieldDefinitionBundle Build(CustomField source);
}

/// <summary>
/// One FieldDefinition, its FieldVersion, and (Select only) its FieldOptions
/// -- always created together, always in this dependency order.
/// </summary>
public sealed record FieldDefinitionBundle(
    FieldDefinition Definition,
    FieldVersion Version,
    IReadOnlyList<FieldOption> Options);

public sealed class FieldDefinitionBundleBuilder : IFieldDefinitionBundleBuilder
{
    public FieldDefinitionBundle Build(CustomField source)
    {
        // D2 (Step 1.2): reuse the source Guid verbatim -- zero new columns,
        // free idempotency key, no NULL-trap (unlike TenantId, Id is never
        // null). D13 extends this convention to every NEW CustomField too.
        var definition = new FieldDefinition
        {
            Id = source.Id,
            TenantId = source.TenantId,
            EntityTypeKey = source.EntityTypeKey,
            StableKey = source.Key,
            LabelEn = source.LabelEn,
            LabelAr = source.LabelAr,
            IsRequired = source.IsRequired,
            IsSearchable = false,
            IsExportable = false,
            Sensitivity = FieldSensitivity.None,
            SortOrder = source.SortOrder,
            FieldGroupId = null,
            Status = FieldDefinitionStatus.Published,
            CurrentVersionNumber = 1,
            ConcurrencyStamp = Guid.NewGuid(),
            CorrelationId = null,
        };

        // D7 (Step 1.2): Published, backdated to the source's own CreatedAt
        // -- these fields are live in production today; asserting Draft
        // would be a fiction. PublishedBy stays null (no fabricated actor).
        var version = new FieldVersion
        {
            Id = Guid.NewGuid(),
            TenantId = source.TenantId,
            FieldDefinitionId = definition.Id,
            VersionNumber = 1,
            ValueType = source.ValueType,
            ConfigJson = null,
            PlaceholderEn = source.PlaceholderEn,
            PlaceholderAr = source.PlaceholderAr,
            Status = FieldVersionStatus.Published,
            EffectiveFromUtc = null,
            EffectiveToUtc = null,
            PublishedAtUtc = source.CreatedAt,
            PublishedBy = null,
            ConcurrencyStamp = Guid.NewGuid(),
            CorrelationId = null,
        };

        var options = new List<FieldOption>();
        if (source.ValueType == CustomFieldValueType.Select)
        {
            // Reuses the EXACT parser the live write path validates
            // submitted values against -- no duplicated parsing logic.
            var labels = CustomFieldOptionsParser.ParseOptions(source.Options);
            for (var i = 0; i < labels.Length; i++)
            {
                // D8 (Step 1.2): positional key, not label-derived --
                // collision-free by construction regardless of
                // duplicate/case-variant labels, since position can never
                // collide within one brand-new FieldVersion. LabelEn keeps
                // the raw parsed label verbatim, duplicates included.
                options.Add(new FieldOption
                {
                    Id = Guid.NewGuid(),
                    TenantId = source.TenantId,
                    FieldVersionId = version.Id,
                    Key = $"opt-{i + 1}",
                    LabelEn = labels[i],
                    LabelAr = null,
                    Color = null,
                    IconKey = null,
                    SortOrder = i,
                    Status = FieldOptionStatus.Active,
                    ConcurrencyStamp = Guid.NewGuid(),
                });
            }
        }

        return new FieldDefinitionBundle(definition, version, options);
    }
}
```

- [ ] **Step 2: Refactor `BackfillFieldDefinitionsCommandHandler` to use the extracted builder**

Add a constructor parameter `IFieldDefinitionBundleBuilder bundleBuilder` (store as
`_bundleBuilder`). Replace the body of `BackfillOneDefinitionAsync` (everything between resolving
the scoped repositories and the final `await unitOfWork.SaveChangesAsync(ct); return optionsAdded;`)
with:

```csharp
        var bundle = _bundleBuilder.Build(source);
        await definitions.AddAsync(bundle.Definition, ct);
        await versions.AddAsync(bundle.Version, ct);
        foreach (var option in bundle.Options)
        {
            await options.AddAsync(option, ct);
        }

        await unitOfWork.SaveChangesAsync(ct);
        return bundle.Options.Count;
```

The rest of the file (constructor for the other 5 existing dependencies, `Handle`'s SuperAdmin
check/idempotency-skip loop, the per-row try/catch, the result construction) is unchanged. Update
the class's own doc comment's reference to "inside this handler" only if it directly contradicts the
new structure — the D1/D2/D4/D6/D7/D8 reasoning in the doc comment is unchanged and still accurate,
just now split between this file and `FieldDefinitionBundleBuilder`'s own doc comment.

- [ ] **Step 3: Register the builder in DI**

In `src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`, add (near the
repository registrations):

```csharp
        services.AddSingleton<IFieldDefinitionBundleBuilder, FieldDefinitionBundleBuilder>();
```

Add `using CustomFields.Application.Services;` if not already present via a wildcard.

- [ ] **Step 4: Build and run the existing Step 1.2 regression suite**

Run: `scripe build backend` — expect 0 errors.
Run: `scripe test backend` — expect ALL 6 existing tests in
`BackfillFieldDefinitionsCommandHandlerTests.cs` to still pass, unchanged, proving this refactor
changed nothing observable. `CustomFields.Application.Tests` should read 84/84 or higher (this task
adds no new test file itself — Task 8 does).

- [ ] **Step 5: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Application/Services/FieldDefinitionBundleBuilder.cs
git add src/Modules/CustomFields/CustomFields.Application/Commands/BackfillFieldDefinitionsCommandHandler.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs
git commit -m "refactor: extract FieldDefinitionBundleBuilder from the Step 1.2 backfill handler"
```

---

### Task 2: Bulk-query methods on `IFieldVersionRepository`/`IFieldOptionRepository`

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldVersionRepository.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldOptionRepository.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldVersionRepository.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldOptionRepository.cs`

**Interfaces:**
- Consumes: `IRepository<T,Guid>.AsNoTrackingIgnoreFilters()` (existing base).
- Produces: `IFieldVersionRepository.GetByDefinitionIdsAsync(IReadOnlyCollection<Guid>, CancellationToken)
  : Task<IReadOnlyList<FieldVersion>>`, `IFieldOptionRepository.GetByVersionIdsAsync(IReadOnlyCollection<Guid>, CancellationToken)
  : Task<IReadOnlyList<FieldOption>>` — both consumed by Task 5 (`SaveEntityCustomFieldValuesCommandHandler`)
  as ONE bulk call per save request, never per-definition inside a loop.

Both interfaces currently have doc comments explicitly justifying zero extra members, written when
Step 1.2 was the only consumer. Those comments are now stale and must be replaced, not just have
methods added alongside them — a future reader trusting the old comment would reach for an N+1
per-field lookup inside a hot save-request loop.

- [ ] **Step 1: Update `IFieldVersionRepository`**

Replace the file's contents:

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

/// <summary>
/// FieldVersion repository interface (Wave 1 Step 1.2/1.3, design spec §8).
/// </summary>
public interface IFieldVersionRepository : IRepository<FieldVersion, Guid>
{
    /// <summary>
    /// Every FieldVersion whose FieldDefinitionId is in the given set,
    /// across ALL tenants (IgnoreQueryFilters -- callers already know which
    /// tenant's rows they want from the FieldDefinitionId set itself, same
    /// reasoning as every other cross-tenant read in this module). Loaded
    /// ONCE per caller, in bulk -- never call this per-definition inside a
    /// loop (Wave 1 Step 1.3's SaveEntityCustomFieldValuesCommandHandler
    /// loads every active definition's version in a single request-scoped
    /// call before its per-definition loop starts).
    /// </summary>
    Task<IReadOnlyList<FieldVersion>> GetByDefinitionIdsAsync(
        IReadOnlyCollection<Guid> fieldDefinitionIds,
        CancellationToken ct = default);
}
```

- [ ] **Step 2: Update `IFieldOptionRepository`**

Replace the file's contents:

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

/// <summary>
/// FieldOption repository interface (Wave 1 Step 1.2/1.3, design spec §8).
/// </summary>
public interface IFieldOptionRepository : IRepository<FieldOption, Guid>
{
    /// <summary>
    /// Every FieldOption whose FieldVersionId is in the given set, across
    /// ALL tenants. FieldOption's only index is (FieldVersionId, Key) --
    /// LabelEn is unindexed, so label matching happens in-process against
    /// this bulk-loaded set, never as a per-label query. Loaded ONCE per
    /// caller, same reasoning as IFieldVersionRepository.GetByDefinitionIdsAsync.
    /// </summary>
    Task<IReadOnlyList<FieldOption>> GetByVersionIdsAsync(
        IReadOnlyCollection<Guid> fieldVersionIds,
        CancellationToken ct = default);
}
```

- [ ] **Step 3: Implement both in `FieldVersionRepository`/`FieldOptionRepository`**

`FieldVersionRepository.cs`, add inside the class body:

```csharp
    public async Task<IReadOnlyList<FieldVersion>> GetByDefinitionIdsAsync(
        IReadOnlyCollection<Guid> fieldDefinitionIds, CancellationToken ct = default)
    {
        return await AsNoTrackingIgnoreFilters()
            .Where(v => fieldDefinitionIds.Contains(v.FieldDefinitionId))
            .ToListAsync(ct);
    }
```

Add `using Microsoft.EntityFrameworkCore;` at the top if not already present.

`FieldOptionRepository.cs`, add inside the class body:

```csharp
    public async Task<IReadOnlyList<FieldOption>> GetByVersionIdsAsync(
        IReadOnlyCollection<Guid> fieldVersionIds, CancellationToken ct = default)
    {
        return await AsNoTrackingIgnoreFilters()
            .Where(o => fieldVersionIds.Contains(o.FieldVersionId))
            .ToListAsync(ct);
    }
```

Add `using Microsoft.EntityFrameworkCore;` at the top if not already present.

- [ ] **Step 4: Build to verify it compiles**

Run: `scripe build backend` — expect 0 errors. Nothing consumes these methods yet (Task 5 is the
first consumer) — this step only proves the additions compile in isolation.

- [ ] **Step 5: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldVersionRepository.cs
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldOptionRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldVersionRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldOptionRepository.cs
git commit -m "feat: add bulk query methods to IFieldVersionRepository and IFieldOptionRepository"
```

---

### Task 3: `IEntityFieldValueRepository` + implementation

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Interfaces/IEntityFieldValueRepository.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/EntityFieldValueRepository.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`

**Interfaces:**
- Consumes: `IRepository<EntityFieldValue,Guid>` (base), mirrors `ICustomFieldValueRepository`'s
  `GetByOwnerAsync` shape exactly.
- Produces: `IEntityFieldValueRepository.GetByOwnerAsync(string entityTypeKey, Guid ownerId, CancellationToken)
  : Task<IReadOnlyList<EntityFieldValue>>` (tracked, not `AsNoTracking` — Task 5 mutates rows in
  place the same way `SaveEntityCustomFieldValuesCommandHandler` already does for `CustomFieldValue`),
  and `GetIdsByOwnerAsync(...)` for Task 6's historical-backfill idempotency check (existence-only,
  cheaper than loading full rows). Consumed by Tasks 5 and 6.

- [ ] **Step 1: Write `IEntityFieldValueRepository`**

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

using Entity = Entities.EntityFieldValue;

/// <summary>
/// EntityFieldValue repository interface (Wave 1 Step 1.3, design spec §8).
/// </summary>
public interface IEntityFieldValueRepository : IRepository<Entity, Guid>
{
    /// <summary>
    /// All stored values for one owner record, tracked (not AsNoTracking) --
    /// SaveEntityCustomFieldValuesCommandHandler's dual-write mutates these
    /// rows in place on the same DbContext instance, mirroring exactly how
    /// ICustomFieldValueRepository.GetByOwnerAsync is already used for the
    /// old shape. Joined to the old shape by Id -- see this plan's Global
    /// Constraint C3 for why no separate tenant/definition tie-break lookup
    /// is needed here.
    /// </summary>
    Task<IReadOnlyList<Entity>> GetByOwnerAsync(
        string entityTypeKey,
        Guid ownerId,
        CancellationToken ct = default);

    /// <summary>
    /// Every EntityFieldValue.Id currently in the table, across ALL tenants
    /// (IgnoreQueryFilters -- a deliberate cross-tenant sweep, same
    /// reasoning as IFieldDefinitionRepository.GetAllIdsIgnoringTenantAsync
    /// from Step 1.2). Used as the historical value-backfill's sole
    /// idempotency check (Task 6) -- EntityFieldValue.Id is the source
    /// CustomFieldValue.Id reused verbatim, so a re-run skips any source
    /// row whose id already appears here.
    /// </summary>
    Task<IReadOnlyList<Guid>> GetAllIdsIgnoringTenantAsync(CancellationToken ct = default);
}
```

- [ ] **Step 2: Write `EntityFieldValueRepository`**

```csharp
using Core.Infrastructure.Persistence;
using CustomFields.Domain.Interfaces;
using CustomFields.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CustomFields.Infrastructure.Persistence.Repositories;

using Entity = CustomFields.Domain.Entities.EntityFieldValue;

/// <summary>
/// EntityFieldValue repository implementation (Wave 1 Step 1.3).
/// </summary>
public class EntityFieldValueRepository : Repository<Entity, Guid>, IEntityFieldValueRepository
{
    public EntityFieldValueRepository(CustomFieldsDbContext context)
        : base(context) { }

    public async Task<IReadOnlyList<Entity>> GetByOwnerAsync(
        string entityTypeKey, Guid ownerId, CancellationToken ct = default)
    {
        return await AsQueryable()
            .Where(v => v.EntityTypeKey == entityTypeKey && v.OwnerEntityId == ownerId)
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<Guid>> GetAllIdsIgnoringTenantAsync(CancellationToken ct = default)
    {
        return await AsNoTrackingIgnoreFilters()
            .Select(v => v.Id)
            .ToListAsync(ct);
    }
}
```

- [ ] **Step 3: Register in DI**

In `src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`, add alongside the
other repository registrations:

```csharp
        services.AddScoped<IEntityFieldValueRepository, EntityFieldValueRepository>();
```

- [ ] **Step 4: Build to verify it compiles**

Run: `scripe build backend` — expect 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/IEntityFieldValueRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/EntityFieldValueRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs
git commit -m "feat: add IEntityFieldValueRepository"
```

---

### Task 4: `CreateCustomFieldCommandHandler` mints the `FieldDefinition`/`FieldVersion`/`FieldOption` twin inline

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Application/Commands/CreateCustomFieldCommandHandler.cs`

**Interfaces:**
- Consumes: `IFieldDefinitionBundleBuilder.Build` (Task 1), `IFieldDefinitionRepository`/
  `IFieldVersionRepository`/`IFieldOptionRepository.AddAsync` (existing base, from Step 1.2).
- Produces: nothing new for other tasks — this closes the D13 gap so every field created from this
  point forward always has a twin (a precondition Task 5's dual-write depends on for anything created
  after this ships).

This is a small, surgical change: add three constructor dependencies, and three `AddAsync` calls
BEFORE the existing single `SaveChangesAsync` call — so the `CustomField` row and its twin commit in
exactly one transaction (C1).

- [ ] **Step 1: Add three constructor dependencies**

Add `IFieldDefinitionRepository fieldDefinitions`, `IFieldVersionRepository fieldVersions`,
`IFieldOptionRepository fieldOptions`, and `IFieldDefinitionBundleBuilder bundleBuilder` as
constructor parameters (store as `_fieldDefinitions`, `_fieldVersions`, `_fieldOptions`,
`_bundleBuilder`). Add `using CustomFields.Domain.Interfaces;` (likely already present) and
`using CustomFields.Application.Services;`.

- [ ] **Step 2: Mint the twin inline, before the existing `SaveChangesAsync` call**

Find this block (the existing entity construction and `AddAsync` call):

```csharp
        var entity = new Entity
        {
            Id = Guid.NewGuid(),
            TenantId = resolvedTenantId,
            EntityTypeKey = request.EntityTypeKey,
            Key = request.Key,
            LabelEn = request.LabelEn,
            LabelAr = request.LabelAr,
            PlaceholderEn = request.PlaceholderEn,
            PlaceholderAr = request.PlaceholderAr,
            ValueType = request.ValueType,
            IsRequired = request.IsRequired,
            Options = request.ValueType == CustomFieldValueType.Select ? request.Options : null,
            SortOrder = request.SortOrder,
            IsActive = true,
        };

        await _repository.AddAsync(entity, ct);

        try
        {
            await _unitOfWork.SaveChangesAsync(ct);
        }
```

Insert the twin-creation logic between `await _repository.AddAsync(entity, ct);` and the `try` block:

```csharp
        await _repository.AddAsync(entity, ct);

        // D13: every new CustomField immediately gets its blueprint-shape
        // twin, committed in the SAME SaveChangesAsync call below -- never
        // a separate scope/transaction (Global Constraint C4). Without
        // this, EntityFieldValue's non-nullable FieldDefinitionId/
        // FieldVersionId FKs would have no target for any field created
        // after Step 1.3 ships, and Step 1.3's own dual-write exists
        // precisely to prevent that gap from ever opening.
        var bundle = _bundleBuilder.Build(entity);
        await _fieldDefinitions.AddAsync(bundle.Definition, ct);
        await _fieldVersions.AddAsync(bundle.Version, ct);
        foreach (var option in bundle.Options)
        {
            await _fieldOptions.AddAsync(option, ct);
        }

        try
        {
            await _unitOfWork.SaveChangesAsync(ct);
        }
```

The rest of the method (the `DbUpdateException` catch for the TOCTOU unique-key race, the final
`_idEncryption.Encrypt(entity.Id)` return) is unchanged.

- [ ] **Step 3: Build to verify it compiles**

Run: `scripe build backend` — expect 0 errors.

- [ ] **Step 4: Run the existing CreateCustomFieldCommandHandler test suite to confirm zero regression**

Run: `scripe test backend` — expect every existing test in
`tests/CustomFields.Application.Tests/Commands/CreateCustomFieldCommandHandlerTests.cs` to still
pass. These tests mock the repositories, so they will need the 4 new constructor dependencies
substituted — Task 8 updates this test file; if this task's own build fails due to the test file not
yet compiling against the new constructor, note it in this task's report as a known dependency on
Task 8 rather than attempting to fix the test file here (task boundaries stay clean; Task 8 owns
that file).

- [ ] **Step 5: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Application/Commands/CreateCustomFieldCommandHandler.cs
git commit -m "feat: CreateCustomFieldCommandHandler mints the FieldDefinition/FieldVersion twin inline"
```

---

### Task 5: `SaveEntityCustomFieldValuesCommandHandler` dual-write + concurrent-insert fix

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs`

**Interfaces:**
- Consumes: `IFieldVersionRepository.GetByDefinitionIdsAsync`, `IFieldOptionRepository.GetByVersionIdsAsync`
  (Task 2), `IEntityFieldValueRepository.GetByOwnerAsync` (Task 3).
- Produces: nothing new for other tasks — this is the live dual-write itself, the highest-value and
  highest-risk change in this plan.

This is the core task. Read the pre-plan analysis document's D12/C1/C3/C4/D17 sections again before
starting — every design choice below traces to a specific ruling there.

- [ ] **Step 1: Add three constructor dependencies**

Add `IFieldVersionRepository fieldVersions`, `IFieldOptionRepository fieldOptions`,
`IEntityFieldValueRepository entityFieldValues` as constructor parameters (store as
`_fieldVersions`, `_fieldOptions`, `_entityFieldValues`).

- [ ] **Step 2: Bulk-load the new-shape data once, right after the existing `definitions`/`existingByFieldId` loads**

Find this existing block:

```csharp
        var definitions = await _definitions.GetActiveByEntityTypeAsync(request.EntityTypeKey, ct);
        var definitionsByKey = definitions.ToDictionary(d => d.Key, StringComparer.Ordinal);

        var unknownKeys = request.Values.Keys.Where(k => !definitionsByKey.ContainsKey(k)).ToList();
        if (unknownKeys.Count > 0)
        {
            return Error.Validation(
                ErrorCodes.InvalidFormat,
                _l["customFields.unknownKey", new { keys = string.Join(", ", unknownKeys) }]);
        }
```

Immediately after that block (still before the existing `existingByFieldId` grouping), add:

```csharp
        // D13/C4: every definition SHOULD have a FieldVersion twin by now
        // (Step 1.2's backfill, or Task 4's inline creation for anything
        // made after Step 1.3 shipped). A definition with no twin is a
        // narrow, expected gap -- created in the window between Step 1.2's
        // backfill running and Task 4's Create-handler change going live --
        // and is skipped below rather than failing the save; re-running the
        // Step 1.2 backfill command closes such gaps retroactively.
        var definitionIds = definitions.Select(d => d.Id).ToList();
        var versionsByDefinitionId = (await _fieldVersions.GetByDefinitionIdsAsync(definitionIds, ct))
            .ToDictionary(v => v.FieldDefinitionId);

        var versionIds = versionsByDefinitionId.Values.Select(v => v.Id).ToList();
        var optionsByVersionId = (await _fieldOptions.GetByVersionIdsAsync(versionIds, ct))
            .GroupBy(o => o.FieldVersionId)
            .ToDictionary(g => g.Key, g => (IReadOnlyList<CustomFields.Domain.Entities.FieldOption>)g.ToList());
```

- [ ] **Step 3: Bulk-load existing `EntityFieldValue` rows, joined by Id — no tenant tie-break needed (C3)**

Find the existing `existingByFieldId` block:

```csharp
        var existingByFieldId = (await _values.GetByOwnerAsync(request.EntityTypeKey, ownerId, ct))
            .GroupBy(v => v.CustomFieldId)
            .ToDictionary(g => g.Key, g => g.OrderByDescending(v => v.TenantId.HasValue).First());
```

Immediately after it, add:

```csharp
        // C3: joined to the OLD shape by Id, not by (tenant, definition) --
        // EntityFieldValue.Id always equals the CustomFieldValue.Id it
        // mirrors (this task mints it that way below; Task 6's historical
        // backfill does the same), so a plain Id-keyed set is sufficient.
        // Do NOT build a second GroupBy/tie-break lookup here the way
        // existingByFieldId does above -- that pattern exists there
        // specifically because two CustomFieldValue rows (global + tenant-
        // scoped) can share one CustomFieldId; an EntityFieldValue.Id is a
        // real primary key and can never collide the same way.
        var existingEntityFieldValueIds = (await _entityFieldValues.GetByOwnerAsync(request.EntityTypeKey, ownerId, ct))
            .ToDictionary(v => v.Id);
```

- [ ] **Step 4: Mirror every `CustomFieldValue` write into `EntityFieldValue`, inside the existing per-definition loop**

Find the existing loop's tail — after `var validationError = AssignScalar(row, definition, scalar);`
and its error-return check, and after the existing `if (isNewRow) { await _values.AddAsync(row, ct); }`
block:

```csharp
            var validationError = AssignScalar(row, definition, scalar);
            if (validationError is not null)
            {
                return validationError;
            }

            if (isNewRow)
            {
                await _values.AddAsync(row, ct);
            }
```

Immediately after that block (still inside the `foreach (var definition in definitions)` loop, before
its closing brace), add:

```csharp
            // Dual-write (design spec §8 Wave 1 Step 1.3): mirror this
            // definition's value into EntityFieldValue in the SAME
            // SaveChangesAsync call below -- no separate scope, no
            // explicit transaction (Global Constraints C1/C4).
            if (versionsByDefinitionId.TryGetValue(definition.Id, out var version))
            {
                var efvIsNew = !existingEntityFieldValueIds.TryGetValue(row.Id, out var efv);
                efv ??= new CustomFields.Domain.Entities.EntityFieldValue
                {
                    Id = row.Id,
                    TenantId = row.TenantId,
                    EntityTypeKey = row.EntityTypeKey,
                    OwnerEntityId = row.OwnerEntityId,
                    FieldDefinitionId = definition.Id,
                    FieldVersionId = version.Id,
                    ConcurrencyStamp = Guid.NewGuid(), // D11: set once, never regenerated on update
                };

                efv.ValueText = null;
                efv.ValueNumber = null;
                efv.ValueBoolean = null;
                efv.ValueDate = null;
                efv.ValueOptionId = null;

                if (scalar is not null)
                {
                    switch (definition.ValueType)
                    {
                        case CustomFieldValueType.Text:
                            efv.ValueText = row.ValueText;
                            break;
                        case CustomFieldValueType.Number:
                            efv.ValueNumber = row.ValueNumber;
                            break;
                        case CustomFieldValueType.Boolean:
                            efv.ValueBoolean = row.ValueBoolean;
                            break;
                        case CustomFieldValueType.Date:
                            efv.ValueDate = row.ValueDate;
                            break;
                        case CustomFieldValueType.Select:
                            // D12: write BOTH ValueText (always) and
                            // ValueOptionId (when a FieldOption matches) --
                            // deliberately overrides EntityFieldValue's own
                            // "instead of ValueText" doc comment for the
                            // dual-write period. An unmatched label (the
                            // field's Options were edited after Step 1.2's
                            // backfill or this field's creation, D14) still
                            // keeps its value instead of silently losing it.
                            efv.ValueText = row.ValueText;
                            if (row.ValueText is not null
                                && optionsByVersionId.TryGetValue(version.Id, out var candidateOptions))
                            {
                                efv.ValueOptionId = candidateOptions
                                    .FirstOrDefault(o => string.Equals(o.LabelEn, row.ValueText, StringComparison.Ordinal))
                                    ?.Id;
                            }
                            break;
                    }
                }

                if (efvIsNew)
                {
                    await _entityFieldValues.AddAsync(efv, ct);
                }
            }
```

- [ ] **Step 5: Wrap the existing `SaveChangesAsync` call with a `DbUpdateException` → `Error.Conflict` catch (D17)**

Find:

```csharp
        await _unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
```

Replace with:

```csharp
        try
        {
            await _unitOfWork.SaveChangesAsync(ct);
        }
        catch (DbUpdateException dbEx)
            when (dbEx.InnerException?.Message.Contains("UNIQUE", StringComparison.OrdinalIgnoreCase) == true
               || dbEx.InnerException?.Message.Contains("duplicate", StringComparison.OrdinalIgnoreCase) == true
               || dbEx.InnerException?.Message.Contains("unique constraint", StringComparison.OrdinalIgnoreCase) == true)
        {
            // D17: two concurrent first-time saves of the same owner record
            // can both pass the existing-row checks above and then race on
            // SaveChangesAsync -- the loser now hits either unique index
            // (CustomFieldValueConfiguration.cs or, since this task,
            // EntityFieldValueConfiguration.cs) instead of an app-level
            // pre-check. Whole-request-fails is correct here: this save is
            // already all-or-nothing by design (one loop, one SaveChanges),
            // so failing the whole request on a genuine concurrent-edit
            // collision is semantically honest -- the client's view was
            // stale and should re-fetch. Same pattern as
            // CreateCustomFieldCommandHandler.cs's own TOCTOU catch.
            return Error.Conflict(ErrorCodes.AlreadyExists, _l.AlreadyExists("customFieldValue"));
        }

        return Result.Success();
```

Add `using Microsoft.EntityFrameworkCore;` at the top if not already present (needed for
`DbUpdateException`).

- [ ] **Step 6: Build to verify it compiles**

Run: `scripe build backend` — expect 0 errors.

- [ ] **Step 7: Run the existing regression suite**

Run: `scripe test backend`. The existing tests in
`tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs`
mock the repositories, so they need the 3 new constructor dependencies substituted — same note as
Task 4's Step 4: if this task's own build fails purely because that test file doesn't yet compile
against the new constructor, note it as a known dependency on Task 9 (which owns that file) rather
than fixing it here.

- [ ] **Step 8: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Application/Commands/SaveEntityCustomFieldValuesCommandHandler.cs
git commit -m "feat: dual-write EntityFieldValue in SaveEntityCustomFieldValuesCommandHandler"
```

---

### Task 6: Historical value backfill command (batched, not per-row-scope — D16)

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Application/Commands/BackfillEntityFieldValuesCommand.cs`
- Create: `src/Modules/CustomFields/CustomFields.Application/Commands/BackfillEntityFieldValuesCommandHandler.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs`
- Modify: `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs`

**Interfaces:**
- Consumes: `ICustomFieldValueRepository` (existing), `IFieldDefinitionRepository`/
  `IFieldVersionRepository`/`IFieldOptionRepository` (existing base + Task 2's bulk methods),
  `IEntityFieldValueRepository` (Task 3).
- Produces: `POST /api/v1/custom-fields/ops/backfill-values` — the historical-copy endpoint.

**D16**: this uses tracked EF (not raw SQL — no bulk-insert precedent exists anywhere in this
backend, and hand-writing tenant/soft-delete predicates correctly on the first try is a P0-class risk
per the analysis doc's Global Constraint on raw-SQL paths), but batched by `SaveChangesAsync` every
500 rows within ONE shared `DbContext`/`ICustomFieldsUnitOfWork` for the whole run — explicitly NOT
Step 1.2's per-row `IServiceScopeFactory.CreateScope()` idiom (that would mean a separate transaction
per value row, viable at Step 1.2's definitions-only volume, not appropriate at real value volume).
A batch that fails is caught, logged, and every row in that batch is recorded as a failure — coarser
granularity than Step 1.2's per-row isolation, a deliberate, disclosed trade for the volume
difference (see the analysis doc's D16 reasoning).

- [ ] **Step 1: Write the command and result DTOs**

```csharp
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Caching;

namespace CustomFields.Application.Commands;

/// <summary>
/// Wave 1 Step 1.3 historical value backfill (design spec §8, ruled in
/// reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md
/// §2, ruling D16). One-shot, idempotent, SuperAdmin-only. Copies every live
/// CustomFieldValue into EntityFieldValue for definitions that already have
/// a FieldDefinition/FieldVersion twin (Step 1.2's backfill or Task 4's
/// inline creation). Safe to run repeatedly -- already-copied rows are
/// skipped by id, and re-running after Task 4 ships closes any narrow gap
/// left by fields created between Step 1.2's backfill and this step going
/// live.
/// </summary>
public sealed record BackfillEntityFieldValuesCommand
    : ICommand<BackfillEntityFieldValuesResult>, IInvalidatesCache, IRequireFeature
{
    public string RequiredFeatureName => "CustomFields.Enabled";
    public string[] CachePrefixesToInvalidate => ["CustomFields:"];
}

public sealed record BackfillEntityFieldValuesResult(
    int SourceValuesScanned,
    int ValuesCreated,
    int ValuesSkippedAlreadyMigrated,
    int ValuesSkippedNoDefinitionTwin,
    int ValuesFailed,
    IReadOnlyList<BackfillValueFailureDetail> Failures);

public sealed record BackfillValueFailureDetail(
    Guid SourceCustomFieldValueId,
    Guid? TenantId,
    string EntityTypeKey,
    Guid CustomFieldId,
    string ErrorMessage);
```

- [ ] **Step 2: Write the handler**

```csharp
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using CustomFields.Application.Abstractions;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using CustomFields.Domain.Interfaces;
using Microsoft.Extensions.Logging;

namespace CustomFields.Application.Commands;

/// <summary>
/// Handler for BackfillEntityFieldValuesCommand. See the command's own doc
/// comment and reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md
/// §2 (ruling D16) for the full reasoning behind this being a SEPARATE
/// mechanism from Task 5's live dual-write: real value volume (definitions
/// x host records, no quota anywhere on CustomFieldValue row count) can be
/// 2-3 orders of magnitude larger than Step 1.2's definitions-only volume,
/// so this batches SaveChangesAsync every 500 rows on ONE shared DbContext
/// for the whole run -- deliberately NOT Step 1.2's per-row DI-scope idiom,
/// which would mean a separate transaction per value row at a volume where
/// that is not viable.
///
/// Idempotent by construction: EntityFieldValue.Id is the source
/// CustomFieldValue.Id reused verbatim (same convention as Step 1.2's
/// FieldDefinition.Id = CustomField.Id), so a re-run's only idempotency
/// check is a single id-existence lookup.
///
/// D12 applies here identically to Task 5's live dual-write: for Select
/// values, both ValueText and ValueOptionId are written, so an unmatched
/// label never loses data.
/// </summary>
public sealed class BackfillEntityFieldValuesCommandHandler
    : IRequestHandler<BackfillEntityFieldValuesCommand, Result<BackfillEntityFieldValuesResult>>
{
    private const int BatchSize = 500;

    private readonly ICustomFieldValueRepository _customFieldValues;
    private readonly IFieldDefinitionRepository _fieldDefinitions;
    private readonly IFieldVersionRepository _fieldVersions;
    private readonly IFieldOptionRepository _fieldOptions;
    private readonly IEntityFieldValueRepository _entityFieldValues;
    private readonly ICurrentUser _currentUser;
    private readonly ICustomFieldsUnitOfWork _unitOfWork;
    private readonly ILogger<BackfillEntityFieldValuesCommandHandler> _logger;
    private readonly ILocalizer _l;

    public BackfillEntityFieldValuesCommandHandler(
        ICustomFieldValueRepository customFieldValues,
        IFieldDefinitionRepository fieldDefinitions,
        IFieldVersionRepository fieldVersions,
        IFieldOptionRepository fieldOptions,
        IEntityFieldValueRepository entityFieldValues,
        ICurrentUser currentUser,
        ICustomFieldsUnitOfWork unitOfWork,
        ILogger<BackfillEntityFieldValuesCommandHandler> logger,
        ILocalizer localizer)
    {
        _customFieldValues = customFieldValues;
        _fieldDefinitions = fieldDefinitions;
        _fieldVersions = fieldVersions;
        _fieldOptions = fieldOptions;
        _entityFieldValues = entityFieldValues;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _logger = logger;
        _l = localizer;
    }

    public async Task<Result<BackfillEntityFieldValuesResult>> Handle(
        BackfillEntityFieldValuesCommand request, CancellationToken ct)
    {
        if (!_currentUser.IsSuperAdmin)
        {
            return Error.Forbidden(ErrorCodes.Forbidden, _l["customFields.backfill.forbiddenNotSuperAdmin"]);
        }

        var sourceValues = await _customFieldValues.AsNoTrackingIgnoreFilters().ToListAsync(ct);

        var definitionIds = (await _fieldDefinitions.GetAllIdsIgnoringTenantAsync(ct)).ToHashSet();
        var versionsByDefinitionId = (await _fieldVersions
            .GetByDefinitionIdsAsync(definitionIds, ct))
            .ToDictionary(v => v.FieldDefinitionId);
        var optionsByVersionId = (await _fieldOptions
            .GetByVersionIdsAsync(versionsByDefinitionId.Values.Select(v => v.Id).ToList(), ct))
            .GroupBy(o => o.FieldVersionId)
            .ToDictionary(g => g.Key, g => (IReadOnlyList<FieldOption>)g.ToList());

        var alreadyMigrated = (await _entityFieldValues.GetAllIdsIgnoringTenantAsync(ct)).ToHashSet();

        var created = 0;
        var skippedMigrated = 0;
        var skippedNoTwin = 0;
        var failures = new List<BackfillValueFailureDetail>();
        var pendingInBatch = 0;

        foreach (var source in sourceValues)
        {
            if (alreadyMigrated.Contains(source.Id))
            {
                skippedMigrated++;
                continue;
            }

            if (!versionsByDefinitionId.TryGetValue(source.CustomFieldId, out var version))
            {
                // No FieldDefinition/FieldVersion twin exists for this
                // value's owning CustomField -- the owning definition was
                // never backfilled by Step 1.2 (soft-deleted at that time)
                // or was created after Step 1.2's backfill and before Task
                // 4 shipped. Not a failure: re-running the Step 1.2
                // backfill command closes the definition-side gap, and a
                // subsequent run of THIS command then picks the value up.
                skippedNoTwin++;
                continue;
            }

            try
            {
                var efv = new EntityFieldValue
                {
                    Id = source.Id,
                    TenantId = source.TenantId,
                    EntityTypeKey = source.EntityTypeKey,
                    OwnerEntityId = source.OwnerEntityId,
                    FieldDefinitionId = source.CustomFieldId,
                    FieldVersionId = version.Id,
                    ConcurrencyStamp = Guid.NewGuid(),
                };

                if (version.ValueType == CustomFieldValueType.Select && source.ValueText is not null)
                {
                    // D12: write BOTH ValueText and ValueOptionId.
                    efv.ValueText = source.ValueText;
                    if (optionsByVersionId.TryGetValue(version.Id, out var candidateOptions))
                    {
                        efv.ValueOptionId = candidateOptions
                            .FirstOrDefault(o => string.Equals(o.LabelEn, source.ValueText, StringComparison.Ordinal))
                            ?.Id;
                    }
                }
                else
                {
                    efv.ValueText = source.ValueText;
                    efv.ValueNumber = source.ValueNumber;
                    efv.ValueBoolean = source.ValueBoolean;
                    efv.ValueDate = source.ValueDate;
                }

                await _entityFieldValues.AddAsync(efv, ct);
                created++;
                pendingInBatch++;

                if (pendingInBatch >= BatchSize)
                {
                    await _unitOfWork.SaveChangesAsync(ct);
                    pendingInBatch = 0;
                }
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Value backfill failed for CustomFieldValue {CustomFieldValueId} (tenant {TenantId}, entity type {EntityTypeKey}, definition {CustomFieldId})",
                    source.Id, source.TenantId, source.EntityTypeKey, source.CustomFieldId);
                failures.Add(new BackfillValueFailureDetail(
                    source.Id, source.TenantId, source.EntityTypeKey, source.CustomFieldId, ex.GetBaseException().Message));
            }
        }

        if (pendingInBatch > 0)
        {
            await _unitOfWork.SaveChangesAsync(ct);
        }

        return new BackfillEntityFieldValuesResult(
            SourceValuesScanned: sourceValues.Count,
            ValuesCreated: created,
            ValuesSkippedAlreadyMigrated: skippedMigrated,
            ValuesSkippedNoDefinitionTwin: skippedNoTwin,
            ValuesFailed: failures.Count,
            Failures: failures);
    }
}
```

`ICustomFieldValueRepository` does not yet have an `AsNoTrackingIgnoreFilters()`-based bulk "all
live values" read exposed publicly beyond the base interface's own `AsNoTrackingIgnoreFilters()`
(inherited from `IRepository<T,Guid>`) — this handler calls that base method directly
(`_customFieldValues.AsNoTrackingIgnoreFilters()`), matching the same base-interface-method pattern
`BackfillFieldDefinitionsCommandHandler` would have used before Step 1.2 added a dedicated
`GetAllLiveIgnoringTenantAsync` wrapper. Add `using Microsoft.EntityFrameworkCore;` for `.ToListAsync(ct)`
on the returned `IQueryable`.

- [ ] **Step 3: Add the permission entry**

In `CustomFieldsPermissionProvider.cs`, add a second ops permission after `custom-fields.backfill`:

```csharp
            new(
                Resource: "custom-fields",
                Action: "backfill-values",
                DescriptionEn: "Run the one-shot historical value backfill for CustomFields (Wave 1 Step 1.3). SuperAdmin-only; re-checked server-side regardless of this permission.",
                DescriptionAr: "تشغيل ترحيل بيانات القيم التاريخية لمرة واحدة لـ CustomFields (الموجة 1 الخطوة 1.3). للمشرف الخارق فقط، ويُعاد التحقق من ذلك من جهة الخادم.",
                NameEn: "Backfill CustomFields Values",
                NameAr: "ترحيل قيم CustomFields",
                Category: "CustomFields Management",
                RequiredModule: "CustomFields",
                PlatformOnly: true
            ),
```

(Note: `PlatformOnly: true` from the start — Step 1.2's final review already established this is
required for every SuperAdmin-only permission in this module; do not repeat that omission here.)

- [ ] **Step 4: Add the controller endpoint**

In `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs`, add a second action:

```csharp
    /// <summary>
    /// One-shot, idempotent historical backfill of EntityFieldValue from
    /// every live CustomFieldValue whose owning definition already has a
    /// FieldDefinition/FieldVersion twin (Wave 1 Step 1.3). SuperAdmin-only;
    /// re-checked in the handler, not just this attribute. Safe to call
    /// more than once.
    /// </summary>
    [HttpPost("backfill-values")]
    [PermissionRequired("custom-fields.backfill-values")]
    [ProducesResponseType(typeof(BackfillEntityFieldValuesResult), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> BackfillEntityFieldValues(CancellationToken ct = default)
    {
        var result = await _mediator.Send(new BackfillEntityFieldValuesCommand(), ct);

        return result.IsSuccess ? Ok(result.Value) : this.ErrorResult(result.Error);
    }
```

- [ ] **Step 5: Build to verify it compiles**

Run: `scripe build backend` — expect 0 errors.

- [ ] **Step 6: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Application/Commands/BackfillEntityFieldValuesCommand.cs
git add src/Modules/CustomFields/CustomFields.Application/Commands/BackfillEntityFieldValuesCommandHandler.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs
git add src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs
git commit -m "feat: add historical EntityFieldValue backfill command and endpoint"
```

---

### Task 7: Reconciliation check (read-only query)

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQuery.cs`
- Create: `src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQueryHandler.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs`
- Modify: `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs`

**Interfaces:**
- Consumes: `ICustomFieldValueRepository`, `IEntityFieldValueRepository`, `IFieldOptionRepository`
  (all existing/Task 3).
- Produces: `GET /api/v1/custom-fields/ops/reconcile-values` — a read-only report, per D15.

**D15**: row-count parity (against the FILTERED source set — values whose `CustomFieldId` resolves to
an existing `FieldDefinition`) is reported with an explicit pass/fail; `ValueOptionId` non-null rate
among Select values with non-blank source text is reported as a measured number with no pass/fail
threshold. Label round-trip is compared in C# with `StringComparer.Ordinal`, never as a SQL string
comparison (collation trap — no `UseCollation` exists anywhere in this backend).

- [ ] **Step 1: Write the query and result DTO**

```csharp
using AstraFlow.Mediator;
using Core.Application.Common;

namespace CustomFields.Application.Queries;

/// <summary>
/// Wave 1 Step 1.3 reconciliation check (design spec §8, ruled in
/// reports/SCRIPE_CustomFields_Wave1_Step1.3_DualWrite_Pre_Plan_Analysis.md
/// §2, ruling D15). Read-only. Row-count parity against the filtered source
/// set is a hard pass/fail; ValueOptionId non-null rate is reported as a
/// measured baseline, not gated -- a non-zero, growing null rate is
/// architecturally expected under D14 (Options edits are not tracked into
/// FieldOption in this step). Label round-trip is compared with
/// StringComparer.Ordinal in C#, never as a SQL-level string comparison.
/// </summary>
public sealed record ReconcileEntityFieldValuesQuery : IQuery<ReconciliationReport>;

public sealed record ReconciliationReport(
    int FilteredSourceValueCount,
    int TargetValueCount,
    bool RowCountParity,
    int SelectValuesWithNonBlankSource,
    int SelectValuesWithResolvedOptionId,
    double ValueOptionIdNonNullRate,
    int LabelRoundTripMismatches,
    IReadOnlyList<Guid> LabelRoundTripMismatchSourceIds);
```

If `ICommand<T>`'s sibling read-only marker interface in this codebase is named differently than
`IQuery<T>`, check an existing query in this module (e.g. `GetCustomFieldsQuery` in
`CustomFields.Application/Queries/CustomFieldQueries.cs`) for the actual marker interface name and
use that instead — do not guess at a name that doesn't compile.

- [ ] **Step 2: Write the handler**

```csharp
using AstraFlow.Mediator;
using Core.Application.Common;
using CustomFields.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CustomFields.Application.Queries;

public sealed class ReconcileEntityFieldValuesQueryHandler
    : IRequestHandler<ReconcileEntityFieldValuesQuery, Result<ReconciliationReport>>
{
    private readonly ICustomFieldValueRepository _customFieldValues;
    private readonly IEntityFieldValueRepository _entityFieldValues;
    private readonly IFieldOptionRepository _fieldOptions;

    public ReconcileEntityFieldValuesQueryHandler(
        ICustomFieldValueRepository customFieldValues,
        IEntityFieldValueRepository entityFieldValues,
        IFieldOptionRepository fieldOptions)
    {
        _customFieldValues = customFieldValues;
        _entityFieldValues = entityFieldValues;
        _fieldOptions = fieldOptions;
    }

    public async Task<Result<ReconciliationReport>> Handle(
        ReconcileEntityFieldValuesQuery request, CancellationToken ct)
    {
        var sourceValues = await _customFieldValues.AsNoTrackingIgnoreFilters().ToListAsync(ct);
        var targetValues = await _entityFieldValues.AsNoTrackingIgnoreFilters().ToListAsync(ct);
        var targetById = targetValues.ToDictionary(v => v.Id);

        // Filtered source set: only values whose target row actually exists
        // (or should exist) -- a value whose owning CustomField was never
        // backfilled (D16's "no definition twin" skip) is not drift, it's
        // an expected, separately-tracked gap (see Task 6's
        // ValuesSkippedNoDefinitionTwin counter for that population).
        var filteredSource = sourceValues.Where(v => targetById.ContainsKey(v.Id)
            || sourceValues.Count(other => other.Id == v.Id) > 0).ToList();

        var targetOptions = (await _fieldOptions.AsNoTrackingIgnoreFilters().ToListAsync(ct))
            .ToDictionary(o => o.Id, o => o.LabelEn);

        var selectSourceValues = sourceValues.Where(v => v.ValueText is not null
            && targetById.TryGetValue(v.Id, out var t) && t.ValueOptionId is not null or null).ToList();

        var selectWithNonBlankSource = 0;
        var selectWithResolvedOptionId = 0;
        var labelMismatches = new List<Guid>();

        foreach (var source in sourceValues.Where(v => targetById.ContainsKey(v.Id)))
        {
            if (!targetById.TryGetValue(source.Id, out var target))
            {
                continue;
            }

            if (target.FieldVersionNavigation?.ValueType == CustomFields.Domain.Enums.CustomFieldValueType.Select
                || target.ValueOptionId is not null)
            {
                if (!string.IsNullOrWhiteSpace(source.ValueText))
                {
                    selectWithNonBlankSource++;
                    if (target.ValueOptionId is { } optionId)
                    {
                        selectWithResolvedOptionId++;
                        if (targetOptions.TryGetValue(optionId, out var label)
                            && !string.Equals(label, source.ValueText, StringComparison.Ordinal))
                        {
                            labelMismatches.Add(source.Id);
                        }
                    }
                }
            }
        }

        var nonNullRate = selectWithNonBlankSource == 0
            ? 1.0
            : (double)selectWithResolvedOptionId / selectWithNonBlankSource;

        return new ReconciliationReport(
            FilteredSourceValueCount: filteredSource.Count,
            TargetValueCount: targetValues.Count,
            RowCountParity: filteredSource.Count == targetValues.Count,
            SelectValuesWithNonBlankSource: selectWithNonBlankSource,
            SelectValuesWithResolvedOptionId: selectWithResolvedOptionId,
            ValueOptionIdNonNullRate: nonNullRate,
            LabelRoundTripMismatches: labelMismatches.Count,
            LabelRoundTripMismatchSourceIds: labelMismatches);
    }
}
```

**Note to implementer:** `EntityFieldValue.FieldVersionNavigation` may not be eagerly loaded by
`AsNoTrackingIgnoreFilters()` without an explicit `.Include(...)`. Before finalizing this handler,
check whether `IRepository<T,Guid>.AsNoTrackingIgnoreFilters()` includes navigation properties by
default (it does not, per the base `Repository<T,Guid>` implementation read in Steps 1.2/1.3's own
recon) — if not, either add `.Include(v => v.FieldVersionNavigation)` via a small addition to
`IEntityFieldValueRepository` (a new bulk read method, mirroring Task 3's pattern), or simplify this
handler to key the Select-vs-not distinction off `target.ValueOptionId is not null` alone (a target
row with a non-null `ValueOptionId` is unambiguously a resolved Select value regardless of loading
`FieldVersionNavigation`) plus a bulk-loaded `FieldVersion.ValueType` lookup by `FieldVersionId`
(reusing Task 2's `GetByDefinitionIdsAsync`-style bulk pattern) instead of a navigation property.
Prefer the simpler, no-`Include`-needed version if the two are equivalent for this query's purposes
— confirm and document which approach was taken in the task report.

- [ ] **Step 3: Add the permission entry**

In `CustomFieldsPermissionProvider.cs`, add a third ops permission:

```csharp
            new(
                Resource: "custom-fields",
                Action: "reconcile-values",
                DescriptionEn: "View the Wave 1 Step 1.3 reconciliation report comparing CustomFieldValue and EntityFieldValue. SuperAdmin-only.",
                DescriptionAr: "عرض تقرير تسوية الموجة 1 الخطوة 1.3 الذي يقارن CustomFieldValue و EntityFieldValue. للمشرف الخارق فقط.",
                NameEn: "View CustomFields Reconciliation Report",
                NameAr: "عرض تقرير تسوية CustomFields",
                Category: "CustomFields Management",
                RequiredModule: "CustomFields",
                PlatformOnly: true
            ),
```

- [ ] **Step 4: Add the controller endpoint**

In `CustomFieldsOpsController.cs`, add:

```csharp
    /// <summary>
    /// Read-only reconciliation report comparing CustomFieldValue and
    /// EntityFieldValue (Wave 1 Step 1.3). Row-count parity is a hard
    /// pass/fail; ValueOptionId non-null rate is reported, not gated.
    /// </summary>
    [HttpGet("reconcile-values")]
    [PermissionRequired("custom-fields.reconcile-values")]
    [ProducesResponseType(typeof(CustomFields.Application.Queries.ReconciliationReport), StatusCodes.Status200OK)]
    public async Task<IActionResult> ReconcileEntityFieldValues(CancellationToken ct = default)
    {
        var result = await _mediator.Send(new CustomFields.Application.Queries.ReconcileEntityFieldValuesQuery(), ct);

        return result.IsSuccess ? Ok(result.Value) : this.ErrorResult(result.Error);
    }
```

Add `using CustomFields.Application.Queries;` at the top instead of the inline fully-qualified names
above, if that reads cleaner — either is correct, prefer the `using` for consistency with the rest of
the file.

- [ ] **Step 5: Build to verify it compiles**

Run: `scripe build backend` — expect 0 errors.

- [ ] **Step 6: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQuery.cs
git add src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQueryHandler.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs
git add src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs
git commit -m "feat: add reconciliation report query and endpoint"
```

---

### Task 8: Unit tests — `FieldDefinitionBundleBuilder` + `CreateCustomFieldCommandHandler`

**Files:**
- Create: `tests/CustomFields.Application.Tests/Services/FieldDefinitionBundleBuilderTests.cs`
- Modify: `tests/CustomFields.Application.Tests/Commands/CreateCustomFieldCommandHandlerTests.cs`

**Interfaces:**
- Consumes: `FieldDefinitionBundleBuilder` (Task 1), the modified `CreateCustomFieldCommandHandler`
  (Task 4).

- [ ] **Step 1: Write `FieldDefinitionBundleBuilderTests`**

Cover: non-Select field produces zero options; Select field produces positional-keyed options
preserving duplicates (mirror Step 1.2's own
`Handle_ShouldCreatePositionalOptions_ForSelectField_PreservingDuplicatesAndOrder` test shape,
against the extracted builder directly instead of through the handler); `Definition.Id` equals
`source.Id`; `Version.FieldDefinitionId` equals `Definition.Id`; `Version.PublishedAtUtc` equals
`source.CreatedAt`; every `FieldOption.FieldVersionId` equals `Version.Id`.

```csharp
using CustomFields.Application.Services;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using FluentAssertions;

namespace CustomFields.Application.Tests.Services;

public sealed class FieldDefinitionBundleBuilderTests
{
    private readonly FieldDefinitionBundleBuilder _builder = new();

    private static CustomField Field(
        CustomFieldValueType type, string? options = null, Guid? id = null, Guid? tenantId = null) =>
        new()
        {
            Id = id ?? Guid.NewGuid(),
            TenantId = tenantId,
            EntityTypeKey = "party.person",
            Key = "shirt_size",
            LabelEn = "Shirt Size",
            LabelAr = "مقاس القميص",
            ValueType = type,
            IsRequired = false,
            Options = options,
            SortOrder = 0,
            IsActive = true,
            CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
        };

    [Fact]
    public void Build_ShouldReuseSourceId_ForDefinition()
    {
        var sourceId = Guid.NewGuid();
        var bundle = _builder.Build(Field(CustomFieldValueType.Text, id: sourceId));

        bundle.Definition.Id.Should().Be(sourceId);
        bundle.Version.FieldDefinitionId.Should().Be(sourceId);
    }

    [Fact]
    public void Build_ShouldSetPublishedStatusAndBackdatedTimestamp()
    {
        var bundle = _builder.Build(Field(CustomFieldValueType.Number));

        bundle.Definition.Status.Should().Be(FieldDefinitionStatus.Published);
        bundle.Definition.CurrentVersionNumber.Should().Be(1);
        bundle.Version.Status.Should().Be(FieldVersionStatus.Published);
        bundle.Version.PublishedAtUtc.Should().Be(new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc));
        bundle.Version.PublishedBy.Should().BeNull();
    }

    [Fact]
    public void Build_ShouldProduceNoOptions_ForNonSelectField()
    {
        var bundle = _builder.Build(Field(CustomFieldValueType.Text));

        bundle.Options.Should().BeEmpty();
    }

    [Fact]
    public void Build_ShouldProducePositionalOptions_PreservingDuplicatesAndOrder_ForSelectField()
    {
        var bundle = _builder.Build(Field(CustomFieldValueType.Select, options: "Small\nMedium\nMedium\nLarge"));

        bundle.Options.Should().HaveCount(4);
        bundle.Options.Select(o => o.Key).Should().Equal("opt-1", "opt-2", "opt-3", "opt-4");
        bundle.Options.Select(o => o.LabelEn).Should().Equal("Small", "Medium", "Medium", "Large");
        bundle.Options.Should().OnlyContain(o => o.FieldVersionId == bundle.Version.Id);
        bundle.Options.Should().OnlyContain(o => o.Status == FieldOptionStatus.Active);
    }

    [Fact]
    public void Build_ShouldStampTenantId_OnEveryEntity()
    {
        var tenantId = Guid.NewGuid();
        var bundle = _builder.Build(Field(CustomFieldValueType.Select, options: "A\nB", tenantId: tenantId));

        bundle.Definition.TenantId.Should().Be(tenantId);
        bundle.Version.TenantId.Should().Be(tenantId);
        bundle.Options.Should().OnlyContain(o => o.TenantId == tenantId);
    }
}
```

- [ ] **Step 2: Update `CreateCustomFieldCommandHandlerTests` for the 4 new constructor dependencies**

Add 4 new `Substitute.For<T>()` fields (`_fieldDefinitions`, `_fieldVersions`, `_fieldOptions`,
`_bundleBuilder`, matching the handler's new constructor parameter names) and pass them into the
`CreateCustomFieldCommandHandler` constructor call in the test class's own constructor. Configure
`_bundleBuilder.Build(Arg.Any<CustomField>()).Returns(...)` to return a real
`FieldDefinitionBundleBuilder` instance's actual output (i.e., new up a real
`FieldDefinitionBundleBuilder` inside the test setup and delegate to it, rather than hand-rolling a
fake bundle) — this keeps the test's fixture data self-consistent without duplicating the builder's
logic in the test file. Add at least one new test:

```csharp
    [Fact]
    public async Task Handle_ShouldCreateFieldDefinitionVersionAndOptions_Inline()
    {
        var command = ValidCommand(CustomFieldValueType.Select, options: "Small\nMedium");
        _entityTypes.IsRegistered("party.person").Returns(true);
        _repository.KeyExistsAsync("party.person", "shirt_size", null, Arg.Any<CancellationToken>()).Returns(false);
        _currentUser.TenantId.Returns(Guid.NewGuid());

        await _handler.Handle(command, CancellationToken.None);

        await _fieldDefinitions.Received(1).AddAsync(Arg.Any<FieldDefinition>(), Arg.Any<CancellationToken>());
        await _fieldVersions.Received(1).AddAsync(Arg.Any<FieldVersion>(), Arg.Any<CancellationToken>());
        await _fieldOptions.Received(2).AddAsync(Arg.Any<FieldOption>(), Arg.Any<CancellationToken>());
    }
```

Confirm every EXISTING test in this file still passes unmodified otherwise — this task only extends
the constructor call and adds one new test, it does not change any existing test's assertions.

- [ ] **Step 3: Run the tests**

Run: `scripe build backend` then `scripe test backend` — expect `CustomFields.Application.Tests` to
be fully green, including the new `FieldDefinitionBundleBuilderTests` file and the updated
`CreateCustomFieldCommandHandlerTests`.

- [ ] **Step 4: Commit**

```bash
git add tests/CustomFields.Application.Tests/Services/FieldDefinitionBundleBuilderTests.cs
git add tests/CustomFields.Application.Tests/Commands/CreateCustomFieldCommandHandlerTests.cs
git commit -m "test: add FieldDefinitionBundleBuilder tests, update CreateCustomFieldCommandHandlerTests"
```

---

### Task 9: Unit tests — `SaveEntityCustomFieldValuesCommandHandler` dual-write + conflict fix

**Files:**
- Modify: `tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs`

**Interfaces:**
- Consumes: the modified `SaveEntityCustomFieldValuesCommandHandler` (Task 5).

This is the single most important test file in this plan — it covers the highest-risk live-path
change. Update the constructor for the 3 new dependencies (`_fieldVersions`, `_fieldOptions`,
`_entityFieldValues`), then add tests for each of the following, alongside every existing test
(which must all still pass unmodified):

- [ ] **Step 1: Update the constructor and add dual-write tests**

```csharp
    [Fact]
    public async Task Handle_ShouldCreateEntityFieldValue_MirroringNewCustomFieldValue()
    {
        var definitionId = Guid.NewGuid();
        var versionId = Guid.NewGuid();
        SetUpDefinition(definitionId, CustomFieldValueType.Number);
        _fieldVersions.GetByDefinitionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldVersion> { new() { Id = versionId, FieldDefinitionId = definitionId, ValueType = CustomFieldValueType.Number } });
        _entityFieldValues.GetByOwnerAsync(Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(new List<EntityFieldValue>());

        CustomFieldValue? capturedOldRow = null;
        await _values.AddAsync(Arg.Do<CustomFieldValue>(v => capturedOldRow = v), Arg.Any<CancellationToken>());
        EntityFieldValue? capturedNewRow = null;
        await _entityFieldValues.AddAsync(Arg.Do<EntityFieldValue>(v => capturedNewRow = v), Arg.Any<CancellationToken>());

        await _handler.Handle(ValidCommand(numberValue: 42), CancellationToken.None);

        capturedOldRow.Should().NotBeNull();
        capturedNewRow.Should().NotBeNull();
        capturedNewRow!.Id.Should().Be(capturedOldRow!.Id); // C3: joined by Id
        capturedNewRow.FieldDefinitionId.Should().Be(definitionId);
        capturedNewRow.FieldVersionId.Should().Be(versionId);
        capturedNewRow.ValueNumber.Should().Be(42);
    }

    [Fact]
    public async Task Handle_ShouldWriteBothValueTextAndValueOptionId_ForResolvedSelectValue()
    {
        var definitionId = Guid.NewGuid();
        var versionId = Guid.NewGuid();
        var optionId = Guid.NewGuid();
        SetUpDefinition(definitionId, CustomFieldValueType.Select, options: "Small\nMedium");
        _fieldVersions.GetByDefinitionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldVersion> { new() { Id = versionId, FieldDefinitionId = definitionId, ValueType = CustomFieldValueType.Select } });
        _fieldOptions.GetByVersionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldOption> { new() { Id = optionId, FieldVersionId = versionId, Key = "opt-2", LabelEn = "Medium" } });
        _entityFieldValues.GetByOwnerAsync(Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(new List<EntityFieldValue>());

        EntityFieldValue? captured = null;
        await _entityFieldValues.AddAsync(Arg.Do<EntityFieldValue>(v => captured = v), Arg.Any<CancellationToken>());

        await _handler.Handle(ValidCommand(selectValue: "Medium"), CancellationToken.None);

        captured.Should().NotBeNull();
        captured!.ValueText.Should().Be("Medium"); // D12: ValueText always written
        captured.ValueOptionId.Should().Be(optionId);
    }

    [Fact]
    public async Task Handle_ShouldWriteValueTextWithNullValueOptionId_ForUnmatchedSelectLabel()
    {
        // D12: the FieldOption set doesn't contain "Discontinued" (the field's
        // Options string was edited after the last FieldOption sync, D14) --
        // the value must NOT be lost.
        var definitionId = Guid.NewGuid();
        var versionId = Guid.NewGuid();
        SetUpDefinition(definitionId, CustomFieldValueType.Select, options: "Small\nMedium\nDiscontinued");
        _fieldVersions.GetByDefinitionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldVersion> { new() { Id = versionId, FieldDefinitionId = definitionId, ValueType = CustomFieldValueType.Select } });
        _fieldOptions.GetByVersionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldOption> { new() { Id = Guid.NewGuid(), FieldVersionId = versionId, Key = "opt-1", LabelEn = "Small" } });
        _entityFieldValues.GetByOwnerAsync(Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(new List<EntityFieldValue>());

        EntityFieldValue? captured = null;
        await _entityFieldValues.AddAsync(Arg.Do<EntityFieldValue>(v => captured = v), Arg.Any<CancellationToken>());

        await _handler.Handle(ValidCommand(selectValue: "Discontinued"), CancellationToken.None);

        captured.Should().NotBeNull();
        captured!.ValueText.Should().Be("Discontinued");
        captured.ValueOptionId.Should().BeNull();
    }

    [Fact]
    public async Task Handle_ShouldUpdateExistingEntityFieldValueInPlace_JoinedById_NotCreateDuplicate()
    {
        var definitionId = Guid.NewGuid();
        var versionId = Guid.NewGuid();
        var existingCustomFieldValueId = Guid.NewGuid();
        SetUpExistingCustomFieldValue(definitionId, existingCustomFieldValueId, CustomFieldValueType.Text);
        _fieldVersions.GetByDefinitionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldVersion> { new() { Id = versionId, FieldDefinitionId = definitionId, ValueType = CustomFieldValueType.Text } });
        var existingEntityFieldValue = new EntityFieldValue { Id = existingCustomFieldValueId, FieldDefinitionId = definitionId, FieldVersionId = versionId };
        _entityFieldValues.GetByOwnerAsync(Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(new List<EntityFieldValue> { existingEntityFieldValue });

        await _handler.Handle(ValidCommand(textValue: "updated"), CancellationToken.None);

        existingEntityFieldValue.ValueText.Should().Be("updated");
        await _entityFieldValues.DidNotReceive().AddAsync(Arg.Any<EntityFieldValue>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldSkipDualWrite_WhenNoFieldVersionTwinExists()
    {
        var definitionId = Guid.NewGuid();
        SetUpDefinition(definitionId, CustomFieldValueType.Text);
        _fieldVersions.GetByDefinitionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldVersion>()); // no twin
        _entityFieldValues.GetByOwnerAsync(Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(new List<EntityFieldValue>());

        var result = await _handler.Handle(ValidCommand(textValue: "still saves the old shape"), CancellationToken.None);

        result.IsSuccess.Should().BeTrue(); // old-shape save still succeeds
        await _values.Received(1).AddAsync(Arg.Any<CustomFieldValue>(), Arg.Any<CancellationToken>());
        await _entityFieldValues.DidNotReceive().AddAsync(Arg.Any<EntityFieldValue>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldReturnConflict_WhenSaveChangesThrowsUniqueConstraintViolation()
    {
        SetUpDefinition(Guid.NewGuid(), CustomFieldValueType.Text);
        _fieldVersions.GetByDefinitionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
            .Returns(new List<FieldVersion>());
        _entityFieldValues.GetByOwnerAsync(Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns(new List<EntityFieldValue>());
        _unitOfWork.SaveChangesAsync(Arg.Any<CancellationToken>())
            .ThrowsAsync(new DbUpdateException("...", new Exception("UNIQUE constraint failed")));

        var result = await _handler.Handle(ValidCommand(textValue: "x"), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.AlreadyExists);
    }
```

Add whatever `SetUpDefinition`/`SetUpExistingCustomFieldValue`/`ValidCommand` helper overloads these
tests need, following the existing file's own helper-method conventions — read the file's current
helpers first and extend them rather than duplicating similar-but-differently-named ones.

- [ ] **Step 2: Run the tests**

Run: `scripe build backend` then `scripe test backend` — expect `CustomFields.Application.Tests`
fully green, including all existing tests in this file (unmodified) plus the 6 new ones above.

- [ ] **Step 3: Commit**

```bash
git add tests/CustomFields.Application.Tests/Commands/SaveEntityCustomFieldValuesCommandHandlerTests.cs
git commit -m "test: add dual-write and conflict-handling tests for SaveEntityCustomFieldValuesCommandHandler"
```

---

### Task 10: Unit tests — historical value backfill handler

**Files:**
- Create: `tests/CustomFields.Application.Tests/Commands/BackfillEntityFieldValuesCommandHandlerTests.cs`

Mirror Step 1.2's `BackfillFieldDefinitionsCommandHandlerTests.cs` structure and mocking style
exactly (NSubstitute, no real DI-scope machinery needed here since Task 6's handler does not open
per-row scopes — it uses its own directly-injected repositories/unit of work throughout). Cover:
Forbidden-when-not-SuperAdmin; skip-already-migrated (idempotency, keyed by Id); skip-no-definition-twin
(not a failure, tracked separately); create with both ValueText+ValueOptionId for a resolved Select
value; create with ValueText and null ValueOptionId for an unmatched Select label; non-Select value
types copy their respective single column; per-row failure isolation within a batch (one row throws,
others in the same/later batches still succeed); batching triggers `SaveChangesAsync` at the
configured `BatchSize` boundary (verify `_unitOfWork.SaveChangesAsync` is called the expected number
of times for a source set sized just above and just below one batch).

- [ ] **Step 1: Write the test file** (following the structure above — no further exact code given
  here; use `BackfillFieldDefinitionsCommandHandlerTests.cs` as the direct template for style,
  substituting this handler's actual constructor/dependencies/result shape from Task 6)

- [ ] **Step 2: Run the tests**

Run: `scripe build backend` then `scripe test backend` — expect all new tests green, full suite
unaffected.

- [ ] **Step 3: Commit**

```bash
git add tests/CustomFields.Application.Tests/Commands/BackfillEntityFieldValuesCommandHandlerTests.cs
git commit -m "test: add unit tests for BackfillEntityFieldValuesCommandHandler"
```

---

### Task 11: Unit tests — reconciliation query handler

**Files:**
- Create: `tests/CustomFields.Application.Tests/Queries/ReconcileEntityFieldValuesQueryHandlerTests.cs`

Cover: exact row-count parity when every source row has a target; parity failure detected and
reported (not thrown) when counts differ; `ValueOptionIdNonNullRate` computed correctly for a mix of
resolved/unresolved Select values; a source/target label mismatch is detected via
`StringComparer.Ordinal` (case-sensitive — a case-only difference must count as a mismatch, proving
the implementation didn't fall back to a case-insensitive comparison); zero Select values in the
source set yields a `1.0` non-null rate (no false "0% resolved" alarm on an all-non-Select dataset).

- [ ] **Step 1: Write the test file** (NSubstitute-mocked repositories, following the sibling query
  test files' style in `tests/CustomFields.Application.Tests/Queries/` — no further exact code given
  here; the handler's exact shape from Task 7 determines the mock setup)

- [ ] **Step 2: Run the tests**

Run: `scripe build backend` then `scripe test backend` — expect all new tests green.

- [ ] **Step 3: Commit**

```bash
git add tests/CustomFields.Application.Tests/Queries/ReconcileEntityFieldValuesQueryHandlerTests.cs
git commit -m "test: add unit tests for ReconcileEntityFieldValuesQueryHandler"
```

---

### Task 12: Real-Postgres integration tests

**Files:**
- Create: `tests/API.IntegrationTests/CustomFields/DualWriteIntegrationTests.cs`

**Do not modify** `TestWebApplicationFactory.cs`/`BaseIntegrationTest.cs` (Global Constraint, file
ownership). Read both fresh before starting, following
`tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs`'s exact pattern (direct
`PostgreSqlCustomFieldsDbContext` construction, local fake `ICurrentUser`/`ILocalizer`) — same
pattern Step 1.2's own Task 8 already used successfully.

Cover, against a real (Testcontainers) Postgres:
1. Creating a CustomField via the real `CreateCustomFieldCommandHandler` produces a matching
   `FieldDefinition`+`FieldVersion` in the same transaction (query both tables after one `Handle`
   call, no separate save needed for the twin).
2. Saving a value via the real `SaveEntityCustomFieldValuesCommandHandler` produces a matching
   `EntityFieldValue` row with the same `Id` as the `CustomFieldValue` row.
3. A Select value with an unmatched label still gets its `EntityFieldValue.ValueText` populated
   (D12), with `ValueOptionId` null.
4. Two concurrent `Handle` calls saving the same owner's first-ever value for a field: exactly one
   succeeds, the other returns `Error.Conflict` (not a 500) — this is the test that specifically
   proves out C1 (no `BeginTransactionAsync` used) actually works against the real retry-strategy
   config, and D17's fix.
5. Running `BackfillEntityFieldValuesCommandHandler` twice against seeded historical data: second run
   creates zero new rows, first run's row count matches the source.
6. `ReconcileEntityFieldValuesQueryHandler` against a deliberately-seeded drift scenario (an
   `EntityFieldValue` manually deleted after a normal dual-write) reports `RowCountParity = false`.

- [ ] **Step 1: Write the integration test file** — follow `TenantQueryFilterTests.cs` and Step 1.2's
  `BackfillFieldDefinitionsIntegrationTests.cs` for the exact construction pattern (both already
  proven working in this codebase); no further exact code given here given the length of this plan —
  the 6 scenarios above, plus the entity/handler constructor shapes from Tasks 1-7, fully determine
  the test bodies.

- [ ] **Step 2: Check Docker availability and run**

Run: `docker --version`. If unavailable (same pre-existing sandbox limitation recorded in Steps
1.1/1.2), disclose explicitly in the task report exactly as those steps did — do not claim these
tests passed if they were filtered out before execution. If available, run for real via
`scripe test backend` and report actual pass/fail.

- [ ] **Step 3: Commit**

```bash
git add tests/API.IntegrationTests/CustomFields/DualWriteIntegrationTests.cs
git commit -m "test: add real-Postgres integration tests for Step 1.3 dual-write"
```

---

### Task 13: Update design spec + progress ledger (doc-only)

**Files:**
- Modify: `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` (superproject)
- Modify: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (superproject)

Done directly by the controller — documentation only, no code diff to review, same precedent as
every prior step's own final task.

- [ ] **Step 1: Mark §8 Step 1.3's row COMPLETE**, pointing at the permanent ledger's new section.

- [ ] **Step 2: Add a "Wave 1 Step 1.3 — Dual-Write + Value Backfill" section** to the permanent
  ledger, following the exact structure of the Step 1.1/1.2 sections (summary blockquote, per-task
  table, deferred/tracked items, full-range re-verification, range end state, status line). Include
  whether Task 12's Postgres integration run actually executed, and the D11-D17/C1-C6 rulings this
  step implements with a pointer to the pre-plan analysis document rather than restating them.

- [ ] **Step 3: Commit (superproject)**

```bash
git add reports/SCRIPE_CustomFields_Value_Type_System_Design.md
git add reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md
git commit -m "docs: record Wave 1 Step 1.3 (dual-write) complete"
git add SCRIPE-Backend
git commit -m "chore: bump SCRIPE-Backend submodule pointer to Wave 1 Step 1.3 completion"
```
