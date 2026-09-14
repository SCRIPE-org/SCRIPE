# SCRIPE CustomFields Wave 5 — Admin Surfaces — Pre-Plan Analysis

> **Type:** Ruling document, same standing as every prior CustomFields pre-plan analysis.
> **Scope:** rows 5.1–5.6. **Exit gate:** *"WCAG 2.2 AA on the option editor and the picker, including
> SC 2.5.7; no nested modals remain in any custom-fields flow."*
> **Date:** 2026-08-19 · **Verified against:** `SCRIPE-Backend` `bee36309`, `SCRIPE-Frontend` `9d24323b`.
>
> **RULING: Wave 5 PROCEEDS, partially.** After three consecutive blocked waves, four of six rows are
> buildable. One is blocked on an existing prerequisite (P-4), and two are materially larger than a
> "UI wave" label implies but are **work, not walls**.
>
> **Row 5.6 is the highest-value single row in the remaining programme:** one shared-component fix
> corrects a nested-modal defect across roughly **30 screens**, and the non-modal destination it needs
> already exists and is already in use by three custom-fields screens today.

---

## 1. Scope check, row by row

| Row | Verdict |
|---|---|
| **5.1** Option-set editor | **BLOCKED** on P-4 (no shared option-set entity). Unchanged from the Wave 3.5 ruling. |
| **5.2** Field Groups & Layout | **Buildable, but it is domain work.** `FieldGroup` is an inert stub — needs its first command/query/controller layer. |
| **5.3** Visibility Rules | **Buildable, but larger than 5.2.** `FieldVisibilityRule` is inert *and* its `RuleType` DSL is explicitly unspecified. |
| **5.4** Value Types catalog (read-only) | **Buildable, cheapest row.** Needs no backend at all. |
| **5.5** Entity Types registry + derived `hasFrontendScreen` | **Buildable, two deliverables.** A working cross-repo template already exists. |
| **5.6** Container migration off modals | **Buildable, highest value.** ~30 screens, and the destination already exists. |

### R1 — `FieldGroup` and `FieldVisibilityRule` are inert stubs, confirmed

Both entities shipped in Wave 1.1 and **neither has any read or write path.** This was checked because
`FieldVersion.ConfigJson` shipped the same way and turned out written-null/read-nowhere, which is what
blocked Step 2.3 — "the entity exists" has already been insufficient once in this programme.

- **`FieldGroup`** (`FieldGroup.cs:17-36`): its own doc comment at `:6-16` says *"nothing reads or
  writes FieldGroup rows yet."* `FieldDefinition.FieldGroupId` has exactly **one write site**,
  `FieldDefinitionBundleBuilder.cs:72` — `FieldGroupId = null,` unconditionally — and **zero reads**.
  No controller, no commands, no queries.
- **`FieldVisibilityRule`** (`FieldVisibilityRule.cs:19-38`): doc comment at `:8-17` says *"Nothing
  reads or writes this table in this wave; every field is unconditionally visible until a later wave's
  visibility-rule evaluator exists."* Its `RuleType` enum's own comment calls the rule DSL *"Wave 5
  admin-surface design work, not yet specified."*

**Ruling:** 5.2 and 5.3 are not UI tasks. Each needs its first CRUD layer built, and 5.3 additionally
needs a rule DSL designed before any UI can express it. **Plan them as domain-plus-UI, and sequence
5.3 after 5.2** — 5.2's group CRUD is the simpler of the two and establishes the pattern.

### R2 — 5.6's scope is ~30 screens, not one, and it has two distinct shapes

The mechanism, verified: `GenericModal` (`generic-modal.tsx:148`) deliberately uses
`<Dialog modal={false}>` with a hand-rolled scrim, because Radix's real modal mode traps focus and
breaks portaled dropdowns. But `InlineAddCustomFieldDialog.tsx:188` uses the **bare `<Dialog>`**
(default `modal={true}`) and renders its own overlay at the same z-tokens. Both portal to
`document.body` with no stack manager — ordering is DOM insertion order alone.

**Two shapes, needing two remedies:**

1. **Systemic** — `generic-crud-view.tsx` renders two `GenericModal`s (create `:1090-1168`, edit
   `:1171-1229`), each mounting `InlineAddCustomFieldDialog` when `entityTypeKey` is set. That fires
   for **every** screen with `entityTypeKey` on its `CrudConfig` — **30 distinct sites**. One
   shared-component fix corrects all thirty.
2. **Hand-rolled** — four components independently reimplement the same defect with a default-modal
   outer `Dialog`: `WebhookForm.tsx:50`, `DefinitionFormDialog.tsx:148`, `CreateLeadDialog.tsx`,
   `SaveAsThemeModal.tsx:172`. Four individual fixes.

### R3 — "off modals" needs no invention; three custom-fields screens already do it

`TemplateFormView.tsx`, `FeatureDefinitionFormView.tsx` and `TenantPlanStepCustomFields.tsx` are
**already routed as plain pages** with the inline-add trigger and **zero nesting**. For cases where a
full page is too heavy, `core/ui/sheet.tsx` and `core/ui/detail-sheet.tsx` are ready-made non-modal
containers, the latter already consumed by `LeadDetailDrawer`.

