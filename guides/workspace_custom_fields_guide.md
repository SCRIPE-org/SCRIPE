# Custom Fields

> **Updated 2026-08-11 (Phase 6 close-out).** Custom Fields' 6-phase build-out is now complete.
> It stores real typed values, renders and saves on 14 real screens, supports creating a new field
> definition inline from any of those screens, has its entity-type registry extended to 4 more
> backend modules (Phase 5), and — new this update — every module the `scripe` CLI scaffolds from
> now on gets this wiring automatically, with a matching Studio UI toggle and a correctly symmetric
> removal path. Everything below describes the current, working state — cited against real source,
> not carried forward on trust. One View-dialog bug (custom fields showing empty) was found and
> fixed today; see "Known gaps" for what's still genuinely open.

Administration workspace → **CustomFields** group → route `/custom-fields` (definitions admin
screen — unchanged location). The *value-entry* experience isn't a separate screen: it's a "Custom
Fields" section that now appears automatically inside the create/edit form of every entity-type
screen listed below.

Backend module: `SCRIPE-Backend/src/Modules/CustomFields/`. Frontend module:
`SCRIPE-Frontend/src/modules/custom-fields/`. Core integration point (new):
`SCRIPE-Frontend/src/core/crud/customFieldsExtension.ts`.

## What this is, today, for real

A tenant admin defines a custom field once (e.g. "Nationality", a Text field, targeting
`party.person`). From then on, **every Party People create/edit form automatically shows a
"Nationality" input**, with no code change and no per-screen wiring beyond a single config line the
screen's developer already set. Filling it in and saving actually persists the value, tied to that
specific person record. Opening that person again later shows the value you entered. This is a real,
working, generic capability now — not a description of intent.

On top of that: from *inside* the Party People form (or any of the other 13 screens below), a
permission-gated **"+ Add custom field"** link opens a small dialog to create a brand-new field
definition on the spot — pre-filled with "this form's entity type" — without leaving the form or
losing what you've already typed. The new field appears in the same form immediately, ready to fill
in.

## Where it's live right now — 14 screens

Every screen below has `entityTypeKey` set on its `CrudConfig`, which is the entire integration —
one line, no other code. If a screen isn't in this list, custom fields do not appear on it (yet —
see "Entity types registered but not wired to a screen" below for the next 11 candidates).

| Screen | Entity type key | Module |
|---|---|---|
| Party People | `party.person` | PartyKernel |
| Parties | `party.party` | PartyKernel |
| Party Organizations | `party.organization` | PartyKernel |
| Party Roles | `party.role` | PartyKernel |
| Party Relationships | `party.relationship` | PartyKernel |
| Contact Points | `party.contact-point` | PartyKernel |
| Merge Candidates | `party.merge-candidate` | PartyKernel |
| Staff Members | `hrms.staff-member` | Hrms |
| Employment Records | `hrms.employment-record` | Hrms |
| Staff Assignments | `hrms.staff-assignment` | Hrms |
| Staff Competencies | `hrms.staff-competency` | Hrms |
| Qualifications | `hrms.qualification` | Hrms |
| Certifications | `hrms.certification` | Hrms |
| Staff Availabilities | `hrms.staff-availability` | Hrms |

The 6 OrganizationCore entity types (`organization.legal-entity`, `.business-unit`, `.branch`,
`.site`, `.department`, `.team`) are registered in the backend but have no frontend screen at all
in this codebase yet — not a gap in this feature, there's simply nothing to wire `entityTypeKey`
onto.

## How to define a field (unchanged from before)

Still `/custom-fields`, still the same definitions CRUD screen, still requires
`custom-fields.view`/`.create`/`.update`/`.delete` and the tenant's `CustomFields.Access` edition
feature. Create/edit/deactivate/delete/search all work exactly as previously documented — see
`CustomFieldListView.tsx` for the form fields (entity type, key, labels, value type, options for
Select, required, sort order). Nothing about the definitions screen itself changed.

**What's new:** you don't have to go here first anymore. The inline "+ Add custom field" trigger
(next section) creates the exact same kind of row, from inside the form of the entity type you're
already looking at, with the entity type pre-filled and locked.

## How the inline "+ Add custom field" trigger works

