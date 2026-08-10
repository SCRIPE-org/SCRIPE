# SCRIPE — Custom Fields as a Platform Capability: Design of Record

> **Status:** Approved design, not yet implemented.
> **Date:** 2026-08-10 · **Branch:** `scaling/wave2`
> **Authority:** Subordinate to `AGENTS.md` and the master blueprint stack (`CLAUDE.md` §0).
> **Supersedes:** the two-paragraph scoping note in
> [`guides/workspace_custom_fields_guide.md`](../guides/workspace_custom_fields_guide.md) §"What it would take
> to make this real". That note stays accurate as a *description of the gap*; this document is the design.
> **Mission origin:** [`reports/SCRIPE_CustomFields_NewChat_Handoff_2026-08-10.md`](SCRIPE_CustomFields_NewChat_Handoff_2026-08-10.md) §6.

---

## 1. Problem

Custom Fields is a definitions registry with no consumers. A tenant admin can define
"Shirt Size" against `party.person`, and nothing anywhere in the product will ever render it,
store a value for it, or read it back. There is no value-storage entity, table, endpoint,
command, or query — verified by exhaustive search, not inherited from an older report.

The original framing of this mission was "wire Custom Fields into one consuming module." That
framing was wrong, and the exploration below is why: there is no per-module integration work to
speak of. The correct framing is a **platform capability that every entity-shaped screen inherits**,
plus auto-wiring so modules generated in future get it without a manual step.

## 2. Why this is platform-wide by construction

**The backend is already universal.** One value table keyed by entity-type key + owner record id
serves every module with zero per-module backend code. No product module ever references
CustomFields. This is the same polymorphic-attachment pattern `WorkItem` already uses in production
([`WorkItem.cs:29-37`](../SCRIPE-Backend/src/Modules/WorkManagement/WorkManagement.Domain/Entities/WorkItem.cs)).

**The frontend has a precedent that reduces per-screen cost to one line.** `CrudConfig` already
carries `resource?: string`
([`generic-crud-view.tsx:311-321`](../SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx)) —
an optional string key that drives two cross-cutting behaviours from *inside* the shared engine:
auto-derived permission codes, and column hiding via `useRestrictedFields`. 45 config sites set it.
`entityTypeKey?: string` sits directly alongside it and works the same way.

**Coverage is sufficient.** 42 files / 43 render sites use `GenericCrudView` under
`SCRIPE-Frontend/src/modules/**`. Every entity-shaped screen goes through it: all 7 party-kernel,
all 7 hrms, 2 venue, work-item, custom-field, plus 16 admin and 11 billing. The ~20 hand-rolled
list surfaces are card galleries (marketplace, plugins), read-only log streams, comparison matrices,
and tree editors — none of them own user-definable entities.

**Ownership validation already exists.** `IEntityExistenceRegistry`
([`Core.Application/Abstractions/IEntityExistenceRegistry.cs`](../SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs))
dispatches to per-module `IEntityExistenceChecker` implementations (PartyKernel, Hrms,
OrganizationCore ship one each) and answers "does this record exist, in this tenant". That is the
anti-IDOR gate the value endpoints need, and it is already built and already covered by
`tests/API.IntegrationTests/Runtime/EntityExistenceRegistryCompletenessTests.cs`.

## 3. Obstacles to genuine app-wide coverage

Three, all real, all addressed by the phasing in §6.

1. **Entity-type keys exist for only 3 modules.** `CoreEntityTypeCatalog` registers 20 keys:
   Organization Core (6), Party (7), HRMS (7). Venue/Facility, Resource Scheduling & Booking,
   WorkManagement, Analytics, Media, Communication, CatalogPricing — **zero keys**. The catalog's own
   comment says product modules "should ship [their] own `IEntityTypeCatalog`"; none do.