**Ruling:** prefer the routed-page pattern, since three custom-fields screens already prove it. Use
`detail-sheet` only where a route is genuinely disproportionate, and say which was chosen per screen.

### R4 — SC 2.5.7: copy `MenuTreeItem`, not the dnd-kit builders

Two independent drag systems exist and they differ on compliance:

- **`@dnd-kit`** powers the branding page builder, the analytics dashboard builder and the leads
  Kanban. All register **`PointerSensor` only** (`useBuilderDnd.ts:14,26-30`;
  `DashboardBuilderPanel.tsx:18-20,582`) — no `KeyboardSensor`, no click alternative. **This is a live,
  pre-existing SC 2.5.7 violation outside CustomFields.** Recorded for its owners; not adopted here.
- **`MenuTreeItem.tsx:343-364`** pairs native drag with real `onMoveUp`/`onMoveDown` buttons carrying
  `aria-label`s. **This already satisfies SC 2.5.7** and is the pattern to reuse.

`OptionsEditorDialog.tsx` — the design spec's own cited precedent — uses plain move-up/down buttons
with no drag at all (`:208-227`), satisfying 2.5.7 trivially. But it has **no `color` field** in its
option shape, so "generalise it" for 5.1 means adding one, and it does a full reordered-array POST per
move with no batching and no move-to-position input.

**§9 Q2 (reordering at scale) is confirmed still `[GAP]`** — no move-to-position input, no
alphabetical-sort toggle, and no virtualised list anywhere in the app.

### R5 — 5.4 needs no backend

`ValueTypeDescriptor` is not exposed by any endpoint, but the frontend's `VALUE_TYPE_CATALOG` already
holds all 17 types with the same fields and is simply never rendered as a browsable page — every
consumer uses it as a lookup feeding a form or cell. **Build the page off the existing frontend
constant.** Do not add an endpoint for it.

**But do not show entitlement locks.** §7's *"which are entitlement-locked"* has **no backing data on
either side** — §4.6's `Availability`/`RequiredFeature` descriptor fields were never implemented. The
page must omit that column rather than render an empty one.

### R6 — 5.5 is two deliverables, with a working template for the harder one

`hasFrontendScreen` is a hand-typed literal per registry call. The frontend's own truth is scattered
across **33 keys** — 30 `entityTypeKey:` literals plus 8 named constants, 3 of which aren't in the 30 —
with no manifest, sitemap or generated artifact.

`ExtensibleEntityType` exists as a persisted twin with the identical shape and is **a second inert
stub** — nothing populates or reads it.

**The cross-repo check has a proven template:**
`validatorKindRegistry.backendContract.test.ts` already resolves the sibling backend checkout and
regex-parses a real C# enum, self-reporting **SKIPPED rather than falsely green** when the backend
isn't present. Reuse that shape exactly.

**Ruling:** 5.5 is (a) publish a machine-readable per-key list from the frontend, and (b) the diff
check. The page itself is trivial — `GET /api/v1/custom-fields/entity-types` already returns
`HasFrontendScreen` per key.

---

## 2. Batching

1. **5.4** — Value Types catalog. Cheapest, no backend, establishes the page shape.
2. **5.6** — container migration. Highest value: one shared fix for ~30 screens, plus four hand-rolled
   fixes. Ships half the exit gate.
3. **5.2** — Field Groups: first CRUD layer, then the layout UI with `MenuTreeItem`'s dual-mode
   reordering.
4. **5.5** — entity-types page, then the cross-repo CI check.
5. **5.3** — Visibility Rules. Last, because the rule DSL must be designed first.
6. **5.1** — deferred behind P-4.

New pages should follow `CustomFieldListView`'s thin-config-over-`GenericCrudView` shape unless the
content genuinely is not a CRUD table — the option-set editor and a layout canvas plausibly are not.

## 3. Traps

1. **Both stub entities need their first CRUD layer** — 5.2/5.3 are domain work wearing a UI label.
2. **Row 5.6 has two shapes** — one shared-component fix and four independent ones. Fixing only
   `GenericCrudView` leaves four screens broken.
3. **Do not copy the dnd-kit pattern** — it is the non-compliant one. Copy `MenuTreeItem`.
4. **CustomFields' own `GenericSelect` sites already carry `aria-label`** (`generic-form.tsx:657,683,725,769`,
   `renderCustomFieldControl.tsx:219`). The ~34-site trap in the backlog belongs to *other* screens.
   But it is opt-in, not enforced — any **new** `GenericSelect` Wave 5 adds must remember it.
5. **`core/ui/slider.tsx` forwarding is fixed** (`:32`, `:52-53`) — re-verified at HEAD. Do not re-fix.
6. **Hardcoded gate counts to bump on any catalog change:**
   `formatCustomFieldValue.test.tsx:574` → `toHaveLength(17)`;
   `validatorKindRegistry.test.ts:47-48` → `toHaveLength(13)` twice;
   `valueTypeRegistry.test.ts:26-28`, `:57-179` → a full byte-for-byte `toEqual` snapshot of all 17.
