# CustomFields Wave 1 Step 1.5 Part A — Definition-Side Dual-Write & Drop-Readiness Infrastructure

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to
> implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the gap Step 1.3's own D14 ruling first flagged and Step 1.5's pre-plan
analysis confirmed has no other closing mechanism: `UpdateCustomFieldCommandHandler` edits
never propagate to `FieldDefinition`/`FieldVersion`/`FieldOption`. Ship a real dual-write
for definition edits, fix a newly-found bug where the twin's active/inactive state is never
represented at all, and add the two one-shot ops commands the actual future drop migration
(Part B, NOT this plan's scope) will depend on.

**Architecture:** Mirrors the exact pattern `CreateCustomFieldCommandHandler` (D13) and
`SaveEntityCustomFieldValuesCommandHandler` (D11/D12) already established: one
`SaveChangesAsync`, no explicit transaction (C1, still binding), reused-Guid joins
throughout (D2). The one new piece of infrastructure — `FieldDefinition.IsActive` — is a
genuine new column, not an overload of the existing `Status` enum, because `Status` is
contractually forward-only (its own doc comment) while `IsActive` is freely reactivatable.

**Tech Stack:** .NET, EF Core (migrations across SqlServer/PostgreSql/Oracle), xUnit +
NSubstitute/FluentAssertions, Testcontainers-backed Postgres integration tests (may not
execute in every sandbox — write them regardless, disclose honestly).

**Governing document:**
`reports/SCRIPE_CustomFields_Wave1_Step1.5_Contract_Pre_Plan_Analysis.md` — every ruling
(D25–D29) cited below is defined there with full reasoning, including a real correction
(D27) caught and fixed before this plan was written. This plan implements Part A only; the
actual contract/drop migration (Part B) is explicitly out of scope and gated behind
operational prerequisites this plan does not attempt to satisfy.

## Global Constraints

- **C1 (carried forward, still binding):** never wrap any of this plan's writes in an
  explicit transaction — a single `SaveChangesAsync` on one `DbContext` is the only
  mechanism.
- **D25:** `UpdateCustomFieldCommandHandler` becomes a dual-write handler — every field it
  already updates gets mirrored to the `FieldDefinition`/`FieldVersion`/`FieldOption` twin
  in the SAME `SaveChangesAsync` call.
- **D26:** Options re-sync is a full replace of the `FieldOption` set for that version, not
  an in-place diff — `FieldOption.Key` is positional with no stable identity to diff
  against.
- **D27 (corrected in the ruling doc — read this if touching `IsActive`):**
  `FieldDefinition` gets its own genuine `bool IsActive` column, freely toggled in lockstep
  with `CustomField.IsActive`. It does NOT map onto `FieldDefinitionStatus`, which is
  contractually forward-only and would break the first time a field is reactivated.
  `Status` is NOT touched by this plan at all.
- **D28:** the orphan-twin sweep is a one-shot SuperAdmin-gated ops command, same shape as
  every prior backfill in this module, `PlatformOnly: true` from the start.
- **D29:** this plan does NOT include the definition read cutover or any flag-rollout work
  — those depend on this plan's own dual-write having been live and correct first. Exit
  criterion for this plan is "dual-write is live, tested, and mutation-verified" — not
  "reads have cut over."
- Never use raw `dotnet build`/`dotnet test` — always `scripe build backend`/
  `scripe test backend` from `D:\01_PROJECTS\SCRIPE`. **This CLI has no `--filter` flag —
  always run the full unfiltered suite and read its real output.**
- Never reference Claude/Anthropic in commit messages, code, or comments.

---

### Task 1: Add `FieldDefinition.IsActive`, fix the create-time stamp bug (D27)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/FieldDefinition.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldDefinitionConfiguration.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Services/FieldDefinitionBundleBuilder.cs`
- Create: EF Core migrations for SqlServer, PostgreSql, Oracle (3 files, `scripe migrations add`)
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Services/FieldDefinitionBundleBuilderTests.cs` (extend existing)

Read `FieldDefinitionBundleBuilder.cs` and `FieldDefinitionConfiguration.cs` in full first
— both already exist from Step 1.2/1.3, this task only adds one property and fixes one
line.

- [ ] **Step 1: Add the property**

```csharp
// FieldDefinition.cs -- add alongside the existing properties (check the real
// file for exact placement conventions, e.g. near IsRequired):

/// <summary>
/// Mirrors CustomField.IsActive (Wave 1 Step 1.5 Part A, D27). Deliberately
/// NOT a mapping onto Status -- Status is contractually forward-only
/// (Draft -> Published -> Deprecated -> Archived, see FieldDefinitionStatus's
/// own doc comment), but IsActive is freely reactivatable via
/// UpdateCustomFieldCommandHandler, so it needs its own column.
/// </summary>
public bool IsActive { get; set; } = true;
```

- [ ] **Step 2: EF configuration**

```csharp
// FieldDefinitionConfiguration.cs -- add inside Configure():
builder.Property(d => d.IsActive).IsRequired().HasDefaultValue(true);
```

- [ ] **Step 3: Fix `FieldDefinitionBundleBuilder`'s create-time stamp**

```csharp
// In Build(), the definition initializer -- add IsActive = source.IsActive
// alongside the existing properties:
var definition = new FieldDefinition
{
    Id = source.Id,
    TenantId = source.TenantId,
    EntityTypeKey = source.EntityTypeKey,
    StableKey = source.Key,
    LabelEn = source.LabelEn,
    LabelAr = source.LabelAr,
    IsRequired = source.IsRequired,
    IsActive = source.IsActive,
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
```

- [ ] **Step 4: Write the failing test, then make it pass**

```csharp
[Fact]
public void Build_ShouldCopySourceIsActive_WhenSourceIsDeactivated()
{
    var source = new CustomField
    {
        Id = Guid.NewGuid(),
        EntityTypeKey = "party.person",
        Key = "priority",
        LabelEn = "Priority",
        ValueType = CustomFieldValueType.Text,
        IsActive = false,
        CreatedAt = DateTime.UtcNow,
    };

    var bundle = _builder.Build(source);

    bundle.Definition.IsActive.Should().BeFalse();
}

[Fact]
public void Build_ShouldDefaultIsActiveTrue_WhenSourceIsActive()
{
    var source = new CustomField
    {
        Id = Guid.NewGuid(),
        EntityTypeKey = "party.person",
        Key = "priority",
        LabelEn = "Priority",
        ValueType = CustomFieldValueType.Text,
        IsActive = true,
        CreatedAt = DateTime.UtcNow,
    };

    var bundle = _builder.Build(source);

    bundle.Definition.IsActive.Should().BeTrue();
}
```

Run `scripe test backend` to confirm both fail before Step 1/3, pass after.

- [ ] **Step 5: Generate migrations for all 3 providers**

Follow this codebase's own established `scripe migrations add` convention (check a recent
CustomFields migration, e.g. Step 1.1's, for the exact command invocation and naming
pattern) — generate one migration per provider (SqlServer, PostgreSql, Oracle), named
consistently, e.g. `AddFieldDefinitionIsActive`. Verify each generated migration's `Up()`
only adds the one column (with the `HasDefaultValue(true)` reflected as a DB-level
default), and each `Down()` correctly drops it. Apply against PostgreSql locally if a real
database is reachable in this sandbox (it has not been in any prior session this program —
disclose honestly either way); structurally verify SqlServer/Oracle DDL by reading the
generated files.

- [ ] **Step 6: Build, test, commit**

```bash
scripe build backend
scripe test backend
git add src/Modules/CustomFields/CustomFields.Domain/Entities/FieldDefinition.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldDefinitionConfiguration.cs
git add src/Modules/CustomFields/CustomFields.Application/Services/FieldDefinitionBundleBuilder.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/
git add tests/CustomFields.Application.Tests/Services/FieldDefinitionBundleBuilderTests.cs
git commit -m "feat: add FieldDefinition.IsActive, fix create-time stamp never copying source.IsActive"
```

---

### Task 2: Extract a shared field-options builder helper

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Services/FieldDefinitionBundleBuilder.cs`
- Test: extend `FieldDefinitionBundleBuilderTests.cs`

**Interfaces:**
- Produces: `static IReadOnlyList<FieldOption> BuildOptions(string? optionsString, Guid fieldVersionId, Guid? tenantId)` (or an instance method on the existing builder — your call, but it must be callable from BOTH `FieldDefinitionBundleBuilder.Build()` itself and Task 3's new Update-handler dual-write, with zero logic duplication).

`FieldDefinitionBundleBuilder.Build()` currently has the Select-options-minting loop
(parsing `source.Options`, building positional `FieldOption` records) inline. Task 3 needs
the EXACT same logic to re-mint the options set on every Update — extracting it now avoids
creating a second, drift-prone copy (the exact class of bug flagged repeatedly in this
program's prior reviews).

- [ ] **Step 1: Extract the method**

```csharp
// Inside FieldDefinitionBundleBuilder, extract the existing inline loop:
public static IReadOnlyList<FieldOption> BuildOptions(
    string? optionsString, Guid fieldVersionId, Guid? tenantId)
{
    var options = new List<FieldOption>();
    var labels = CustomFieldOptionsParser.ParseOptions(optionsString);
    for (var i = 0; i < labels.Length; i++)
    {
        options.Add(new FieldOption
        {
            Id = Guid.NewGuid(),
            TenantId = tenantId,
            FieldVersionId = fieldVersionId,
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
    return options;
}
```

- [ ] **Step 2: Update `Build()` to call it**

```csharp
// Replace the inline if-block with:
var options = source.ValueType == CustomFieldValueType.Select
    ? BuildOptions(source.Options, version.Id, source.TenantId)
    : new List<FieldOption>();
```

- [ ] **Step 3: Run all pre-existing `FieldDefinitionBundleBuilderTests` to confirm zero
  behavior change** — every existing assertion about minted `FieldOption` shape (Key
  format, LabelEn, SortOrder, Status) must still pass unchanged; this is a pure refactor.

- [ ] **Step 4: Build, test, commit**

```bash
scripe build backend
scripe test backend
git add src/Modules/CustomFields/CustomFields.Application/Services/FieldDefinitionBundleBuilder.cs
git commit -m "refactor: extract BuildOptions helper for reuse by the Update dual-write"
```

---

### Task 3: `UpdateCustomFieldCommandHandler` becomes a dual-write handler (D25/D26/D27)

**Files:**
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/UpdateCustomFieldCommandHandler.cs`
- Test: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/UpdateCustomFieldCommandHandlerTests.cs`

**Interfaces:**
- Consumes: `IFieldDefinitionRepository` (existing), `IFieldVersionRepository` (existing,
  `GetByDefinitionIdsAsync`), `IFieldOptionRepository` (existing, `GetByVersionIdsAsync`
  + `DeleteRange`), `FieldDefinitionBundleBuilder.BuildOptions` (Task 2).

This is the core task. Read `UpdateCustomFieldCommandHandler.cs` (already shown in full
above — reproduced here for reference) and `SaveEntityCustomFieldValuesCommandHandler.cs`
(for the established "load Published version, tie-break, mutate in place" pattern this
task mirrors) before writing anything.

**No twin exists (field predates any backfill):** skip the dual-write silently, same
"skip, not error" convention Task 1 (Step 1.4's `d314cd3a`) already established for
Delete.

**No Published `FieldVersion` exists for an existing twin (a data state that shouldn't
happen given D7's backdated-Published convention, but defend against it anyway):** skip
the `FieldVersion`/`FieldOption` half of the mirror, still mirror the `FieldDefinition`
half (Label/SortOrder/IsRequired/IsActive don't depend on a version existing).

- [ ] **Step 1: Write the failing tests**

```csharp
[Fact]
public async Task Handle_ShouldMirrorFieldDefinitionEdits_WhenTwinExists()
{
    var customField = MakeCustomField(valueType: CustomFieldValueType.Text);
    var twin = MakeTwin(customField);
    _repository.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(customField);
    _fieldDefinitions.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(twin);
    _fieldVersions.GetByDefinitionIdsAsync(
        Arg.Is<IReadOnlyCollection<Guid>>(ids => ids.Contains(twin.Id)), Arg.Any<CancellationToken>())
        .Returns(new List<FieldVersion>()); // no version -- definition-only mirror path
    _currentUser.TenantId.Returns(_tenantId);

    var command = new UpdateCustomFieldCommand(
        _idEncryption.Encrypt(customField.Id), "New Label", null, null, null, false, null, 5, false);

    var result = await _handler.Handle(command, CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    twin.LabelEn.Should().Be("New Label");
    twin.SortOrder.Should().Be(5);
    twin.IsActive.Should().BeFalse();
    _fieldDefinitions.Received(1).Update(twin);
}

[Fact]
public async Task Handle_ShouldReplaceFieldOptionSet_WhenSelectOptionsEdited()
{
    var customField = MakeCustomField(valueType: CustomFieldValueType.Select, options: "Old1\nOld2");
    var twin = MakeTwin(customField);
    var version = MakeVersion(twin, ValueType: CustomFieldValueType.Select, status: FieldVersionStatus.Published);
    var oldOption = new FieldOption { Id = Guid.NewGuid(), FieldVersionId = version.Id, Key = "opt-1", LabelEn = "Old1" };
    _repository.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(customField);
    _fieldDefinitions.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(twin);
    _fieldVersions.GetByDefinitionIdsAsync(Arg.Any<IReadOnlyCollection<Guid>>(), Arg.Any<CancellationToken>())
        .Returns(new List<FieldVersion> { version });
    _fieldOptions.GetByVersionIdsAsync(
        Arg.Is<IReadOnlyCollection<Guid>>(ids => ids.Contains(version.Id)), Arg.Any<CancellationToken>())
        .Returns(new List<FieldOption> { oldOption });
    _currentUser.TenantId.Returns(_tenantId);

    var command = new UpdateCustomFieldCommand(
        _idEncryption.Encrypt(customField.Id), "Label", null, null, null, true, "New1\nNew2\nNew3", 0, true);

    var result = await _handler.Handle(command, CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    _fieldOptions.Received(1).DeleteRange(Arg.Is<IEnumerable<FieldOption>>(opts => opts.Contains(oldOption)));
    await _fieldOptions.Received(1).AddRangeAsync(
        Arg.Is<IEnumerable<FieldOption>>(opts => opts.Count() == 3
            && opts.Select(o => o.LabelEn).SequenceEqual(new[] { "New1", "New2", "New3" })),
        Arg.Any<CancellationToken>());
}

[Fact]
public async Task Handle_ShouldSucceed_WhenNoTwinExists()
{
    var customField = MakeCustomField(valueType: CustomFieldValueType.Text);
    _repository.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns(customField);
    _fieldDefinitions.GetByIdAsync(customField.Id, Arg.Any<CancellationToken>()).Returns((FieldDefinition?)null);
    _currentUser.TenantId.Returns(_tenantId);

    var command = new UpdateCustomFieldCommand(
        _idEncryption.Encrypt(customField.Id), "New Label", null, null, null, false, null, 0, true);

    var result = await _handler.Handle(command, CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    _fieldDefinitions.DidNotReceiveWithAnyArgs().Update(default!);
    _fieldOptions.DidNotReceiveWithAnyArgs().DeleteRange(default!);
}
```

Add `MakeCustomField`/`MakeTwin`/`MakeVersion` fixture helpers matching this file's
existing conventions (check if similar helpers already exist in this test file or a
sibling from Task 1/2's tests, reuse rather than duplicate). Wire `_fieldDefinitions`,
`_fieldVersions`, `_fieldOptions` (all `Substitute.For<...>()`) into the handler's
constructor call.

- [ ] **Step 2: Run to verify failure**

Run: `scripe test backend` — expect compile errors (constructor doesn't accept the three
new dependencies yet).

- [ ] **Step 3: Implement the dual-write**

```csharp
public sealed class UpdateCustomFieldCommandHandler : IRequestHandler<UpdateCustomFieldCommand, Result>
{
    private readonly ICustomFieldRepository _repository;
    private readonly IFieldDefinitionRepository _fieldDefinitions;
    private readonly IFieldVersionRepository _fieldVersions;
    private readonly IFieldOptionRepository _fieldOptions;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ICustomFieldsUnitOfWork _unitOfWork;
    private readonly ICurrentUser _currentUser;
    private readonly ILocalizer _l;

    public UpdateCustomFieldCommandHandler(
        ICustomFieldRepository repository,
        IFieldDefinitionRepository fieldDefinitions,
        IFieldVersionRepository fieldVersions,
        IFieldOptionRepository fieldOptions,
        IIdEncryptionService idEncryption,
        ICustomFieldsUnitOfWork unitOfWork,
        ICurrentUser currentUser,
        ILocalizer localizer)
    {
        _repository = repository;
        _fieldDefinitions = fieldDefinitions;
        _fieldVersions = fieldVersions;
        _fieldOptions = fieldOptions;
        _idEncryption = idEncryption;
        _unitOfWork = unitOfWork;
        _currentUser = currentUser;
        _l = localizer;
    }

    public async Task<Result> Handle(UpdateCustomFieldCommand request, CancellationToken ct)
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

        var hasOptions = !string.IsNullOrWhiteSpace(request.Options);
        if (entity.ValueType == CustomFieldValueType.Select && !hasOptions)
        {
            return Error.Validation(ErrorCodes.Required, _l["customFields.optionsRequired"]);
        }
        if (entity.ValueType != CustomFieldValueType.Select && hasOptions)
        {
            return Error.Validation(ErrorCodes.InvalidFormat, _l["customFields.optionsNotAllowed"]);
        }

        entity.LabelEn = request.LabelEn;
        entity.LabelAr = request.LabelAr;
        entity.PlaceholderEn = request.PlaceholderEn;
        entity.PlaceholderAr = request.PlaceholderAr;
        entity.IsRequired = request.IsRequired;
        entity.Options = entity.ValueType == CustomFieldValueType.Select ? request.Options : null;
        entity.SortOrder = request.SortOrder;
        entity.IsActive = request.IsActive;

        // Wave 1 Step 1.5 Part A (D25): mirror every edit above into the
        // FieldDefinition twin in the SAME SaveChangesAsync call. A field
        // that predates any backfill (no twin yet) is skipped silently --
        // same convention Step 1.4's delete-twin fix established.
        var twin = await _fieldDefinitions.GetByIdAsync(id, ct);
        if (twin is not null)
        {
            twin.LabelEn = entity.LabelEn;
            twin.LabelAr = entity.LabelAr;
            twin.IsRequired = entity.IsRequired;
            twin.SortOrder = entity.SortOrder;
            twin.IsActive = entity.IsActive; // D27: own column, never mapped onto Status
            _fieldDefinitions.Update(twin);

            var versions = await _fieldVersions.GetByDefinitionIdsAsync(new[] { twin.Id }, ct);
            var publishedVersion = versions
                .Where(v => v.Status == FieldVersionStatus.Published)
                .OrderByDescending(v => v.VersionNumber)
                .FirstOrDefault();

            // No Published version on an already-existing twin shouldn't
            // happen (D7's backdated-Published convention stamps every
            // twin Published at creation) -- but if it ever does, mirror
            // only the definition-level fields above and skip the
            // version/options half rather than fail the whole request.
            if (publishedVersion is not null)
            {
                publishedVersion.PlaceholderEn = entity.PlaceholderEn;
                publishedVersion.PlaceholderAr = entity.PlaceholderAr;
                _fieldVersions.Update(publishedVersion);

                // D26: full replace, not an in-place diff -- FieldOption.Key
                // is positional with no stable identity to diff against.
                var existingOptions = await _fieldOptions.GetByVersionIdsAsync(new[] { publishedVersion.Id }, ct);
                if (existingOptions.Count > 0)
                {
                    _fieldOptions.DeleteRange(existingOptions);
                }
                if (entity.ValueType == CustomFieldValueType.Select)
                {
                    var newOptions = FieldDefinitionBundleBuilder.BuildOptions(
                        entity.Options, publishedVersion.Id, entity.TenantId);
                    await _fieldOptions.AddRangeAsync(newOptions, ct);
                }
            }
        }

        await _unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `scripe test backend` — all tests, new and pre-existing, must pass.

- [ ] **Step 5: Build and commit**

```bash
scripe build backend
git add src/Modules/CustomFields/CustomFields.Application/Commands/UpdateCustomFieldCommandHandler.cs
git add tests/CustomFields.Application.Tests/Commands/UpdateCustomFieldCommandHandlerTests.cs
git commit -m "feat: UpdateCustomFieldCommandHandler dual-writes to FieldDefinition/FieldVersion/FieldOption"
```

---

### Task 4: Orphan-twin sweep + existing-twin repair-sync ops commands (D28, D27(d))

**Files:**
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SweepOrphanedFieldDefinitionTwinsCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/SweepOrphanedFieldDefinitionTwinsCommandHandler.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/RepairFieldDefinitionTwinsCommand.cs`
- Create: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/RepairFieldDefinitionTwinsCommandHandler.cs`
- Modify: `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs`
- Modify: `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs`

Two related but distinct one-shot operator commands, same style as every prior backfill in
this module (Step 1.2's `backfill-definitions`, Step 1.3's `backfill-values`): SuperAdmin
gated, `PlatformOnly: true` from the start, in-handler `IsSuperAdmin` re-check (defense in
depth, matching the established convention).

**Command 1 — orphan sweep (D28):** finds every `CustomField` with `IsDeleted = true`
whose `FieldDefinition` twin (same reused Id) has `IsDeleted = false`, and soft-deletes the
twin. This is the one-off fix for twins whose source was deleted before Step 1.4's
`d314cd3a` shipped.

```csharp
// SweepOrphanedFieldDefinitionTwinsCommand.cs
public sealed record SweepOrphanedFieldDefinitionTwinsCommand : ICommand<Result<OrphanSweepResult>>;

public sealed record OrphanSweepResult(int TwinsSweptCount, IReadOnlyList<Guid> TwinsSweptIds);
```

Handler: bulk-load every soft-deleted `CustomField.Id` (needs a new
`ICustomFieldRepository` method — check if one already exists for "soft-deleted ids
ignoring tenant" before adding a new one; if not, add
`Task<IReadOnlyList<Guid>> GetAllDeletedIdsIgnoringTenantAsync(CancellationToken ct)`
mirroring the exact shape of the existing `GetAllIdsIgnoringTenantAsync` methods elsewhere
in this module), bulk-load every non-deleted `FieldDefinition` whose Id is in that set
(reuse `IFieldDefinitionRepository`'s existing bulk patterns), soft-delete each
(`_fieldDefinitions.Delete(twin)` — same `Repository.Delete` → `ISoftDeletable` conversion
Step 1.4's Task 1 already relies on), one `SaveChangesAsync`.

**Command 2 — repair sync:** for every NON-deleted `FieldDefinition` twin, re-run this
plan's Task 3 mirror logic against its current `CustomField` state (Label/Placeholder/
SortOrder/IsRequired/IsActive/Options), fixing twins created before this plan's dual-write
shipped. Batch this the same way Step 1.3's `BackfillEntityFieldValuesCommandHandler`
batches (fresh DI scope per batch of 500 — that handler's own design is your template,
read it directly before implementing) since this could touch every field in the system,
not just recently-edited ones.

```csharp
// RepairFieldDefinitionTwinsCommand.cs
public sealed record RepairFieldDefinitionTwinsCommand : ICommand<Result<RepairSyncResult>>;

public sealed record RepairSyncResult(
    int TwinsRepaired,
    int TwinsSkippedNoTwin,
    IReadOnlyList<RepairFailureDetail> Failures);

public sealed record RepairFailureDetail(Guid CustomFieldId, string ErrorMessage);
```

Follow `BackfillEntityFieldValuesCommandHandler.cs`'s exact batching shape (constructor
takes `IServiceScopeFactory`, no `ICustomFieldsUnitOfWork` — resolved per-batch instead;
local `FlushBatchAsync` function opens a fresh scope per batch of 500; `TwinsRepaired`
incremented only after a batch's `SaveChangesAsync` succeeds; on failure, every row in that
failed batch recorded in `Failures`, `finally` clears the pending list regardless of
outcome) — this is the established, review-hardened pattern for exactly this shape of
one-shot bulk operation in this module; do not reinvent it.

- [ ] **Steps 1-N:** implement both commands following the patterns above, with real code
  (no placeholders) matching this module's exact existing conventions for every piece —
  read `BackfillFieldDefinitionsCommandHandler.cs` and `BackfillEntityFieldValuesCommandHandler.cs`
  in full before writing either handler.
- [ ] Register 2 new permissions in `CustomFieldsPermissionProvider.cs`
  (`custom-fields.sweep-orphaned-twins`, `custom-fields.repair-twins`), both
  `PlatformOnly: true` from the start.
- [ ] Add 2 new endpoints to `CustomFieldsOpsController.cs`:
  `POST .../ops/sweep-orphaned-twins`, `POST .../ops/repair-twins`, matching the existing
  actions' exact style.
- [ ] **Build, test, commit:**

```bash
scripe build backend
scripe test backend
git add src/Modules/CustomFields/CustomFields.Application/Commands/SweepOrphanedFieldDefinitionTwinsCommand.cs
git add src/Modules/CustomFields/CustomFields.Application/Commands/SweepOrphanedFieldDefinitionTwinsCommandHandler.cs
git add src/Modules/CustomFields/CustomFields.Application/Commands/RepairFieldDefinitionTwinsCommand.cs
git add src/Modules/CustomFields/CustomFields.Application/Commands/RepairFieldDefinitionTwinsCommandHandler.cs
git add src/Modules/CustomFields/CustomFields.Infrastructure/Providers/CustomFieldsPermissionProvider.cs
git add src/Host/API/Controllers/CustomFields/CustomFieldsOpsController.cs
git commit -m "feat: add orphan-twin sweep and existing-twin repair-sync ops commands"
```

---

### Task 5: Unit tests for both new ops commands

**Files:**
- Create: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/SweepOrphanedFieldDefinitionTwinsCommandHandlerTests.cs`
- Create: `SCRIPE-Backend/tests/CustomFields.Application.Tests/Commands/RepairFieldDefinitionTwinsCommandHandlerTests.cs`

Mirror `BackfillFieldDefinitionsCommandHandlerTests.cs`/`BackfillEntityFieldValuesCommandHandlerTests.cs`'s
established testing conventions exactly (real `ServiceCollection`-backed
`IServiceScopeFactory` for the batched repair-sync handler's per-batch scoping, matching
Step 1.3's own hardened test pattern — including a scoped COUNTING registration if the
repair handler batches, to make per-batch scope isolation genuinely verifiable rather than
just plausible). Cover: orphan sweep finds and sweeps exactly the right population (soft-
deleted source, non-deleted twin) and leaves everything else untouched; repair sync
correctly re-syncs a stale twin's Label/Options and correctly skips a `CustomField` with no
twin at all; both commands' permission registration is `PlatformOnly: true` (a dedicated
test asserting this, matching the pattern established after Step 1.2's own final-review
lesson on this exact point).

- [ ] Write real, non-vacuous tests (no placeholders) for both handlers.
- [ ] Build, test, commit.

---

### Task 6: Real-Postgres integration tests

**Files:**
- Create: `SCRIPE-Backend/tests/API.IntegrationTests/CustomFields/DefinitionDualWriteIntegrationTests.cs`

Follow `DualWriteIntegrationTests.cs`'s (Step 1.3) and `ReadCutoverIntegrationTests.cs`'s
(Step 1.4) established pattern exactly. Scenarios: Update propagates Label/Placeholder/
SortOrder/IsRequired/IsActive to a real `FieldDefinition`/`FieldVersion` row; editing a
Select field's Options replaces the real `FieldOption` rows (old ones gone, new ones
present, re-queried from a fresh context after dispose — same technique Step 1.4's delete
scenario used); orphan sweep against a real soft-deleted `CustomField` with a non-deleted
twin; repair sync against a real stale twin.

Docker has been absent every session this program (now 7+ consecutive steps) — write the
full suite regardless, report honestly whether it executed.

- [ ] Write all scenarios, build, test, commit.

---

### Task 7: Runbook and ledger/design-spec closure (doc-only)

**Files:**
- Modify: `guides/customfields-wave1-step1.3-dual-write-runbook.md` (superproject) — add a
  short new section noting definition edits now dual-write too, and that the two new ops
  commands exist for operators who need to clean up pre-existing data.
- Modify: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (superproject, UTF-16 — `Read` then
  `Edit`, never raw bash/grep) — new "Wave 1 Step 1.5 Part A" section, same structural
  precedent as every prior section.
- Modify: `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` §8 — mark Part A
  complete, explicitly note Part B (the actual drop) remains not started and is gated
  behind operational prerequisites this plan did not attempt to satisfy.

- [ ] Write and commit both doc updates (superproject `git commit`), then bump the
  `SCRIPE-Backend` submodule pointer as a separate commit.
