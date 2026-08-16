# CustomFields Wave 1 Step 1.4 — Cutover Reads Per Entity Type Behind a Flag — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to
> implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve `GetEntityCustomFieldValuesQueryHandler`/`GetBulkEntityCustomFieldValuesQueryHandler`
scalar values from the new `EntityFieldValue` table instead of `CustomFieldValue`, per tenant per
entity type, behind a feature flag that defaults off — with zero visible change to the response
shape when it flips.

**Architecture:** Definitions (labels, placeholders, Select options list, sort order) keep reading
from `CustomField` unconditionally in both branches — see the governing pre-plan analysis's D18.
Only the value SCALAR's source table branches on the flag, because D12 (Step 1.3) already
guarantees `EntityFieldValue.ValueText`/`ValueNumber`/`ValueBoolean`/`ValueDate` mirror
`CustomFieldValue`'s columns byte-for-byte since the dual-write shipped. `EntityFieldValue
.FieldDefinitionId` equals the same `Guid` as `CustomField.Id` (Step 1.2's D2 id-reuse
convention), so the new-shape lookup joins on the exact same key the old-shape lookup already
uses — no new join logic, only a new source table.

**Tech Stack:** .NET, EF Core, `AstraFlow.Mediator` (CQRS), xUnit + NSubstitute/FluentAssertions
for unit tests, Testcontainers-backed Postgres for integration tests (may not execute in every
sandbox — Docker has been absent every session so far; disclose honestly, do not skip writing the
tests).

**Governing document:** `reports/SCRIPE_CustomFields_Wave1_Step1.4_ReadCutover_Pre_Plan_Analysis.md`
— every ruling (D18–D24) and hard constraint (C7–C13) cited below is defined there with full
file:line evidence. This plan implements those rulings; it does not re-derive them.

## Global Constraints

- **C1 (carried from Step 1.3, still binding):** never wrap any of this step's writes in an
  explicit transaction — `EnableRetryOnFailure=true` is the real default and
  `UnitOfWork.BeginTransactionAsync` has no execution-strategy wrapping. A single
  `SaveChangesAsync` on one `DbContext` is the only mechanism.
- **D18:** definition-admin data (label, placeholder, Select options list, sort order, active
  flag) always reads from `CustomField` — never branch this on the cutover flag.
- **D19:** the value scalar (Text/Number/Boolean/Date, and Select's raw `ValueText`) is the only
  thing that branches — `EntityFieldValue`'s four scalar columns already mirror
  `CustomFieldValue`'s per Step 1.3's D12.
- **C7:** `IEntityFieldValueRepository` needs a bulk `GetByOwnersAsync` before the bulk query
  handler can cut over — does not exist yet.
- **C8/C9:** the cutover flag is a composed name per entity type
  (`CustomFieldsCutoverFlags.FlagNameFor(entityTypeKey)` → `"CustomFields.Cutover.{entityTypeKey}"`),
  registered explicitly per entity type in `CustomFieldsFeatureProvider` (code + deploy per flag,
  never all 55 at once — this plan registers exactly one canary).
- **C10:** the branch is checked via a direct `IFeatureChecker.IsEnabledAsync(...)` call inside the
  handler, never `IRequireFeature`/`FeatureCheckBehavior` (that gate denies the whole request; this
  one selects a data source).
- **C11:** flag flips are DB-backed and live, but `FeatureCache` is in-process only
  (`IMemoryCache`, no distributed backing) — a flip can take up to ~30 minutes to reach every
  instance in a scaled-out deployment. State this explicitly in the runbook (Task 9); do not imply
  an instant kill switch anywhere in code comments or docs.
- **D20:** `DeleteCustomFieldCommandHandler` must soft-delete the `FieldDefinition` twin in the
  same `SaveChangesAsync` call as the `CustomField` soft-delete — this closes the delete/purge
  propagation gap and is a hard prerequisite for any read cutover being safe (Task 1, ships first).
- **D21:** this plan's canary entity type is **`communication.message-template`** — chosen because
  it is low-traffic, admin/internal-facing, and carries no youth-data/financial-PII exposure risk
  per this project's own P0 categories. If a different canary is preferred, only Task 3's feature
  definition and this plan's own text need to change — no other task depends on which type is
  picked.
- **D22/D23:** the pre-flight/shadow-diff check extends the EXISTING
  `ReconcileEntityFieldValuesQueryHandler` (adds an optional entity-type filter and full
  Text/Number/Boolean/Date scalar-equality comparison, not just the current Select-label
  round-trip) rather than inventing a parallel report — see Task 6. Do not build a second,
  competing reconciliation mechanism.
- Never use raw `dotnet build`/`dotnet test` — always `scripe build backend`/`scripe test backend`
  from `D:\01_PROJECTS\SCRIPE` (the superproject root), per this repo's own tooling convention.
- Never reference Claude/Anthropic in commit messages, code, or comments — hard P0 rule in this
  repo's `CLAUDE.md`.

---

### Task 1: Close the delete/purge propagation gap (D20)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/DeleteCustomFieldCommandHandler.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/DeleteCustomFieldCommandHandlerTests.cs`

**Interfaces:**
- Consumes: `IFieldDefinitionRepository : IRepository<FieldDefinition, Guid>` (already exists,
  provides `Task<FieldDefinition?> GetByIdAsync(Guid id, CancellationToken ct)` and
  `void Delete(FieldDefinition entity)` from the base `IRepository<TEntity, TId>` — same shape
  `ICustomFieldRepository` already provides for `CustomField`).
- Produces: nothing new — this task only changes `DeleteCustomFieldCommandHandler`'s side effects.

The handler today (`DeleteCustomFieldCommandHandler.cs:36-67`) decrypts the id, loads the
`CustomField`, checks tenant ownership, calls `_repository.Delete(entity)`, then
`_unitOfWork.SaveChangesAsync(ct)`. `FieldDefinition.Id` equals the same `Guid` as `CustomField.Id`
(Step 1.2's D2 id-reuse convention — confirmed by `FieldDefinitionBundleBuilder.Build()`, which
constructs the twin with `Id = source.Id`), so the twin is a direct `GetByIdAsync(id, ct)` lookup
with no new join or index needed. The module's `CustomFieldsSoftDeleteCleanupJob` auto-discovers
every `ISoftDeletable` entity in `CustomFieldsDbContext` via reflection and topologically sorts by
FK — `FieldDefinition` is already discovered by it today (it inherits `AuditableEntity<Guid>`,
same as `CustomField`), it just never receives a soft-delete to act on. Once this task marks it
deleted, the existing cleanup job purges it (and, via the already-configured
`OnDelete(Cascade)` FKs `FieldVersion → FieldDefinition` and `EntityFieldValue → FieldVersion`,
its `FieldVersion`/`EntityFieldValue` rows too) automatically — **no change to the cleanup job
itself is needed or wanted.**

