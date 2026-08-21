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
- **§11** lists what is not built and what each item is waiting on.
- **§12** is the technical reference for whoever changes the code next.
- **§13** is a consolidated error-code and message lookup, for confirming you hit the failure you
  meant to hit rather than a coincidentally similar one.

### What "verified" means in this document

Every claim below was read out of source on **2026-08-21** at these revisions:

| Repository | Branch | Commit at verification |
|---|---|---|
| `SCRIPE-Backend` | `scaling/wave2` | `f871cb97` — *prior-value store and the type-change conversion matrix* |
| `SCRIPE-Frontend` | `scaling/wave2` | `e4314657` — *FieldGroup.StableKey through the frontend* |
| Outer repo (docs) | `scaling/wave2` | `4107bd8` |

Two honesty notes that matter more than the hashes:

1. **There was uncommitted work in both working trees at the time of writing.** In the backend:
   `ChangeFieldTypeCommand` + its handler, `IFieldValueSnapshotRepository` +
   `FieldValueSnapshotRepository`, and edits to two value repositories. In the frontend: an entire
   untracked `custom-fields/schema/` subtree (a JSON schema-export UI) and the edit that mounts its
   button. **This guide describes the committed state**, and says so explicitly wherever the working
   tree was ahead of it. If a capability marked "not reachable" here is reachable when you test it,
   that in-flight work has landed — check the commit log before filing anything.
2. **Where a claim could not be verified, this guide says so** rather than repeating it. Every
   statement that carries no such caveat was read in code, not inherited from the previous revision
   of this file.

### Where the feature lives

| Thing | Location |
|---|---|
| Admin screens | Administration workspace → **CustomFields** group → Fields / Field Groups / Entity Types / Value Types |
| Routes | `/custom-fields`, `/custom-fields/field-groups`, `/custom-fields/entity-types`, `/custom-fields/value-types` |
| Backend module | `SCRIPE-Backend/src/Modules/CustomFields/` |
| API controllers | `SCRIPE-Backend/src/Host/API/Controllers/CustomFields/` (5 controllers) |
| Frontend module | `SCRIPE-Frontend/src/modules/custom-fields/` |
| Integration seam | `SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx` |
| Server messages (EN/AR) | `SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Application/Resources/{en,ar}.json` |

All four admin pages now have real sidebar entries, seeded by `CustomFieldsMenuProvider`. Each entry
carries the permission that actually gates its data (Field Groups takes `custom-field-groups`; the
other three take `custom-fields`), so a page you cannot use is hidden rather than shown and then
403-ing.

---

## 2. Status dashboard

Read the per-area summaries as well as the rows. A count of "done" rows is not a completion figure,
because the rows are not the same size.

### 2.1 Value entry and storage

**Area status: complete for the seventeen shipped types. Five further types are designed and not
built; one of the five is not genuinely unblocked (§11.1).**

| Capability | What it is | Status | Test |
|---|---|---|---|
| 17 value types end to end | Define, fill in, save, reopen, render | **Done** — all 17 have a handler, a DI registration, an edit control and a read formatter | §8.4–§8.19 |
| Required / empty handling | One emptiness rule, applied before any type check | **Done** | §8.2 |
| Select options | Newline-delimited allowed values | **Done** | §8.3 |
| Bilingual Select/MultiSelect options | Arabic label per option, positionally aligned | **Done** (backend + editor) | §8.3 |
| Full-replace save semantics | One PUT carries every field's value | **Done** | §8.1 |
| Table-column rendering | Custom fields as extra list columns, up to 100 records per request | **Done** | §8.1 |
| Value type change after creation | Convert a populated field to another type | **Not built** — matrix only, no job, no endpoint | §11.4 |
| Values export | Spreadsheet of the values people entered | **Not built** — blocked on prerequisite P-1 | §11.5 |

### 2.2 Admin surfaces

**Area status: the definition, group, catalog, history and usage surfaces are complete, and both
export endpoints now have a user interface. One whole administration surface — visibility rules —
remains API-only, and the type-change operation has an API with no screen.**

| Capability | What it is | Status | Test |
|---|---|---|---|
| Definitions CRUD | Create / edit / deactivate / delete a field definition | **Done** | §8.1, §8.21 |
| Inline "+ Add custom field" | Create a definition from inside a record form | **Done** — side panel, not a nested dialog | §8.22 |
| Value Types catalog | Read-only reference page for the 17 types | **Done** | §8.23 |
| Entity Types registry | Read-only list of attachable record types, with drift detection | **Done** | §8.24 |
| Field Groups | Group an entity type's fields and order them by hand | **Done** | §8.25 |
| Group stable keys | Immutable machine key per group, unique per entity type | **Done** (app-enforced; the DB unique index is deliberately still off) | §8.26 |
| Definition change history | Who changed this field's *definition*, and when | **Done** | §8.27 |
| Usage & impact + gated delete | Value counts, and a delete that refuses to destroy data | **Done** | §8.28 |
| Classification flags | `Sensitivity` and `Exportable` on a definition | **Partial** — stored, round-tripped and exported; neither changes any access or filtering decision | §8.29 |
| Definition export to XLSX | Spreadsheet of the definitions you can see | **Partial** — endpoint complete and tested; **no UI, no frontend caller** | §8.30 |
| Portable schema export | JSON bundle of an entity type's groups + definitions | **Partial** — endpoint complete; **no committed UI** (an untracked one exists in the working tree) | §8.31 |
| Schema import | Read a bundle back in | **Not built** | §11.5 |
| Visibility rules administration | Create/edit/delete a data-driven "show this field only when…" rule | **Partial** — full API with nine configuration guards; **no screen, no menu entry, no frontend caller** | §8.32 |
| Validator reference page | Browse the 13 validators without opening a form | **Not built** | §10 |
| Shared option sets | One "Countries" list reused by many fields | **Not built** — schema and planner only, no repository, no API, no UI | §11.2 |

