# Custom Fields

Administration workspace → **CustomFields** group (a top-level group in the admin menu, positioned next to the System Settings group) → route `/custom-fields` (`CustomFieldsMenuProvider.cs:34-67`).
Backend module: `SCRIPE-Backend/src/Modules/CustomFields/`. Frontend module: `SCRIPE-Frontend/src/modules/custom-fields/`.

## What this is (and what it is NOT, today)

Conceptually, a "custom field" is meant to let a tenant admin add their own extra data points to standard records — e.g. a "shirt size" on a Person, or a "preferred foot" on a player — without asking engineering for a database migration or a code change. That is the intent baked into the design (the domain entity's own doc comment describes it as being "attached to a host entity by its stable entity-type key … rather than an FK, so CustomFields never couples to another module's schema").

**As currently built, defining a field here has no effect anywhere else in the app.** This screen only lets you create and manage *definitions* — rows that describe what a field would look like (its name, type, and which kind of record it's meant for). There is no way, anywhere in the product today, to actually put a value into one of these fields on a real record, and no other screen (Party People, Staff Members, Work Items, or anything else) shows these fields at all.

Concretely: if you go to `/custom-fields`, define a "Shirt Size" field targeting `party.person`, and then go open an actual person record expecting to see a "Shirt Size" input — you will not find it. Nothing reads these definitions except this module's own admin list. Treat this page as a **catalog of field definitions you're preparing for later**, not as a live configuration surface.

## What you CAN do today

The definitions CRUD itself is real and works end-to-end. From `/custom-fields` (requires an admin account with the `custom-fields.view`/`.create`/`.update`/`.delete` permissions, and the tenant's `CustomFields.Access` edition feature enabled — otherwise the menu item itself stays hidden), you can:

- **Create a field definition** — `CustomFieldListView.tsx`'s create form (`SCRIPE-Frontend/.../presentation/views/CustomFieldListView.tsx:126-182`) collects:
  - **Entity type** — a dropdown populated from the live registry (see next section), required.
  - **Key** — the machine name, e.g. `shirt_size`. Must match `^[a-z][a-z0-9_]*$`, max 100 characters (`CreateCustomFieldRequest.cs:11`).
  - **Label (English)** — required, max 200 characters.
  - **Label (Arabic)** — optional, max 200 characters.
  - **Value type** — one of Text, Number, Boolean, Date, Select (`CustomFieldValueType.cs:8-15`, values 0-4).
  - **Options** — a textarea that only appears when Value type is "Select" (`CustomFieldListView.tsx:162-170`); a newline-separated list of allowed choices. Required if the type is Select, rejected if it isn't — enforced server-side too (`CreateCustomFieldCommandHandler.cs:117-136`).
  - **Required** — a switch, purely descriptive metadata today (nothing consumes it yet).
  - **Sort order** — an integer used to order fields within the same entity type.

  The (tenant, entity type, key) triple must be unique — checked before insert and again by a real database unique constraint, with the race window between the two handled explicitly (`CreateCustomFieldCommandHandler.cs:74-78, 97-112`; unique index at `CustomFieldConfiguration.cs:39-40`). Duplicates come back as a clean conflict error, not a crash.

- **Edit a field definition** — you can change the labels, the required flag, the options list, and the sort order. **Entity type and key are permanent once created** — the edit form deliberately omits them (`CustomFieldListView.tsx:183-223`), and the backend's update request doesn't even accept them (`UpdateCustomFieldRequest.cs:9-16`). The handler's own doc comment explains why: "the entity-type key and machine key are immutable after creation to keep already-stored values addressable" (`UpdateCustomFieldCommandHandler.cs:11-15`) — i.e. the immutability was designed for a value-storage layer that doesn't exist yet (see "Known gaps" below).

- **Deactivate a field** — the edit form has a separate "Active" switch (`isActive`). Turning it off is distinct from deleting: the row stays in the list, just flagged inactive.

- **Delete a field** — a soft delete. The row is marked deleted (not physically removed) and drops out of the list/search results immediately (`DeleteCustomFieldCommandHandler.cs:63`; list queries filter on "not deleted", `CustomFieldRepository.cs:35`). A background job (`CustomFieldsSoftDeleteCleanupJob`) purges soft-deleted rows after a 30-day retention window by default.

- **List and search** — the list is paginated (page size capped at 100 server-side, `CustomFieldsController.cs:63`), sorted by entity type, then sort order, then key (`CustomFieldRepository.cs:50-53`), and free-text search matches against the key, both labels, and the entity-type key (`CustomFieldSearchSpec.cs:12-24`). You can also filter the list down to a single entity type (`CustomFieldRepository.cs:37-40`).

- **Edit/Delete row actions** are present in the table UI (pencil and trash icons wired to the edit modal and delete confirmation, `CustomFieldListView.tsx:246-261`) — this is worth calling out because it's the kind of thing that's easy to leave half-wired; here it is fully connected.

## What happens when you "attach" a field to an entity type

When you create a field and pick an entity type (e.g. `party.person`), here is exactly what that does and doesn't do:

- The value you pick must already exist in the platform's cross-module **Entity-Type Registry** — the create handler rejects anything not in that registry before it will save the field (`CreateCustomFieldCommandHandler.cs:59-65`).
- Once saved, that entity-type key is stored as a plain string column on the `CustomField` row (`EntityTypeKey`) — deliberately **not** a foreign key, so the CustomFields module never takes a hard schema dependency on Party, HRMS, or any other module (`CustomField.cs:9-11, 17-18`).
- That's it. It's a label on the definition row, nothing more. **No other part of the system currently asks the question "give me the custom fields registered for `party.person`" and does anything with the answer.** The only place that reads this data back is the Custom Fields module's own list screen, which shows it as a plain column so an admin can see what they configured.

The entity types you can target are a fixed, code-defined list — 20 keys today, all registered in one place: `SCRIPE-Backend/src/Core/Core.Application/CoreEntityTypeCatalog.cs:20-47`.

| Owning area | Entity type keys |
|---|---|
| Organization Core | `organization.legal-entity`, `organization.business-unit`, `organization.branch`, `organization.site`, `organization.department`, `organization.team` |
| Party & Relationship Kernel | `party.party`, `party.person`, `party.organization`, `party.role`, `party.relationship`, `party.contact-point`, `party.merge-candidate` |
| HRMS Core | `hrms.staff-member`, `hrms.employment-record`, `hrms.staff-assignment`, `hrms.staff-competency`, `hrms.qualification`, `hrms.certification`, `hrms.staff-availability` |

This is a **theoretical target list** — it tells you what a field is allowed to say it's "for," not what actually renders it anywhere.

## How it actually works (technical)

**Entity.** `CustomField` (`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomField.cs:13-33`):

```csharp
public class CustomField : AuditableEntity<Guid>, ITenantAwareEntity
{
    public Guid? TenantId { get; set; }          // null = system/global definition
    public string EntityTypeKey { get; set; }     // e.g. "party.person" — string, not FK
    public string Key { get; set; }                // machine key, unique per (tenant, entityType)
    public string LabelEn { get; set; }
    public string? LabelAr { get; set; }
    public CustomFieldValueType ValueType { get; set; }  // Text/Number/Boolean/Date/Select
    public bool IsRequired { get; set; }
    public string? Options { get; set; }            // newline-separated, Select only
    public int SortOrder { get; set; }
    // IsActive inherited from the base Entity type
}
```

The class doc comment is explicit about the intent versus the current gap: *"Values are stored per-instance and typed (no MetadataJson)"* (`CustomField.cs:11`) — describing a value-storage design that was planned but never built (see below).

`CustomFieldsDbContext` (`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Infrastructure/Persistence/CustomFieldsDbContext.cs:30`) exposes exactly one `DbSet`:

```csharp
public DbSet<CustomField> CustomFields => Set<CustomField>();
```

That is the entire schema this module owns. A unique index enforces one row per `(TenantId, EntityTypeKey, Key)` (`CustomFieldConfiguration.cs:39-40`).

**API surface** (`SCRIPE-Backend/src/Host/API/Controllers/CustomFields/CustomFieldsController.cs`, base route `api/v1/custom-fields`, `[AdminOnly]`):

| Method | Route | Permission | Purpose |
|---|---|---|---|
| GET | `/entity-types` | `custom-fields.view` | List the 20 registered entity types (from `IEntityTypeRegistry`, cached 1h) |
| GET | `` (list) | `custom-fields.view` | Paged, searchable, filterable list of definitions |
| GET | `/{id}` | `custom-fields.view` | Single definition |
| POST | `` | `custom-fields.create` | Create a definition |
| PUT | `/{id}` | `custom-fields.update` | Update label/required/options/sortOrder/active |
| DELETE | `/{id}` | `custom-fields.delete` | Soft-delete a definition |

**Registered entity types.** The only implementation of `IEntityTypeCatalog` in the backend is `CoreEntityTypeCatalog` (`SCRIPE-Backend/src/Core/Core.Application/CoreEntityTypeCatalog.cs:18-47`); it registers the 20 keys listed in the table above via `IEntityTypeRegistry`, which `GetEntityTypesQueryHandler` (`CustomFields.Application/Queries/GetEntityTypesQueryHandler.cs:21-34`) simply reads back. Confirmed no module ships a second catalog — a repo-wide search for `: IEntityTypeCatalog` returns only that one class.

**No value-storage table, no consuming integration — evidence.**

1. Searched `SCRIPE-Backend` (both `src/` and `tests/`) for `CustomFieldValue` as a type/class name (not just a substring of `CustomFieldValueType`, the value-type *enum*, which does legitimately exist). Pattern used: `class CustomFieldValue|CustomFieldValues\b`. **Zero matches.** The only `CustomFieldValue…`-prefixed identifier anywhere in the backend is the `CustomFieldValueType` enum (`Text/Number/Boolean/Date/Select`) — there is no `CustomFieldValue` entity, no value table, no per-record value storage of any kind.
2. Searched `SCRIPE-Frontend/src/modules` for `customField`/`CustomField` (case-sensitive and case-insensitive). 29 files matched. Of those:
   - All but two live inside the custom-fields module's own folder tree (`src/modules/custom-fields/**`) — its viewmodel, view, service, repository, mapper, DI wiring, permission constants, and tests.
   - The remaining two are not consumers either: `SCRIPE-Frontend/src/modules/billing/entitlements/features/src/presentation/components/CatalogView.tsx:56` merely lists `"CustomFields"` as one bare string in an array of module names for an entitlements catalog display; and the `shared/docs` module's documentation content/locale files (`.../shared/docs/src/data/content/modules/custom-fields/custom-fields-overview.ts`, `.../locales/pages/modules/en.ts:47-86`, plus nav) which describe the module in prose for the in-app docs viewer.
   - No file under Party, HRMS, Work Management, or any other product module imports anything from the custom-fields module, calls its API, or renders a `CustomField` on any of its own create/edit forms.

One more thing worth flagging precisely because it could mislead a reader who goes looking: the in-app documentation page (Docs → Modules → Custom Fields, content driven by `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/en.ts:58-59`) states *"Values are stored typed rather than in an untyped JSON blob."* That describes the `ValueType` enum's *design intent* (matching the domain doc-comment noted above), not current behavior — no value is ever actually stored anywhere today. Read that doc line as aspirational, not as a statement of what's live.

## What it would take to make this real

At a high level, wiring this up would need two pieces, roughly in this order. First, a value-storage table (e.g. a `CustomFieldValue` entity) keyed by tenant + entity-type key + the owning record's id + the field definition's id, holding the actual typed value for that one record — analogous to how `WorkManagement`'s work items already attach to arbitrary records via entity-type key + id rather than a foreign key. Second, a generic field-renderer component that a consuming module's create/edit form (Party People, Staff Members, etc.) would mount, passing its own entity-type key and record id, which would fetch the matching field definitions, render inputs for each by `ValueType`, and read/write through the new storage layer. This is a scoping note, not a design — sizing either piece (validation rules, caching, bulk operations, migration strategy) is separate follow-up work.

## How to test it

The following exercises only the definitions CRUD, which is the part that genuinely works:

- [ ] Sign in as a tenant admin with `custom-fields.view` and confirm `/custom-fields` loads under Administration → Custom Fields (empty state if none exist yet). If the menu item itself is missing, check the tenant's `CustomFields.Access` edition feature.
- [ ] Click Create, confirm the "Entity type" dropdown is populated (it should list all 20 keys from the table above), and create a **Text** field with a key, English label, and Arabic label.
- [ ] Try creating a second field with the *same* key and entity type — confirm it's rejected as a conflict, not a crash.
- [ ] Create a **Select** field and confirm the Options textarea only appears for that type, and that saving without any options is rejected.
- [ ] Edit an existing field's label, sort order, and required flag; confirm the entity type and key are not present/editable on the edit form.
- [ ] Toggle a field's "Active" switch off (deactivate) and confirm it still appears in the list, now flagged inactive, rather than disappearing.
- [ ] Delete a field and confirm it disappears from the list immediately (soft delete — it won't reappear via search either).
- [ ] Use the search box with a key, label, or entity-type substring and confirm the list filters correctly; also try filtering by a specific entity type.

## Known gaps

This is the single most important thing to take away from this document: **Custom Fields is a definitions registry, not a working dynamic-fields feature.**

- There is no `CustomFieldValue` table, entity, or any other value-storage mechanism anywhere in the backend. Defining a field only ever creates a row that *describes* a field — there is nowhere to put an actual value against an actual record.
- No other module's frontend — Party People, Staff Members, Work Items, or anything else — reads or renders these definitions on its own create/edit screens. Confirmed by exhaustive grep across `SCRIPE-Frontend/src/modules` (see citations above); the only consumer of a `CustomField` definition is this module's own admin list.
- Practical effect: defining a custom field today has zero visible impact anywhere outside this one admin screen. It is schema scaffolding for a cross-cutting dynamic-fields capability that has not yet been connected to anything.