- [ ] **Step 1: Write the failing test**

```csharp
[Fact]
public async Task Handle_ShouldSoftDeleteFieldDefinitionTwin_WhenTwinExists()
{
    var customField = new CustomField
    {
        Id = Guid.NewGuid(),
        TenantId = _tenantId,
        EntityTypeKey = "communication.message-template",
        Key = "priority",
        LabelEn = "Priority",
        ValueType = CustomFieldValueType.Text,
    };
    var twin = new FieldDefinition
    {
        Id = customField.Id,
        TenantId = _tenantId,
        EntityTypeKey = customField.EntityTypeKey,
        StableKey = customField.Key,
        LabelEn = customField.LabelEn,
        Status = FieldDefinitionStatus.Published,
    };
    _repository.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(customField);
    _fieldDefinitions.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(twin);
    _currentUser.TenantId.Returns(_tenantId);

    var result = await _handler.Handle(new DeleteCustomFieldCommand(_idEncryption.Encrypt(customField.Id)), CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    _repository.Received(1).Delete(customField);
    _fieldDefinitions.Received(1).Delete(twin);
    await _unitOfWork.Received(1).SaveChangesAsync(Arg.Any<CancellationToken>());
}

[Fact]
public async Task Handle_ShouldSucceed_WhenNoTwinExists()
{
    var customField = new CustomField
    {
        Id = Guid.NewGuid(),
        TenantId = _tenantId,
        EntityTypeKey = "communication.message-template",
        Key = "priority",
        LabelEn = "Priority",
        ValueType = CustomFieldValueType.Text,
    };
    _repository.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(customField);
    _fieldDefinitions.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns((FieldDefinition?)null);
    _currentUser.TenantId.Returns(_tenantId);

    var result = await _handler.Handle(new DeleteCustomFieldCommand(_idEncryption.Encrypt(customField.Id)), CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    _repository.Received(1).Delete(customField);
    _fieldDefinitions.DidNotReceiveWithAnyArgs().Delete(default!);
}
```

Add `private readonly IFieldDefinitionRepository _fieldDefinitions = Substitute.For<IFieldDefinitionRepository>();`
to the test class's fixture fields, and pass it into the handler's constructor call in the test
fixture's setup. Match this file's existing test style exactly (check how `_repository`/
`_unitOfWork`/`_currentUser` are wired in the existing constructor-based fixture before adding the
new substitute).

- [ ] **Step 2: Run tests to verify they fail**

Run (from `D:\01_PROJECTS\SCRIPE`): `scripe test backend --filter DeleteCustomFieldCommandHandlerTests`
Expected: compile error — `DeleteCustomFieldCommandHandler` has no `IFieldDefinitionRepository`
constructor parameter yet.

- [ ] **Step 3: Add the twin soft-delete**

```csharp
public sealed class DeleteCustomFieldCommandHandler : IRequestHandler<DeleteCustomFieldCommand, Result>
{
    private readonly ICustomFieldRepository _repository;
    private readonly IFieldDefinitionRepository _fieldDefinitions;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ICustomFieldsUnitOfWork _unitOfWork;
    private readonly ICurrentUser _currentUser;
    private readonly ILocalizer _l;

    public DeleteCustomFieldCommandHandler(
        ICustomFieldRepository repository,
        IFieldDefinitionRepository fieldDefinitions,
        IIdEncryptionService idEncryption,
        ICustomFieldsUnitOfWork unitOfWork,
        ICurrentUser currentUser,
        ILocalizer localizer)
    {
        _repository = repository;
        _fieldDefinitions = fieldDefinitions;
        _idEncryption = idEncryption;
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
        _l = localizer;
    }

    public async Task<Result> Handle(DeleteCustomFieldCommand request, CancellationToken ct)
    {
        var decrypted = _idEncryption.TryDecrypt(request.Id);
        if (decrypted is null || decrypted == Guid.Empty)
        {
            return Error.NotFound(
                ErrorCodes.InvalidId,
                _l["entity.invalidId", new { entity = _l.Entity("customField") }]);
        }
        var id = decrypted.Value;

        var entity = await _repository.GetByIdAsync(id, ct);
        if (entity == null || entity.IsDeleted)
        {
            return Error.NotFound(ErrorCodes.NotFound, _l.NotFound("customField"));
        }

        if (_currentUser.TenantId.HasValue && entity.TenantId != _currentUser.TenantId)
        {
            return Error.NotFound(ErrorCodes.NotFound, _l.NotFound("customField"));
        }

        _repository.Delete(entity);

        // Wave 1 Step 1.4 (D20): soft-delete the FieldDefinition twin in the SAME
        // SaveChangesAsync call. A field created before Step 1.2's backfill (or before
        // Step 1.3's dual-write shipped) may have no twin yet -- skip silently, nothing
        // to propagate. Reused Id -- FieldDefinition.Id equals CustomField.Id (Step
        // 1.2's D2) -- so this is a direct lookup, no join. The module's soft-delete
        // cleanup job auto-discovers FieldDefinition via reflection already; marking it
        // deleted here is the only change needed for the existing cascade
        // (FieldVersion -> EntityFieldValue, both ON DELETE CASCADE) to purge the whole
        // twin automatically once the retention window passes.
        var twin = await _fieldDefinitions.GetByIdAsync(id, ct);
        if (twin is not null && !twin.IsDeleted)
        {
            _fieldDefinitions.Delete(twin);
        }

        await _unitOfWork.SaveChangesAsync(ct);

        return Result.Success();
    }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `scripe test backend --filter DeleteCustomFieldCommandHandlerTests`
Expected: PASS, both new tests plus every pre-existing test in this file.

- [ ] **Step 5: Build and commit**

Run: `scripe build backend` — expect 0 errors.

```bash
git add src/Modules/CustomFields/CustomFields.Application/Commands/DeleteCustomFieldCommandHandler.cs
git add tests/CustomFields.Application.Tests/Commands/DeleteCustomFieldCommandHandlerTests.cs
git commit -m "fix: soft-delete FieldDefinition twin when a CustomField is deleted"
```

---

### Task 2: Bulk read method on `IEntityFieldValueRepository` (C7)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Interfaces/IEntityFieldValueRepository.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/EntityFieldValueRepository.cs`
- Test: `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/EntityFieldValueRepositoryTests.cs` (new, or extend the nearest existing repository integration test file if one already covers `EntityFieldValueRepository` — check first)

**Interfaces:**
- Produces: `Task<IReadOnlyList<EntityFieldValue>> GetByOwnersAsync(string entityTypeKey, IReadOnlyCollection<Guid> ownerIds, CancellationToken ct = default)` — exact mirror of `ICustomFieldValueRepository.GetByOwnersAsync`'s signature, so Task 5 can swap one repository call for the other with no shape difference.