### 2.3 Security, scoping and correctness

**Area status: the guards are real and unit-tested. None of them is proven end to end through HTTP,
product-wide — see the last row, which is the single most important caveat in this guide.**

| Capability | What it is | Status | Test |
|---|---|---|---|
| Permissions | 23 seeded permissions across 3 resources; 7 are platform-only | **Done** | §8.33 |
| Tenant scoping | Ambient DbContext filter on every read | **Done** | §8.33 |
| Platform vs tenant ownership | `TenantId == null` means platform-owned and inherited | **Done** | §8.21, §8.25 |
| Field-level security on custom fields | A restricted field is omitted, preserved on save, and refused on explicit write | **Done** | §8.34 |
| Required-vs-restricted exclusion | Refused in both directions | **Done** | §8.34 |
| Visibility-rule enforcement | Value nulled on read, preserved on save | **Done** | §8.32 |
| Url scheme allowlist | `http`/`https` only, re-checked at render | **Done** | §8.12 |
| Spreadsheet formula injection | Every user-derived cell written as text, asserted at write time | **Done** | §8.30 |
| DSR access + erasure participation | Custom-field values are exported and hard-deleted for a subject | **Partial** — covers `identity.user` / `identity.admin` owners only, and declares that scope in the payload | §9.3 |
| Field-level security on file responses | FLS applied to XLSX/CSV/PDF downloads | **Partial** — a ratchet: the 8 existing file routes are frozen and a *new* unenforced one throws outside Production; each exporter must apply FLS itself, and the two CustomFields exporters do | §8.30, §10 |
| End-to-end proof of any authorization guard | An integration test that a caller without permission is actually refused | **Not built, product-wide** — prerequisite P-7 | §11.6 |

### 2.4 Data operations (platform Super Admin only)

**Area status: complete for the Wave 1 dual-write migration and the two later backfills. The
type-change job is the only unbuilt one.**

| Capability | What it is | Status | Test |
|---|---|---|---|
| Definitions backfill | Create `FieldDefinition`/`FieldVersion`/`FieldOption` twins | **Done** | §8.35 |
| Values backfill | Copy `CustomFieldValue` rows into `EntityFieldValue` | **Done** | §8.35 |
| Reconciliation report | Read-only parity check between the two value tables | **Done** | §8.35 |
| Orphan twin sweep / twin repair | Fix twins the early dual-write missed | **Done** | §8.35 |
| Date → DateOnly move | Migrate pre-Wave-3.1 Date values onto their own column | **Done** | §8.35 |
| Group stable-key backfill | Assign keys to groups that predate the column | **Done** | §8.26, §8.35 |
| Read cutover flags | Serve values from the new table, per entity type, per tenant | **Done** — off everywhere by default | §12.6 |
| Field type-change job + rollback | Convert every stored value when a field's type changes | **Not built** | §11.4 |
| Prior-value snapshot purge job | Delete expired rollback snapshots | **Not built** | §11.3 |

### 2.5 The honest overall picture

- **Value entry is finished** for the types that exist. Nothing about defining a field, filling it
  in and reading it back is missing.
- **Administration is nearly finished, with two visible holes**: two working export endpoints that
  nobody can reach from the product, and a complete visibility-rule API with no screen.
- **Wave 6 is not closable**, regardless of how many of its rows are done. Its exit condition is
  that a field's type can be changed on a table holding real data, with a rollback that restores the
  prior state exactly. The conversion matrix and the snapshot table exist; the job and the rollback
  do not, and `FieldVersion` publishing (prerequisite P-10) is still missing underneath both.
- **Every authorization claim in this guide rests on handler-level evidence.** Manual testing of
  permissions is therefore genuinely informative rather than redundant.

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

**Versions.** `FieldVersion` is the versioned shape of a definition, and it is what a visibility
rule and an option set bind to. `FieldVersionStatus` is `Draft = 0`, `Published = 1`,
`Deprecated = 2`, `Archived = 3`. **Nothing can currently move a version between statuses** — there
is no publish handler (prerequisite P-10), so `Draft` is unreachable and every version a field
create produces is live immediately.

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

## 4. The seventeen value types

Every definition has exactly one value type, chosen at creation and **never changeable afterwards**.
The admin form carries the value type as a hidden field on edit, and the update command has no
`ValueType` member at all, so there is nothing for a client to lie about. Changing a type would need
the migration job described in §11.4, which is not built.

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

