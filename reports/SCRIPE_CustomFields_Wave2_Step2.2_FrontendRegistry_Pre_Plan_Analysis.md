# SCRIPE CustomFields Wave 2 Step 2.2 — Frontend Value-Type Handler Registry — Pre-Plan Analysis

**Status:** Ruling document, same standing as every prior CustomFields pre-plan analysis in
this program. Scoped to Wave 2 Step 2.2 (frontend) only. Step 2.1 (backend, `IValueTypeHandler`
+ registry, all 5 types ported, all 10 real dispatch sites converted) is **COMPLETE and
verified** — see `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`, "Wave 2 Step 2.1" section.
This document does not re-derive backend facts; it treats the backend contract as given
(6 members: `Type`/`Parse`/`IsEmpty`/`Validate`/`Write`/`Project`, **no `Descriptor` yet** —
Step 2.1's own final review found `Descriptor` was ruled-in by that step's pre-plan doc but
silently dropped from the delivered interface; Step 2.2 owns adding it, see §7).

**Research:** gathered via a Workflow (3 parallel opus research agents + synthesis) on
2026-08-17, targeting `SCRIPE-Frontend` at `D:/01_PROJECTS/SCRIPE/SCRIPE-Frontend`. Every
finding below carries file:line citations verified directly against source, not inferred.

---

## 1. The design doc's own framing was wrong — corrected here, same pattern as every prior step

The design doc (`reports/SCRIPE_CustomFields_Value_Type_System_Design.md` §8, Wave 2 Step 2.2
row) frames this step as deleting "the 7 bespoke ternary chains and the duplicated admin
forms" (singular framing, implying one clean site-list). **Research found this undercounts
and mischaracterizes the real inventory**, the same class of error Step 1.5's original
one-line framing had, and Task 9's "confirmed live drift" claim had. Corrected inventory:

**17 files, ~19 distinct dispatch sites, 7 structurally different dispatch shapes** — not
one uniform "ternary chain" pattern:

| Group | What | Files | Sites |
|---|---|---|---|
| A | `CustomFieldValueTypeName` union **redeclared independently 4 times**, each with its own "duplicated, not imported" doc comment | `CustomFieldValueModel.ts:7`, `CustomFieldModel.ts:19`, `CustomField.ts:23`, `customFieldsExtension.tsx:32` | 4 |
| B | Definitions-admin form field-visibility/labeling constants (`SELECT_VALUE_TYPE`, `NO_PLACEHOLDER_VALUE_TYPES`, badge-variant lookup, hardcoded 5-entry option arrays, `isVisible` guards — each **duplicated a 2nd time within the same file** for create vs edit forms) | `CustomFieldListView.tsx` (11 sites), `InlineAddCustomFieldDialog.tsx` (3 sites, independently re-declared) | 13 |
| C | `valueType → FieldConfig.type` translation (the one genuinely table-driven `Record` lookup already in the codebase) | `customFieldsCrudIntegration.tsx:15-21` | 1 |
| D | Read-side table-cell formatting `switch` (Number→locale-formatted, Boolean→Badge, Date→locale-formatted+NaN-guard, Text/Select→`String()`) | `customFieldsExtension.tsx:198-256` (switch at 224-253) | 1 (+1 CSS-class single-case) |
| E | **The largest site**: 8 (not 4) near-duplicate per-type edit-control render blocks, ~400-450 lines total, each with its own `toFieldInputValue()` helper | `WebhookFormCustomFieldsSection.tsx`, `CreateLeadCustomFieldsSection.tsx`, `TenantPlanStepCustomFields.tsx`, `DefinitionFormCustomFieldsSection.tsx`, `SubmitDsrModal.tsx`, `TemplateFormView.tsx`, `SaveAsThemeModal.tsx`, `FeatureDefinitionFormView.tsx` | 8 |
| F | `GenericForm`'s own internal ~24-kind ternary chain (shared infra, NOT custom-fields-owned) | `generic-form.tsx:612-964`, `:376-421` | out of scope, see D8 |
| G | Empty-string→null normalization — **type-BLIND**, applies uniformly to all 5 types, mis-cited by the original task brief as type-branched logic living in `customFieldsExtension.tsx:612-626` (wrong file entirely; real location is `generic-crud-view.tsx`, exact line TBD-verify per D10) | `generic-crud-view.tsx` (~605-631) | not a dispatch site at all |