Appears at the end of the "Custom Fields" section on every screen in the 14-screen list, gated
behind the `custom-fields.create` permission (same permission the main definitions screen's create
button already required — nothing new to grant). Clicking it opens a dialog with the same fields as
the main definitions form, minus the entity-type dropdown — that's fixed to whatever screen you're
already on. On save: the dialog closes and the new field appears in the *same, already-open* form,
empty, ready to fill in immediately — you don't need to navigate away or reopen anything.

## How values actually save

**Create:** fill in the entity's own fields plus any custom fields, hit Save. The entity is created
first; its new id is used to save the custom-field values right after, in the same submit action.
**Edit:** the Custom Fields section is pre-filled with whatever was previously saved for that
record. Change a value and save — it's a **full replace**: every active field's current value is
sent, a field you clear is stored as cleared (not deleted — the row for that field/record pair is
kept, just nulled, so history/auditing on it isn't lost), and a field you never touch keeps its
existing value.

## What happens if a save partially fails

If the entity itself saves but the custom-field values fail to save (a permission problem, a
validation problem), the create/edit dialog stays open and the error is shown in it rather than
silently discarding your custom-field input. One honest caveat: on today's standard screens, the
"record created" success toast can still appear a moment before that error shows. Root cause, now
precisely scoped (`useGenericMutations.ts`): the toast fires inside React Query's own `onSuccess`
callback, the instant the entity's own create/update call resolves — before control even returns to
the code that goes on to save custom-field values, so nothing downstream can intercept it. Fixing
this for real means `useGenericMutations`/`useCrudViewModel` gaining a way to defer that toast until
a caller says the whole operation (not just the entity's own save) is done — a real, scoped, but
cross-cutting change, since those two hooks back every CRUD screen in the app, not just the 14 with
custom fields. Not done here on purpose: touching shared mutation infrastructure used by dozens of
unrelated screens deserves its own explicit go-ahead, not a silent side effect of a Custom Fields
pass. If you ever see a success toast immediately followed by a form error message, trust the error
message — the entity saved, the custom field(s) didn't.

## Entity types registered but not wired to a screen yet

The cross-module entity-type registry (the list a custom field's "Entity type" dropdown draws from)
now has **31 keys total** — the original 20 (Organization Core, PartyKernel, HRMS, all live on
screens per the table above) plus 11 more added this round, backend-only, no frontend screen for any
of them yet:

| Module | Entity types | Live on a screen? |
|---|---|---|
| WorkManagement | `workmanagement.work-item` | No |
| FacilityOperations | `facilityoperations.venue-profile`, `.facility`, `.facility-resource-profile` | No |
| ResourceSchedulingBooking | `resourceschedulingbooking.schedulable-resource`, `.reservation`, `.blackout`, `.maintenance-block` | No |
| Identity | `identity.admin`, `.user`, `.tenant` | No |

These 11 are real and fully functional at the backend level — you can already define a custom field
against any of them from `/custom-fields` today, and the value-storage/save API works for them right
now via direct API calls. They just don't show up on a form anywhere yet, because none of those
modules' screens (most of which don't exist in the frontend at all) have `entityTypeKey` set. Adding
that, for any future screen in these modules, is the same one-line change as the 14 screens above —
no new backend work needed.

**Scope decisions on which entities were included**, for when the next module gets this treatment:
researched how enterprise platforms (Salesforce, Dynamics 365) scope customizability and applied the
same test to this codebase — a real business/account record a tenant tracks gets included (even a
security-adjacent one like `Admin`, since custom-field values live in a fully separate table and can
never touch the entity's own sensitive columns); session/token machinery, junction tables,
role/permission *definitions*, audit logs, and platform/billing config are excluded. Full reasoning
and the entity-by-entity list: `reports/SCRIPE_CustomFields_Phase5_Implementation_Plan_2026-08-11.md`.

## New modules get this for free — the CLI/Studio auto-wiring (Phase 6)

Everything above describes today's 20 backend-registered entity types (14 live on a screen, 6
OrganizationCore ones with no screen yet). Phase 6 didn't add more of those — it changed what
happens the *next* time someone scaffolds a module, in `SCRIPE-Dev-Tools`, not this repo.

`scripe new-module Foo --entity Bar` and `scripe new-feature Foo Baz` now **register the new
entity with the entity-type catalog by default** — the generated module ships its own
`FooEntityTypeCatalog.cs`/`FooEntityExistenceChecker.cs`, wired into DI, no manual step. Adding
`entityTypeKey` to that module's frontend screen (the one remaining manual line, per the 14-screen
table above) is the only thing left for a developer to do — the backend half is automatic now.
`--no-custom-fields` opts a module or feature out if it genuinely doesn't need this (matches
`--no-cache`'s polarity, not `--with-webhooks`'s). `scripe remove-feature` correctly un-registers
an entity too — removing the last one deletes the catalog/checker pair cleanly, matching what
`--with-no-entity` already looks like.