Every one of the 17 has a registered handler, and a startup-checked registry proves it: a type with
no handler, no DI registration or no descriptor fails a real named test rather than only a runtime
422.

### 4.2 Required-ness and what counts as empty

**The emptiness check runs before any type check or validator.** A value is empty when it is missing
from the request entirely, or — for a string — is `null` or entirely whitespace. Three types depart
from that, each deliberately:

- **MultiSelect** additionally treats an explicitly submitted empty array `[]` as empty.
- **DateTime** is empty only when **both** the instant and the zone are absent. A half-filled
  DateTime is not empty; it reaches validation and fails loudly there, rather than being silently
  treated as cleared.
- **Currency** applies the same pairing rule: empty only when **both** the amount and the code are
  absent.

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
real (§8.35).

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
a rejected code, but a raw API call can. There is no ISO 4217 membership list anywhere in the repo,
so a well-formed but unassigned code such as `"ZZZ"` is accepted.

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

### 4.4 Cross-type behaviours a tester will hit

- **A save is all-or-nothing.** The first field that fails validation returns immediately and
  nothing is persisted — not even the fields that were fine.
- **A PUT is a full replace.** Every active field's value is sent every time. A field you clear
  stores as cleared (row kept). A field you never touch keeps its stored value only because the
  client echoed it back, *except* for restricted fields (§6) and rule-hidden fields (§7), which the
  server preserves for you.
- **Unknown keys are rejected**, not ignored: 422, `Unknown custom field key(s): {keys}.`
- **Many different malformed payloads collapse into one message.** A JSON array sent to a scalar
  type, an object sent to a scalar type, a bare scalar sent to DateTime/Currency/MultiSelect, a
  non-string `timeZoneId` or `currencyCode`, and a number outside decimal range all produce
  `VALIDATION_INVALID_FORMAT` with `Unsupported value type for '{key}'.` So does a corrupt persisted
  value type. If you get that message, widen your suspicion beyond the value you just typed.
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

All validator messages exist in English and Arabic. The module's resource files carry **97 keys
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

**It is API-only.** There are four endpoints, nine configuration guards and full read/write
enforcement, and there is **no screen, no menu entry and no frontend caller** for any of the four
(§11.5). The frontend *consumes* rules that come back embedded in the value read, but it cannot
create or edit one.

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
      `ZZZ 100.50`. There is no ISO 4217 membership list to check against.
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

### 8.20 Validators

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

### 8.21 Defining a field, step by step

1. Sign in as a tenant admin, or as a platform Super Admin with no tenant selected for a global
   field.
2. Go to `/custom-fields`, click **Add**.
3. Fill in: Entity Type, Key (`^[a-z][a-z0-9_]*$`), Label EN (required) and AR (optional), Value
   Type, Required, Sort Order.
   - **Select / MultiSelect** reveal the Options editor (English plus optional Arabic per option).
   - **Text** reveals the Validator dropdown, defaulting to "No validator". Choosing one of the six
     parameterized kinds reveals a Validator Parameter input — a country dropdown for PostalCode,
     free text for the other five. No other value type ever shows the Validator dropdown.
   - **Sensitivity** (default `None`) and **Exportable** (default on) always appear (§8.29).
   - A **Field Group** picker appears if you hold `custom-field-groups.view` and the entity type has
     groups (§8.25).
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

### 8.22 The inline "+ Add custom field" panel

Gated behind `custom-fields.create`, this appears at the end of the Custom Fields section on every
screen that supports custom fields. It opens the same form as the main definitions screen, minus the
entity-type dropdown, which is fixed to the screen you are on.

- [ ] On a screen whose entity type has no fields defined, confirm no "Custom Fields" section appears
      at all.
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

### 8.23 Value Types catalog

A read-only reference table of all seventeen types at `/custom-fields/value-types`. It is
documentation, not configuration, and it makes no API call — the data comes from the frontend
registry, and there is no backend endpoint behind this page at all.

- [ ] Reach it from the sidebar and from the header link on `/custom-fields`. Confirm all
      **seventeen** types are listed, in the same order as the backend enum.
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

### 8.24 Entity Types registry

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

### 8.25 Field Groups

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

### 8.26 Group stable keys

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

**Two migration caveats for an existing database.** Groups created before this column carry an
**empty** stable key until the backfill command has run (§8.35). And the unique index that would
enforce the key is **deliberately still switched off** — commented out in the configuration, absent
from every migration — because pre-existing rows all carry that empty default and the index would
reject the second one. Applying the index before the backfill fails, which is the correct failure.
Until the backfill has run everywhere, uniqueness rests on the application check alone. Note also
that even when the index is enabled it will give **platform-global** groups no database protection on
any provider, because the index is over a nullable tenant column; the create handler's own check is
the real enforcement for those.

### 8.27 Definition change history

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

### 8.28 Usage & impact, and a delete that refuses to destroy data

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

### 8.29 Classification — Sensitivity and Exportable

A definition carries two classification controls, both always visible on create and edit:

- **Sensitivity** — a dropdown: `None` (default), `Internal`, `Confidential`, `Restricted`.
- **Exportable** — a switch, **defaulting to on**.