2. **The CLI generator registers nothing with the registry.** Verified across every `.hbs` template
   and every wirer in `SCRIPE-Dev-Tools`: `scripe new-module` / `new-feature` emit no
   `IEntityTypeCatalog` and no `registry.Register` call. Every generated module is invisible to
   Custom Fields *and* to WorkManagement attachment. Pre-existing gap; fixing it serves both.
3. **Create returns no usable record id.** Controllers put the bare encrypted id string in the
   response body — `CreatedAtAction(nameof(GetById), new { id = result.Value }, result.Value)`
   ([`PartyPeopleController.cs:90`](../SCRIPE-Backend/src/Host/API/Controllers/PartyKernel/PartyPeopleController.cs),
   [`StaffMembersController.cs:94`](../SCRIPE-Backend/src/Host/API/Controllers/Hrms/StaffMembersController.cs)) —
   while every repository does `return response.id`, which evaluates to `undefined`. Independently,
   `GenericForm` discards `onSubmit`'s resolved value
   ([`generic-form.tsx:406`](../SCRIPE-Frontend/src/core/ui/forms/generic-form.tsx)) and
   `useCrudViewModel` hardcodes `onCreateSuccess` to only close the modal
   ([`useCrudViewModel.ts:91-93`](../SCRIPE-Frontend/src/core/crud/hooks/useCrudViewModel.ts)). So
   "create a record, then save its custom values" has no id to write against.

## 4. Decisions

All six were put to the product owner on 2026-08-10 and confirmed.

| # | Decision | Chosen | Rationale |
|---|---|---|---|
| D1 | Value column shape | **Typed columns** — `ValueText` / `ValueNumber` / `ValueBoolean` / `ValueDate`, exactly one populated per row | DB-level type safety; real filtering/sorting/aggregation later; matches the domain's stated intent. Cost is one `switch` in the write handler. |
| D2 | Scope | **Phases 1–6**, the full platform capability incl. catalog expansion and generator auto-wiring | Only endpoint at which "works across the whole app, and new modules get it free" is actually true. Each phase keeps its own pre-build discussion checkpoint. |
| D3 | Create-time support | **Fix the id plumbing everywhere**, not just the first module | The `undefined` id is a latent defect in every module; edit-only would reproduce the half-built feel this mission exists to remove. |
| D4 | Generator default | **On by default**, `--no-custom-fields` to opt out; studio toggle labelled **"No Custom Fields"** | Matches the existing `--no-cache` / `--no-cleaner-bg-service` opt-out idiom. Opt-in would recreate exactly the coverage gap being fixed. |
| D5 | Value permissions | **Extend `IEntityTypeRegistry.Register(...)` with `permissionResource`** | Reading a person's values must require `party-people.view`, never the Custom Fields admin permission. One source of truth; generated modules fill it in automatically. |
| D6 | PUT semantics | **Full replace** across the entity type's active definitions | Matches what a form save means; keeps required-field validation coherent; stored state becomes a pure function of the last submit. |

### Rejected options, recorded

- **JSON blob (`MetadataJson`) value storage** — rejected before this design existed; both surviving
  doc-comments in the module say so.
- **Values inside the consuming module's create payload** — would force PartyKernel's write path to
  depend on CustomFields and need a transaction spanning two DbContexts. Breaks module independence
  (`CLAUDE.md` §9).
- **Guarding values with `custom-fields.view`/`.update`** — would make an admin-only permission a
  prerequisite for any user viewing any record that has custom fields. A permission-boundary widening.
- **A separate `custom-field-values.*` permission pair** — a second, parallel access-control axis that
  can drift out of alignment with the owner record's own permissions in any seeder that gets it wrong.
- **Soft-deleting value rows when a field is cleared** — see §5.3.

### Stale artifact recorded

`CustomFieldValueType`'s doc comment
([`CustomFieldValueType.cs:3-7`](../SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Enums/CustomFieldValueType.cs))
states values are *"persisted as strings and parsed per this type (AGENTS.md §7.3 / forbidden
designs)"*. **The citation is stale**: current `AGENTS.md` §7.3 is "Carryover Priority", and the file
contains no `MetadataJson` rule and no "forbidden designs" section. Recorded per `CLAUDE.md` §19
rather than treated as governance. Typed columns satisfy the anti-blob intent more strongly than
string persistence. Phase 1 corrects the comment.

