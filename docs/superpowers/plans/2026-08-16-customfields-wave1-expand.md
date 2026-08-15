# CustomFields Wave 1 Step 1.1 (Expand) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the 7 new entities the blueprint's 9-entity model requires (`FieldDefinition`, `FieldVersion`, `FieldOption`, `FieldGroup`, `FieldVisibilityRule`, `EntityFieldValue`, `ExtensibleEntityType`) purely additively alongside the existing `CustomField`/`CustomFieldValue` tables, so a later wave's Backfill/Dual-write/Cutover/Contract steps have something to migrate onto.

**Architecture:** New tables only — nothing reads or writes them in this wave. The existing 9 Commands/Queries and 2 controllers keep working against `CustomField`/`CustomFieldValue` completely unchanged. Every new entity follows the exact base-class, tenant-filter, soft-delete, and indexing conventions already proven by `CustomField`/`CustomFieldValue`, verified against live source before writing this plan — no invented conventions except where explicitly noted (concurrency token, 4-state lifecycle) with the evidence for that choice inline.

**Scope note — 7 of the blueprint's 9 entities, deliberately.** The design spec's Appendix A.12 / §4.1 name 9 entities. This plan builds 7. `FieldSearchProjection` (denormalized indexed search representation) and `FieldMigrationJob` (tracked tenant-facing type-change/deprecation jobs) are excluded on purpose: their real shape depends on Wave 6 design work that hasn't happened yet (what gets indexed and how it's queried; what a migration job's failure/rollback contract looks like), and guessing a shape now risks a wrong migration that has to be corrected later. Both are additive tables with no dependents elsewhere in this plan, so adding them in Wave 6 when their design is actually settled costs nothing extra. This is not an oversight — it is the same "don't build ahead of a need you can't yet specify precisely" judgment applied to Wave 1 that Wave 0 applied throughout.

**Tech Stack:** .NET 10 / EF Core, 3 providers (SqlServer, PostgreSql, Oracle) via the `scripe db add-migration` CLI, xUnit for any new compile-level checks.

## Global Constraints

- Use `scripe build backend` and `scripe test backend` for verification — never raw `dotnet build`/`dotnet test`.
- Never reference Claude/Anthropic in commits or code.
- No cross-module EF navigation/FK — all new FKs in this plan are intra-module (CustomFields → CustomFields), which is explicitly legal per the existing `CustomFieldValue → CustomField` precedent.
- Preserve the existing dense "why" doc-comment convention — every new class in this plan already carries one; keep it.
- Create NEW commits per task; do not amend.
- `SCRIPE-Backend` is a **git submodule** of the superproject at `D:\01_PROJECTS\SCRIPE`. All edits, builds, tests, and commits happen inside the submodule (`D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`) unless a step says otherwise. The `scripe` CLI itself is invoked from the superproject root (`D:\01_PROJECTS\SCRIPE`).
- Do not touch `CustomField.cs`, `CustomFieldValue.cs`, `CustomFieldValueType.cs`, either existing `IEntityTypeConfiguration`, any existing migration, any existing Command/Query/Handler, either existing controller, or any of the 13 `IEntityTypeCatalog` implementations. Nothing in this plan modifies existing behavior.
- Concurrency token convention: every new entity gets `public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();` configured with `.IsConcurrencyToken()` only (no `.IsRowVersion()`). This copies `Marketplace.Domain.Entities.DeveloperPayout` — the only entity in the codebase with a proven, working `DbUpdateConcurrencyException` catch on all 3 providers — rather than `Identity.Domain.Entities.SignupSession`'s `[Timestamp] byte[] RowVersion`, which has no confirmed working value-generator on PostgreSql/Oracle. No handler in this plan actually catches a concurrency conflict yet (nothing mutates these tables), but the column must exist now since adding it to a live table later is a separate migration.

---

### Task 1: New enums

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Enums/FieldDefinitionStatus.cs`
- Create: `src/Modules/CustomFields/CustomFields.Domain/Enums/FieldVersionStatus.cs`
- Create: `src/Modules/CustomFields/CustomFields.Domain/Enums/FieldOptionStatus.cs`
- Create: `src/Modules/CustomFields/CustomFields.Domain/Enums/FieldSensitivity.cs`
- Create: `src/Modules/CustomFields/CustomFields.Domain/Enums/FieldVisibilityRuleType.cs`

**Interfaces:**
- Produces: `FieldDefinitionStatus{Draft=0,Published=1,Deprecated=2,Archived=3}`, `FieldVersionStatus{Draft=0,Published=1,Deprecated=2,Archived=3}`, `FieldOptionStatus{Active=0,Deactivated=1,Deleted=2}`, `FieldSensitivity{None=0,Internal=1,Confidential=2,Restricted=3}`, `FieldVisibilityRuleType{Permission=0,Role=1,Context=2}` — every later task in this plan references these exact type/member names.

- [ ] **Step 1: Create `FieldDefinitionStatus.cs`**

```csharp
namespace CustomFields.Domain.Enums;

/// <summary>
/// Lifecycle status of a FieldDefinition, mirrored at the definition level for
/// quick filtering/listing (the authoritative per-version state lives on
/// FieldVersion.Status -- this is a denormalized "current" pointer, same
/// relationship as Entitlements.Domain.Entities.TenantPlan.Status vs
/// TenantPlanVersion.Status). Transitions are forward-only and monotonic by
/// ordinal (Draft(0) -> Published(1) -> Deprecated(2) -> Archived(3));
/// skipping a state is allowed (e.g. an unpublished Draft can go straight to
/// Archived), but no backward transition is ever valid. Enforced by the
/// command handler that performs the transition (a later wave -- nothing in
/// this wave mutates this column), not by a DB constraint -- same convention
/// as Entitlements.Domain.Entities.PlanStatus.
/// </summary>
public enum FieldDefinitionStatus
{
    Draft = 0,
    Published = 1,
    Deprecated = 2,
    Archived = 3,
}
```

- [ ] **Step 2: Create `FieldVersionStatus.cs`**

```csharp
namespace CustomFields.Domain.Enums;

/// <summary>
/// Lifecycle status of one FieldVersion (an immutable schema snapshot child
/// of a FieldDefinition). Draft = not yet live, safe to edit destructively.
/// Published = the version tenants and their end users interact with;
/// exactly one version per FieldDefinition should be Published at a time,
/// enforced procedurally by a later wave's publish handler (archive-or-
/// deprecate the prior Published version, then flip the new one), not by a
/// DB constraint -- same "only one current" shape as
/// Entitlements.Domain.Entities.PlanVersionStatus /
/// Entitlements.Application.Commands.TenantPlans.PublishTenantPlan.
/// Deprecated = superseded but existing EntityFieldValue rows captured under
/// it remain valid and readable (the schema stays interpretable for
/// historical values); no longer offered for new value entry. Archived =
/// fully retired, hidden from every picker, historical-read only. Same
/// forward-only, no-skipping-back transition rule as FieldDefinitionStatus.
/// </summary>
public enum FieldVersionStatus
{
    Draft = 0,
    Published = 1,
    Deprecated = 2,
    Archived = 3,
}
```

- [ ] **Step 3: Create `FieldOptionStatus.cs`**

```csharp
namespace CustomFields.Domain.Enums;