- [ ] Create a field without touching either control. Confirm it saves with `None` and Exportable
      **on**.
- [ ] Set Sensitivity to `Confidential` and Exportable off. Save, reopen. Confirm both round-trip.
- [ ] Edit an unrelated property on that field and save. Confirm the two classification values are
      **not** silently reset to their defaults.
- [ ] Export definitions (§8.30) and confirm both values appear as columns.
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

### 8.30 Definition export to XLSX — endpoint only

`GET /api/v1/custom-fields/export`, permission `custom-fields.export`. It produces an `.xlsx` of the
field **definitions** the caller can see: one sheet, headers on row 1 (bold and frozen), one row per
definition, **18 columns** in this order:

Entity type · Key · Label (EN) · Label (AR) · Value type · Required · Active · Sort order ·
Options (EN) · Options (AR) · Sensitivity · Included in exports · Validator · Validator parameter ·
Placeholder (EN) · Placeholder (AR) · Scope · Created (UTC)

**There is now a user interface for this** — an Export action in the `/custom-fields` page header,
beside the schema export. An earlier revision of this section said there was none, which was true at
the time and is the error that prompted building it: the guide had been telling testers to click a
control that did not exist.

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

**Two limits worth knowing.** The export is **definitions, not values** — it will never contain
anybody's data; a values export is blocked on prerequisite P-1 (§11.5). And past 10,000 definitions it
**refuses** rather than truncating, because a spreadsheet that stops at row 10,000 reads as a
complete answer.

One incidental finding, relevant only to a future importer: the XLSX format normalises a carriage
return to a line feed, so the export is not byte-exact for a value containing a CR. The security
property is unaffected.

### 8.31 Portable schema export — endpoint only (UI in flight)

`GET /api/v1/custom-fields/schema`, permission `custom-fields.export`. It produces a JSON bundle of
one entity type's groups and definitions, intended to be moved between environments.

**At the verified commit there is no committed UI for this.** An untracked frontend `schema/` module
existed in the working tree while this guide was written, along with the edit that mounts its button
on `/custom-fields`; if you see an export button there, that work has landed since. Everything below
describes the endpoint, which is committed and tested.

- [ ] Call it for an entity type with groups and definitions. Confirm the bundle contains a format
      version, the entity type key, the groups and the definitions.
- [ ] Confirm **no GUIDs, no encrypted ids, no tenant ids, no timestamps and no actor names** appear
      anywhere in the bundle. Every identifier is a natural key. A GUID is per-environment and an
      encrypted id is not even stable within one environment, because a fresh nonce is used per call,
      so such a bundle would import as a pile of unrelated new rows. A test serialises the bundle and
      sweeps for GUIDs.
- [ ] Call it twice with no changes in between. Confirm the two bundles are **byte-identical** and
      therefore diffable.
- [ ] Confirm **empty groups are exported too** — an admin arranged the form that way, and dropping
      unreferenced groups would make a round trip lossy.
- [ ] Point a definition at a group and then soft-delete the group. Export. Confirm the definition
      exports as **ungrouped** rather than failing the export.
- [ ] Confirm field-level security applies here as well, per entity type, for the same reason as the
      spreadsheet: a machine-readable bundle whose purpose is to be moved elsewhere is a more
      attractive read-around than a spreadsheet, not less.
- [ ] Confirm the same 10,000-definition refusal applies.

Note that the bundle deliberately reads **both** definition tables, because neither is complete on its
own: the validator columns exist only on the live definition and the group reference only on the twin.
Reading one would drop half the schema, and the loss would surface on re-import.

**Schema export exists; schema import does not.** Nothing reads a bundle back in — no command, no
handler, no endpoint, no DTO. Do not test round-tripping; the return half is not built (§11.5).

### 8.32 Visibility rules — API only

Four endpoints under `/api/v1/custom-fields/visibility-rules`, on their own permission resource
`custom-field-visibility-rules` (`.view`, `.create`, `.update`, `.delete`). **There is no screen and
no menu entry**, so every step below requires a raw API call. See §7 for the rule shape and the
guards.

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

Note that the entity's own code comment still says nothing reads or writes this table. That comment
is stale — the read, write and admin paths all exist.

### 8.33 Permissions and scoping

The module seeds **23** permissions across three resources. Seven are platform-only.

| Resource | Actions |
|---|---|
| `custom-fields` | `view`, `create`, `update`, `delete`, `view-history`, `view-usage`, `export`, and the platform-only `backfill`, `backfill-values`, `reconcile-values`, `sweep-orphaned-twins`, `repair-twins`, `move-date-values`, `backfill-field-group-keys` |
| `custom-field-groups` | `view`, `create`, `update`, `delete`, `reorder` |
| `custom-field-visibility-rules` | `view`, `create`, `update`, `delete` |

Note that `view-history` and `view-usage` are **not** platform-only permissions — their
platform-field restrictions are enforced in the handlers instead.

The value endpoints carry no static permission attribute at all, because the permission depends on
the entity type in the route. They resolve `"{resource}.view"` or `"{resource}.update"` against the
**owner** entity type's permission resource at request time.

