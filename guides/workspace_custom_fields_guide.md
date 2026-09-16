# Custom Fields — Operator & QA Guide

## 1. What this is, who it is for, and how to read it

Custom Fields lets a tenant administrator add a field to a record type once — "Nationality" on a
person, "Kit Size" on a staff member — and have every create/edit form for that record type show it
from then on, with no code change and no deployment.

**This guide is for the person testing or operating the feature.** It answers three questions and
nothing else: *what can I do*, *what actually happens when I do it*, and *how do I test it*. It is
not a build log and not a design document. Where a behaviour is surprising, the reason is given,
because an operator who does not know the reason will file the behaviour as a bug.

### How this guide is organised

- **§2 is the status dashboard.** Every capability, whether it is Done, Partial or Not built, and
  where its test steps are. Start here.
- **§3** defines the vocabulary the rest of the guide uses.
- **§4–§7** are reference: the value types, the validators, field-level security, visibility rules.
- **§8** is the test manual — one block per capability, with the steps and the expected failures.
- **§9** covers what happens to data on delete, retention and subject-access/erasure requests.
- **§10** lists every known limitation *with its reason*. There are no bare limitations in this
  guide; if something does not work, the reason it does not work is stated next to it.
- **§11** lists what is not built, what is built but unreachable, and what each item is waiting on.
  Read it before filing anything as broken: this module's history includes several cases of a
  complete, tested, permission-gated API that shipped well ahead of its screen, which looked
  identical to a missing feature from the outside. As of the 2026-08-26 pass, visibility rules,
  value-type conversion and field-version drafts/publishing all closed that gap — but the pattern is
  worth knowing before you file something as broken, since the remaining §11 items still include
  narrower versions of it (a screen with no nav entry, a screen that cannot do everything its API
  can).
- **§12** is the technical reference for whoever changes the code next.
- **§13** is a consolidated error-code and message lookup, for confirming you hit the failure you
  meant to hit rather than a coincidentally similar one.

### What "verified" means in this document

Every claim below was read out of source on **2026-08-22** at these revisions:

| Repository | Branch | Commit at verification |
|---|---|---|
| `SCRIPE-Backend` | `scaling/wave2` | `88b370e9` — *pin a reference field to one target entity type* |
| `SCRIPE-Frontend` | `scaling/wave2` | `2077ed20` — *reference fields on generic screens, unpinned targets* |
| Outer repo (docs) | `scaling/wave2` | `e79d836` |

Two honesty notes that matter more than the hashes:

1. **Both working trees were clean at these commits.** Everything an earlier revision of this guide
   described as "in flight" has landed: the prior-value store, the type-change handler and its
   rollback, field-version drafts and publishing, the shared option-set API, both export screens, and
   the whole `EntityReference`/`UserReference` vertical. Nothing below is written against an
   uncommitted tree.
2. **Where a claim could not be verified, this guide says so** rather than repeating it. Every
   statement that carries no such caveat was read in code, not inherited from the previous revision
   of this file.

**Partial re-verification, 2026-08-23.** The two hashes above are still the last FULL pass over this
guide. Since then, in the same working trees, five specific things were re-read from source and this
guide's claims about them corrected in place: values export (now built, closing the one consumer
P-1 had left open — §11.0, §11.5), schema import (now built, with a drop-zone dialog and a per-group
outcome table — §2.2, §11.5), shared option sets (now a full admin screen missing only its menu
entry, not "zero frontend" — §11.2), and reference cleanup on delete for `organization.team` /
`organization.branch` (now wired — §4.3, §8.20, §10). Nothing else in this document was re-checked in
this pass; a claim outside those five areas that carries no caveat of its own still dates to the
commits above, not to today.

**Partial re-verification, 2026-08-26**, `SCRIPE-Backend` at `117d5487`, `SCRIPE-Frontend` at
`387b1cd2`. This guide had fallen behind its own codebase in one specific, significant way: `File`,
`Image` and `RichText` shipped as real enum members (19, 20, 21) in a `SCRIPE-Backend` commit dated
**2026-08-23**, three days before this pass, and every section below that discussed them —
§2.1, §2.5, §4 (title and per-type detail, which had no entries for the three at all), §8 (no test
manual existed for any of the three), §10, §11.0, §11.1, §12.3, §12.4, §12.5 and §13.2 — still said
either "nineteen types" or "these three do not exist." Corrected in place this pass, against source,
not against the commit message alone: `RichText` is complete end to end, editor and sanitizer
carve-out both live. `File` and `Image` are complete for definition, storage, validation and the
owner-pair security fence, but **cannot be attached through the product's UI today** — that is a real,
current, honest gap (§4.3, §11.1), not the "doesn't exist" this guide said before today, and not the
"fully wired, nothing left" a separate audit pass concluded on the same day it corrected the
"doesn't exist" framing. Nothing outside the value-type-count correction and its direct consequences
was re-checked in this pass.

**Partial re-verification, 2026-08-26 (second pass same day)**, `SCRIPE-Backend` at `117d5487`,
`SCRIPE-Frontend` at `82bac29b`. Three capabilities this guide called "complete server-side with no
screen at all" — visibility rules administration, value-type conversion, and field-version drafts/
publishing — all turned out to have real dialog or drawer screens already shipped, each opened from a
field's row-actions menu (`FieldVisibilityRulesDialog`, `ConvertValueTypeDialog`,
`FieldVersionHistoryDrawer`). Corrected in place this pass, against source: §1, §2.1, §2.2, §2.5, §7,
§8.34, §10, §11.4, §11.5 and §11.6. Two things found in the same pass that are not "no screen" claims
but are worth knowing: the value-type dialog is reachable by any `custom-fields.update` holder even
though only a true Super Admin can execute a conversion (`ChangeFieldTypeCommandHandler`,
`RollbackFieldTypeChangeCommandHandler` — deliberate defence in depth, not a bug); and the docs-portal
page for this module (`SCRIPE-Frontend`, `src/modules/shared/docs`) separately overstated what these
screens do — claiming a draft can be edited in place and listing conversion pairs that were either
withdrawn (§11.4) or never existed as a value type at all — corrected alongside the guide. Nothing
outside these three capabilities and their direct consequences was re-checked in this pass.

**Partial re-verification, 2026-08-26 (third pass same day)**, `SCRIPE-Backend` at `117d5487`,
`SCRIPE-Frontend` at `82bac29b`. This guide's own "Partial re-verification, 2026-08-23" entry said
shared option sets had narrowed to one missing piece, a `CustomFieldsMenuProvider` nav entry — true
when written, but the entry shipped in a `SCRIPE-Backend` commit dated **2026-08-25**
(`CustomFieldsMenuProvider.cs`, slug `custom-field-option-sets`, route `/custom-fields/option-sets`,
icon `Layers`), a day before this pass and never folded back into the every place this guide repeated
the "missing only its nav entry" framing — §1, §2.1, §2.2, §2.5, §11.1, §11.2 and §11.5 all said so
independently, and each was carrying the same stale claim in parallel. Also corrected in this pass:
attaching a shared set to a Select/MultiSelect field no longer requires the field to already exist —
`InlineAddCustomFieldDialog`, the create-time sheet used from every admin page, gained an optional set
picker in a `SCRIPE-Frontend` commit the same day, binding the chosen set to the field's Published
version immediately after create and merging it with any manually-typed options rather than treating
the two as exclusive (§11.2). Nothing outside shared option sets' discoverability and creation-time
binding was re-checked in this pass.

### Where the feature lives

| Thing | Location |
|---|---|
| Admin screens | Administration workspace → **CustomFields** group → Fields / Field Groups / Option Sets / Entity Types / Value Types |
| Routes | `/custom-fields`, `/custom-fields/field-groups`, `/custom-fields/option-sets`, `/custom-fields/entity-types`, `/custom-fields/value-types` |
| Backend module | `SCRIPE-Backend/src/Modules/CustomFields/` |
| API controllers | `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/` (7 controllers — definitions, values, ops, field groups, visibility rules, option sets, entity lookup) |
| Frontend module | `SCRIPE-Frontend/src/modules/custom-fields/` |
| Integration seam | `SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx` |
| Server messages (EN/AR) | `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Resources/{en,ar}.json` |

All five admin pages now have real sidebar entries, seeded by `CustomFieldsMenuProvider`. Each entry
carries the permission that actually gates its data (Field Groups takes `custom-field-groups`; Option
Sets takes `custom-field-option-sets`; the other three take `custom-fields`), so a page you cannot use
is hidden rather than shown and then 403-ing.

---

## 2. Status dashboard

Read the per-area summaries as well as the rows. A count of "done" rows is not a completion figure,
because the rows are not the same size.

### 2.1 Value entry and storage

**Area status: all twenty-two types are built. Twenty are complete end to end; File and Image are
complete except for one missing piece — there is no way to attach a new value through the product's
UI yet (§11.1).**

| Capability | What it is | Status | Test |
|---|---|---|---|
| 22 value types end to end | Define, fill in, save, reopen, render | **Done for 20** — all 22 have a handler, a DI registration, an edit control and a read formatter. **File and Image can be defined, displayed, cleared and preserved, but not attached** — no upload/pick UI exists yet (§11.1) | §8.4–§8.21c |
| Required / empty handling | One emptiness rule, applied before any type check | **Done** | §8.2 |
| Select options | Newline-delimited allowed values | **Done** | §8.3 |
| Bilingual Select/MultiSelect options | Arabic label per option, positionally aligned | **Done** (backend + editor) | §8.3 |
| Full-replace save semantics | One PUT carries every field's value | **Done** | §8.1 |
| Table-column rendering | Custom fields as extra list columns, up to 100 records per request | **Done** | §8.1 |
| Cross-record references | A field on one record holding the id of a record in another table | **Done** — two value types, three lookup endpoints, a searchable picker, a write-time read gate | §8.20, §8.21 |
| Reference target pin | Declare on the definition which record type a reference field may point at | **Done** — optional; unpinned means "any allowed type, named per value" | §8.20 |
| Automatic reference cleanup on delete | Clear a reference whose target record was deleted | **Done** — event-driven, both halves wired, six publishing record types | §8.20, §9.1 |
| Value type change after creation | Convert a populated field to another type | **Done** — nine allowed conversions, snapshot + rollback, driven by a full dialog (target-type picker, lossy confirm, execute, rollback); the endpoint's declared permission is `custom-fields.update`, but the handler additionally re-checks Super-Admin, so only a true Super Admin can actually execute it | §11.4 |
| Values export | Spreadsheet of the values people entered | **Done** — scoped via the same `IEntityLookupRegistry` page-by-page lookup Wave 4's reference pickers already use, Tier-1-filtered, cutover-aware, refused (not truncated) past 10,000 cells. No dedicated §8 test block yet | §11.5 |

### 2.2 Admin surfaces

**Area status: the definition, group, catalog, history and usage surfaces are complete; the definitions
and values export endpoints both have a working user interface — schema export and schema import also
have one, but every call to either is refused by a permanent containment switch (§8.33), so in practice
neither does anything right now; shared option sets has a full admin screen
with its own nav entry, same as the original four pages; and visibility rules, value-type conversion
and field-version drafts/publishing all now have real dialog/drawer screens too, reached from each
field's own row-actions menu rather than from a standalone route — those three remain without a nav
entry of their own since there is no standalone route for one to point at. Nothing in this area is
genuinely screenless any more — what remains is narrower: field-version drafts still cannot be edited
in place, and value-type conversion's dialog is reachable by any `custom-fields.update` holder even
though only a true Super Admin can execute it.**

| Capability | What it is | Status | Test |
|---|---|---|---|
| Definitions CRUD | Create / edit / deactivate / delete a field definition | **Done** | §8.1, §8.23 |
| Reference target pin on the definition form | Choose which record type a reference field points at | **Done** — a "Target Entity Type" select, shown for `EntityReference` only | §8.20, §8.23 |
| Inline "+ Add custom field" | Create a definition from inside a record form | **Done** — side panel, not a nested dialog | §8.24 |
| Value Types catalog | Read-only reference page for the 22 types | **Done** | §8.25 |
| Entity Types registry | Read-only list of attachable record types, with drift detection | **Done** | §8.26 |
| Field Groups | Group an entity type's fields and order them by hand | **Done** | §8.27 |
| Group stable keys | Immutable machine key per group, unique per entity type | **Done** (app-enforced; the DB unique index is deliberately still off) | §8.28 |
| Definition change history | Who changed this field's *definition*, and when | **Done** | §8.29 |
| Usage & impact + gated delete | Value counts, and a delete that refuses to destroy data | **Done** | §8.30 |
| Classification flags | `Sensitivity` and `Exportable` on a definition | **Partial** — stored, round-tripped and exported; neither changes any access or filtering decision | §8.31 |
| Definition export to XLSX | Spreadsheet of the definitions you can see | **Done** — endpoint plus an Export dialog in the `/custom-fields` page header | §8.32 |
| Portable schema export | JSON bundle of an entity type's groups + definitions | **Built, then quarantined.** Endpoint and header dialog both exist; every call is refused with a stable 409, by a deliberate, permanent containment switch, not a bug | §8.33 |
| Schema import | Read a bundle back in | **Built, then quarantined** — the same switch. Endpoint, drop-zone dialog and per-group Created/Skipped/Failed breakdown all exist and are never reached; every call gets the identical 409 | §11.5 |
| Visibility rules administration | Create/edit/delete a data-driven "show this field only when…" rule | **Done** — full API with nine configuration guards, plus a real dialog (add/edit/delete, operator picker, an "Advanced JSON" raw-expression mode) opened from a field's row menu; **still no sidebar menu entry**, since it is reached per-field rather than from global nav | §8.34 |
| Shared option sets | One "Countries" list reused by many fields | **Done, server-side and as a full admin screen** — a real page at `/custom-fields/option-sets` (list, create/edit, publish) with its own `CustomFieldsMenuProvider` nav entry, plus a bind/rebind/unbind picker reachable from the field editor, and now an optional attach-a-set picker on the field-creation form itself | §11.2 |
| Field-version drafts and publishing | Mint a draft of a definition, then publish, discard or read the chain | **Done** — all four verbs shipped, tested, routed and driven by a real drawer (timeline, Create Draft/Publish/Discard); correctly Super-Admin-gated end to end since `custom-fields.publish` is platform-only. **Nothing edits a draft**, and a failed version-history fetch reads as an empty list rather than an error | §11.6 |
| Value type change | Convert a populated field, with rollback | **Done** — two endpoints, a full dialog with rollback; the button is visible to any `custom-fields.update` holder, but execution always refuses anyone who is not a true Super Admin | §11.4 |
| Validator reference page | Browse the 13 validators without opening a form | **Not built** | §10 |
| Field search projection | A denormalised projection for searching by custom-field value | **Not built** — `FieldSearchProjection` does not exist anywhere in either repository | §11.5 |

### 2.3 Security, scoping and correctness

**Area status: the guards are real, and a deny-by-default authorization harness now exists and is used
by real refusal tests. What those tests do *not* yet do is drive the refusal through the HTTP pipeline
— see the last two rows.**

| Capability | What it is | Status | Test |
|---|---|---|---|
| Permissions | 29 seeded permissions across 4 resources; 7 are platform-only | **Done** | §8.35 |
| Tenant scoping | Ambient DbContext filter on every read | **Done** | §8.35 |
| Platform vs tenant ownership | `TenantId == null` means platform-owned and inherited | **Done** | §8.23, §8.27, §8.35 |
| Field-level security on custom fields | A restricted field is omitted, preserved on save, and refused on explicit write | **Done** | §8.36 |
| Required-vs-restricted exclusion | Refused in both directions | **Done** | §8.36 |
| Visibility-rule enforcement | Value nulled on read, preserved on save | **Done** | §8.34 |
| Url scheme allowlist | `http`/`https` only, re-checked at render | **Done** | §8.12 |
| Reference write gate | A reference can only be stored by a caller who could already read the target, in their own tenant, at that moment | **Done** | §8.20 |
| Reference read gate | The target's name is resolved live through the target type's own `view` permission, never snapshotted | **Done** | §8.20 |
| Spreadsheet formula injection | Every user-derived cell written as text, asserted at write time | **Done** | §8.32 |
| DSR access + erasure participation | Custom-field values are exported and hard-deleted for a subject | **Partial** — covers `identity.user` / `identity.admin` owners only, and declares that scope in the payload | §9.3 |
| Field-level security on file responses | FLS applied to XLSX/CSV/PDF downloads | **Partial** — a ratchet: the 8 existing file routes are frozen and a *new* unenforced one throws outside Production; each exporter must apply FLS itself, and the two CustomFields exporters do | §8.32, §10 |
| Authorization test harness (P-7) | A test caller that denies by default, so a deleted permission check fails a test | **Done** — `FakeCurrentUser` in `TestCommon`, deny-by-default, mirroring production semantics; thirteen suites migrated onto it | §11.7 |
| Authorization refusal tests | Tests that a caller without permission is actually refused | **Partial** — real refusal tests exist for Custom Fields (value reads, the cross-module permission case, the cross-tenant case, and the Super-Admin gates on ops/draft/publish). They run at **handler level**, so the HTTP pipeline itself — routing, filters, middleware ordering — is still unproven, and no other module has refusal tests at all | §11.7 |

### 2.4 Data operations (platform Super Admin only)

**Area status: complete. Every operation in this table is built, including the type-change job and its
rollback, and the snapshot purge behind them.**

| Capability | What it is | Status | Test |
|---|---|---|---|
| Definitions backfill | Create `FieldDefinition`/`FieldVersion`/`FieldOption` twins | **Done** | §8.37 |
| Values backfill | Copy `CustomFieldValue` rows into `EntityFieldValue` | **Done** | §8.37 |
| Reconciliation report | Read-only parity check between the two value tables | **Done** | §8.37 |
| Orphan twin sweep / twin repair | Fix twins the early dual-write missed | **Done** | §8.37 |
| Date → DateOnly move | Migrate pre-Wave-3.1 Date values onto their own column | **Done** | §8.37 |
| Group stable-key backfill | Assign keys to groups that predate the column | **Done** | §8.28, §8.37 |
| Read cutover flags | Serve values from the new table, per entity type, per tenant | **Done** — off everywhere by default | §12.6 |
| Field type-change job + rollback | Convert every stored value when a field's type changes | **Done** — nine allowed conversions, per-row snapshot before conversion, rollback by job-run id | §11.4 |
| Prior-value snapshot purge job | Delete expired rollback snapshots | **Done** — hourly, hard delete past a seven-day expiry | §11.3 |
| Reference cleanup on target delete | Null the target pair on every value pointing at a deleted record | **Done** — driven from the transactional outbox, both value tables | §8.20, §9.1 |
| Dual-write column drop (Step 1.5 Part B) | Retire the legacy value columns for good | **Not started** — gated on operations, not on code (§11.5). **Never run it autonomously.** | §12.6 |

### 2.5 The honest overall picture

- **Value entry is finished** for twenty of the twenty-two types that exist. Nothing about defining a
  field, filling it in and reading it back is missing, references included. The other two — File and
  Image — are finished for definition, storage, validation and the owner-pair security fence; **only
  the attach step itself is missing**, because no owner-scoped media picker or uploader is wired to
  the record being edited yet.
- **Administration no longer has a genuinely screenless capability.** Visibility rules, value-type
  conversion and field-version drafts/publishing all have real dialog or drawer screens now, each
  reached from a field's own row-actions menu rather than a standalone route — that per-field
  placement, not a missing screen, is why none of them has a sidebar nav entry. Shared option sets is
  a full standalone page rather than a per-field dialog, and now has the nav entry to match (§11.2).
  What is left is narrower: field-version drafts still cannot be **edited** in place (§11.6), and the
  value-type dialog is reachable by any `custom-fields.update` holder even though execution is
  Super-Admin-only (§11.4).
- **`RichText`, `File` and `Image` are built, not merely designed** (§11.1) — Wave 3.4, shipped
  2026-08-23. `RichText` is complete end to end, its editor included, and its markup carve-out in the
  global sanitization filter is live. `File` and `Image` are complete for definition, storage,
  validation and the owner-pair security fence that scopes a media value to the caller's tenant; **the
  one thing neither can do yet is be attached** — there is no owner-scoped media lookup and no uploader
  wired to the record being edited, so today's control can only preserve or clear an existing value.
- **The wave containing the type change is closable on its own terms now.** A field's type can be
  changed on a table holding real data, and a rollback restores the prior state from a per-row
  snapshot captured before conversion, and both are driven by a real dialog, not just the two
  endpoints.
- **Authorization now has real refusal tests, but only at handler level and only in this module.**
  Manual authorization testing therefore remains informative rather than redundant (§11.7).

---

## 3. Concepts and vocabulary

**Definition.** One custom field: an entity type, a machine key, an English label (Arabic optional),
a value type, a Required flag, a sort order, and optionally options, a validator, a group, and the
two classification flags. Definitions live on `CustomField`, with a mirrored twin on
`FieldDefinition`/`FieldVersion`/`FieldOption` (§12.2).

**Entity type.** The record type a definition attaches to, named by a dotted key — `party.person`,
`hrms.staff-member`, `integrations.webhook-subscription`. The registry of these is browsable at
`/custom-fields/entity-types`. 33 of them have a real screen; the rest are API-only.

**Key.** The machine name, matching `^[a-z][a-z0-9_]*$`. Every error message names the key, not the
display label. Keys are what field-level security, visibility rules and the value payload are all
keyed on.

**Value.** One record's answer for one definition. Stored on `EntityFieldValue` (and, during the
migration, mirrored on the legacy `CustomFieldValue`), addressed by
`(TenantId, EntityTypeKey, OwnerEntityId, CustomFieldId)`. There is no foreign key to the owning
record — the link is the key pair.

**Owner versus target.** Both value tables carry an `EntityTypeKey` *and*, since references shipped, a
`ValueTargetEntityTypeKey`. They are not synonyms and the `Target` infix is the whole distinction:
`EntityTypeKey` is the **owner's** record type — the Admin the field hangs off — while
`ValueTargetEntityTypeKey` is the **target's** — the Employee it points at. Reading one for the other
is the single easiest mistake to make against these tables.

**Versions.** `FieldVersion` is the versioned shape of a definition, and it is what a visibility
rule and an option set bind to. `FieldVersionStatus` is `Draft = 0`, `Published = 1`,
`Deprecated = 2`, `Archived = 3`. **Statuses now move.** `CreateFieldVersionDraftCommand` mints a
draft as a complete clone of the published version — scalars, options and visibility rules —
`PublishFieldVersionCommand` promotes that draft while deprecating the incumbent, both status writes
in one save, and `DiscardFieldVersionDraftCommand` abandons a draft by moving it to `Archived`.
All four verbs, including a chain read, are routed under `custom-fields/versions` (§11.6). Two
things to hold: a field *create* still stamps `Published` directly, so an ordinary field has exactly
one live version and never passes through `Draft`; and **nothing edits a draft**, so publishing one
today changes the version number and nothing else.

A discarded draft is **archived, never deleted, and its version number is never reused** — so a gap in
the numbering is the trace of a discard. That is not a stylistic choice: the next version number is
`Max(VersionNumber) + 1` over a read that excludes soft-deleted rows, while the unique index on
`(FieldDefinitionId, VersionNumber)` carries no `IsDeleted` filter, so a soft-deleted draft would make
the following draft claim a number the index still holds.

**Reference target pin.** An optional per-definition declaration of which record type a reference
field may point at — `CustomField.ReferenceTargetEntityTypeKey`, on the wire
`referenceTargetEntityTypeKey`, labelled **Target Entity Type** on the form. Null means unpinned,
which is legal and permanent, not a misconfiguration. Distinguish it from the target key stored on
each *value*: the pin constrains future writes, the value records what it actually pointed at (§4.3).

**Options.** A Select or MultiSelect field's allowed values.

**Authored as a repeatable bilingual row editor** — one row per option, with an English label and an
optional Arabic label side by side, plus Add and Remove controls. It is **not** a free-text textarea;
an earlier revision of this guide said it was, and the component's own comment records the change
("was a `one option per line` textarea, which could not express an Arabic label").

**Stored as two parallel newline-delimited columns**, `Options` and `OptionsAr`, positionally aligned —
entry N in the Arabic column is the Arabic label for entry N in the English one. Storage and authoring
differ here, and it is worth holding both in mind: the row editor is what you see, the parallel lists
are what a schema export and a direct API call carry. Blank lines are dropped and every line trimmed,
by one shared parser used by both the read and the write side, so they cannot disagree about the list. The structured `FieldOption` rows behind the string
carry stable keys, colours, icons and a three-state lifecycle (`Active = 0`, `Deactivated = 1`,
`Deleted = 2`); an operator never edits those directly.

**Groups.** A named, ordered bucket for one entity type's fields, at `/custom-fields/field-groups`.
A group carries an immutable `StableKey`. A field belongs to at most one group, and a group belongs
to exactly one entity type.

**Tenant vs platform ownership.** Ownership is **derived, never stored**: `TenantId == null` means
platform-owned and inherited by every tenant. There is no ownership enum anywhere, deliberately —
a second stored copy of the same fact is something the existing tenant guards could silently
disagree with. Consequences an operator sees:

- A tenant admin's definitions and groups are tenant-scoped. A platform Super Admin with no tenant
  selected creates **global** ones instead.
- A tenant admin sees a global definition or group with a "Global" badge and **no** edit, delete or
  move controls — not disabled ones, absent ones, because the server would refuse them.
- A platform-owned field's *history* is Super-Admin-only, and its *usage* is counted across every
  tenant that inherited it.
- Global definitions skip the per-tenant field quota entirely.

**Entitlement and quota.** `CustomFields.Access` and `CustomFields.Enabled` are both Boolean
features defaulting to `"false"`. `CustomFields.Fields.MaxPerTenant` is a numeric quota defaulting
to `"0"` — meaning no fields at all — where `-1` is unlimited. The provider declares one default per
feature; per-edition values are assigned elsewhere, not in this module, so do not read the defaults
above as "what the Free edition gets".

---

## 4. The twenty-two value types

Every definition has exactly one value type, chosen at creation and **never changeable through the
edit form**. The admin form carries the value type as a hidden field on edit, and the update command
has no `ValueType` member at all, so there is nothing for a client to lie about. A type change is a
separate, Super-Admin, snapshot-and-rollback operation on its own endpoint, restricted to nine
conversions — see §11.4.

### 4.1 Overview

Enum numbering is `CustomFieldValueType`, and it is what a raw API call submits.

| # | Type | Storage column(s) | Checked on save | Validator? |
|---|---|---|---|---|
| 0 | **Text** | `ValueText` — 4000 chars | Length ≤ 4000; then the attached validator, if any | **Yes — the only one** |
| 1 | **Number** | `ValueNumber` — `decimal(18,6)` | Must parse as a number | No |
| 2 | **Boolean** | `ValueBoolean` | Strict `bool.TryParse` | No |
| 3 | **Date** | `ValueDateOnly` | Must parse as a date | No |
| 4 | **Select** | `ValueText` (+ `ValueOptionId`) | Must exactly match one configured option | No |
| 5 | **LongText** | `ValueLongText` — unbounded DB text | Length ≤ 10,000 | No |
| 6 | **DateTime** | `ValueDate` + `ValueTimeZoneId` (100 chars) | Parseable instant **and** a recognised timezone id | No |
| 7 | **MultiSelect** | `ValueText` (newline-joined) + one `EntityFieldValueOption` row per selection | Each label must be a configured option; ≤ 19 selections; no duplicates | No |
| 8 | **Email** | `ValueText` | Length ≤ 4000; then structural parse | No |
| 9 | **Url** | `ValueText` | Length ≤ 4000; then absolute URI with scheme `http` or `https` | No |
| 10 | **Phone** | `ValueText` | E.164 shape: `+`, first digit 1–9, 8–15 digits | No |
| 11 | **Percent** | `ValueNumber` | Numeric, 0–100 inclusive | No |
| 12 | **Rating** | `ValueNumber` | Whole number, 1–5 inclusive | No |
| 13 | **Currency** | `ValueNumber` + `ValueCurrencyCode` (3 chars) | Numeric amount **and** exactly 3 upper-case ASCII letters | No |
| 14 | **Duration** | `ValueNumber` | Numeric, not negative | No |
| 15 | **Time** | `ValueText` | Exactly `HH:mm:ss`, hours 0–23 / minutes 0–59 / seconds 0–59 | No |
| 16 | **Color** | `ValueText` | `#` plus exactly 3 or exactly 6 hex digits | No |
| 17 | **EntityReference** | `ValueTargetEntityTypeKey` (100 chars) + `ValueTargetEntityId` | Both pieces present; target type registered; agrees with the definition's pin; id decrypts; **and the caller can currently read the target row** | No |
| 18 | **UserReference** | same two columns | as above, plus the target type must be `identity.user` | No |
| 19 | **File** | same two columns, pinned to `media.file` | As EntityReference, plus the referenced `MediaFile`'s owner pair must be the record being edited | No |
| 20 | **Image** | same two columns, pinned to `media.file` | As File, plus the referenced file's stored content type must start with `image/` | No |
| 21 | **RichText** | `ValueLongText` — unbounded DB text | Raw markup ≤ 50,000 chars, then run through the HTML allowlist sanitizer | No |

Every one of the 22 has a registered handler, and a startup-checked registry proves it: a type with
no handler, no DI registration or no descriptor fails a real named test rather than only a runtime
422.

### 4.2 Required-ness and what counts as empty

**The emptiness check runs before any type check or validator.** A value is empty when it is missing
from the request entirely, or — for a string — is `null` or entirely whitespace. Five types depart
from that, each deliberately:

- **MultiSelect** additionally treats an explicitly submitted empty array `[]` as empty.
- **DateTime** is empty only when **both** the instant and the zone are absent. A half-filled
  DateTime is not empty; it reaches validation and fails loudly there, rather than being silently
  treated as cleared.
- **Currency** applies the same pairing rule: empty only when **both** the amount and the code are
  absent.
- **EntityReference** and **UserReference** apply it too: empty only when **both** the target type key
  and the target id are absent. A half-blank reference is a UI bug, and it is refused with a message
  that says so rather than being written off as a cleared field.

And two things that look empty and are not:

- **A submitted `false` on a Boolean is a real value.** A required Boolean is satisfied by `false`.
- **A submitted `0` on a Rating is a real value.** It is not "unrated"; it reaches the 1–5 range
  check and is rejected exactly as a `6` would be. "Unrated" means genuinely absent.

Outcomes:

- **Required + empty →** HTTP 422, `VALIDATION_REQUIRED`, `The '{key}' field is required.`
- **Not required + empty →** accepted. The type's column(s) are nulled and the row is kept, not
  deleted, so history is not lost.

**The consequence QA hits most often:** a Text field with a validator attached, not marked Required,
silently accepts a single space. The value is treated as cleared and the validator never runs. Only
Required forces that submission to fail, and it fails with the generic required error, not a
validator-specific one.

### 4.3 Per-type detail

#### Text (0)

Stores the submitted scalar's string form in `ValueText`, **with no trimming and no case folding** —
what you type is what is stored. A JSON number or boolean submitted to a Text field is accepted and
stringified (`5` → `"5"`, `true` → `"True"`).