- [ ] **Step 1: Add the interface method**

```csharp
// In IEntityFieldValueRepository.cs, after GetByOwnerAsync:

/// <summary>
/// All stored values for a page's worth of owner records in one query --
/// same bulk shape as ICustomFieldValueRepository.GetByOwnersAsync, so the
/// bulk read cutover (Wave 1 Step 1.4) can swap the value source with no
/// change to the caller's grouping/tie-break logic. Tracked (not
/// AsNoTracking) for consistency with GetByOwnerAsync -- callers that only
/// read never call SaveChanges, so tracking overhead here is the same
/// non-issue it already is for the single-owner method.
/// </summary>
Task<IReadOnlyList<Entity>> GetByOwnersAsync(
    string entityTypeKey,
    IReadOnlyCollection<Guid> ownerIds,
    CancellationToken ct = default);
```

- [ ] **Step 2: Implement it**

Read `EntityFieldValueRepository.cs`'s existing `GetByOwnerAsync` implementation first and mirror
its exact query-building style (base `DbSet`, tenant filter behavior, `EntityTypeKey` predicate)
for the bulk `Contains(ownerIds)` variant — same pattern `CustomFieldValueRepository
.GetByOwnersAsync` already uses for the old shape. Do not introduce `AsNoTracking()` here (the
single-owner method doesn't use it either, per its own doc comment reasoning above).

```csharp
public async Task<IReadOnlyList<EntityFieldValue>> GetByOwnersAsync(
    string entityTypeKey,
    IReadOnlyCollection<Guid> ownerIds,
    CancellationToken ct = default)
{
    return await DbSet
        .Where(v => v.EntityTypeKey == entityTypeKey && ownerIds.Contains(v.OwnerEntityId))
        .ToListAsync(ct);
}
```

(Match whatever base-class query-entry-point `GetByOwnerAsync` actually uses — `DbSet` directly,
or a protected helper — read the real file before writing this; the snippet above is the expected
shape, not necessarily the literal starting point if the base repository exposes a different
entry method.)

- [ ] **Step 3: Test against real Postgres**

Follow `DualWriteIntegrationTests.cs`'s established pattern (direct `PostgreSqlCustomFieldsDbContext`
construction, no mocks) to seed 2 owners' worth of `EntityFieldValue` rows (one with 2 fields, one
with 1) plus one unrelated `EntityTypeKey` and one unrelated `TenantId`'s row, then assert
`GetByOwnersAsync` returns exactly the matching rows for the requested owner set and entity type,
excluding the unrelated rows. Same Docker-may-be-absent disclosure as every prior integration test
in this codebase — write it regardless, report honestly whether it executed.

- [ ] **Step 4: Build, test, commit**

```bash
scripe build backend
scripe test backend --filter EntityFieldValueRepository
git add src/Modules/CustomFields/CustomFields.Domain/Interfaces/IEntityFieldValueRepository.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Repositories/EntityFieldValueRepository.cs
git add tests/API.IntegrationTests/CustomFields/EntityFieldValueRepositoryTests.cs
git commit -m "feat: add bulk GetByOwnersAsync to IEntityFieldValueRepository"
```

---

### Task 3: Register the canary cutover flag (D21, C8, C9)

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Abstractions/CustomFieldsCutoverFlags.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsFeatureProvider.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Abstractions/CustomFieldsCutoverFlagsTests.cs`

**Interfaces:**
- Produces: `static class CustomFieldsCutoverFlags { static string FlagNameFor(string entityTypeKey); }` — the single source of truth for the flag-naming convention, consumed by Task 4, Task 5, and Task 3's own registration.

- [ ] **Step 1: Write the failing test**

```csharp
public class CustomFieldsCutoverFlagsTests
{
    [Fact]
    public void FlagNameFor_ShouldComposeExpectedName()
    {
        CustomFieldsCutoverFlags.FlagNameFor("communication.message-template")
            .Should().Be("CustomFields.Cutover.communication.message-template");
    }
}
```

- [ ] **Step 2: Run to verify it fails**

Run: `scripe test backend --filter CustomFieldsCutoverFlagsTests` — expect a compile error, the
class doesn't exist yet.

- [ ] **Step 3: Add the helper**

```csharp
namespace CustomFields.Application.Abstractions;

/// <summary>
/// Wave 1 Step 1.4 (design: pre-plan analysis C8/C9). Single source of truth for
/// the per-entity-type read-cutover flag name -- IFeatureChecker has no entity-type
/// axis of its own, so this composes one distinct feature name per entity type.
/// Every such name must be registered in CustomFieldsFeatureProvider before it can
/// be enabled for any tenant (FeatureSeeder only seeds names declared in code); an
/// unregistered name resolves to IsEnabledAsync == false, the safe default (old
/// shape stays authoritative).
/// </summary>
public static class CustomFieldsCutoverFlags
{
    public static string FlagNameFor(string entityTypeKey) => $"CustomFields.Cutover.{entityTypeKey}";
}
```

- [ ] **Step 4: Register the canary flag**

```csharp
// CustomFieldsFeatureProvider.cs -- add to the array returned by GetFeatures():

new(CustomFieldsCutoverFlags.FlagNameFor("communication.message-template"),
    "CustomFields Read Cutover (Message Templates)",
    "تحويل قراءة الحقول المخصصة (قوالب الرسائل)",
    "Wave 1 Step 1.4 canary: serve message-template custom field values from the new EntityFieldValue table instead of CustomFieldValue. Defaults off.",
    null, "Boolean", "false", "Migration", 1003),
```

Add `using CustomFields.Application.Abstractions;` to `CustomFieldsFeatureProvider.cs`.

- [ ] **Step 5: Run tests, build, commit**

```bash
scripe test backend --filter CustomFieldsCutoverFlagsTests
scripe build backend
git add src/Modules/CustomFields/CustomFields.Application/Abstractions/CustomFieldsCutoverFlags.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsFeatureProvider.cs
git add tests/CustomFields.Application.Tests/Abstractions/CustomFieldsCutoverFlagsTests.cs
git commit -m "feat: register canary read-cutover flag for communication.message-template"
```

---

### Task 4: Branch `GetEntityCustomFieldValuesQueryHandler` on the cutover flag (D18/D19/D24)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/GetEntityCustomFieldValuesQueryHandlerTests.cs`

**Interfaces:**
- Consumes: `IFeatureChecker.IsEnabledAsync(Guid tenantId, string featureName, CancellationToken ct)` (existing), `CustomFieldsCutoverFlags.FlagNameFor` (Task 3), `IEntityFieldValueRepository.GetByOwnerAsync` (existing, Step 1.3).