---

## 5. Phase 1 — Platform core

The only phase specified to implementation detail here. Phases 2–6 are specified to the level needed
to sequence and estimate them; each gets its own design checkpoint before it is built (D2).

### 5.1 Entity

`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldValue.cs`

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
/// Value* columns null (rows are never deleted on clear -- see the design of record).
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

    public string?   ValueText    { get; set; }  // Text, Select
    public decimal?  ValueNumber  { get; set; }  // Number
    public bool?     ValueBoolean { get; set; }  // Boolean
    public DateTime? ValueDate    { get; set; }  // Date, stored UTC
}
```

`Entity<TId>` supplies `Id`, `IsDeleted`, `IsActive`, `DeletedAt`, `DeletedBy`, `Notes`;
`AuditableEntity<TId>` adds the four audit fields. Do not redeclare any of them.

The FK to `CustomField` is **within** the module, so `CLAUDE.md` §9's no-cross-module-FK rule does
not apply. `EntityTypeKey` is denormalized rather than joined because owner lookups are the hot path.

### 5.2 Value-type mapping

| `CustomFieldValueType` | Column | Validation |
|---|---|---|
| `Text = 0` | `ValueText` | length ≤ 4000 |
| `Number = 1` | `ValueNumber` | parses as `decimal`, precision (18, 6) |
| `Boolean = 2` | `ValueBoolean` | — |
| `Date = 3` | `ValueDate` | ISO-8601, persisted UTC |
| `Select = 4` | `ValueText` | must match one of the definition's newline-separated `Options` exactly |

A write that populates the wrong column for a definition's `ValueType` is a validation failure, not a
silent coercion.

### 5.3 EF configuration and indexes

`CustomFields.Infrastructure/Persistence/Configurations/CustomFieldValueConfiguration.cs`

- `HasKey(e => e.Id)`.
- `HasIndex(e => e.TenantId)` — the global tenant filter runs on every read, matching
  `CustomFieldConfiguration.cs:14`.
- **Unique** `HasIndex(e => new { e.TenantId, e.EntityTypeKey, e.OwnerEntityId, e.CustomFieldId }).IsUnique()`
  — one value per field per record.
- **No separate owner-lookup index.** `(TenantId, EntityTypeKey, OwnerEntityId)` is a leading prefix
  of the unique index and is served by it.
- `HasIndex(e => e.CustomFieldId)` — supports cascade and "is this definition in use".
- `HasOne(e => e.CustomFieldNavigation).WithMany().HasForeignKey(e => e.CustomFieldId).OnDelete(DeleteBehavior.Cascade)`.
- `Property(e => e.EntityTypeKey).IsRequired().HasMaxLength(100)` — matches the definition column.
- `Property(e => e.ValueText).HasMaxLength(4000)` — matches `CustomField.Options`, which already
  ships in a working Oracle migration, so the width is proven on all three providers here.
- `Property(e => e.ValueNumber).HasPrecision(18, 6)` — **explicit**, because SQL Server, PostgreSQL,
  and Oracle default differently.

**Clearing a value nulls the `Value*` columns in place. Value rows are never deleted on clear.**
Reason: `Entity<TId>` makes every entity `ISoftDeletable`
([`Entity.cs:10`](../SCRIPE-Backend/src/Core/Core.Domain/Primitives/Entity.cs)), so a soft-deleted
value row would still occupy its slot in the unique index and collide the next time that field is
set. The portable fix — a filtered/partial unique index on `IsDeleted = 0` — **is not available on
Oracle**, which supports neither filtered nor partial indexes. Nulling in place sidesteps the problem
entirely. Row count stays bounded by (records × definitions).

`CustomFieldsSoftDeleteCleanupJob` needs no change: it auto-discovers `ISoftDeletable` entities in
`CustomFieldsDbContext` and FK-sorts them, so it picks up the new type for free. When it hard-purges
a soft-deleted definition past its 30-day retention, the cascade takes that definition's values with
it. **Verification item:** confirm the base `SoftDeleteCleanupJob`'s batch-delete path actually
triggers the DB cascade rather than failing on an FK constraint — exercise it before closing Phase 1.

### 5.4 Registry extension (D5)

`IEntityTypeRegistry.Register` and `EntityTypeItem` gain a `permissionResource` parameter:

```csharp
registry.Register("party.person", "PartyKernel", "Party Person", "الشخص",
                  permissionResource: "party-people");
