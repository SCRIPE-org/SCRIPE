# CustomFields Wave 1 Step 1.2 (Backfill — Definitions) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Populate `FieldDefinition` + `FieldVersion` + `FieldOption` from every live `CustomField`
row (all 5 value types, all tenants including global), idempotently, via a one-shot SuperAdmin-only
command — the definitions-only half of Wave 1 Step 1.2, per the ruling in
`reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md` §7 (D1).
`EntityFieldValue` (the actual values) is explicitly **out of scope** for this plan — it ships
folded into Step 1.3 (dual-write) as one atomic unit, so no interval ever exists where the new value
table is stale against live writes.

**Architecture:** A new `BackfillFieldDefinitionsCommand` (mediator, `ICommand<T>`), handled by
`BackfillFieldDefinitionsCommandHandler`. Reads every live `CustomField` cross-tenant
(`IgnoreQueryFilters`), skips any whose `FieldDefinition.Id` (the reused source `Guid` — D2) already
exists, and for every remaining row creates one `FieldDefinition` + one `FieldVersion` +
(`Select` only) N `FieldOption` rows, each source row processed inside its **own fresh DI scope**
(mirroring `AuditService.WriteLogAsync`'s proven `_scopeFactory.CreateScope()` idiom in this exact
codebase — `Core.Infrastructure/Services/AuditService.cs:191`), so one row's failure cannot poison
another's EF change tracker. Exposed via a new, separate `CustomFieldsOpsController`
(`POST /api/v1/custom-fields/ops/backfill-definitions`), SuperAdmin-gated by both the permission
attribute and an in-handler re-check (this module's established defense-in-depth idiom — see
`CreateCustomFieldCommandHandler.cs:65-68`'s `IsGlobal` check for the precedent).

**Tech Stack:** .NET 10, EF Core, AstraFlow.Mediator (CQRS), NSubstitute (unit tests), xUnit +
Testcontainers PostgreSQL (integration tests, via the existing `API.IntegrationTests` /
`TestWebApplicationFactory` infra).

## Global Constraints

- **D1 (scope):** this plan populates `FieldDefinition`, `FieldVersion`, `FieldOption` only.
  `EntityFieldValue` is out of scope — do not add any code that reads or writes it.
- **D2 (idempotency):** `FieldDefinition.Id` = the source `CustomField.Id`, verbatim. No new
  columns, no lineage table. A re-run's only idempotency check is "does a `FieldDefinition` with
  this `Id` already exist" — if yes, skip the whole bundle (definition + version + options) for
  that source row.
- **D4 (delivery/audit):** tracked EF writes through the normal repositories, NOT raw SQL and NOT
  `ExecuteUpdate`. The per-row `AuditLog` trail is accepted deliberately at this step's low volume
  (definitions, not values) — do not attempt to suppress the audit interceptor.
- **D6 (source scope):** live rows only. Use `AsNoTrackingIgnoreFilters()` (excludes
  `IsDeleted` by base `Repository<T,TId>` behavior, bypasses the tenant filter). Do **not**
  additionally filter on `IsActive` — `IsActive=false` (deactivated, not deleted) definitions are
  deliberately included.
- **D7 (lifecycle):** every backfilled `FieldVersion.Status` = `Published` (value `1`),
  `PublishedAtUtc` = the source `CustomField.CreatedAt`, `PublishedBy` = `null`.
  `FieldDefinition.Status` = `Published`, `CurrentVersionNumber` = `1`.
- **D8 (option keys):** `FieldOption.Key` = `"opt-{1-based line index}"` — positional, never
  label-derived. `LabelEn` stores the raw parsed label verbatim (duplicates included, nothing
  normalized). Reuse `CustomFieldOptionsParser.ParseOptions` exactly (internal to
  `CustomFields.Application`, same assembly as the new handler — do not re-implement parsing).
- **H7 (tenancy):** every read in this feature MUST use `AsNoTrackingIgnoreFilters()` (or
  equivalent `IgnoreQueryFilters()`), never the default tenant-filtered query — this operation is a
  deliberate cross-tenant sweep, not a single-tenant read.
- **Value type enum** (`CustomFields.Domain.Enums.CustomFieldValueType`, unchanged, reused):
  `Text=0, Number=1, Boolean=2, Date=3, Select=4`.
- **`FieldDefinitionStatus`/`FieldVersionStatus`** (unchanged, from Step 1.1): both
  `Draft=0, Published=1, Deprecated=2, Archived=3`.
- **`FieldOptionStatus`** (unchanged, from Step 1.1): `Active=0, Deactivated=1, Deleted=2`.
- **Concurrency:** every new/existing entity in this module uses `Guid ConcurrencyStamp` +
  `.IsConcurrencyToken()` — never `byte[] RowVersion`/`[Timestamp]`. Set `ConcurrencyStamp =
  Guid.NewGuid()` explicitly on every new row (matches every Step 1.1 entity's default).
- **No cross-module FK, no raw `dotnet`/`npm` commands** — use the `scripe` CLI exclusively
  (`scripe build backend`, `scripe test backend`). Never run interim raw `dotnet build`/`dotnet
  test` even alongside the mandated `scripe` command.
- **D9 (verification bar):** a real PostgreSql integration test is mandatory (Task 8). SqlServer/
  Oracle get structural code review only — Docker's presence in this sandbox is unconfirmed at
  planning time; re-check at Task 8 and disclose explicitly either way, exactly as Wave 1 Step 1.1
  did for `TenantQueryFilterTests.cs`. Do not silently claim 3-provider parity without re-verifying.
- **File ownership warning:** `tests/API.IntegrationTests/TestWebApplicationFactory.cs` and
  `tests/API.IntegrationTests/BaseIntegrationTest.cs` were touched very recently by a **separate,
  possibly still-active session** (commit `f7dbade`, "implement TestWebApplicationFactory to
  support integration testing with Testcontainers PostgreSQL"). **Task 8 must not edit either
  file** — read them fresh at execution time (they may have changed further since this plan was
  written) and write only a new, separate test file that consumes them as-is, following
  `tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs`'s exact pattern (construct
  `PostgreSqlCustomFieldsDbContext` directly with a local fake `ICurrentUser`, do not attempt to
  resolve `ICurrentUser`/`ISender` through the shared DI container's HTTP-bound implementation).

---

### Task 1: Repository interfaces + implementations for FieldDefinition, FieldVersion, FieldOption

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldDefinitionRepository.cs`
- Create: `src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldVersionRepository.cs`
- Create: `src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldOptionRepository.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldDefinitionRepository.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldVersionRepository.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldOptionRepository.cs`

All paths are relative to `SCRIPE-Backend/` (the backend git submodule). All work in this plan
happens inside that submodule, exactly like Wave 1 Step 1.1.

**Interfaces:**
- Consumes: `Core.Domain.Abstractions.IRepository<TEntity, TId>` (existing base — exposes
  `AddAsync`, `AsNoTrackingIgnoreFilters()`, etc.); `CustomFields.Domain.Entities.FieldDefinition` /
  `FieldVersion` / `FieldOption` (existing, from Step 1.1); `CustomFields.Infrastructure.Persistence.CustomFieldsDbContext`
  (existing).
- Produces: `IFieldDefinitionRepository` (extra member: `Task<IReadOnlyList<Guid>>
  GetAllIdsIgnoringTenantAsync(CancellationToken ct = default)`), `IFieldVersionRepository` (no
  extra members beyond the base), `IFieldOptionRepository` (no extra members beyond the base) — all
  three are consumed by Task 3 (DI registration) and Task 5 (the handler).

This mirrors the exact shape of the existing `ICustomFieldRepository`/`CustomFieldRepository` pair
(`src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldRepository.cs`,
`src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldRepository.cs`)
— a thin interface over the generic base, plus whatever extra query shapes the module actually
needs. No speculative CRUD beyond what Task 5's handler calls.

- [ ] **Step 1: Write `IFieldDefinitionRepository`**

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

/// <summary>
/// FieldDefinition repository interface (Wave 1 Step 1.2, design spec §8).
/// </summary>
public interface IFieldDefinitionRepository : IRepository<FieldDefinition, Guid>
{
    /// <summary>
    /// Every FieldDefinition.Id currently in the table, across ALL tenants
    /// (IgnoreQueryFilters — this backfill is a deliberate cross-tenant sweep,
    /// see this plan's Global Constraints / H7). Used as the sole idempotency
    /// check: FieldDefinition.Id is the source CustomField.Id reused verbatim
    /// (design spec analysis doc, ruling D2), so a re-run skips any source row
    /// whose id already appears here.
    /// </summary>
    Task<IReadOnlyList<Guid>> GetAllIdsIgnoringTenantAsync(CancellationToken ct = default);
}
```

- [ ] **Step 2: Write `IFieldVersionRepository`**

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

/// <summary>
/// FieldVersion repository interface (Wave 1 Step 1.2, design spec §8).
/// No extra members beyond the generic base — every FieldVersion this plan
/// creates is always created together with its parent FieldDefinition in the
/// same operation, so FieldDefinitionRepository's id check is sufficient
/// idempotency coverage for this table too.
/// </summary>
public interface IFieldVersionRepository : IRepository<FieldVersion, Guid>
{
}
```

- [ ] **Step 3: Write `IFieldOptionRepository`**

```csharp
using Core.Domain.Abstractions;
using CustomFields.Domain.Entities;

namespace CustomFields.Domain.Interfaces;

/// <summary>
/// FieldOption repository interface (Wave 1 Step 1.2, design spec §8).
/// No extra members beyond the generic base — FieldOption.Key is positional
/// per FieldVersion (design spec analysis doc, ruling D8), so a brand-new
/// FieldVersion (see FieldVersionRepository's doc comment) always starts with
/// zero options; no separate existence check is needed here.
/// </summary>
public interface IFieldOptionRepository : IRepository<FieldOption, Guid>
{
}
```

- [ ] **Step 4: Write `FieldDefinitionRepository`**

```csharp
using Core.Infrastructure.Persistence;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Interfaces;
using CustomFields.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CustomFields.Infrastructure.Persistence.Repositories;

/// <summary>
/// FieldDefinition repository implementation (Wave 1 Step 1.2).
/// </summary>
public class FieldDefinitionRepository : Repository<FieldDefinition, Guid>, IFieldDefinitionRepository
{
    public FieldDefinitionRepository(CustomFieldsDbContext context)
        : base(context) { }

    public async Task<IReadOnlyList<Guid>> GetAllIdsIgnoringTenantAsync(CancellationToken ct = default)
    {
        return await AsNoTrackingIgnoreFilters()
            .Select(d => d.Id)
            .ToListAsync(ct);
    }
}
```

- [ ] **Step 5: Write `FieldVersionRepository`**

```csharp
using Core.Infrastructure.Persistence;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Interfaces;
using CustomFields.Infrastructure.Persistence;

namespace CustomFields.Infrastructure.Persistence.Repositories;

/// <summary>
/// FieldVersion repository implementation (Wave 1 Step 1.2).
/// </summary>
public class FieldVersionRepository : Repository<FieldVersion, Guid>, IFieldVersionRepository
{
    public FieldVersionRepository(CustomFieldsDbContext context)
        : base(context) { }
}
```

- [ ] **Step 6: Write `FieldOptionRepository`**

```csharp
using Core.Infrastructure.Persistence;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Interfaces;
using CustomFields.Infrastructure.Persistence;

namespace CustomFields.Infrastructure.Persistence.Repositories;

/// <summary>
/// FieldOption repository implementation (Wave 1 Step 1.2).
/// </summary>
public class FieldOptionRepository : Repository<FieldOption, Guid>, IFieldOptionRepository
{
    public FieldOptionRepository(CustomFieldsDbContext context)
        : base(context) { }
}
```

- [ ] **Step 7: Build to verify it compiles**

Run: `scripe build backend`
Expected: 0 errors. These 6 files add new types only — nothing else references them yet, so this
step only proves they compile in isolation.

- [ ] **Step 8: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldDefinitionRepository.cs
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldVersionRepository.cs
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/IFieldOptionRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldDefinitionRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldVersionRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/FieldOptionRepository.cs
git commit -m "feat: add repositories for FieldDefinition, FieldVersion, FieldOption"
```

---

### Task 2: Extend `ICustomFieldRepository` with a cross-tenant live-rows read

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldRepository.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldRepository.cs`

This is the one task in this plan that touches an existing, already-shipped-and-reviewed file
(Wave 1 Step 1.1). The change is purely additive (one new interface member, one new implementation
method) — nothing existing is modified or removed. `ICustomFieldRepository` has exactly one real
implementer in the whole backend (`CustomFieldRepository`) and all its test usages are
`Substitute.For<ICustomFieldRepository>()` (NSubstitute auto-mocks new interface members), so this
addition cannot break any existing caller.

**Interfaces:**
- Consumes: the existing `ICustomFieldRepository`/`CustomFieldRepository` pair, `AsNoTrackingIgnoreFilters()`
  from the base `Repository<T,TId>`.
- Produces: `ICustomFieldRepository.GetAllLiveIgnoringTenantAsync(CancellationToken ct = default) →
  Task<IReadOnlyList<CustomField>>` — consumed by Task 5's handler as the backfill's source-row read.

- [ ] **Step 1: Add the new method to `ICustomFieldRepository`**

Open `src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldRepository.cs` and add
this member inside the existing interface body (after `GetActiveByEntityTypeAsync`, before the
closing brace):

```csharp
    /// <summary>
    /// Every live (not soft-deleted) CustomField row across ALL tenants,
    /// ordered by CreatedAt for a deterministic backfill order. Deliberately
    /// does NOT additionally filter on IsActive — Wave 1 Step 1.2's Backfill
    /// includes IsActive=false (deactivated, not deleted) definitions; only
    /// IsDeleted rows are excluded (by AsNoTrackingIgnoreFilters()'s own base
    /// behavior). IgnoreQueryFilters bypasses the tenant filter -- this is a
    /// deliberate cross-tenant sweep, not a single-tenant read (design spec
    /// analysis doc, ruling D6/H7).
    /// </summary>
    Task<IReadOnlyList<Entity>> GetAllLiveIgnoringTenantAsync(CancellationToken ct = default);
```

The full file after this change:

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

    /// <summary>
    /// Every live (not soft-deleted) CustomField row across ALL tenants,
    /// ordered by CreatedAt for a deterministic backfill order. Deliberately
    /// does NOT additionally filter on IsActive — Wave 1 Step 1.2's Backfill
    /// includes IsActive=false (deactivated, not deleted) definitions; only
    /// IsDeleted rows are excluded (by AsNoTrackingIgnoreFilters()'s own base
    /// behavior). IgnoreQueryFilters bypasses the tenant filter -- this is a
    /// deliberate cross-tenant sweep, not a single-tenant read (design spec
    /// analysis doc, ruling D6/H7).
    /// </summary>
    Task<IReadOnlyList<Entity>> GetAllLiveIgnoringTenantAsync(CancellationToken ct = default);
}
```

- [ ] **Step 2: Implement it in `CustomFieldRepository`**

Open `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldRepository.cs`
and add this method at the end of the class body (after `GetActiveByEntityTypeAsync`, before the
closing brace):

```csharp
    public async Task<IReadOnlyList<Entity>> GetAllLiveIgnoringTenantAsync(CancellationToken ct = default)
    {
        return await AsNoTrackingIgnoreFilters()
            .OrderBy(e => e.CreatedAt)
            .ToListAsync(ct);
    }
```

- [ ] **Step 3: Build to verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 4: Run the existing CustomFields test suite to confirm zero regression**

Run: `scripe test backend`
Expected: All previously-passing CustomFields tests (`CustomFields.Application.Tests`, 78 tests as
of Wave 1 Step 1.1) still pass. This is an additive interface change; nothing existing should break.

- [ ] **Step 5: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/ICustomFieldRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/CustomFieldRepository.cs
git commit -m "feat: add cross-tenant live-rows read to ICustomFieldRepository"
```

---

### Task 3: DI registration for the 3 new repositories + new `custom-fields.backfill` permission

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs`

**Interfaces:**
- Consumes: `IFieldDefinitionRepository`/`IFieldVersionRepository`/`IFieldOptionRepository` and their
  implementations from Task 1.
- Produces: the 3 repositories become resolvable via DI (`services.AddScoped<...>`); the permission
  code `custom-fields.backfill` becomes seedable (consumed by Task 6's controller attribute).

- [ ] **Step 1: Register the 3 new repositories**

Open `src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs`. Find this block:

```csharp
        // Register repositories
        services.AddScoped<ICustomFieldRepository, CustomFieldRepository>();
        services.AddScoped<ICustomFieldValueRepository, CustomFieldValueRepository>();
```

Replace it with:

```csharp
        // Register repositories
        services.AddScoped<ICustomFieldRepository, CustomFieldRepository>();
        services.AddScoped<ICustomFieldValueRepository, CustomFieldValueRepository>();
        services.AddScoped<IFieldDefinitionRepository, FieldDefinitionRepository>();
        services.AddScoped<IFieldVersionRepository, FieldVersionRepository>();
        services.AddScoped<IFieldOptionRepository, FieldOptionRepository>();
```

No new `using` statements are needed — `CustomFields.Domain.Interfaces` and
`CustomFields.Infrastructure.Persistence.Repositories` are both already imported at the top of this
file (verify this is still true when you open the file; if not, add them).

- [ ] **Step 2: Add the new permission**

Open `src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs`.
Find the closing of the `delete` permission entry:

```csharp
            new(
                Resource: "custom-fields",
                Action: "delete",
                DescriptionEn: "Delete a customField record (soft delete).",
                DescriptionAr: "حذف سجل CustomField (حذف مؤقت).",
                NameEn: "Delete CustomField",
                NameAr: "حذف CustomField",
                Category: "CustomFields Management",
                RequiredModule: "CustomFields"
            ),
        }.AsReadOnly();
```

Insert a new entry immediately before the closing `}.AsReadOnly();`:

```csharp
            new(
                Resource: "custom-fields",
                Action: "delete",
                DescriptionEn: "Delete a customField record (soft delete).",
                DescriptionAr: "حذف سجل CustomField (حذف مؤقت).",
                NameEn: "Delete CustomField",
                NameAr: "حذف CustomField",
                Category: "CustomFields Management",
                RequiredModule: "CustomFields"
            ),
            new(
                Resource: "custom-fields",
                Action: "backfill",
                DescriptionEn: "Run one-shot data-migration operations for CustomFields (e.g. the Wave 1 Step 1.2 definitions backfill). SuperAdmin-only; re-checked server-side regardless of this permission.",
                DescriptionAr: "تشغيل عمليات ترحيل بيانات لمرة واحدة لـ CustomFields (مثل ترحيل تعريفات الموجة 1 الخطوة 1.2). للمشرف الخارق فقط، ويُعاد التحقق من ذلك من جهة الخادم بغض النظر عن هذا الإذن.",
                NameEn: "Backfill CustomFields",
                NameAr: "ترحيل بيانات CustomFields",
                Category: "CustomFields Management",
                RequiredModule: "CustomFields"
            ),
        }.AsReadOnly();
```

- [ ] **Step 3: Build to verify it compiles**

Run: `scripe build backend`
Expected: 0 errors. Task 5/6 haven't landed yet, so nothing consumes the new registrations or
permission yet — this step only proves the DI/provider files themselves are still valid.

- [ ] **Step 4: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Infrastructure/DependencyInjection.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs
git commit -m "feat: register new CustomFields repositories and backfill permission"
```

---

### Task 4: `BackfillFieldDefinitionsCommand` + result/failure DTOs

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Application/Commands/BackfillFieldDefinitionsCommand.cs`

**Interfaces:**
- Consumes: `AstraFlow.Mediator.ICommand<T>` (existing convention — see
  `CustomFields.Application/Commands/CustomFieldCommands.cs`'s `CreateCustomFieldCommand : ICommand<string>`),
  `Core.Application.Caching.IInvalidatesCache`, `Core.Application.Abstractions.IRequireFeature`.
- Produces: `BackfillFieldDefinitionsCommand` (no parameters — everything this operation needs comes
  from ambient `ICurrentUser` and live DB state, consumed by Task 6's controller);
  `BackfillFieldDefinitionsResult` and `BackfillFailureDetail` (consumed by Task 5's handler as its
  return shape, and by Task 6's controller as the response body type).

- [ ] **Step 1: Write the command and its result types**

```csharp
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Caching;

namespace CustomFields.Application.Commands;

/// <summary>
/// Wave 1 Step 1.2 (Backfill, definitions-only). One-shot, idempotent,
/// SuperAdmin-only. See BackfillFieldDefinitionsCommandHandler's doc comment
/// and reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md
/// §7 for the full ruling this command implements (D1-D2, D4, D6-D8).
/// No parameters -- this reads every live CustomField row and derives
/// everything else from that plus the current caller's identity.
/// </summary>
public sealed record BackfillFieldDefinitionsCommand
    : ICommand<BackfillFieldDefinitionsResult>, IInvalidatesCache, IRequireFeature
{
    public string RequiredFeatureName => "CustomFields.Enabled";
    public string[] CachePrefixesToInvalidate => ["CustomFields:"];
}

/// <summary>
/// Summary of one backfill run. SourceFieldsScanned = every live CustomField
/// row read (D6). DefinitionsCreated + DefinitionsSkippedAlreadyMigrated +
/// DefinitionsFailed always sums to SourceFieldsScanned.
/// </summary>
public sealed record BackfillFieldDefinitionsResult(
    int SourceFieldsScanned,
    int DefinitionsCreated,
    int DefinitionsSkippedAlreadyMigrated,
    int OptionsCreated,
    int DefinitionsFailed,
    IReadOnlyList<BackfillFailureDetail> Failures);

/// <summary>
/// One source CustomField row that failed to backfill. "Log every unmatched
/// value; drop nothing" (design spec §4.1) applied to definitions: a failure
/// here never aborts the run for other rows (see the handler's per-row try/
/// catch) and is always surfaced here, never silently swallowed.
/// </summary>
public sealed record BackfillFailureDetail(
    Guid SourceCustomFieldId,
    Guid? TenantId,
    string EntityTypeKey,
    string Key,
    string ErrorMessage);
```

- [ ] **Step 2: Build to verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Application/Commands/BackfillFieldDefinitionsCommand.cs
git commit -m "feat: add BackfillFieldDefinitionsCommand and result DTOs"
```

---

### Task 5: `BackfillFieldDefinitionsCommandHandler`

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Application/Commands/BackfillFieldDefinitionsCommandHandler.cs`

This is the core logic of this plan. Read the Global Constraints section again before starting —
every design decision below traces to a specific ruling (D1/D2/D4/D6/D7/D8/H7) in
`reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md`, which is worth reading in
full for the reasoning, not just the value, behind each one.

**Interfaces:**
- Consumes: `ICustomFieldRepository.GetAllLiveIgnoringTenantAsync` (Task 2),
  `IFieldDefinitionRepository.GetAllIdsIgnoringTenantAsync` (Task 1),
  `IFieldDefinitionRepository`/`IFieldVersionRepository`/`IFieldOptionRepository.AddAsync` (base,
  Task 1), `ICustomFieldsUnitOfWork.SaveChangesAsync` (existing),
  `CustomFieldOptionsParser.ParseOptions` (existing, `CustomFields.Application.Helpers`, internal —
  same assembly), `BackfillFieldDefinitionsCommand`/`Result`/`Failure` (Task 4),
  `Microsoft.Extensions.DependencyInjection.IServiceScopeFactory` (built into ASP.NET Core DI, no
  new registration needed).
- Produces: `BackfillFieldDefinitionsCommandHandler` — the `IRequestHandler` implementation the
  mediator dispatches to when Task 6's controller sends `BackfillFieldDefinitionsCommand`.

- [ ] **Step 1: Write the handler**

```csharp
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using CustomFields.Application.Abstractions;
using CustomFields.Application.Helpers;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using CustomFields.Domain.Interfaces;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace CustomFields.Application.Commands;

using SourceEntity = CustomFields.Domain.Entities.CustomField;

/// <summary>
/// Handler for BackfillFieldDefinitionsCommand -- Wave 1 Step 1.2 (Backfill,
/// definitions-only; design spec §8, ruled in
/// reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md §7,
/// ruling D1). Populates FieldDefinition + FieldVersion + FieldOption from
/// every live CustomField, across all 5 value types. EntityFieldValue (the
/// actual values) is explicitly out of scope for this handler -- it ships
/// folded into Step 1.3 (dual-write) as one atomic unit instead, so no
/// interval ever exists where the new value table is stale against live
/// writes (see the same document's D1 ruling for the full reasoning).
///
/// Idempotent by construction (D2): FieldDefinition.Id is the source
/// CustomField.Id reused verbatim, so a re-run's only idempotency check is a
/// single id-existence lookup -- no lineage column needed, no schema re-open.
///
/// Each source row is processed in its OWN DI scope, mirroring
/// AuditService.WriteLogAsync's proven "_scopeFactory.CreateScope()" idiom in
/// this exact codebase (Core.Infrastructure/Services/AuditService.cs) -- a
/// failure on one definition cannot poison another's EF change tracker, and
/// the scope's DbContext (and its connection) is disposed either way. Because
/// this handler is invoked from within a live HTTP request (Task 6's
/// controller), IHttpContextAccessor's ambient HttpContext still flows into
/// each inner scope via AsyncLocal -- ICurrentUser inside the inner scope
/// resolves to the SAME real caller, so CreatedBy/CreatedAt on the backfilled
/// rows are stamped correctly. This is a genuinely different situation from
/// SoftDeleteCleanupJob's own use of IgnoreQueryFilters, which runs from a
/// true background job with no originating HttpContext at all.
///
/// Tracked EF writes are used deliberately, not raw SQL/ExecuteUpdate -- at
/// this step's low volume (definitions, not values) the resulting per-row
/// AuditLog trail is an accepted, even desirable, feature: real traceable
/// provenance for a schema-shape backfill (D4). Re-check this call before
/// running against an environment with a materially higher definition count
/// than whatever D10 measured at plan time -- if per-row AuditLog cost proves
/// unacceptable at real scale, the mechanism (not the schema/idempotency
/// design) is what would need to change.
/// </summary>
public sealed class BackfillFieldDefinitionsCommandHandler
    : IRequestHandler<BackfillFieldDefinitionsCommand, Result<BackfillFieldDefinitionsResult>>
{
    private readonly ICustomFieldRepository _customFields;
    private readonly IFieldDefinitionRepository _fieldDefinitions;
    private readonly ICurrentUser _currentUser;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<BackfillFieldDefinitionsCommandHandler> _logger;
    private readonly ILocalizer _l;

    public BackfillFieldDefinitionsCommandHandler(
        ICustomFieldRepository customFields,
        IFieldDefinitionRepository fieldDefinitions,
        ICurrentUser currentUser,
        IServiceScopeFactory scopeFactory,
        ILogger<BackfillFieldDefinitionsCommandHandler> logger,
        ILocalizer localizer)
    {
        _customFields = customFields;
        _fieldDefinitions = fieldDefinitions;
        _currentUser = currentUser;
        _scopeFactory = scopeFactory;
        _logger = logger;
        _l = localizer;
    }

    public async Task<Result<BackfillFieldDefinitionsResult>> Handle(
        BackfillFieldDefinitionsCommand request, CancellationToken ct)
    {
        // Defense in depth: the endpoint is [PermissionRequired] + [AdminOnly],
        // but a dangerous one-shot data operation re-checks server-side
        // authority in the handler too -- same idiom CreateCustomFieldCommandHandler
        // uses for its IsGlobal flag (CreateCustomFieldCommandHandler.cs:65-68),
        // never trusting an attribute alone for something this consequential.
        if (!_currentUser.IsSuperAdmin)
        {
            return Error.Forbidden(ErrorCodes.Forbidden, _l["customFields.backfill.forbiddenNotSuperAdmin"]);
        }

        // D6/H7: live rows only (IsDeleted excluded by the repository's own
        // AsNoTrackingIgnoreFilters(); IsActive=false is deliberately included),
        // across ALL tenants (IgnoreQueryFilters -- this is a deliberate
        // cross-tenant sweep by design, not a bug).
        var sourceFields = await _customFields.GetAllLiveIgnoringTenantAsync(ct);

        // D2: the whole idempotency check is one id-existence lookup against
        // the already-backfilled FieldDefinitions -- FieldVersion and
        // FieldOption are always created together with their parent
        // FieldDefinition in the same per-definition scope below, so "does
        // this FieldDefinition.Id already exist" is sufficient to know the
        // whole bundle was already migrated for that source row.
        var alreadyMigrated = (await _fieldDefinitions.GetAllIdsIgnoringTenantAsync(ct)).ToHashSet();

        var created = 0;
        var skipped = 0;
        var optionsCreated = 0;
        var failures = new List<BackfillFailureDetail>();

        foreach (var source in sourceFields)
        {
            if (alreadyMigrated.Contains(source.Id))
            {
                skipped++;
                continue;
            }

            try
            {
                var optionsAdded = await BackfillOneDefinitionAsync(source, ct);
                created++;
                optionsCreated += optionsAdded;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Backfill failed for CustomField {CustomFieldId} (tenant {TenantId}, entity type {EntityTypeKey}, key {Key})",
                    source.Id, source.TenantId, source.EntityTypeKey, source.Key);
                failures.Add(new BackfillFailureDetail(
                    source.Id, source.TenantId, source.EntityTypeKey, source.Key, ex.Message));
            }
        }

        return new BackfillFieldDefinitionsResult(
            SourceFieldsScanned: sourceFields.Count,
            DefinitionsCreated: created,
            DefinitionsSkippedAlreadyMigrated: skipped,
            OptionsCreated: optionsCreated,
            DefinitionsFailed: failures.Count,
            Failures: failures);
    }

    /// <summary>
    /// One FieldDefinition, one FieldVersion, its FieldOptions (if any), one
    /// SaveChangesAsync, all inside a fresh DI scope so a failure here cannot
    /// leave a poisoned change tracker for the next source row (see this
    /// class's doc comment for why a fresh scope, not a fresh transaction, is
    /// the right isolation unit here).
    /// </summary>
    private async Task<int> BackfillOneDefinitionAsync(SourceEntity source, CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var definitions = scope.ServiceProvider.GetRequiredService<IFieldDefinitionRepository>();
        var versions = scope.ServiceProvider.GetRequiredService<IFieldVersionRepository>();
        var options = scope.ServiceProvider.GetRequiredService<IFieldOptionRepository>();
        var unitOfWork = scope.ServiceProvider.GetRequiredService<ICustomFieldsUnitOfWork>();

        // D2: reuse the source Guid verbatim -- zero new columns, free
        // idempotency key, no NULL-trap (unlike TenantId, Id is never null).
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
        await definitions.AddAsync(definition, ct);

        // D7: Published, backdated to the source's own CreatedAt -- these
        // fields are live in production today; asserting Draft would be a
        // fiction the first Wave 1.4 consumer would have to special-case.
        // PublishedBy stays null (no fabricated actor).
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
        await versions.AddAsync(version, ct);

        var optionsAdded = 0;
        if (source.ValueType == CustomFieldValueType.Select)
        {
            // Reuses the EXACT parser the live write path validates submitted
            // values against (SaveEntityCustomFieldValuesCommandHandler.cs) --
            // no duplicated/re-implemented parsing logic (D8/H5).
            var labels = CustomFieldOptionsParser.ParseOptions(source.Options);
            for (var i = 0; i < labels.Length; i++)
            {
                // D8: positional key, not label-derived -- collision-free by
                // construction regardless of duplicate/case-variant labels
                // (H8), since position can never collide within one
                // brand-new FieldVersion. LabelEn keeps the raw parsed label
                // verbatim, duplicates included -- full fidelity, nothing
                // normalized away ("drop nothing", design spec §4.1).
                var option = new FieldOption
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
                };
                await options.AddAsync(option, ct);
                optionsAdded++;
            }
        }

        await unitOfWork.SaveChangesAsync(ct);
        return optionsAdded;
    }
}
```

- [ ] **Step 2: Build to verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 3: Localization key — check for an existing resource file**

Search the backend for a resource file backing sibling keys like `customFields.values.forbiddenUpdate`
(for example `grep -rn "customFields.values.forbiddenUpdate" --include=*.json .` from the
`SCRIPE-Backend` root). If you find one, add `customFields.backfill.forbiddenNotSuperAdmin` there too
(English and Arabic), following the exact shape of the neighboring `customFields.*` keys. If no such
file exists (none was found as of Step 1.1's own handlers introducing similar new keys), this key
follows the same convention every other handler in this module already uses without a dedicated
resource-file task — do not invent a resource-file mechanism here.

- [ ] **Step 4: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Application/Commands/BackfillFieldDefinitionsCommandHandler.cs
git commit -m "feat: implement BackfillFieldDefinitionsCommandHandler"
```

---

### Task 6: `CustomFieldsOpsController`

**Files:**
- Create: `src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs`

**Interfaces:**
- Consumes: `BackfillFieldDefinitionsCommand`/`BackfillFieldDefinitionsResult` (Task 4),
  `AstraFlow.Mediator.ISender` (existing, injected the same way as `CustomFieldsController.cs`),
  `Core.Application.Authorization.PermissionRequired`/`Core.Infrastructure.Architecture.AdminOnly`/
  `BelongsToModule` attributes (existing), `API.Extensions`'s `this.ErrorResult(...)` extension
  (existing).
- Produces: `POST /api/v1/custom-fields/ops/backfill-definitions` — the HTTP surface for this whole
  plan.

- [ ] **Step 1: Write the controller**

```csharp
using API.Extensions;
using Asp.Versioning;
using Core.Application.Authorization;
using Core.Infrastructure.Architecture;
using CustomFields.Application.Commands;
using AstraFlow.Mediator;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace API.Controllers;

/// <summary>
/// CustomFields one-shot operator/migration endpoints. Deliberately separate
/// from CustomFieldsController (day-to-day CRUD): these are rare, dangerous,
/// SuperAdmin-only data operations, not part of the regular admin surface.
/// See design spec §8 Wave 1 Step 1.2 and
/// reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md.
/// </summary>
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/custom-fields/ops")]
[BelongsToModule("CustomFields")]
[Authorize]
[AdminOnly]
[EnableRateLimiting("per-user")]
public class CustomFieldsOpsController : ControllerBase
{
    private readonly ISender _mediator;

    public CustomFieldsOpsController(ISender mediator)
    {
        _mediator = mediator;
    }

    /// <summary>
    /// One-shot, idempotent backfill of FieldDefinition/FieldVersion/FieldOption
    /// from every live CustomField (Wave 1 Step 1.2). EntityFieldValue (values)
    /// is explicitly out of scope -- see the design spec's §4.1 correction note.
    /// SuperAdmin-only; re-checked in the handler, not just via this permission.
    /// Safe to call more than once -- already-backfilled definitions are skipped.
    /// </summary>
    [HttpPost("backfill-definitions")]
    [PermissionRequired("custom-fields.backfill")]
    [ProducesResponseType(typeof(BackfillFieldDefinitionsResult), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> BackfillFieldDefinitions(CancellationToken ct = default)
    {
        var result = await _mediator.Send(new BackfillFieldDefinitionsCommand(), ct);

        return result.IsSuccess ? Ok(result.Value) : this.ErrorResult(result.Error);
    }
}
```

- [ ] **Step 2: Build to verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs
git commit -m "feat: add CustomFieldsOpsController with backfill-definitions endpoint"
```

---

### Task 7: Unit tests for `BackfillFieldDefinitionsCommandHandler`

**Files:**
- Create: `tests/CustomFields.Application.Tests/Commands/BackfillFieldDefinitionsCommandHandlerTests.cs`

**Interfaces:**
- Consumes: `BackfillFieldDefinitionsCommandHandler` (Task 5), `NSubstitute` (existing package
  reference in this test project — see `CreateCustomFieldCommandHandlerTests.cs` for the exact
  mocking style to mirror), `Microsoft.Extensions.DependencyInjection`'s `ServiceCollection` (used
  to build a REAL minimal `IServiceProvider`/`IServiceScopeFactory` backing the handler's per-row
  scopes — do not hand-mock `IServiceScope`/`IServiceProvider` directly with NSubstitute; wiring a
  tiny real `ServiceCollection` with the substituted repositories registered as singletons is far
  simpler and exercises real .NET scope-creation semantics).

- [ ] **Step 1: Write the test file**

```csharp
using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using CustomFields.Application.Abstractions;
using CustomFields.Application.Commands;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using CustomFields.Domain.Interfaces;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using NSubstitute;

namespace CustomFields.Application.Tests.Commands;

public sealed class BackfillFieldDefinitionsCommandHandlerTests
{
    private readonly ICustomFieldRepository _customFields = Substitute.For<ICustomFieldRepository>();
    private readonly IFieldDefinitionRepository _fieldDefinitions = Substitute.For<IFieldDefinitionRepository>();
    private readonly IFieldVersionRepository _fieldVersions = Substitute.For<IFieldVersionRepository>();
    private readonly IFieldOptionRepository _fieldOptions = Substitute.For<IFieldOptionRepository>();
    private readonly ICustomFieldsUnitOfWork _unitOfWork = Substitute.For<ICustomFieldsUnitOfWork>();
    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly ILocalizer _l = Substitute.For<ILocalizer>();
    private readonly BackfillFieldDefinitionsCommandHandler _handler;

    public BackfillFieldDefinitionsCommandHandlerTests()
    {
        // A real, minimal ServiceCollection backs the handler's per-row
        // IServiceScopeFactory.CreateScope() calls -- every inner scope
        // resolves the SAME substituted repository/unit-of-work instances
        // declared above, via .NET's real (not hand-mocked) DI scoping. This
        // is simpler and more faithful than mocking IServiceScope/
        // IServiceProvider directly, and lets every test assert against the
        // same _fieldDefinitions/_fieldVersions/_fieldOptions/_unitOfWork
        // substitutes regardless of which inner scope wrote to them.
        var services = new ServiceCollection();
        services.AddSingleton(_fieldDefinitions);
        services.AddSingleton(_fieldVersions);
        services.AddSingleton(_fieldOptions);
        services.AddSingleton(_unitOfWork);
        var provider = services.BuildServiceProvider();

        _handler = new BackfillFieldDefinitionsCommandHandler(
            _customFields,
            _fieldDefinitions,
            _currentUser,
            provider.GetRequiredService<IServiceScopeFactory>(),
            NullLogger<BackfillFieldDefinitionsCommandHandler>.Instance,
            _l);

        _currentUser.IsSuperAdmin.Returns(true);
        _fieldDefinitions.GetAllIdsIgnoringTenantAsync(Arg.Any<CancellationToken>())
            .Returns(Array.Empty<Guid>());
    }

    private static CustomField Field(
        Guid id, CustomFieldValueType type, string? options = null, bool isActive = true, Guid? tenantId = null) =>
        new()
        {
            Id = id,
            TenantId = tenantId,
            EntityTypeKey = "party.person",
            Key = "shirt_size",
            LabelEn = "Shirt Size",
            LabelAr = "مقاس القميص",
            ValueType = type,
            IsRequired = false,
            Options = options,
            SortOrder = 0,
            IsActive = isActive,
            CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc),
        };

    [Fact]
    public async Task Handle_ShouldReturnForbidden_WhenNotSuperAdmin()
    {
        _currentUser.IsSuperAdmin.Returns(false);

        var result = await _handler.Handle(new BackfillFieldDefinitionsCommand(), CancellationToken.None);

        result.IsSuccess.Should().BeFalse();
        result.Error.Code.Should().Be(ErrorCodes.Forbidden);
        await _customFields.DidNotReceive().GetAllLiveIgnoringTenantAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldSkipAlreadyMigratedDefinitions()
    {
        var alreadyMigratedId = Guid.NewGuid();
        _customFields.GetAllLiveIgnoringTenantAsync(Arg.Any<CancellationToken>())
            .Returns(new List<CustomField> { Field(alreadyMigratedId, CustomFieldValueType.Text) });
        _fieldDefinitions.GetAllIdsIgnoringTenantAsync(Arg.Any<CancellationToken>())
            .Returns(new List<Guid> { alreadyMigratedId });

        var result = await _handler.Handle(new BackfillFieldDefinitionsCommand(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.DefinitionsSkippedAlreadyMigrated.Should().Be(1);
        result.Value.DefinitionsCreated.Should().Be(0);
        await _fieldDefinitions.DidNotReceive().AddAsync(Arg.Any<FieldDefinition>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldCreateDefinitionAndVersion_ForNonSelectField_WithNoOptions()
    {
        var sourceId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        _customFields.GetAllLiveIgnoringTenantAsync(Arg.Any<CancellationToken>())
            .Returns(new List<CustomField> { Field(sourceId, CustomFieldValueType.Number, tenantId: tenantId) });

        FieldDefinition? capturedDefinition = null;
        await _fieldDefinitions.AddAsync(
            Arg.Do<FieldDefinition>(d => capturedDefinition = d), Arg.Any<CancellationToken>());
        FieldVersion? capturedVersion = null;
        await _fieldVersions.AddAsync(
            Arg.Do<FieldVersion>(v => capturedVersion = v), Arg.Any<CancellationToken>());

        var result = await _handler.Handle(new BackfillFieldDefinitionsCommand(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.DefinitionsCreated.Should().Be(1);
        result.Value.OptionsCreated.Should().Be(0);

        capturedDefinition.Should().NotBeNull();
        capturedDefinition!.Id.Should().Be(sourceId); // D2: reused source Guid
        capturedDefinition.TenantId.Should().Be(tenantId);
        capturedDefinition.StableKey.Should().Be("shirt_size");
        capturedDefinition.Status.Should().Be(FieldDefinitionStatus.Published);
        capturedDefinition.CurrentVersionNumber.Should().Be(1);

        capturedVersion.Should().NotBeNull();
        capturedVersion!.FieldDefinitionId.Should().Be(sourceId);
        capturedVersion.VersionNumber.Should().Be(1);
        capturedVersion.ValueType.Should().Be(CustomFieldValueType.Number);
        capturedVersion.Status.Should().Be(FieldVersionStatus.Published); // D7
        capturedVersion.PublishedAtUtc.Should().Be(new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)); // D7
        capturedVersion.PublishedBy.Should().BeNull(); // D7

        await _fieldOptions.DidNotReceive().AddAsync(Arg.Any<FieldOption>(), Arg.Any<CancellationToken>());
        await _unitOfWork.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Handle_ShouldCreatePositionalOptions_ForSelectField_PreservingDuplicatesAndOrder()
    {
        var sourceId = Guid.NewGuid();
        _customFields.GetAllLiveIgnoringTenantAsync(Arg.Any<CancellationToken>())
            .Returns(new List<CustomField>
            {
                Field(sourceId, CustomFieldValueType.Select, options: "Small\nMedium\nMedium\nLarge"),
            });

        var capturedOptions = new List<FieldOption>();
        await _fieldOptions.AddAsync(
            Arg.Do<FieldOption>(o => capturedOptions.Add(o)), Arg.Any<CancellationToken>());

        var result = await _handler.Handle(new BackfillFieldDefinitionsCommand(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.OptionsCreated.Should().Be(4); // D8: duplicate "Medium" NOT deduplicated

        capturedOptions.Should().HaveCount(4);
        capturedOptions.Select(o => o.Key).Should().Equal("opt-1", "opt-2", "opt-3", "opt-4"); // D8: positional
        capturedOptions.Select(o => o.LabelEn).Should().Equal("Small", "Medium", "Medium", "Large");
        capturedOptions.Select(o => o.SortOrder).Should().Equal(0, 1, 2, 3);
        capturedOptions.Should().OnlyContain(o => o.Status == FieldOptionStatus.Active);
    }

    [Fact]
    public async Task Handle_ShouldRecordFailure_AndContinueWithRemainingRows_WhenOneDefinitionThrows()
    {
        var failingId = Guid.NewGuid();
        var succeedingId = Guid.NewGuid();
        _customFields.GetAllLiveIgnoringTenantAsync(Arg.Any<CancellationToken>())
            .Returns(new List<CustomField>
            {
                Field(failingId, CustomFieldValueType.Text),
                Field(succeedingId, CustomFieldValueType.Text),
            });

        var callCount = 0;
        await _fieldDefinitions.AddAsync(Arg.Any<FieldDefinition>(), Arg.Any<CancellationToken>())
            .ReturnsForAnyArgs(callInfo =>
            {
                callCount++;
                if (callCount == 1)
                {
                    throw new InvalidOperationException("simulated failure");
                }
                return Task.FromResult(callInfo.Arg<FieldDefinition>());
            });

        var result = await _handler.Handle(new BackfillFieldDefinitionsCommand(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue(); // per-row failures never fail the whole command
        result.Value.DefinitionsCreated.Should().Be(1);
        result.Value.DefinitionsFailed.Should().Be(1);
        result.Value.Failures.Should().ContainSingle(f => f.SourceCustomFieldId == failingId);
        result.Value.Failures.Single().ErrorMessage.Should().Contain("simulated failure");
    }

    [Fact]
    public async Task Handle_ShouldIncludeDeactivatedButNotDeletedDefinitions()
    {
        // D6: IsActive=false is deliberately included (only IsDeleted rows
        // are excluded, upstream in GetAllLiveIgnoringTenantAsync itself --
        // this test documents that the handler applies no additional
        // IsActive filter of its own).
        var sourceId = Guid.NewGuid();
        _customFields.GetAllLiveIgnoringTenantAsync(Arg.Any<CancellationToken>())
            .Returns(new List<CustomField> { Field(sourceId, CustomFieldValueType.Text, isActive: false) });

        var result = await _handler.Handle(new BackfillFieldDefinitionsCommand(), CancellationToken.None);

        result.Value.DefinitionsCreated.Should().Be(1);
        await _fieldDefinitions.Received(1).AddAsync(
            Arg.Is<FieldDefinition>(d => d.Id == sourceId), Arg.Any<CancellationToken>());
    }
}
```

- [ ] **Step 2: Run the new tests to verify they pass**

Run: `scripe test backend`
Expected: All 6 new tests in `BackfillFieldDefinitionsCommandHandlerTests` pass, and the pre-existing
`CustomFields.Application.Tests` suite (78 tests as of Wave 1 Step 1.1, plus this file's new tests)
is fully green.

- [ ] **Step 3: Commit**

```bash
git add tests/CustomFields.Application.Tests/Commands/BackfillFieldDefinitionsCommandHandlerTests.cs
git commit -m "test: add unit tests for BackfillFieldDefinitionsCommandHandler"
```

---

### Task 8: Real-Postgres integration test + full regression check

**Files:**
- Create: `tests/API.IntegrationTests/CustomFields/BackfillFieldDefinitionsIntegrationTests.cs`

**Do not modify** `tests/API.IntegrationTests/TestWebApplicationFactory.cs` or
`tests/API.IntegrationTests/BaseIntegrationTest.cs` — see this plan's Global Constraints "File
ownership warning". Read both files fresh before starting (they may have changed since this plan
was written) and confirm `CustomFieldsDbContext`/`PostgreSqlCustomFieldsDbContext` are still wired
the way `tests/API.IntegrationTests/Persistence/TenantQueryFilterTests.cs` (read that file in full
first — it is your template) assumes. If they've changed in a way that breaks the pattern below,
adapt to the current file rather than reverting it.

**Interfaces:**
- Consumes: `BackfillFieldDefinitionsCommandHandler` (Task 5) constructed directly (not through the
  DI container — same reasoning `TenantQueryFilterTests.cs` already documents: a hand-built
  `ICurrentUser` fake is simpler and more reliable here than fighting the real HTTP-bound
  `CurrentUserService`), `PostgreSqlCustomFieldsDbContext` (existing), `Factory.ConnectionString`
  (existing, from `TestWebApplicationFactory`).

- [ ] **Step 1: Write the integration test**

```csharp
using Core.Application.Abstractions;
using Core.Application.Localization;
using Core.Infrastructure.Database;
using CustomFields.Domain.Entities;
using CustomFields.Domain.Enums;
using CustomFields.Infrastructure.Persistence;
using CustomFields.Infrastructure.Persistence.Repositories;
using CustomFields.Application.Commands;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace API.IntegrationTests.CustomFields;

[Collection("DatabaseCollection")]
public sealed class BackfillFieldDefinitionsIntegrationTests : BaseIntegrationTest
{
    public BackfillFieldDefinitionsIntegrationTests(TestWebApplicationFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task Backfill_ShouldCreateDefinitionVersionAndOptions_ForRealSelectField_AcrossTenants()
    {
        var tenantA = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
        var globalFieldId = Guid.NewGuid();
        var tenantFieldId = Guid.NewGuid();

        await using (var seedContext = CreateCustomFieldsContext(tenantA))
        {
            seedContext.CustomFields.AddRange(
                new CustomField
                {
                    Id = globalFieldId,
                    TenantId = null, // global row -- D2's NULL-tenant case
                    EntityTypeKey = "party.person",
                    Key = "shirt_size",
                    LabelEn = "Shirt Size",
                    LabelAr = "مقاس القميص",
                    ValueType = CustomFieldValueType.Select,
                    Options = "Small\nMedium\nMedium\nLarge",
                    IsActive = true,
                },
                new CustomField
                {
                    Id = tenantFieldId,
                    TenantId = tenantA,
                    EntityTypeKey = "party.person",
                    Key = "notes",
                    LabelEn = "Notes",
                    ValueType = CustomFieldValueType.Text,
                    IsActive = true,
                });
            await seedContext.SaveChangesAsync();
        }

        var result = await RunBackfillAsync();

        result.SourceFieldsScanned.Should().Be(2);
        result.DefinitionsCreated.Should().Be(2);
        result.DefinitionsFailed.Should().Be(0);
        result.OptionsCreated.Should().Be(4);

        await using var verifyContext = CreateCustomFieldsContext(null);

        var globalDefinition = await verifyContext.FieldDefinitions
            .IgnoreQueryFilters()
            .SingleAsync(d => d.Id == globalFieldId);
        globalDefinition.TenantId.Should().BeNull();
        globalDefinition.StableKey.Should().Be("shirt_size");
        globalDefinition.Status.Should().Be(FieldDefinitionStatus.Published);

        var globalVersion = await verifyContext.FieldVersions
            .IgnoreQueryFilters()
            .SingleAsync(v => v.FieldDefinitionId == globalFieldId);
        globalVersion.ValueType.Should().Be(CustomFieldValueType.Select);
        globalVersion.Status.Should().Be(FieldVersionStatus.Published);

        var globalOptions = await verifyContext.FieldOptions
            .IgnoreQueryFilters()
            .Where(o => o.FieldVersionId == globalVersion.Id)
            .OrderBy(o => o.SortOrder)
            .ToListAsync();
        globalOptions.Select(o => o.Key).Should().Equal("opt-1", "opt-2", "opt-3", "opt-4");
        globalOptions.Select(o => o.LabelEn).Should().Equal("Small", "Medium", "Medium", "Large");

        var tenantDefinition = await verifyContext.FieldDefinitions
            .IgnoreQueryFilters()
            .SingleAsync(d => d.Id == tenantFieldId);
        tenantDefinition.TenantId.Should().Be(tenantA);
    }

    [Fact]
    public async Task Backfill_ShouldBeIdempotent_OnSecondRun()
    {
        var fieldId = Guid.NewGuid();
        await using (var seedContext = CreateCustomFieldsContext(null))
        {
            seedContext.CustomFields.Add(new CustomField
            {
                Id = fieldId,
                TenantId = null,
                EntityTypeKey = "party.person",
                Key = "shirt_size",
                LabelEn = "Shirt Size",
                ValueType = CustomFieldValueType.Text,
                IsActive = true,
            });
            await seedContext.SaveChangesAsync();
        }

        var firstRun = await RunBackfillAsync();
        firstRun.DefinitionsCreated.Should().Be(1);

        var secondRun = await RunBackfillAsync();
        secondRun.DefinitionsCreated.Should().Be(0);
        secondRun.DefinitionsSkippedAlreadyMigrated.Should().Be(1);

        await using var verifyContext = CreateCustomFieldsContext(null);
        var definitionCount = await verifyContext.FieldDefinitions
            .IgnoreQueryFilters()
            .CountAsync(d => d.Id == fieldId);
        definitionCount.Should().Be(1); // no duplicate row from the second run
    }

    private async Task<BackfillFieldDefinitionsResult> RunBackfillAsync()
    {
        await using var context = CreateCustomFieldsContext(null);
        var currentUser = new TestSuperAdminCurrentUser();

        var handler = new BackfillFieldDefinitionsCommandHandler(
            new CustomFieldRepository(context),
            new FieldDefinitionRepository(context),
            currentUser,
            BuildSingleContextScopeFactory(context),
            NullLogger<BackfillFieldDefinitionsCommandHandler>.Instance,
            new PassthroughLocalizer());

        var result = await handler.Handle(new BackfillFieldDefinitionsCommand(), CancellationToken.None);
        result.IsSuccess.Should().BeTrue();

        return result.Value;
    }

    /// <summary>
    /// The handler's per-row scopes only need the 3 new repositories + the
    /// unit of work, all backed by the SAME already-open DbContext this test
    /// controls directly -- unlike the production DI graph, there is no
    /// per-row fresh-connection isolation to verify here (that is a
    /// structural property already reviewed in Task 5, not something this
    /// integration test needs to re-prove); this test's job is proving the
    /// DATA lands correctly against a real Postgres.
    /// </summary>
    private static IServiceScopeFactory BuildSingleContextScopeFactory(PostgreSqlCustomFieldsDbContext context)
    {
        var services = new ServiceCollection();
        services.AddSingleton<IFieldDefinitionRepository>(new FieldDefinitionRepository(context));
        services.AddSingleton<IFieldVersionRepository>(new FieldVersionRepository(context));
        services.AddSingleton<IFieldOptionRepository>(new FieldOptionRepository(context));
        services.AddSingleton<ICustomFieldsUnitOfWork>(new CustomFieldsUnitOfWork(context));
        return services.BuildServiceProvider().GetRequiredService<IServiceScopeFactory>();
    }

    private PostgreSqlCustomFieldsDbContext CreateCustomFieldsContext(Guid? tenantId)
    {
        var options = new DbContextOptionsBuilder<PostgreSqlCustomFieldsDbContext>()
            .UseNpgsql(Factory.ConnectionString)
            .Options;

        return new PostgreSqlCustomFieldsDbContext(
            options,
            new DatabaseOptions { Provider = "PostgreSql", ConnectionString = Factory.ConnectionString },
            new TestSuperAdminCurrentUser(tenantId));
    }

    private sealed class TestSuperAdminCurrentUser(Guid? tenantId = null) : ICurrentUser
    {
        public Guid? Id { get; } = Guid.Parse("99999999-9999-9999-9999-999999999999");
        public string? Username => "backfill-integration-test";
        public bool IsAuthenticated => true;
        public bool IsAdmin => true;
        public bool IsSuperAdmin => true;
        public bool IsSystemProtectedAdmin => false;
        public Guid? TenantId => tenantId;
        public Guid? ClaimTenantId => tenantId;
        public string? TenantHierarchyPath => null;
        public bool IncludeChildTenants => false;
        public Guid? ContextTenantId => null;
        public IEnumerable<string> Roles => Array.Empty<string>();
        public IEnumerable<string> Permissions => Array.Empty<string>();
        public IReadOnlyDictionary<string, List<string>> RestrictedFields { get; } = new Dictionary<string, List<string>>();
        public IReadOnlyDictionary<string, string> PermissionScopes { get; } = new Dictionary<string, string>();
        public string? IpAddress => null;
        public string? UserAgent => null;
        public bool HasPermission(string permission) => true;
        public bool HasPermissionForTenant(string permission, Guid? targetTenantId) => true;
        public bool CanAccessTenant(Guid? targetTenantId) => true;
        public bool HasRole(string role) => false;
        public string? GetClaim(string claimType) => null;
    }

    private sealed class PassthroughLocalizer : ILocalizer
    {
        public string this[string key] => key;
        public string this[string key, object args] => key;
        public string Entity(string entityName) => entityName;
        public string NotFound(string entityName) => $"{entityName} not found";
        public string AlreadyExists(string entityName) => $"{entityName} already exists";
        public string Required(string fieldName) => $"{fieldName} is required";
        public string InvalidFormat(string fieldName) => $"{fieldName} format is invalid";
        public string CreateSuccess(string entityName) => $"{entityName} created successfully";
        public string UpdateSuccess(string entityName) => $"{entityName} updated successfully";
        public string DeleteSuccess(string entityName) => $"{entityName} deleted successfully";
        public string Plural(string key, int count, object? args = null) => key;
        public string CurrentLanguage => "en";
    }
}
```

- [ ] **Step 2: Check whether Docker is available in this environment**

Run: `docker --version`

If this fails ("command not found" or similar), Testcontainers cannot start and this whole test
class (like every other test in `API.IntegrationTests`) will not execute in this environment. This
is the same disclosed, pre-existing sandbox limitation Wave 1 Step 1.1 recorded — **do not silently
skip this step**. Record the actual result (available or not) in your task report either way.

- [ ] **Step 3: Run the integration tests (only if Docker is available)**

Run: `scripe test backend`

If Docker is available, expect both new tests in `BackfillFieldDefinitionsIntegrationTests` to pass
against a real, freshly-migrated Postgres container, alongside the rest of `API.IntegrationTests`.
If Docker is unavailable, `scripe test backend` auto-skips this project — confirm the rest of the
suite (`CustomFields.Application.Tests` including Task 7's new tests) is still green, and state
explicitly in your report that this task's own Postgres run did not execute, same as Wave 1 Step
1.1's disclosed gap.

- [ ] **Step 4: If Docker was available and the tests ran, also apply the migration check**

Since this backfill deliberately touches **existing shipped tables** only via reads and touches the
**Step 1.1 tables** via writes (no migration in this plan), there is nothing new to migrate. Confirm
`scripe build backend` is still 0 errors as the final regression gate:

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 5: Commit**

```bash
git add tests/API.IntegrationTests/CustomFields/BackfillFieldDefinitionsIntegrationTests.cs
git commit -m "test: add real-Postgres integration tests for the definitions backfill"
```

---

### Task 9: Update design spec + progress ledger

**Files:**
- Modify: `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` (superproject, not the submodule)
- Modify: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (superproject, not the submodule)

This task is documentation-only — done directly by the controller (not dispatched to a subagent),
same precedent as Wave 0's and Wave 1 Step 1.1's own final tasks.

- [ ] **Step 1: Mark §8 Step 1.2's row COMPLETE**

In `reports/SCRIPE_CustomFields_Value_Type_System_Design.md`, update the Wave 1 table's `1.2` row
(already corrected during this plan's own pre-work to read "Backfill (definitions only): ... Not
started") to point at this plan's commit record in the permanent ledger, mirroring exactly how
Step 1.1's row was updated when it completed.

- [ ] **Step 2: Add a "Wave 1 Step 1.2 — Backfill (Definitions)" section to the permanent ledger**

In `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, add a new section after "Wave 1 Step 1.1",
following that section's exact structure (summary blockquote, per-task table, deferred/tracked
items, full-range re-verification, range end state, status line). Include:
- The D1–D10 rulings this plan implements, with a pointer to
  `reports/SCRIPE_CustomFields_Wave1_Step1.2_Backfill_Pre_Plan_Analysis.md` rather than restating them.
- Whether Task 8's Postgres integration run actually executed in this environment (Docker
  available or not) — do not claim 3-provider or even 1-provider verification without the real
  command output backing it, per this plan's D9 Global Constraint.
- The explicit note that `EntityFieldValue`/values remain untouched and unread — nothing in this
  plan changes what Wave 1.4 or any existing endpoint reads.

- [ ] **Step 3: Commit (superproject)**

```bash
git add reports/SCRIPE_CustomFields_Value_Type_System_Design.md
git add reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md
git commit -m "docs: record Wave 1 Step 1.2 (Backfill, definitions) complete"
```

Also bump the `SCRIPE-Backend` submodule pointer in the superproject to the final commit from Task 8,
as its own separate commit, exactly as every prior task in Wave 0/Wave 1 Step 1.1 did:

```bash
git add SCRIPE-Backend
git commit -m "chore: bump SCRIPE-Backend submodule pointer to Wave 1 Step 1.2 completion"
```