Definitions keep coming from `_definitions.GetActiveByEntityTypeAsync` unconditionally (D18). Only
the value lookup branches: when the flag is on for the caller's tenant, read
`EntityFieldValue` (joined by `FieldDefinitionId == definition.Id`, same id-reuse convention as
everywhere else in this migration) instead of `CustomFieldValue` (joined by `CustomFieldId`), and
extract the scalar from the new table's matching columns.

**No-ambient-tenant behavior:** when `_currentUser.TenantId` is null (platform/global context —
the same case `GetActiveByEntityTypeAsync` and `GetByOwnerAsync` already handle via nullable
tenant), the flag check has no tenant to check against — treat this exactly like "flag off" (stay
on the old shape). `IFeatureChecker.IsEnabledAsync` requires a non-nullable `Guid tenantId`
parameter, so this must be an explicit `HasValue` branch, not a null-forgiving call.

- [ ] **Step 1: Write the failing tests**

```csharp
[Fact]
public async Task Handle_ShouldReadValueFromEntityFieldValue_WhenCutoverFlagEnabled()
{
    var definition = MakeDefinition(ValueType: CustomFieldValueType.Text);
    var ownerId = Guid.NewGuid();
    _definitions.GetActiveByEntityTypeAsync(EntityTypeKey, Arg.Any<CancellationToken>())
        .Returns(new List<CustomField> { definition });
    // Old-shape value deliberately absent/stale to prove the new-shape path is what's read:
    _values.GetByOwnerAsync(EntityTypeKey, ownerId, Arg.Any<CancellationToken>())
        .Returns(new List<CustomFieldValue>());
    _entityFieldValues.GetByOwnerAsync(EntityTypeKey, ownerId, Arg.Any<CancellationToken>())
        .Returns(new List<EntityFieldValue>
        {
            new() { Id = Guid.NewGuid(), FieldDefinitionId = definition.Id, TenantId = _tenantId, ValueText = "from-new-shape" },
        });
    _featureChecker.IsEnabledAsync(_tenantId, CustomFieldsCutoverFlags.FlagNameFor(EntityTypeKey), Arg.Any<CancellationToken>())
        .Returns(true);
    _currentUser.TenantId.Returns(_tenantId);
    SetUpExistence(ownerId, exists: true);

    var result = await _handler.Handle(MakeQuery(ownerId), CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    result.Value.Single().Value.Should().Be("from-new-shape");
}

[Fact]
public async Task Handle_ShouldReadValueFromCustomFieldValue_WhenCutoverFlagDisabled()
{
    var definition = MakeDefinition(ValueType: CustomFieldValueType.Text);
    var ownerId = Guid.NewGuid();
    _definitions.GetActiveByEntityTypeAsync(EntityTypeKey, Arg.Any<CancellationToken>())
        .Returns(new List<CustomField> { definition });
    _values.GetByOwnerAsync(EntityTypeKey, ownerId, Arg.Any<CancellationToken>())
        .Returns(new List<CustomFieldValue>
        {
            new() { Id = Guid.NewGuid(), CustomFieldId = definition.Id, TenantId = _tenantId, ValueText = "from-old-shape" },
        });
    _featureChecker.IsEnabledAsync(_tenantId, CustomFieldsCutoverFlags.FlagNameFor(EntityTypeKey), Arg.Any<CancellationToken>())
        .Returns(false);
    _currentUser.TenantId.Returns(_tenantId);
    SetUpExistence(ownerId, exists: true);

    var result = await _handler.Handle(MakeQuery(ownerId), CancellationToken.None);

    result.Value.Single().Value.Should().Be("from-old-shape");
    await _entityFieldValues.DidNotReceiveWithAnyArgs().GetByOwnerAsync(default!, default, default);
}

[Fact]
public async Task Handle_ShouldStayOnOldShape_WhenNoAmbientTenant()
{
    // Platform/global context -- TenantId is null, no ambient tenant to check the flag against.
    var definition = MakeDefinition(ValueType: CustomFieldValueType.Text);
    var ownerId = Guid.NewGuid();
    _definitions.GetActiveByEntityTypeAsync(EntityTypeKey, Arg.Any<CancellationToken>())
        .Returns(new List<CustomField> { definition });
    _values.GetByOwnerAsync(EntityTypeKey, ownerId, Arg.Any<CancellationToken>())
        .Returns(new List<CustomFieldValue>());
    _currentUser.TenantId.Returns((Guid?)null);
    SetUpExistence(ownerId, exists: true);

    var result = await _handler.Handle(MakeQuery(ownerId), CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    await _featureChecker.DidNotReceiveWithAnyArgs().IsEnabledAsync(default, default!, default);
    await _entityFieldValues.DidNotReceiveWithAnyArgs().GetByOwnerAsync(default!, default, default);
}
```

Add `_featureChecker` (`Substitute.For<IFeatureChecker>()`) and `_entityFieldValues`
(`Substitute.For<IEntityFieldValueRepository>()`) to the fixture's constructor wiring, matching
this file's existing NSubstitute conventions. `MakeDefinition`/`MakeQuery`/`SetUpExistence` are
this test file's own existing helpers — extend them if they don't already parametrize `ValueType`
and existence, following their current signatures rather than inventing new ones.

- [ ] **Step 2: Run to verify failure**