/// <summary>
/// Three-state option lifecycle (design spec §4.4), copying the one fully-
/// documented precedent found in the design survey (Salesforce picklist
/// values). Active = offered to new records. Deactivated = invisible to new
/// records, preserved and still rendered on existing ones, reactivatable.
/// Deleted = the option row itself is soft-deleted (Entity.IsDeleted) after
/// an explicit remap-or-blank choice on every value currently referencing
/// it -- that remap workflow is later-wave admin-surface work, not built in
/// this wave.
/// </summary>
public enum FieldOptionStatus
{
    Active = 0,
    Deactivated = 1,
    Deleted = 2,
}
```

- [ ] **Step 4: Create `FieldSensitivity.cs`**

```csharp
namespace CustomFields.Domain.Enums;

/// <summary>
/// Data-classification flag on a FieldDefinition, carried forward from the
/// design spec's Wave 1 domain model (§4.1: FieldDefinition gains "Status,
/// RowVersion, Sensitivity, IsSearchable, IsExportable"). Not yet enforced by
/// any masking, encryption, or export-exclusion logic in this wave -- this
/// is a landing column only. Enforcement (masking on read, exclusion from
/// export per capability C08) is later-wave work; adding the column now
/// avoids a second migration once that enforcement lands.
/// </summary>
public enum FieldSensitivity
{
    None = 0,
    Internal = 1,
    Confidential = 2,
    Restricted = 3,
}
```

- [ ] **Step 5: Create `FieldVisibilityRuleType.cs`**

```csharp
namespace CustomFields.Domain.Enums;

/// <summary>
/// Discriminates what a FieldVisibilityRule's ExpressionJson actually
/// expresses. Minimal 3-value set for this wave's landing schema -- the real
/// rule DSL (what ExpressionJson's shape is per RuleType, how rules combine
/// when a field has more than one, how Priority breaks ties) is Wave 5
/// admin-surface design work, not yet specified. This wave only creates the
/// table and this enum so the shape exists for that later design to fill in.
/// </summary>
public enum FieldVisibilityRuleType
{
    Permission = 0,
    Role = 1,
    Context = 2,
}
```

- [ ] **Step 6: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 7: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Enums/FieldDefinitionStatus.cs \
        src/Modules/CustomFields/CustomFields.Domain/Enums/FieldVersionStatus.cs \
        src/Modules/CustomFields/CustomFields.Domain/Enums/FieldOptionStatus.cs \
        src/Modules/CustomFields/CustomFields.Domain/Enums/FieldSensitivity.cs \
        src/Modules/CustomFields/CustomFields.Domain/Enums/FieldVisibilityRuleType.cs
git commit -m "feat: add Wave 1 lifecycle/classification/rule-type enums

Landing enums for the blueprint's 9-entity model (design spec §8,
Wave 1 Step 1.1 Expand). Nothing references these yet -- entities in
subsequent tasks are the first consumers."
```

---

### Task 2: `FieldGroup` entity + EF configuration

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Entities/FieldGroup.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldGroupConfiguration.cs`

**Interfaces:**
- Consumes: nothing new from Task 1 (standalone entity).
- Produces: `FieldGroup : AuditableEntity<Guid>, ITenantAwareEntity` with `Id, TenantId, EntityTypeKey, LabelEn, LabelAr, SortOrder, ConcurrencyStamp` — Task 3 (`FieldDefinition.FieldGroupId`) references `FieldGroup.Id`.

- [ ] **Step 1: Create the entity**

```csharp
using Core.Domain.Abstractions;
using Core.Domain.Primitives;

namespace CustomFields.Domain.Entities;

/// <summary>
/// Ordered UI grouping of field definitions for one entity type -- e.g. a
/// "Contact Details" group and a "Compliance" group on the same Person form.
/// Purely a display/ordering concern: grouping a field is optional
/// (FieldDefinition.FieldGroupId is nullable) and has no effect on
/// validation, storage, or the values API. This wave (design spec §8, Step
/// 1.1 Expand) creates this table and the optional FK from FieldDefinition
/// so a later wave (the Field Groups & Layout admin page, design spec §7)
/// doesn't need its own migration -- nothing reads or writes FieldGroup rows
/// yet.
/// </summary>
public class FieldGroup : AuditableEntity<Guid>, ITenantAwareEntity
{
    /// <summary>Null = platform/global group inherited by every tenant, same convention as CustomField.TenantId.</summary>
    public Guid? TenantId { get; set; }

    /// <summary>Which entity type this group applies to, e.g. "party.person". Same registry as CustomField.EntityTypeKey.</summary>
    public string EntityTypeKey { get; set; } = null!;

    public string LabelEn { get; set; } = null!;
    public string? LabelAr { get; set; }

    public int SortOrder { get; set; }

    /// <summary>
    /// App-managed optimistic concurrency token, regenerated on every write
    /// by whichever later-wave command handler mutates this row. Guid, not
    /// [Timestamp]/byte[] -- see this plan's Global Constraints for why.
    /// </summary>
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();
}
```

- [ ] **Step 2: Create the EF configuration**

```csharp
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public sealed class FieldGroupConfiguration : IEntityTypeConfiguration<FieldGroup>
{
    public void Configure(EntityTypeBuilder<FieldGroup> builder)
    {
        builder.HasKey(g => g.Id);

        builder.Property(g => g.EntityTypeKey).IsRequired().HasMaxLength(100);
        builder.Property(g => g.LabelEn).IsRequired().HasMaxLength(200);
        builder.Property(g => g.LabelAr).HasMaxLength(200);

        builder.Property(g => g.ConcurrencyStamp).IsConcurrencyToken();

        // Global tenant filter runs on every read -- same convention as CustomFieldConfiguration.
        builder.HasIndex(g => g.TenantId);
        builder.HasIndex(g => new { g.TenantId, g.EntityTypeKey });
    }
}
```

- [ ] **Step 3: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors. (The DbContext hasn't been wired yet — Task 8 — so this is a standalone-compile check only; EF won't discover this configuration until then.)

- [ ] **Step 4: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Entities/FieldGroup.cs \
        src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldGroupConfiguration.cs
git commit -m "feat: add FieldGroup entity and EF configuration

Blueprint entity #4 (design spec §8, Wave 1 Step 1.1 Expand). Not yet
wired into CustomFieldsDbContext -- Task 8 adds the DbSet and
generates the migration once all 7 entities exist."
```

---