- [ ] For each of view / create / update / delete on `custom-fields`, sign in as a role holding
      everything except that one and confirm the corresponding operation is refused.
- [ ] Confirm a role with every `custom-fields` permission and no `custom-field-groups` permission
      cannot see the Field Groups page or the group picker.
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

### 8.34 Field-level security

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
- [ ] Call the definition export (§8.30) as the restricted admin and confirm the restricted field's
      row is missing from the file.
- [ ] Switch to Arabic and confirm the refusal and rejection messages are translated.

### 8.35 Data operations (Super Admin only)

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
| `POST /ops/backfill-field-group-keys` | Assigns `FieldGroup.StableKey` where it is empty. Must run in every environment before any unique index is enabled (§8.26). Reports examined / assigned / already-had-key / collisions. |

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

That window is exactly why the delete gate in §8.28 exists: between the delete and the purge there is
no symptom, and after the purge there is no undo.

**Clearing a value is not a delete.** The value columns are nulled and the row is kept.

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
deliberate: eight typed value columns include decimal, boolean and date types, none of which can carry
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
the erasure path uses a bulk delete that the in-memory test provider does not implement, so it needs a
relational provider, and Docker was unavailable. Everything about the contract that does not require
executing the delete is asserted, including that a failed erasure reports failure rather than a count.
**The delete itself is a manual QA case you own.**

---

## 10. Known limitations, each with its reason

### Value types and validation

- **A field's value type can never be changed after creation.** The conversion matrix exists; the job
  that would use it does not (§11.4). Until it does, the answer to "wrong type" is a new field.
- **Validators are Text-only.** There is no way to attach a format check to any of the other sixteen
  types, and the dropdown is only ever shown for Text. This is a deliberate scope boundary, declined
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
- **`Currency` accepts any well-formed but unassigned 3-letter code.** No authoritative ISO 4217
  registry exists in this repository. Two in-repo currency lists were deliberately not used: one is
  country-to-currency signup data with a fallback for unknown input, the other a 15-member enum scoped
  to subscription pricing. Neither is a real registry, and a tenant's field may legitimately need any
  of the roughly 180 real codes.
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
- **Six value-type handlers leave the currency-code column untouched** rather than nulling it. Harmless
  today because a field's type never changes, but it means the "exactly one column populated"
  invariant is not enforced anywhere. It becomes relevant the moment the type-change job in §11.4
  ships.
- **Many distinct malformed payloads collapse into one message** (`Unsupported value type for
  '{key}'.`), including a corrupt persisted value type. The shared extraction helper fails closed on
  anything it cannot read, deliberately, rather than guessing.
- **Any database exception other than a unique-constraint race escapes as a 500**, including a length
  or precision overflow a handler did not catch. Only the duplicate-row race is converted.

### Admin surfaces

- ~~Two working export endpoints have no user interface.~~ **Both now have one** — the schema export
  and the XLSX definition export each have a dialog in the `/custom-fields` page header. Kept here
  struck through rather than deleted, because this entry is what caused them to be built.
- **The definition export filename is derived by the client, not read from the response.** The server
  sends one in `Content-Disposition`, but that header is not in the CORS exposed-headers list and the
  transport discards response headers, so the browser cannot read it. The client mirrors the server's
  naming rule instead. It is a mirror and can drift: a change to the server's filename format will not
  be reflected until someone changes the client too.
- **Visibility rules have a complete API and no screen**, and no menu entry either — the nav seeder
  was updated for the four pages that exist and visibility rules were not added because there is no
  page to point at.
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
- **The definition export contains no values.** It is a definitions export; a values export is blocked
  on prerequisite P-1.
- **Schema export has no import.** Round-tripping is not testable because the return path does not
  exist.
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
- **The API integration suite has a standing environmental failure**: 132 tests fail with
  "Docker is either not running or misconfigured", unchanged across every recent commit. That number
  is the one test figure safe to quote; unit-test totals go stale within hours.

---

## 11. What is not built, and what blocks it

### 11.1 Five further value types

None of `RichText`, `File`, `Image`, `EntityReference` or `UserReference` exists. The enum runs
`Text = 0` through `Color = 16` with no gaps and no other members, and the string "RichText" appears
nowhere in the codebase. If one of these is absent from the Value Type dropdown, that is expected.

Each was blocked on shared infrastructure rather than on its own difficulty. Three prerequisites have
now shipped, but **"prerequisite shipped" is not the same as "unblocked"**, and the difference matters:

| Type | Prerequisite | Prerequisite status | Genuinely unblocked? |
|---|---|---|---|
| `RichText` | A server-side HTML sanitizer, plus a carve-out in the global input filter that strips markup from every request body | Sanitizer **shipped**, including a profile reserved for rich text | **No.** The values-route carve-out is deliberately deferred. Carving it out today would strip the global markup guard from all seventeen existing value types in exchange for nothing, since the type does not exist. Until it ships, markup cannot survive a request to the values route. The carve-out is itself a security-boundary change needing its own review. |
| `File`, `Image` | Media had no owning-record reference at all, so any file was reachable by anyone who could view any media in the tenant | **Shipped** — media retrieval is now authorized through the owning record | **Mostly.** The check is deliberately ahead of its consumer: nothing sets the owner columns yet, because no feature attaches a file to a record today. Building `File`/`Image` includes wiring registration to pass an owner, and deny-by-default means an owner naming an unregistered type is refused. |
| `EntityReference`, `UserReference` | No way to ask another module for an authorized, paged list of its own records | **Shipped** — a cross-module lookup seam exists | **No.** The seam has **no HTTP endpoint** yet, and only two providers are registered (staff, party people) — an entity type without a provider is refused, not empty. Two further prerequisites are unretracted: the authorization test harness (now the largest remaining item for this work) and delete-event propagation, whose publish and subscribe halves are unbuilt so orphan cleanup on delete has no mechanism. An open product question also blocks provider design: whether a picker honours narrower-than-tenant read scopes. |

One framing that *is* genuinely settled: the picker authorization question that used to look
expensive is not. Since a target's own read authorization is a coarse permission plus the tenant
filter, a picker applying both is exactly as strict as the target's own list endpoint. "Re-run the
target's authorization per result" has a trivial answer because the target's authorization is not
per-result.

### 11.2 Shared option sets — schema and a planner, nothing else

A "Countries" list defined once and reused by many fields is **partly built, and the visible part is
the missing one.**

**What exists:** three tables (`OptionSet`, `OptionSetVersion`, `OptionSetItem`) with migrations on all
three providers, the two columns that make binding and provenance expressible
(`FieldVersion.OptionSetVersionId`, `FieldOption.OptionSetItemId`), and a pure materialiser that
computes what would change when a set is bound to a field. All of it is tested, including mutation
testing.

**What does not exist:** repositories for the three entities, create/update/publish handlers, bind /
rebind / unbind commands, read-path integration, controllers, permissions, and any UI. The
materialiser's **only caller in the entire repository is its own unit test file** — it is not
registered in dependency injection (it is a static class), and it is not reachable from the value save
path or anywhere else. The frontend contains **zero** occurrences of the concept.

So there is nothing to test and nothing an operator can do. Note also that two guarantees the code
documents are currently unenforced, because the handlers that would enforce them do not exist: a
system-managed set that "must not be edited through the admin API by anyone", and "exactly one
published version per set".

Six decisions are locked in and worth knowing, because they will shape what you eventually see:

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

**Both now exist** (superseding an earlier revision of this section, which was written against a tree
where neither did). `ChangeFieldTypeCommandHandler` captures a snapshot per row immediately BEFORE
converting it — a test asserts the payload holds the pre-conversion state, because capturing afterwards
would store the converted values and make a rollback a no-op that reported success, which is the worst
failure available here since it looks like it worked. `FieldValueSnapshotPurgeJob` runs hourly and
hard-deletes past expiry.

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

The purge job is deliberately separate from the module's
soft-delete cleanup job will never touch these rows because it only deletes rows already flagged as
deleted — the expiry column is read by no job at all. The compliance anonymizer does not cover this
table either.

**The operational consequence, stated plainly:** the table is inert today because nothing writes it.
If a writer ships before the purge job, snapshots will accumulate without bound and will survive a
subject erasure. That sequencing is the thing to check before the type-change work lands.

Four decisions recorded on the entity, because they are the kind that get "fixed" later:

- **The payload is JSON, not mirrored columns.** The value row already carries nine value columns and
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

**Not built.** What exists is the decision matrix, and it is complete and exhaustively tested.

Seventeen types make 272 ordered pairs. **Nine are allowed and everything else is refused outright.**
That shape fails safe as types are added: a new type is unconvertible until somebody deliberately writes
its rules, rather than silently inheriting a permissive default. An exhaustive test walks all 272 pairs
and fails if the allowlist ever widens without a matching case.

> **This section previously documented sixteen allowed pairs.** An adversarial review found that seven
> of those were classified convertible while being unable to produce a correct result — which is worse
> than refusing them, because the classification is exactly what a caller trusts. They were withdrawn
> and their implementations deleted. The withdrawal table below is kept rather than removed, because
> "why can I not convert X to Y" is a question a tester will ask.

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
| **Text → Number** | **Lossy** | Parsing can fail per row. Rows that parse convert; rows that do not are reported and left untouched |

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

**All now built** — this supersedes an earlier revision of this paragraph, which was written while the
handler was still being typed and correctly reported that nothing could change a field's type yet.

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

**Prerequisite P-10 is still missing, and it does not block this.** There is no `FieldVersion` publish
handler, so `Draft` is unreachable and a second version cannot be minted. The type change works because
it mutates the single existing version in place. Wave 6's gate names only the prior-value store as its
blocker, which is why the change shipped without publishing — but see §11.6 for the landmine P-10
carries when someone does build it.

**This is why the wave containing this work is not closable**, no matter how many of its other rows
are done. Three rows being finished is not a wave being finished when the wave's exit condition is
about a fourth.

### 11.5 Shipped capabilities with no way to reach them

These are complete, tested server-side, and unreachable from the product. They are the highest-value
items for anyone looking for small, well-defined work.