Run: `scripe test backend --filter GetEntityCustomFieldValuesQueryHandlerTests` — expect a compile
error (constructor doesn't accept the two new dependencies yet).

- [ ] **Step 3: Implement the branch**

```csharp
public sealed class GetEntityCustomFieldValuesQueryHandler
    : IRequestHandler<GetEntityCustomFieldValuesQuery, Result<IReadOnlyList<EntityCustomFieldValueResponse>>>
{
    private readonly ICustomFieldRepository _definitions;
    private readonly ICustomFieldValueRepository _values;
    private readonly IEntityFieldValueRepository _entityFieldValues;
    private readonly IEntityTypeRegistry _entityTypes;
    private readonly IEntityExistenceRegistry _existence;
    private readonly ICurrentUser _currentUser;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ILocalizer _l;
    private readonly IFeatureChecker _featureChecker;

    public GetEntityCustomFieldValuesQueryHandler(
        ICustomFieldRepository definitions,
        ICustomFieldValueRepository values,
        IEntityFieldValueRepository entityFieldValues,
        IEntityTypeRegistry entityTypes,
        IEntityExistenceRegistry existence,
        ICurrentUser currentUser,
        IIdEncryptionService idEncryption,
        ILocalizer localizer,
        IFeatureChecker featureChecker)
    {
        _definitions = definitions;
        _values = values;
        _entityFieldValues = entityFieldValues;
        _entityTypes = entityTypes;
        _existence = existence;
        _currentUser = currentUser;
        _idEncryption = idEncryption;
        _l = localizer;
        _featureChecker = featureChecker;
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
            return Error.Forbidden(ErrorCodes.Forbidden, _l["customFields.values.forbiddenView"]);
        }

        Guid? ownerId = null;
        if (request.OwnerId is not null)
        {
            var decrypted = _idEncryption.TryDecrypt(request.OwnerId);
            if (decrypted is null || decrypted == Guid.Empty)
            {
                return Error.NotFound(
                    ErrorCodes.InvalidId,
                    _l["customFields.values.invalidOwnerId"]);
            }

            var tenantId = _currentUser.EffectiveTenantId;
            var exists = await _existence.ExistsAsync(request.EntityTypeKey, decrypted.Value, tenantId, ct);
            if (!exists)
            {
                var entityDisplayName = _currentUser.Language == "ar" && !string.IsNullOrEmpty(entityType.DisplayNameAr)
                    ? entityType.DisplayNameAr
                    : entityType.DisplayNameEn;
                return Error.NotFound(
                    ErrorCodes.NotFound,
                    _l["customFields.values.recordNotFound", new { entityType = entityDisplayName }]);
            }

            ownerId = decrypted.Value;
        }

        var definitions = await _definitions.GetActiveByEntityTypeAsync(request.EntityTypeKey, ct);

        // Wave 1 Step 1.4 (D18/D19/D24): definitions always come from CustomField above.
        // Only the VALUE source branches, per tenant per entity type, checked fresh on
        // every request (the flag can flip live -- see C11 for the up-to-~30-minute
        // propagation caveat this does NOT try to work around). No ambient tenant
        // (platform/global context) has nothing to check the flag against -- stays on
        // the old shape, same as the flag simply being off.
        var useCutover = _currentUser.TenantId is { } tid
            && await _featureChecker.IsEnabledAsync(
                tid, CustomFieldsCutoverFlags.FlagNameFor(request.EntityTypeKey), ct);

        Dictionary<Guid, CustomFieldValue> valuesByFieldId = new();
        Dictionary<Guid, EntityFieldValue> entityValuesByFieldId = new();

        if (ownerId is not null)
        {
            if (useCutover)
            {
                entityValuesByFieldId = (await _entityFieldValues.GetByOwnerAsync(request.EntityTypeKey, ownerId.Value, ct))
                    .GroupBy(v => v.FieldDefinitionId)
                    .ToDictionary(g => g.Key, g => g.OrderByDescending(v => v.TenantId.HasValue).First());
            }
            else
            {
                valuesByFieldId = (await _values.GetByOwnerAsync(request.EntityTypeKey, ownerId.Value, ct))
                    .GroupBy(v => v.CustomFieldId)
                    .ToDictionary(g => g.Key, g => g.OrderByDescending(v => v.TenantId.HasValue).First());
            }
        }

        var response = definitions
            .Select(def => useCutover
                ? ToResponse(def, entityValuesByFieldId.GetValueOrDefault(def.Id))
                : ToResponse(def, valuesByFieldId.GetValueOrDefault(def.Id)))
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

        return BuildResponse(definition, scalar);
    }

    private EntityCustomFieldValueResponse ToResponse(CustomField definition, EntityFieldValue? value)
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

        return BuildResponse(definition, scalar);
    }

    private EntityCustomFieldValueResponse BuildResponse(CustomField definition, object? scalar)
    {
        // D18: options list ALWAYS from CustomField.Options, regardless of which
        // shape the scalar came from -- FieldOption rows go stale on any post-creation
        // Options edit (D14, Step 1.3), so they are never a safe source for this list.
        var options = definition.ValueType == CustomFieldValueType.Select
            ? CustomFieldOptionsParser.ParseOptions(definition.Options)
            : null;

        return new EntityCustomFieldValueResponse(
            _idEncryption.Encrypt(definition.Id),
            definition.Key,
            definition.LabelEn,
            definition.LabelAr,
            definition.PlaceholderEn,
            definition.PlaceholderAr,
            definition.ValueType,
            definition.IsRequired,
            options,
            definition.SortOrder,
            scalar);
    }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `scripe test backend --filter GetEntityCustomFieldValuesQueryHandlerTests` — all tests
(new and pre-existing) must pass.

- [ ] **Step 5: Build and commit**

```bash
scripe build backend
git add src/Modules/CustomFields/CustomFields.Application/Queries/GetEntityCustomFieldValuesQueryHandler.cs
git add tests/CustomFields.Application.Tests/Queries/GetEntityCustomFieldValuesQueryHandlerTests.cs
git commit -m "feat: branch GetEntityCustomFieldValuesQueryHandler on the read-cutover flag"
```

---

### Task 5: Branch `GetBulkEntityCustomFieldValuesQueryHandler` on the cutover flag (same rulings, bulk variant)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/GetBulkEntityCustomFieldValuesQueryHandler.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/GetBulkEntityCustomFieldValuesQueryHandlerTests.cs`

**Interfaces:**
- Consumes: `IEntityFieldValueRepository.GetByOwnersAsync` (Task 2), `CustomFieldsCutoverFlags.FlagNameFor` (Task 3), `IFeatureChecker.IsEnabledAsync` (existing).

Same shape as Task 4, applied to the bulk handler: one flag check per request (not once per
owner — `request.EntityTypeKey` is fixed for the whole call), branch the bulk value fetch and the
per-owner-per-field scalar extraction the same way.

- [ ] **Step 1: Write the failing tests**

Mirror Task 4's three tests (`_ShouldReadFromEntityFieldValue_WhenCutoverFlagEnabled`,
`_ShouldReadFromCustomFieldValue_WhenCutoverFlagDisabled`, `_ShouldStayOnOldShape_WhenNoAmbientTenant`)
adapted to the bulk shape: seed 2 owner ids, assert `response[rawId][definition.Key]` reads from
whichever table the flag selects, and that the untouched table's repository method is never
called when the other branch is active (`DidNotReceiveWithAnyArgs()` — same discriminating-fixture
discipline Step 1.3's own tests were tightened to use after mutation testing surfaced gaps there).

- [ ] **Step 2: Run to verify failure**

Run: `scripe test backend --filter GetBulkEntityCustomFieldValuesQueryHandlerTests`

- [ ] **Step 3: Implement the branch**

```csharp
public sealed class GetBulkEntityCustomFieldValuesQueryHandler
    : IRequestHandler<GetBulkEntityCustomFieldValuesQuery, Result<BulkEntityCustomFieldValuesResponse>>
{
    private const int MaxOwnerIds = 100;

    private readonly ICustomFieldRepository _definitions;
    private readonly ICustomFieldValueRepository _values;
    private readonly IEntityFieldValueRepository _entityFieldValues;
    private readonly IEntityTypeRegistry _entityTypes;
    private readonly IEntityExistenceRegistry _existence;
    private readonly ICurrentUser _currentUser;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ILocalizer _l;
    private readonly IFeatureChecker _featureChecker;

    public GetBulkEntityCustomFieldValuesQueryHandler(
        ICustomFieldRepository definitions,
        ICustomFieldValueRepository values,
        IEntityFieldValueRepository entityFieldValues,
        IEntityTypeRegistry entityTypes,
        IEntityExistenceRegistry existence,
        ICurrentUser currentUser,
        IIdEncryptionService idEncryption,
        ILocalizer localizer,
        IFeatureChecker featureChecker)
    {
        _definitions = definitions;
        _values = values;
        _entityFieldValues = entityFieldValues;
        _entityTypes = entityTypes;
        _existence = existence;
        _currentUser = currentUser;
        _idEncryption = idEncryption;
        _l = localizer;
        _featureChecker = featureChecker;
    }

    public async Task<Result<BulkEntityCustomFieldValuesResponse>> Handle(
        GetBulkEntityCustomFieldValuesQuery request,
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
            return Error.Forbidden(ErrorCodes.Forbidden, _l["customFields.values.forbiddenView"]);
        }

        if (request.OwnerIds.Count > MaxOwnerIds)
        {
            return Error.Validation(
                ErrorCodes.ValidationFailed,
                _l["customFields.values.tooManyOwnerIds", new { max = MaxOwnerIds }]);
        }

        var definitions = await _definitions.GetActiveByEntityTypeAsync(request.EntityTypeKey, ct);
        if (request.OwnerIds.Count == 0 || definitions.Count == 0)
        {
            return new BulkEntityCustomFieldValuesResponse(
                definitions.Select(ToColumn).ToList(),
                new Dictionary<string, IReadOnlyDictionary<string, object?>>());
        }

        var idsByGuid = new Dictionary<Guid, string>();
        foreach (var raw in request.OwnerIds)
        {
            var decrypted = _idEncryption.TryDecrypt(raw);
            if (decrypted is { } guid && guid != Guid.Empty && !idsByGuid.ContainsKey(guid))
            {
                idsByGuid[guid] = raw;
            }
        }

        var tenantId = _currentUser.EffectiveTenantId;
        var existingIds = idsByGuid.Count == 0
            ? new HashSet<Guid>()
            : await _existence.ExistsBatchAsync(request.EntityTypeKey, idsByGuid.Keys.ToList(), tenantId, ct);
        var verifiedIds = idsByGuid.Keys.Where(existingIds.Contains).ToList();

        // Wave 1 Step 1.4 (D18/D19/D24): same single per-request flag check as the
        // single-owner handler -- request.EntityTypeKey is fixed for the whole call,
        // so this is checked once, not once per owner.
        var useCutover = _currentUser.TenantId is { } tid
            && await _featureChecker.IsEnabledAsync(
                tid, CustomFieldsCutoverFlags.FlagNameFor(request.EntityTypeKey), ct);

        Dictionary<Guid, Dictionary<Guid, CustomFieldValue>> valuesByOwner = new();
        Dictionary<Guid, Dictionary<Guid, EntityFieldValue>> entityValuesByOwner = new();

        if (verifiedIds.Count > 0)
        {
            if (useCutover)
            {
                var rows = await _entityFieldValues.GetByOwnersAsync(request.EntityTypeKey, verifiedIds, ct);
                entityValuesByOwner = rows
                    .GroupBy(v => v.OwnerEntityId)
                    .ToDictionary(
                        ownerGroup => ownerGroup.Key,
                        ownerGroup => ownerGroup
                            .GroupBy(v => v.FieldDefinitionId)
                            .ToDictionary(fieldGroup => fieldGroup.Key, fieldGroup => fieldGroup
                                .OrderByDescending(v => v.TenantId.HasValue)
                                .First()));
            }
            else
            {
                var rows = await _values.GetByOwnersAsync(request.EntityTypeKey, verifiedIds, ct);
                valuesByOwner = rows
                    .GroupBy(v => v.OwnerEntityId)
                    .ToDictionary(
                        ownerGroup => ownerGroup.Key,
                        ownerGroup => ownerGroup
                            .GroupBy(v => v.CustomFieldId)
                            .ToDictionary(fieldGroup => fieldGroup.Key, fieldGroup => fieldGroup
                                .OrderByDescending(v => v.TenantId.HasValue)
                                .First()));
            }
        }

        var response = new Dictionary<string, IReadOnlyDictionary<string, object?>>();
        foreach (var ownerId in verifiedIds)
        {
            var rawId = idsByGuid[ownerId];
            var byKey = new Dictionary<string, object?>();

            if (useCutover)
            {
                var fieldMap = entityValuesByOwner.GetValueOrDefault(ownerId) ?? new Dictionary<Guid, EntityFieldValue>();
                foreach (var definition in definitions)
                {
                    byKey[definition.Key] = ToScalar(definition, fieldMap.GetValueOrDefault(definition.Id));
                }
            }
            else
            {
                var fieldMap = valuesByOwner.GetValueOrDefault(ownerId) ?? new Dictionary<Guid, CustomFieldValue>();
                foreach (var definition in definitions)
                {
                    byKey[definition.Key] = ToScalar(definition, fieldMap.GetValueOrDefault(definition.Id));
                }
            }

            response[rawId] = byKey;
        }

        return new BulkEntityCustomFieldValuesResponse(definitions.Select(ToColumn).ToList(), response);
    }

    private CustomFieldColumnResponse ToColumn(CustomField definition) => new(
        _idEncryption.Encrypt(definition.Id),
        definition.Key,
        definition.LabelEn,
        definition.LabelAr,
        definition.ValueType,
        definition.ValueType == CustomFieldValueType.Select
            ? CustomFieldOptionsParser.ParseOptions(definition.Options)
            : null,
        definition.SortOrder);

    private static object? ToScalar(CustomField definition, CustomFieldValue? value)
    {
        if (value is null) return null;
        return definition.ValueType switch
        {
            CustomFieldValueType.Text or CustomFieldValueType.Select => value.ValueText,
            CustomFieldValueType.Number => value.ValueNumber,
            CustomFieldValueType.Boolean => value.ValueBoolean,
            CustomFieldValueType.Date => value.ValueDate,
            _ => null,
        };
    }

    private static object? ToScalar(CustomField definition, EntityFieldValue? value)
    {
        if (value is null) return null;
        return definition.ValueType switch
        {
            CustomFieldValueType.Text or CustomFieldValueType.Select => value.ValueText,
            CustomFieldValueType.Number => value.ValueNumber,
            CustomFieldValueType.Boolean => value.ValueBoolean,
            CustomFieldValueType.Date => value.ValueDate,
            _ => null,
        };
    }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `scripe test backend --filter GetBulkEntityCustomFieldValuesQueryHandlerTests`

- [ ] **Step 5: Build and commit**

```bash
scripe build backend
git add src/Modules/CustomFields/CustomFields.Application/Queries/GetBulkEntityCustomFieldValuesQueryHandler.cs
git add tests/CustomFields.Application.Tests/Queries/GetBulkEntityCustomFieldValuesQueryHandlerTests.cs
git commit -m "feat: branch GetBulkEntityCustomFieldValuesQueryHandler on the read-cutover flag"
```

---

### Task 6: Extend the reconciliation report with entity-type scoping and full scalar comparison (D22/D23)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQuery.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQueryHandler.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Queries/ReconcileEntityFieldValuesQueryHandlerTests.cs`

**Interfaces:**
- Modifies: `ReconcileEntityFieldValuesQuery(string? EntityTypeKey = null) : IQuery<Result<ReconciliationReport>>` — new optional filter, backward compatible (omitted/null = unfiltered, identical to today's behavior).
- Modifies: `ReconciliationReport` — adds `int ScalarMismatches` and `IReadOnlyList<Guid> ScalarMismatchSourceIds` fields, alongside the existing 8.

This is the pre-flight check D22 requires (row-count parity, now optionally scoped to one entity
type so an operator can ask "is `communication.message-template` safe to flip?" specifically) AND
the shadow-diff check D23 requires (comparing actual scalar VALUES for Text/Number/Boolean/Date,
not just counting rows and checking Select labels, which is all today's version does).

- [ ] **Step 1: Write the failing tests**

```csharp
[Fact]
public async Task Handle_ShouldFilterByEntityType_WhenProvided()
{
    // Two entity types' worth of source/target rows seeded; requesting one
    // entityTypeKey must only count/compare that type's rows.
    var matchingSource = MakeCustomFieldValue(entityTypeKey: "communication.message-template");
    var otherSource = MakeCustomFieldValue(entityTypeKey: "party.person");
    _customFieldValues.AsNoTrackingIgnoreFilters().Returns(AsQueryable(matchingSource, otherSource));
    // ... target rows, published-version wiring mirroring the existing fixture setup ...

    var result = await _handler.Handle(new ReconcileEntityFieldValuesQuery("communication.message-template"), CancellationToken.None);

    result.Value.FilteredSourceValueCount.Should().Be(1);
}

[Fact]
public async Task Handle_ShouldReportScalarMismatch_WhenTextValueDiffersBetweenShapes()
{
    var sourceId = Guid.NewGuid();
    // source ValueText "old" vs target ValueText "new" for the SAME row id.
    // ... fixture wiring ...

    var result = await _handler.Handle(new ReconcileEntityFieldValuesQuery(), CancellationToken.None);

    result.Value.ScalarMismatches.Should().Be(1);
    result.Value.ScalarMismatchSourceIds.Should().ContainSingle().Which.Should().Be(sourceId);
}

[Fact]
public async Task Handle_ShouldReportNoScalarMismatch_WhenAllValueTypesMatchAcrossShapes()
{
    // One row per value type (Text/Number/Boolean/Date/Select), source and
    // target scalars identical -- confirms the comparison covers all 4 non-
    // Select columns, not just the pre-existing Select label check.
    // ... fixture wiring ...

    var result = await _handler.Handle(new ReconcileEntityFieldValuesQuery(), CancellationToken.None);

    result.Value.ScalarMismatches.Should().Be(0);
}
```

Read the existing test file's fixture-building helpers (`MakeCustomFieldValue`,
`MakeEntityFieldValue`, published-`FieldVersion` wiring) before writing these — reuse them rather
than duplicating setup, matching this file's own established style from Step 1.3.

- [ ] **Step 2: Run to verify failure**

Run: `scripe test backend --filter ReconcileEntityFieldValuesQueryHandlerTests`

- [ ] **Step 3: Add the query parameter**

```csharp
// ReconcileEntityFieldValuesQuery.cs
public sealed record ReconcileEntityFieldValuesQuery(string? EntityTypeKey = null)
    : IQuery<Result<ReconciliationReport>>;

public sealed record ReconciliationReport(
    int FilteredSourceValueCount,
    int TargetValueCount,
    bool RowCountParity,
    int SelectValuesWithNonBlankSource,
    int SelectValuesWithResolvedOptionId,
    double ValueOptionIdNonNullRate,
    int LabelRoundTripMismatches,
    IReadOnlyList<Guid> LabelRoundTripMismatchSourceIds,
    int ScalarMismatches,
    IReadOnlyList<Guid> ScalarMismatchSourceIds);
```

- [ ] **Step 4: Implement the filter and the scalar comparison**

```csharp
public async Task<Result<ReconciliationReport>> Handle(
    ReconcileEntityFieldValuesQuery request, CancellationToken ct)
{
    var sourceValues = await _customFieldValues.AsNoTrackingIgnoreFilters().ToListAsync(ct);
    var targetValues = await _entityFieldValues.AsNoTrackingIgnoreFilters().ToListAsync(ct);

    // Wave 1 Step 1.4 (D22): optional entity-type scope, so an operator can ask
    // "is entity type X safe to flip?" specifically rather than only ever seeing
    // the whole-table picture. Omitted/null preserves the exact pre-1.4 behavior.
    if (request.EntityTypeKey is { } key)
    {
        sourceValues = sourceValues.Where(v => v.EntityTypeKey == key).ToList();
        targetValues = targetValues.Where(v => v.EntityTypeKey == key).ToList();
    }

    var targetById = targetValues.ToDictionary(v => v.Id);

    var definitionIds = sourceValues.Select(v => v.CustomFieldId)
        .Concat(targetValues.Select(v => v.FieldDefinitionId))
        .Distinct()
        .ToList();
    var versions = await _fieldVersions.GetByDefinitionIdsAsync(definitionIds, ct);

    var definitionIdsWithPublishedVersion = versions
        .Where(v => v.Status == FieldVersionStatus.Published)
        .Select(v => v.FieldDefinitionId)
        .ToHashSet();

    var filteredSource = sourceValues
        .Where(v => definitionIdsWithPublishedVersion.Contains(v.CustomFieldId))
        .ToList();

    var valueTypeByVersionId = versions.ToDictionary(v => v.Id, v => v.ValueType);

    var targetOptionLabels = (await _fieldOptions.AsNoTrackingIgnoreFilters().ToListAsync(ct))
        .ToDictionary(o => o.Id, o => o.LabelEn);

    var selectWithNonBlankSource = 0;
    var selectWithResolvedOptionId = 0;
    var labelMismatches = new List<Guid>();
    var scalarMismatches = new List<Guid>();

    foreach (var source in sourceValues.Where(v => targetById.ContainsKey(v.Id)))
    {
        var target = targetById[source.Id];

        var isSelect = target.ValueOptionId is not null
            || (valueTypeByVersionId.TryGetValue(target.FieldVersionId, out var valueType)
                && valueType == CustomFieldValueType.Select);

        // Wave 1 Step 1.4 (D23): full scalar comparison, all 4 non-Select columns --
        // the existing Select-only label check above stays exactly as it was.
        if (!isSelect)
        {
            var scalarMatches = source.ValueText == target.ValueText
                && source.ValueNumber == target.ValueNumber
                && source.ValueBoolean == target.ValueBoolean
                && source.ValueDate == target.ValueDate;
            if (!scalarMatches)
            {
                scalarMismatches.Add(source.Id);
            }
        }

        if (!isSelect || string.IsNullOrWhiteSpace(source.ValueText))
        {
            continue;
        }

        selectWithNonBlankSource++;

        if (target.ValueOptionId is { } optionId)
        {
            selectWithResolvedOptionId++;

            if (targetOptionLabels.TryGetValue(optionId, out var label)
                && !string.Equals(label, source.ValueText, StringComparison.Ordinal))
            {
                labelMismatches.Add(source.Id);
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
        LabelRoundTripMismatchSourceIds: labelMismatches,
        ScalarMismatches: scalarMismatches.Count,
        ScalarMismatchSourceIds: scalarMismatches);
}
```

- [ ] **Step 5: Wire the optional query parameter through the controller**

Add an optional `[FromQuery] string? entityTypeKey` parameter to the existing `GET .../ops/reconcile-values`
action in `CustomFieldsOpsController.cs`, passed straight into `new ReconcileEntityFieldValuesQuery(entityTypeKey)`.
Match the existing action's exact style (attributes, response type declarations).

- [ ] **Step 6: Run tests, build, commit**

```bash
scripe test backend --filter ReconcileEntityFieldValuesQueryHandlerTests
scripe build backend
git add src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQuery.cs
git add src/Modules/CustomFields/CustomFields.Application/Queries/ReconcileEntityFieldValuesQueryHandler.cs
git add src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs
git add tests/CustomFields.Application.Tests/Queries/ReconcileEntityFieldValuesQueryHandlerTests.cs
git commit -m "feat: entity-type scoping and full scalar comparison for the reconciliation report"
```

---

### Task 7: Real-Postgres integration tests for the read cutover

**Files:**
- Create: `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/ReadCutoverIntegrationTests.cs`

Follow `DualWriteIntegrationTests.cs`'s exact established pattern (direct `DbContext`
construction, hand-written fakes for `ICurrentUser`/`ILocalizer`/`IIdEncryptionService`/
`IEntityTypeRegistry`/`IFeatureChecker`/`IEntityExistenceRegistry`, no NSubstitute mocks in this
test tier). Scenarios:

1. Flag disabled (default) → `GetEntityCustomFieldValuesQueryHandler` returns the old-shape value
   even when a differing new-shape value exists for the same field — proves the safe default.
2. Flag enabled for the tenant → returns the new-shape value.
3. Flag enabled for a DIFFERENT tenant than the caller → caller still gets the old-shape value —
   proves per-tenant isolation, not a global toggle.
4. Bulk variant: flag enabled, 2 owners, one with a new-shape value, one with none — proves
   `GetByOwnersAsync` (Task 2) is wired correctly end to end, not just unit-tested against a mock.
5. `DeleteCustomFieldCommandHandler` (Task 1): delete a field with a twin, confirm both
   `CustomField.IsDeleted` and `FieldDefinition.IsDeleted` are `true` after, in a real DB.
6. `reconcile-values` with `entityTypeKey` filter (Task 6): seed 2 entity types' worth of rows,
   confirm the filtered call only counts the requested type.

Docker has been absent from every session so far — write the full suite regardless, report
honestly whether it executed.

- [ ] **Step 1-N:** write all 6 scenarios as independent `[Fact]` tests, following
  `DualWriteIntegrationTests.cs`'s file structure (fakes at the top, one test method per scenario,
  a shared `CreateCustomFieldsContext`/handler-builder helper).