### Task 3: `FieldDefinition` entity + EF configuration

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Entities/FieldDefinition.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldDefinitionConfiguration.cs`

**Interfaces:**
- Consumes: `FieldGroup` (Task 2) — `FieldDefinition.FieldGroupId` is an optional FK to it. `FieldDefinitionStatus`, `FieldSensitivity` (Task 1).
- Produces: `FieldDefinition : AuditableEntity<Guid>, ITenantAwareEntity` with `Id, TenantId, EntityTypeKey, StableKey, LabelEn, LabelAr, IsRequired, IsSearchable, IsExportable, Sensitivity, SortOrder, FieldGroupId, Status, CurrentVersionNumber, ConcurrencyStamp, CorrelationId` — Task 4 (`FieldVersion.FieldDefinitionId`) and Task 6 (`EntityFieldValue.FieldDefinitionId`) reference `FieldDefinition.Id`.

- [ ] **Step 1: Create the entity**

```csharp
using Core.Domain.Abstractions;
using Core.Domain.Primitives;
using CustomFields.Domain.Enums;

namespace CustomFields.Domain.Entities;

/// <summary>
/// Tenant field identity -- the "what field is this" record, distinct from
/// FieldVersion (the "what does it validate/render as, at this point in
/// time" record). Mirrors SCRIPE_Ultimate_Master_Blueprint.md Appendix
/// A.12.2's FieldDefinition contract. This is the Wave 1 (design spec §8,
/// Step 1.1 Expand) landing table: created alongside the existing CustomField
/// table, nothing reads or writes it yet -- CustomField remains the live
/// definition table until a later wave's Backfill/Dual-write/Cutover/Contract
/// steps retire it.
/// </summary>
public class FieldDefinition : AuditableEntity<Guid>, ITenantAwareEntity
{
    /// <summary>Null = platform/global definition inherited by every tenant, same convention as CustomField.TenantId.</summary>
    public Guid? TenantId { get; set; }

    /// <summary>Which entity type this field extends, e.g. "party.person". Same registry as CustomField.EntityTypeKey.</summary>
    public string EntityTypeKey { get; set; } = null!;

    /// <summary>Machine-readable identifier, unique within (TenantId, EntityTypeKey). Same role as CustomField.Key, renamed to match the blueprint's own field name.</summary>
    public string StableKey { get; set; } = null!;

    public string LabelEn { get; set; } = null!;
    public string? LabelAr { get; set; }

    public bool IsRequired { get; set; }

    /// <summary>Whether values of this field participate in search/filter (design spec §8, capability C06). Not yet enforced -- landing column only.</summary>
    public bool IsSearchable { get; set; }

    /// <summary>Whether values of this field are included in export (design spec §8, capability C08). Not yet enforced -- landing column only.</summary>
    public bool IsExportable { get; set; }

    public FieldSensitivity Sensitivity { get; set; } = FieldSensitivity.None;

    public int SortOrder { get; set; }

    /// <summary>Optional UI grouping. Null = ungrouped. See FieldGroup's own doc comment.</summary>
    public Guid? FieldGroupId { get; set; }

    /// <summary>
    /// Denormalized "current" lifecycle pointer -- the authoritative state
    /// lives per-version on FieldVersion.Status. See FieldDefinitionStatus's
    /// doc comment for the transition rule.
    /// </summary>
    public FieldDefinitionStatus Status { get; set; } = FieldDefinitionStatus.Draft;

    /// <summary>
    /// The VersionNumber of this definition's current (most recently
    /// published) FieldVersion. 0 = no version has ever been published yet.
    /// Same "counter on the parent" shape as
    /// Entitlements.Domain.Entities.TenantPlan.CurrentVersion.
    /// </summary>
    public int CurrentVersionNumber { get; set; }

    /// <summary>App-managed optimistic concurrency token -- see this plan's Global Constraints for why this is a Guid, not a byte[] RowVersion.</summary>
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();