| Capability | State | What is missing |
|---|---|---|
| Definition export to XLSX | Endpoint, service, FLS filtering, injection defence, row cap, tests | Any UI. No button, no frontend caller, no translation keys. |
| Portable schema export | Endpoint, deterministic bundle, FLS filtering, tests | Committed UI. An untracked frontend module existed in the working tree at the verified commit. |
| Visibility-rule administration | Four endpoints, nine guards, two reverse guards, full enforcement, tests | Any UI, and a menu entry. |
| Schema import | — | Everything. Nothing reads a bundle back in. |
| Values export | — | Blocked on prerequisite P-1: a caller without a target's read permission must not be able to enumerate records through export, and there is nothing to re-run per result yet. |
| Field-version publishing | — | Prerequisite P-10. Blocks the type-change job's versioning half, `Draft` status, and minting a second version. |

### 11.6 P-10, and the landmine it carries

> **SUPERSEDED.** The publish handler now exists, and the landmine described below is closed by
> construction rather than by remembering. This section is kept because the mechanism is what a
> reviewer needs in order to check the fix, and because anyone touching version publishing has to
> understand what it was.
>
> **What shipped:** `CreateFieldVersionDraftCommand` mints a draft as a COMPLETE clone — scalars,
> options and visibility rules — and `PublishFieldVersionCommand` promotes it while deprecating the
> incumbent, both status writes in one save. Carry-forward happens at draft creation, not at publish,
> so by the time anything is published there is nothing left to lose. The rule read is explicitly
> cross-tenant and each clone keeps its SOURCE rule's own tenant, which is the part a naive fix gets
> wrong. Publish additionally REFUSES when the outgoing version has rules and the draft has none.
>
> **How to test it:** configure a conditional-hide rule, create a draft, publish, and confirm the field
> is still hidden. Then repeat on a platform-owned field carrying rules authored by two different
> tenants and confirm both survive — that second case is the one a tenant-filtered implementation
> silently fails, and it was found by mutation testing rather than by review.

Before that work, there was no `FieldVersion` publish handler. One place in the whole module ever wrote
a version's status — the definition bundle builder, stamping `Published` at creation — the update path mutates that
same version in place, and nothing ever creates a `Draft`. So versioning is declared in the schema and
does not happen in practice.

**A naive publish handler would silently disable every field visibility rule in the product.** The chain
was verified link by link:

1. A rule is stored against one concrete `FieldVersionId`.
2. Enforcement resolves the *currently* published version and queries rules by that id.
3. There is no fallback to the definition or to an earlier version.
4. Zero rules loaded means zero rules evaluated.
5. Zero rules evaluated returns **nothing hidden**.

So publishing v2 orphans v1's rules, and every field an admin had configured to hide conditionally
becomes unconditionally visible. Nothing is broken today only because no v2 can be minted.

**And copying the rules forward is not sufficient on its own.** Two further facts make the obvious fix
fail open anyway:

- The rule read is tenant-**filtered** — it uses the tracking-free read, not the filter-ignoring one.
- A rule's tenant id is the **authoring** tenant, not the field's, and deliberately so: a tenant adding
  a rule to a platform-global field must not write a rule that applies to everybody else's records.

Together, on a platform-global field every tenant holds its own rules against the outgoing version. A
copy-forward reading through the tenant filter carries only the publishing tenant's rules and **silently
drops every other tenant's** — failing open for all of them, inside a handler that appears to have
solved the problem. The copy-forward must read cross-tenant and must carry each source rule's own tenant
id verbatim.

**How to test it when it ships:** configure a conditional-hide rule, publish a new version, and confirm
the field is still hidden. Then do it on a platform-global field with rules authored by two different
tenants, and confirm both tenants' rules survive.

### 11.7 The one product-wide caveat to carry

Every authorization claim in this guide — permissions, tenant scoping, field-level security, platform
versus tenant ownership — rests on **handler-level evidence**. The API integration suites construct
controllers with a test user whose permission check returns true unconditionally, so **no integration
test in any module currently proves an authorization behaviour**. The guards are real and unit-tested;
what is missing is end-to-end proof through the HTTP stack.

This is prerequisite P-7, it is product-wide rather than this module's, and it is the largest
unaddressed item in the surrounding programme. Its practical meaning for you: manual authorization
testing is not redundant. It is currently the only end-to-end check that exists.

---

## 12. Technical reference

For whoever modifies this code next.

### 12.1 Layout

```
SCRIPE-Backend/src/Modules/CustomFields/
  CustomFields.Domain/         entities, enums, repository interfaces
  CustomFields.Application/    commands, queries, DTOs, value-type handlers,
                               validators, visibility rules, option sets,
                               type change, resources (en.json / ar.json)
  CustomFields.Infrastructure/ EF configurations, migrations (x3 providers),
                               repositories, providers, background job, compliance
SCRIPE-Backend/src/Host/API/Controllers/CustomFields/
  CustomFieldsController.cs  CustomFieldValuesController.cs
  FieldGroupsController.cs   FieldVisibilityRulesController.cs
  CustomFieldsOpsController.cs
SCRIPE-Frontend/src/modules/custom-fields/custom-fields/
  custom-field/        definitions admin, value-type + validator registries,
                       edit controls, read formatters, history + impact dialogs
  custom-field-value/  the value extension, client-side visibility evaluation,
                       the inline add panel
  field-group/         groups admin
```