- [ ] **Run:** `scripe test backend --filter ReadCutoverIntegrationTests` (or note if
  Docker-filtered out).
- [ ] **Build:** `scripe build backend` — 0 errors, including `API.IntegrationTests`.
- [ ] **Commit:**

```bash
git add tests/API.IntegrationTests/CustomFields/ReadCutoverIntegrationTests.cs
git commit -m "test: add real-Postgres integration tests for Step 1.4 read cutover"
```

---

### Task 8: Operator runbook update (C11)

**Files:**
- Modify: `guides/customfields-wave1-step1.3-dual-write-runbook.md` (repo-relative to `D:\01_PROJECTS\SCRIPE`)

Add a new section, **"Step 1.4 — Flipping the read-cutover flag,"** covering: how to register a
new entity type's flag (code + deploy, one at a time — never all 55, per D21), how to flip an
already-registered flag live (`SetFeatureOverrideCommandHandler`, DB-only, no deploy), the
**≤30-minute fleet-wide propagation caveat** (C11 — `FeatureCache` is in-process only, not
instant), the pre-flight sequence before flipping any flag (call `GET .../ops/reconcile-values
?entityTypeKey=...` — Task 6 — and confirm `RowCountParity: true` and `ScalarMismatches: 0` for
that entity type first), and the rollback procedure (flip the flag back off — same ≤30-minute
caveat applies in reverse; the underlying data in both shapes is untouched by a flag flip, so
this is always safe and always reversible, just not instant).