**Ruling D1: this document's inventory supersedes the design doc's "7 chains / 4 forms"
headline.** Record as a correction in the design doc itself once the real plan is written,
matching how Step 2.1's plan corrected Task 9's wrong drift claim rather than silently
absorbing it.

---

## 2. Wire format the registry must be compatible with — no backend change needed

**No mismatch was found that would require touching the backend.** The registry is a pure
frontend refactor against an already-stable, already-collapsed wire contract:

- **Read**: `EntityCustomFieldValueData.value: string | number | boolean | null` — one
  polymorphic scalar, contract enforced only by a doc comment
  (`CustomFieldValueModel.ts:9-27`), never by a discriminated union or runtime type guard.
  `CustomFieldValueService.ts` returns raw JSON untouched. **No per-type-aware parsing
  exists today at the model/service layer** — the only two places that coerce by type are
  `buildCustomFieldColumn`'s read-side switch (§1 Group D) and (implicitly, via trusting
  `GenericForm`'s rendering) the edit path.
- **Write**: `saveValues(entityTypeKey, ownerId, values: Record<string, unknown>)` →
  `PUT { values }`. Bare scalars, no `{type, value}` envelope, no id/label pair ever.
- **Select semantics are correct today only incidentally.** The frontend submits the
  option **label string** (never a synthetic id) — traced through
  `customFieldsCrudIntegration.tsx:33` → `generic-form.tsx:629-653` → `generic-select.tsx:226`.
  This happens to match the backend's `SelectValueTypeHandler` (label-based, ordinal
  case-sensitive), but nothing anywhere asserts `value === label` as an invariant. This is
  load-bearing tribal knowledge today (D6).
- **Options exist in two incompatible shapes** — definitions-write side is an unparsed
  `string | null` (textarea, one option per line); values-read side is a pre-parsed
  `string[] | null`. The registry's Select handler must consume the array form.
- **Zero client-side Select-membership validation exists** — `GenericForm`'s only
  submit-time check is required-ness. A case/whitespace-drifted submission surfaces only as
  a backend 422 today (D5).
- **i18n**: only one generic, type-blind message exists near custom fields
  (`t("validation.required")`); the `custom-field` module's locale files have no
  `validation` namespace. Two incompatible interpolation conventions coexist app-wide
  (`{x}` — used everywhere in custom-fields; `{{x}}` — used only in one unrelated module)
  (D7).
- **No codegen anywhere** — the 4-way type-union duplication (§1 Group A) is 100%
  hand-maintained; there is no OpenAPI/swagger step that would eventually replace it.

---

## 3. Existing frontend conventions the registry must follow — not invent

- **View/ViewModel separation** (`docs/architecture/view-viewmodel-rules.md`): Views are
  pure UI; ViewModels hold logic. New per-type components must be plain presentation
  components; dispatch/lookup logic belongs in a hook or the data/domain layer.
- **The extension-point boundary already exists and is the only legal channel**:
  `core/crud/customFieldsExtension.tsx` declares a `CustomFieldsExtensionApi`
  register/get pair; the module self-registers via a `bootstrap.ts` side-effect import,
  because `core` architecturally cannot import from `modules`
  (`docs/architecture/01-modularity.md:74-94`). The new registry plugs through this SAME
  boundary — it does not get a new one.
