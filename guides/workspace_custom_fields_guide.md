# Custom Fields

> **Updated 2026-08-13 (root-cause fix: the feature was dead in every browser until today).**
> Direct user report ("I can't add its custom field from the webhook add form") led to live
> `playwright` verification instead of another build/test-only pass — and found a real P0, not a
> misunderstanding. **Every single custom-fields consumer in the running app — all 5 screens the
> "live right now" table below claimed were working, and every `GenericCrudView` screen's dynamic
> table columns — was actually dead in the browser.** `getCustomFieldsExtension()` always returned
> `null`, silently, with zero console error and zero failed network request; every "Custom Fields"
> section rendered its empty state ("No custom fields defined yet") unconditionally, whether or not
> real definitions existed. Root cause: `src/app/layout.tsx` is an `async` Server Component. Its
> bare side-effect imports (`import "@modules/auth"`, `"@modules/identity"`, `"@modules/customization"`,
> `"@modules/entitlements"`, `"@/modules/custom-fields/custom-fields/bootstrap"` — 5 total, all
> `"use client"` modules imported only for their module-scope registration side effect, no binding
> used) never reached the client bundle. `registerCustomFieldsExtension()` never ran in the browser.
> Confirmed empirically: created a real `integrations.webhook-subscription` custom-field definition
> via `/custom-fields`, confirmed it still didn't render on the Create Webhook form; added temporary
> `console.log` instrumentation to `customFieldsExtension.tsx`, confirmed `registerCustomFieldsExtension`
> never fired client-side (`window` was never even reached) while `getCustomFieldsExtension()` read
> `null` on every call. **208+ unit tests never caught this** because every test calls
> `registerCustomFieldsExtension(fake)` directly, bypassing the broken `layout.tsx → bootstrap.ts`
> chain entirely — a real, structural blind spot in how this feature was verified across 6 build
> phases and 3 follow-up waves, all of which reported green. **Fix:** moved all 5 imports from
> `layout.tsx` into `AppProvider` (`src/core/providers/app-provider.tsx`) — `AppProvider` is itself
> rendered as JSX from `layout.tsx` (`<AppProvider>{children}</AppProvider>`), so its own import
> graph is unconditionally part of the traced client bundle; a bare side-effect import reached only
> through a Server Component's plain `import` statement is not. Re-verified live after the fix: the
> same webhook definition now renders and is editable on the Create Webhook form, confirmed via
> screenshot. Typecheck clean, 240/240 tests still pass (frontend HEAD `cbd3fa1a`). **This means every
> "live" claim below, for every date before today, was false in a running browser** — correct in
> source, covered by tests, wired through the right extension point, and never actually reachable by
> a real user until this fix landed. The rest of this doc's history is left intact below because the
> code-level narrative (what was wired, in what order, why) is still accurate — only "live" needs the
> asterisk: live *now*, not on any earlier date this doc claimed it.
>
> Same pass also ran a full ground-truth inventory (backend permission resources vs the entity-type
> registry, every frontend CRUD screen vs custom-fields wiring) via 5 parallel audit agents — see
> "Full coverage audit" below for what can never have custom fields and why, what's a confirmed real
> gap, and what's registered but still has zero frontend screen.
>
> **Updated 2026-08-13 (DSR + Webhooks wiring follow-up).** Closes 3 of the 5 "wired but not
> visible yet" gaps the coverage-wave pass below found and explicitly spawned as a follow-up — DSR
> Requests and Webhooks actively wired by this pass, Message Templates found already wired while
> updating this doc (see below). DSR
> Requests and Webhooks both route their real create UI around a bespoke modal (`SubmitDsrModal`,
> `WebhookForm`) instead of `GenericCrudView`'s, so their `entityTypeKey` config line had no effect.
> Both now render a "Custom Fields" section inside that bespoke modal directly, wired through the
> same `customFieldsExtension.tsx` extension point `GenericCrudView` itself uses
> (`useCustomFieldsFormFields`/`saveValues`/`InlineAddTrigger`), with the same "no premature success
> toast" discipline as every other screen — see "How values actually save" below. DSR is
> **create-only, by design**: `useDsrViewModel`'s own `permissions.canUpdate: false` and
> `editFields: undefined` predate this pass and reflect that a submitted DSR moves through a review
> workflow (approve/reject/cancel), never a general edit — Custom Fields follows that same shape
> rather than inventing an edit surface DSR doesn't otherwise have (a future read/edit surface, if
> ever needed, belongs on the DSR detail page, not the Review decision dialog — see "Known gaps").
> Webhooks got both **create and edit** wired in `useWebhookFormViewModel`/`WebhookForm` even though
> Edit is currently unreachable (no Edit action in `WebhooksView`'s `getActions` yet, a pre-existing
> gap this pass didn't add) — cheaper to wire once for the shared modal's two existing modes than to
> special-case create-only, and Edit works immediately the day an Edit action is added, at no extra
> cost. One more finding, not new work but caught while updating this doc: **Message Templates was
> already fully wired** (`TemplateFormView`'s "Custom Fields" tab, `useTemplateFormViewModel`'s
> `customFieldConfigs`/`saveCustomFieldValues`, correct deferred-success ordering, its own
> `*.customfields.test.tsx` coverage) — the coverage-wave table below simply hadn't been updated to
> say so. All three moved to "live" below. Verified via the full frontend test suite
> (`scripe test frontend`, 240/240 green) plus a scoped verbose vitest run isolating all 26 new
> tests (both new custom-fields test files per screen, viewmodel layer and view layer, mirroring
> Message Templates' own two-layer test shape) and `scripe build frontend`. Not yet
> browser-click-through verified — see "How to test it" below, unchanged rule.
>
> **Updated 2026-08-13 (coverage wave).** Prompted by a direct ask: is every integrated-looking
> surface actually integrated, does a platform admin get told their definition will be global, and
> should a custom field ever show up as a table column instead of only inside the form? Honest
> answers, not the happy-path version: 13 registered entity types across 7 modules had no existence
> checker at all (fixed — see "Register 13 entity types" below), and 3 of those 13's permission
> resources were also missing the `.update` action `SaveEntityCustomFieldValuesCommandHandler`
> requires (fixed — see "Fixed since the last version of this doc" below). Of the 11 already-
> registered types that got an `entityTypeKey` attempt this wave, only 6 actually made the Custom
> Fields section appear anywhere — the other 5 route their real create/edit UI around
> `GenericCrudView`'s modal entirely (bespoke dialogs, full-page forms), so the config line is
> correct but currently invisible — see "Wired but not visible yet" below, not glossed over as a
> win. One of those 6 (Users/Identity) wasn't even reachable at first — its Edit action never
> existed at all, a pre-existing gap fixed this wave with the user's explicit go-ahead once flagged.
> The global-definition behavior was correct but silent (fixed — see "Is this tenant-context,
> platform-context, or both?" below); and no, values never appeared as table columns before this
> update — see "Custom fields as table columns" below, a genuinely new capability, not a bug fix.
> This update also caught, and initially only half-fixed, a premature-success-toast bug on 3 of
> those newly-real screens — adding `deferSuccessEffects` wasn't enough because each had its own
> manual toast call bypassing it entirely; see "Fixed since the last version of this doc" below for
> the real fix, found by checking the claim rather than trusting the first pass.
>
> **Updated 2026-08-13 (Tenant Plans / Tenant Feature Definitions closure).** Closes 2 of the
> "wired but not visible" gaps the coverage wave above found: Tenant Plans and Tenant Feature
> Definitions both route Create/Edit around `GenericCrudView`'s modal entirely (a wizard and a
> full-page form, respectively), so their already-correct `entityTypeKey` config had nowhere to
> render. Rather than force either onto the modal, each full-page form now grows its own Custom
> Fields section wired straight to the same extension point (`useCustomFieldsFormFields` /
> `getCustomFieldsExtension()?.saveValues`) `GenericCrudView` itself uses — see "Live via a
> full-page section" below, not the 20-screen modal table. Same idea as `deferSuccessEffects`,
> hand-rolled per form since neither goes through `useCrudViewModel`: the entity save and the
> custom-field save are sequenced explicitly, and a custom-field save failure keeps the form open
> with an error instead of navigating away behind a false success toast. DSR Requests, Webhooks,
> and Message Templates remain open — see the trimmed table below.
>
> **Updated 2026-08-12 (admin-context bug hunt).** Custom Fields' 6-phase build-out is complete.
> This update fixes two real bugs found by testing as Super Admin (no tenant context): (1) creating
> a definition with no tenant context always 422'd with a misleading quota error instead of creating
> a GLOBAL definition, which is an existing, deliberate capability — see "Is this tenant-context,
> platform-context, or both?" below; (2) Super Admin could see and reach tenant-only business modules
> (Staff Management, Parties) without ever drilling into a tenant — a `SCRIPE-Backend` navigation/menu
> fix, not Custom Fields' own code, but found via this feature. Everything below describes the
> current, working state — cited against real source, not carried forward on trust. See "Known gaps"
> for what's still genuinely open.

Administration workspace → **CustomFields** group → route `/custom-fields` (definitions admin
screen — unchanged location). The *value-entry* experience isn't a separate screen: it's a "Custom
Fields" section that now appears automatically inside the create/edit form of every entity-type
screen listed below — and, for a screen whose table has room, the same values can now also render
as sortable-looking table columns (see "Custom fields as table columns" below).

Backend module: `SCRIPE-Backend/src/Modules/CustomFields/`. Frontend module:
`SCRIPE-Frontend/src/modules/custom-fields/`. Core integration point:
`SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx` (renamed from `.ts` this wave — it now
exports a React hook, `useCustomFieldColumns`, alongside its original plain functions/types).

## What this is, today, for real

A tenant admin defines a custom field once (e.g. "Nationality", a Text field, targeting
`party.person`). From then on, **every Party People create/edit form automatically shows a
"Nationality" input**, with no code change and no per-screen wiring beyond a single config line the
screen's developer already set. Filling it in and saving actually persists the value, tied to that
specific person record. Opening that person again later shows the value you entered. This is a real,
working, generic capability now — not a description of intent.

On top of that: from *inside* the Party People form (or any of the other 22 screens below), a
permission-gated **"+ Add custom field"** link opens a small dialog to create a brand-new field
definition on the spot — pre-filled with "this form's entity type" — without leaving the form or
losing what you've already typed. The new field appears in the same form immediately, ready to fill
in.

## Is this tenant-context, platform-context, or both?

**Both, by design — but the two paths mean different things.**

- **Tenant admin (or a platform admin who has drilled into/is impersonating a tenant):** creates a
  **tenant-scoped** definition (`TenantId` = that tenant). Gated by
  `CustomFields.Fields.MaxPerTenant`, a real per-tenant quota resolved from the tenant's
  subscription plan (Free edition ships `0` — i.e. the feature is plan-gated, not free by default).
- **Platform/system principal (Super Admin, genuinely no tenant selected):** creates a **GLOBAL**
  definition (`TenantId = null`), inherited by every tenant. This was already a deliberate,
  documented capability before this fix — `UpdateCustomFieldCommandHandler`/
  `DeleteCustomFieldCommandHandler` both have "system principals may manage global definitions"
  ownership-guard comments — but `CreateCustomFieldCommandHandler` never actually implemented it:
  it coalesced `null` `TenantId` to `Guid.Empty`, resolved the per-tenant quota for that fake
  tenant, fell through to the feature's hardcoded default value of `"0"`, and rejected every
  no-tenant create with "Maximum custom fields limit reached (0)." Fixed: the quota check is now
  skipped entirely when there's no tenant — a global definition doesn't consume any one tenant's
  quota, so it isn't unbounded-in-a-bad-way, it's just a different resource with no quota concept
  applied to it (same as Update/Delete's existing authority).
- **A Super Admin can also force Global explicitly, even from inside a tenant's context**, since
  2026-08-14 (`SCRIPE-Backend` commit `c1555890`). `CreateCustomFieldCommand`/`CreateCustomFieldRequest`
  carry an `IsGlobal` flag (default `false` — every pre-existing caller keeps the ambient behavior
  above unchanged). `CreateCustomFieldCommandHandler` re-checks `_currentUser.IsSuperAdmin`
  independently before honoring it — `Forbidden` otherwise, regardless of what the client sends, since
  a tenant principal could otherwise set `IsGlobal: true` on a raw API call and leak a definition into
  every other tenant. When honored, `TenantId` resolves to `null` and the quota check is skipped, same
  as the ambient no-tenant path. Both create forms expose this as a "Global (all tenants)" switch,
  visible only to a Super Admin, disabled+on in pure platform context (nothing to choose — see below)
  and enabled+off by default when drilled into a tenant (opt-in, not opt-out).
- **`identity.tenant` is NOT a valid entity type**, tenant or platform — platform/identity
  infrastructure (the tenant row itself), fails the design doc's own D7 exclusion test the same way
  `Entitlements.Edition`/`Feature` already do. **`identity.admin` WAS excluded on the same logic,
  but that exclusion was reversed 2026-08-14** — `Admin` is a real, distinct entity from `User`
  (own table, same credential surface), passes every structural test, and has a full CRUD screen
  (`AdminsView.tsx`, now wired). The "platform infrastructure" rationale didn't survive being
  checked against `identity.user`, which carries identical infrastructure and was never excluded.
  See `IdentityEntityTypeCatalog.cs`'s own comment for the full reasoning. `identity.user` itself
  was always untouched — it's a plausible legitimate case (a tenant's own end users)
  and nothing found it to be a problem.
- **The definitions screen itself now tells a Super Admin when they're about to go global.** Before
  this wave, the form gave no hint that submitting from platform context (no tenant selected)
  produces a definition every tenant inherits — someone could create what they thought was a normal
  field and not realize its actual blast radius until later. `CustomFieldListView.tsx` now shows an
  info banner above the list ("this definition will be global") whenever `isSuperAdmin &&
  !isInTenantWorld`, reusing the existing `Alert` component and `usePermissions`/`useTenantContext`
  — no new UI primitive, no behavior change, purely a "you should know this before you click
  Create" signal. As of 2026-08-14 the Global switch inside the create form itself (see above)
  carries the same message via its own `description` text, so the banner and the switch now say the
  same thing in two places rather than the banner being the only signal — left as-is rather than
  removed, since the banner is visible on the list page even before "Add" is clicked, and the switch
  covers the moment the form is actually open (the banner sits behind the modal once it opens, easy
  to miss).

**Whether the definitions screen (Administration → CustomFields) itself should be reachable by a
no-tenant Super Admin was never in question** — it's an Admin-type workspace (not Module-type), so
it was never behind the tenant-context lock described below, and that's correct: it's exactly where
a platform principal creates a global definition.

## Where it's live right now — 23 screens

Every screen below has `entityTypeKey` set on its `CrudConfig` AND actually routes its create
and/or edit through the one place its Custom Fields section renders — `GenericCrudView`'s own modal
for most of these, or (DSR Requests, Webhooks, Message Templates) a bespoke modal/full-page form
wired directly against the same `customFieldsExtension.tsx` extension point, since those three never
route through that modal at all. That combination, not just the config line, is what "live" means in
this table. If a screen isn't in this list, that doesn't necessarily mean nothing renders — see "Live
via a full-page section" right after the next table for 2 more screens that render Custom Fields
their own way, "Entity types registered but not wired to a screen" below for backend-only
candidates, and "Wired but not visible yet" right after this table for screens that have
`entityTypeKey` set but render nothing at all yet.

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
| Users (Identity/Admins) | `identity.user` | Identity |
| API Keys (create only — see note) | `integrations.api-key` | Integrations |
| User Subscriptions | `entitlements.user-subscription` | Entitlements |
| Venue Profile | `facilityoperations.venue-profile` | FacilityOperations |
| Facility | `facilityoperations.facility` | FacilityOperations |
| Work Item | `workmanagement.work-item` | WorkManagement |
| Data Subject Requests (create only — see note) | `compliance.dsr` | Compliance |
| Webhooks (create + edit — see note) | `integrations.webhook-subscription` | Integrations |
| Message Templates | `communication.message-template` | Communication |

**API Keys note:** Create goes through the modal (real, live), but there is no Edit action in the
screen's `getActions` at all (only View-details and Revoke) — `update` in the viewmodel is an unused
stub. Not a Custom Fields gap; API keys are the kind of record you revoke and re-create, not edit.

**Users note:** originally had no Edit action at all — `editFields` was fully configured in the
viewmodel and the screen's own doc comment claimed Edit was supported, but no button ever called
`openEditModal`, so it was dead code. Root cause: the screen's `getActions` comment wrongly assumed
`GenericCrudView` provides a built-in Edit/Delete for free — it doesn't, every screen supplies its
own. Fixed by adding a real Edit action; Custom Fields is live here now, same as any other screen.

**DSR note:** Create goes through `SubmitDsrModal` (a bespoke dialog, not `GenericCrudView`'s modal),
which now renders its own "Custom Fields" section wired straight to `useCustomFieldsFormFields`/
`getCustomFieldsExtension()?.saveValues`/`InlineAddTrigger` — same extension point, called from a
different place. There is no Edit action and no `editFields` — deliberate, not a gap:
`useDsrViewModel`'s `permissions.canUpdate: false` predates this pass. A submitted DSR moves through
Review (approve/reject) and Cancel, neither of which edits the request's own fields, custom or
otherwise; a future read/edit surface for DSR custom fields, if ever needed, belongs on the DSR
detail page, not the Review decision dialog.

**Webhooks note:** Create goes through `WebhookForm` (a bespoke dialog), same extension-point wiring
as DSR above. Edit is wired the same way inside the same component/viewmodel (mirrors create, keyed
by the webhook's id instead of unset) but is currently unreachable — `WebhooksView`'s `getActions`
has no Edit action yet (only View/Toggle-status/Delete), a pre-existing gap this pass didn't add.
Not a Custom Fields gap; wiring both of the modal's existing modes cost nothing extra over wiring
create alone.

## Wired but not visible yet

Empty as of this pass. DSR Requests and Webhooks (wired this pass) and Message Templates (found
already wired while updating this doc — see the top banner) were the last 3 occupying this state;
Tenant Plans and Tenant Feature Definitions closed the same day via their own full-page sections (see
"Live via a full-page section" below). If a future screen gets `entityTypeKey` set but routes its
create/edit around `GenericCrudView`'s modal without growing its own Custom Fields section (the way
DSR/Webhooks/Message Templates/Tenant Plans/Tenant Feature Definitions all now do), it lands back
here until closed.

## Live via a full-page section (not the modal) — 2 screens

Tenant Plans and Tenant Feature Definitions were in the "wired but not visible" table above until
this pass — both route Create/Edit around `GenericCrudView`'s modal (a 3-step wizard for plans, a
single shared form for feature definitions), so the modal's own Custom Fields wiring never had
anywhere to mount. Instead of forcing either screen onto the modal, each full-page form grows its
own Custom Fields section, calling the exact same extension point `GenericCrudView` calls internally
— `useCustomFieldsFormFields(entityTypeKey, ownerId)` to fetch, `getCustomFieldsExtension()?.saveValues(...)`
to persist — so there is no second implementation of the fetch/save logic anywhere, only a second
place it's called from.

| Screen | Entity type key | Where the section lives |
|---|---|---|
| Tenant Plans | `entitlements.tenant-plan` | 4th wizard step ("Custom Fields", between Billing and Review) — `TenantPlanStepCustomFields.tsx`, shared by both `TenantPlanWizardView` (create) and `TenantPlanEditWizardView` (edit). |
| Tenant Feature Definitions | `entitlements.tenant-feature-definition` | 5th Card section on the single shared `FeatureDefinitionFormView.tsx` (handles create/edit/view-only via props), right after the Status section. |

Same premature-success-toast risk the modal path already fixed with `deferSuccessEffects` applies
here — neither form goes through `useCrudViewModel`, so each hand-rolls the same sequencing: the
entity mutation resolves first (its id is the custom-field save's `ownerId` — captured directly off
the create mutation's own resolved value, since neither repository call returns a `{ id }` object
the way `GenericCrudView` expects), then the custom-field save runs, and only once *both* succeed
does the success toast fire and the screen navigate away. A custom-field save failure after a
successful entity save keeps the user on the form with an error toast instead of a silent partial
save.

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

Appears at the end of the "Custom Fields" section on every screen in the 23-screen list, gated
behind the `custom-fields.create` permission (same permission the main definitions screen's create
button already required — nothing new to grant). Clicking it opens a dialog with the same fields as
the main definitions form, minus the entity-type dropdown — that's fixed to whatever screen you're
already on, shown as the screen's own real name ("Party People"), not the raw entity-type key
("party.person"). On save: the dialog closes and the new field appears in the *same, already-open*
form, empty, ready to fill in immediately — you don't need to navigate away or reopen anything.
Fully bilingual — every label in this dialog (including the trigger button and dialog title) reuses
the same `customField.*` translation keys the main `/custom-fields` definitions screen already
ships, not separately-hardcoded English.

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
validation problem), the create/edit dialog stays open and the error is shown in it — no success
toast, no premature close. **Fixed** (previously a known gap, documented as "root cause scoped, not
fixed" in an earlier version of this doc — since resolved).

Root cause was in shared infrastructure, not this feature's own code: `useGenericMutations.ts`
fires its success toast inside React Query's own `onSuccess` callback, the instant the entity's own
create/update call resolves — before control even returns to the code that goes on to save
custom-field values. `useCrudViewModel.ts`'s auto-close behaved the same way. Fix: both hooks gained
an opt-in `deferSuccessEffects`/`deferSuccessToast` option — when set, neither the toast nor the
modal-close fires automatically; the caller (`GenericCrudView`, for any screen with `entityTypeKey`
set) explicitly calls `viewModel.confirmCreateSuccess()` / `confirmUpdateSuccess()` once the *whole*
operation, including the custom-field save, has actually succeeded. Of the 23 screens in the "live
right now" table, 20 pass `{ deferSuccessEffects: true }` as `useCrudViewModel`'s third argument
(the original 14, plus API Keys/User Subscriptions/Venue Profile/Facility/Work Item/Users added the
coverage wave) — DSR Requests, Webhooks, and Message Templates hand-roll the equivalent sequencing
themselves instead, the same way Tenant Plans and Tenant Feature Definitions do (see "Live via a
full-page section" above), since none of the five goes through `useCrudViewModel` at all. Nothing is
currently wired-but-not-visible — see the empty "Wired but not visible yet" section above.

**This option only gates `useGenericMutations`' own generic auto-toast — not a manual `success()`
call a screen's own `create`/`update` callback fires directly.** Discovered after first shipping
`deferSuccessEffects` on Users/User Subscriptions/API Keys: all 3 had a manual `success({title,
description})` call with screen-specific copy, baked directly into their `create`/`update`
callbacks, firing the instant the entity's own save resolved — completely bypassing the defer
mechanism, which only holds back a *separate*, generic toast. Adding `deferSuccessEffects: true`
alone did not close the gap for these 3; the manual calls had to be removed too, falling back to the
generic toast text once `confirmCreateSuccess`/`confirmUpdateSuccess` actually fires it. (API Keys'
`setGeneratedKey` call — the one-time plaintext-secret reveal — is untouched and still fires
immediately; that one genuinely should be unconditional, since the secret is real and can never be
shown again regardless of what a later custom-field save does.) Venue Profile, Facility, and Work
Item never had this second problem — their `create`/`update` callbacks never called `success()`
directly, so the plain `deferSuccessEffects: true` addition was correct and sufficient for those 3
from the start.

Every other screen in the app is unaffected by any of this — the option defaults to off, so a screen
that never touches it gets byte-identical behavior to before. Covered by
tests at both layers: `useGenericMutations.deferSuccessToast.test.tsx` (the deferral mechanism
itself) and `generic-crud-view.customfields.test.tsx` (the create/edit success and failure paths,
including a positive assertion that `confirmCreateSuccess`/`confirmUpdateSuccess` fire only after a
real save, never after a failure).

## Custom fields as table columns

New this wave. Before, a custom field's value was only ever visible inside the create/edit/view
modal — never in the table itself, so scanning or comparing a value across rows meant opening every
row one at a time. Any screen in the 23-screen "live right now" list now also renders its active
custom fields as extra table columns, appended after the screen's own statically-defined columns,
automatically — no config beyond the same `entityTypeKey` line.

**How it fetches:** `GenericCrudView` derives the current page's row ids and calls a new
`useCustomFieldColumns(entityTypeKey, ownerIds)` hook, which hits a new bulk endpoint
(`POST /api/v1/custom-fields/values/{entityTypeKey}/bulk`, body `{ ownerIds: string[] }`, capped at
100 ids) instead of firing one request per row. The bulk handler reuses the exact same three-gate
security model as the original single-owner endpoint: the entity type must be registered, the caller
must hold the resource's permission, and every id must resolve through that module's existence
checker — nothing about the security boundary changed to make this possible, only the shape of one
request.

**Why not just `key: fieldKey` on the column:** `GenericCrudView`'s `Column<T>` type constrains
`key` to `keyof T`, which a custom field — defined at runtime, not in the entity's TypeScript type —
can't satisfy. Dynamic columns use an `as keyof any` cast and a `render` function that closes over
the separately-fetched values map, keyed by the field's own id, rather than ever reading `row[key]`.

**Type-specific rendering:** Boolean values render as Yes/No text, dates go through the same
`formatUtc` helper the rest of the app's date columns already use, everything else (Text, Number,
Select) renders as its raw string value. A field with no value for a given row renders as `—`, not
a blank cell.

**Value type wire format:** `CustomFieldValueType` serializes as its string name (`"Text"`,
`"Number"`, `"Boolean"`, `"Date"`, `"Select"`) — the backend's global `JsonStringEnumConverter`
setting applies here too, matching the single-owner endpoint's existing convention. The frontend
column-rendering type is a string-literal union, not a numeric enum.

## Entity types registered but not wired to a screen yet

The cross-module entity-type registry (the list a custom field's "Entity type" dropdown draws from)
has **42 keys total**: 20 original (Organization Core, PartyKernel, HRMS) + 9 surviving from Phase 5
(2 of the original 11 were later removed — see `identity.admin`/`.tenant` above) + 13 added this
wave (Entitlements 4, Communication 1, Compliance 2, Integrations 2, Media 2, Marketplace 1,
Plugins 1). Of those 42: 23 are live on a screen (20 via `GenericCrudView`'s modal, 3 — DSR, Webhooks,
Message Templates — via their own bespoke modal/page), 2 more are live via their own full-page
section (Tenant Plans, Tenant Feature Definitions), none currently have `entityTypeKey` set with no
visible effect (see the empty "Wired but not visible yet" above), 6 are OrganizationCore types with
no frontend screen at all (below), and these **11 have no frontend attempt of any kind** — no screen,
no `entityTypeKey`, nothing:

| Module | Entity types | Live on a screen? |
|---|---|---|
| FacilityOperations | `facilityoperations.facility-resource-profile` | No |
| ResourceSchedulingBooking | `resourceschedulingbooking.schedulable-resource`, `.reservation`, `.blackout`, `.maintenance-block` | No |
| Entitlements | `entitlements.tenant-payment-gateway` | No |
| Compliance | `compliance.retention-policy` | No |
| Media | `media.medias`, `.file` | No |
| Marketplace | `marketplace.developer-profile` | No |
| Plugins | `plugins.installation` | No |

These 11 are real and fully functional at the backend level — you can already define a custom field
against any of them from `/custom-fields` today, and the value-storage/save API works for them right
now via direct API calls. They just don't show up on a form anywhere yet, because none of those
modules' screens (several of which don't exist in the frontend at all — Media in particular is a
file-library UI, not a `GenericCrudView` screen, so it may need a different integration shape
entirely, not just an `entityTypeKey` line) have `entityTypeKey` set. Adding that, for any future
`GenericCrudView`-based screen in these modules, is the same one-line change as the 23 screens
above — no new backend work needed.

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
`entityTypeKey` to that module's frontend screen (the one remaining manual line, per the 23-screen
table above) is the only thing left for a developer to do — the backend half is automatic now.
`--no-custom-fields` opts a module or feature out if it genuinely doesn't need this (matches
`--no-cache`'s polarity, not `--with-webhooks`'s). `scripe remove-feature` correctly un-registers
an entity too — removing the last one deletes the catalog/checker pair cleanly, matching what
`--with-no-entity` already looks like.