The 4000 limit is a **character** count enforced in application code. On Oracle the underlying
`VARCHAR2` is byte-semantic, so Arabic or other multi-byte text can still trip a database length
error below 4000 characters. That is a known provider difference, not a bug in the check.

Text is the only type that can carry a validator (§5).

- **Failure:** 422, `VALIDATION_MAX_LENGTH`, `'{key}' must not exceed 4000 characters.`

#### Number (1)

Parsed with the most permissive numeric style under the invariant culture, which is **permissive in
ways worth knowing**: `"1,234"` parses as 1234, `"(5)"` parses as −5, `"1e3"` parses as 1000, and
surrounding whitespace is tolerated. There is **no** minimum, maximum, precision or scale check — a
value with more than six decimal places or more than 18 digits reaches `decimal(18,6)` unvalidated,
where it rounds silently or produces a provider error the handler does not catch.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`, `'{key}' expects a number.`

#### Boolean (2)

Accepts a real boolean, or a string via strict `bool.TryParse` — `"true"`/`"false"` in any casing,
surrounding whitespace tolerated. **Rejects** `"1"`, `"0"`, `"yes"`, `"no"`, `"on"`, `"off"`.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`, `'{key}' expects a boolean.`

#### Date (3)

A true calendar date in its own `ValueDateOnly` column. Rows written before that column existed are
still readable through a fallback (`ValueDateOnly` if present, otherwise the calendar date derived
from the old `ValueDate` residue), and a Super-Admin operator command exists to move them across for
real (§8.37).

Two behaviours to know:

- **Parsing assumes and adjusts to UTC.** An offset-bearing input therefore shifts the calendar day:
  `"2026-08-21T01:00:00+03:00"` becomes UTC `2026-08-20T22:00` and stores as **2026-08-20**. A full
  timestamp is accepted and its time silently truncated.
- **A display-side day-shift bug existed and is fixed.** The stored value serialises as a bare
  `"2026-08-21"`, and a client parsing that with the single-argument `Date` constructor reads it as
  UTC midnight and renders it in the viewer's own zone — showing the day *before* for every viewer
  west of UTC. The read path now builds a local date from the three components. If you ever see a
  Date display one day early, that is a regression of this exact bug.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`, `'{key}' expects a date.`

#### Select (4)

The submitted value is **trimmed**, then compared **case-sensitively (ordinal)** against the parsed
option list. `"Medium"` and `"medium"` are different values.

**One silent behaviour to know about, because nothing reports it.** Validation reads the
newline-delimited `Options` string; the option *id* is resolved separately, from the structured
`FieldOption` rows, by exact English-label match on rows whose status is Active. If a label is
present in `Options` but has no Active `FieldOption` row, the save **succeeds**, `ValueText` is
written with the label, and `ValueOptionId` is left null. No error, no warning, no log line. The
label text is the durable value; the id is an optimisation.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`,
  `'{value}' is not one of the allowed options for '{key}'.` — note this message echoes the
  submitted value.

#### LongText (5)

A genuinely separate, unbounded-storage sibling of Text — PostgreSQL `text`, SQL Server
`nvarchar(max)`, Oracle `CLOB` — not a taller box over the same 4000-character column. Renders as a
real multi-line textarea.

The only check is the 10,000-character application cap, enforced before the value reaches the
database. Without it, an over-long value would surface as an unhelpful 500 on at least one provider
instead of a clean 422. Unlike Text's cap, this one *is* exact on Oracle, because `CLOB` is
character-measured.

- **Failure:** 422, `VALIDATION_MAX_LENGTH`, `'{key}' must not exceed 10000 characters.`

#### DateTime (6)

The wire shape is an **object**, `{ "value": <instant>, "timeZoneId": "<IANA id>" }`, not a bare
scalar. That is deliberate: a raw UTC timestamp with no zone would be indistinguishable from the old
pre-`ValueDateOnly` Date behaviour, which is the whole reason DateTime exists as its own type. A
bare string, a number, or a non-string `timeZoneId` all fail as an unextractable payload.

The zone is **required as soon as either piece is submitted**. The admin control shows the zone as a
disclosure next to the instant ("Zone: Africa/Cairo") with a "Change" link that reveals a searchable
picker, sourced from the browser's own `Intl.supportedValuesOf("timeZone")`.

Two caveats:

- **The two timezone errors are the only value-type messages in this module that are not
  localised.** An Arabic client gets English text for them.
- **Zone-id recognition is platform-dependent.** The check is .NET's own timezone lookup, which on
  Windows also accepts Windows ids such as `"Egypt Standard Time"`. "IANA only" is the intent, not
  an enforced constraint. The submitted string is stored verbatim, uncanonicalised.

- **Failures:** unparseable instant → 422, `VALIDATION_INVALID_FORMAT`,
  `'{key}' expects a date and time.` Missing/blank zone → 422, `VALIDATION_INVALID_TIMEZONE`,
  `A timezone id is required.` Unrecognised zone → same code,
  `'{timeZoneId}' is not a recognized IANA timezone id.`

#### MultiSelect (7)

The wire shape is a **JSON array of strings**; a single non-string entry fails the whole payload.
Authoring is identical to Select — same newline string, same editor, same parser — the only
difference is that a value can hold more than one option.

Checks run in this order: selection count ≤ **19**, then each label (trimmed) must be a configured
option, then no label may repeat.

**19 is derived arithmetic, not a round number.** It is the largest count of newline-joined labels
that provably fits the shared 4000-character `ValueText` column at the maximum option-label length.
Do not assume 20. The UI enforces it too: at 19 selections every unselected option becomes
unpickable, and a live "N of 19 selected" counter is shown.

Selection **order is preserved end to end** — what you pick first stays first, on the trigger and on
reopening. That order is the selection order, deliberately not the admin's configured option order.

- **Failures:** over 19 → 422, `VALIDATION_MAX_LENGTH`,
  `'{key}' allows at most 19 selected options.` Unknown label → 422,
  `VALIDATION_INVALID_FORMAT`, `'{value}' is not one of the allowed options for '{key}'.`
  Repeated label → 422, `VALIDATION_UNIQUE`,
  `'{value}' was selected more than once for '{key}'.`
  Submitting `[]` to a **required** field gives the *required* error, not a selections error.

#### Email (8)

Trimmed, then length-checked (≤ 4000 — a defensive guard on the shared column, not a real-world
limit), then parsed structurally with .NET's own address parser plus an exact-match check on the
parsed address. That second check is what rejects a display-name wrapper like
`"Display Name <valid@example.com>"`: the parser accepts it, but a plain Email field has no display
name to keep, so it is rejected rather than silently stripped.

Stored exactly as typed after trimming — **no lowercasing**, because the local part of an address is
case-sensitive by specification. `User.Name+Tag@Example.COM` round-trips byte-identical. Renders as
a `mailto:` link.

Note that `"a@b"` — no top-level domain — **is accepted**; the parser considers it structurally
valid.

- **Failures:** malformed or display-name-wrapped → 422, `VALIDATION_INVALID_EMAIL` (the only type
  that uses this code), `'{key}' is not a valid email address.` Over-long → 422,
  `VALIDATION_MAX_LENGTH`, `'{key}' must not exceed 4000 characters.`

#### Url (9)

Trimmed, length-checked (≤ 4000), then must parse as an **absolute** URI — a bare host like
`example.com` is rejected, not guessed at — and then its scheme must be **exactly `http` or
`https`**. Everything else (`javascript:`, `data:`, `vbscript:`, `file:`, `ftp:`, `mailto:`, …) is
refused.

**This is a security boundary, not a style preference.** A Url value renders as a real
`<a href target="_blank" rel="noopener noreferrer">` anchor, so a stored `javascript:` value would
be stored XSS. As defence in depth the **read side re-checks the scheme** before making a link, so
even a row written before this validation existed can never render as a live dangerous anchor — it
shows as inert plain text instead.

`http://` is allowed on purpose: a tenant storing a plain company site, or `http://localhost:3000`
during setup, is legitimate data and not a webhook delivery target. That is why this is the module's
own allowlist rather than a reuse of the webhook module's stricter HTTPS-only policy.

The stored string is the trimmed original, **not** a canonicalised URI, so
`"HTTPS://Example.COM/A"` is accepted and stored with its original casing.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`, `'{key}' must be an http or https URL.`
  Over-long → 422, `VALIDATION_MAX_LENGTH`, `'{key}' must not exceed 4000 characters.`

#### Phone (10)

Stored as canonical E.164 in `ValueText`, with **no separate region column** — the region is derived
from the number itself for display, both by the picker and by the read-side formatter.

The **server validates shape only**, with a hand-written grammar and no phone library: leading `+`,
first digit `1`–`9` (no leading zero), 8 to 15 digits in total, digits only thereafter. That makes
the accepted string 9 to 16 characters. Internal spaces, dashes and parentheses are **rejected, not
stripped**. There is no separate length error — the shape check covers it.

The **client additionally validates real assignability** through `libphonenumber-js`. The asymmetry
is deliberate: `+10000000000` is shape-valid but is not an assignable NANP number. The picker cannot
construct it; a raw API call can, and the server will take it. That is an accepted data-quality gap,
not a security issue.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`, `'{key}' is not a valid phone number.`

#### Percent (11)

Stores **exactly the number you type**, 0 to 100 inclusive, decimals allowed and preserved to six
places. **A field showing "25%" is stored as `25`, never `0.25`** — this matters to anyone reading
raw data or building an export. The read side appends a `%` by hand rather than using a
fraction-based percent formatter, specifically so a stored `25` cannot render as `2500%`.

The edit control is the shared numeric input, deliberately — there is no separate percent input type
in the product.

- **Failures:** non-numeric → 422, `VALIDATION_INVALID_FORMAT`, `'{key}' expects a number.`
  Out of range → 422, `VALIDATION_RANGE`, `'{key}' must be between 0 and 100.`

#### Rating (12)

A whole number from 1 to 5. `0` is invalid, not "unrated" (§4.2). Fractional values are rejected —
a real difference from Number. `5.0` is stored as a decimal with scale, not truncated to `5`.

Renders as a slider (min 1, max 5, step 1); the read side shows `"N / 5"`. There is no star control
in this version.

- **Failures:** non-numeric → 422, `VALIDATION_INVALID_FORMAT`, `'{key}' expects a number.`
  `0`, any fraction, or anything outside 1–5 → 422, `VALIDATION_RANGE`,
  `'{key}' must be a whole number from 1 to 5.`

#### Currency (13)

The wire shape is an object, `{ "amount": <number>, "currencyCode": "<XXX>" }` — the module's second
two-piece type after DateTime, and its emptiness rule mirrors DateTime's exactly.

**The amount is a plain decimal, not minor units.** A field showing `100.50` is stored as exactly
`100.50`, never `10050`. The design sketch said minor units; this codebase's own billing entities
and pricing engine uniformly store plain decimals, and minor units exist only at the payment
provider's API boundary elsewhere in the product. Following the codebase's convention was the
deliberate call.

**The code check is exact and unforgiving:** exactly three characters, each `A`–`Z`. There is **no
trimming and no uppercasing on the server** — `"usd"` is rejected and `" USD"` is rejected as
length 4. The admin input auto-uppercases and letter-filters as you type, so the UI never constructs
a rejected code, but a raw API call can. **The handler checks shape only**, so a well-formed but
unassigned code such as `"ZZZ"` is accepted. There *is* now a vendored ISO 4217 catalogue in the repo
(`Core.Domain.ReferenceData.Iso4217`, 153 currencies, seeded as a platform option set), and this
validator deliberately does not consult it: codes are already stored, and enforcing membership would
start failing saves on any row holding a shape-valid-but-unassigned or newly withdrawn code. The safe
order is to report first and enforce on new input only.

Both pieces are required together. The form states this in a visible hint and checks it client-side
before calling the API, in addition to the server's own 422. The read side formats through
`Intl.NumberFormat` with `currencyDisplay: "code"` — so `EUR` and `USD` are never ambiguous — falling
back to `"{code} {amount}"` for a code the runtime does not recognise.

- **Failures:** bad/missing amount → 422, `VALIDATION_INVALID_FORMAT`,
  `'{key}' expects a numeric amount.` Bad/missing/lowercase code → 422,
  `VALIDATION_INVALID_FORMAT`, `'{key}' must have a valid 3-letter ISO 4217 currency code.`
  Client-side pairing check → `'{field}' needs both an amount and a currency code.`

#### Duration (14)

**The unit is minutes, always.** A stored `90` means 90 minutes, not 90 seconds. The design sketch
called for an ISO 8601 duration string in seconds; no ISO 8601 duration parser exists anywhere in
this backend, and this codebase's own convention for duration-shaped data — in exactly the
booking/scheduling modules the sketch named as the motivating use case — is a plain count of minutes.

Decimals are allowed for sub-minute precision (`1.5` = 90 seconds) and preserved exactly. `0` is
valid — a legitimate "no buffer". **There is no upper bound at all.** The control shows a visible
"minutes" label; the read side appends the same localised label.

- **Failures:** non-numeric → 422, `VALIDATION_INVALID_FORMAT`,
  `'{key}' expects a number of minutes.` Negative → 422, `VALIDATION_RANGE`,
  `'{key}' must not be negative.`

#### Time (15)

A 24-hour clock time stored as canonical zero-padded `HH:mm:ss` **text**, not a database time type.

**Seconds are mandatory. `"09:30"` is rejected.** This is the single highest-impact tester note on
this type: a native `<input type="time">` submits `HH:mm` by default, so the control is rendered with
a one-second step specifically to enable its seconds field. If a browser or a raw call sends
`HH:mm`, the save fails.

Un-padded input **is** accepted and normalised: `"9:5:0"` stores as `"09:05:00"`. Two submissions of
the same time in different digit widths always converge on the identical stored string. Also
rejected: `"24:00:00"`, `"12:60:00"`, `"12:00:60"`, `"09:05:00.500"`, `"09:05:00Z"`, `"+9:05:00"`,
`"009:05:00"`. The read side parses the stored text into local components and renders through the
browser's locale-aware time formatter.

Text rather than a real time column is deliberate. This codebase already ships a `TimeOnly` column
elsewhere (`FacilityOperations.OperatingPolicy.OpensAt`/`ClosesAt`) which — because the shared
database conventions have no `TimeOnly` mapping branch — persists as a plain lexical string on
Oracle, confirmed from that module's own generated DDL. Text avoids repeating that gap on a new
column. See §10 for the cross-module finding this surfaced.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`,
  `'{key}' must be a valid 24-hour time in HH:mm:ss format.`

#### Color (16)

Accepts `#` followed by exactly 3 or exactly 6 hex digits. Trimmed, then lower-cased, so `#AABBCC`
and `#aabbcc` both store as `#aabbcc`.

**The two shapes are never unified.** `#abc` stays `#abc`; it is not expanded to `#aabbcc`, even
though a renderer treats them as the same colour. Only case is normalised. An 8-digit `#RRGGBBAA` is
rejected.

The control is the product's existing colour picker (a 20-swatch grid plus custom hex entry), reused
here rather than building a second one; it was generalised with an optional translation-namespace
prop so CustomFields' own strings resolve, and gained a real `disabled` prop it had been missing
entirely. The read side shows a small swatch next to the raw hex text.

- **Failure:** 422, `VALIDATION_INVALID_FORMAT`,
  `'{key}' must be a valid hex color, e.g. #RRGGBB or #RGB.`

#### EntityReference (17)

**What it is for.** A field on one record that points at a record in another table: "Reporting
Manager" on an Admin holding a Staff Member; "Primary Contact" on a booking holding a Party Person.
It is the capability the whole module was built toward, and it is the only value type whose
correctness depends on another module's permissions rather than only on its own parsing.

**The wire shape is an object, `{ "entityTypeKey": "hrms.staff-member", "entityId": "<encrypted>" }`,
and it is the same object in both directions.** Read it, edit it, send it back unchanged and it
round-trips. There is no asymmetry to code around: the read response uses `entityTypeKey` and
`entityId`, and the write payload uses `entityTypeKey` and `entityId`. If you have seen the name
`encryptedEntityId` in a C# signature, that is a CLR parameter name on an internal parse-time record;
it is not a wire name, it appears in no request or response, and a client that sends it will have its
whole payload refused as unreadable.

**How a value is stored: a target entity-type key plus the target's own id**, in two dedicated
columns (`ValueTargetEntityTypeKey`, `ValueTargetEntityId`) on both value tables. Neither piece means
anything alone — an id with no key cannot be dispatched to a module, and a key with no id names a
table but no row — so they are always written together and always cleared together.

**The id is encrypted on the wire in both directions,** because it is another module's primary key.
Pass it back byte for byte; do not trim it, re-encode it or attempt to read it. A stale or tampered
id becomes a clean 422, never an exception.

**Nothing about the target is snapshotted.** No display name is stored alongside the id, and that is a
security decision rather than a storage one: a stored name would be readable by anyone holding the
*owner* record's view permission, while the name itself is guarded by the *target* type's own
permission resource. So the only way a reference ever renders as a name is a live resolve, which
re-applies the target type's permission and the owning module's tenant filter on every read. The
practical consequence is that a reference in a **table column** shows a badge plus the target's
entity-type key — which table, never which row — and the name appears only in the record's own form.

**Which record types you can point at.** Only entity types with a registered lookup provider are
selectable. Today there are **six**: `hrms.staff-member`, `identity.user`, `party.person`,
`identity.admin`, `organization.team` and `organization.branch` — the last three landed in Wave 4.2,
gated behind `admins.view`, `teams.view` and `branches.view` respectively, the same way the first three
are gated behind their own module's `view` permission. An entity type with no provider is refused with
a distinct answer, not returned as an empty list — the picker can therefore tell "nothing matched your
search" from "this record type is not available in this deployment". The type list you are offered is
filtered server-side to the types you actually hold `view` on, so an empty list is a legitimate answer
meaning "you may not reference anything".