- [ ] Write the section, verify every field/endpoint name mentioned against the actual code
  (matching this same file's own existing precedent of doing so for its Step 1.3 content).
- [ ] Commit (superproject, not the submodule):

```bash
git add guides/customfields-wave1-step1.3-dual-write-runbook.md
git commit -m "docs: add Step 1.4 read-cutover flag procedure to the operator runbook"
```

---

### Task 9: Ledger and design-spec closure (doc-only)

**Files:**
- Modify: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (superproject, UTF-16 — use `Read` then `Edit`, never raw bash/grep)
- Modify: `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` (§8 Wave 1 table row for Step 1.4)

Add a "Wave 1 Step 1.4 — Cutover Reads Per Entity Type Behind a Flag" section to the ledger,
following the exact structural precedent of Steps 1.1–1.3's own sections (summary blockquote
citing the pre-plan analysis and this plan; a per-task table with commit(s)/summary/review outcome
for Tasks 1–8; a "Deferred/tracked items" list — carry forward D10's still-unmeasured production
counts and note that only ONE entity type (`communication.message-template`) has an actual live
cutover flag registered at the end of this range, everything else stays on the old shape until a
later, separate flag-registration pass; a full-range re-verification paragraph; a range-end-state
paragraph; a closing "Wave 1 Step 1.4 status: complete and verified" line). Mark the design spec's
§8 row for Step 1.4 as **COMPLETE**, pointing at the ledger section for the full record — same
pattern every prior step used.

- [ ] Write and commit both doc updates as the plan's final commit (superproject):

```bash
git commit -m "docs: record Wave 1 Step 1.4 (read cutover) complete"
```