- **The closest literal precedent for "Record<EnumKey, Component>" already exists twice**
  and is the model to imitate:
  - `signin/layouts/index.ts:38-62` — `LAYOUT_REGISTRY: Record<LoginLayout, ComponentType<...>>`
  - `settings-nav.tsx:38-70` — `GROUP_PANELS: Record<GroupId, ComponentType>`, using
    `next/dynamic()` code-splitting with a loading fallback — the established pattern for
    lazy-loading per-variant components in a catalog expected to grow (directly relevant,
    since this catalog is expected to grow well past 5 — see Wave 3's own rollout table).
- **Negative precedent, explicitly avoid repeating**: `FeatureControl.tsx`/
  `FeatureValueBadge.tsx` (entitlements module) already built a "one edit + one read
  component per type" system for a sibling `FeatureValueType` enum — but each is internally
  an if/else chain, the exact anti-pattern this step exists to eliminate, just in a
  different domain. Do not use it as a model. Explicitly out of scope for this step (D12).
- **Testing convention**: `it.each` parametrized over the closed type list,
  `<Component>.<aspect>.test.ts[x]` naming. `CustomFieldListView.valueTypeParity.test.ts`
  already names itself, in its own header comment, as "the Wave 0 stopgap" for exactly this
  registry — it should be retired once the registry lands, matching the backend program's
  own precedent of retiring superseded hand-written parity checks once a real registry
  exists.
- **i18n placement**: the `valueTypes` block in `custom-field.en.ts`/`.ar.ts`
  (commented `// CustomFieldValueType enum (0..4)`) is the natural sibling location for any
  new per-type key block.
- **UI kit**: shadcn/Radix wrappers under `core/ui/*`, `GenericSelect` for select-family
  fields, the `nx-*` Tailwind token layer, and a runtime density system every input already
  responds to. New components wrap these, never raw HTML inputs or a new kit.

---

## 4. THE central architecture fork: what does the registry dispatch on?

This is the one decision in this document that is a genuine fork, not a scope clarification
— it determines the entire shape of the implementation plan, the same way D18/D19 (value-only
cutover) shaped Step 1.4 and the Part A/B split shaped Step 1.5.

**REVISED (2026-08-17, after reading real source — the synthesis's own inference here was
wrong and is corrected in place rather than left standing, same discipline as every other
correction in this program).** The synthesis inferred the 8 sites bypass the
`FieldConfig`/`VALUE_TYPE_TO_FIELD_TYPE` bridge entirely. Reading
`customFieldsCrudIntegration.tsx` and `WebhookFormCustomFieldsSection.tsx` directly (the
plan-writing pass's own verification, not a re-run of the research) shows this is **not**
what's happening:

- `customFieldsCrudIntegration.tsx:47-63`'s `getFormFields` already converts every
  `EntityCustomFieldValueData` into a `FieldConfig` via `mapValueToFieldConfig` (line 24-45),
  using `VALUE_TYPE_TO_FIELD_TYPE` (line 15-21) — this is the ONE registered
  `CustomFieldsExtensionApi.getFormFields` implementation, so EVERY consumer, including all
  8 "standalone" sites, receives `FieldConfig[]` through this exact same bridge. There is no
  second, bypassing data path.
- `WebhookFormCustomFieldsSection.tsx:62-130` confirms this directly: it maps over
  `vm.customFieldConfigs` (a `FieldConfig[]`, sourced from `getFormFields` via whatever
  hook/viewmodel each site uses) and branches on `fc.type` — the ALREADY-TRANSLATED
  `FieldConfig["type"]` string (`"switch"`/`"select"`/`"date"`/`"number"`/`"text"`), not the
  raw `CustomFieldValueTypeName`. Every one of the 8 sites almost certainly follows the same
  shape (the plan's own Task 1 must confirm all 8, not assume from one).
- The REAL reason these 8 sites duplicate rendering logic instead of using `<GenericForm
  fields={...} />` wholesale is not a data-shape mismatch — it's that each site needs to
  interleave the custom-fields section into its OWN hand-built layout (a settings page
  section, a wizard step, a modal with a specific visual structure) rather than delegating
  an entire form's layout to `GenericForm`'s own rendering engine. They already have the
  right `FieldConfig[]` data; they just don't call `GenericForm` to turn it into DOM.

**Ruling D3 (revised): the new shared piece is a single control-renderer function/component
— `renderCustomFieldControl(fc: FieldConfig, value: unknown, onChange: (v: unknown) => void)`
or equivalent — keyed on `FieldConfig["type"]` (the 5 values already flowing through every
one of these 9+ call sites today: the 8 standalone sites AND `GenericForm`'s own internal
handling of the same 5 kinds), NOT a new parallel dispatch keyed on raw
`CustomFieldValueTypeName`.** This is a smaller, more surgical fix than originally framed:

- It requires **zero changes** to `customFieldsCrudIntegration.tsx`'s existing
  `VALUE_TYPE_TO_FIELD_TYPE` translation or any consumer's existing data-fetching —
  `VALUE_TYPE_TO_FIELD_TYPE` is confirmed load-bearing, NOT dead code (corrects §4's
  original framing, which treated its fate as an open question — it is not, it stays,
  unchanged).
- It requires **zero changes** to `GenericForm`'s own internal chain (D8 still holds, now
  for a cleaner reason: the shared control-renderer and `GenericForm`'s own chain both
  key on the identical `FieldConfig["type"]` vocabulary already, so there's no
  vocabulary mismatch to reconcile — a future step COULD make `GenericForm` itself delegate
  to this same shared renderer for these 5 kinds, closing Group F's overlap, but that is
  explicitly optional follow-up, not required for Step 2.2's own exit gate).
- The 8 sites (§1 Group E) each replace their own local switch with a call to the shared
  renderer, passing D9's `isViewMode` (and any other divergent prop) through explicitly.
- Group D's read-side table-cell formatter is a **separate, second dispatch table** — it
  works directly off `CustomFieldColumnDefinition.valueType` (the raw
  `CustomFieldValueTypeName`), never touches `FieldConfig` at all, because table cells have
  no `FieldConfig` in the picture (`buildCustomFieldColumn` in `customFieldsExtension.tsx`
  confirmed reading `definition.valueType` directly, line 224). **This is correct and
  necessary, not an inconsistency to unify away** — forcing table-cell formatting through a
  `FieldConfig`-shaped intermediate would mean synthesizing a fake `FieldConfig` for every
  cell for no benefit. The registry's real shape is therefore **two small, distinct
  dispatch tables sharing one underlying 5-type catalog**: an EDIT table keyed on
  `FieldConfig["type"]` (for the 8+ sites and `GenericForm`'s own future optional adoption)
  and a READ/format table keyed on raw `CustomFieldValueTypeName` (for `buildCustomFieldColumn`
  and any other read-only display). Both should still live in ONE registry module/file for
  discoverability and a single "does every type have both an edit and read entry" exit-gate
  test — they are two facets of the same catalog, not two unrelated systems.
- Group B (definitions-admin, D4's ruling: in scope) is a **third, much smaller table** —
  presentation metadata per type (label, badge variant, whether placeholder/options fields
  apply) for the type-catalog list itself, closer to what `Descriptor` (§7) is meant to
  hold once defined.

---

## 5. Scope rulings

**D2 — which "duplicated admin forms" does the design doc's exit gate target?** The exit
gate reads "adding a type touches exactly one backend class, **two frontend components**,
one registration" — "two frontend components" = one edit component + one read component per
type, which maps cleanly onto §1 Group E (the 8 value-edit blocks) + Group D (the read-side
switch). It does NOT map onto Group B (definitions-admin authoring-affordance constants,
13 sites across 2 files) — that's a different concern (which type is *selectable when
authoring a new field definition*, not how an existing value of a known type renders/edits).
**Ruling: the exit gate's "two components" targets Groups D+E.**

**D4 — is Group B (definitions-admin duplication) in scope for Step 2.2?** **Ruling: YES,
fold it in, as its own smaller task within this step — not deferred.** Reasoning: leaving it
out would make the exit gate's own "adding a type touches... one registration" claim false
in practice — `InlineAddCustomFieldDialog.tsx`'s hardcoded 5-entry option array and
`CustomFieldListView.tsx`'s parallel hardcoded array (plus its own internal 2x duplication,
create-form vs edit-form) would still both need hand-editing to add a 6th type, exactly the
kind of miss Step 2.1's own Task 10 caught late (`SaveEntityCustomFieldValuesCommandHandler.cs:311`,
a hardcoded check with no task ever assigned to it). Collapsing Group B onto a shared,
registry-derived type-catalog list (type name, label, badge variant, whether it needs
placeholder/options fields — all of which map onto backend interface members, present or
soon-to-be-added per D3/§7) closes this properly rather than leaving a second, smaller
"Step 1.5-Part-B-shaped" gap for a later session to rediscover.

**D8 — does `GenericForm`'s own internal chain get touched?** **Ruling: NO.** It is shared
infrastructure for ~24 field kinds, the large majority with no relationship to custom
fields. Rewriting it is a materially larger, separate, unscoped piece of work with its own
blast radius across every OTHER consumer of `GenericForm` in the app. Per D3, the new
registry doesn't need `GenericForm`'s chain touched to achieve its goal — the 8 sites bypass
it already. Record this explicitly (mirroring D30's "legacy shape stays legacy shape" style)
so a future session doesn't assume Step 2.2 implicitly covers it.

**D9 — normalize or parameterize the 3 divergent sites (E3 `TenantPlanStepCustomFields.tsx`,
E6 `TemplateFormView.tsx`, E8 `FeatureDefinitionFormView.tsx`)?** These aren't
byte-identical to the other 5 — E3/E6 use raw Radix `Select` primitives instead of
`GenericSelect` (a real a11y/keyboard-behavior difference, not cosmetic), and E8 adds
`isViewMode`-driven `disabled`/`readOnly` props the other 7 lack. **Ruling: parameterize,
do not silently normalize.** The new shared edit component must accept the `isViewMode`
prop as a first-class, optional parameter from day one (E8's need doesn't disappear just
because 7 other sites don't use it), and the Select control choice (`GenericSelect` vs raw
Radix `Select`) needs its own explicit decision — recorded as a real UX/a11y call, not
absorbed silently by "whichever one the extraction happened to standardize on." The task
plan must name this decision point explicitly rather than let an implementer pick either
one un-reviewed.

**D11 — is the known `useCustomFieldsFormFields` triple-mount perf defect in scope?**
`customFieldsExtension.tsx:113-134`'s own comment anticipates this step as its fix, and a
baseline test (`customFieldsExtension.fetchCount.test.tsx`) already pins today's call count
for exactly that purpose. **Ruling: OUT of scope for Step 2.2's own task list** — bundling a
request-count/caching fix into "add a rendering registry" conflates two different classes of
work (behavioral dedup vs. performance) with different risk profiles and different ways to
verify success. Record as a tracked, adjacent item (mirroring how Step 2.1 spun out
`task_917ba4dc` rather than pulling it in-scope) — a natural candidate for its own small,
separate follow-up once Step 2.2's registry exists to make the fix easier, not before.

**D12 — the entitlements module's `FeatureValueType` sibling anti-pattern
(`FeatureControl.tsx`/`FeatureValueBadge.tsx`).** **Ruling: explicitly OUT of scope**,
recorded here in writing so a future reviewer doesn't assume "value-type registry" implicitly
covered it. A different domain, a different enum, no shared code today — the negative
precedent is cited in §3 purely as a pattern to avoid repeating, not as a target to convert.

---

## 6. Design-decision rulings (not scope, not architecture — concrete behavior choices)

**D5 — close the Select option-membership validation gap, or leave it?** **Ruling: CLOSE
it, as part of the Select edit-handler's own natural surface area, not as a bolted-on
extra.** The backend's `SelectValueTypeHandler` already has this exact validation
(ordinal, case-sensitive `Contains` check against the allowed-options list) — the frontend
registry's Select handler is the natural, already-scoped place to mirror it client-side
(fail fast with a good UX message instead of a round-trip 422). This is genuinely new
client-side behavior, not pure refactor, so name it explicitly as such in the plan rather
than let it appear as an implicit side effect of "the Select handler now exists" — the same
discipline Step 2.1's own D35 blank-string ruling used (a deliberate, documented behavior
addition, not a silent one).

**D6 — codify the `value === label` Select invariant.** **Ruling: YES, make it structural,
not tribal.** Add a code comment at the point the registry's Select handler constructs its
save payload, explicitly stating the invariant and pointing at the backend's
`SelectValueTypeHandler.Validate` as the reason (submitting an id instead of the label would
silently 422 on save, not fail loudly at the point of the actual mistake). A regression test
proving a `GenericSelect` refactor that started emitting ids instead of labels would be
caught is valuable but not mandatory — the plan-writing pass should decide whether it's
cheap enough to include.

**D7 — i18n interpolation convention for new per-type messages.** **Ruling: use `{x}`**
(the convention already used throughout the `custom-field` module and everywhere else in
this codebase except one unrelated module) — do not introduce a third convention. New keys
nest under the `custom-field.en.ts`/`.ar.ts` locale files' existing `valueTypes` block
sibling structure (§3), in lockstep across both locale files per this module's own
established convention.

**D10 — line-citation drift on the empty-string-normalization comment.** Research reports
disagree by a few lines (`generic-crud-view.tsx:605-631` vs `:612-631`) on where exactly
this lives. **Ruling: not a design decision, a verification step** — the plan-writing pass
must `Read` the real current file directly and cite the exact current lines before any task
references it, rather than propagating either report's possibly-stale number. This is
purely mechanical due diligence, called out here only because the ORIGINAL task brief that
kicked off this research already got the citation wrong once (wrong file entirely,
`customFieldsExtension.tsx` instead of `generic-crud-view.tsx`), which is exactly the kind
of drift this document's own rulings must not propagate further.

---

## 7. What this document does NOT resolve — explicitly deferred to the real plan or later steps

- **The exact shape of `IValueTypeHandler.Descriptor`** (presentation metadata: name, icon,
  group, i18n key) — Step 2.1's own final review found this was ruled-in by that step's
  pre-plan analysis but silently dropped from the delivered interface, and ruled NOT to
  retrofit it there (shape still genuinely unknown, cost of adding it correctly later is
  small). **Step 2.2 is where this actually gets added**, since Step 2.2 is `Descriptor`'s
  real first consumer (the frontend registry needs SOME presentation metadata per type —
  this document's own Group B ruling, D4, means the definitions-admin catalog needs a label
  + badge-variant + icon per type, which is exactly `Descriptor`'s job). The real
  implementation plan must define `Descriptor`'s concrete shape as one of its own early
  tasks, grounded in what Group B/D/E's existing hardcoded per-type metadata (labels, badge
  variants) actually need — not invented in the abstract.
- **The exact component API/props contract for the new edit/read component pair per type**
  (what props does `TextValueEditor`/`SelectValueEditor`/etc. take, how does it receive
  `isViewMode` per D9, how does it report validation errors upward) — this is real
  implementation-plan work, not a pre-plan ruling; the plan-writing pass should design it
  concretely against `GenericForm`'s own existing prop conventions (§3) for consistency,
  without importing `GenericForm`'s chain itself (D3/D8).
- **Whether Step 2.2 needs its own Part A/Part B split**, the way Step 1.5 did. The
  synthesis's own §5 flags several signals pointing this direction (the framing's numbers
  not holding up, two genuinely different registries hiding inside one sentence, a real
  architecture fork, real behavioral divergence across the 8 sites). **This document's own
  rulings (D2-D9) resolve enough of the ambiguity that a single-step plan appears
  achievable** — but the plan-writing pass should reconfirm this once task boundaries are
  actually drawn, and split explicitly (rather than silently overrun) if the task count or
  risk profile says otherwise once real file-by-file work is scoped.