**What the three Wave 4.2 rows carry.** An `identity.admin` row shows the admin's name — falling back
to the username if both name parts are blank — with the **username** as the secondary line, and
deliberately never the email address, phone number, role names or `IsSuperAdmin`: the same
person-provider trade `identity.user` and `hrms.staff-member` make, cut even narrower because an admin
row is the most sensitive thing this seam points at. An `organization.team` row shows only the team's
**name**, with no secondary line — a team has no PII to withhold, but its one disambiguator (the owning
department's name) is not on the paged projection, so two identically-named teams in different
departments render identically today. An `organization.branch` row shows the branch's name with its
**TimeZone** as the secondary line, an operational attribute already on the branches screen and exactly
what tells two branches both named "Main" apart.

**How to define one.** Pick `Entity Reference` as the value type. A second select then appears,
**Target Entity Type**, listing every referenceable type as `Name (key)` grouped by owning module,
with **`Not pinned — any allowed type`** as its first option. It is optional and never marked
required. The names in that list come from the server, not from the translation files, so they read
the same in Arabic as the registry declares them.

**How to pin a target type, and what happens unpinned.** Choosing a type pins the definition: every
future value on that field must name that type, and a value naming a different one is refused at save
time with a message naming both the expected and the submitted type. Leaving it unpinned is legal and
permanent — it means "any allowed target, named per value" — and it is what every reference field
created before the pin column existed already is. Unpinned is *not* a misconfiguration, and nothing
refuses a write because of it.

Re-pointing a pinned field does **not** touch stored values. Each keeps pointing at the record it
points at now and still reads back correctly; what changes is that the next save of a record whose
value is of the old type will be refused until that value is picked again. The definition form says
this in the helper text, because "I changed the target type and now one record will not save" is
otherwise a bug report.

**How to fill one in.** On a pinned field the control is a single searchable picker. On an unpinned
one a **record-type** combobox appears first and the record picker stays inert until a type is chosen.
The picker searches server-side with a 300 ms debounce, has no minimum query length (opening it loads
the first unfiltered page), pages 20 at a time behind an explicit **Load more** button, and marks a
dormant-but-still-selectable row with an `(inactive)` badge. `inactive` never means deleted — a
deleted row does not resolve at all.

One known limit worth knowing before you file it: **a populated unpinned field shows no type
selector.** The control is handed the value's own target type, so re-picking is confined to that type
until you clear the field, which brings the selector back.

- **Failures at save time**, all naming the field key:
  - one piece missing → 422, `VALIDATION_INVALID_FORMAT`, `'{key}' needs both a record type and a record.`
  - unregistered target type → 422, `ENTITY_UNKNOWN_TYPE`, `'{value}' is not a record type this system recognises.`
  - target type outside this value type's allowlist → 422, `VALIDATION_INVALID_FORMAT`, `'{key}' can only reference: {allowed}.`
  - target type disagrees with the pin → 422, `VALIDATION_INVALID_FORMAT`, `'{key}' only accepts references to '{expected}', but '{actual}' was submitted.`
  - id will not decrypt → 422, `ENTITY_INVALID_ID`, `The referenced record id for '{key}' is invalid.`
  - **caller cannot read the target row** → 403, `AUTH_FORBIDDEN`, `The record referenced by '{key}' either does not exist or you do not have permission to reference it.` This one deliberately merges "does not exist" with "not yours to read"; the reference-failure table below explains why that merge is right on the write path and wrong on the read path.
- **Failures at definition time**, naming the value type rather than a field key, because the admin's
  question is "what may I choose":
  - target key sent for a type that targets nothing → 422, `A target record type can only be configured on a reference field, not on '{valueType}'`
  - unregistered → 422, `'{value}' is not a registered entity type, so a reference field cannot be pointed at it`
  - outside the allowlist → 422, `A '{valueType}' field can only target: {allowed}.`

#### UserReference (18)

The same type, narrowed to one target: **`identity.user`, and nothing else.** It is a distinct value
type and a distinct handler rather than an `EntityReference` that happens to be pinned at a user,
because the narrowing is code-owned policy and must not be something an admin can widen.

Three sibling identity types are deliberately excluded, and the reasons are worth knowing because
"why can I not point a UserReference at an Admin" is a question a tester will ask:

- **`identity.admin`** — pickable as an `EntityReference` target since Wave 4.2
  (`IdentityAdminLookupProvider`), so the old answer ("no picker exists") no longer holds, but still not
  a legal `UserReference` target. The picker itself is tenant-safe: it resolves `admins.view`'s
  effective data scope and excludes platform-owned admins on both the paged search and the by-id
  resolve. The gate this exclusion actually turns on is a different one — `UserReference`'s write-time
  check runs through `IEntityReadAuthorizer`, which calls `IEntityExistenceRegistry.ExistsAsync` with
  `tenantId: null` and therefore leans on the ambient EF filter (`TenantId == null || TenantId ==
  CurrentTenantId`) instead of the scoped lookup path. That filter still admits a platform-owned admin
  to every tenant, so admitting `identity.admin` here would let a caller who holds a platform admin's
  id write a reference to it that no picker ever offered. Closing that needs a tenant-bound existence
  path for admins, not a one-line addition to this allowlist.
- **`identity.theme`** — no tenant scoping at all, and not a person.
- **`identity.user-group`** — tenant-scoped and safe, but a group is not a user.

Because the allowlist has exactly one member, **the pin is redundant and the form does not offer
it**. Choosing `User Reference` shows no Target Entity Type select. An unpinned UserReference field
still reports `identity.user` as its target on the values read, so a client never has to guess — and
a pin, if one was somehow stored, can only narrow, never widen, because the allowlist is checked
first.

Everything else — wire shape, storage, encryption, the write-time read gate, the live resolve, the
failure messages — is identical to `EntityReference`. The only visible differences are the badge label
and the absence of the type selector.

#### What an operator actually sees when a reference will not resolve

Four outcomes, and they read differently on purpose, because the fix differs in each case. Conflating
the first two is exactly what leaves a dangling reference invisible for a year — a single grey dash
for both "you may not see this" and "this is gone" tells nobody to do anything.

| What happened | HTTP | What the form says | What fixes it |
|---|---|---|---|
| **You have no permission to view that record type** | 403 | *"The stored value is fine, but you don't have permission to view this type of record, so its name can't be shown. Ask your system administrator to grant you view access."* | **A role change.** The value is intact. The field goes read-only and loses its clear control, so you cannot destroy a value you cannot see. |
| **The referenced record no longer exists** | 404 | *"The referenced record can't be found. It was deleted, or it belongs to an organisation you can't see — either way this field now points at nothing. Choose a different record, or clear the field."* | **A data change.** The field stays fully editable; re-picking or clearing is the repair. |
| **The stored reference is malformed** | 422 | *"The reference stored in this field is malformed and can't be read at all. Choose a record again to replace it."* | **A data change**, and the field is additionally marked invalid. Reachable through out-of-band corruption or a stale client id. |
| **A transient lookup failure** | 500 / network | *"Couldn't load the referenced record just now. The reference itself is fine — please try again."* | **Nothing.** This explicitly does **not** mean the value is broken, and it is the only one of the four that offers a Try again button. |

Two notes on the 404. It merges three underlying facts — deleted, soft-deleted, and belonging to a
tenant you cannot see — and that merge is deliberate: distinguishing them would turn the resolve
endpoint into a probe for whether an id exists in an invisible tenant. And it is safe to say "gone" at
all only because of the write gate: whoever stored the reference could already read the target at the
time, so being told it no longer resolves reveals nothing they did not already know.

One rough edge, so you do not chase it: a reference pointing at an entity type whose **owning module
is not composed into this deployment** lands in the fourth row and offers a Try again button that
cannot help. The search panel gets this right and says *"This type of record isn't available in this
deployment"*; the resolve path collapses it into the generic transient message.

#### What happens when a referenced record is deleted

Nothing is left dangling and nothing is destroyed. **The reference is cleared automatically**, and
only the pointer goes.

Concretely: when a Staff Member, Party Person, User, Admin, Team or Branch is deleted, the owning
module raises a delete event inside the deleting request — in the same database transaction as the delete itself, so
either both commit or neither does. The event is delivered through the existing transactional outbox
to a Custom Fields handler, which nulls `ValueTargetEntityTypeKey` and `ValueTargetEntityId` on every
value row pointing at that record, on **both** value tables, across **every** tenant.

What survives: **the value row itself.** It is updated, never deleted and never soft-deleted. It keeps
its `FieldVersionId`, its `CreatedAt`/`CreatedBy`, its place in the owner's value set, and every other
value column untouched. One honest detail — the clear is a write, so `ModifiedAt` and `ModifiedBy` are
re-stamped, and `ModifiedBy` lands as **null** because the outbox runs with no signed-in caller. The
creation half of the audit trail is intact; the modification half records the sweep, not a person.

Three properties to hold when testing:

- **It is idempotent.** Delivery is at-least-once, and clearing an already-null pointer changes
  nothing, so a redelivered event is harmless. There is no dedup table and none is needed.
- **It is not a periodic sweep, and could not be.** A background job has no tenant context, so every
  tenant-scoped existence check would report "does not exist" and a sweeper acting on that would clear
  every reference in every tenant. The event works precisely because it is raised where the tenant and
  the delete permission are both real.
- **In a split deployment it would not fire.** The event is an in-process domain event; in the
  monolith this product ships, that reaches every module. If Custom Fields ever ran as its own
  service the columns would keep their references until an integration-event counterpart existed —
  and the read side renders that honestly as "this record can't be found" rather than as a blank.

Rollback snapshots are deliberately **not** swept. A snapshot holds its prior reference inside a JSON
payload the paired index cannot reach, it is never a live read path, and the purge job physically
deletes it at expiry — so a stale reference inside one leaves on its own clock.

#### File (19)

Shipped Wave 3.4, 2026-08-23. Mechanically a reference — `FileValueTypeHandler` extends
`EntityReferenceValueTypeHandler` exactly as `UserReferenceValueTypeHandler` does, pinned to the single
code-owned target key `media.file`. Everything §4.3's `EntityReference` section says about the wire
shape, encryption, the read gate and the four resolve outcomes applies unchanged. Test manual: §8.21a.

**One extra check on top of the inherited ones: the owner-pair fence.** `MediaFile.TenantId` is
nullable, and the ambient tenant filter (`TenantId == null || TenantId == CurrentTenantId`) admits a
tenant-global file — a branding logo, anything uploaded with no tenant context — to every tenant. The
inherited read gate resolves through that same filter, so on its own it would let a caller attach any
readable file in any tenant to a record in theirs. The fence closes it: a File value is accepted only
when the referenced `MediaFile`'s `(OwnerEntityTypeKey, OwnerEntityId)` **is** the record being saved.
A null or half-null owner pair always fails — "belongs to no record" must never be read as "belongs to
this one." The mismatch refuses with `AUTH_FORBIDDEN` (403) and names no owner, so the message cannot
be used to learn who does own a file you may not attach.

**The one thing this type cannot do yet, in the product today: be attached.** The control preserves a
stored value and clears one — both complete, correct operations — and states in the field's own hint
text that attaching is unavailable here rather than showing an empty picker that reads as "no records
exist." Three specific pieces of missing server surface, not one, are why: the `/entity-lookup` route
takes no owner filter, so there is nowhere to ask for "media owned by this record"; no
`IEntityLookupProvider` is registered for `media.file` at all, so it can be neither searched nor
resolved through that registry; and on a create form there is no owner record yet for a newly uploaded
file to belong to. An upload session can now *name* an owner (the fix that shipped alongside this
type — see §11.1) — but nothing in the product calls it with one yet. Do not test-file this as "the
picker is missing a search box"; the picker's absence is the honest state of three unbuilt server
pieces, not a frontend oversight.

| What you can do today | Outcome |
|---|---|
| Open a record whose File field already holds a value (seeded directly, not through the UI) | The stored file's presence is shown, with a **Clear** control |
| Clear it | Accepted — the value is nulled, same as any optional field cleared |
| Look for a way to attach a new file | **None exists.** The field states this in its own hint text |
| Submit a value via a raw API call, pointing at a file whose owner pair matches the record | Accepted — this is how the fence's own tests exercise the type today, and it is the only way a File value can be created in this release |
| Submit a value pointing at a file with no owner pair, or a different owner | Refused: `AUTH_FORBIDDEN`, naming no owner |
| Submit a value pointing at a non-existent or undecryptable file id | Refused: `ENTITY_NOT_FOUND` **as the wire code, but a 422** — this one is `Error.Validation`-wrapped despite its code, not `Error.NotFound`, so do not expect a 404 |

#### Image (20)

`File`'s sibling in every respect but one, shipped the same day. Same base class, same `media.file`
allowlist, same owner-pair fence, same current attach-path gap — read §4.3's `File` section first;
this one only covers the difference. Test manual: §8.21b.

**The extra check: the referenced file's stored content type must start with `image/`.** That content
type is the one recorded at registration, never a re-sniff of the bytes — a real limit worth holding
onto, because it means this check is a field-*shape* guard, not a promise that the stored bytes decode
as an image, and nothing about it makes an Image field safe to render as trusted content on its own.
A mismatch refuses with `VALIDATION_INVALID_FORMAT` (422) — **Validation, not Forbidden**, deliberately:
the caller may read this file and may attach it to this record, it is simply the wrong *kind* of file
for this field, which is a statement about shape rather than authority. Reporting it as Forbidden would
send someone to check permissions for what is really "you picked a PDF."

- [ ] Everything in §8.21a (`File`) applies. Test only the addition: submit a value pointing at a file
      whose content type is not `image/*` (a PDF, say) but whose owner pair is otherwise correct.
      **Expect** `VALIDATION_INVALID_FORMAT`, not `AUTH_FORBIDDEN` — confirms the two checks report
      different failure kinds even though both run inside the same method.

#### RichText (21)

Shipped the same day, and the one of the three with **no outstanding gap** — fully built end to end,
editor included. Test manual: §8.21c.

**Storage is `ValueLongText`**, the column `LongText` already owns, so this type needed no new column
and no migration. **The wire shape is a one-key object, `{ "html": "<p>…</p>" }`, and a bare string is
refused rather than accepted-and-sanitized.** That is not a style preference: `InputSanitizationMiddleware`
strips HTML tags from every request-body string except paths explicitly exempted in
`InputSanitizationOptions.HtmlBearingRoutes`, and the exemption for this route is the path
`values.*.html` — pinned to the `html` member specifically, not to any field named `html`, because a
field key is only validated `^[a-z][a-z0-9_]*$` and a bare-name exemption would have handed a plain
Text field called `html` the same unsanitized pass-through. A bare string submitted at `values.myField`
matches no exempt path and would already have had every tag stripped by the time a handler saw it —
accepting it would mean reporting success while silently destroying the paragraphs, links and lists
inside it. Refusing outright is the only honest answer, and confirms the carve-out is load-bearing:

- [ ] Submit a bare string (not wrapped in `{ "html": ... }`) directly via a raw API call. **Expect**
      `VALIDATION_INVALID_FORMAT`, `richTextInvalidShape`.

**The cap is 50,000 raw characters — five times LongText's own 10,000 — measured on the markup you
submit, before the sanitizer runs, not after.** Capping the input rather than the output is the point:
handing an unbounded body to a real HTML parser is itself the denial-of-service risk the cap exists to
prevent, and measuring afterward would mean doing all that expensive parsing first and declining to
keep the result. The product's own editor mirrors this exactly — it counts raw HTML client-side, the
same quantity the server measures, and does **not** hard-block typing past the cap (a `maxLength` that
silently swallows pasted content is the single most-complained-about text-field behaviour, so this
control refuses to do it, matching `LongTextCustomFieldControl`'s own stance).

- [ ] Author formatted content past 50,000 raw characters (easiest via a few large pasted blocks).
      Confirm the on-screen counter turns red / over-limit but typing is **not** blocked. Save. **Expect**
      `VALIDATION_MAX_LENGTH`, `richTextTooLong`, naming 50,000.

**What is stored is sanitized markup, run through the HTML allowlist sanitizer — no `style` attribute,
no `img` tag.** Both exclusions are deliberate: an inline `style` lets untrusted content overlay the
surrounding product UI, and a remote image URL is a tracking beacon that fires for every later viewer.
**There is no reject-on-change.** The sanitizer normalizes as it parses — unclosed tags get closed,
attribute quoting gets regularised — so ordinary, honest editor output changes under it constantly, and
refusing every save that changed would refuse honest saves at a rate that has nothing to do with
security. The product sanitizes and stores instead, and what keeps that from being silent rewriting is
the read path: it returns exactly the stored value, so the editor shows precisely what was kept the
next time the field loads, rather than telling someone their input was accepted verbatim when it
wasn't.

- [ ] Author content including a `style` attribute (via pasted HTML, if the editor's toolbar does not
      expose one directly) and, separately, an `<img>` tag. Save, then reopen the record. Confirm both
      are gone from what loads back — not merely hidden by the editor, actually absent from the stored
      value.
- [ ] Clear the editor completely and save. Confirm the value reads back as empty (`null`), not as
      `{ "html": "" }` — the two are different requests on the wire, and only the first is "this field
      was never filled in."

#### 4.3a Why File and Image but not RichText still have a gap

Worth holding as one fact rather than three, because it explains why the same wave shipped one type
complete and left two with a real, product-visible hole. `RichText`'s only dependency was a sanitizer
and a filter carve-out — pure application-layer work, entirely inside this module's and the shared
middleware's own code, so once written it needed nothing from outside to be reachable end to end. `File`
and `Image` additionally needed a **cross-module capability that did not exist yet**: a way to know
which record a piece of media belongs to, expressed as a searchable, owner-scoped lookup. `MediaFile`
now carries that owner pair and an upload session can now name one (P-2, §11.0) — but *using* it from a
create-or-edit form needs a media-specific `IEntityLookupProvider` and an uploader that knows the
current record before that record has been saved, and neither exists yet. That is real, scoped feature
work for a future wave, not a defect in this one.

### 4.4 Cross-type behaviours a tester will hit

- **A save is all-or-nothing.** The first field that fails validation returns immediately and
  nothing is persisted — not even the fields that were fine.
- **A PUT is a full replace.** Every active field's value is sent every time. A field you clear
  stores as cleared (row kept). A field you never touch keeps its stored value only because the
  client echoed it back, *except* for restricted fields (§6) and rule-hidden fields (§7), which the
  server preserves for you.
- **Unknown keys are rejected**, not ignored: 422, `Unknown custom field key(s): {keys}.`
- **Many different malformed payloads collapse into one message.** A JSON array sent to a scalar
  type, an object sent to a scalar type, a bare scalar sent to DateTime/Currency/MultiSelect/either
  reference type, a non-string `timeZoneId`, `currencyCode`, `entityTypeKey` or `entityId`, and a
  number outside decimal range all produce `VALIDATION_INVALID_FORMAT` with
  `Unsupported value type for '{key}'.` So does a corrupt persisted value type. If you get that
  message, widen your suspicion beyond the value you just typed.
- **One corrupt definition fails the whole save.** The value-type lookup runs for every active
  definition on the entity type before any per-field skip, so a single definition holding an
  out-of-range value-type integer 422s every save on that record type, naming that one field.
- **The bulk read is capped at 100 owner ids** per request: 422,
  `Cannot request values for more than 100 records at once`.
- **A unique-constraint race is handled**; every other database exception is not. A duplicate-row
  race converts to `ENTITY_ALREADY_EXISTS`. Any other `DbUpdateException` — including a
  length or precision overflow a handler did not catch — escapes as a **500**.

---

## 5. Text-field validators — the 13 presets

A validator is an **optional** extra format check attachable to a **Text field only**. There is no
free-text or regex entry anywhere in the product: you pick one of 13 closed, developer-built presets
from a dropdown. Tenant-authored regex is a real denial-of-service risk, so the set is fixed and
curated instead.

Three independent layers enforce Text-only: the definition-time gate, the fact that only the two
definition write handlers call that gate (and the update handler reads the value type off the loaded
entity, never off the request), and the fact that validator dispatch exists solely inside the Text
handler.

**Every pattern-driven validator runs under a 100 ms match timeout.** A timeout is reported as an
ordinary validation failure, deliberately indistinguishable from a malformed value to the caller, and
logged at Warning server-side.

### 5.1 The 7 fixed-format validators (no parameter)

| Validator | Admin label | What it checks | Max length | Valid | Invalid |
|---|---|---|---|---|---|
| `Iban` (0) | IBAN | ISO 13616 shape, then a real MOD97-10 checksum | 34 | `DE89370400440532013000` | `DE88370400440532013000` (right shape, wrong check digit) |
| `EgyptianNationalId` (1) | Egyptian National ID | 14 digits: century marker, calendar-plausible `YYMMDD`, 7 more digits — **structure only** | 14 | `29005150112345` | wrong length, or an impossible month/day |
| `SaudiNationalId` (2) | Saudi National ID | 10 digits starting `1` (citizen) or `2` (resident), then a real Luhn-family checksum | 10 | `1234567897` | `1234567890` |
| `EmiratiNationalId` (3) | Emirati ID (UAE) | `784-YYYY-XXXXXXX-C`, hyphens optional — **structure only** | 18 | `784-1990-1234567-8`, `784199012345678` | wrong length or wrong `784` prefix |
| `Imei` (4) | IMEI | 15 digits, then a real Luhn checksum | 15 | `490154203237518` | `490154203237519` |
| `SwiftBic` (5) | SWIFT / BIC Code | ISO 9362 shape, 8 or 11 characters, **upper-case matched as-is** | 11 | `DEUTDEFF`, `DEUTDEFF500` | `1EUTDEFF` |
| `VehiclePlate` (6) | Vehicle Plate Number | 2–15 characters of letters, digits, space or hyphen — **deliberately permissive, no country format** | 15 | `ABC 1234` | `!!invalid!!` |

**Two checksums are deliberately not implemented.** Egypt and the UAE have never published their
check-digit algorithms, and every community reconstruction found during research disagreed with the
others. Shipping a wrong guess would reject real, valid IDs, which is worse than not checking. The
Egyptian governorate-code list is likewise deliberately not enumerated.

For the three that do have checksums, the order is fixed: shape check first, checksum second, because
the checksum routines assume the shape already matched.

### 5.2 The 6 parameterized validators

Each requires a non-blank **Validator Parameter**. Supplying one to a fixed-format kind, or omitting
one here, is refused at definition time.

| Validator | Admin label | Parameter | Check |
|---|---|---|---|
| `PostalCode` (7) | Postal Code | One of 7 country codes, from a dropdown | Value matches that country's real postal format (max length 16) |
| `NumericRange` (8) | Numeric Range | `{min},{max}` — either side may be blank | Value parses as a number and falls inside the range |
| `LengthRange` (9) | Length Range | `{min},{max}` **character counts** — either side may be blank | Value's character length falls inside the range |
| `OneOfList` (10) | One of a List | One allowed value per line | Value matches one line exactly, case-sensitively |
| `WildcardContains` (11) | Contains Text | Any literal text | Value contains it, case-sensitively |
| `WildcardStartsWith` (12) | Starts With Text | Any literal text | Value starts with it, case-sensitively |

Three details that cause confusion:

- **`OneOfList` does not trim the submitted value, while `Select` does.** `" Medium"` passes a
  Select field with a `Medium` option and fails a `OneOfList` validator whose list contains
  `Medium`. The allowed *list* is trimmed on both sides; the submitted value is only trimmed by
  Select.
- **`NumericRange` deliberately rejects thousands separators.** Its parser allows a leading sign and
  a decimal point and nothing else, so `"1,234"` can never be ambiguous against the comma that
  separates the two bounds.
- **`LengthRange` treats a negative bound as malformed**, not as "unbounded". Both bounds must be
  non-negative integers.

**A parameter with both sides blank (`","`) parses successfully and is refused at definition time**,
because it would accept every value — the same as attaching no validator at all. If such a parameter
somehow reaches value time (a direct database edit, or an older build), `LengthRange` accepts
everything and `NumericRange` degrades to "must be a number".

### 5.3 PostalCode's seven countries, and why AE is not one

| Code | Country | Format | Valid example |
|---|---|---|---|
| `EG` | Egypt | exactly 5 digits | `11511` |
| `SA` | Saudi Arabia | 5 digits, optional `-` + 4 | `12345`, `12345-6789` |
| `US` | United States | 5 digits, optional `-` + 4 | `90210`, `90210-1234` |
| `GB` | United Kingdom | standard UK postcode shape, either case | `SW1A 1AA` |
| `DE` | Germany | exactly 5 digits | `10115` |
| `FR` | France | exactly 5 digits | `75001` |
| `CA` | Canada | `A1A 1A1` with Canada Post's real letter exclusions | `K1A 0B1` |

Country lookup trims and upper-cases, so `eg` works.

**`AE` is deliberately unsupported**, and it has its own explanatory refusal rather than the generic
one: the UAE has no national postal-code system, so there is no real format to validate against,
loose or strict. The dropdown never offers it; reaching the message requires a raw API call or a
value saved before the rule existed.

One documentation-versus-code discrepancy, recorded rather than asserted as intent: the GB pattern's
own comment says the space is optional, and it is optional in the main branch but **required** in the
`GIR 0AA` special-case branch. Treat `GIR0AA` without a space as untested rather than as guaranteed
either way.

### 5.4 Check order

For a Text field with a validator attached:

1. Global 4000-character cap.
2. The validator's own per-kind cap, **if it has one**. The five list/range/wildcard kinds have no
   per-kind cap, so only the global 4000 applies to them. That exemption is pinned by test.
3. The validator's actual check (shape then checksum, or country lookup then pattern).

An unwired or out-of-range validator kind **rejects every value** rather than passing them through —
fail-closed by design.

### 5.5 Definition-time versus value-time

Two separate enforcement points, and QA should exercise both:

- **Definition time** — saving the definition rejects an invalid validator/parameter combination
  immediately.
- **Value time** — every value save re-runs the validator.

**There is no retro-validation.** Attaching a validator to a Text field that already holds values
does not check those values. They stay exactly as they are, including values that would now fail,
until someone reopens the record and saves it again.

All validator messages exist in English and Arabic. The module's resource files carry **127 keys
each, at exact parity** — verified by comparing the two files key-for-key, not assumed.

---

## 6. Field-level security

A role or a user group can mark specific field names as **restricted**, hiding them from whoever
holds it. Until recently that covered only a screen's built-in fields, so a custom field an admin had
deliberately restricted was still readable through the value API. That is closed on the server.

### 6.1 How it is configured

Two sources, and they **union** — a group restriction never overrides or reduces a role restriction:

- per role: the restricted-fields list on a permission, in the role's permission dialog;
- per user group: the group's own restrictions.

Restrictions are keyed by **permission resource** (`party-people`, `employees`) — the resource that
already guards the record itself — never by entity type and never by the literal `custom-fields`.
Field names are typed by hand and matched **case-insensitively**, so `Salary`, `salary` and `SALARY`
are the same field.

### 6.2 What happens

**Reading.** The field is **omitted entirely** from the record form and from the table — not shown
blank. An omitted field is indistinguishable from one that was never defined. That is deliberate, and
it is what the mechanism already did for built-in fields.

**Saving without it.** The value survives. This is the part worth understanding, because the obvious
implementation destroys data: a save replaces every value at once, so a field missing from the
request normally means "clear it". A restricted field is missing for a completely different reason —
the person was never sent it. The server tells the two cases apart and leaves the stored value
untouched. The skip sits *before* the value-type lookup and *before* the required check, both
deliberately. An admin who cannot see a value can no longer erase it by editing the record around it.

**Writing it explicitly.** The **whole request** is refused and nothing is saved — not even the
fields they were allowed to change. Rejecting rather than quietly dropping the one field is
deliberate: a partial save reported as success is the harder failure to notice. The refusal also
fires when the submitted value happens to equal the stored one, so nobody can probe a hidden value by
testing which submissions are accepted. The message names the keys but never echoes a value.

- 403, `AUTH_FORBIDDEN`,
  `Your role is not allowed to change these custom fields: {keys}. The record was not saved.`

**Exports.** Both the XLSX definition export and the JSON schema export apply restrictions
themselves, in the handler, **per entity type** — because the resolver keys on the owner entity
type's resource, and resolving once for a mixed export would leak and over-hide in the same run. An
entity type that is unregistered or has no permission resource has its definitions **omitted**:
deny-by-default, since there is no way to know whether its fields are restricted. This is
in-handler rather than in middleware because the middleware enforces restrictions by parsing a JSON
body and deleting keys, which is structurally impossible for a spreadsheet.

### 6.3 Required and restricted are mutually exclusive

A required field can never be satisfied by someone not allowed to supply it, so the combination is
refused **in both directions, whichever you try first**:

- marking a field required while any role or group restricts it → 422, `VALIDATION_FAILED`,
  `'{key}' cannot be made required: it is currently restricted for one or more roles or groups. Remove the restriction first, or leave the field optional.`
- restricting a field that is currently required → 422, `VALIDATION_FAILED`,
  `Cannot restrict field '{field}': it is currently marked as required. Make it optional first, or choose a different field.`
  (This half lives in the role and user-group handlers, not in CustomFields.)

Guarding only one direction would leave the identical unsavable-record state reachable by ordering
the edits differently.

### 6.4 Exemption, and two deliberate fail-open paths

**The exemption is narrower than "platform admin".** It applies only to the *system-protected*
administrator — protected, super-admin, and no tenant. An ordinary Super Admin **is** subject to
field restrictions. This mirrors the built-in mechanism's own first check exactly.

Two paths deliberately fail **open** on the read side, and you should know they exist before
concluding a restriction "did not work":

- **A blank or unresolvable permission resource** applies no restriction. Failing closed there would
  hide every custom field on any entity type whose resource was mistyped — a total data blackout
  presented as security.
- **A permission-cache outage** (the restricted-field configuration being unavailable) applies no
  restriction and logs a warning, to stay consistent with the middleware.

The fail-closed decision was placed on the **write** path instead, which is where it matters.

---

## 7. Field visibility rules

A visibility rule hides a field on the records where it does not apply — "show Termination Reason
only when Status equals terminated". This is **data-driven presentation**, not access control; §6 is
the access-control mechanism, and the two are unrelated.

**It has a real screen.** There are four endpoints, nine configuration guards and full read/write
enforcement, plus a dialog — opened from a field's row menu — that lists existing rules and lets an
operator add, edit or delete one, including an "Advanced JSON" mode for the raw expression (§11.5).
It still has **no sidebar menu entry**, since it is reached per-field rather than from global nav.
Outside that dialog, the rest of the frontend only *consumes* rules that come back embedded in the
value read; a record form does not let you create or edit one.

### 7.1 The rule shape

```json
{
  "version": 1,
  "visibleWhen": { "fieldKey": "status", "operator": "equals", "value": "terminated" }
}
```

- **A rule states when the field IS VISIBLE**, not when it is hidden. That is how an administrator
  phrases it, and it makes combination monotone: a field is visible only if **every** rule on it is
  satisfied, so adding a rule can only ever hide more. A "hiddenWhen" phrasing would let an added
  rule *reveal* a field, a surprising direction for a hiding feature. `Priority` is therefore
  diagnostic and ordering only — never precedence.
- **The version must be exactly 1.** The envelope carries a version from the first row written so a
  v2 payload can be added later without rewriting existing rows.
- **Operands are other custom fields on the same record**, named by key, never built-in record
  properties. Widening that needs a per-entity-type reader across every module and re-engages
  prerequisite P-1. Keys rather than ids because the value payload and the field restrictions are
  both keyed on keys, and the client only ever sees keys.

**The operator vocabulary is closed and mapped explicitly** — eight members, each evaluable in
constant time: `equals`, `notEquals`, `isEmpty`, `isNotEmpty`, `in`, `notIn`, `greaterThan`,
`lessThan`. An explicit map rather than enum parsing, because enum parsing would accept `"0"` and
silently bind it to the first member, turning any future internal enum addition into an accidental
API change. Arity is enforced at parse time, not evaluation time: `isEmpty`/`isNotEmpty` take no
value, `in`/`notIn` take a non-empty array, the rest take a single value. String equality is
case-insensitive after trimming; ordered comparison deliberately refuses to fall back to string
ordering.

**A malformed or unevaluable rule hides its field.** At evaluation time the only alternative would be
to show a field whose applicability could not be determined.

### 7.2 The nine configuration guards

Each refuses a configuration that cannot be made correct later. One shared validator serves both
create and update, because a guard present on only one mutation path is bypassable by ordering the
edits.

| Guard | Refuses | Message |
|---|---|---|
| Rule type | A permission- or role-shaped rule | `Only data-driven visibility rules are supported here. To control who can see a field, use field-level security on the role or user group instead.` |
| Parse | An unreadable expression | `The visibility rule could not be read: {reason}.` |
| Self-reference | A field's own value deciding its own visibility | `A visibility rule for "{key}" cannot depend on "{key}" itself.` |
| Required target | Hiding a required field | `"{key}" is a required field, so it cannot be hidden by a visibility rule. Make the field optional first.` |
| Unknown operand | A condition on a field that does not exist or is inactive | `There is no active custom field called "{key}" on this record type to base the rule on.` |
| Restricted operand | A condition on a field restricted by field-level security | `"{key}" is restricted by field-level security, so it cannot be used as a rule condition.` |
| No chaining (operand side) | An operand that is itself a rule target | `"{key}" is itself controlled by a visibility rule, so it cannot be used as a rule condition. Rules cannot be chained.` |
| No chaining (target side) | A target that is already another rule's operand | `"{key}" is used as the condition of another visibility rule, so it cannot be hidden by one. Rules cannot be chained.` |
| Rule cap | An 11th rule on one field | `"{key}" already has the maximum of 10 visibility rules.` |

Two of those deserve their reasons spelled out, because they look like fussiness and are not:

- **The restricted-operand refusal is load-bearing.** The server holds restricted values in memory on
  the read path, so evaluating a rule over one would make the dependent field's *presence* an oracle
  for a value the caller must not see — while evaluating over the filtered set instead would make a
  presentation outcome vary by caller. Both branches are wrong, so the configuration is refused.
- **The no-chaining pair is what makes single-pass evaluation correct**, not merely convenient. Its
  absence is invisible in every obvious test, because the counterexample needs a two-edge chain.

Plus a conflict at create time when the target has no published `FieldVersion`:
`"{key}" has no published field version yet, so a visibility rule cannot be attached to it. Run the field-definition backfill for this environment first.`
A rule stored against nothing would look configured in the admin surface and enforce nothing at all,
and for a feature whose whole job is hiding, silent non-enforcement is the worst available failure.

And two **reverse** guards on the definition update path, so the invariants cannot be broken from the
other side:

- `"{key}" is hidden by a visibility rule on some records, so it cannot be made required. Remove the rule first.`
- `"{key}" is used as the condition of a visibility rule on {fields}, so it cannot be deactivated. Remove those rules first.`

The second is the likelier of the two to be hit in practice. Deactivating a field removes it from the
definition set on both read and write, so a rule whose operand is deactivated can never resolve a
value — and an unresolvable operand never satisfies a comparison, which silently hides every field
depending on it. Deactivation is a one-flag, reversible, everyday action; the tolerant behaviour
would be invisible until a user reported a missing field nobody could connect to a checkbox someone
toggled. Both reverse guards are gated on the **transition**, not the current value, so an ordinary
label edit costs no rule query.

**One reachability caveat:** the create command has a rule-type parameter that defaults to the
data-driven type, but the request DTO has no rule-type member and the controller never passes one. So
**every rule created over HTTP is data-driven**, and the rule-type refusal above is currently
unreachable through the API.

### 7.3 What enforcement actually does

**Reading one record.** Rules are evaluated server-side, the value of a hidden field is **nulled**,
and the field is still **reported** with its rules attached so the client can re-evaluate live as the
user types. Reporting rather than omitting is the deliberate opposite of a restricted field: a
restricted field is one the caller may never see, so the client must not learn it exists; a hidden
field is one the caller may see whenever the record's data makes it applicable, so the client needs
to know about it in order to reveal it. A malformed rule hides its field and ships no descriptor.

**The create form must ship the rules, not just a flag.** With no owner id there are no values, so
every conditional field evaluates to hidden — and would stay hidden forever, because the server
cannot re-evaluate as the user types.

**Reading a table.** Hidden keys come back on a separate per-owner channel, because visibility varies
per row while a column exists once per result set. **Columns are deliberately not rule-filtered** —
dropping a column because every row on this page hid it would state something different from what the
rules say, and would flicker as the page changes. Rules are loaded once per request, outside the owner
loop.

**Saving.** A rule-hidden field **leaves the full-replace set entirely**: absent, explicit `null`, and
an explicit value all preserve whatever is stored. Preserving only on absence would still lose data,
because the frontend's own payload builder sends an explicit `null` for any rendered-but-empty field.
Any client that renders a hidden field — including one written before this existed, or one that
ignores the hidden flag — would otherwise destroy the value this feature exists to keep.

Evaluation is a **pre-pass against the post-merge state**: the request's value where the key is
present, the stored value where it is absent. Both halves are load-bearing. Stored-only would hide a
field whose controlling operand this very request is switching on, discarding a value the user
submitted alongside it. Treating absence as empty would flip visibility for exactly the callers whose
restricted fields the read path strips, turning a presentation outcome into a caller-dependent one.
Single-pass evaluation is correct only because chaining is refused at configuration time.

**An explicit write to a hidden field is ignored, not rejected** — deliberately the opposite of the
restricted-field handling a few lines away in the same code. Field-level security is a security
boundary and must fail loudly; a visibility rule is presentation, and a rule that can fail an
otherwise-valid save turns a display preference into an outage for every client that submits its whole
form model. It is logged at Debug under its own diagnostic category, distinct from the restricted
skip, so "why was my value not saved" stays answerable from logs.

---

## 8. Admin capabilities, and how to test each one

Every block below is self-contained: what the capability is, the steps, and what a failure looks
like. A raw API call means a call made outside the product UI (curl, Postman, a REST client) —
several checks are only reachable that way, because the UI prevents constructing the bad input.

### 8.1 Basic value round-trip

- [ ] Define a Text field with no validator on `party.person`, key `nationality`.
- [ ] Open a Party People record. Confirm a "Nationality" input appears, empty.
- [ ] Fill it in, save. Confirm no error.
- [ ] Reopen. Confirm the value is shown.
- [ ] Change it, save, reopen — confirm it updated.
- [ ] Clear it, save, reopen — confirm it is genuinely empty, not still showing the old value, and
      that no error occurred.
- [ ] Open the Party People **list**. Confirm "Nationality" appears as an extra table column with the
      value in it.
- [ ] Via a raw API call, PUT a payload containing a key that is not defined. **Expect** 422 and
      `Unknown custom field key(s): …`.

### 8.2 Required-ness

- [ ] Mark the field Required. Save the record with the field blank. **Expect** 422,
      `VALIDATION_REQUIRED`, `The '{key}' field is required.`
- [ ] Save with the field containing only spaces. **Expect** the same 422.
- [ ] Unmark Required. Save the same blank value. **Expect** success, stored as cleared.
- [ ] On a **Boolean** field marked Required, save `false`. **Expect** success — `false` is a real
      value, not empty.
- [ ] On a Text field with a validator attached and Required **off**, save a single space.
      **Expect** success with no validator error — this documents §4.2's ordering, and is the
      behaviour most often mistaken for a bug.

### 8.3 Select and MultiSelect options

- [ ] Define a Select field with options `Small`, `Medium`, `Large`, one per line.
- [ ] Confirm the field renders as a dropdown with exactly those three choices.
- [ ] Save one. Confirm it round-trips.
- [ ] Add Arabic labels for two of the three options in the bilingual options editor. Switch the app
      to Arabic. Confirm the two translated options show their Arabic labels and the untranslated one
      **falls back to English** rather than rendering blank.
- [ ] Via a raw API call, submit `Medium` with leading and trailing spaces. **Expect** success — the
      server trims before comparing.
- [ ] Via a raw API call, submit `medium` (lower case). **Expect** 422,
      `VALIDATION_INVALID_FORMAT` — comparison is case-sensitive.
- [ ] Via a raw API call, submit `Extra-Large`. **Expect** the same 422, with the message echoing the
      submitted value.
- [ ] Define a MultiSelect field on the same options. Confirm the definition form looks identical
      apart from the value type.
- [ ] Try to save a **MultiSelect** definition with the Options box empty. **Expect** 422,
      `Options are required for Select fields` — note that the message says "Select fields" even
      though the rule covers MultiSelect too (§10).

### 8.4 Number

- [ ] Save `42`, reopen, confirm it round-trips.
- [ ] Via a raw API call, submit `"1,234"`. **Expect** success, stored as `1234` — the permissive
      numeric style accepts thousands separators here. This is documented permissiveness, not a
      defect, but it is worth seeing once so you recognise it.
- [ ] Via a raw API call, submit `"1e3"` and `"(5)"`. **Expect** both to succeed, as `1000` and `-5`.
- [ ] Via a raw API call, submit `abc`. **Expect** 422, `VALIDATION_INVALID_FORMAT`,
      `'{key}' expects a number.`
- [ ] Via a raw API call, submit a value with 8 decimal places. **Expect** success with silent
      rounding to 6 — there is no scale check.

### 8.5 Boolean

- [ ] Save `true` and `false`, confirm both round-trip through the switch control.
- [ ] Via a raw API call, submit `"TRUE"`. **Expect** success.
- [ ] Via a raw API call, submit `"1"`, then `"yes"`, then `"on"`. **Expect** all three rejected:
      422, `VALIDATION_INVALID_FORMAT`, `'{key}' expects a boolean.`

### 8.6 Text length and the Oracle caveat

- [ ] Save a 4000-character value. **Expect** success.
- [ ] Save a 4001-character value. **Expect** 422, `VALIDATION_MAX_LENGTH`,
      `'{key}' must not exceed 4000 characters.` — and confirm the text you typed is still in the
      field afterwards, not truncated or cleared.
- [ ] **On Oracle only:** save 3,000 Arabic characters. If this fails with a database length error
      rather than succeeding, that is the byte-semantics difference described in §4.3, not a
      regression in the check.

### 8.7 LongText

- [ ] Save about 5,000 characters — over Text's cap, under LongText's. **Expect** success and a full
      round-trip.
- [ ] Save over 10,000. **Expect** 422, `VALIDATION_MAX_LENGTH`,
      `'{key}' must not exceed 10000 characters.` Not a 500. Confirm your text is still visible.
- [ ] Confirm the control is a real multi-line textarea, and that the on-screen counter turns red
      past the limit but does not block typing (§10).
- [ ] Confirm no Validator dropdown appears for this field.

### 8.8 Date

- [ ] Save a date. Reopen. Confirm the exact date you entered is shown.
- [ ] Repeat from a machine or browser whose timezone is **west of UTC** (for example
      `America/Los_Angeles`). **Expect** the same date. A day-earlier display is the historical bug in
      §4.3 and should be reported.
- [ ] Via a raw API call, submit `"2026-08-21T01:00:00+03:00"`. **Expect** success storing
      **2026-08-20** — the offset shifts the calendar day.
- [ ] Via a raw API call, submit `not-a-date`. **Expect** 422, `VALIDATION_INVALID_FORMAT`,
      `'{key}' expects a date.`

### 8.9 DateTime and its timezone

- [ ] Save an instant. Confirm you cannot save one with no zone at all through the UI.
- [ ] Reopen. Confirm both the instant and the zone you picked are shown, not silently reinterpreted
      in your browser's zone.
- [ ] Use "Change" to open the picker, search for a real zone (`Cairo`, `Tokyo`), select it, save,
      confirm it applies.
- [ ] Via a raw API call, submit an instant with `timeZoneId` omitted or blank. **Expect** 422,
      `VALIDATION_INVALID_TIMEZONE`, `A timezone id is required.`
- [ ] Via a raw API call, submit `"Not/AZone"`. **Expect** 422, `VALIDATION_INVALID_TIMEZONE`,
      `'Not/AZone' is not a recognized IANA timezone id.`
- [ ] Switch the app to Arabic and repeat the two failures above. **Expect English text** — these two
      messages are not localised (§10).
- [ ] **On a Windows server**, via a raw API call, submit `"Egypt Standard Time"`. **Expect** success.
      That is platform-dependent behaviour, not an IANA guarantee.
- [ ] Via a raw API call, submit a bare timestamp string instead of the object. **Expect** 422 with
      `Unsupported value type for '{key}'.`

### 8.10 MultiSelect

- [ ] Define a MultiSelect field with `Red`, `Green`, `Blue`, `Yellow`.
- [ ] Select Blue then Red — a non-alphabetical, non-definition order. Save, reopen. Confirm they
      still read Blue-then-Red.
- [ ] From a 3+ selection, remove one. Confirm the remainder keep their relative order.
- [ ] Confirm the "N of 19 selected" counter is visible and updates.
- [ ] Configure 20+ options, select 19, and confirm every remaining option becomes genuinely
      unpickable — clicking one does nothing, rather than merely looking discouraged.
- [ ] Via a raw API call, submit 20 valid distinct labels. **Expect** 422,
      `VALIDATION_MAX_LENGTH`, `'{key}' allows at most 19 selected options.`
- [ ] Via a raw API call, submit an unknown label. **Expect** 422, `VALIDATION_INVALID_FORMAT`.
- [ ] Via a raw API call, submit the same label twice. **Expect** 422, `VALIDATION_UNIQUE`,
      `'{value}' was selected more than once for '{key}'.`
- [ ] Mark the field Required and submit `[]`. **Expect** the *required* error, not a selections
      error.

### 8.11 Email

- [ ] Save `User.Name+Tag@Example.COM`. Reopen. Confirm the case is preserved exactly and it renders
      as a clickable `mailto:` link.
- [ ] Via a raw API call, submit `not-an-email`. **Expect** 422, `VALIDATION_INVALID_EMAIL`,
      `'{key}' is not a valid email address.`
- [ ] Via a raw API call, submit `"Test User <test@example.com>"`. **Expect** the same 422 — the
      display-name wrapper is rejected, not silently stripped.
- [ ] Via a raw API call, submit `a@b`. **Expect** success — no top-level domain is required.
- [ ] Confirm no Validator dropdown appears.

### 8.12 Url

- [ ] Save `http://example.com` and `https://example.com`. Confirm both round-trip and render as
      links opening in a new tab.
- [ ] Save `HTTPS://Example.COM/A`. Confirm it is accepted and stored with the original casing.
- [ ] Via a raw API call, submit each of `javascript:alert(1)`, `data:text/html,x`,
      `vbscript:msgbox(1)`, `file:///etc/passwd`, `ftp://example.com`, `mailto:a@b.com`, and
      `example.com`. **Expect** every one rejected: 422, `VALIDATION_INVALID_FORMAT`,
      `'{key}' must be an http or https URL.`
- [ ] **The defence-in-depth check:** if you can write a row directly in the database with a
      `javascript:` value, confirm the read side renders it as **inert plain text**, never as a live
      link.
- [ ] Confirm no Validator dropdown appears.

### 8.13 Phone

- [ ] Use the country picker, search a country, enter a real-looking number, save, reopen. Confirm it
      displays reformatted in international style, not as the bare stored string.
- [ ] Via a raw API call, submit each of: no leading `+`; a `0` right after the `+`; an embedded
      letter; 7 digits; 18 digits; and `+20 123 456` with internal spaces. **Expect** all rejected:
      422, `VALIDATION_INVALID_FORMAT`, `'{key}' is not a valid phone number.`
- [ ] Via a raw API call, submit `+10000000000`. **Expect success.** This documents the accepted gap:
      shape-valid, not assignable, unreachable through the picker.
- [ ] Confirm no Validator dropdown appears.

### 8.14 Percent

- [ ] Save `25`, reopen, confirm it displays as `25%` — specifically not `2500%` or `0.25%`.
- [ ] Save `33.5`, confirm it round-trips and shows `33.5%`.
- [ ] Save `0` and `100`. **Expect** both accepted — inclusive bounds.
- [ ] Via a raw API call, submit `150` and `-5`. **Expect** 422, `VALIDATION_RANGE`,
      `'{key}' must be between 0 and 100.`
- [ ] Confirm the raw stored value for a field showing 25% is `25`, not `0.25`.

### 8.15 Rating

- [ ] On a fresh record, confirm the slider renders at its leftmost position. Save **without touching
      it**, reopen, and confirm the field reads back as empty, **not** as `1` (§10).
- [ ] Drag to `4`, save, reopen. Confirm `4` is shown, and `4 / 5` on any read-only display.
- [ ] Via a raw API call, submit `"0"`. **Expect** 422, `VALIDATION_RANGE`,
      `'{key}' must be a whole number from 1 to 5.` — `0` is a rejection, not "unrated".
- [ ] Via a raw API call, submit `"3.5"` and `"6"`. **Expect** the same 422.
- [ ] Via a raw API call, submit explicit `null`. **Expect** success — that is "unrated".

### 8.16 Currency

- [ ] Type `100.50` and `usd` in the code box. Confirm the input forces it to `USD` as you type.
- [ ] Save, reopen. Confirm both pieces round-trip and the display shows the ISO code, not a `$`.
- [ ] Clear both boxes and save. **Expect** success — a fully blank pair is a cleared value.
- [ ] Via a raw API call, submit an amount with no code. **Expect** 422,
      `VALIDATION_INVALID_FORMAT`, `'{key}' must have a valid 3-letter ISO 4217 currency code.`
- [ ] Via a raw API call, submit a code with no amount. **Expect** 422,
      `VALIDATION_INVALID_FORMAT`, `'{key}' expects a numeric amount.`
- [ ] Via a raw API call, submit `"usd"`, then `" USD"`. **Expect** both rejected — the server does
      not trim and does not upper-case.
- [ ] Via a raw API call, submit `"ZZZ"` with a valid amount. **Expect success**, displayed as
      `ZZZ 100.50`. The validator checks shape only and deliberately does not consult the vendored
      ISO 4217 catalogue — see §8.16.
- [ ] Confirm the raw stored amount is `100.50`, not `10050`.

### 8.17 Duration

- [ ] Save `90`, reopen, confirm it displays as `90 minutes` — not a bare `90`, not `90 seconds`.
- [ ] Save `1.5`, confirm it round-trips exactly and is not rounded.
- [ ] Save `0`. **Expect** success.
- [ ] Save a very large number such as `9999999`. **Expect** success — there is no upper bound
      (§10).
- [ ] Via a raw API call, submit `-5`. **Expect** 422, `VALIDATION_RANGE`,
      `'{key}' must not be negative.`

### 8.18 Time

- [ ] Set `14:30:45` through the picker. Save, reopen. Confirm the seconds survive and the display is
      in your locale's format.
- [ ] **The important one:** via a raw API call, submit `"09:30"`. **Expect** 422,
      `VALIDATION_INVALID_FORMAT`, `'{key}' must be a valid 24-hour time in HH:mm:ss format.`
      Seconds are mandatory. If a browser ever submits `HH:mm` from the control, this is the failure
      you will see.
- [ ] Via a raw API call, submit `"9:5:0"`. **Expect** success, with `"09:05:00"` actually stored —
      check the raw value, not the formatted display.
- [ ] Via a raw API call, submit `"24:00:00"`, `"12:60:00"`, `"12:00:60"`, `"09:05:00Z"`,
      `"09:05:00.500"`, `"009:05:00"`, `"not-a-time"`. **Expect** all rejected with the same message.

### 8.19 Color

- [ ] Pick a swatch. Save, reopen. Confirm the hex text and a matching swatch both render.
- [ ] Type `#AABBCC`. Save, reopen. Confirm it is stored and shown **lower case** as `#aabbcc`.
- [ ] Type `#abc`. Save, reopen. Confirm it stays `#abc` — it is **not** expanded (§10).
- [ ] Via a raw API call, submit `not-a-color`, `123456` (no `#`), `#12345`, `#gggggg`, and
      `#aabbccdd` (8 digits). **Expect** all rejected: 422, `VALIDATION_INVALID_FORMAT`,
      `'{key}' must be a valid hex color, e.g. #RRGGBB or #RGB.`
- [ ] Confirm the picker is genuinely disabled in view mode.

### 8.20 EntityReference

See §4.3 for the wire shape, the pin, and the four failure states. Three endpoints back the picker,
all under `/api/v1/entity-lookup`, none of them gated on `custom-fields.view` — each one is gated on
the **target** type's own `view` permission instead:

| Endpoint | What it answers |
|---|---|
| `GET /entity-lookup/types` | Which record types *this* caller may point at right now — registered, provider-backed and permitted |
| `GET /entity-lookup/{entityTypeKey}` | One page of selectable records (`search`, `page`, `pageSize`; page size capped at 100) |
| `GET /entity-lookup/{entityTypeKey}/{encryptedId}` | Resolves one reference you already hold back to a name |

**Defining and pinning:**

- [ ] Create a field of type `Entity Reference`. Confirm a second select, **Target Entity Type**,
      appears, and that its first option is `Not pinned — any allowed type`.
- [ ] Confirm the option list is `Name (key)`, grouped by owning module. Switch to Arabic and confirm
      the names change — they come from the server's registry, not from a translation file.
- [ ] Save with the target left at the unpinned option. **Expect success.** The pin is optional and is
      never marked required.
- [ ] Sign in as a role holding `custom-fields.create` but no `staff-members.view`,
      `users.view` or `party-people.view`. Confirm the target list is **empty with an explanation**,
      not an error, and that the pin control is still operable — unpinning has to stay possible.
- [ ] Edit an existing pinned field without touching the pin. Save. Confirm the pin is **still there**
      afterwards. This is the data-loss case: a form that omits the key silently unpins the field.
- [ ] Via a raw API call, send `referenceTargetEntityTypeKey` on a `Text` field. **Expect** 422,
      `A target record type can only be configured on a reference field, not on '{valueType}'`.
- [ ] Via a raw API call, pin to `party.persons` (a plausible misspelling). **Expect** 422,
      `'{value}' is not a registered entity type, so a reference field cannot be pointed at it`.
- [ ] Pin using non-canonical casing such as `HRMS.Staff-Member`. Confirm it is accepted and **stored
      canonically** — read the definition back and check the casing, not the form.

**Filling one in, pinned:**

- [ ] Open a record form with a pinned reference field. Confirm exactly one combobox, and that no
      lookup request is made until you actually open it.
- [ ] Type five characters. Confirm **one** search request, not five — the request is debounced at
      300 ms, the input never is.
- [ ] Clear the box entirely. Confirm the first page still loads. There is no minimum query length.
- [ ] Scroll to the bottom of a long list. Confirm a **Load more** button, that it is reachable by
      Tab, and that it disappears on the last page.
- [ ] Pick a record, save, reopen. Confirm the field shows the target's **name**, never the encrypted
      id, and that any secondary line (a job title, a username) appears as context.
- [ ] Pick a dormant record. Confirm it is selectable and marked `(inactive)`, and that this is not
      rendered as an error.
- [ ] Inspect the request body. Confirm exactly two properties, `entityTypeKey` and `entityId`, and
      **no third one**. Then confirm the read response uses those same two names. There is no
      asymmetry; a payload spelling it `encryptedEntityId` is refused outright.
- [ ] Confirm the `entityId` you send back is byte-identical to the one you received — no trimming,
      no re-encoding.
- [ ] Clear the field and save. **Expect success** and both columns nulled, with the row kept.
- [ ] Mark the field Required, clear it, and try to save. **Expect** the save blocked client-side, and
      422 `VALIDATION_REQUIRED` if you bypass the form.
- [ ] Via a raw API call, submit `{ "entityTypeKey": "hrms.staff-member" }` with no `entityId`.
      **Expect** 422, `'{key}' needs both a record type and a record.` Repeat with only the id.

**Filling one in, unpinned:**

- [ ] Open a record form with an **empty** unpinned reference field. Confirm a **record-type**
      combobox appears first and the record picker is inert until a type is chosen.
- [ ] Confirm the type list is not fetched until you open that combobox.
- [ ] Choose a type, then a record, using only the keyboard. Confirm the saved value carries **that**
      type, and that focus returns to the combobox you were in — never jumping to the other one.
- [ ] Choose a type, then change your mind and choose a different one. Confirm the selector does not
      vanish after first use, and that a value already held is not silently discarded.
- [ ] Save, then reopen. Confirm the **type selector is now absent** — a populated unpinned field is
      re-picked within the type it already points at. Clear the field and confirm the selector returns.

**The write gate — the security case, and the most important block here:**

- [ ] As a role that can update Admin records but holds **no** `staff-members.view`, try to store a
      staff-member reference through a raw API call with a valid encrypted id. **Expect** 403,
      `The record referenced by '{key}' either does not exist or you do not have permission to
      reference it.`
- [ ] Repeat with an id from **another tenant**. **Expect the same 403**, not a different message.
      This refusal is deliberately flat: it is the one place a caller supplies an arbitrary id, so it
      must not become an existence oracle.
- [ ] Confirm **no other field in the same request was saved either** — a save is all-or-nothing.
- [ ] Clear a reference field as that same role. **Expect success**: clearing authorizes nothing,
      because there is no target to check.

**Pin enforcement, and why stored values survive a re-point:**

- [ ] Pin a field to `hrms.staff-member`. Via a raw API call, submit a `party.person` reference.
      **Expect** 422, `'{key}' only accepts references to 'hrms.staff-member', but 'party.person' was
      submitted.`
- [ ] Now the important one. Store a `party.person` value on an **unpinned** field, then pin the
      definition to `hrms.staff-member`. Reopen the record. Confirm the stored value **still reads
      back correctly as a party person** — the row records what it actually pointed at, not the pin.
      Then try to save that record unchanged and confirm it is refused until the value is re-picked.
- [ ] Confirm the values read response carries `referenceTargetEntityTypeKey` for the field, so a
      client never has to guess which type to search.

**The four failure states — walk all four and confirm they read differently:**

- [ ] Store a reference, then remove the target type's `view` permission from your role. Reopen.
      **Expect** the permission sentence, the field **read-only**, and **no clear control** — you must
      not be able to destroy a value you cannot see.
- [ ] Store a reference, then hard-delete the target row directly in the database (bypassing the
      delete command, so no cleanup event fires). Reopen. **Expect** the record-not-found sentence and
      a field that is **still editable**.
- [ ] Corrupt the stored `ValueTargetEntityId` to a value that cannot decrypt. Reopen. **Expect** the
      malformed sentence and the field marked invalid.
- [ ] Take the lookup endpoint offline (or point it at an entity type whose owning module is not
      composed in). **Expect** the transient sentence — which explicitly says the reference itself is
      fine — and a **Try again** button. Confirm the other three states offer **no** retry.
- [ ] Confirm all four sentences are translated in Arabic, and that they are four different sentences
      there too.
- [ ] Confirm that clearing the field afterwards leaves **no stale sentence** behind.

**Table columns:**

- [ ] Add the reference field as a list column. Confirm the cell shows a badge plus the target's
      **entity-type key** — which table — and never the encrypted id and never a blank.
- [ ] Confirm a dangling reference and a healthy one look **identical in the table**. This is
      deliberate: resolving per cell would be one permission-checked cross-module query per row. The
      name, and the four failure states, live in the record's own form.
- [ ] Confirm a value that is not reference-shaped at all renders as the empty-cell dash.

**Automatic cleanup on delete (see §4.3 for the mechanism):**

- [ ] Store references to the same staff member from two different records, in two different tenants.
      Delete that staff member **through the product's delete action**. Confirm both references are
      cleared.
- [ ] Confirm the value **rows still exist** — not deleted, not soft-deleted — and that every other
      column on them is untouched. Only `ValueTargetEntityTypeKey` and `ValueTargetEntityId` are null.
- [ ] Confirm `CreatedAt`/`CreatedBy` survived, and note that `ModifiedBy` is now **null**: the sweep
      has no signed-in caller. That is expected, not a defect.
- [ ] Confirm the same for a reference held by a **soft-deleted** value row — a restore must not bring
      back a stale pointer.
- [ ] Delete a record nobody referenced. Confirm nothing happens and nothing errors.
- [ ] Repeat the same delete event twice (or let the outbox retry). Confirm the second run reports
      zero and changes nothing.
- [ ] Confirm all six publishing record types: Staff Member, Party Person, User, Admin, Team and
      Branch. Since Wave 4.2, **Admin has a lookup provider (`IdentityAdminLookupProvider`) and is a
      valid `EntityReference` target**, so this delete event is a live cleanup path for it, not the
      forward guard an earlier revision of this guide described. Team and Branch joined the same way
      once `Team`/`Branch` were promoted to `AggregateRoot<Guid>` and their delete handlers gained a
      `RaiseDeletedEvent()` call — the CustomFields-side handler needed no change at all to pick them
      up, because it filters on nothing but the `(EntityTypeKey, EntityId)` pair it is handed (see
      `EntityDeletedEventHandler`'s own "why this handler does almost nothing" doc comment). Confirm
      cleanup fires for a Team-typed and a Branch-typed reference the same way it does for the other
      four.

### 8.21 UserReference

Everything in §8.20 applies. Test only what differs:

- [ ] Create a field of type `User Reference`. Confirm **no** Target Entity Type select appears — the
      allowlist has exactly one member, so there is nothing to choose.
- [ ] Confirm the values read response still reports `identity.user` as the target, with no admin
      configuration involved. A client must not have to guess.
- [ ] Via a raw API call, pin a `UserReference` definition to `identity.admin`. **Expect** 422,
      `A 'UserReference' field can only target: identity.user.` Repeat with `identity.theme` and
      `identity.user-group`; expect the same refusal.
- [ ] Via a raw API call, submit a value naming `identity.admin`. **Expect** 422,
      `'{key}' can only reference: identity.user.` The allowlist is checked before the pin, so a pin
      can only ever narrow.
- [ ] Pick a locked-out user. Confirm the row is **selectable** and marked `(inactive)` — lockout is
      the only source of `inactive` among the three providers.
- [ ] Confirm the picker shows the user's name with the **username** as the secondary line, and
      **never an email address**. Repeat on `hrms.staff-member` (job title, never email) and on
      `party.person` (no secondary line at all — date of birth and minor status are deliberately not
      projected).
- [ ] Confirm the badge label differs from `EntityReference`'s in a table column, so the two read
      differently.

### 8.21a File

There is no attach UI for this type yet (§4.3, §11.1) — most of what there is to test is the honest
absence of one, plus the parts that do work: definition, display, preserve, and clear.

**Definition and catalog:**

- [ ] Create a field of type `File`. Confirm it saves and appears in the field list like any other
      definition — nothing about defining one is blocked.
- [ ] Confirm `File` appears in the Value Types catalog (§8.25) as its own row, distinct from `Image`.
- [ ] Confirm the definition form offers no Target Entity Type select for this type — the allowlist has
      exactly one member (`media.file`), the same reasoning as `UserReference` (§8.21).

**The field on a record form, with no stored value:**

- [ ] Open a record of the field's entity type. Confirm the field renders — a small group showing "no
      file attached" (or the field's translated equivalent), not a blank space and not a crash.
- [ ] Confirm the hint text underneath **states that attaching is not available here**, in your
      interface language. This is a deliberate, translated statement of a real product limitation, not
      a missing string — treat its absence, or English leaking into an Arabic session, as a bug.
- [ ] Confirm there is **no button, dropdown or affordance anywhere on this control that starts an
      attach or upload flow.** Its absence is the correct, current state.

**The field on a record form, with a stored value (seed one via a raw API call — see below):**

- [ ] Open the record. Confirm the control shows an "attached" state rather than "no file," with a
      **Clear** button and no way to see the file's name or open it from this control (the id is opaque
      and deliberately never rendered here).
- [ ] Click **Clear**, then save the record. Confirm the value reads back as empty afterward and no
      error occurs.
- [ ] Reopen the record without clearing first. Confirm the previously stored value is **preserved
      exactly** — opening and re-saving a form must never silently drop a File value.
- [ ] On a **Required** File field already holding a value, confirm the Clear control does not render
      at all — clearing a required value with no way to re-attach one from this form would be
      irreversible in the session.

**The only way to create a value in this release — a raw API call:**

- [ ] Register a `MediaFile` (via the existing upload endpoints) with its owner pair set to the record
      you are about to save a value against — the endpoints accept this per §11.0/P-2, even though
      nothing in the product UI supplies it yet. Submit a `File` value naming that file. **Expect**
      success.
- [ ] Repeat with the file's owner pair left unset, or set to a **different** record. **Expect**
      `AUTH_FORBIDDEN` (403), naming no owner.
- [ ] Submit a value naming a file id that does not exist, or that fails to decrypt. **Expect** a 422
      whose code reads `ENTITY_NOT_FOUND` — it is `Error.Validation`-wrapped, so the HTTP status is
      **422, not 404**; do not fail this check for the "wrong" status code without checking which
      factory produced it.
- [ ] As a user without the record's own view/edit permission, attempt the same call. Confirm you are
      refused before the file-ownership check ever runs — permission on the record you are editing is
      checked first, same as every other value type.

### 8.21b Image

Everything in §8.21a applies unchanged. Test only the addition: the content-type check.

- [ ] Register a `MediaFile` whose content type does **not** start with `image/` (upload a PDF, or seed
      one directly), with its owner pair correctly set to the record under test. Submit an `Image`
      value naming it. **Expect** `VALIDATION_INVALID_FORMAT` (422) — **not** `AUTH_FORBIDDEN` — because
      the owner-pair fence passed and this is a shape complaint, not an authority one.
- [ ] Repeat with a genuine `image/*` file and a correct owner pair. **Expect** success.
- [ ] Confirm `Image`'s row in the Value Types catalog (§8.25) is visibly distinct from `File`'s — same
      underlying mechanics, different label and icon, and the interface should not conflate them.
- [ ] Confirm the record-form control for an empty Image field reads "no image," not "no file" — the
      two types share a component but must not share user-facing copy.

### 8.21c RichText

The one of the three new types with a full attach path — a real editor, not preserve/clear only.

**The editor itself:**

- [ ] Create a field of type `RichText`. Open a record and confirm a rich-text editor renders — not a
      plain textarea, not the plain-string `"richtext"` `FieldConfig` arm (that one exists elsewhere in
      the product and produces a shape this type explicitly refuses — confirming you have the right
      control matters).
- [ ] Author a short passage using at least a paragraph break, a bold or italic run, and a bullet list.
      Save, reopen the record, and confirm every one of those survives the round trip exactly.
- [ ] Clear the editor completely (select all, delete) and save. Confirm the value reads back as empty,
      not as an empty-but-present value.

**The sanitizer, testable without any special tooling — paste raw HTML into the editor if its toolbar
has no direct way to produce these:**

- [ ] Include an element with a `style` attribute. Save, reopen. Confirm the attribute is gone from what
      loads back.
- [ ] Include an `<img>` tag. Save, reopen. Confirm it is gone from what loads back — this type stores
      no images; a picture belongs on a File/Image field or the record's own attachments.
- [ ] Confirm the editor shows you the **trimmed** result after reopening, not what you originally typed
      — the product does not silently reject a changed save, it sanitizes and is honest about what it
      kept.

**The length cap — 50,000 raw characters, not 50,000 words of visible text:**

- [ ] Paste enough content to exceed 50,000 characters of raw markup (large pasted blocks with a lot of
      inline formatting get there fast — markup is a large constant factor over the visible prose).
      Confirm the on-screen counter turns red / shows over-limit, and confirm **typing past the limit is
      not blocked** — this control deliberately does not hard-stop input.
- [ ] Attempt to save while over the limit. **Expect** `VALIDATION_MAX_LENGTH`, `richTextTooLong`,
      naming 50,000.

**The wire contract, via a raw API call:**

- [ ] Submit a bare string instead of `{ "html": "..." }` at the field's key. **Expect**
      `VALIDATION_INVALID_FORMAT`, `richTextInvalidShape` — not a silently-stripped save.
- [ ] Submit `{ "html": null }` and, separately, an object with no `html` member at all. **Expect** both
      to behave as an empty submission (cleared if optional, `VALIDATION_REQUIRED` if required) rather
      than a shape error.

### 8.22 Validators

**Definition time:**

- [ ] Try attaching `Iban` to a **Number** field via a raw API call (the dropdown will not offer it).
      **Expect** 422, `A validator can only be attached to a Text field, not 'Number'` — note there
      is no trailing full stop.
- [ ] On a Text field, choose `NumericRange` and leave the parameter blank. **Expect** 422,
      `VALIDATION_REQUIRED`, `'NumericRange' requires a parameter` — the code is `REQUIRED`, not
      `INVALID_FORMAT`.
- [ ] On a Text field, choose `Iban` and supply a parameter anyway. **Expect** 422,
      `'Iban' does not accept a parameter`.
- [ ] Choose `PostalCode` with parameter `XX` via a raw API call. **Expect** 422 naming all seven
      supported countries: `Supported countries: EG, SA, US, GB, DE, FR, CA.`
- [ ] Try `AE`. **Expect** 422 with the UAE-specific message, **different** from the `XX` one.
- [ ] Try `NumericRange` with parameter `abc,10`. **Expect** 422 explaining the two-bound format.
- [ ] Try `NumericRange` with parameter `,` (both sides blank). **Expect** 422,
      `VALIDATION_REQUIRED`, `'NumericRange' needs at least one bound…`
- [ ] Try `NumericRange` with parameter `100,1` (min above max). **Expect** the malformed-parameter
      422.
- [ ] Try `LengthRange` with parameter `-1,10`. **Expect** the malformed-parameter 422 — a negative
      bound is malformed, not unbounded.

**Value time** — for each row, save the valid value and confirm success, then the invalid one and
confirm a 422 with the message from §13, not a 500 and not a coincidentally similar message:

| Validator | Parameter | Valid | Invalid | Why it fails |
|---|---|---|---|---|
| `Iban` | — | `DE89370400440532013000` | `DE88370400440532013000` | right shape, wrong checksum |
| `Imei` | — | `490154203237518` | `490154203237519` | right shape, wrong checksum |
| `SwiftBic` | — | `DEUTDEFF` | `1EUTDEFF` | digit where a letter is required |
| `VehiclePlate` | — | `ABC 1234` | `!!invalid!!` | disallowed characters |
| `EgyptianNationalId` | — | `29005150112345` | `29013250112345` | impossible month |
| `SaudiNationalId` | — | `1234567897` | `1234567890` | right shape, wrong checksum |
| `EmiratiNationalId` | — | `784-1990-1234567-8` | `785-1990-1234567-8` | wrong prefix |
| `PostalCode` | `EG` | `11511` | `1151` | wrong digit count |
| `PostalCode` | `CA` | `K1A 0B1` | `D1A 0B1` | `D` is excluded from the first position |
| `NumericRange` | `1,100` | `50` | `150` | out of range |
| `NumericRange` | `1,100` | `50` | `1,5` | thousands separators are rejected |
| `LengthRange` | `2,50` | `hello` | `a` | shorter than the minimum |
| `OneOfList` | `red\nblue\ngreen` | `blue` | `Blue` | case-sensitive |
| `OneOfList` | `red\nblue\ngreen` | `blue` | `" blue"` | the submitted value is **not** trimmed here |
| `WildcardContains` | `@example.com` | `user@example.com` | `user@other.com` | does not contain |
| `WildcardStartsWith` | `INV-` | `INV-00123` | `PO-00123` | does not start with |

- [ ] Also confirm the ordering: on a field with `Iban` attached, submit 5,000 characters. **Expect**
      the 4000-character `VALIDATION_MAX_LENGTH`, not the IBAN message. Then submit 40 characters of
      junk. **Expect** the 34-character IBAN cap message. Then submit 20 characters of junk.
      **Expect** the IBAN format message.
- [ ] Switch to Arabic and confirm both a definition-time and a value-time validator failure are
      translated.

### 8.23 Defining a field, step by step

1. Sign in as a tenant admin, or as a platform Super Admin with no tenant selected for a global
   field.
2. Go to `/custom-fields`, click **Add**.
3. Fill in: Entity Type, Key (`^[a-z][a-z0-9_]*$`), Label EN (required) and AR (optional), Value
   Type, Sort Order, Required.
   - **Select / MultiSelect** reveal the Options editor (English plus optional Arabic per option).
     Attaching a shared Option Set from this same form is the inline panel's own addition, not this
     screen's — see §8.24.
   - **Text** reveals the Validator dropdown, defaulting to "No validator". Choosing one of the six
     parameterized kinds reveals a Validator Parameter input — a country dropdown for PostalCode,
     free text for the other five. No other value type ever shows the Validator dropdown.
   - **Sensitivity** (default `None`) and **Exportable** (default on) always appear (§8.31).
   - A **Field Group** picker appears once you hold `custom-field-groups.view` and have chosen an
     Entity Type — it renders even when that entity type has no groups yet, offering only "no group"
     until one exists (§8.27).
   - A **Global (all tenants)** switch appears only for a Super Admin.
4. Save. A 422 here means the definition itself was rejected — check the message against §13.

**Tests:**

- [ ] Create a field with an invalid key (`Nationality`, `1st_name`, `has-dash`). **Expect** the key
      grammar to be enforced.
- [ ] Create two fields with the same key on the same entity type. **Expect** a rejection.
- [ ] Confirm the Value Type control is **absent from the edit form** — the type is immutable after
      creation (§11.4).
- [ ] As a tenant admin, confirm a global field's row shows no Edit or Delete action at all, rather
      than disabled ones.
- [ ] Deactivate a field. Confirm it disappears from record forms but its stored values are not
      deleted. Reactivate it and confirm the values are visible again.
- [ ] Try to deactivate a field that is used as a visibility-rule condition. **Expect** a refusal
      naming the dependent fields (§7.2).

### 8.23a The Details row action

The first entry in every definition's row menu (`customField.details.actionLabel`, an Eye icon), the
only action in that menu with no `show` guard at all — every other row action is conditional, this one
always renders — opens `CustomFieldDetailDialog`, a read-only inspector covering the definition end to
end across five grouped sections (general, value type & validation, options when the type has any,
governance, audit timestamps), with its own **Edit** button (gated the same `isPlatformContext ||`
scope check as the row's own inline Edit action) and a **Close** button. The only other interactive
element inside is a copy-to-clipboard control on the key row; everything else is plain display.

- [ ] Open Details on any field. Confirm every setting shown matches the definition — value type,
      key, both labels, placeholders, validator, options, target entity type, group, required,
      sensitivity, exportable, active, scope.
- [ ] Click Edit from inside the dialog. Confirm it opens the same edit form §8.23 describes.
- [ ] As a caller without edit rights on this field (a tenant admin viewing a global field), confirm
      Details still opens, but its own Edit button does not render.

### 8.24 The inline "+ Add custom field" panel

Gated behind `custom-fields.create`, this appears at the end of the Custom Fields section on every
screen that supports custom fields. It opens the same form as the main definitions screen, minus the
entity-type dropdown, which is fixed to the screen you are on — plus one addition the main screen does
not have: for Select or MultiSelect, an optional Option Set picker sits beside the manual Options
editor, visible once you hold both `custom-field-option-sets.view` and `.bind`. Choosing a set binds
it to the field the moment it is created, in the same step; any manual options typed into the same
form are kept, merged with the set's own rather than replaced by it — "3 manual options plus an
attached set" is one create, not a create followed by a separate attach action from the field's own
row menu (§11.2).

- [ ] On a screen whose entity type has no fields defined, confirm no "Custom Fields" section appears
      at all.
- [ ] With both option-set permissions held, create a Select field here with 2 manual options and an
      attached Option Set. Confirm the new field's Options list shows both the manual options and the
      set's own. Without `custom-field-option-sets.bind`, confirm the picker does not appear at all.
- [ ] Click **+ Add custom field**. Confirm it opens as a **side panel**, not a centered dialog, and
      that the host form behind it stays visible and readable.
- [ ] Confirm there is exactly **one** close button and **one** scroll container on screen. Two of
      either is the nested-modal defect returning.
- [ ] Open the Value Type dropdown inside the panel. Confirm it renders on top of the panel and is
      clickable. A dropdown that opens behind the panel, or that closes the moment you click an
      option, means focus containment has regressed.
- [ ] Tab through the panel and confirm focus reaches every control, then press Escape and confirm
      the panel closes and focus returns sensibly to the host form.
- [ ] Create a Text field with a validator attached. Confirm the panel closes and the new field
      appears immediately in the still-open host form, empty, with nothing else you had typed lost.
- [ ] As a user **without** `custom-fields.create`, confirm the trigger does not render at all, while
      filling in existing fields still works.

### 8.25 Value Types catalog

A read-only reference table of all twenty-two types at `/custom-fields/value-types`. It is
documentation, not configuration, and it makes no API call — the data comes from the frontend
registry, and there is no backend endpoint behind this page at all.

- [ ] Reach it from the sidebar and from the header link on `/custom-fields`. Confirm all
      **twenty-two** types are listed, in the same order as the backend enum — `File`, `Image` and
      `RichText` last, in that order, each labelled differently from its neighbours.
- [ ] For each row, confirm it shows the label, a description, whether the type takes a placeholder,
      whether it owns an options list, and whether it supports a validator.
- [ ] Confirm the only row showing validator support is **Text**.
- [ ] Confirm there is **no entitlement or plan-lock column.** Its absence is deliberate: the design
      described one, but the underlying availability descriptors were never implemented on either
      side, so there is no real data behind it. A test pins the omission so it cannot be re-added
      showing fabricated values. Such a column appearing is a regression, not a feature.
- [ ] Confirm no create, edit or delete affordance exists anywhere on the page.
- [ ] As a user without `custom-fields.view`, confirm the page is not reachable.
- [ ] Switch to Arabic and confirm every label and description is translated and the table reads
      right-to-left.

### 8.26 Entity Types registry

A read-only list of every entity type custom fields can attach to, at `/custom-fields/entity-types`.

- [ ] Confirm each row shows the display name, the key, the owning module, and then **two separate
      screen columns plus a status**. These are not duplicates: one is what the backend claims about
      this app, the other is what this app actually has.
- [ ] Confirm the status column says whether the two agree. **"Out of Sync" on any row is a real
      defect to report** — it means either a field pointed at an entity type nobody can render, or a
      screen the backend does not know exists.
- [ ] Pick an entity type marked as having **no** screen. Confirm you cannot find a UI screen for it,
      and that the field-definition form's entity-type dropdown lists it after the screen-backed ones
      with an "API only" suffix. Fields on those types are reachable through the API and have nowhere
      to render.
- [ ] As a user without `custom-fields.view`, confirm the page is not reachable.
- [ ] Switch to Arabic and confirm names and headers are translated.

### 8.27 Field Groups

Groups gather one entity type's fields so they render together in an order you set by hand, at
`/custom-fields/field-groups`. A group belongs to exactly one entity type, so nothing is listed until
you pick one.

**Permissions, and why they matter here.** The feature is gated on its own resource:
`custom-field-groups.view`, plus `.create`, `.update`, `.delete` and a separate `.reorder`. A role
holding every `custom-fields` permission does **not** automatically hold these. That is why an admin
without them sees no "Manage field groups" link and no group picker on the definition form, rather
than an error.

- [ ] Pick an entity type. Confirm nothing is listed before you do and the empty state explains why.
- [ ] Create a group with a Stable Key, an English label, an Arabic label and an order number.
      Confirm it appears in the list.
- [ ] Open a definition for the **same** entity type. Confirm a "Field Group" picker appears, that
      your group is in it, and that the list also offers a **"no group"** entry.
- [ ] Assign the field, save, reopen. Confirm the assignment stuck.
- [ ] Pick **"no group"** and save. Confirm the assignment clears — this is the only way to ungroup a
      field.
- [ ] On a *create* form, choose a group and then change the entity type. Confirm the group choice is
      cleared: a group from one entity type is never valid for another.
- [ ] Reorder using the **Move up / Move down buttons only**, never dragging. Confirm the order
      changes and persists. The buttons are not a convenience — a keyboard user has no drag gesture.
- [ ] Then confirm dragging a row also works and lands it in the same place.
- [ ] Start editing a group, then delete that same group from its row while the edit panel is open.
      Confirm the panel closes and **no new group is created**.
- [ ] Delete a group that has fields in it. Confirm the confirmation says the fields are **not**
      deleted, then confirm afterwards that they still exist and are simply ungrouped.
- [ ] Try to reorder more than 100 groups in one request. **Expect** a refusal,
      `Cannot reorder more than 100 field groups at once` (§10).
- [ ] As a Super Admin with no tenant selected, confirm a notice explains that groups created there
      are global, and that the scope switch appears on create but never on edit.
- [ ] As a tenant admin, confirm a global group shows a "Global" badge and offers **no** edit, delete
      or move controls — absent, not disabled.
- [ ] As an admin **without** `custom-field-groups.view`, confirm there is no link and no picker, and
      that editing a field which already has a group and saving **keeps** that group rather than
      clearing it.
- [ ] **A known UI gap to confirm rather than report:** as an admin holding
      `custom-field-groups.view` but *not* `.update`, `.delete` or `.reorder`, the row's Edit, Delete
      and Move buttons are still shown. Clicking them fails at the server. Only *create* is gated in
      the UI (§10).
- [ ] Switch to Arabic and confirm every label, toast and confirmation is translated.

### 8.28 Group stable keys

Every group carries a **Stable Key** — a lower-case machine name matching `^[a-z][a-z0-9_]*$`, at
most 100 characters, unique per entity type, set once at creation and **read-only thereafter**.

- [ ] Create a group. Confirm the form requires a Stable Key, that typing `Contact_Details`
      lower-cases as you type, and that characters outside the grammar are refused.
- [ ] Edit that group. Confirm the Stable Key is **visible but not editable**. Being able to see it
      matters — you need it to correlate an exported bundle with the group it refers to — so it is
      shown rather than hidden.
- [ ] Create a second group on the same entity type with the same stable key. **Expect** a refusal:
      `A field group with the key '{key}' already exists for this entity type.`

**Why it is immutable, and why you should not expect an edit button.** A schema export names a group
by this key, so a rename would silently turn a future re-import from an update into a create against
a bundle that already shipped. If a key is wrong, the group has to be recreated.

**One migration caveat for an existing database.** Groups created before this column carry an
**empty** stable key until the backfill command has run (§8.37); the unique index (`TenantId`,
`EntityTypeKey`, `StableKey`) went live on all three providers on 2026-08-23, so applying it before
the backfill has run everywhere fails on the pre-existing empty-default rows — the correct failure,
since it means the backfill still has work to do. Note also that the index gives **platform-global**
groups no database protection on any provider even once applied, because it is over a nullable tenant
column (its SQL Server form is filtered `WHERE [TenantId] IS NOT NULL`); the create handler's own
check is the real enforcement for those.

### 8.29 Definition change history

Open a field's row menu on `/custom-fields` and pick **History**. A dialog lists what has happened to
that field's *definition* — newest first, with who and when. Requires `custom-fields.view-history`.

Seven change kinds are reported: **Created, Updated, Deactivated, Reactivated, Deleted, Restored,
Purged**. Five parts are distinguished: Field, Definition, Version, Option, VisibilityRule.

- [ ] Create a field. Open History. **Expect** exactly one **Created** entry.
- [ ] Edit its label. Reopen History. **Expect Updated** above **Created**.
- [ ] Deactivate it, then reactivate it. **Expect Deactivated** then **Reactivated**.
- [ ] Delete the field, then open History from a view that still lists it. **Expect Deleted** — not
      an empty history and not a 404. A soft-deleted definition still answers.
- [ ] As a tenant admin, open History on a **platform-owned** field. **Expect** 403,
      `This field is platform-owned. Its change history records platform activity, so only a platform Super Admin can view it.`
- [ ] Confirm paging works and that the page size is clamped rather than honoured unbounded.

**What it deliberately does not show, and why it matters when you test it.** History covers the
definition only, never the values people entered. Five definition-side entity types are on an
explicit allowlist and the three value-bearing types are excluded **by name**. That exclusion is a
security boundary, not a gap: audit payloads for value rows contain the values themselves, so
including them would turn this dialog into a plaintext export of everybody's field values, bypassing
field-level security and every visibility rule. "Who changed Ahmed's nationality" is not answerable
here and is not meant to be.

**If History fails with a module-unavailable message** rather than showing entries, the audit reader
is not composed into the running host. That failure is deliberate: in that deployment shape nothing
was ever *recorded* either, so an empty 200 would answer "nothing changed" to a question whose true
answer is "nothing was captured". The message names the configuration change that fixes it.

Two underlying platform facts worth knowing, because they shape what you see:

- **A soft delete is audited as an Update, not a Delete.** History derives the change kind from the
  payload rather than the event type for exactly this reason. Grouping any history on a
  delete event type elsewhere in the product shows nothing. Not repaired here, because it would
  change the event type of every soft delete in every module, which dashboards, compliance reports
  and retention queries all group on.
- **The audit entity id is not encrypted**, despite its own column comment saying it is. That comment
  is wrong, and believing it would rule out querying history by entity id at all.

### 8.30 Usage & impact, and a delete that refuses to destroy data

The same row menu has **Usage**, requiring `custom-fields.view-usage`. It reports how many values
exist for the field, broken down by record type, plus legacy-table counts, option counts, how many
rules hide this field, how many other fields depend on it, and whether deleting it would destroy
data.

**The delete is gated as a data-integrity refusal, not an authorization check.** Anyone who may
delete the field may force it. The refusal matters because the delete is **soft**: the retention job
purges the values by database cascade once the window passes, so an accidental delete shows no
symptom at the moment it happens and cannot be undone by the time it does.

- [ ] Create a field, fill it in on two records, open **Usage**. **Expect** a total of 2.
- [ ] Try to **Delete** it. **Expect** 409, `ENTITY_HAS_DEPENDENT_CHILDREN`, and a dialog explaining
      what would be lost:
      `"{key}" still holds {n} stored value(s) across {m} record type(s). Deleting it will destroy them once the retention window passes. Re-send the delete with force enabled to proceed.`
- [ ] Confirm the destructive delete from inside the dialog. **Expect** it to go through (the client
      re-sends with `?force=true`).
- [ ] Create a field with no values and delete it. **Expect** no warning and no extra step.
- [ ] As a **Super Admin**, open Usage on a **platform-owned** field with values in other tenants.
      **Expect** a platform-wide count, a tenant *count*, and no per-tenant breakdown and no tenant
      ids.
- [ ] As a **tenant admin**, open Usage on the same platform-owned field. **Expect** your own
      tenant's count, explicitly labelled as caller scope, with no platform-wide figure.

**Read the warning, not the number.** The "this will destroy data" verdict comes from the server's own
snapshot, never from the count on screen. A field can show 0 in your tenant and still warn, because a
platform-owned field is measured across every tenant that inherited it — a caller-scoped count would
return roughly zero while thousands of rows exist, and the gate would then wave through the most
destructive delete the product offers. Counting cross-tenant and *displaying* cross-tenant are
separate decisions, deliberately. The probe also runs *after* the ownership guard, so it cannot
disclose another tenant's row counts ahead of a not-found.

Two more details: **legacy-table rows are counted separately, not summed into the total**, because the
two value tables can drift (the reconciliation report exists because they do) and a combined figure
would match neither; both still gate the delete, since a definition predating the twin backfill can
hold rows only in the legacy table. And the dependent-field count is per **distinct target field**,
not per rule, using the same comparison the deactivation refusal uses, so the number shown cannot
contradict the refusal that follows it.

### 8.31 Classification — Sensitivity and Exportable

A definition carries two classification controls, both always visible on create and edit:

- **Sensitivity** — a dropdown: `None` (default), `Internal`, `Confidential`, `Restricted`.
- **Exportable** — a switch, **defaulting to on**.

- [ ] Create a field without touching either control. Confirm it saves with `None` and Exportable
      **on**.
- [ ] Set Sensitivity to `Confidential` and Exportable off. Save, reopen. Confirm both round-trip.
- [ ] Edit an unrelated property on that field and save. Confirm the two classification values are
      **not** silently reset to their defaults.
- [ ] Export definitions (§8.32) and confirm both values appear as columns.
- [ ] Confirm a field with Exportable **off** still appears in the definition export. That is
      deliberate, see below.
- [ ] Confirm setting Sensitivity to `Restricted` changes **nothing** about who can read a value.

**Why Exportable defaults on.** A default of *off* would have produced exports that silently lost
columns, and would make an admin tick a box per field before an export produced anything. The default
is on in the entity, both DTOs, the schema defaults, the migration backfill and the create form's
initial values, deliberately consistent.

**Honest limits, both verified by reading every usage:**

- **Sensitivity is a label, not an access control.** It is stored, round-tripped and reported, and it
  affects no read, authorization, masking, encryption or filtering decision anywhere. Field-level
  security (§6) is the mechanism that actually restricts fields, and the two are unconnected.
- **Exportable is reported, never used as a filter.** It means "values of this field are included in
  export" — a statement about *values* — so filtering a *definitions* export on it would hide exactly
  the definitions an admin is auditing, and would be curation masquerading as authorization. A test
  pins that a non-exportable field still appears in the definition export.

Two sibling columns are deliberately left inert and pinned by test rather than left looking like an
oversight: a searchable flag whose only consumer would be an unbuilt projection, and a correlation id
whose consumer already reads the audit table's own copy. A write path for a flag no code reads is the
same defect in a new column.

### 8.32 Definition export to XLSX

`GET /api/v1/custom-fields/export`, permission `custom-fields.export`. It produces an `.xlsx` of the
field **definitions** the caller can see: one sheet, headers on row 1 (bold and frozen), one row per
definition, **18 columns** in this order:

Entity type · Key · Label (EN) · Label (AR) · Value type · Required · Active · Sort order ·
Options (EN) · Options (AR) · Sensitivity · Included in exports · Validator · Validator parameter ·
Placeholder (EN) · Placeholder (AR) · Scope · Created (UTC)

**The UI is an Export action in the `/custom-fields` page header**, beside the schema export.

Two behaviours of that dialog are worth testing deliberately, because both were defects found while
building it:

- **The row-cap refusal is readable.** The endpoint refuses rather than truncating past its cap, and
  the response is a file stream — so the failure body arrives as a blob too. Read naively, the server's
  message is unreachable and the client reports a bare `HTTP 422`. The dialog parses the blob back into
  the real error and shows the cap and the remedy. If you ever see a bare status code here, that
  parsing has regressed.
- **"Included in exports" does not filter the export.** The dialog says so explicitly. Every visible
  definition is listed, including fields with the flag off — the column reports the setting, it does
  not decide the rows.

- [ ] Call the endpoint with several fields defined. Open the file. Confirm one row per field and the
      18 headers above.
- [ ] Create a field whose label starts with `=`, for example `=SUM(A1)`. Export and reopen. Confirm
      the cell shows the **literal text** and is not a formula. Repeat for labels starting with `+`,
      `-`, `@`, and a tab followed by `=`.
- [ ] Call it as a caller whose role restricts some fields (§6). Confirm those rows are **absent from
      the file**, not blanked.
- [ ] Call it with an `entityTypeKey` that is not registered. **Expect** 422, not an empty workbook.
- [ ] With more than 10,000 definitions in scope, call it. **Expect** 422, `VALIDATION_RANGE`,
      `Too many definitions to export at once (limit 10000). Narrow the export by choosing a single entity type.`

**How the formula-injection defence actually works**, because it is not what you might assume: there
is **no prefix escaper**, and adding one would be wrong. The defence is categorical — the formula API
is never used, and every user-derived cell goes through one helper that sets the value and then
**asserts** the cell is text and carries no formula, throwing and naming the cell if it ever does. A
`'`-prefix escaper was deliberately rejected: it mutates the exported value, spreadsheet software
re-activates neutralised formulas on save-and-reopen, and it is defeated by a payload that crosses a
field separator. Because the defence is categorical, one representative of each dangerous leading
character proves the property completely — the test file deliberately carries no live weaponised
payload.

**Two limits worth knowing.** This export is **definitions, not values** — it will never contain
anybody's data. A separate endpoint exports the values people actually entered, and that one *is*
built and reachable today (§11.5) — the two are not the same feature and neither is blocked on the
other. And past 10,000 definitions this one **refuses** rather than truncating, because a
spreadsheet that stops at row 10,000 reads as a complete answer.

One incidental finding, relevant only to a future importer: the XLSX format normalises a carriage
return to a line feed, so the export is not byte-exact for a value containing a CR. The security
property is unaffected.

### 8.33 Portable schema export (currently quarantined — every call refused)

**As of backend commit `04df209f` (2026-08-24), both schema export and schema import are switched off
in code.** `SchemaPortabilityContainment.IsTemporarilyDisabled` is a hardcoded `true` with no mutable
override today, and both `ExportSchemaQueryHandler` and `ImportSchemaBundleCommandHandler` check it
**before** any other logic runs, refusing every call with a stable
`409 CUSTOM_FIELDS_SCHEMA_PORTABILITY_TEMPORARILY_DISABLED` regardless of entity type, permissions or
payload. This postdates the feature described below, which shipped complete and working before the
containment landed — the dialogs, endpoints and DTOs are all still there and still get exercised on
every click, they just always fail now. None of the checklist steps in this subsection are currently
reachable; they describe what the feature does once un-contained, not what happens today.

`GET /api/v1/custom-fields/schema`, permission `custom-fields.export`. When enabled, it produces a
JSON bundle of one entity type's groups and definitions, intended to be moved between environments.

**There is a dialog for this** in the `/custom-fields` page header, beside the definitions export.
Note that the bundle carries each definition's reference target pin, so a reference field moved
between environments keeps its pin.

- [ ] *(Not reachable while quarantined — expect the 409 instead.)* Call it for an entity type with
      groups and definitions. Confirm the bundle contains a format version, the entity type key, the
      groups and the definitions.
- [ ] *(Not reachable.)* Confirm **no GUIDs, no encrypted ids, no tenant ids, no timestamps and no
      actor names** appear anywhere in the bundle. Every identifier is a natural key. A GUID is
      per-environment and an encrypted id is not even stable within one environment, because a fresh
      nonce is used per call, so such a bundle would import as a pile of unrelated new rows. A test
      serialises the bundle and sweeps for GUIDs.
- [ ] *(Not reachable.)* Call it twice with no changes in between. Confirm the two bundles are
      **byte-identical** and therefore diffable.
- [ ] *(Not reachable.)* Confirm **empty groups are exported too** — an admin arranged the form that
      way, and dropping unreferenced groups would make a round trip lossy.
- [ ] *(Not reachable.)* Point a definition at a group and then soft-delete the group. Export. Confirm
      the definition exports as **ungrouped** rather than failing the export.
- [ ] *(Not reachable.)* Confirm field-level security applies here as well, per entity type, for the
      same reason as the spreadsheet: a machine-readable bundle whose purpose is to be moved elsewhere
      is a more attractive read-around than a spreadsheet, not less.
- [ ] *(Not reachable.)* Confirm the same 10,000-definition refusal applies.
- [ ] **Reachable today:** call the export or import endpoint with any input at all. Confirm every
      call, regardless of entity type or payload, returns the same 409 containment refusal — this is
      the one behaviour actually worth testing right now.

Note that the bundle deliberately reads **both** definition tables, because neither is complete on its
own: the validator columns exist only on the live definition and the group reference only on the twin.
Reading one would drop half the schema, and the loss would surface on re-import. (True of the
implementation underneath the containment switch — not something the current 409 lets you observe.)

**Schema import exists in code — a command, a handler, an endpoint, a DTO, a drop-zone dialog — but is
quarantined the same as export, above.** Do not test round-tripping; both halves exist, and both
halves currently refuse every call (§11.5).

### 8.34 Visibility rules

Four endpoints under `/api/v1/custom-fields/visibility-rules`, on their own permission resource
`custom-field-visibility-rules` (`.view`, `.create`, `.update`, `.delete`), driven by a real dialog
opened from a field's row menu (`customField.visibilityRules.actionLabel`) — an operator can add, edit
and delete rules there without a raw API call. **There is still no sidebar menu entry**, because the
dialog is reached per-field rather than from global nav. See §7 for the rule shape and the guards.

- [ ] Do this through the Visibility Rules dialog (a field's row menu → Visibility Rules) for every
      step below that does not say otherwise — only the steps that name a raw API call or direct
      database access actually need one.
- [ ] Create two Text fields on the same entity type, `status` and `termination_reason`.
- [ ] Create a rule making `termination_reason` visible only when `status` equals `terminated`.
- [ ] Open a record whose `status` is not `terminated`. Confirm `termination_reason` is **reported
      but its value is null**, and that the response carries the rule so the client can re-evaluate.
- [ ] Change `status` to `terminated` in the open form, without saving. Confirm the field **reveals
      itself live** — the client is re-evaluating, the server is not being asked again.
- [ ] Set a value on `termination_reason` while it is visible, save, then change `status` to something
      else and save again **with the field rendered and empty**. Confirm the stored value **survives**.
      Then repeat sending the field absent, and repeat sending it as explicit `null`. All three must
      preserve.
- [ ] Via a raw API call, write an explicit value to the hidden field. **Expect the save to succeed
      and the write to be silently ignored** — not a 403. This is deliberately different from a
      restricted field (§7.3).
- [ ] On a table listing, confirm the hidden keys come back per record and that the **column is still
      present** even when every row on the page hides it.
- [ ] Corrupt a rule's stored expression directly in the database. Confirm the field is **hidden**
      and that no rule descriptor is shipped to the client.
- [ ] Walk every guard in §7.2 and confirm each refusal, including both reverse guards (make a rule
      target required; deactivate a rule's operand).
- [ ] Confirm an 11th rule on one field is refused.
- [ ] Confirm all thirteen visibility-rule messages are translated in Arabic.
- [ ] Click the pencil on an existing rule. Confirm the form opens pre-filled with that rule's
      operand, operator and value, that saving calls update rather than creating a duplicate, and that
      **Cancel** closes the editor without changing anything.
- [ ] Click the trash icon on an existing rule and confirm it is deleted with no separate confirmation
      dialog.
- [ ] While editing a rule built with the plain form, toggle **Advanced JSON**. Confirm the textarea
      shows that same rule reconstructed as JSON, not a blank editor. Hand-edit the JSON to a second
      valid condition and save; confirm it took. Then enter deliberately invalid JSON and confirm the
      save is refused client-side with a JSON-parse error, before any request reaches the server.

Note that the entity's own code comment still says nothing reads or writes this table. That comment
is stale — the read, write and admin paths all exist.

### 8.35 Permissions and scoping

The module seeds **30** permissions across four resources. Eight are platform-only.

| Resource | Actions |
|---|---|
| `custom-fields` | `view`, `create`, `update`, `delete`, `view-history`, `view-usage`, `export`, and the platform-only `publish`, `backfill`, `backfill-values`, `reconcile-values`, `sweep-orphaned-twins`, `repair-twins`, `move-date-values`, `backfill-field-group-keys` |
| `custom-field-groups` | `view`, `create`, `update`, `delete`, `reorder` |
| `custom-field-visibility-rules` | `view`, `create`, `update`, `delete` |
| `custom-field-option-sets` | `view`, `create`, `update`, `delete`, `publish`, `bind` |

Note that `view-history` and `view-usage` are **not** platform-only permissions — their
platform-field restrictions are enforced in the handlers instead.

**Two families of endpoint carry no static permission attribute at all**, and for two different
reasons:

- **The value endpoints**, because the permission depends on the entity type in the route. They
  resolve `"{resource}.view"` or `"{resource}.update"` against the **owner** entity type's permission
  resource at request time.
- **The entity-lookup endpoints** (§8.20), because they read *other modules' data*. Their gate is the
  **target** entity type's own `"{resource}.view"`, resolved inside the lookup registry, and it is
  deliberately not `custom-fields.view` — someone who administers custom fields is not thereby
  entitled to read staff records.

**The type change and the version draft/publish handlers are Super-Admin, re-checked in the handler**,
even though the endpoints that exist for the type change sit behind `custom-fields.update`. Holding
the permission is not sufficient.

#### The standing tenancy ruling (user decision, 2026-08-22)

This is policy, not a description of one screen, and it applies to every surface in this module and to
every surface a reference points at:

1. **Everything is tenant-guarded.** Every read goes through the ambient tenant filter. Where a code
   path must lift that filter — the reference cleanup sweep, the rollback read, the snapshot purge —
   it is a background job with no caller-facing route, and that absence of a route is what makes
   lifting the filter safe. A caller-facing endpoint never reads with the filter off.
2. **Platform rows belong to platform admins only.** `TenantId == null` means platform-owned. A tenant
   admin sees such a row with a "Global" badge and no edit, delete or move controls, its change
   history is Super-Admin-only, and creating one at all requires a platform Super Admin. A
   platform-maintained option set is not editable by anyone, Super Admin included.
3. **Nobody may assign an admin outside their own tenant.** A tenanted caller acting on an admin
   belonging to a different tenant is refused — role assignment, role sync, transfer, protection
   transfer and impersonation all carry that check. This is also why `identity.admin` stays excluded
   from `UserReference`'s allowlist (§4.3) even though it gained a lookup provider in Wave 4.2: that
   provider is already tenant-bound and drops platform-owned admins the way this rule requires, but
   `UserReference`'s own write-time gate resolves the target through the ambient EF filter instead
   (`TenantId == null || TenantId == CurrentTenantId`) and would still admit one.

- [ ] For each of view / create / update / delete on `custom-fields`, sign in as a role holding
      everything except that one and confirm the corresponding operation is refused.
- [ ] Confirm a role with every `custom-fields` permission and no `custom-field-groups` permission
      cannot see the Field Groups page or the group picker.
- [ ] Confirm a role with every `custom-fields` permission and no `custom-field-option-sets`
      permission is refused by every option-set endpoint.
- [ ] Confirm a role holding `custom-fields.view` and nothing else is refused by
      `GET /entity-lookup/hrms.staff-member`, and that adding `staff-members.view` alone is enough.
- [ ] Confirm holding one module's `view` does **not** open another's through the lookup: a caller
      with `party-people.view` must be refused on `hrms.staff-member`.
- [ ] As a tenant admin, confirm you cannot create, edit or delete a platform-owned definition, group
      or option set, and that the controls are **absent** rather than disabled.
- [ ] As a tenant admin, attempt a role assignment on an admin in another tenant. **Expect a
      refusal.** Repeat for transfer and impersonation.
- [ ] Confirm a role that can view a Party People record but not update it cannot save custom-field
      values on it, and gets
      `You do not have permission to update custom field values for this record type`.
- [ ] As a tenant admin, attempt to read or modify another tenant's definition by id. **Expect** a
      not-found, not a forbidden — the tenant filter removes the row before authorization is
      considered.
- [ ] Confirm a non-Super-Admin cannot reach any `/ops/` endpoint, even if the permission is granted
      to their role — every ops handler re-checks super-admin status server-side and returns
      `Only a platform Super Admin can perform this operation`.
- [ ] Confirm the quota: with `CustomFields.Fields.MaxPerTenant` set to a small number, creating one
      more field than allowed is refused, and that creating a **global** field bypasses the
      per-tenant quota.
- [ ] Confirm turning `CustomFields.Access` off for a tenant hides the whole menu group.

### 8.36 Field-level security

See §6 for the mechanism.

- [ ] As a Super Admin, define a custom field on an entity type and set a value on a record.
- [ ] Restrict that field's key on a role, then sign in as someone holding only that role. Confirm
      the field is **absent** from the record form and the table — not present and empty.
- [ ] Save that record as the restricted admin, changing some other field. Then check as a Super
      Admin that the restricted field's value is **still there**. This is the case that used to
      destroy data.
- [ ] As the restricted admin, write that field explicitly through the API. **Expect** 403, the
      message naming the field, and **no other field in the same request saved either**.
- [ ] Repeat the previous step submitting the value that is already stored. **Expect** the same 403 —
      no oracle.
- [ ] Mark a custom field required, then try to restrict it. Confirm the refusal names the field.
- [ ] The reverse: restrict a field, then try to mark it required. Confirm the same class of refusal.
      Doing the two operations in the other order must not get around it.
- [ ] Put the same key in a **user group's** restrictions instead of a role's and confirm identical
      behaviour. The two sources union.
- [ ] Type the key in a different case (`Salary` vs `salary`) and confirm it still applies.
- [ ] Confirm the system-protected administrator still sees the field, and confirm that an **ordinary
      Super Admin does not** — the exemption is narrower than "platform admin" (§6.4).
- [ ] Call the definition export (§8.32) as the restricted admin and confirm the restricted field's
      row is missing from the file.
- [ ] Switch to Arabic and confirm the refusal and rejection messages are translated.

### 8.37 Data operations (Super Admin only)

All seven live under `/api/v1/custom-fields/ops`, each with its own platform-only permission **and**
an in-handler super-admin re-check. There is no UI for any of them.

| Operation | What it does |
|---|---|
| `POST /ops/backfill-definitions` | Creates `FieldDefinition`/`FieldVersion`/`FieldOption` twins for every live `CustomField`. Idempotent. Values out of scope. Reports scanned / created / skipped / failed. |
| `POST /ops/backfill-values` | Copies live `CustomFieldValue` rows into `EntityFieldValue` for definitions that already have a twin; skips rows already copied. |
| `GET /ops/reconcile-values` | **Read-only** parity report between the two value tables — full id-set equality, not just equal counts — plus a scalar-equality shadow diff over all value columns and a MultiSelect child-row axis. Optional `entityTypeKey` and `tenantId` scoping so you can ask "is this one entity type safe to flip?". |
| `POST /ops/sweep-orphaned-twins` | Soft-deletes twins whose source `CustomField` was soft-deleted before the delete dual-write existed. One-directional by design. |
| `POST /ops/repair-twins` | Re-mirrors every twin against its live source's current label, placeholder, sort order, required flag, active flag and options. |
| `POST /ops/move-date-values` | Paged, re-runnable conversion of pre-Wave-3.1 `ValueDate` residue into `ValueDateOnly` on both value tables. **`ValueDate` is left untouched as the rollback net.** |
| `POST /ops/backfill-field-group-keys` | Assigns `FieldGroup.StableKey` where it is empty. Must run in every environment before any unique index is enabled (§8.28). Reports examined / assigned / already-had-key / collisions. |

- [ ] Run the group stable-key backfill twice. Confirm the second run reports everything as
      already-having-a-key and assigns nothing. It is deterministic by construction — culture-invariant
      lower-casing, keys walked in a fixed order, and the taken-set seeded from existing keys — so an
      interrupted-and-resumed run assigns identical keys to a clean one, and a backfilled key can
      never collide with a hand-authored one.
- [ ] Create a group whose label is entirely non-Latin. Run the backfill. Confirm the key **falls
      back** to a generic form rather than being transliterated. A guessed romanisation becomes a
      permanent immutable key that reads as deliberate; a fallback reads as what it is and can be
      corrected by recreating the group.
- [ ] Run the reconciliation report before and after a values backfill and confirm the parity verdict
      changes as expected.
- [ ] Confirm each of the seven refuses a caller who is not a platform Super Admin.

---

## 9. Deletion, retention and subject rights

### 9.1 What "delete" means

**Deleting a definition is a soft delete.** The row is flagged, not removed. Its values are then
purged by the module's soft-delete cleanup job, which discovers soft-deletable entities from the EF
model, sorts them by foreign-key dependency and batch-deletes rows past the retention window.
Defaults: **3:00 AM daily, 30-day retention, 1,000-row batches**, job id
`custom-fields-soft-delete-cleanup`, configured under `BackgroundJobs:SoftDeleteCleanup`.

That window is exactly why the delete gate in §8.30 exists: between the delete and the purge there is
no symptom, and after the purge there is no undo.

**Clearing a value is not a delete.** The value columns are nulled and the row is kept.

**Deleting a record that a reference points at is not a delete either — of the reference.** The two
target columns are nulled on every value pointing at it, automatically, and the value row survives
with its creation audit intact. Full mechanism and test steps in §4.3 and §8.20.

**There are three rows a purge job will hard-delete rather than flag**, and it is worth knowing which:
expired rollback snapshots (hourly, seven-day window), soft-deleted definitions' values past the
30-day retention above, and custom-field values erased for a data subject (§9.3). Everything else in
this module soft-deletes.

### 9.2 Retention correctness fixes worth re-testing

A set of retention and erasure defects was found and fixed across the product. Three affect what an
operator sees, and all three are worth a manual pass because the failure mode in each case was a
*false success*:

- **Retention enforcement used to run, report success, and delete nothing** for two categories,
  because the branch guards tested strings that were not real category values. Fixed. The shared root
  cause was fixed too: the enforcement call used to return a bare count, so zero meant both "nothing
  was old enough" and "I do not recognise this category". It now carries an explicit handled flag, and
  the job records an execution **unsuccessful** when no module handles a category, naming it.
- **One module reported 100 records deleted having deleted none** — a hard-coded placeholder count
  that reached a persisted execution row and was served to administrators. That category is now
  declined with a reason naming where the data actually lives. A missing feature leaves a gap; a
  placeholder count manufactures evidence that a legal obligation was met.
- **Anonymizers used to swallow exceptions and return a count**, and the job only marked an execution
  unsuccessful when one threw — so a failed erasure was reported as a successful one. Both now
  rethrow.

Separately, an audit archival tier existed only on paper: the archive and purge routines were both
implemented and neither had a caller anywhere. A job now runs them, archive-then-purge in that order,
and it refuses to run when the purge window is not greater than the archive window rather than
silently deleting untagged records.

- [ ] Run a retention enforcement over a category no module handles. **Expect** the execution
      recorded as **unsuccessful**, naming the category — not green with zero.

### 9.3 Data subject requests

CustomFields now participates in DSR access and erasure. Before this it registered neither, so an
access request returned nothing from custom fields and an **erasure request left every value row
intact while the machinery reported success**.

**Access.** The provider **declares its coverage rather than implying completeness**. A DSR subject is
an identity user or admin id; values are keyed by owner id, and the two coincide only for the entity
types that *are* the subject (`identity.user`, `identity.admin`). Values on person-like records owned
by other modules — a party person, a staff member — need a cross-module identity resolution that does
not exist in this product (prerequisite P-1). So the export states its scope in the payload rather
than letting an incomplete answer look complete.

**Erasure deletes rather than token-replaces**, and hard-deletes rather than soft-deletes. Both are
deliberate: ten typed value columns include decimal, boolean, date and GUID types, none of which can carry
an `ANONYMIZED-` token, so writing a token into the text column alone would be erasure in name only.
And a soft delete leaves the data readable to anything using an unfiltered query — including the
export path above. The operation is idempotent: a second run matches nothing and reports zero.

- [ ] Submit a DSR access request for a subject with custom-field values on their identity record.
      Confirm the values appear in the export **and** that the payload states the coverage scope.
- [ ] Submit an erasure request for the same subject. Confirm the value rows are **gone from the
      database**, not merely flagged.
- [ ] Submit the same erasure request again. Confirm it reports zero and does not error.
- [ ] Confirm that custom-field values on a *party person* record are **not** covered, and that this
      is stated rather than silently omitted.

**This is the one area where automated coverage is genuinely incomplete**, and it is stated as such:
the erasure path issues a bulk delete that the in-memory test provider does not implement, so it can
only be exercised against a real relational database, and no test in the suite does that. Everything
about the contract that does not require *executing* the delete is asserted, including that a failed
erasure reports failure rather than a count. **The delete itself is a manual QA case you own**, and it
is the one item in this guide with no automated backstop at all.

---

## 10. Known limitations, each with its reason

### Value types and validation

- **A field's value type cannot be changed from the edit form, and only nine conversions exist at
  all.** The change is a separate operation with its own dialog (row menu → Convert Value Type), not
  part of the edit form, and 453 of the 462 ordered type pairs are refused outright with no override
  (§11.4). The dialog itself is reachable by any `custom-fields.update` holder, but only a true Super
  Admin can actually execute a conversion — everyone else is refused at that last step. For anything
  outside the nine, the answer to "wrong type" is still a new field.
- **Validators are Text-only.** There is no way to attach a format check to any of the other seventeen
  types that could plausibly carry one — everything except the four reference-shaped types
  (EntityReference, UserReference, File, Image), where "no validator" needs no separate mention since a
  pointer has no text to check — and the dropdown is only ever shown for Text. This is a deliberate
  scope boundary, declined
  twice on the same stated grounds: the timeout-safety argument for the regex-based presets would need
  re-deriving for a differently-shaped input, and that re-analysis must not ride inside a feature wave.
  A tenant needing "an email address with extra constraints" uses a Text field with a validator.
- **Two national-ID checksums are deliberately not implemented** (Egypt, UAE). No government-published
  algorithm exists for either, and every community reconstruction found during research disagreed with
  the others. Shipping a wrong guess would reject real, valid IDs.
- **`AE` is not a supported PostalCode country** because the UAE has no national postal-code system —
  there is no format to validate against, loose or strict.
- **Whitespace-only values skip validation entirely unless the field is Required**, because the
  emptiness check runs before any type or validator check. `"   "` on a non-required field with `Iban`
  attached saves as cleared, with no error.
- **No retro-validation.** Attaching a validator to a field that already holds values does not check
  them, because there is exactly one place value validation runs — the save path — and nothing
  re-walks history when a validator is attached or changed.
- **`Number` accepts thousands separators, parenthesised negatives and exponents** and applies no
  range or scale check, because it parses with the most permissive numeric style. A value with more
  than six decimal places rounds silently at the database.
- **`Percent` and `Rating` have no length cap of their own** because the underlying decimal precision
  has no realistic overflow risk for a 0–100 or 1–5 value.
- **`Phone` validates shape, not real-world assignability**, on the server. The client checks
  assignability, so the gap is only reachable by bypassing the UI. Accepted data-quality limitation,
  not a security issue.
- **`Phone`'s displayed country flag can be wrong on a shared calling code.** NANP `+1` spans the US,
  Canada and several Caribbean nations; with no separate region column the flag is derived from the
  number itself. A display imperfection; the stored value is unaffected.
- **`Currency` accepts any well-formed but unassigned 3-letter code.** An authoritative ISO 4217
  catalogue now *does* exist in the repository (`Core.Domain.ReferenceData.Iso4217`, 153 currencies,
  vendored from Unicode CLDR and seeded as a platform option set). The validator deliberately does not
  consult it: codes are already stored, so enforcing membership would begin failing saves on existing
  rows holding a shape-valid-but-unassigned or newly withdrawn code. Report first, enforce on new
  input only. Note also that the catalogue's digits field carries CLDR **formatting** digits, which
  diverge from ISO's minor units on purpose — it reports 0 for IQD where the standard says 3 — so it is
  documented as unsafe for money and must never be wired into a rounding path.
- **`Currency` does not trim or upper-case the code on the server**, so `"usd"` and `" USD"` both
  fail. The input control prevents constructing either, so this is only reachable through the API.
- **`Duration` has no upper bound.** Only negative values are rejected, and there is no per-field way
  to configure a maximum.
- **`Time` requires seconds.** `"09:30"` is rejected. A native time input drops seconds unless its
  step is set, which is why the control sets it explicitly.
- **`Color` never unifies its two shapes.** `#abc` and `#aabbcc` both persist exactly as submitted
  even though a renderer treats them as the same colour. Only case is normalised, deliberately — the
  guarantee is that one submitted value cannot persist two ways, not that two shapes converge.
- **`Rating`'s untouched state shows the slider at position 1.** A slider always needs a real number
  to position its thumb, so an unset field renders at its minimum. Nothing is submitted until the user
  drags it, so an untouched field still saves as empty.
- **`LongText` has no client-side pre-submit check against its own cap.** The counter turns red past
  10,000 and the save correctly 422s, but unlike MultiSelect — which blocks a 20th selection outright
  — LongText lets you keep typing.
- **The MultiSelect ceiling (19) and the LongText cap (10,000) are code-owned constants**, not
  per-field configuration. There is no admin-facing way to change either for a specific field.
- **MultiSelect reads back in selection order, not the admin's configured option order.** That is what
  makes selection-order round-tripping work at all, but it means a table column showing a MultiSelect
  value is not guaranteed to list selections in the order the option list was authored.
- **DateTime's two timezone errors are not localised** — they come from a shared scheduling primitive
  that predates this module's own resource files, and they return hard-coded English.
- **DateTime accepts platform-specific timezone ids.** The check is the .NET runtime's own lookup,
  which on Windows also accepts Windows ids. "IANA only" is the intent, not an enforced constraint.
- **A label present in `Options` with no Active option row saves silently with a null option id.**
  The label text is the durable value and the id is an optimisation, so a miss is tolerated rather
  than reported. Nothing logs it.
- **`OneOfList` does not trim the submitted value while `Select` does**, so the same input can pass
  one and fail the other.
- **The options-ownership messages say "Select fields" even when the field is a MultiSelect.** The
  rule correctly covers both types; only the message text was not updated when MultiSelect gained
  options. A wording defect, not a behavioural one, in both languages.
- **Six value-type handlers leave the currency-code column untouched** rather than nulling it, so the
  "exactly one column-pair populated per row" invariant is not enforced anywhere. This is no longer
  hypothetical: the type change in §11.4 has shipped. None of the nine allowed conversions crosses
  Currency, so nothing reaches it today — but that is the allowlist protecting the invariant, not the
  handlers.
- **A reference field's name is never in a table column.** A list cell shows the value type's badge
  plus the target's entity-type key. Resolving names per cell would be one permission-checked
  cross-module query per row on the bulk read, so the name lives in the record's own form and is one
  click away. The consequence to state plainly: **a dangling reference and a healthy one are
  indistinguishable in a table** (§8.20).
- **All six planned reference targets now exist.** `hrms.staff-member`, `identity.user` and
  `party.person` shipped first; `identity.admin`, `organization.team` and `organization.branch`
  followed in Wave 4.2 (§4.3). If you have read an older revision of this guide saying only three
  are referenceable, or that the remaining three were blocked on a missing frontend screen or a
  provider owned by another module, that revision predates Wave 4.2.
- **`identity.admin` is referenceable, but only through `EntityReference`, never through
  `UserReference`.** Its lookup provider is tenant-bound the same way every other provider is, but
  `UserReference`'s own write-time gate still resolves through the ambient EF filter and would admit a
  platform-owned admin — see §4.3 for the mechanism. The delete event `Admin` publishes is a live
  cleanup path now, not the forward guard an earlier revision of this guide described.
- **`organization.team` and `organization.branch` references now clear on delete, closing a gap an
  earlier revision of this guide recorded here.** `Team` and `Branch` were promoted to
  `AggregateRoot<Guid>` and their delete handlers now call `RaiseDeletedEvent()` before deleting, in
  the same transaction, exactly like the other four publishers. The CustomFields-side subscriber
  needed no change — it was already keyed on nothing but the `(EntityTypeKey, EntityId)` pair, so it
  picked up two more publishers for free. If you have read an older revision saying these two dangle,
  that revision predates this fix.
- **A populated unpinned reference field loses its record-type selector.** Re-picking is confined to
  the type the value already points at until the field is cleared. Clearing brings the selector back.
- **A half-populated reference row reads back as empty, not as broken.** A row with a target id and no
  type key (or the reverse) is unreachable through any supported write path and can only come from
  out-of-band corruption; it projects as null, which is indistinguishable on the wire from "never
  filled in". Nothing logs it.
- **A reference pointing at an entity type whose owning module is not composed into the deployment
  reads as a transient failure** and offers a Try again button that cannot help. The *search* panel
  distinguishes this case correctly; only the resolve path collapses it (§4.3).
- **The reference cleanup sweep re-stamps `ModifiedBy` as null.** It runs with no signed-in caller, so
  the modification half of a cleared value's audit trail records the sweep rather than a person. The
  creation half is intact.
- **The lookup endpoints' own messages are hard-coded English.** Unlike every value-time and
  definition-time refusal in this module, the three entity-lookup endpoints and the lookup registry
  interpolate their messages directly rather than resolving a resource key, so they do not translate.
  The client never renders them — it maps the status code and error code onto its own translated
  sentences — but a raw API call sees English in both languages.
- **The lookup endpoints' declared status codes do not match their behaviour.** The resolve endpoint
  advertises `400` for a malformed id where the runtime returns `422`; neither endpoint declares the
  `500` it returns when the owning module is absent; and the search endpoint does not declare the
  `422` it returns for a blank entity-type key. The behaviour is correct and tested; the generated API
  contract is what is wrong.
- **Many distinct malformed payloads collapse into one message** (`Unsupported value type for
  '{key}'.`), including a corrupt persisted value type. The shared extraction helper fails closed on
  anything it cannot read, deliberately, rather than guessing.
- **Any database exception other than a unique-constraint race escapes as a 500**, including a length
  or precision overflow a handler did not catch. Only the duplicate-row race is converted.

### Admin surfaces

- **The module's formerly-dominant shape of incompleteness — a complete server-side capability with
  no screen at all — is gone.** Visibility rules, the value-type change, and field-version drafts and
  publishing all now have a real dialog or drawer, each opened from a field's row-actions menu. What
  each still lacks: visibility rules and the value-type dialog have no sidebar nav entry, because both
  are reached per-field rather than from a standalone route — unlike shared option sets (§11.2), which
  is a full standalone page and does have one; field-version drafts still cannot be edited in place,
  only created/published/discarded (§11.6); and the value-type dialog is reachable by any
  `custom-fields.update` holder even though only a true Super Admin can execute a conversion (§11.4).
- **The definition export filename is derived by the client, not read from the response.** The server
  sends one in `Content-Disposition`, but that header is not in the CORS exposed-headers list and the
  transport discards response headers, so the browser cannot read it. The client mirrors the server's
  naming rule instead. It is a mirror and can drift: a change to the server's filename format will not
  be reflected until someone changes the client too.
- **Visibility rules have a complete API and a real dialog**, but still no sidebar menu entry — the
  nav seeder was updated for the standalone pages that exist (now five, with shared option sets), and
  visibility rules were not added because the dialog is reached from a field's row menu, not from a
  page of its own.
- **The visibility-rule rule-type refusal is unreachable over HTTP**, because the request DTO carries
  no rule-type member. Every rule created through the API is data-driven.
- **The definitions list cannot be filtered or searched by validator kind.** The only way to see which
  validator a field has is to open its edit form; there is no "show me every field using IBAN" view.
- **Validators have no browsable reference page.** Field groups have a full screen and entity types
  and value types have read-only registries, but to see which validators exist you still open a Text
  field's form and read the dropdown.
- **Field-group row actions are not permission-gated in the UI.** Only *create* is checked
  client-side; Edit, Delete and the Move buttons render for anyone holding `custom-field-groups.view`
  and fail at the server. They *are* correctly gated on **ownership** — a platform-owned group seen
  from tenant context renders no action controls at all, rather than disabled ones the backend would
  reject.
- **Validator eligibility is not in the frontend registry.** It is a hard-coded "Text" comparison in
  three separate places rather than a catalog field, which is a small drift risk relative to
  everything else on that screen, which is catalog-driven.
- **Reordering field groups is capped at 100 per entity type.** One reorder request carries the whole
  reorderable set and the server refuses more, so past that point no group in that set can be moved at
  all. The screen says so rather than failing generically, but the ceiling is real.
- **A tenant admin cannot position a global group among their own.** Reorder is all-or-nothing and
  refuses any group the caller does not own, so a tenant's reorder covers only their own groups, which
  are renumbered from zero. That can collide with a global group's own order value; the server breaks
  the tie on the English label. The visible effect is that moving your group to the top can land it
  *below* a global group and look like nothing happened.
- **A group's stable key cannot be changed after creation, by anyone.** A rename would turn a future
  re-import from an update into a create against a bundle already shipped. If a key is wrong, the group
  has to be recreated.
- **Group stable-key uniqueness rests on the application check alone in any existing database**, and
  will still do so for platform-global groups even after the index is enabled, because a unique index
  over a nullable tenant column gives null-tenant rows no protection on any of the three providers.
- **Definition history excludes values, and always will through this dialog.** Five definition-side
  entity types are on an explicit allowlist and the three value-bearing types are excluded by name,
  because their audit payloads contain the values themselves.
- **Definition history fails rather than returning an empty page** when the audit reader module is
  absent, because in that deployment shape nothing was recorded either, and an empty 200 would answer
  "nothing changed" to a question whose true answer is "nothing was captured".
- **Sensitivity does not restrict access**, and Exportable does not filter the definitions export.
  Both are labels; §6 is the mechanism.
- **The definition export refuses past 10,000 rows instead of truncating**, because a silently
  truncated export is worse than none — it looks complete.
- **The definition export contains no values.** It is a definitions export; a separate values export
  now exists as its own endpoint and header button (§8.32, §11.5).
- **Schema export now has a matching import.** A bundle exported from one environment can be read back
  into another through the same header's Import button, with a per-group Created/Skipped/Failed
  breakdown table.
- **Shared option sets have a full admin screen, with its own nav entry.** An admin can create,
  publish and bind a set at `/custom-fields/option-sets`, reachable from the sidebar like the other
  four standalone pages (§11.2), and — since the field-creation form gained its own picker — can attach
  a set to a brand-new field in the same step as creating it, rather than as a separate action
  afterward. The two invariants the code documents — a platform-maintained set is uneditable by anyone,
  and a set has at most one published version — are visible in the screen, not only enforced where
  nobody can watch them work.
- **Nothing lists type-change runs.** The `jobRunId` in the change response is the only handle that can
  roll it back, and no endpoint discovers or enumerates runs. Discard the response and the change
  cannot be undone — by design, because that is also the entire access model for the snapshot store.
- **The host record forms are still dialogs.** Custom-field *authoring* moved out of a nested modal
  into a side panel, which is what removed the two-close-buttons defect. It did not move the
  surrounding entity Add/Edit forms — thirty generic CRUD screens plus the eight hand-rolled ones —
  off dialogs onto routed pages. That wider migration spans modules that mostly have nothing to do with
  custom fields, and was deliberately not smuggled into this one.

### Cross-cutting

- **File responses do not receive field-level security from middleware, and structurally cannot.**
  The middleware enforces restrictions by parsing a JSON body and deleting keys; you cannot delete a
  column from a spreadsheet by editing text. What ships is a ratchet: the eight existing
  file-returning route prefixes are inventoried and frozen, and a **new** unenforced file endpoint
  throws outside Production and logs in Production. Existing debt is visible; new debt is impossible.
  Both CustomFields exporters apply restrictions in-handler.
- **DSR coverage stops at identity-owned records.** Values on person-like records owned by other
  modules are not resolvable without a cross-module identity contract that does not exist. The scope
  is stated in the payload rather than implied.
- **No integration test in any module proves any authorization behaviour.** The API integration suites
  construct controllers with a test user whose permission check returns true unconditionally. The
  guards are real and unit-tested; what is missing is end-to-end proof through the HTTP stack. Treat
  authorization findings from manual testing as genuinely informative — right now manual testing is
  the only end-to-end check there is.
- **A cross-module defect surfaced by building `Time`, not caused or fixed by it.**
  `FacilityOperations.OperatingPolicy.OpensAt`/`ClosesAt` are a real `TimeOnly` in code but persist as
  a plain lexical string on Oracle, confirmed from that module's own generated DDL, because the shared
  database conventions have no `TimeOnly` mapping branch. A lexical string will not sort or compare
  correctly as a time on that provider. This is why CustomFields' `Time` type stores canonical text
  rather than adopting `TimeOnly` — adding the missing mapping branch would have altered how an
  already-shipped live table is read. The FacilityOperations gap itself remains open, owned by that
  module.
- **A whole class of test never executes in the routine run, and it is the class that would prove the
  HTTP contract.** The API integration suites built on the real web-application host require a
  provisioned relational database; the standard local invocation excludes them, so their assertions
  are not part of the gate that turns green before a commit. Everything this guide claims about
  authorization, tenant scoping and field-level security therefore rests on **handler-level** evidence.
  Treat the route wiring, the middleware ordering and the authorization filters as unexercised by
  automation and worth a manual pass (§11.7).

---

## 11. What is not built, what is unreachable, and what blocks each

### 11.0 The prerequisite backlog, restated against reality

Ten shared-infrastructure prerequisites were recorded across this programme as `P-1` … `P-10`. Most of
them have shipped, and **"the prerequisite shipped" is not the same as "the feature exists"** — the
distinction is what the rest of this section is about. Every row below was re-read in source at the
commits in §1.

| | What it was | Where it stands |
|---|---|---|
| **P-1** | Per-record read authorization | **Resolved, without inventing new architecture.** It was re-checked twice and found to block less than it claimed: a target's read authorization is a coarse permission plus the tenant filter, with no per-result answer to re-run — which is why the reference lookup could ship without it, and why the values export (§11.5) shipped the same way, scoped page-by-page through the same `IEntityLookupRegistry.SearchAsync` the reference pickers already use rather than a new per-record authorizer. Widening visibility-rule operands beyond custom fields would still re-engage this question (§7.1). |
| **P-2** | Media retrieval authorized through the owning record | **Shipped and consumed.** `MediaFile` carries an owner pair; `File`/`Image` apply the fence on every read and write. What is still missing is UI-side, not this prerequisite — no attach path exists yet (§11.1). |
| **P-3** | A server-side HTML sanitizer | **Shipped and consumed, including the carve-out.** The global filter's path-aware exemption (`values.*.html`) is live, and `RichText` is its first and only caller — fully open end to end (§11.1). |
| **P-4** | A shared option-set entity | **Shipped end to end server-side** — entities, repositories, CRUD, publish, bind/rebind/unbind, six permissions, a controller. **No frontend at all** (§11.2). |
| **P-5** | `Ownership` scoping | **Absorbed into P-4 and resolved by decision.** There is no ownership enum; ownership is derived from the tenant column, plus one flag for a platform-maintained set that nobody may edit (§8.35). |
| **P-6** | Authoritative reference data | **Shipped.** ISO 3166, ISO 4217 and BCP 47 vendored from Unicode CLDR and the IANA registry — 586 rows, bilingual, seeded as three platform option sets. `Currency` field validation still checks shape only, deliberately and for a stated reason (§8.16, §10). |
| **P-7** | An authorization test harness | **Shipped** — a deny-by-default test caller in the shared test project, with real refusal tests on top of it for this module. What remains is narrower than the original item and is stated precisely in §11.7. |
| **P-8** | Delete-event propagation | **Shipped, both halves.** An owning module raises a delete event inside the deleting transaction; this module subscribes and clears the reference (§4.3, §8.20). |
| **P-9** | A prior-value store | **Shipped** — `FieldValueSnapshot`, its writer, and an hourly purge, with a P0 audit-log leak found and fixed on the way (§11.3). |
| **P-10** | A `FieldVersion` publish handler | **Shipped and now reachable.** Draft, publish, discard and a chain read, all four routed under `custom-fields/versions`, with the cross-tenant rule carry-forward that stops publish failing open. The remaining gap is that **nothing edits a draft**, which was decided and then found blocked on Step 1.5 Part B (§11.6). |

### 11.1 File, Image and RichText — built, and one real gap left in File/Image

**All three are built, as of Wave 3.4, 2026-08-23** — enum members **19, 20 and 21**, each with a
handler, a DI registration, a descriptor, an edit control, and coverage in the module's own
completeness tests. If you have read an older revision of this guide saying the enum stops at
`UserReference = 18` and these three "genuinely do not exist," that revision predates this wave; treat
it as superseded, not as a live gap to re-verify. §4.3 is the per-type reference; §8.21a–§8.21c are the
test manuals.

**`RichText` is complete end to end and has no outstanding gap.** Its two prerequisites — a server-side
HTML sanitizer (P-3) and a carve-out in the global markup-stripping filter — both shipped in this same
wave, the carve-out included. `InputSanitizationOptions.HtmlBearingRoutes` now carries a path-aware
exemption (`values.*.html`) rather than the fixed-property-name shape every earlier exemption used,
because a custom field's key is tenant-authored and unknowable at configuration time. Its editor is a
real one, wired to the object wire shape the handler requires, with the same raw-character cap the
server enforces mirrored live in the UI.

**`File` and `Image` are complete for everything except attaching a new value.** Definition, storage,
validation, the owner-pair security fence, and preserving or clearing an existing value all work today.
What is missing is the attach step itself, and it needs feature work outside this module rather than a
one-line fix:

| Type | What shipped this wave | What is still missing |
|---|---|---|
| `File`, `Image` | The owner-pair fence (P-2): `MediaFile` now carries an owner pair, retrieval and reference-write are authorized through it, and the upload endpoints (single-file and chunked) gained an optional owner parameter with the same decrypt-resolve-exist-check gate the value save path uses | **The attach path.** No `IEntityLookupProvider` is registered for `media.file`, so a media row can be neither searched nor resolved through the lookup registry the other reference types use; the `/entity-lookup` route itself takes no owner filter, so there is nowhere to ask for "media owned by this record" even if one were registered; and a create form has no owner record yet for a freshly uploaded file to belong to. All three need building — an owner-scoped lookup provider, an owner-aware search/upload endpoint, and a form-aware uploader — before either type can be filled in through the product |

Two framings settled by the earlier reference work (§4.3's `EntityReference`/`UserReference`
discussion) will matter once that lookup provider is built, and are worth having ready rather than
rediscovering:

- **"Re-run the target's authorization per result" was never the expensive thing it looked like.** A
  target's read authorization is a coarse permission plus the tenant filter, so a picker applying both
  is exactly as strict as the target's own list endpoint. There is no per-result answer to re-run.
- **A cross-module projection is written by the provider, never reused from the target's list DTO.**
  The `party.person` list DTO already returns date of birth and minor status; a picker reusing it would
  have handed youth data to every consumer on day one. Each provider projects the minimum instead, and
  its tests assert the omissions by name. A future `media.file` provider should follow the same rule —
  project only what an attach picker needs, not whatever the media library's own admin list returns.

### 11.2 Shared option sets — built end to end, including its nav entry

A "Countries" list defined once and reused by many fields is now **built server-side and has a real
admin screen**, reachable at `/custom-fields/option-sets` from the sidebar: `CustomFieldsMenuProvider`
seeds a `custom-field-option-sets` entry (slug `custom-field-option-sets`, icon `Layers`), the same
way it seeds the other four standalone pages. This was genuinely the one gap left as recently as this
guide's 2026-08-23 pass — the entry landed afterward.

**What exists on the frontend:** `OptionSetListView` (the page at `/custom-fields/option-sets`),
`OptionSetEditorDialog` (create/edit a set and its versions), `OptionSetDetailPanel`, and — reachable
from the field editor rather than from this page — `OptionSetBindingDialog` and `OptionSetPicker` for
rebind/unbind against a field that already exists. All four carry their own tests, including an
accessibility suite on the list view and a wiring test that pins which pieces the module's `index.ts`
barrel is and is not allowed to publish.

**Attaching a set no longer requires the field to exist first.** `InlineAddCustomFieldDialog` — the
"add custom field" sheet used from every admin page's own create flow, not a page of its own — now
carries an optional set picker alongside the value-type and manual-options fields, visible whenever the
chosen value type takes options and the admin holds both `custom-field-option-sets.view` and `.bind`.
On submit the field is created first — binding targets a `FieldVersionId`, which only exists once the
definition twin does — then the chosen set is bound to its Published version. Manual options typed
into the same form are kept: `OptionSetBindingApplier` already merges the two, preserving any
hand-authored option whose key doesn't collide with the set, so "3 manual options plus an attached set"
is one create rather than two disconnected steps. A bind failure after a successful create does not
roll the field back — it toasts and points the admin at the field's own **Option set** row-menu action
to retry. That same row-menu action (`OptionSetBindingDialog`) was tightened alongside this: instead of
always showing both Attach and Switch buttons and letting a 409 explain which one applied, it now reads
`FieldVersionSummary.boundOptionSetVersionId` and shows the current binding plainly, offering exactly
the one action that fits.

**What exists server-side:** three tables (`OptionSet`, `OptionSetVersion`, `OptionSetItem`) with
migrations on all three providers, the two columns that make binding and provenance expressible
(`FieldVersion.OptionSetVersionId`, `FieldOption.OptionSetItemId`), the materialiser that computes what
a bind would change, repositories for all three entities, create/update/delete/publish handlers, bind
/ rebind / unbind commands, **six seeded permissions** on the `custom-field-option-sets` resource
(`view`, `create`, `update`, `delete`, `publish`, `bind`), and a controller exposing the lot at
`/api/v1/custom-fields/option-sets`. All of it is tested, including mutation testing, and one bind
ownership guard was tightened because mutation testing found its blind spot.

**What exists on the frontend now, and what an admin can actually do without a raw API call:** create
a set, add and publish a version, and bind, rebind or unbind a field to a published version — the two
invariants the code enforces are now visible while they work, not only enforced somewhere unwatched:
a **platform-maintained set is uneditable by anyone**, Super Admin included, and a set has **at most
one published version**.

**Discoverability is no longer a gap either.** The page is a normal sidebar destination now, not a
URL-only screen — worth knowing when testing the copy-on-bind behaviour below, because it is the kind
of thing that reads as a bug the first time you see it regardless of how you reached the page.

Six decisions are locked in and worth knowing, because they shape what the API actually does:

- **A field binds to a specific version of a set, not to the set.** Publishing a new version does not
  move fields already bound to the old one; an admin rebinds explicitly. Auto-following would
  retroactively change what values already stored against the old item list *mean*, which is the exact
  failure the version model exists to prevent.
- **Each bound field gets its own copy of the options, never a shared row set.** Sharing was verified
  unsafe rather than merely inelegant: the option table's unique index has no tenant component, its
  repository reads with the tenant filter off, and the base repository updates by primary key with no
  tenant re-check — so a shared row set would put a cross-tenant write within reach. Copying costs row
  count; sharing costs tenant isolation. Inserted rows are stamped with the **binding field's** tenant,
  never the set's, and that is the entire mechanism by which copying keeps tenants isolated.
- **One field may hold both set-owned and hand-authored options.** That is what the provenance column
  is for: without a per-row discriminator, a rebind could only refuse to reconcile or wipe local
  additions. The column shipped in the same migration as the binding column precisely because it
  cannot be retrofitted once values reference those rows.
- **A key clash between a set item and a hand-authored option is refused, naming the clash**, rather
  than worked around. Prefixing to carve out a namespace is not available — both key columns cap at
  100 characters, so any prefix must truncate long keys, and truncation manufactures exactly the
  collisions it was meant to prevent. Positional keys would be worse: a rebind would relabel a row in
  place while stored values kept resolving to it, silently changing what they mean.
- **Ownership is derived from the tenant column, with one extra flag** for a set whose contents are
  maintained by platform code or seed data and must not be edited by anyone, Super Admin included.
- **Removed items are deactivated, never deleted**, because a stored value still points at the row and
  must stay readable. Drifted rows are updated in place so their ids survive and every stored value
  pointing at them keeps resolving; a delete-and-recreate would orphan them.

One structural warning for whoever builds the rest: **both new foreign keys are deliberately
no-action, not cascade.** A second cascading path into tables that already have one produces a
SQL Server error this module has already shipped twice. Cascade is also the tidier-looking choice, so a
future reader "fixing" a foreign key with no delete behaviour is the realistic regression — it would
break only on SQL Server, only at migration time, and only for whoever runs it next. A model-level test
asserts the delete behaviour rather than relying on a comment.

**How to test it, all by raw API call under `/api/v1/custom-fields/option-sets`:**

- [ ] Create a set, add a version, publish it, and bind a Select field to that version. Confirm the
      field's own options now list the set's items.
- [ ] Confirm the copied option rows carry the **binding field's** tenant, not the set's. This is the
      entire mechanism keeping tenants apart under copy-on-bind.
- [ ] Publish a **second** version of the set. Confirm the already-bound field does **not** move. Then
      rebind it explicitly and confirm it does.
- [ ] Add a hand-authored option to a bound field. Confirm both provenances coexist, and that a rebind
      reconciles the set-owned rows without wiping the local one.
- [ ] Bind a set whose item key collides with a hand-authored option key. **Expect a refusal that
      names the clash**, not a silent merge and not a prefix.
- [ ] Remove an item from the set and republish. Confirm the option row is **deactivated, not
      deleted**, and that a value already pointing at it still reads back.
- [ ] Attempt to update a platform-maintained set as a platform Super Admin. **Expect a refusal** —
      that flag outranks every permission.
- [ ] Delete a set while a field is still bound to one of its versions. **Expect a refusal.**
- [ ] For each of the six `custom-field-option-sets` actions, confirm a role holding the other five is
      refused.

**The same ground, through the actual screens rather than raw calls** — nothing above needs an API
client if you would rather click it:

- [ ] Open `/custom-fields/option-sets` from the sidebar entry. Confirm the list loads, and that
      `OptionSetListView`'s own accessibility suite having passed is not a substitute for actually
      looking at it once.
- [ ] Open `OptionSetEditorDialog` from the page's own create action. Add a version with a few items,
      publish it, then open `OptionSetDetailPanel` on the resulting set and confirm the published
      version and its items are what you just entered.
- [ ] On a Select or MultiSelect field's own row menu, open the **Option set** action
      (`OptionSetBindingDialog`). On a field with no binding yet, confirm the current-state banner
      reads unbound and the single action button reads **Attach** — there is no Detach block at all
      while unbound. Attach a published set, reopen the dialog, and confirm the banner now names that
      set, the same button has relabelled to **Switch** (never both Attach and Switch at once — the
      `boundOptionSetVersionId` read described above toggles the one label), and a separate destructive
      **Detach** block has appeared beneath it — Switch and Detach are both offered together once
      bound, not one or the other. Use Detach and confirm the field's options fall back to whatever
      hand-authored options remain.

### 11.3 The prior-value store

`FieldValueSnapshot` exists on all three providers: tenant id, job run id, the value row id, the field
id, a JSON payload of the whole prior row, a capture timestamp and an expiry timestamp. Retention is
seven days, stamped at capture rather than computed at purge time, so shortening the window later
cannot strand rows a running rollback still expects to find. Three indexes,
**zero foreign keys** — a rollback may need to run after the definition itself was removed, and a real
foreign key would either block that deletion or cascade the snapshots away exactly when they are
needed.

**There is deliberately no read endpoint.** No query handler, no controller, no route of any kind, and
that is a constraint rather than an unfinished edge: the table holds the plaintext prior contents of
arbitrary custom fields across potentially every tenant — a medical note, a national id, a
safeguarding record. A read API over that would be an exfiltration surface with no legitimate
consumer, because the only thing that ever needs these rows is the rollback running inside the same
job.

**Both the writer and the purge job exist.** `ChangeFieldTypeCommandHandler` captures a snapshot per
row immediately BEFORE converting it — a test asserts the payload holds the pre-conversion state,
because capturing afterwards would store the converted values and make a rollback a no-op that
reported success, which is the worst failure available here since it looks like it worked.
`FieldValueSnapshotPurgeJob` runs hourly and hard-deletes past expiry. The sequencing worry an earlier
revision of this section raised — a writer shipping before the purge job — did not happen: they landed
together, so snapshots cannot accumulate without bound.

**A P0 found by review and fixed: this table used to leak wholesale through its base class.** It
derived from the module's auditable base, which implements the interface the audit interceptor selects
on — and that interceptor serializes EVERY property of an inserted row into the audit log, the JSON
prior-value payload included, verbatim. That audit row lands in a different database, is retained far
longer than this table's own window, is readable by anyone holding `audit.view`, and is reached by no
anonymizer. One inheritance edge therefore defeated the short window, the SuperAdmin-only access, the
never-rendered rule and the absent read endpoint all at once, while this very section documented how
carefully the store was sealed. It now derives from the plain entity base: soft-delete support is kept
for the purge job, auditability is dropped. **If you are testing on a monolith deployment, confirm a
type change writes no audit row carrying field values** — that is the regression test for this.

**The purge job is deliberately its own job**, `custom-fields-value-snapshot-purge`, running hourly
rather than daily because the retention window is measured in days and a daily sweep would let a row
overshoot by up to a day. It issues a real `DELETE` — the module's soft-delete cleanup job would never
touch these rows, because that job only removes rows already flagged as deleted, and nothing flags a
snapshot. The compliance anonymizer does not cover this table either.

**The operational consequences, stated plainly.** Two things follow from that, and both are manual QA
cases:

- **The delete itself is not covered by automated tests.** A real `DELETE` cannot be executed by the
  in-memory test provider, so the purge is exercisable only against a provisioned relational database.
  Confirm by hand that a snapshot past its expiry is physically gone, not flagged.
- **A snapshot survives a subject erasure for up to seven days.** The erasure path does not reach this
  table. For a subject whose custom-field values were erased inside that window, the prior contents are
  still in the snapshot store until its own clock runs out. That is bounded and Super-Admin-only, but it
  is a real gap between "erased" and "gone".

Four decisions recorded on the entity, because they are the kind that get "fixed" later:

- **The payload is JSON, not mirrored columns.** The value row already carries eleven value columns and
  its own documentation forecasts more with each wave; a mirrored table would need migrating on three
  providers every time one is added, and the failure mode of forgetting is silent — the rollback
  restores everything except the new column.
- **MultiSelect children are captured too**, because converting away from MultiSelect deletes them and
  restoring only the parent would leave a value that had lost every selection. Note that the restore
  helper writes back only the parent row's columns; any rollback must recreate the children itself.
- **The ambient tenant filter does not protect the rollback read and must not be relied on for it.** A
  job runs with no tenant context, so the filter would admit only null-tenant rows and a rollback
  reading through it would silently restore nothing for every real tenant. The rollback therefore
  reads with the filter off, deliberately. What makes that safe is not the filter — it is that no
  caller-facing path can reach these rows at all.
- **An unreadable snapshot must be reported, not skipped.** The deserializer returns nothing rather
  than throwing, and a caller must treat that as "this row cannot be rolled back" and say so. A
  rollback that quietly ignored an unreadable snapshot would report success while leaving converted
  data in place, which is the single worst outcome available to this feature.

There is also an argument on the record worth knowing, because it inverts the obvious objection: **a
plaintext value history already exists, accidentally, and is worse than this store.** The audit
interceptor already serialises old and new values for every write to every custom-field value table.
That accidental history has no retention enforcement, is not reached by erasure, lives in another
module's database, and is unbounded in time. So the honest framing of this work is not "introduce a
value history" but "replace an accidental, permanent, unpurgeable one with a bounded, purgeable,
super-admin-only one".

### 11.4 Changing a field's value type

**Built, with a real screen.** Two endpoints, Super Admin at execution, and a dialog
(`ConvertValueTypeDialog`, opened from a field's row menu) that drives the whole flow — target-type
picker, live Lossless/Lossy/Impossible classification per candidate type, a lossy-confirmation
checkbox, Execute, and a Rollback button once a job has run. The decision matrix behind them is
complete and exhaustively tested.

**The dialog's own visibility does not imply the caller can execute.** The row-menu action and the
endpoints are both gated on the ordinary `custom-fields.update` permission, but
`ChangeFieldTypeCommandHandler` and the rollback handler each re-check `IsSuperAdmin` regardless —
deliberate defence in depth for an operation that rewrites stored data across every tenant, the same
idiom the backfill handlers use (§2.4). The practical effect: a tenant admin holding only
`custom-fields.update` — a routine grant — can open the dialog, pick a target type, confirm a lossy
warning and press Execute, and will be refused every time with "Changing a field type requires a
Super Admin." Nothing in the dialog itself explains why in advance; the failure surfaces only as a
toast.

Twenty-two types make 462 ordered pairs. **Nine are allowed and the other 453 are refused outright.**
That shape fails safe as types are added: the exhaustive test derives its type list from the enum
itself, so a new value type is unconvertible the moment it is declared, rather than silently
inheriting a permissive default. Adding `EntityReference` and `UserReference` widened the refused set
by 70 pairs and the allowed set by none, at 19 types and 342 pairs; adding `File`, `Image` and
`RichText` widened it again to 462 pairs, by another 120, again with none newly allowed — a media
reference cannot become a rating and formatted markup cannot become a colour, so `_ => Impossible`
catches all three the moment they are declared, with no handler-specific code needed to keep them out
of the matrix.

The withdrawal table below is kept because "why can I not convert X to Y" is a question a tester will
ask, and seven of these were once classified convertible while being unable to produce a correct
result — worse than refusing them, because the classification is exactly what a caller trusts.

Four classifications: same-type (refused, nothing to do), **lossless** (no confirmation needed),
**lossy** (explicit confirmation required, and every failing row reported rather than quietly
cleared), and **impossible** (refused outright, never offered with a force flag — a colour is not a
duration and pretending otherwise would write nonsense into real records).

| From → To | Class | Why, and what fails |
|---|---|---|
| Text → LongText | Lossless | The two text columns differ only in width; nothing is lost going into the unbounded one |
| Number → Text | Lossless | Every scalar has a canonical string form, formatted with the invariant culture so it parses back on any host |
| Number → LongText | Lossless | as above |
| Percent → Text | Lossless | as above |
| Rating → Text | Lossless | as above |
| Percent → Number | Lossless | Same column, same decimal — only the declared type changes, and Number applies no constraint Percent did not |
| Rating → Number | Lossless | as above |
| **LongText → Text** | **Lossy** | A stored value over 4000 characters cannot cross without truncating. **Truncation is not offered** — those rows are refused, naming the actual length |
| **Text → Number** | **Lossy** | Parsing can fail per row, and one failure refuses the whole run — the rows that would have parsed are never written, and the ones that would not are named in the response |

Seven lossless, two lossy. Everything else is refused with no override.

**Withdrawn after review — each for a specific defect, not out of caution.** A test names all seven
individually, so re-admitting one has to delete a line from that test rather than slipping back in.

| Withdrawn | Was classified | The defect |
|---|---|---|
| Number → Percent | Lossless | Percent means 0..100 and nothing enforced it. Worse, being Lossless meant no confirmation was required, so an out-of-range percent would have been written with no warning at all |
| Text → Percent | Lossy | Same missing range check |
| Number → Rating | Lossy | Rating is a bounded integer. The check tested only wholeness, never the bound, so 4000 was a valid rating out of five |
| Select → MultiSelect | Lossless | A MultiSelect's selections live in a child table, and the converter is a pure function over one value row with no repository — it cannot create a child, so this produced a selection-less value |
| MultiSelect → Select | Lossy | Same reason in reverse: it could not delete the children and left the old label blob in place, and the rollback could not restore them either |
| Date → DateTime | Lossless | Read the calendar-date column, but a legacy un-migrated Date row keeps its value in the instant column with the calendar column null — so it returned success having converted nothing |
| DateTime → Date | Lossy | Same underlying mismatch |

**Re-admitting any of them requires supplying the missing mechanism first:** a range check for the
Percent and Rating targets, a repository-aware converter for the choice family, and the
`move-date-values` backfill proven complete in the target environment for the date family.

**A failed row is left completely untouched** — not cleared, not partially written. Clearing a value
because the target type could not hold it would be data loss dressed as a migration, and it is
precisely what a rollback exists to undo, so it must not be caused deliberately.

Three things to know about this matrix before anyone tests the eventual job:

- **A real bug was caught by the tests inside the commit that wrote this code.** Parsing text into a
  number originally used a numeric style that allows thousands separators, so `"1,5"` — what a
  European user types meaning one-and-a-half — parsed as the grouped `15`, a silent ten-fold
  corruption written straight into their record. The style was narrowed to reject thousands separators
  and exponents, and the test theory widened to `"1,5"`, `"1,000"`, `"1e5"` and `"1 000"` so it stays
  rejected. Test these values against any type change that lands.
- **The "not re-validated against the target's constraints" gap is now closed by withdrawal, not by
  validation.** Every conversion that could produce a value the target type would reject — the two
  Percent targets and the Rating target — has been removed from the allowlist, as has the choice family
  that could not maintain its child rows. Nothing on the current allowlist can write a value outside
  what its target accepts. That is a narrower feature rather than a smarter one, and deliberately so:
  a range check bolted onto a column move would still have left the choice family broken.
- **The refusal report is capped for transport** at 100 rows, with the true count carried alongside.
  A refusal list is a diagnostic, not a data export: an admin fixing a hundred records works from the
  first handful and re-runs, and serialising fifty thousand rows into one response to prove
  thoroughness would be a denial of service against the caller.

**The two endpoints:**

- `POST /custom-fields/{id}/change-type` — SuperAdmin, re-checked in the handler. Returns **200 for a
  refusal as well as a success**: the body carries `applied`, and a refusal is a reported outcome an
  admin acts on rather than a request error. A lossy conversion needs `confirmDataLoss`; an impossible
  one is refused outright with no flag that overrides it.
- `POST /custom-fields/change-type/{jobRunId}/rollback` — 404 when no restorable snapshots exist, and
  deliberately indistinguishable from an expired window, because saying which it was would confirm that
  a given run id once existed.

**The `jobRunId` in the change response is the only way to undo the change.** No endpoint lists runs and
none discovers one, so an admin either keeps the handle from the operation they performed or cannot roll
it back. That is the whole access model for the snapshot store, and it is why the store needs no read
API. Note this when testing: if you discard the response you cannot roll back, and that is by design.

**The type change mutates the single live version in place**, rather than minting a new one. Field
versioning is a separate mechanism that also now exists (§11.6), and the two are deliberately not
joined: a type change does not create a version, and publishing a version does not change a type.

**How to test it, through the dialog (row menu → Convert Value Type) unless noted otherwise:**

- [ ] Convert a populated `Text` field to `LongText`. **Expect** 200 with `applied` true, and every
      value intact.
- [ ] Convert a populated `Text` field to `Number` **without** `confirmDataLoss`. **Expect** 200 with
      `applied` **false** — a refusal is a reported outcome, not a request error.
- [ ] Repeat with `confirmDataLoss`. Confirm rows that parse convert and rows that do not are
      **reported and left completely untouched** — not cleared, not partially written.
- [ ] Put `"1,5"`, `"1,000"`, `"1e5"` and `"1 000"` in a Text field and convert to Number. **Expect all
      four refused.** A permissive numeric style once turned `"1,5"` — one-and-a-half to a European
      user — into `15`, a silent ten-fold corruption. Test these four against any conversion that lands.
- [ ] Convert a `LongText` field holding a value over 4,000 characters to `Text`. **Expect that row
      refused, naming its actual length.** Truncation is deliberately not offered.
- [ ] Convert `Color` to `Duration`, or either reference type to anything. **Expect an outright
      refusal with no flag that overrides it.**
- [ ] Refuse more than 100 rows in one run. Confirm the response caps the list at 100 while carrying
      the true count.
- [ ] Keep the `jobRunId`, then roll back. Confirm every converted value's scalar columns are restored
      **exactly** — the snapshot deliberately does not restore MultiSelect's separate child-selection
      rows even where it captures them, and no pair on the current nine-pair allowlist can convert a
      MultiSelect value in the first place, so this is not reachable through Convert Value Type today
      regardless.
- [ ] Roll back the same run twice, and roll back a run whose window has expired. **Expect 404 in
      both cases, indistinguishable from each other.**
- [ ] Delete a value row between the change and the rollback. Confirm the rollback **reports the
      partial failure** rather than claiming success.
- [ ] Confirm a type change writes **no audit row carrying field values**. The snapshot table used to
      inherit from the module's auditable base, which put the plaintext prior payload into the audit
      log — a longer-retained store, in another module's database, readable by anyone holding
      `audit.view`. This is the regression test for that fix.
- [ ] Sign in as a caller holding `custom-fields.update` but not Super Admin. Confirm the row-menu
      action and the dialog both still render — the permission is what gates *visibility* — and that
      pressing Execute (or Rollback) is refused every time. The permission is necessary and not
      sufficient, and today nothing in the dialog explains that in advance.

### 11.5 What is left, and what each item is actually waiting on

Values export, shared option sets, visibility rules, value-type conversion and field-version
drafts/publishing now all have screens that genuinely work. Schema export and schema import have
screens too, but neither is reachable in the sense of actually doing anything — see the containment row
below. What is left otherwise is narrower: two nav-entry/edit-capability gaps below, plus two genuinely
unbuilt items and one that must never be run autonomously.

| Capability | State | What is missing |
|---|---|---|
| Schema export and import | Both fully built — endpoints, DTOs, handler logic, header dialogs, the drop-zone import flow with its per-group breakdown | Nothing missing in code. Both are quarantined behind a permanent 409 (§8.33); a real fix here is un-quarantining, not building. |
| Visibility-rule administration | Four endpoints, nine guards, two reverse guards, full enforcement, tests, and a dialog reached from a field's row menu | A sidebar menu entry — the dialog itself is complete. |
| Field-version drafts and publishing | All four verbs — draft, publish, discard, chain read — routed, with the complete-clone semantics, the cross-tenant rule carry-forward, tests, and a drawer reached from a field's row menu | A way to edit a draft. The drawer itself can create, publish and discard one. |
| Field search projection | — | Everything. `FieldSearchProjection` does not exist in either repository, so there is no way to search records *by* a custom-field value. |
| Dual-write column drop (Step 1.5 Part B) | — | Nothing in code. It is gated on **operations**: real production row counts, a full read-cutover rollout across every entity type with a real soak period, a defined "clean" reconciliation criterion, and the never-run database-backed suites actually run. **It must never be executed autonomously.** |

Four items left this table since it was last revised: **shared option sets** shipped a full admin
screen and has since gained its `CustomFieldsMenuProvider` nav entry too (§11.2); **schema import**
shipped a command, handler, endpoint, DTO and a drop-zone dialog with a per-group outcome breakdown —
and has since been quarantined behind a permanent 409, alongside schema export, so it belongs back in
spirit even though the code exists (§8.33); **values export** shipped scoped through the same
`IEntityLookupRegistry` lookup the reference pickers already use, closing the one consumer P-1 (§11.0)
had left open; and **value-type change** left the table
entirely — its dialog is complete, and the only caveat left is the permission/execution mismatch
documented in §11.4, which is a defence-in-depth design choice, not a missing UI.

### 11.6 Field-version drafts and publishing

**All four verbs are routed.** `FieldVersionsController`, under
`api/v1/custom-fields/versions/{customFieldId}/…`:

| Route | Permission | What it does |
|---|---|---|
| `POST …/draft` | `custom-fields.publish` | Clones the published version into a new `Draft`. |
| `POST …/publish` | `custom-fields.publish` | Promotes the draft, deprecates the incumbent. |
| `POST …/discard-draft` | `custom-fields.publish` | Archives the draft, freeing the field for a new one. |
| `GET …/{customFieldId}` | `custom-fields.view` | The chain, newest first, every status. |

All four are `[AdminOnly]` at the controller and Super-Admin-gated again inside each command handler.
An ordinary field create still stamps `Published` directly, so nothing an operator does today passes
through `Draft` unless they ask for a draft explicitly.

**A real drawer drives all four verbs** (`FieldVersionHistoryDrawer`, opened from a field's row menu):
a published/active-draft summary card, a version timeline with status badges, and Create Draft /
Publish / Discard buttons. Unlike the value-type dialog (§11.4), there is no permission mismatch to
work around here — the mutating buttons render only when `canPublish` is true, which requires
`custom-fields.publish`, and that permission is `PlatformOnly` in the catalog, so no tenant-scoped
role can ever hold it. A non-Super-Admin therefore never sees Create Draft / Publish / Discard in the
first place, rather than seeing them and being refused. The one real gap in the drawer itself: if the
version-history fetch fails, there is no error/retry state — it falls through to the same empty-list
copy as a field with genuinely zero version history, so the two are indistinguishable from the drawer
alone.

**The remaining gap, and it is the important one: nothing edits a draft.** Every write path —
`UpdateCustomFieldCommandHandler` included — resolves the `Published` version. So a draft stays a
byte-identical copy of what it was cloned from, and publishing it changes the version number and
nothing else.

**Pointing updates at the draft was decided (2026-08-22) and then found to be blocked. Do not
attempt it.** The reason is that **nothing a user sees is read from the `FieldVersion` at all.**
Placeholders come from `CustomField.PlaceholderEn`, and options come from `CustomField.Options` by
explicit ruling — *"D18: options list ALWAYS from `CustomField.Options` … `FieldOption` rows go stale
on any post-creation Options edit, so they are never a safe source for this list."* So staging
placeholders onto a draft would have **no observable effect**, and staging options onto one would
actively break saves: the value save path resolves `EntityFieldValue.ValueOptionId` against the
**Published** version's `FieldOption` rows, so an option added while a draft was open would be offered
to users from the live row and then resolve to null. The prerequisite is **Step 1.5 Part B** — moving
those reads off `CustomField` — which is gated on operations and must never be run autonomously.

Until then, treat `CustomField` as the live definition and `FieldVersion` as a write-only mirror kept
for visibility-rule binding and option-id FK integrity.

**What the commands do.** The draft command mints a version as a **complete clone** — scalars,
options *and* visibility rules. The publish command promotes that draft while deprecating the
incumbent, both status writes in one save, and refuses outright when the outgoing version carries
visibility rules and the draft carries none. Note where the carry-forward happens: at **draft
creation**, not at publish, so by the time anything is published there is nothing left to lose.

**The discard command archives rather than deletes**, and the reason is mechanical rather than
sentimental. `Repository.AsNoTrackingIgnoreFilters()` — which the version read goes through — is
`DbSet.IgnoreQueryFilters().Where(e => !e.IsDeleted)`: it drops the *tenant* filter and re-applies the
soft-delete predicate. A soft-deleted draft would therefore vanish from the `Max(VersionNumber) + 1`
calculation while the unique index on `(FieldDefinitionId, VersionNumber)` still held it, so the next
draft would claim a number the index already contains and fail on save. Archiving keeps the row
visible to the numbering. The draft's cloned options and rules are retained against the archived
version and are inert, because rule loading resolves the `Published` version only.

**The chain read reports `ruleCount` across all tenants**, the same way the publish handler counts when
deciding whether to refuse. Comparing a draft's count against the published version's is how a caller
predicts that refusal instead of discovering it. A tenant-filtered count would under-report on exactly
the platform-owned fields where the refusal matters.

**Why that ordering, and why the rule read is cross-tenant.** This is the part a reviewer has to check
and a naive implementation gets wrong, because getting it wrong fails *open* — silently disabling
every field visibility rule in the product. The chain, verified link by link:

1. A rule is stored against one concrete `FieldVersionId`.
2. Enforcement resolves the *currently* published version and queries rules by that id.
3. There is no fallback to the definition or to an earlier version.
4. Zero rules loaded means zero rules evaluated.
5. Zero rules evaluated returns **nothing hidden**.

So publishing v2 without carrying rules forward orphans v1's rules, and every field an admin had
configured to hide conditionally becomes unconditionally visible.

**And copying the rules forward is not sufficient on its own.** Two further facts:

- The ordinary rule read is tenant-**filtered** — it uses the tracking-free read, not the
  filter-ignoring one.
- A rule's tenant id is the **authoring** tenant, not the field's, and deliberately so: a tenant adding
  a rule to a platform-global field must not write a rule that applies to everybody else's records.

Together, on a platform-global field every tenant holds its own rules against the outgoing version. A
copy-forward reading through the tenant filter would carry only the publishing tenant's rules and
**silently drop every other tenant's** — failing open for all of them, inside a handler that appears to
have solved the problem. The shipped clone therefore reads **cross-tenant** and stamps each clone with
its **source rule's own tenant id**, verbatim. That specific defect was caught by mutation testing
rather than by review.

**How to test it, through the drawer (row menu → Version History & Drafts) unless noted otherwise.**
A superseded draft of this section once said "in-process, since there is no route" — stale, kept here
only so a reader of an older revision does not go looking for the sentence: the four routes above are
real and the drawer has driven them since before this pass. The drawer surfaces `optionCount` and
`ruleCount` on the active draft as a quick sanity check, but confirming a *complete* byte-for-byte
clone (scalars included) still needs a raw API or database read:

- [ ] Configure a conditional-hide rule on a field. Create a draft, publish it, and confirm the field
      is **still hidden**. A newly-visible field is the failure this whole section exists to prevent.
- [ ] Repeat on a **platform-owned** field carrying rules authored by two *different* tenants. Confirm
      **both** survive, each still stamped with its own authoring tenant. This is the case a
      tenant-filtered implementation silently fails.
- [ ] Confirm the draft is a complete clone: scalars, options and rules, not just the scalar columns.
- [ ] Publish a draft whose incumbent has rules but the draft has none. **Expect a refusal.**
- [ ] Confirm the incumbent moves to `Deprecated` in the same save that moves the draft to
      `Published` — never a window where both or neither is live.
- [ ] Confirm a caller who is not a platform Super Admin is refused by both commands.

### 11.7 The one product-wide caveat to carry

**The harness that this caveat used to be about now exists.** Prerequisite P-7 was "there is no way to
write a test that a caller is refused", and that is fixed: `FakeCurrentUser` lives in the shared test
project, **denies by default**, and mirrors production's own semantics deliberately rather than being
merely restrictive — Super Admin confers no permissions, Super Admin is role-derived, the tenant
context override is itself permission-gated, and only the system-protected admin reaches null-tenant
resources. It replaced thirteen private copies, every one of which answered `true` to every
authorization question ever asked of it. Under those copies, a handler whose permission check was
deleted outright would have kept all of its tests green.

Real refusal tests now exist on top of it, for Custom Fields: a value read is refused with no
permission, refused when the caller holds a *different* module's view permission, and refused across
tenants; and the Super-Admin gates on the ops endpoints and on the draft/publish commands are asserted
rather than assumed.

**What is still missing, precisely.** Two things, and neither is the harness:

1. **Those refusal tests run at handler level, not through the HTTP pipeline.** They construct the
   handler and call it. So the guard is proven; the *wiring* is not — routing, the authorization
   filter, middleware ordering, and the mapping from a domain error to a status code are all
   unexercised by automation. The suites that would cover that need a provisioned relational database
   and are excluded from the routine local run (§10).
2. **No other module has refusal tests at all.** This is Custom Fields' coverage, not the product's.
   And the migration onto the shared harness is not literally complete either: one ops backfill suite
   still constructs its own permissive caller.

Its practical meaning for you is unchanged from the previous revision, for a narrower reason: **manual
authorization testing is not redundant.** It remains the only end-to-end check that exists, and §8.35,
§8.36 and §8.20's write-gate block are where you do it.

---

## 12. Technical reference

For whoever modifies this code next.

### 12.1 Layout

```
SCRIPE-Backend/src/Modules/CustomFields/
  CustomFields.Domain/         entities, enums, repository interfaces
  CustomFields.Application/    commands, queries, DTOs, value-type handlers,
                               validators, visibility rules, option sets,
                               field versions, type change, event handlers,
                               resources (en.json / ar.json)
  CustomFields.Infrastructure/ EF configurations, migrations (x3 providers),
                               repositories, providers, background jobs,
                               reference cleanup, compliance
SCRIPE-Backend/src/Host/API/Controllers/CustomFields/
  CustomFieldsController.cs  CustomFieldValuesController.cs
  FieldGroupsController.cs   FieldVisibilityRulesController.cs
  CustomFieldsOpsController.cs  OptionSetsController.cs
  EntityLookupController.cs
SCRIPE-Frontend/src/modules/custom-fields/custom-fields/
  custom-field/        definitions admin, value-type + validator registries,
                       edit controls (including the reference picker), read
                       formatters, history + impact dialogs, export dialogs
  custom-field-value/  the value extension, client-side visibility evaluation,
                       the inline add panel
  entity-lookup/       the reference data layer: service, repository, and the
                       search / resolve / available-types hooks
  field-group/         groups admin
```

Two seams live **outside** the module because they are not the module's to own:

- `Core.Application/Abstractions/IEntityLookupRegistry.cs` plus
  `Core.Application/Services/EntityLookupRegistry.cs` — the cross-module lookup contract and the one
  place its three authorization gates live. Each provider implementation lives in its **owning**
  module (`Hrms`, `Identity`, `PartyKernel`), never here.
- `Core.Domain/Events/EntityDeletedEvent.cs` — raised by four owning modules' aggregates, consumed by
  this module's `EntityDeletedEventHandler`.

### 12.2 Entities

**`EntityFieldValue`** is the live value row. Ten typed value columns plus an option foreign key:

| Column | Type / limit | Owned by |
|---|---|---|
| `ValueText` | 4000 chars | Text, Select, Email, Url, Phone, Time, Color, and MultiSelect's newline-joined labels |
| `ValueNumber` | `decimal(18,6)` | Number, Percent, Rating, Duration, Currency's amount |
| `ValueBoolean` | — | Boolean |
| `ValueDate` | — | DateTime's instant (and legacy Date residue) |
| `ValueDateOnly` | — (**no explicit EF property configuration**; the column type comes from the shared conventions) | Date |
| `ValueTimeZoneId` | 100 chars | DateTime's zone |
| `ValueLongText` | **no max length** → `text` / `nvarchar(max)` / `CLOB` | LongText |
| `ValueCurrencyCode` | 3 chars | Currency's code |
| `ValueTargetEntityTypeKey` | 100 chars | EntityReference / UserReference — the **target's** entity type, not the owner's |
| `ValueTargetEntityId` | GUID | EntityReference / UserReference — the target's own id, stored decrypted |
| `ValueOptionId` | GUID FK | resolved outside the handlers, for Select |

Unique per `(TenantId, EntityTypeKey, OwnerEntityId, CustomFieldId)`. **No foreign key to the owning
record** — the link is `EntityTypeKey` + `OwnerEntityId`. That unique index was deliberately kept even
for MultiSelect; multiplicity lives entirely in the child table.

The two target columns carry a **non-unique paired index, key first, and no foreign key**. There cannot
be one: the target lives in another module's table, and a cross-module foreign key is exactly what this
architecture forbids. That index is what makes the cleanup-on-delete sweep a single indexed lookup
rather than a table scan.

**`CustomFieldValue`** is the legacy twin, dual-written, with the same ten value columns and no child
table. It gets the target pair too, because the read cutover is off in every environment.

**`CustomField`** carries the reference target pin, `ReferenceTargetEntityTypeKey` (100 chars,
nullable). It is deliberately **not** `Options` and **not** `FieldVersion.ConfigJson`: claiming
`Options` would mean declaring the type as options-owning, which routes it through every Select-shaped
option path in the module — option-id resolution, read-side option rendering, the backfill's isSelect
branch — for a value that is not an option list. It is its own narrow nullable column with its own
capability interface and ownership helper, which is exactly what `ValidatorKind`/`ValidatorParam` did
for the same problem one wave earlier.

**`EntityFieldValueOption`** is MultiSelect's child table: one row per selection, cascade-deleted with
its parent, no-action-linked to the selected `FieldOption`. Carries its own tenant id (mirrored from
the parent, required so the reflection-based tenant filter applies to it at all), a sort order that is
selection order rather than the admin's option order, and a label snapshot playing the same role
`ValueText` plays for Select.

**`CustomField`** is the live definition. **`FieldDefinition` / `FieldVersion` / `FieldOption`** are the
versioned twin the module is migrating toward. `FieldDefinition.Id == CustomField.Id` — a **reused
primary key**, not a foreign key, and nothing in the schema enforces that convention. One shared loader
owns the translation from a rule stored against a `FieldVersion` to the `CustomField.Key` everything
downstream speaks, precisely because three hand-written copies of that mapping is the drift this module
has been bitten by repeatedly.

**`FieldGroup`** carries the immutable `StableKey`. **`FieldVisibilityRule`** hangs off a `FieldVersion`
and holds an unbounded JSON expression. **`OptionSet` / `OptionSetVersion` / `OptionSetItem`** and
**`FieldValueSnapshot`** are both live and reachable now — option sets through a full admin screen and
API (§11.2), the snapshot table through the value-type-conversion writer, the rollback reader and the
hourly purge job (§11.3) — neither is the dead schema this line once described.

**Two columns on `CustomField` are not mirrored into the twin**: `ValidatorKind` and `ValidatorParam`.
Every other column has a twin. Whoever implements the eventual column-drop cutover must carry these two
forward explicitly, or the validator feature silently disappears in that cutover.

### 12.3 Enums

| Enum | Members |
|---|---|
| `CustomFieldValueType` | `Text=0 … Color=16`, then `EntityReference=17`, `UserReference=18`, `File=19`, `Image=20`, `RichText=21` (22) |
| `ValidatorKind` | `Iban=0, EgyptianNationalId=1, SaudiNationalId=2, EmiratiNationalId=3, Imei=4, SwiftBic=5, VehiclePlate=6, PostalCode=7, NumericRange=8, LengthRange=9, OneOfList=10, WildcardContains=11, WildcardStartsWith=12` — persisted as `int` |
| `FieldSensitivity` | `None=0, Internal=1, Confidential=2, Restricted=3` |
| `FieldOptionStatus` | `Active=0, Deactivated=1, Deleted=2` |
| `FieldDefinitionStatus` / `FieldVersionStatus` | `Draft=0, Published=1, Deprecated=2, Archived=3` |
| `FieldVisibilityRuleType` | `Permission=0, Role=1, Context=2` — only `Context` is accepted |
| `FieldVisibilityOperator` | `Equals=0, NotEquals=1, IsEmpty=2, IsNotEmpty=3, In=4, NotIn=5, GreaterThan=6, LessThan=7` |
| `ConversionKind` | `NoChange=0, Lossless=1, Lossy=2, Impossible=3` |

### 12.4 Value-type dispatch

One `IValueTypeHandler` implementation per type, all 22 registered in dependency injection and resolved
through a scoped registry keyed on the type. The registry is checked at startup against the enum for
completeness, so a type with no handler, no registration or no descriptor fails a real named test
rather than only a runtime 422. The save path resolves through the non-throwing accessor and converts a
miss into a 422; the throwing accessor would surface as a 500.

**Scoped registration is load-bearing for the two reference handlers.** They hold the read authorizer,
which resolves the current caller; a singleton would capture one caller's identity and hand it to
everybody else.

Eight types have non-scalar wire shapes and deliberately opt out of the shared scalar-extraction
helper, each with its own fail-closed parsing rather than widening that helper for eight callers:
DateTime (`{ value, timeZoneId }`), MultiSelect (an array of strings), Currency
(`{ amount, currencyCode }`), all four reference-shaped types — EntityReference, UserReference, File
and Image, all four `{ entityTypeKey, entityId }` — and RichText (`{ html }`). File and Image do not
re-implement the shape; they inherit `EntityReferenceValueTypeHandler.Parse` unchanged and add checks
on top of what it produces.

**Four handlers need an async second half, and that is why `IReferenceValidatingValueTypeHandler`
exists.** `IValueTypeHandler.Validate` is synchronous with no services and no caller context, which is
right for every parsing check. A reference additionally has to prove the caller can read the target
row, which is database I/O and authorization. Rather than making the whole contract async for four of
twenty-two types, the reference handlers implement a second, async interface that the save path invokes
after `Validate` succeeds: EntityReference and UserReference implement it directly, and File and Image
inherit EntityReference's implementation and override it to layer the owner-pair fence (and, for Image,
the content-type check) on top of the base read gate. Read the two methods together: `Validate` covers
shape, registration, allowlist, pin and decryption; `ValidateReferenceAsync` covers "may this caller
read that row, and does it meet this type's own further constraints". RichText's wire shape is
non-scalar too, but its validation needs no I/O — the sanitizer runs synchronously — so it stays a
plain `IValueTypeHandler` and never implements the async interface at all.

Options ownership is a capability signal read off each handler's descriptor rather than an enum
comparison, and exactly two types declare it: Select and MultiSelect. The reference types declare
`HasOptions: false` — the target pin is a constraint, not an option list. Target ownership is a
capability signal too, through `IEntityTargetedValueTypeHandler` and its `ReferenceTargetOwnership`
helper, so a target key sent for a value type that targets nothing is refused by the helper rather than
by an enum switch. Validator ownership is a single Text comparison in the definition-time gate.

Validator dispatch lives entirely inside the Text handler plus the pattern and checksum table; every
other handler is untouched by validators. Two private switches inside the Text handler — the per-kind
length caps and the validator dispatch itself — are pinned in lockstep by a symmetry test, and the
dispatch's default arm rejects rather than falling through.

The definition-time gate is one shared function called by both write handlers. The update handler reads
the value type off the already-loaded entity, never off the request, and the update request carries no
value-type member at all, specifically so there is nothing for a client to lie about.

Five handlers duplicate the same decimal-parsing helper rather than sharing one. That is a recorded
process cost of task file-ownership boundaries across the waves that added them, flagged for a future
consolidation pass, not an oversight.

### 12.5 Code-owned constants

| Constant | Value | Where it bites |
|---|---|---|
| Text / Email / Url max length | 4000 | shared `ValueText` column |
| LongText max length | 10,000 | application check before the database |
| MultiSelect max selections | 19 | derived from the label-join width of `ValueText` |
| Rating min / max | 1 / 5 | product judgment, shared with the read formatter |
| Percent min / max | 0 / 100 | inclusive |
| E.164 digits | 8–15 | accepted string length 9–16 |
| Validator regex timeout | 100 ms | any pattern-driven validator |
| Per-kind validator caps | Iban 34, Imei 15, SwiftBic 11, VehiclePlate 15, EgyptianNationalId 14, SaudiNationalId 10, EmiratiNationalId 18, PostalCode 16 | the five list/range/wildcard kinds have none |
| Bulk owner ids | 100 | the table read |
| Reorder items | 100 | one field-group reorder request |
| Export rows | 10,000 | both the XLSX and the schema export |
| Stable key length | 100 | slugifier and request validation |
| Reference target key length | 100 | the pin column, both value tables' target key column |
| Lookup page size | 20 default, 100 maximum | the reference picker's list call, clamped at the endpoint and again in the paged result |
| Lookup search debounce | 300 ms | the picker's request, never its input |
| Rules per field | 10 | visibility-rule validator |
| Reported conversion refusals | 100 | a refusal list is a diagnostic, not a data export |
| Soft-delete retention | 30 days, 3:00 AM daily, 1,000-row batches | the purge behind a soft-deleted definition |

### 12.6 Dual write and read cutover

Values are written to **both** tables unconditionally. Only the **read** path is switchable, and it
takes three conditions together: a configuration flag (`CustomFields:Cutover:Enabled`, absent from
every appsettings file, so effectively `false`), the entity type being registered for cutover, and a
per-tenant feature flag named `CustomFields.Cutover.{entityTypeKey}`. **Only one such flag is
registered** — for message templates — and an unregistered name resolves to disabled, which is the safe
default.

The configuration flag exists as a kill switch independent of entitlement health, because two of the
three feature-check implementations fail *open*.

Because the write path is never switched, the visibility pre-pass sources its pre-save truth from the
legacy table.

### 12.7 Frontend structure

The integration seam is `src/core/crud/customFieldsExtension.tsx` — a typed interface the shared CRUD
component depends on without importing the CustomFields module. The module implements it and
self-registers through a side-effect import in the app provider. A screen opts in with one line,
`entityTypeKey` on its `CrudConfig`; the shared component then drives table columns, form fields, the
save call and the inline-add trigger. It warns loudly if `entityTypeKey` is set while the extension is
unregistered.

**Coverage, counted rather than estimated: 30 screens** declare `entityTypeKey`. **Eight screens
hand-roll their own Custom Fields section** against the same extension point, because their create/edit
UI is a bespoke dialog or a full-page form rather than the shared modal: Webhooks, Data Subject
Requests (create-only by design — a submitted DSR moves through a review workflow, never a general
edit), Message Templates, Tenant Plans, Tenant Feature Definitions, Plugin Definitions, Leads, Themes.
Five of those eight overlap with a `CrudConfig` screen, so their entity type is wired twice; three are
hand-rolled only (`entitlements.lead`, `identity.theme`, `plugins.definition`).

**30 + 3 = 33**, which matches the frontend's own screen manifest exactly. Two tests enforce it: one
scans this repository, the other diffs the manifest against the backend's own screen claims in both
directions. That manifest is what the Entity Types page's drift column compares against (§8.26).

Two catalogs are the frontend's source of truth, both with throwing completeness gates in their tests:
the value-type registry (all 22 names in backend enum order, plus each type's control shape and
whether it takes a placeholder or owns options) and the validator-kind registry (the 13 kinds in enum
order, which take a parameter, and PostalCode's seven countries). The admin picker is generated by
filtering the validator catalog rather than hand-written per kind, so the offered options cannot
silently drift from the backend's gate.

**Value types are strings on the client, not numbers.** The API serialises the enum by name, so the
frontend's union is `"Text" | … | "EntityReference" | "UserReference"`. The numbers 17 and 18 appear on
the client only in comments recording the backend's own declaration — they are never compared against.

**One control serves both reference types**, under a single `entity-reference` field-config member.
They differ only in which target key is supplied, which is data rather than a control type. It is
composed from the same primitives as the shared searchable select rather than being that component,
for three reasons the component cannot meet: the list needs a page cursor, the selected label is not in
the list (it is resolved separately), and failure is not one state but four. The core form layer knows
`entity-reference` is object-valued and extension-drawn, so a deployment without the Custom Fields
extension registered renders an inert explanatory block that **never paints the stored value** and
resubmits it untouched.

Validator eligibility, by contrast, is **not** in the registry — it is a hard-coded "Text" comparison
in three separate places. That is a small drift risk worth knowing about.

The read-side formatter remains a hand-maintained switch rather than being catalog-driven, a structural
choice carried forward deliberately; a value type present in the catalog with no dispatch branch fails
a real named test rather than falling back silently.

### 12.8 Tests

Backend coverage, by area rather than by count, because counts go stale within hours: one test file per
value-type handler, one per validator preset group, the registry completeness and dispatch-symmetry
gates, every command and query handler, the restriction resolver, the visibility-rule
evaluator/loader/validator, the history classifier, the usage probe, both exporters, the stable-key
slugifier, the option-set entities/materialiser/handlers, field-version draft and publish, and the
conversion matrix — which derives its type list from the enum, so it walks every ordered pair the enum
currently produces and fails if the allowlist ever widens without a matching case.

The reference work is covered in five places worth knowing individually, because each pins a different
class of mistake:

| Suite | What it pins |
|---|---|
| Lookup registry tests | The three authorization gates, and that a missing provider, a missing permission and a vanished row are three **different** answers |
| Read-authorizer tests | That every denial reason collapses to one flat `false`, so the write gate cannot become an existence oracle |
| Reference handler tests | Both wire property names, both directions; the five refusals; canonical-key storage; that a deleted target still projects and a half-populated row does not |
| The `UserReference` suite | **Inherits the `EntityReference` suite wholesale** and re-runs all of it against the narrowed handler, then adds the allowlist assertions. The two cannot drift |
| Cleanup and event tests | That a tenant-less scope still clears tenant-scoped references; that the row survives; and a bidirectional drift guard asserting every publishing key is registered and every lookup-provider key has a publisher |

That last drift guard is a **pinned list rather than a derived one**, deliberately: a fifth lookup
provider added without a delete publisher shows up as a failing test that someone has to decide about,
rather than passing silently.

Several areas were additionally mutation-tested, and the surviving mutants are recorded rather than
quietly dropped. Two real defects were found that way rather than by review: the option-set bind
ownership guard's blind spot, and the cross-tenant rule carry-forward in version publishing (§11.6).

**Standing coverage gap**, stated as a gap rather than as a number: the API integration suites built on
the real web-application host need a provisioned relational database, and the routine local invocation
excludes them. Nothing in this guide's authorization, tenancy or field-level-security claims rests on
them — see §11.7 for exactly what that leaves unproven.

---

## 13. Error reference

Use this to confirm you hit the failure you meant to hit. `{key}` is always the field's machine key,
never its display label. Every message below exists in English and Arabic at exact key parity, with
two stated exceptions.

### 13.1 Status codes

| Result | HTTP |
|---|---|
| Validation error | **422** |
| Not found | 404 |
| Conflict (delete refusal) | 409 |
| Forbidden (restricted field, platform history, an unreadable reference target) | 403 |
| Not found on the reference lookup (unregistered entity type, or a target that does not resolve) | 404 |
| An owning module that is not composed into this deployment | 500 |
| Everything else, including an uncaught database exception | 500 |

**A 500 from saving a custom-field value is a bug.** Every validator and every handler is written to
fail closed with a 422. The one legitimate 500 in this feature is on the *reference lookup*, when the
owning module of a target entity type is not part of the deployment — a deployment-composition problem
rather than a request problem, which is why it is not a 4xx.

### 13.2 Value-time failures

| Code | Message | Fires for |
|---|---|---|
| `VALIDATION_REQUIRED` | `The '{key}' field is required.` | Required field, empty submission |
| `VALIDATION_INVALID_FORMAT` | `'{key}' expects a number.` | Number, Percent, Rating |
| `VALIDATION_INVALID_FORMAT` | `'{key}' expects a boolean.` | Boolean |
| `VALIDATION_INVALID_FORMAT` | `'{key}' expects a date.` | Date |
| `VALIDATION_INVALID_FORMAT` | `'{key}' expects a date and time.` | DateTime instant |
| `VALIDATION_INVALID_TIMEZONE` | `A timezone id is required.` | DateTime, missing zone — **not localised** |
| `VALIDATION_INVALID_TIMEZONE` | `'{timeZoneId}' is not a recognized IANA timezone id.` | DateTime, bad zone — **not localised** |
| `VALIDATION_INVALID_EMAIL` | `'{key}' is not a valid email address.` | Email |
| `VALIDATION_INVALID_FORMAT` | `'{key}' must be an http or https URL.` | Url |
| `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid phone number.` | Phone |
| `VALIDATION_RANGE` | `'{key}' must be between 0 and 100.` | Percent |
| `VALIDATION_RANGE` | `'{key}' must be a whole number from 1 to 5.` | Rating |
| `VALIDATION_INVALID_FORMAT` | `'{key}' expects a numeric amount.` | Currency amount |
| `VALIDATION_INVALID_FORMAT` | `'{key}' must have a valid 3-letter ISO 4217 currency code.` | Currency code |
| `VALIDATION_INVALID_FORMAT` | `'{key}' expects a number of minutes.` | Duration |
| `VALIDATION_RANGE` | `'{key}' must not be negative.` | Duration |
| `VALIDATION_INVALID_FORMAT` | `'{key}' must be a valid 24-hour time in HH:mm:ss format.` | Time |
| `VALIDATION_INVALID_FORMAT` | `'{key}' must be a valid hex color, e.g. #RRGGBB or #RGB.` | Color |
| `VALIDATION_MAX_LENGTH` | `'{key}' must not exceed {max} characters.` | Text/Email/Url 4000, LongText 10000, a per-kind validator cap, LengthRange too long |
| `VALIDATION_MIN_LENGTH` | `'{key}' must be at least {min} characters.` | LengthRange too short |
| `VALIDATION_INVALID_FORMAT` | `'{value}' is not one of the allowed options for '{key}'.` | Select, MultiSelect |
| `VALIDATION_MAX_LENGTH` | `'{key}' allows at most 19 selected options.` | MultiSelect |
| `VALIDATION_UNIQUE` | `'{value}' was selected more than once for '{key}'.` | MultiSelect |
| `VALIDATION_INVALID_FORMAT` | `Unsupported value type for '{key}'.` | An unreadable payload shape, or a corrupt persisted value type |
| — | `Unknown custom field key(s): {keys}.` | A submitted key that is not defined |
| — | `Cannot request values for more than 100 records at once` | Bulk read cap |
| — | `The record id is invalid` | Malformed owner id |
| — | `{entityType} record not found` | Owner record does not exist |
| `AUTH_FORBIDDEN` | `You do not have permission to view custom field values for this record type` | Value read |
| `AUTH_FORBIDDEN` | `You do not have permission to update custom field values for this record type` | Value save |
| `AUTH_FORBIDDEN` | `Your role is not allowed to change these custom fields: {keys}. The record was not saved.` | Explicit write to a restricted field |
| `VALIDATION_INVALID_FORMAT` | `'{key}' needs both a record type and a record.` | Half-blank reference |
| `ENTITY_UNKNOWN_TYPE` | `'{value}' is not a record type this system recognises.` | Reference naming an unregistered target type |
| `VALIDATION_INVALID_FORMAT` | `'{key}' can only reference: {allowed}.` | Target outside the value type's own allowlist — in practice, a `UserReference` pointed anywhere but `identity.user` |
| `VALIDATION_INVALID_FORMAT` | `'{key}' only accepts references to '{expected}', but '{actual}' was submitted.` | Target disagrees with the definition's pin |
| `ENTITY_INVALID_ID` | `The referenced record id for '{key}' is invalid.` | Encrypted target id will not decrypt |
| `AUTH_FORBIDDEN` | `The record referenced by '{key}' either does not exist or you do not have permission to reference it.` | **403.** The write gate. Deliberately merges the two, so it cannot be used as an existence oracle |
| `ENTITY_NOT_FOUND` | `The file referenced by '{key}' was not found.` | File, Image. **422, not 404** — this one is `Error.Validation`-wrapped despite its code, so do not expect the 404 the code name suggests |
| `AUTH_FORBIDDEN` | `The file referenced by '{key}' is not attached to this record, so it cannot be used here. Upload the file to this record first.` | File, Image. **403.** The owner-pair fence — names no owner, so it cannot be used to learn who does own the file |
| `VALIDATION_INVALID_FORMAT` | `'{key}' only accepts an image file.` | Image only. The owner-pair fence already passed; this is a shape complaint about the file's content type, not an authority one, which is why it is Validation rather than Forbidden |
| `VALIDATION_INVALID_FORMAT` | `'{key}' expects formatted text sent as an object with an 'html' property.` | RichText. Fires for a bare string, a number, a bool, an array, or an object whose `html` member is present but not a string |
| `VALIDATION_MAX_LENGTH` | `'{key}' must not exceed {max} characters, including its formatting.` | RichText. `{max}` is 50,000, measured on the raw markup before sanitizing |

### 13.3 Reference lookup failures

These come from the three `/entity-lookup` endpoints, and unlike everything else in this reference they
are **hard-coded English** — they resolve no resource key and do not translate (§10). The client never
renders them; it maps the status and error code onto its own translated sentences, listed in §4.3.

| Code | HTTP | Message | Fires for |
|---|---|---|---|
| `ENTITY_INVALID_ID` | 422 | `The record id is invalid.` | A malformed, stale or tampered encrypted id |
| `ENTITY_REQUIRED_FIELD` | 422 | `An entity type key is required.` | Blank `entityTypeKey` in the route |
| `ENTITY_UNKNOWN_TYPE` | **404** | `Entity type '{key}' is not registered.` | An entity type this deployment does not know |
| `AUTH_FORBIDDEN` | **403** | `Permission '{resource}.view' is required.` | **The caller's role.** Distinguishable from the row being gone, on purpose |
| `ENTITY_NOT_FOUND` | **404** | `No '{key}' record was found for this reference.` | **The data.** Deleted, soft-deleted, or another tenant's — the three merged on purpose |
| `SYSTEM_MODULE_DEPENDENCY_UNAVAILABLE` | **500** | `Lookup for '{key}' is unavailable because the owning module ({module}) is not available.` | A registered entity type with no provider composed into this host |

**The 403/404 split is the whole point of this table.** One is fixed by a role change and the other by a
data change; rendering both as a grey dash is what makes a dangling reference invisible for a year.
What is *not* distinguishable inside the 404 — deleted versus another tenant's — is equally deliberate.

### 13.4 Validator failures

All are 422. Codes vary — check the code as well as the text.

| Validator | Code | Message |
|---|---|---|
| `Iban` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid IBAN.` |
| `Imei` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid IMEI.` |
| `SwiftBic` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid SWIFT/BIC code.` |
| `VehiclePlate` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid vehicle plate.` |
| `EgyptianNationalId` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid Egyptian National ID.` |
| `SaudiNationalId` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid Saudi National ID.` |
| `EmiratiNationalId` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid Emirates ID.` |
| `PostalCode` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not a valid postal code for the configured country.` |
| `NumericRange` | **`VALIDATION_RANGE`** | `'{key}' must be a number within the allowed range.` — also fires for a malformed stored parameter |
| `LengthRange` (too long) | `VALIDATION_MAX_LENGTH` | `'{key}' must not exceed {max} characters.` |
| `LengthRange` (too short) | `VALIDATION_MIN_LENGTH` | `'{key}' must be at least {min} characters.` |
| `LengthRange` (bad parameter) | `VALIDATION_MAX_LENGTH` | `'{key}' could not be validated because its length rule is misconfigured.` |
| `OneOfList` | `VALIDATION_INVALID_FORMAT` | `'{key}' is not one of the allowed values.` |
| `WildcardContains` | `VALIDATION_INVALID_FORMAT` | `'{key}' does not contain the required text.` |
| `WildcardStartsWith` | `VALIDATION_INVALID_FORMAT` | `'{key}' does not start with the required text.` |
| Regex timeout | `VALIDATION_INVALID_FORMAT` | `'{key}' could not be validated in time.` — also logged at Warning |

### 13.5 Definition-time failures

Note that several of these have **no trailing full stop**, which matters if you are matching text
exactly.

| Situation | Code | Message |
|---|---|---|
| Unregistered entity type | — | `'{key}' is not a registered entity type` |
| Unsupported value type | — | `'{valueType}' is not a supported value type` |
| Options missing on a type that owns them | `VALIDATION_REQUIRED` | `Options are required for Select fields` |
| Options supplied on a type that does not | `VALIDATION_INVALID_FORMAT` | `Options are only allowed for Select fields` |
| Global field without Super Admin | — | `Only a platform Super Admin can create a global custom field` |
| Required field that is restricted | `VALIDATION_FAILED` | `'{key}' cannot be made required: it is currently restricted for one or more roles or groups. Remove the restriction first, or leave the field optional.` |
| Unknown validator kind | `VALIDATION_INVALID_FORMAT` | `'{validatorKind}' is not a supported validator kind` |
| Validator on a non-Text type | `VALIDATION_INVALID_FORMAT` | `A validator can only be attached to a Text field, not '{valueType}'` |
| Parameterized kind, no parameter | **`VALIDATION_REQUIRED`** | `'{validatorKind}' requires a parameter` |
| Fixed kind, parameter supplied | `VALIDATION_INVALID_FORMAT` | `'{validatorKind}' does not accept a parameter` |
| PostalCode, unsupported country | `VALIDATION_INVALID_FORMAT` | `'{country}' is not a supported PostalCode country. Supported countries: EG, SA, US, GB, DE, FR, CA.` |
| PostalCode, `AE` | `VALIDATION_INVALID_FORMAT` | `The UAE has no national postal-code system, so PostalCode has nothing to validate against 'AE'. Leave this field without a validator instead.` |
| Range parameter malformed | `VALIDATION_INVALID_FORMAT` | `'{validatorParam}' is not a valid parameter for '{validatorKind}'. Give two comma-separated bounds such as 1,100 — either side may be left blank for an open-ended range, and the lower bound must not exceed the upper one.` |
| Range parameter with both sides blank | **`VALIDATION_REQUIRED`** | `'{validatorKind}' needs at least one bound. A parameter with both sides blank would accept every value, which is the same as attaching no validator at all.` |

### 13.6 Groups, history, usage, export

| Situation | Code | Message |
|---|---|---|
| Global group without Super Admin | — | `Only a platform Super Admin can create a global field group` |
| Group from another entity type | — | `The selected field group belongs to a different entity type` |
| Field has no definition twin yet | — | `This custom field has no definition record yet, so it cannot be assigned to a field group. Run the definitions backfill first, then try again.` |
| Duplicate id in a reorder | — | `The same field group appears more than once in the reorder list` |
| Mixed entity types in a reorder | — | `All field groups in one reorder request must belong to the same entity type` |
| Reorder over the cap | — | `Cannot reorder more than 100 field groups at once` |
| Duplicate stable key | — | `A field group with the key '{key}' already exists for this entity type.` |
| Ops endpoint, not a Super Admin | `AUTH_FORBIDDEN` | `Only a platform Super Admin can perform this operation` |
| History on a platform field, not a Super Admin | `AUTH_FORBIDDEN` | `This field is platform-owned. Its change history records platform activity, so only a platform Super Admin can view it.` |
| History, audit reader absent | `SYSTEM_MODULE_DEPENDENCY_UNAVAILABLE` (500) | `Change history is not available in this deployment: the CustomFields service is running without the Identity module, which hosts the audit store. …` |
| Delete a field that holds values | `ENTITY_HAS_DEPENDENT_CHILDREN` (409) | `"{key}" still holds {values} stored value(s) across {entityTypes} record type(s). Deleting it will destroy them once the retention window passes. Re-send the delete with force enabled to proceed.` |
| Export over the row cap | `VALIDATION_RANGE` | `Too many definitions to export at once (limit 10000). Narrow the export by choosing a single entity type.` |

### 13.7 Visibility rules

All refusals are validation errors except two, both conflicts: the missing-published-version case, and
the field-cannot-be-found case a rule hits when its target definition has since been removed. See §7.2
for the full list with its guards; the messages are:

`Only data-driven visibility rules are supported here. …` ·
`The visibility rule could not be read: {reason}.` ·
`A visibility rule for "{key}" cannot depend on "{key}" itself.` ·
`"{key}" is a required field, so it cannot be hidden by a visibility rule. …` ·
`There is no active custom field called "{key}" on this record type to base the rule on.` ·
`"{key}" is restricted by field-level security, so it cannot be used as a rule condition.` ·
`"{key}" is itself controlled by a visibility rule, so it cannot be used as a rule condition. Rules cannot be chained.` ·
`"{key}" is used as the condition of another visibility rule, so it cannot be hidden by one. Rules cannot be chained.` ·
`"{key}" already has the maximum of 10 visibility rules.` ·
`"{key}" has no published field version yet, so a visibility rule cannot be attached to it. Run the field-definition backfill for this environment first.` ·
`The field this visibility rule belongs to can no longer be found, so the rule cannot be edited. Delete it instead.` ·
`"{key}" is hidden by a visibility rule on some records, so it cannot be made required. Remove the rule first.` ·
`"{key}" is used as the condition of a visibility rule on {fields}, so it cannot be deactivated. Remove those rules first.`

### 13.8 Scope and inline-authoring update — 2026-08-23

This update supersedes the earlier statements that every platform-owned field is inherited by every
tenant and that inline authoring is a reduced form.

- `TenantId == null` still means platform-owned. `IsGloballyAvailable` now separately decides whether
  a platform-owned field is inherited by every tenant (`true`) or stays **Platform only** (`false`).
- In platform context, a platform Super Admin sees an explicit scope choice. **Platform only** is the
  safe default; **Global — available to every tenant** requires an affirmative selection.
- In tenant context, the scope is locked to **This tenant only**. The server derives that ownership
  from trusted tenant context and refuses a Global payload even from a Super Admin who is drilled
  into a tenant.
- Tenant reads include that tenant's fields and inherited Global fields, never Platform-only fields.
  The database query filter enforces this; it is not just a hidden row in the UI.
- Existing platform-owned fields migrate as Global to preserve their current behaviour. Before a
  production rollout, check for an existing tenant field whose `(EntityTypeKey, Key)` collides with
  a Global field: a new Global definition is rejected for that combination so a host form never has
  ambiguous duplicate definitions.

The **+ Add custom field** side panel now has the same definition controls as `/custom-fields`, with
the host entity type prefilled and not editable:

- `Entity Reference` exposes **Target Entity Type**. A target is optional; unpinned fields let the
  value author choose any permitted target type. A server-authorized empty type list is explained as
  "no types available", while request failures are shown separately.
- `Select` and `MultiSelect` use the shared bilingual options editor (English and Arabic rows), not
  the retired newline textarea.
- Field group, sensitivity, exportability, required, validation and sort-order controls follow the
  same modern shared components and type-specific visibility as the definitions page.