The Studio web UI (`scripe-studio`) has a matching "No Custom Fields" toggle on both Create Module
and Add Feature.

This has no effect on any of the 20 entity types listed above — they were all registered by hand,
before this capability existed. It only changes what a *newly scaffolded* module gets automatically.
Full detail: `reports/SCRIPE_CustomFields_Phase6_Implementation_Plan_2026-08-11.md`.

**How this was verified:** real `scripe new-module`/`new-feature` runs against scratch module names
in the actual `SCRIPE-Backend`/`SCRIPE-Frontend` repos, real `dotnet build`/`next build`, full
cleanup — not just template rendering or unit tests. Confirmed working both directions (default and
`--no-custom-fields`), confirmed a second entity correctly appends to an already-generated catalog,
confirmed cleanup left both repos exactly as found. This also surfaced 6 pre-existing bugs in the
base `scripe-cli` generator, unrelated to Custom Fields — the generator's raw output doesn't build
clean today independent of anything in this guide; tracked as its own follow-up, not a Custom Fields
gap.

## How to test it

**Still not done by an agent, on purpose:** live browser click-through. Every phase, including
Phase 6, was verified via real builds (`scripe build backend`/`frontend`, clean throughout),
unit/integration tests, and — for Phase 6 specifically — real CLI generation runs against real
builds. What's never been done is a human (or an agent driving a live browser) actually watching a
custom field render, save, and round-trip on screen. That's this checklist's job — run it for real
before calling this "browser-verified," not just "build-verified."

- [ ] Sign in as a tenant admin. Go to **Party People**, click **Add**.
- [ ] Confirm no "Custom Fields" section appears yet if none are defined for `party.person` — expected, nothing to show.
- [ ] Click **+ Add custom field** (bottom of the form, or wherever the form ends if no custom fields exist yet). Confirm the dialog shows the entity type as fixed context (not an editable dropdown), fill in a Text field (e.g. key `nationality`, label "Nationality"), save.
- [ ] Confirm the dialog closes and a "Nationality" input appears in the *same, still-open* Party People form, empty.
- [ ] Fill in the person's own fields plus "Nationality", save. Confirm the record is created with no error.
- [ ] Open that same person again (edit). Confirm "Nationality" shows the value you entered.
- [ ] Change the value, save, reopen — confirm it updated.
- [ ] Clear the value (empty it out), save, reopen — confirm it's now genuinely empty, not still showing the old value and not erroring.
- [ ] Repeat the "+ Add custom field" flow but with a **Select** type and a couple of options — confirm the Options field only appears for Select, and the new field renders as a dropdown with your options once added.
- [ ] Try the same on at least one Hrms screen (e.g. Staff Members) to confirm it's not Party-specific — same "Custom Fields" section, same inline-add trigger, same save behavior.
- [ ] As a user WITHOUT `custom-fields.create`, confirm the "+ Add custom field" trigger doesn't appear at all (permission gate), while the Custom Fields section itself (rendering/filling in *existing* fields) still works normally.

If any of these don't behave as described, that's a real regression to report — everything above is
what the code is supposed to do, verified by build/unit tests, not yet by a human clicking through it.

## Known gaps and deferred items (accurate as of 2026-08-11, Phase 6 close-out)

None of these block the checklist above — they're either invisible in normal use or affect a case
the checklist doesn't exercise.