The Studio web UI (`scripe-studio`) has a matching "No Custom Fields" toggle on both Create Module
and Add Feature.

This has no effect on any of the 42 entity types listed above — they were all registered by hand,
before this capability existed (or, for this wave's 13, following the hand-registration pattern the
capability wasn't retrofitted onto). It only changes what a *newly scaffolded* module gets automatically.
Full detail: `reports/SCRIPE_CustomFields_Phase6_Implementation_Plan_2026-08-11.md`.

**How this was verified:** real `scripe new-module`/`new-feature` runs against scratch module names
in the actual `SCRIPE-Backend`/`SCRIPE-Frontend` repos, real `dotnet build`/`next build`, full
cleanup — not just template rendering or unit tests. Confirmed working both directions (default and
`--no-custom-fields`), confirmed a second entity correctly appends to an already-generated catalog,
confirmed cleanup left both repos exactly as found. This also surfaced 6 pre-existing bugs in the
base `scripe-cli` generator, unrelated to Custom Fields — the generator's raw output doesn't build
clean today independent of anything in this guide; tracked as its own follow-up, not a Custom Fields
gap.

## Full coverage audit (2026-08-13) — what can never have custom fields, and what genuinely can but doesn't yet

A 5-agent parallel audit cross-referenced every backend `*PermissionProvider.cs` (111 distinct
resources across 17 modules) against the 42-key entity-type registry, and every frontend screen
(42 `GenericCrudView` screens + 28 hand-rolled forms) against custom-fields wiring status. Full raw
output: ask for the `custom-fields-full-inventory` workflow run, or see
`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s entry for this date.

**Structurally excluded — never registered, by design, not an oversight** (grouped, not
entity-by-entity — see the workflow output for the full per-resource list): the permission/role
model itself (circular); audit/log/generated-output records (emails, notifications, analytics
events, compliance reports/consent, recycle bin); immutable financial records (invoices,
transactions, commissions, billing, payouts); singleton/value-object config (security, system,
tenant settings, marketplace settings — one blob per scope, not a collection custom fields can
attach *instances* to); dashboards/reporting views; platform-level infrastructure not tenant-owned
(editions, features, `payment_gateways`, `tenants` itself); technical connection/credential state
(Stripe Connect, identity providers, OAuth apps); the `custom-fields` permission itself (a
definition can't carry custom fields without infinite regress); the entire **CatalogPricing**
module (its permissions are capability-shaped — `apply-discount-tax`, `calculate-quote` — not
entity nouns, so nothing there maps to a registrable entity; flagged as an open question, not a
verdict, since real entities like a CatalogItem or PriceBookVersion may exist underneath and just
aren't exposed as permission resources); `booking-holds` (ephemeral pre-reservation state); a
user's own `profile` view of their own `identity.user` record.

**Confirmed real gaps — now registered** (real CRUD screen exists, no structural exclusion
applies): `user_groups` → `identity.user-group`, `themes` → `identity.theme`,
`compliance_data_inventory` → `compliance.data-inventory`, `plugins_definition` →
`plugins.definition`, `leads` → `entitlements.lead`, `onboarding_questions` →
`entitlements.onboarding-question`, `onboarding_rules` → `entitlements.onboarding-rule`.
Registry total after this pass was **49 keys**. Backend commit `0af78a44` — see the ledger for the
real, unrelated bug this registration pass found and fixed as a side effect (`themes`' entire
permission block was commented out, breaking theme create/update/delete for everyone).

**Second pass, same day (2026-08-14) — the "undecided" 15 resolved via evidence, not guessing.**
A follow-up investigation read the actual backing domain entity + EF config for all 15 previously-
undecided resources (not the permission name alone) against the same test: real persisted entity,
multi-instance per tenant, tenant-owned, user-authored. 13 resolved cleanly; 2 were genuine judgment
calls, both confirmed with the user: `identity.admin` (see above) and `marketplace.applisting`
(no `TenantId` column — owned indirectly via `DeveloperProfileId` — registered anyway, accepting
that a custom-field value gets stamped with whoever's writing rather than the listing's own tenant,
a real edge case the current model wasn't built for but was judged acceptable rather than blocking).
Registered: `identity.admin`, `marketplace.applisting`, `marketplace.app-review`,
`entitlements.tenant-plan-promotion`, `resourceschedulingbooking.availability-calendar`,
`resourceschedulingbooking.availability-exception`. **Registry total: 55 keys.** Backend commit
`0726dead`. Also fixed in the same pass: `menus`' permission block was commented out (same bug
class as `themes`, found while investigating `admins`); `appreviews.update` and
`reservations.update` were both missing entirely — the second is a pre-existing gap from an
earlier phase, unrelated to today, only caught once `EntityExistenceRegistryCompletenessTests`
started checking that specific invariant.

Every registered entity type now also carries a `hasFrontendScreen` flag (`IEntityTypeRegistry`,
commit `0726dead`) — `false` on the 17 that have no screen. The `/custom-fields` definitions
picker uses it to sort screen-backed entities first, label the rest "API only — no screen yet,"
and show a standing note that a definition against one of them saves correctly but renders
nowhere yet. Not a per-selection popup — `GenericForm` has no primitive for reactive text tied to
another field's live value — a static note plus the per-option label suffix, together.

**New this pass: placeholder text.** `CustomField` gained `PlaceholderEn`/`PlaceholderAr`
(migration `AddCustomFieldPlaceholders`, all 3 providers), threaded through the full read path
into `mapValueToFieldConfig` — the one place that feeds all 28 wired screens — so every consumer
picked it up from a single change. The 8 hand-rolled Custom Fields sections (Webhooks, DSR,
Templates, Tenant Plan, Tenant Feature Definition, Plugin Definitions, Leads, Themes) each needed
one line added to actually render it. Frontend commit `db423c65`.

**4 more quick-fix screens wired the same day**: User Groups, Data Inventory, Onboarding
Questions, Recommendation Rules each already had a full `GenericCrudView` form and a backend
registration — only the `entityTypeKey` line was missing. Frontend commit `70672334`. `AdminsView`
also gained it as part of the `identity.admin` registration above.

**Operationally not live yet, on the currently-running dev instance — read before testing any of
this.** `PermissionSeeder` only syncs new/changed permission rows into the database once, at
process boot. This session's backend has been running under `dotnet watch` continuously since
before this pass started and never restarted (Hot Reload patched the compiled behavior, but never
re-ran the boot-time seeder). Confirmed live: a fresh SuperAdmin login's own permission list is
missing `tenant_payment_gateways.update`, `compliance_dsr.update`, `compliance_retention.update`,
and `plugins_installed.update` — all four are correct in source (fixed by TP1/CF15 earlier this
session) but not yet in the database anyone is actually being checked against. The same will be
true of every permission this pass's `0af78a44` just added, including the `themes` fix, until the
backend process is restarted (or explicitly reseeded). Not a code defect — restart it and this
resolves itself the same way any boot-time seeder does.

**Registered in the backend, zero frontend screen of any kind** (not a custom-fields gap — there's
nothing to attach `entityTypeKey` to): all 6 OrganizationCore types (no OrganizationCore frontend
exists at all yet), `plugins.installation`, `marketplace.developer-profile`, `media.medias`,
`media.file`, `entitlements.tenant-payment-gateway`, `compliance.retention-policy`, and 3 of the 4
ResourceSchedulingBooking types (`.reservation`, `.blackout`, `.maintenance-block` — the 4th,
`.schedulable-resource`, has a real bespoke screen, `ResourceBuilderView.tsx`, just not a
`GenericCrudView` one, so it wasn't caught by the CRUD-screen sweep and needs its own
hand-rolled-form wiring the way DSR/Webhooks did).

**Flagged, not confidently bucketed either way** (real per the permission name, no frontend screen
either way, so no independent signal): `bundles`, `tenant_plan_promotions`, `applistings`,
`appsubmissions`, `menus`, `signup_content`, generic `integrations`. Also two frontend-only
anomalies with no matching backend permission resource at all — `CategoryFormDialog.tsx`
(marketplace categories) and `EditionCategoriesView.tsx` (edition categories) — either the
permission list is incomplete for these sub-resources or they inherit a parent resource's
permission; needs a direct look before registering or excluding either one.

**Hand-rolled forms with a real create/edit surface, now wired** (same `getCustomFieldsExtension()`
pattern DSR/Webhooks/Templates/Tenant-Plans use): `DefinitionFormDialog.tsx` (`plugins.definition`,
via `DefinitionFormCustomFieldsSection.tsx`), `CreateLeadDialog.tsx` (`entitlements.lead`, via
`CreateLeadCustomFieldsSection.tsx`), `SaveAsThemeModal.tsx` (`identity.theme`, wired inline through
`useStudioViewModel.ts` rather than a separate section component). Frontend commit `7e7bf108`.
Leads and plugin definitions each have `*.customfields.test.tsx` coverage; themes doesn't — its
viewmodel (`useStudioViewModel.ts`) is large enough that mocking its full surface for a hook-level
test wasn't proportionate, `tsc`/build are clean, and it needs a live click-through re-check the
same way Webhooks got one, once the backend has actually restarted and reseeded (see the
operational note above — `identity.theme`'s permissions aren't live in the database yet either).
`MenuFormDialog.tsx` (menus) and `WelcomeContentForm.tsx`
(signup_content) map to the "flagged, not confident" resources above — hold until those are
resolved, don't wire speculatively. `EditionWizardView.tsx`/`EditionEditWizardView.tsx`,
`CreateTenantView.tsx`, and `TenantSettingsEditDialog.tsx` are **not gaps** — `editions` and
`tenants`/`tenant_settings` are structurally excluded per the list above.

## How to test it

**Partially done now, first time, 2026-08-13:** live browser click-through via `playwright`,
triggered by a direct user report rather than proactively. What was actually verified live: logged
in as both Super Admin and a real tenant admin, created a real custom-field definition for
`integrations.webhook-subscription` from `/custom-fields`, confirmed it rendered on the Create
Webhook form, diagnosed and fixed the root-cause registration bug (top banner), re-verified the
same field rendering after the fix. **Not yet click-through-verified**: any of the other 4 "live"
screens (DSR, Templates, Tenant Plans, Tenant Feature Definitions — should now work, same shared
fix, but not individually confirmed the way Webhooks was), the full save/edit/clear/reopen round
trip below, Select-type fields, the inline "+ Add custom field" trigger, permission gating, and
every `GenericCrudView` screen's dynamic table columns. Run the rest of this checklist for real
before extending "live-verified" past Webhooks specifically.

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

## Standing open items, as of 2026-08-14 (most current — read this one first)

- **`entitlements.tenant-plan-promotion` is registered on the backend but not wired.** A real
  screen exists — `PromotionsTab.tsx` — but it's hand-rolled (own dialogs, own state), not
  `GenericCrudView`, so it needs the same shape of work Webhooks/DSR/Leads got, not a one-line
  `entityTypeKey` addition. Explicitly not attempted this pass rather than rushed.
- **`marketplace.applisting`/`marketplace.app-review` have no frontend form at all** — both
  screens (`AppListingsView.tsx`, `ReviewsView.tsx`) are confirmed read-only browse/list views,
  no create or edit surface exists yet for either. Correctly flagged `hasFrontendScreen: false`.
- **Backend restart still required.** Every permission/registration change from this whole
  2026-08-13→14 arc (root-cause fix, 13 new entity types across two passes, `themes`/`menus`
  permission fixes, `appreviews`/`reservations`/`tenant_payment_gateways`/3-others `.update` fixes)
  needs the backend process to actually restart before any of it is live — the permission seeder
  only runs at boot. Check the ledger's most recent entry for current backend HEAD/process state
  before assuming this is resolved.
- **Live click-through is still Webhooks-only.** Every other screen — including the 4 new
  quick-fix wirings, `AdminsView`, and the new placeholder feature on all 8 hand-rolled sections —
  is build/test-verified, not yet individually confirmed in a real browser.
- Themes' custom-fields path still has no automated test (see the guide's earlier note on why —
  `useStudioViewModel`'s surface was judged too large to proportionately mock for one addition).

## Known gaps and deferred items (accurate as of 2026-08-13, coverage wave)

- **No screens currently have `entityTypeKey` set with no visible Custom Fields section** — see the
  now-empty "Wired but not visible yet" above. DSR Requests and Webhooks (this pass), Message
  Templates (found already closed while updating this doc), and Tenant Plans/Tenant Feature
  Definitions (closed the same day via their own full-page sections) were the last 5 occupying that
  state.
- **11 entity types have no frontend screen attempt at all** — see "Entity types registered but not
  wired to a screen yet" above. Real and functional at the backend/API level today.
- Everything else genuinely open at this point is in a **different module or a different repo
  entirely** — nothing else left outstanding in Custom Fields' own code:
- WorkManagement's work-item creation permission gap (found during Phase 5, unrelated module) and
  the base `scripe-cli` generator's 6 pre-existing bugs (found during Phase 6's real-execution
  verification, unrelated to Custom Fields entirely) are both tracked as their own follow-ups. See
  `reports/SCRIPE_CustomFields_Phase6_Implementation_Plan_2026-08-11.md`'s self-review notes and
  `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s Phase 6 entry for current status on both.
- A code review of the 2026-08-12 tenant-context fix (below) found one more Module-type workspace
  (`OrganizationCore`) seeded with the same `ContextScope.Both` anomaly HRMS/PartyKernel had — fixed
  in the same round (not currently exploitable; that module has no frontend yet and ships
  feature-flagged off). The review also flagged real but non-urgent test-coverage gaps (a couple of
  gate paths verified correct by hand but not yet covered by an automated test) — tracked as
  `task_237e014b`, not yet started.
- Live browser click-through still hasn't been done by anyone — see "How to test it" above. Nothing
  here is claimed to be more than build/test-verified.

**Fixed since the last version of this doc:**
- **The entire feature was dead in the browser, in every environment, since it was first built —
  root cause and fix in the top banner above.** `layout.tsx`'s bare side-effect imports of
  `"use client"` registration modules (auth, identity, customization, entitlements, custom-fields)
  never reached the client bundle; moved into `AppProvider` instead, which is guaranteed to. Found
  by live `playwright` testing after a direct user report, not by any build or test run — nothing
  in this doc's "verified via build/tests" claims before today's date actually caught it.
- **DSR Requests and Webhooks closed from the "wired but not visible" list.** Both previously had
  `entityTypeKey` set with zero visible effect — bespoke modals (`SubmitDsrModal`, `WebhookForm`)
  bypassing `GenericCrudView`'s. Each now renders its own "Custom Fields" section wired to the same
  extension point, sequenced so the entity save, then the custom-field save, then (only if both
  succeed) the success toast — DSR is create-only by design (`permissions.canUpdate: false`
  predates this pass), Webhooks got create *and* edit wired even though Edit is currently
  unreachable (no Edit action exists yet). Verified via `scripe build frontend` and the full
  frontend test suite, plus new `*.customFields.test.tsx`/`*.customfields.test.tsx` coverage at both
  the viewmodel and view layer for each screen.
- **This doc's "wired but not visible" listing for Message Templates was stale.** It was already
  fully wired (`TemplateFormView`'s "Custom Fields" tab, `useTemplateFormViewModel`'s
  `customFieldConfigs`/`saveCustomFieldValues`, correct deferred-success ordering, its own
  `*.customfields.test.tsx` coverage, all committed with a clean working tree) — this doc just
  hadn't been updated to say so. No code change; moved to "live" above.
- **Tenant Plans and Tenant Feature Definitions closed from the "wired but not visible" list** —
  each full-page form now has its own Custom Fields section (a new wizard step for Tenant Plans, a
  new Card section for Tenant Feature Definitions), wired to the same extension point
  `GenericCrudView` uses. See "Live via a full-page section" above.
- **3 of this wave's 13 new permission resources were missing `.update` entirely** —
  `compliance_dsr`, `compliance_retention`, and `plugins_installed` each had `view` plus their own
  domain actions (review/execute/cancel, manage, configure) but no `update`, which
  `SaveEntityCustomFieldValuesCommandHandler` requires unconditionally for every registered entity
  type. Found by checking all 13 new resources after noticing the same gap on
  `tenant_payment_gateways` (previous entry). Not live-exploitable yet — nothing currently attempts
  a custom-field save against any of the 3 — but would have silently 403'd the moment the DSR+
  Webhooks follow-up (spawned this wave) tried to wire it up. Communication, Integrations (both
  resources), Media, and Marketplace were checked too and were already correct.
- **API Keys, User Subscriptions, Venue Profile, Facility, and Work Item were about to ship the same
  premature-success-toast bug** the "What happens if a save partially fails" section above already
  describes and had already fixed for the original 14 screens — none of their `useXViewModel` hooks
  passed `deferSuccessEffects: true`, so a custom-field save failure on any of these 5 would have
  shown a success toast and closed the modal anyway. Caught while writing this update (not by a
  user report) by checking the claim before writing it down, not after. Fixed by adding the same
  one-line opt-in these 5 screens' `useCrudViewModel` calls were missing.
- **That fix was itself incomplete for 3 of those 5 (Users, User Subscriptions, API Keys) — plus
  Users, once its Edit action existed at all.** `deferSuccessEffects` only holds back
  `useGenericMutations`' own generic auto-toast; it does nothing for a manual `success({title,
  description})` call a screen's own `create`/`update` callback fires directly. Those 3 screens each
  had exactly that, with screen-specific copy, firing the instant the entity's own save resolved —
  completely bypassing the defer mechanism. Found by re-checking the fix rather than assuming
  "added the option" meant "actually fixed." Closed by removing the 3 manual calls (create/update
  only — delete was never part of this bug, there's no follow-up step after a delete to defer for).
  API Keys' one-time plaintext-secret reveal (`setGeneratedKey`) is untouched and still fires
  immediately, correctly — the secret is real and can't be shown again later regardless of what a
  custom-field save does afterward.
- **Users had no Edit action at all.** `editFields` was fully configured in the viewmodel and the
  screen's own doc comment claimed Edit was supported, but no button anywhere called
  `openEditModal` — dead code, and nothing for `entityTypeKey` to attach Custom Fields to. Root
  cause: the screen's own `getActions` comment wrongly assumed `GenericCrudView` provides a
  built-in Edit/Delete for free (it doesn't — every screen supplies its own). Flagged as a product
  question rather than fixed unilaterally, since "should Users even be editable via a generic form"
  is a real decision; confirmed deliberate-vs-oversight was "oversight," fixed by adding a real Edit
  action matching every other screen's pattern.
- **The Custom Fields definitions screen now warns a Super Admin their definition will be global**
  before they create it — see "Is this tenant-context, platform-context, or both?" above.
- **Creating a custom field with no tenant context (Super Admin, not impersonating) always 422'd**
  with "Maximum custom fields limit reached (0)." — see "Is this tenant-context, platform-context,
  or both?" above for the full root cause and fix (`CreateCustomFieldCommandHandler.cs`, commit
  `74917a21`). `identity.admin`/`identity.tenant` also removed from the entity-type registry — they
  were never valid custom-field targets.
- **Super Admin could see and reach tenant-only business modules (Staff Management, Parties)
  without drilling into a tenant.** Not Custom Fields' own code — a navigation/menu gap in
  `SCRIPE-Backend`'s Identity module (`GetMyMenuQueryHandler`, `GetMyWorkspacesQueryHandler`,
  `GetMyRoutesQueryHandler`, `BootstrapAdminPinsCommandHandler`, plus a `ContextScope` seed-data fix
  on `HrmsMenuProvider`/`WorkManagementMenuProvider`/`PartyKernelMenuProvider`/
  `OrganizationCoreMenuProvider` — all four had a `!isSuperAdmin` escape hatch on what should be an
  unconditional "no tenant context → tenant-only module is locked" rule) — but found via testing
  this feature, so noted here. Commits `74917a21`, `c5b91f32`. **History worth knowing:** the
  specific bypass in the first 3 handlers was *deliberately added* on 2026-08-10
  (`SCRIPE-Backend` commit `226893cf`, ledger row W2) to fix a narrower, different problem — Super
  Admin got a false "not authorized" clicking into HRMS/Parties at all, tenant context or not — and
  was live-verified working at the time. That fix solved the 403 but, as a side effect, also made
  those modules visible without impersonation; today's fix removes exactly that side effect per an
  explicit "I want to remove that exception" instruction, while keeping Super Admin's ability to
  enter those modules once they've actually drilled into a tenant.
- The read-only View dialog showed custom fields as empty even when values existed — it was
  fetching values keyed on the Edit dialog's item id, which is null (or a different record) whenever
  View is opened on its own. Fixed by giving the View dialog its own view-item-keyed fetch
  (`generic-crud-view.tsx`, commit `0d346944`), with a regression test proving the fetch now uses
  the viewed record's real id.
- The premature success-toast-before-error timing gap — see "What happens if a save partially
  fails" above for the fix.
- The inline "+ Add custom field" dialog's hardcoded English labels and raw entity-type-key title —
  see "How the inline trigger works" above.
- The Custom Fields definitions list mixed global (`TenantId = null`) and tenant-owned rows with no
  visual distinction — a tenant admin editing/deleting a global row got a confusing NotFound with no
  upfront indication why. First fixed with an `IsGlobal` badge (`CustomFieldListResponse`, commit
  `57a8e0dc`) — a visual signal, but Edit/Delete were still offered and still failed. Closed for real
  2026-08-14 (`SCRIPE-Frontend` commit `a460804d`): `CustomFieldListView.tsx`'s Edit/Delete actions
  now carry `show: (item) => isPlatformContext || !item.isGlobal`, so a tenant-context viewer never
  sees the buttons for a Global row at all — matches what `UpdateCustomFieldCommandHandler`'s
  ownership guard has always enforced server-side (same `NotFound` for "missing" and "exists but not
  yours," deliberately, so cross-tenant existence never leaks — see `SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s
  RC10 row for the full diagnosis).