    /// <summary>
    /// Populated from Core.Application.Abstractions.IHttpContextInfo.CorrelationId
    /// at command-handler time (same source AuditService uses for AuditLog
    /// rows) -- not written by anything in this wave, since no handler
    /// targets this table yet. Present now so the column exists when a later
    /// wave's handler starts populating it.
    /// </summary>
    public string? CorrelationId { get; set; }
}
```

- [ ] **Step 2: Create the EF configuration**

```csharp
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public sealed class FieldDefinitionConfiguration : IEntityTypeConfiguration<FieldDefinition>
{
    public void Configure(EntityTypeBuilder<FieldDefinition> builder)
    {
        builder.HasKey(d => d.Id);

        builder.Property(d => d.EntityTypeKey).IsRequired().HasMaxLength(100);
        builder.Property(d => d.StableKey).IsRequired().HasMaxLength(100);
        builder.Property(d => d.LabelEn).IsRequired().HasMaxLength(200);
        builder.Property(d => d.LabelAr).HasMaxLength(200);
        builder.Property(d => d.Status).IsRequired();
        builder.Property(d => d.Sensitivity).IsRequired();
        builder.Property(d => d.CorrelationId).HasMaxLength(100);

        builder.Property(d => d.ConcurrencyStamp).IsConcurrencyToken();

        // Optional grouping: a deleted/missing group just leaves the field
        // ungrouped, never blocks or cascades -- see FieldGroup's doc comment.
        builder.HasOne<FieldGroup>()
            .WithMany()
            .HasForeignKey(d => d.FieldGroupId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(d => d.TenantId);

        // Same composite-unique shape as CustomFieldConfiguration's
        // (TenantId, EntityTypeKey, Key) index -- StableKey is this table's
        // equivalent of CustomField.Key.
        builder.HasIndex(d => new { d.TenantId, d.EntityTypeKey, d.StableKey }).IsUnique();
    }
}
```

- [ ] **Step 3: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Entities/FieldDefinition.cs \
        src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldDefinitionConfiguration.cs
git commit -m "feat: add FieldDefinition entity and EF configuration

Blueprint entity #2 (design spec §8, Wave 1 Step 1.1 Expand). The
eventual replacement for CustomField -- not wired into
CustomFieldsDbContext yet, Task 8 does that once all 7 entities exist."
```

---

### Task 4: `FieldVersion` entity + EF configuration

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Entities/FieldVersion.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldVersionConfiguration.cs`

**Interfaces:**
- Consumes: `FieldDefinition` (Task 3) — `FieldVersion.FieldDefinitionId` is a required FK to it. `FieldVersionStatus` (Task 1). `CustomFieldValueType` (existing enum, unchanged — `src/Modules/CustomFields/CustomFields.Domain/Enums/CustomFieldValueType.cs`, members `Text=0,Number=1,Boolean=2,Date=3,Select=4`).
- Produces: `FieldVersion : AuditableEntity<Guid>, ITenantAwareEntity` with `Id, TenantId, FieldDefinitionId, FieldDefinitionNavigation, VersionNumber, ValueType, ConfigJson, PlaceholderEn, PlaceholderAr, Status, EffectiveFromUtc, EffectiveToUtc, PublishedAtUtc, PublishedBy, ConcurrencyStamp, CorrelationId` — Task 5 (`FieldOption.FieldVersionId`, `FieldVisibilityRule.FieldVersionId`) and Task 6 (`EntityFieldValue.FieldVersionId`) reference `FieldVersion.Id`.

- [ ] **Step 1: Create the entity**

```csharp
using Core.Domain.Abstractions;
using Core.Domain.Primitives;
using CustomFields.Domain.Enums;

namespace CustomFields.Domain.Entities;

/// <summary>
/// Immutable schema/version snapshot, child of one FieldDefinition. Carries
/// everything that can change over a field's lifetime without disturbing
/// historical values captured under an earlier version: ValueType, per-type
/// config, options reference, placeholders, effective dates. Mirrors
/// SCRIPE_Ultimate_Master_Blueprint.md Appendix A.12's FieldVersion contract
/// and copies the "mutable parent + immutable versioned children, exactly
/// one Published at a time" shape already proven in this codebase by
/// Entitlements.Domain.Entities.TenantPlan / TenantPlanVersion. This wave
/// (design spec §8, Step 1.1 Expand) creates this table only -- nothing
/// reads or writes it yet.
/// </summary>
public class FieldVersion : AuditableEntity<Guid>, ITenantAwareEntity
{
    /// <summary>Denormalized from the parent FieldDefinition, same "single-table index seek" reasoning as CustomFieldValue.EntityTypeKey.</summary>
    public Guid? TenantId { get; set; }

    /// <summary>Same module and DbContext as FieldDefinition, so a real FK is legal here (contrast with the no-cross-module-FK rule).</summary>
    public Guid FieldDefinitionId { get; set; }
    public FieldDefinition FieldDefinitionNavigation { get; set; } = null!;

    /// <summary>1-based, immutable once this version is Published. Unique per FieldDefinitionId.</summary>
    public int VersionNumber { get; set; }

    /// <summary>
    /// Reuses the existing CustomFieldValueType enum unchanged -- this wave
    /// does not add new value types (that's Wave 3); it only moves the
    /// existing 5 onto the new versioned schema shape.
    /// </summary>
    public CustomFieldValueType ValueType { get; set; }

    /// <summary>
    /// Per-type configuration blob (design spec §1 decision D2: "Per-type
    /// configuration is tenant-owned and validated against a code-owned JSON
    /// Schema per type"). Unbounded text (no MaxLength) since real-world
    /// config size isn't known yet -- deliberately not typed as jsonb/CLOB
    /// to stay provider-portable as a plain string, matching every other
    /// text column in this module. Not validated against anything in this
    /// wave -- that schema-validation machinery is Wave 2.
    /// </summary>
    public string? ConfigJson { get; set; }

    public string? PlaceholderEn { get; set; }
    public string? PlaceholderAr { get; set; }

    /// <summary>See FieldVersionStatus's doc comment for the transition rule and the "only one Published" invariant.</summary>
    public FieldVersionStatus Status { get; set; } = FieldVersionStatus.Draft;

    public DateTime? EffectiveFromUtc { get; set; }
    public DateTime? EffectiveToUtc { get; set; }

    public DateTime? PublishedAtUtc { get; set; }
    public Guid? PublishedBy { get; set; }

    /// <summary>App-managed optimistic concurrency token -- see this plan's Global Constraints for why this is a Guid, not a byte[] RowVersion.</summary>
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();

    /// <summary>See FieldDefinition.CorrelationId's doc comment.</summary>
    public string? CorrelationId { get; set; }
}
```

- [ ] **Step 2: Create the EF configuration**

```csharp
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public sealed class FieldVersionConfiguration : IEntityTypeConfiguration<FieldVersion>
{
    public void Configure(EntityTypeBuilder<FieldVersion> builder)
    {
        builder.HasKey(v => v.Id);

        builder.Property(v => v.ValueType).IsRequired();
        builder.Property(v => v.Status).IsRequired();
        builder.Property(v => v.PlaceholderEn).HasMaxLength(200);
        builder.Property(v => v.PlaceholderAr).HasMaxLength(200);
        builder.Property(v => v.CorrelationId).HasMaxLength(100);
        // ConfigJson deliberately has no HasMaxLength -- unbounded text
        // (nvarchar(max)/text/CLOB per provider), same reasoning as the
        // entity's own doc comment.

        builder.Property(v => v.ConcurrencyStamp).IsConcurrencyToken();

        // Same module and DbContext, so a real FK is legal here -- same
        // Cascade convention as CustomFieldValueConfiguration's FK to CustomField.
        builder.HasOne(v => v.FieldDefinitionNavigation)
            .WithMany()
            .HasForeignKey(v => v.FieldDefinitionId)
            .OnDelete(DeleteBehavior.Cascade)
            .IsRequired();

        builder.HasIndex(v => v.TenantId);
        builder.HasIndex(v => new { v.FieldDefinitionId, v.VersionNumber }).IsUnique();
        // Supports "get the currently Published version for this definition" lookups.
        builder.HasIndex(v => new { v.FieldDefinitionId, v.Status });
    }
}
```

- [ ] **Step 3: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Entities/FieldVersion.cs \
        src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldVersionConfiguration.cs
git commit -m "feat: add FieldVersion entity and EF configuration

Blueprint entity #3 (design spec §8, Wave 1 Step 1.1 Expand). Copies
the TenantPlan/TenantPlanVersion 'immutable versioned child, only one
Published at a time' shape. Not wired into CustomFieldsDbContext yet."
```

---

### Task 5: `FieldOption` + `FieldVisibilityRule` entities + EF configurations

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Entities/FieldOption.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldOptionConfiguration.cs`
- Create: `src/Modules/CustomFields/CustomFields.Domain/Entities/FieldVisibilityRule.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldVisibilityRuleConfiguration.cs`

**Interfaces:**
- Consumes: `FieldVersion` (Task 4) — both entities have a required FK to it. `FieldOptionStatus`, `FieldVisibilityRuleType` (Task 1).
- Produces: `FieldOption : AuditableEntity<Guid>, ITenantAwareEntity` with `Id, TenantId, FieldVersionId, FieldVersionNavigation, Key, LabelEn, LabelAr, Color, IconKey, SortOrder, Status, ConcurrencyStamp` — Task 6 (`EntityFieldValue.ValueOptionId`) references `FieldOption.Id`. `FieldVisibilityRule : AuditableEntity<Guid>, ITenantAwareEntity` with `Id, TenantId, FieldVersionId, FieldVersionNavigation, RuleType, ExpressionJson, Priority, ConcurrencyStamp` — no later task in this plan references it further.

Both entities depend only on Task 4 and are independent of each other — implement in either order within this task.

- [ ] **Step 1: Create the `FieldOption` entity**

```csharp
using Core.Domain.Abstractions;
using Core.Domain.Primitives;
using CustomFields.Domain.Enums;

namespace CustomFields.Domain.Entities;

/// <summary>
/// One option in a Select/MultiSelect FieldVersion's option list, replacing
/// the current flat newline-delimited CustomField.Options string (design
/// spec §1 decision D5: "Options are {id, labelEn, labelAr, color, order,
/// status} and values store the option id" -- the single clearest
/// anti-pattern the design survey found: storing by label, not id, is the
/// one thing that breaks rename-without-data-loss). This wave (design spec
/// §8, Step 1.1 Expand) creates this table only -- nothing reads or writes
/// it yet; CustomField.Options remains the live storage until a later
/// wave's Backfill step parses it into rows here.
/// </summary>
public class FieldOption : AuditableEntity<Guid>, ITenantAwareEntity
{
    /// <summary>Denormalized from the parent FieldVersion, same reasoning as FieldVersion.TenantId.</summary>
    public Guid? TenantId { get; set; }

    /// <summary>Same module and DbContext, so a real FK is legal here.</summary>
    public Guid FieldVersionId { get; set; }
    public FieldVersion FieldVersionNavigation { get; set; } = null!;

    /// <summary>Machine key, immutable, unique per FieldVersionId. What EntityFieldValue.ValueOptionId actually points at.</summary>
    public string Key { get; set; } = null!;

    public string LabelEn { get; set; } = null!;
    public string? LabelAr { get; set; }

    /// <summary>Palette token. Decorative only (design spec §5.2: "Option color is decoration, never meaning" -- WCAG 1.4.1).</summary>
    public string? Color { get; set; }

    /// <summary>Icon reference -- this is how flags work for a country/currency Option Set (design spec §4.3 Tier D: countries are a Select bound to a platform option set, not a standalone value type).</summary>
    public string? IconKey { get; set; }

    public int SortOrder { get; set; }

    /// <summary>See FieldOptionStatus's doc comment for the three-state lifecycle.</summary>
    public FieldOptionStatus Status { get; set; } = FieldOptionStatus.Active;

    /// <summary>App-managed optimistic concurrency token -- see this plan's Global Constraints for why this is a Guid, not a byte[] RowVersion.</summary>
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();
}
```

- [ ] **Step 2: Create the `FieldOption` EF configuration**

```csharp
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public sealed class FieldOptionConfiguration : IEntityTypeConfiguration<FieldOption>
{
    public void Configure(EntityTypeBuilder<FieldOption> builder)
    {
        builder.HasKey(o => o.Id);

        builder.Property(o => o.Key).IsRequired().HasMaxLength(100);
        builder.Property(o => o.LabelEn).IsRequired().HasMaxLength(200);
        builder.Property(o => o.LabelAr).HasMaxLength(200);
        builder.Property(o => o.Color).HasMaxLength(50);
        builder.Property(o => o.IconKey).HasMaxLength(100);
        builder.Property(o => o.Status).IsRequired();

        builder.Property(o => o.ConcurrencyStamp).IsConcurrencyToken();

        builder.HasOne(o => o.FieldVersionNavigation)
            .WithMany()
            .HasForeignKey(o => o.FieldVersionId)
            .OnDelete(DeleteBehavior.Cascade)
            .IsRequired();

        builder.HasIndex(o => o.TenantId);
        builder.HasIndex(o => new { o.FieldVersionId, o.Key }).IsUnique();
    }
}
```

- [ ] **Step 3: Create the `FieldVisibilityRule` entity**

```csharp
using Core.Domain.Abstractions;
using Core.Domain.Primitives;
using CustomFields.Domain.Enums;

namespace CustomFields.Domain.Entities;

/// <summary>
/// Role/permission/context-based visibility rule for one FieldVersion's
/// rendering (SCRIPE_Ultimate_Master_Blueprint.md Appendix A.12's
/// FieldVisibilityRule contract: "Rule type, expression contract,
/// priority"). This wave (design spec §8, Step 1.1 Expand) creates this
/// table only -- the real rule DSL (what ExpressionJson contains per
/// RuleType, how multiple rules on one FieldVersion combine, what Priority
/// breaks ties on) is Wave 5 admin-surface design work not yet specified.
/// Nothing reads or writes this table in this wave; every field is
/// unconditionally visible until a later wave's visibility-rule evaluator
/// exists.
/// </summary>
public class FieldVisibilityRule : AuditableEntity<Guid>, ITenantAwareEntity
{
    /// <summary>Denormalized from the parent FieldVersion, same reasoning as FieldVersion.TenantId.</summary>
    public Guid? TenantId { get; set; }

    /// <summary>Same module and DbContext, so a real FK is legal here.</summary>
    public Guid FieldVersionId { get; set; }
    public FieldVersion FieldVersionNavigation { get; set; } = null!;

    public FieldVisibilityRuleType RuleType { get; set; }

    /// <summary>The rule payload. Shape is per-RuleType and not yet defined -- see the class doc comment. Unbounded text, same reasoning as FieldVersion.ConfigJson.</summary>
    public string ExpressionJson { get; set; } = null!;

    /// <summary>Evaluation order when a FieldVersion has more than one rule. Combination semantics not yet defined (Wave 5).</summary>
    public int Priority { get; set; }

    /// <summary>App-managed optimistic concurrency token -- see this plan's Global Constraints for why this is a Guid, not a byte[] RowVersion.</summary>
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();
}
```

- [ ] **Step 4: Create the `FieldVisibilityRule` EF configuration**

```csharp
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public sealed class FieldVisibilityRuleConfiguration : IEntityTypeConfiguration<FieldVisibilityRule>
{
    public void Configure(EntityTypeBuilder<FieldVisibilityRule> builder)
    {
        builder.HasKey(r => r.Id);

        builder.Property(r => r.RuleType).IsRequired();
        builder.Property(r => r.ExpressionJson).IsRequired();
        // Deliberately no HasMaxLength on ExpressionJson -- unbounded text, same reasoning as FieldVersion.ConfigJson.

        builder.Property(r => r.ConcurrencyStamp).IsConcurrencyToken();

        builder.HasOne(r => r.FieldVersionNavigation)
            .WithMany()
            .HasForeignKey(r => r.FieldVersionId)
            .OnDelete(DeleteBehavior.Cascade)
            .IsRequired();

        builder.HasIndex(r => r.TenantId);
        builder.HasIndex(r => new { r.FieldVersionId, r.Priority });
    }
}
```

- [ ] **Step 5: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 6: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Entities/FieldOption.cs \
        src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldOptionConfiguration.cs \
        src/Modules/CustomFields/CustomFields.Domain/Entities/FieldVisibilityRule.cs \
        src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/FieldVisibilityRuleConfiguration.cs
git commit -m "feat: add FieldOption and FieldVisibilityRule entities and EF configurations

Blueprint entities #4 and #6 (design spec §8, Wave 1 Step 1.1
Expand). FieldOption replaces CustomField.Options' flat string with
stable ids per design spec §1 decision D5. Neither wired into
CustomFieldsDbContext yet."
```

---

### Task 6: `EntityFieldValue` entity + EF configuration

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Entities/EntityFieldValue.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/EntityFieldValueConfiguration.cs`

**Interfaces:**
- Consumes: `FieldDefinition` (Task 3), `FieldVersion` (Task 4), `FieldOption` (Task 5) — three FKs.
- Produces: `EntityFieldValue : AuditableEntity<Guid>, ITenantAwareEntity` with `Id, TenantId, EntityTypeKey, OwnerEntityId, FieldDefinitionId, FieldDefinitionNavigation, FieldVersionId, FieldVersionNavigation, ValueText, ValueNumber, ValueBoolean, ValueDate, ValueOptionId, ValueOptionNavigation, ConcurrencyStamp` — no later task in this plan references it further.

- [ ] **Step 1: Create the entity**

```csharp
using Core.Domain.Abstractions;
using Core.Domain.Primitives;

namespace CustomFields.Domain.Entities;

/// <summary>
/// Typed value linked by stable entity reference (SCRIPE_Ultimate_Master_Blueprint.md
/// Appendix A.12's EntityFieldValue contract), the eventual replacement for
/// CustomFieldValue. Same storage shape as CustomFieldValue (four typed
/// columns, one populated per row, cleared-not-deleted on clear) plus two
/// additions: FieldVersionId (so a historical value stays interpretable
/// against the exact schema it was captured under, per the design spec's
/// domain invariant "Published field versions remain interpretable for
/// historical values") and ValueOptionId (design spec §1 decision D5: a
/// Select value stores the FieldOption's id, not its display label). This
/// wave (design spec §8, Step 1.1 Expand) creates this table only --
/// nothing reads or writes it yet; CustomFieldValue remains the live
/// values table until a later wave's Backfill/Dual-write/Cutover/Contract
/// steps retire it.
/// </summary>
public class EntityFieldValue : AuditableEntity<Guid>, ITenantAwareEntity
{
    public Guid? TenantId { get; set; }

    /// <summary>Denormalized from the definition, same "single-table index seek" reasoning as CustomFieldValue.EntityTypeKey.</summary>
    public string EntityTypeKey { get; set; } = null!;

    /// <summary>Id of the host record in its own module. No cross-module FK -- same convention as CustomFieldValue.OwnerEntityId.</summary>
    public Guid OwnerEntityId { get; set; }

    /// <summary>Same module and DbContext, so a real FK is legal here.</summary>
    public Guid FieldDefinitionId { get; set; }
    public FieldDefinition FieldDefinitionNavigation { get; set; } = null!;

    /// <summary>Which schema version this value was captured under. Same module and DbContext, so a real FK is legal here.</summary>
    public Guid FieldVersionId { get; set; }
    public FieldVersion FieldVersionNavigation { get; set; } = null!;

    /// <summary>Exactly one Value* column is populated per row, chosen by FieldVersion.ValueType -- same convention as CustomFieldValue.</summary>
    public string? ValueText { get; set; }
    public decimal? ValueNumber { get; set; }
    public bool? ValueBoolean { get; set; }
    public DateTime? ValueDate { get; set; }

    /// <summary>Populated for a Select value instead of ValueText, per design spec §1 decision D5. Same module and DbContext, so a real FK is legal here.</summary>
    public Guid? ValueOptionId { get; set; }
    public FieldOption? ValueOptionNavigation { get; set; }

    /// <summary>App-managed optimistic concurrency token -- see this plan's Global Constraints for why this is a Guid, not a byte[] RowVersion.</summary>
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();
}
```

- [ ] **Step 2: Create the EF configuration**

```csharp
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public sealed class EntityFieldValueConfiguration : IEntityTypeConfiguration<EntityFieldValue>
{
    public void Configure(EntityTypeBuilder<EntityFieldValue> builder)
    {
        builder.HasKey(v => v.Id);

        builder.Property(v => v.EntityTypeKey).IsRequired().HasMaxLength(100);
        // Same width as CustomFieldValueConfiguration's ValueText -- already
        // proven on all three providers by an existing shipped migration.
        builder.Property(v => v.ValueText).HasMaxLength(4000);
        // Explicit precision: SqlServer/PostgreSql/Oracle default differently.
        builder.Property(v => v.ValueNumber).HasPrecision(18, 6);

        builder.Property(v => v.ConcurrencyStamp).IsConcurrencyToken();

        // Same module and DbContext, so real FKs are legal here -- same
        // Cascade convention as CustomFieldValueConfiguration's FK to
        // CustomField (a value row is retired when its defining schema is
        // hard-deleted by the soft-delete cleanup job).
        builder.HasOne(v => v.FieldDefinitionNavigation)
            .WithMany()
            .HasForeignKey(v => v.FieldDefinitionId)
            .OnDelete(DeleteBehavior.Cascade)
            .IsRequired();

        builder.HasOne(v => v.FieldVersionNavigation)
            .WithMany()
            .HasForeignKey(v => v.FieldVersionId)
            .OnDelete(DeleteBehavior.Cascade)
            .IsRequired();

        // A deleted option nulls out the reference on stored values rather
        // than destroying value history -- matches design spec §4.4's
        // "deactivate, don't delete, an option that's in use" philosophy.
        builder.HasOne(v => v.ValueOptionNavigation)
            .WithMany()
            .HasForeignKey(v => v.ValueOptionId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(v => v.TenantId);
        // Supports cascade-purge / is-this-definition-in-use checks, same
        // reasoning as CustomFieldValueConfiguration's non-unique CustomFieldId index.
        builder.HasIndex(v => v.FieldDefinitionId);
        builder.HasIndex(v => v.FieldVersionId);
        builder.HasIndex(v => v.ValueOptionId);
        // One row per (tenant, entity type, owner record, field definition) --
        // same shape as CustomFieldValueConfiguration's composite unique index.
        builder.HasIndex(v => new { v.TenantId, v.EntityTypeKey, v.OwnerEntityId, v.FieldDefinitionId }).IsUnique();
    }
}
```

- [ ] **Step 3: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Entities/EntityFieldValue.cs \
        src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/EntityFieldValueConfiguration.cs
git commit -m "feat: add EntityFieldValue entity and EF configuration

Blueprint entity #7 (design spec §8, Wave 1 Step 1.1 Expand). The
eventual replacement for CustomFieldValue, adding FieldVersionId (so
historical values stay interpretable against their captured schema)
and ValueOptionId (Select-by-id per decision D5). Not wired into
CustomFieldsDbContext yet."
```

---

### Task 7: `ExtensibleEntityType` entity + EF configuration

**Files:**
- Create: `src/Modules/CustomFields/CustomFields.Domain/Entities/ExtensibleEntityType.cs`
- Create: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/ExtensibleEntityTypeConfiguration.cs`

**Interfaces:**
- Consumes: nothing new (standalone entity, deliberately NOT `ITenantAwareEntity`).
- Produces: `ExtensibleEntityType : AuditableEntity<Guid>` with `Id, Key, OwningModule, DisplayNameEn, DisplayNameAr, PermissionResource, HasFrontendScreen, ConcurrencyStamp` — no later task in this plan references it further.

- [ ] **Step 1: Create the entity**

```csharp
using Core.Domain.Primitives;

namespace CustomFields.Domain.Entities;

/// <summary>
/// Registered target contract (SCRIPE_Ultimate_Master_Blueprint.md Appendix
/// A.12.1's ExtensibleEntityType contract) -- the eventual persisted
/// replacement for the in-memory-only IEntityTypeRegistry (55 keys from 13
/// IEntityTypeCatalog implementations, populated once at startup, never
/// durable). Deliberately NOT ITenantAwareEntity: entity-type registration
/// is a platform-level catalog fact ("does hrms.staff-member exist as an
/// extensible entity type at all"), not tenant-owned data -- matches
/// IEntityTypeRegistry's own global, non-tenant-scoped nature. This wave
/// (design spec §8, Step 1.1 Expand) creates this table only, with the
/// exact shape of the in-memory Core.Application.Abstractions.EntityTypeItem
/// record (Key, OwningModule, DisplayNameEn, DisplayNameAr,
/// PermissionResource, HasFrontendScreen) so a later wave's cutover is a
/// straightforward 1:1 mapping -- but nothing populates or reads this table
/// in this wave; IEntityTypeRegistry stays the live, in-memory source of
/// truth. Touching the 13 IEntityTypeCatalog call sites to populate this
/// table is explicitly out of scope for this wave (13-module blast radius;
/// deferred to the wave that actually cuts over to it).
/// </summary>
public class ExtensibleEntityType : AuditableEntity<Guid>
{
    /// <summary>Stable key, e.g. "party.person". Unique across the whole platform (not per-tenant).</summary>
    public string Key { get; set; } = null!;

    public string OwningModule { get; set; } = null!;

    public string DisplayNameEn { get; set; } = null!;
    public string DisplayNameAr { get; set; } = null!;

    /// <summary>Permission resource this entity type's values are gated on, e.g. "party-people". Matches EntityTypeItem.PermissionResource.</summary>
    public string PermissionResource { get; set; } = null!;

    /// <summary>Whether any frontend screen currently renders this entity type's custom fields. Matches EntityTypeItem.HasFrontendScreen.</summary>
    public bool HasFrontendScreen { get; set; } = true;

    /// <summary>App-managed optimistic concurrency token -- see this plan's Global Constraints for why this is a Guid, not a byte[] RowVersion.</summary>
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();
}
```

- [ ] **Step 2: Create the EF configuration**

```csharp
using CustomFields.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CustomFields.Infrastructure.Persistence.Configurations;

public sealed class ExtensibleEntityTypeConfiguration : IEntityTypeConfiguration<ExtensibleEntityType>
{
    public void Configure(EntityTypeBuilder<ExtensibleEntityType> builder)
    {
        builder.HasKey(t => t.Id);

        builder.Property(t => t.Key).IsRequired().HasMaxLength(100);
        builder.Property(t => t.OwningModule).IsRequired().HasMaxLength(100);
        builder.Property(t => t.DisplayNameEn).IsRequired().HasMaxLength(200);
        builder.Property(t => t.DisplayNameAr).IsRequired().HasMaxLength(200);
        builder.Property(t => t.PermissionResource).IsRequired().HasMaxLength(100);

        builder.Property(t => t.ConcurrencyStamp).IsConcurrencyToken();

        // No tenant filter: this entity is deliberately not ITenantAwareEntity
        // (platform-level catalog, not tenant-owned data) -- see the entity's
        // own doc comment.
        builder.HasIndex(t => t.Key).IsUnique();
    }
}
```

- [ ] **Step 3: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/Modules/CustomFields/CustomFields.Domain/Entities/ExtensibleEntityType.cs \
        src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/Configurations/ExtensibleEntityTypeConfiguration.cs
git commit -m "feat: add ExtensibleEntityType entity and EF configuration

Blueprint entity #1 (design spec §8, Wave 1 Step 1.1 Expand). Landing
table shaped to match the in-memory EntityTypeItem record for a
future 1:1 cutover -- IEntityTypeRegistry remains the live source of
truth; the 13 IEntityTypeCatalog implementations are untouched."
```

---

### Task 8: Wire the DbContext, generate and verify the migration, confirm zero regression

**Files:**
- Modify: `src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs`
- Generated (by the `scripe db add-migration` command, not hand-authored): 3 new migration file pairs (`.cs` + `.Designer.cs`) plus 3 updated `*ModelSnapshot.cs` files under `src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/{SqlServer,PostgreSql,Oracle}/`

**Interfaces:**
- Consumes: all 7 entities from Tasks 2-7.
- Produces: `CustomFieldsDbContext.FieldDefinitions`, `.FieldVersions`, `.FieldOptions`, `.FieldGroups`, `.FieldVisibilityRules`, `.EntityFieldValues`, `.ExtensibleEntityTypes` — `DbSet<T>` properties, no other task in this plan consumes them further (a later plan, Step 1.2 Backfill, is the first real reader/writer).

- [ ] **Step 1: Add the 7 new `DbSet` properties**

In `CustomFieldsDbContext.cs`, add these properties immediately after the two existing `DbSet` properties (`CustomFields` and `CustomFieldValues`):

```csharp
    public DbSet<FieldDefinition> FieldDefinitions => Set<FieldDefinition>();
    public DbSet<FieldVersion> FieldVersions => Set<FieldVersion>();
    public DbSet<FieldOption> FieldOptions => Set<FieldOption>();
    public DbSet<FieldGroup> FieldGroups => Set<FieldGroup>();
    public DbSet<FieldVisibilityRule> FieldVisibilityRules => Set<FieldVisibilityRule>();
    public DbSet<EntityFieldValue> EntityFieldValues => Set<EntityFieldValue>();
    public DbSet<ExtensibleEntityType> ExtensibleEntityTypes => Set<ExtensibleEntityType>();
```

Do not change anything else in this file. `OnModelCreating`'s existing `modelBuilder.ApplyConfigurationsFromAssembly(typeof(CustomFieldsDbContext).Assembly)` call already picks up all 7 new `IEntityTypeConfiguration` classes automatically — no explicit registration needed. `ApplyTenantFilters(modelBuilder)` reflects over every entity with a `TenantId` property, so it will automatically apply the tenant filter to `FieldDefinition`, `FieldVersion`, `FieldOption`, `FieldGroup`, `FieldVisibilityRule`, and `EntityFieldValue` (all six implement `ITenantAwareEntity`), and will correctly skip `ExtensibleEntityType` (no `TenantId` property) — this is the intended behavior, not a gap to fix.

- [ ] **Step 2: Verify it compiles**

Run: `scripe build backend`
Expected: 0 errors.

- [ ] **Step 3: Commit the DbContext change**

```bash
git add src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs
git commit -m "feat: wire the 7 new Wave 1 entities into CustomFieldsDbContext

DbSet properties only -- ApplyConfigurationsFromAssembly and
ApplyTenantFilters already pick these up automatically. No migration
in this commit; the next step generates it from this model diff."
```

- [ ] **Step 4: Generate the migration for all 3 providers**

Run from the superproject root (`D:\01_PROJECTS\SCRIPE`):

```bash
scripe db add-migration AddFieldDefinitionVersioningEntities -m CustomFields
```

This generates one migration per provider (SqlServer, Oracle, PostgreSql) in a single command — confirmed against the actual `scripe-cli` source (`SCRIPE-Dev-Tools/scripe-cli/src/commands/db.ts`): it runs `dotnet ef migrations add AddFieldDefinitionVersioningEntities --project src/Modules/CustomFields/CustomFields.Infrastructure --startup-project <Host/API dir> --context {Provider}CustomFieldsDbContext --output-dir Migrations/{Provider}` once per provider.

Expected: 6 new files (`.cs` + `.Designer.cs` for each of the 3 providers) plus the 3 `*ModelSnapshot.cs` files updated, all under `src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/{SqlServer,PostgreSql,Oracle}/`.

- [ ] **Step 5: Verify the generated migration's shape**

Open each provider's new migration `.cs` file and confirm:
- 7 new `CreateTable` calls (one per entity: `FieldDefinitions`, `FieldVersions`, `FieldOptions`, `FieldGroups`, `FieldVisibilityRules`, `EntityFieldValues`, `ExtensibleEntityTypes` — or their provider-cased/snake_cased equivalents, e.g. `field_definitions` on PostgreSql, `FIELD_DEFINITIONS` on Oracle).
- `FieldDefinitions` has a unique index on `(TenantId, EntityTypeKey, StableKey)`.
- `FieldVersions` has a unique index on `(FieldDefinitionId, VersionNumber)` and a foreign key to `FieldDefinitions` with cascade delete.
- `FieldOptions` has a unique index on `(FieldVersionId, Key)` and a foreign key to `FieldVersions` with cascade delete.
- `EntityFieldValues` has a unique index on `(TenantId, EntityTypeKey, OwnerEntityId, FieldDefinitionId)`, three foreign keys (`FieldDefinitionId` cascade, `FieldVersionId` cascade, `ValueOptionId` set-null), and `ValueNumber` at precision `(18,6)`.
- `ExtensibleEntityTypes` has a unique index on `Key` alone and **no** `TenantId` column.
- No `DropTable`, `DropColumn`, or `AlterColumn` against `CustomFields` or `CustomFieldValues` anywhere in the migration — this must be purely additive. If you see any of these, stop and report NEEDS_CONTEXT rather than proceeding.

On PostgreSql/Oracle, some generated index names may be truncated with a trailing `~` (PostgreSql's 63-character identifier limit) — this is expected and matches the existing `IX_custom_field_values_tenant_id_entity_type_key_owner_entity_~` precedent from the `AddCustomFieldValues` migration; it is not a defect.

- [ ] **Step 6: Attempt to apply the migration locally**

Run from the superproject root:

```bash
scripe db update -m CustomFields
```

If this succeeds: good, the migration is now applied to your local dev database.

If this fails because no local database connection is configured/reachable in this environment: that is expected and not a task failure — note it in your report and continue to Step 7. The migration's correctness has already been verified structurally in Step 5, and `scripe test backend` in Step 7 runs the full backend test suite (including `API.IntegrationTests`, which spins up its own database) as the real end-to-end verification.

- [ ] **Step 7: Run the full backend test suite**

Run: `scripe test backend`

Expected: every backend test project still passes, with special attention to two things that specifically exercise the surface this task touches:
- `CustomFields.Application.Tests` — all passing, proving none of the 9 existing Commands/Queries/Handlers regressed.
- `API.IntegrationTests`, specifically `TenantQueryFilterTests.cs`'s `TenantFilters_ShouldScopeCustomFieldValueTenantRows` test (and the whole file) — this test directly constructs a `PostgreSqlCustomFieldsDbContext` and seeds `CustomField`/`CustomFieldValue` rows; it must still pass unchanged, proving the new tables/model changes didn't disturb the existing tenant-filter behavior on the tables this test actually touches.

If any test fails, do not proceed — diagnose whether the new model change is the cause (most likely: a naming collision, an unintended cascade path, or the migration failing to apply cleanly against the test database) before continuing.

- [ ] **Step 8: Commit the generated migration**

```bash
git add src/Modules/CustomFields/CustomFields.Infrastructure/Migrations/
git commit -m "feat: generate AddFieldDefinitionVersioningEntities migration for all 3 providers

Purely additive: 7 new tables (FieldDefinition, FieldVersion,
FieldOption, FieldGroup, FieldVisibilityRule, EntityFieldValue,
ExtensibleEntityType), zero changes to the existing CustomFields/
CustomFieldValues tables. scripe test backend green, including
TenantQueryFilterTests.cs unchanged."
```

---

### Task 9: Update the design spec and progress ledger, define the next checkpoint

**Files:**
- Modify: `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` (superproject, not submodule)
- Modify: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (superproject, not submodule)

**Interfaces:** none — documentation only.

- [ ] **Step 1: Mark Wave 1 Step 1.1 (Expand) complete in the design spec**

In `reports/SCRIPE_CustomFields_Value_Type_System_Design.md`, under the §8 Wave 1 section, add a status line after the "1.1 Expand" bullet noting it is complete, with the real commit range from Task 1's first commit through Task 8's migration commit (fill in the actual short SHAs from `git -C SCRIPE-Backend log --oneline` once Tasks 1-8 are done), and explicitly state that Steps 1.2 (Backfill) through 1.5 (Contract) are NOT started — each needs its own plan and checkpoint, per this wave's own "each step ships independently and is reversible" principle.

- [ ] **Step 2: Add a ledger entry**

Follow the exact table format already established in `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s most recent entries (see the "Wave 0" section for the pattern: a `##` heading, a summary blockquote, a `| # | Repo | Commit | Date | Summary | Verification status |` table, a "Range end state" closing line). Add a new `## Wave 1 Step 1.1 — Expand (2026-08-16)` section with one row per commit from Tasks 1-8 (submodule commits inside `SCRIPE-Backend`), plus the corresponding superproject pointer-advance commit. State plainly in the summary that this is the FIRST slice of Wave 1 only, that nothing in production reads the new tables yet, and that Backfill is the next planned slice, not yet scheduled.

- [ ] **Step 3: Commit the superproject documentation**

```bash
cd D:/01_PROJECTS/SCRIPE
git add reports/SCRIPE_CustomFields_Value_Type_System_Design.md reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md SCRIPE-Backend
git commit -m "docs: record Wave 1 Step 1.1 (Expand) complete; advance SCRIPE-Backend pointer

7 new blueprint entities added purely additively -- FieldDefinition,
FieldVersion, FieldOption, FieldGroup, FieldVisibilityRule,
EntityFieldValue, ExtensibleEntityType. Nothing reads them yet.
Backfill (Step 1.2) is the next checkpoint, not started."
```

**Do not start Backfill, Dual-write, Cutover, or Contract in this task or this plan.** Report completion and stop — the next slice needs its own plan once this one's migration has actually landed and been reviewed.