- **Success toast can appear before a custom-field save error**, on the create path, for any screen
  whose create flow doesn't override the standard auto-close-on-success behavior (all 14 screens
  above use the standard behavior). Root cause now precisely scoped, real fix requires touching
  shared mutation infrastructure used app-wide — see "What happens if a save partially fails" above
  for the exact mechanism and why it wasn't done as a side effect of this pass.
- **Inline-add dialog's field labels are hardcoded English** ("Key", "Label (EN)", etc., not
  translated) — cosmetic, functional either language.
- WorkManagement's work-item creation permission gap (found during Phase 5, unrelated module) and
  the base `scripe-cli` generator's 6 pre-existing bugs (found during Phase 6's real-execution
  verification, unrelated to Custom Fields entirely) are both tracked as their own follow-ups, not
  gaps in this feature. See `reports/SCRIPE_CustomFields_Phase6_Implementation_Plan_2026-08-11.md`'s
  self-review notes and `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s Phase 6 entry for current
  status on both.

**Fixed since the last version of this doc:** the read-only View dialog used to show custom fields
as empty even when values existed — it was fetching values keyed on the Edit dialog's item id, which
is null (or a different record) whenever View is opened on its own. Fixed by giving the View dialog
its own view-item-keyed fetch (`generic-crud-view.tsx`, commit `0d346944`), with a regression test
proving the fetch now uses the viewed record's real id.

## Technical reference (for the next person modifying this)

**Value entity** (new): `CustomFieldValue`
(`SCRIPE-Backend/src/Modules/CustomFields/CustomFields.Domain/Entities/CustomFieldValue.cs`) — typed
columns (`ValueText`/`ValueNumber`/`ValueBoolean`/`ValueDate`), attached to any record via
`EntityTypeKey` + `OwnerEntityId` (no foreign key — same polymorphic-attachment pattern
`WorkManagement.WorkItem` already used), unique per `(TenantId, EntityTypeKey, OwnerEntityId,
CustomFieldId)`.

**Value API** (new): `CustomFieldValuesController`, base route
`api/v1/custom-fields/values`, `[AdminOnly]` (audience gate — the handlers separately check the
specific entity type's own `.view`/`.update` permission resource, since that's only known at
request time):

| Method | Route | Purpose |
|---|---|---|
| GET | `/{entityTypeKey}` | Active definitions for that entity type, values unset — the create-form shape |
| GET | `/{entityTypeKey}/{ownerId}` | Definitions merged with one record's stored values — the edit-form shape |
| PUT | `/{entityTypeKey}/{ownerId}` | Full-replace save of one record's values |

**Frontend integration** (new): `src/core/crud/customFieldsExtension.ts` defines a small typed
extension-point interface that `GenericCrudView` (the shared component every screen renders through)
depends on, without ever importing the CustomFields module directly — `src/core` doesn't import from
`src/modules/*` anywhere in this codebase, and this capability was built to keep that boundary
intact. The CustomFields module implements the interface and self-registers via a side-effect import
wired into `src/app/layout.tsx`. `CrudConfig.entityTypeKey?: string` is the one thing a screen sets
to opt in.

**Generator/Studio integration** (new, Phase 6, lives in `SCRIPE-Dev-Tools`, a separate repo):
`scripe-cli/templates/backend/module/EntityTypeCatalog.cs.hbs` and
`EntityExistenceChecker.cs.hbs` (module's first entity), three idempotent splice-wirers in
`scripe-cli/src/generators/backend/feature-wirers.ts` (`wireEntityTypeCatalogEntry`,
`wireEntityExistenceCheckerEntry`, `wireEntityTypeRegistryDI` — entity #2+ via `new-feature`),
their un-wire counterparts in `scripe-cli/src/commands/remove-feature-helpers.ts`, and
`entityTypeKey`-emission in `scripe-cli/templates/frontend/{module,feature}/*ListView.tsx.hbs`.
Studio toggles in `scripe-studio/ui/src/app/modules/page.tsx` (Create Module) and
`[name]/page.tsx` (Add Feature).

**Design of record and full history**: `reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md`
(architecture, all phase-by-phase decisions, D1-D8) and the dated implementation-plan reports in the
same `reports/` folder for exactly what each phase built and how it was verified.