- That same RC10 fix had a bug of its own, found live the same day: the `show` predicates it added
  read `isPlatformContext`, but `CustomFieldListView.tsx`'s `config` `useMemo` had never listed
  `isPlatformContext`/`isSuperAdmin` as dependencies (a gap present since the CF13 info banner
  introduced the first read of `isPlatformContext` in this memo, commit `ff766fce`, 2026-08-13 — RC10
  inherited it rather than caused it). The memo can freeze at whichever value was true on the
  component's first render — typically `false`, before the current-user permissions fetch resolves —
  and never recompute once the real value settles. Net effect: a Super Admin in pure platform context
  opened the Actions menu on a Global row and got nothing, Edit or Delete, the opposite of RC10's
  intent. Fixed 2026-08-14 (`SCRIPE-Frontend` commit `2aab3963`) by adding both to the dependency
  array — see `SCRIPE_EXECUTION_PROGRESS_LEDGER.md`'s RC12 row.
- Neither create form (the `/custom-fields` definitions screen or the inline "+ Add custom field"
  dialog) offered any way to choose a definition's scope — a field was silently Global or
  tenant-scoped purely from ambient context, with zero visibility or control at create time. Also
  closed by RC12 (2026-08-14): both forms gained a Global switch, Super-Admin-only, backed by a new
  `IsGlobal` override on `CreateCustomFieldCommand` that the handler re-authorizes independently
  (never trusts the client) — see the Technical Reference section below for the exact contract.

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
| POST | `/{entityTypeKey}/bulk` (new) | Definitions + values for up to 100 owner ids at once (body `{ ownerIds: string[] }`) — the table-columns shape |