### 12.2 Entities

**`EntityFieldValue`** is the live value row. Eight typed value columns plus an option foreign key:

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
| `ValueOptionId` | GUID FK | resolved outside the handlers, for Select |

Unique per `(TenantId, EntityTypeKey, OwnerEntityId, CustomFieldId)`. **No foreign key to the owning
record** — the link is `EntityTypeKey` + `OwnerEntityId`. That unique index was deliberately kept even
for MultiSelect; multiplicity lives entirely in the child table.

**`CustomFieldValue`** is the legacy twin, dual-written, with the same eight value columns and no child
table.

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
**`FieldValueSnapshot`** exist with no reachable code (§11.2, §11.3).

**Two columns on `CustomField` are not mirrored into the twin**: `ValidatorKind` and `ValidatorParam`.
Every other column has a twin. Whoever implements the eventual column-drop cutover must carry these two
forward explicitly, or the validator feature silently disappears in that cutover.

### 12.3 Enums

| Enum | Members |
|---|---|
| `CustomFieldValueType` | `Text=0 … Color=16` (17) |
| `ValidatorKind` | `Iban=0, EgyptianNationalId=1, SaudiNationalId=2, EmiratiNationalId=3, Imei=4, SwiftBic=5, VehiclePlate=6, PostalCode=7, NumericRange=8, LengthRange=9, OneOfList=10, WildcardContains=11, WildcardStartsWith=12` — persisted as `int` |
| `FieldSensitivity` | `None=0, Internal=1, Confidential=2, Restricted=3` |
| `FieldOptionStatus` | `Active=0, Deactivated=1, Deleted=2` |
| `FieldDefinitionStatus` / `FieldVersionStatus` | `Draft=0, Published=1, Deprecated=2, Archived=3` |
| `FieldVisibilityRuleType` | `Permission=0, Role=1, Context=2` — only `Context` is accepted |
| `FieldVisibilityOperator` | `Equals=0, NotEquals=1, IsEmpty=2, IsNotEmpty=3, In=4, NotIn=5, GreaterThan=6, LessThan=7` |
| `ConversionKind` | `NoChange=0, Lossless=1, Lossy=2, Impossible=3` |

### 12.4 Value-type dispatch

One `IValueTypeHandler` implementation per type, all 17 registered in dependency injection and resolved
through a scoped registry keyed on the type. The registry is checked at startup against the enum for
completeness, so a type with no handler, no registration or no descriptor fails a real named test
rather than only a runtime 422. The save path resolves through the non-throwing accessor and converts a
miss into a 422; the throwing accessor would surface as a 500.

Three types have non-scalar wire shapes and deliberately opt out of the shared scalar-extraction
helper, each with its own fail-closed parsing rather than widening that helper for three callers:
DateTime (`{ value, timeZoneId }`), MultiSelect (an array of strings), Currency
(`{ amount, currencyCode }`).

Options ownership is a capability signal read off each handler's descriptor rather than an enum
comparison, and exactly two types declare it: Select and MultiSelect. Validator ownership is a single
Text comparison in the definition-time gate.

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
directions. That manifest is what the Entity Types page's drift column compares against (§8.24).

Two catalogs are the frontend's source of truth, both with throwing completeness gates in their tests:
the value-type registry (all 17 names in backend enum order, plus each type's control shape and
whether it takes a placeholder or owns options) and the validator-kind registry (the 13 kinds in enum
order, which take a parameter, and PostalCode's seven countries). The admin picker is generated by
filtering the validator catalog rather than hand-written per kind, so the offered options cannot
silently drift from the backend's gate.

Validator eligibility, by contrast, is **not** in the registry — it is a hard-coded "Text" comparison
in three separate places. That is a small drift risk worth knowing about.

The read-side formatter remains a hand-maintained switch rather than being catalog-driven, a structural
choice carried forward deliberately; a value type present in the catalog with no dispatch branch fails
a real named test rather than falling back silently.

### 12.8 Tests

Roughly 110 backend test files cover this module: one per value-type handler, one per validator preset
group, the registry completeness and dispatch-symmetry gates, every command and query handler, the
restriction resolver, the visibility-rule evaluator/loader/validator, the history classifier, the usage
probe, both exporters, the stable-key slugifier, the option-set entity shape and materialiser, and the
conversion matrix (which walks all 272 type pairs). Several recent areas were additionally
mutation-tested, and the surviving mutants are recorded rather than quietly dropped.

Standing gap: **132 API integration tests fail** with "Docker is either not running or misconfigured".
That figure has been identical across every recent commit and is environmental.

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
| Forbidden (restricted field, platform history) | 403 |
| Everything else, including an uncaught database exception | 500 |

**A 500 from saving a custom-field value is a bug.** Every validator and every handler is written to
fail closed with a 422.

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

### 13.3 Validator failures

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

### 13.4 Definition-time failures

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

### 13.5 Groups, history, usage, export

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

### 13.6 Visibility rules

All refusals are validation errors except the missing-published-version case, which is a conflict. See
§7.2 for the full list with its guards; the messages are:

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