```

Touches `IEntityTypeRegistry.cs`, `Services/EntityTypeRegistry.cs`, and all 20 lines of
`CoreEntityTypeCatalog.cs`. The value endpoints resolve the owner resource from the registry and
authorize against `{resource}.view` / `{resource}.update`. This is the security boundary — a
registration that omits `permissionResource` must fail fast at startup, not default to permissive.

### 5.5 API contract

Base route `api/v1/custom-fields/values`. `[Authorize][AdminOnly]` at the controller — same coarse
gate as every sibling CRUD controller in this backend, where "admin" means any staff/operator
actor, not superadmin (there is no separate "ordinary user" screen in this system; the original
draft of this line conflated `[AdminOnly]`'s actual meaning — audience gate, not elevated privilege
— with the fine-grained, per-entity-type permission this design's §5.4/§5.6 already correctly
place inside the handler, not the attribute). Verified correct as built: Phase 1's final
whole-branch review independently confirmed `CustomFieldValuesController` carries `[AdminOnly]` and
that this is right, not drift.

| Method | Route | Permission | Purpose |
|---|---|---|---|
| GET | `/{entityTypeKey}` | `{ownerResource}.view` | Active definitions for the type, `value: null`. Feeds the **create** form. |
| GET | `/{entityTypeKey}/{ownerId}` | `{ownerResource}.view` | Definitions merged with this record's values. Feeds the **edit** form. |
| PUT | `/{entityTypeKey}/{ownerId}` | `{ownerResource}.update` | Full replace across active definitions. |

- `{ownerId}` is the **encrypted** id, per the dominant convention across every controller.
  (`CreateWorkItemRequest.OwnerEntityId`'s raw `Guid?` is the outlier, and is plausibly why the Work
  Items Assigned-To field was a raw-GUID text box until the previous session.)
- GET returns definitions **merged with** values in a single payload, so a form makes one call rather
  than two and the frontend never needs the admin definitions endpoint.
- PUT body carries the full set; a definition omitted from the body is cleared (D6).

**GET response item** — one per active definition, ordered by `sortOrder` then `key`:

```jsonc
{
  "customFieldId": "<encrypted id>",
  "key": "shirt_size",
  "labelEn": "Shirt Size",
  "labelAr": "مقاس القميص",
  "valueType": "Select",       // CustomFieldValueType -- serialized as a string app-wide
                                // (JsonStringEnumConverter, ServiceExtensions.cs), not the
                                // numeric 4 an earlier draft of this example showed
  "isRequired": true,
  "options": ["S", "M", "L"],  // split server-side from the newline-separated column; null for non-Select
  "sortOrder": 10,
  "value": "M"                 // JSON scalar: string | number | boolean | ISO-8601 string | null
}
```

`value` is a JSON scalar whose runtime type follows `valueType` — string for Text and Select, number
for Number, boolean for Boolean, ISO-8601 UTC string for Date, and `null` when unset or cleared. The
server projects it from whichever `Value*` column the definition's type selects; the client never
sees the column names.

**PUT body** — the complete set, keyed by the definition's machine `key`:

```jsonc
{ "values": { "shirt_size": "M", "joined_on": "2026-03-01T00:00:00Z", "is_captain": false, "notes": null } }
```

Each entry's scalar must match its definition's `valueType`; a mismatch is a validation failure, not
a coercion. `null` clears. Any active definition absent from `values` is also cleared (D6). A key that
matches no active definition for this entity type is rejected rather than ignored, so a client typo
surfaces instead of silently discarding data.

### 5.6 Security model

Every value request passes three gates, in order:

1. **Entity type is registered** — `IEntityTypeRegistry.IsRegistered(entityTypeKey)`, else 400.
2. **Caller holds the owner resource's permission** — resolved from the registry (§5.4), `.view` for
   reads and `.update` for writes, else 403.
3. **Record exists in the caller's tenant** — `IEntityExistenceRegistry.ExistsAsync(key, ownerId, tenantId, ct)`,
   else 404. This is the anti-IDOR gate; a record in another tenant must be indistinguishable from a
   record that does not exist.

The tenant filter on `CustomFieldValue` reads is ambient (`ITenantAwareEntity` + the global query
filter), the same as every other read in the module. Gate 3 is what stops a caller from writing
values against a well-formed id belonging to another tenant.

### 5.7 Frontend groundwork

Entity, model, mapper, service, repository, endpoints, and DI registration for values, following the
module's existing 4-layer shape — plus a `useEntityCustomFields(entityTypeKey, ownerId?)` hook that
returns the merged field list and a `saveValues` callback. No UI consumes it in Phase 1; Phase 3 does.

Exposed through the existing barrel at
`SCRIPE-Frontend/src/modules/custom-fields/custom-fields/index.ts`, which is currently dead — the
only importer of the module bypasses it with a deep path.

### 5.8 Phase 1 exit gates

- `scripe build backend` clean; `scripe build frontend` clean.
- Three migrations generated (SqlServer, PostgreSql, Oracle) and applied via `scripe db update -m CustomFields`.
- Unit tests: value-type/column mapping for all five types; Select-option validation; required-field
  enforcement; full-replace clearing.
- Integration tests: all three security gates, including a **cross-tenant write attempt returning 404**.
- `EntityExistenceRegistryCompletenessTests` still green after the registry signature change.
- Cascade-purge behaviour of `CustomFieldsSoftDeleteCleanupJob` exercised (§5.3 verification item).
- `CustomFieldValueType`'s stale doc comment corrected.

---

## 6. Phases 2–6

Each is specified here only far enough to sequence it. Each gets its own design discussion before it
is built (D2).

**Scope principle (D7): everywhere except structurally-inappropriate entities.** The default is on —
every tenant-owned business/operational record should be reachable, not an opt-in allowlist. The
exclusion test: is this entity a platform/billing/catalog config object shared across every tenant
that references it (author is SCRIPE admins or resellers, not an individual tenant), rather than a
record one tenant owns and edits day to day? If yes, exclude it — per-tenant custom values on a
shared catalog row have no coherent semantics. Confirmed exclusion: `Entitlements.Edition` (and by
the same test, `Feature`, `EditionPrice`, `EditionVersion`, `EditionCategory` — the whole shared
subscription-catalog family). This test applies automatically to future modules; no per-module
special-casing needed.

### Phase 2 — Id plumbing (D3)

Create responses return `{ id }` instead of a bare string; the created record is threaded through
`CrudConfig` → `useCrudViewModel` → `GenericForm` so a view can act on it. Applies to every
controller carrying the bare-id response body — all 7 PartyKernel, all 7 HRMS, and any other module
with the same shape (a full inventory is the first task of the phase). Note that several modules
already return `Ok(new { id = … })` correctly (`TenantFeaturesController.cs:93`,
`TenantPaymentGatewaysController.cs:90`, `AppCatalogController.cs:240`), so the target shape is
already established in-repo.

**Exit gate:** a create through `GenericCrudView` yields a usable id in the calling view, verified
live on at least one screen per affected module family.

### Phase 3 — Engine integration

`entityTypeKey?: string` added to `CrudConfig`, directly alongside `resource`. `GenericCrudView`
calls `useEntityCustomFields`, maps definitions to `FieldConfig[]` with `section: "Custom Fields"`,
appends them to `createFields`/`editFields`, and writes values after create/update.

`FieldConfig` already supports `section` and `colSpan`
([`generic-form.tsx:158-160`](../SCRIPE-Frontend/src/core/ui/forms/generic-form.tsx)) and groups
consecutive same-section fields into a titled `<section>`, so **no change to `GenericForm` is
required**. Watch the two `formKey` computations
([`generic-crud-view.tsx:565`, `:975-977`](../SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx)):
they hash field names, so asynchronously-arriving definitions will legitimately remount the form once
on load.

Value-type → `FieldConfig.type` mapping: Text→`text`, Number→`number`, Boolean→`switch`,
Date→`date`, Select→`select` with `Options` split to `FieldOption[]`.

**Exit gate:** Party People renders and persists a custom field in **both** create and edit, verified
live in the browser, including a required Select.

**Inline "add custom field" from any integrated form (D8), bundled into this phase.** Every Custom
Fields section Phase 3 renders gets a trailing "+ Add custom field" link (brainstormed and approved
2026-08-10). Gated behind `custom-fields.create` — the exact permission
[`CustomFieldsController.cs:90`](../SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldsController.cs)
already enforces for the definitions admin screen; no new permission. Clicking it opens a standalone
dialog with the same fields the admin create-form already collects
([`CustomFieldListView.tsx:126-182`](../SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/views/CustomFieldListView.tsx))
— key, labelEn/Ar, valueType, isRequired, options, sortOrder — minus the entityTypeKey dropdown,
which becomes a read-only "Adding to: {entity display name}" line pre-filled from the form's own
`entityTypeKey`. Submits through the unchanged `CreateCustomFieldCommand`
([`CustomFieldCommands.cs:12-25`](../SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Commands/CustomFieldCommands.cs))
— zero backend changes, this is frontend-only. On success: closes the dialog and refetches
`useEntityCustomFields` (already built, Phase 1 Task 13) so the new field appears live in the
already-open form, empty, ready to fill — no reopen needed.

**Exit gate (addendum):** from Party People's create form, add a brand-new custom field via the
inline dialog, see it appear live in the same form, fill and save it — verified live in the browser.

### Phase 4 — Coverage sweep

Set `entityTypeKey` on the 14 screens whose keys already exist: party-kernel 7, hrms 7. One line each.

**Exit gate:** a definition created against `hrms.staff-member` appears on the Staff Members form
with no code change beyond that line.

### Phase 5 — Catalog expansion

Per-module `IEntityTypeCatalog` + matching `IEntityExistenceChecker` for modules with no keys today
(Venue/Facility, Resource Scheduling & Booking, WorkManagement, and others as scoped), then
`entityTypeKey` on their screens. `EntityExistenceRegistryCompletenessTests` enforces the pairing:
registering a key without a checker fails the build, which is the correct behaviour.

**Exit gate:** completeness test green; coverage genuinely app-wide across entity-shaped screens.

### Phase 6 — Generator and studio auto-wiring (D4)

Default on, `--no-custom-fields` to opt out. Five layers, following the `--with-webhooks` blueprint
end to end (options interface → command → generator options → Handlebars context boolean → `{{#if}}`
→ conditional file emission → idempotent string-splice wirer, with the established two-branch
template test convention):

1. **CLI** — `scripe-cli/src/registrars/scaffolding.ts` (`new-module` and `new-feature`), commands,
   generator options.
2. **Backend templates** — emit `{Module}EntityTypeCatalog.cs` and `{Module}EntityExistenceChecker.cs`,
   register both in `InfrastructureDI.cs.hbs`. This closes obstacle §3.2 and benefits WorkManagement
   attachment as much as Custom Fields.
3. **Frontend templates** — set `entityTypeKey` in the generated `CrudConfig`. **New machinery:** the
   frontend generators today accept and forward zero flags, so an options object must first be plumbed
   into `generateFrontendModule` / `generateFrontendFeature`.
4. **Studio engine** — destructure the flag and `args.push("--no-custom-fields")` in
   `scripe-studio/engine/src/controllers/modules.controller.ts` (both `/modules/create` and
   `/modules/:name/add-feature`), plus the inline param types in `ui/src/lib/engine/modules-client.ts`.
5. **Studio UI** — a **"No Custom Fields"** toggle on Create Module
   (`ui/src/app/modules/page.tsx`: state, both reset blocks, JSX, payload, summary string) and on Add
   Feature (`ui/src/app/modules/[name]/page.tsx`). Negative-toggle idiom, matching the existing
   "No Cache Boilerplate" and "No Cleanup Job" controls rather than the positive `--with-webhooks` one.

There is no shared option schema anywhere in the studio — module/feature options are hand-written in
four places with no common type. Adding one option means touching all four; that is the existing cost
of the design, not something this phase introduces.

**Exit gate:** a module generated with defaults has working custom fields end to end, with no manual
step; a module generated with `--no-custom-fields` has none and still builds.

---

## 7. Out of scope

- **A form-layout studio** — a per-entity designer that drags standard and custom fields into
  sections and columns. Neither existing studio has any entity-form or field concept: the Customizer
  Studio (`/customizer`) configures auth-page branding via two compile-time block catalogs with
  hard-coded `switch` renderers and no entity-data binding, and the Dashboard Studio's 9 widgets
  render demo data by their own admission with no data-source model at all. A layout designer is a
  legitimate future product surface needing its own brief, and it needs the Phase 1–3 spine
  underneath it regardless.
- **Custom fields on non-`GenericCrudView` screens** — marketplace and plugins card galleries, log
  streams, comparison matrices, tree editors. None own user-definable entities.
- **Bulk value import/export, per-value audit history, cross-record value search/filtering.** The
  typed-column choice (D1) is what keeps these cheap to add later; none are in this mission.
- **Conditional/dependent custom fields** (show field B only when A = x). `FieldConfig` supports
  `isVisible` and `dependsOn`, so the renderer could grow into it, but no definition-side model exists.

## 8. Risks

| Risk | Mitigation |
|---|---|
| Registry signature change (§5.4) ripples wider than expected | It is a Core.Application interface with one implementation and one catalog; compile errors are exhaustive and immediate. |
| Oracle provider divergence on `decimal` precision or `bool` mapping | Explicit `HasPrecision(18, 6)`; `ValueText` width matches an already-shipping Oracle column; all three migrations generated and applied before Phase 1 closes. |
| Phase 2's blast radius across ~14+ controllers | Inventory first, mechanical change second; the target shape already exists in-repo in three other controllers. |
| Async definitions remount the form once on load (Phase 3) | Expected and correct given how `formKey` hashes field names; verify it does not clobber typed input — `GenericForm`'s re-init effect only fills fields whose value is `undefined` ([`generic-form.tsx:258-273`](../SCRIPE-Frontend/src/core/ui/forms/generic-form.tsx)). |
| Registering entity-type keys without existence checkers (Phase 5/6) | `EntityExistenceRegistryCompletenessTests` fails the build. Enforcement already exists. |

## 9. Follow-ups noticed, not in scope

- `scripe-studio` `generators/page.tsx:148` offers component types `form`/`card`/`list`/`dialog`, but
  the engine whitelists only `["ui","view"]` (`generators.controller.ts:47`) — those four options
  return 400.
- The studio's `generators` page "CRUD Feature" entry reuses `/modules/:name/add-feature` and passes
  no options, so it will not carry the Phase 6 flag (or the existing webhooks flag).
- The four items listed in [`SCRIPE_CustomFields_NewChat_Handoff_2026-08-10.md`](SCRIPE_CustomFields_NewChat_Handoff_2026-08-10.md) §5
  remain open and unaffected by this design.