**Frontend integration**: `src/core/crud/customFieldsExtension.tsx` (renamed from `.ts` this wave)
defines a small typed extension-point interface that `GenericCrudView` (the shared component every
screen renders through) depends on, without ever importing the CustomFields module directly —
`src/core` doesn't import from `src/modules/*` anywhere in this codebase, and this capability was
built to keep that boundary intact. The CustomFields module implements the interface and
self-registers via a side-effect import wired into `src/app/layout.tsx`. `CrudConfig.entityTypeKey?:
string` is the one thing a screen sets to opt in. This wave added a 4th capability alongside the
original `getFormFields`/`saveValues`/`InlineAddTrigger`: `getBulkColumnValues` plus the
`useCustomFieldColumns` hook, backing the table-columns feature above.

**Deferred success effects** (new): `CrudViewModelOptions.deferSuccessEffects`
(`src/core/crud/hooks/useCrudViewModel.ts`) and `MutationOptions.deferSuccessToast`
(`src/core/crud/hooks/useGenericMutations.ts`) — both default `false`/unchanged behavior. When on,
`useGenericMutations` skips its automatic success toast and `useCrudViewModel` skips its automatic
modal-close; `useCrudViewModel` exposes `confirmCreateSuccess()`/`confirmUpdateSuccess()` for the
caller to invoke once its own follow-up async work has actually succeeded. `GenericCrudView` calls
these unconditionally whenever `config.entityTypeKey` is set — they're a no-op on a viewmodel that
didn't opt in. 20 of the 23 screens in the "live right now" table pass `{ deferSuccessEffects: true }`
as `useCrudViewModel`'s third argument — DSR Requests, Webhooks, and Message Templates hand-roll the
equivalent sequencing themselves instead (see "What happens if a save partially fails" above).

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
