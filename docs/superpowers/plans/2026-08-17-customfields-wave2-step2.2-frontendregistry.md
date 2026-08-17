# CustomFields Wave 2 Step 2.2 — Frontend Value-Type Registry — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to
> implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Collapse the module's real duplication inventory (17 files, ~19 dispatch sites,
corrected from the design doc's inaccurate "7 chains / 4 forms" framing — see the governing
pre-plan analysis §1) onto two small, discoverable dispatch tables plus a shared per-type
metadata catalog, with ZERO behavior change for the 5 existing types (Text/Number/Boolean/
Date/Select).

**Architecture (see the pre-plan analysis §3-4 for full reasoning, D3 in particular — read
it before touching any code, it corrects a wrong initial inference with real evidence):**

1. **EDIT dispatch**, keyed on `FieldConfig["type"]` (`"text"|"number"|"switch"|"date"|"select"`
   — the vocabulary every consumer site already receives via
   `customFieldsCrudIntegration.tsx`'s existing `VALUE_TYPE_TO_FIELD_TYPE` translation,
   UNCHANGED by this plan): one shared `renderCustomFieldControl` function/component that
   the 8 duplicated consumer sites (§1 Group E) call instead of hand-rolling their own
   switch.
2. **READ/format dispatch**, keyed on the raw `CustomFieldValueTypeName`
   (`"Text"|"Number"|"Boolean"|"Date"|"Select"` — what `buildCustomFieldColumn` and the
   table-cell formatter already receive directly, no `FieldConfig` involved): the existing
   switch in `customFieldsExtension.tsx` extracted into a reusable per-type format function.
3. **Definitions-admin catalog** (§1 Group B, D4: in scope): a small, shared metadata table
   (label, badge variant, whether placeholder/options apply) that `CustomFieldListView.tsx`
   and `InlineAddCustomFieldDialog.tsx` both consume instead of each hardcoding their own
   5-entry arrays (2x duplicated within `CustomFieldListView.tsx` itself, for create vs edit
   forms).

All three tables share ONE underlying 5-member type list and live in one new module so a
single "every type has an edit entry, a read entry, and a catalog entry" test can enforce
completeness — mirroring the backend's own `IValueTypeHandlerRegistry` exit-gate discipline.

**`GenericForm`'s own internal ~24-kind chain is explicitly NOT touched** (D8) — it already
uses the same `FieldConfig["type"]` vocabulary as the new EDIT dispatch table, so there is no
vocabulary mismatch to reconcile, and rewiring it is out of scope (it serves ~19 other,
unrelated field kinds).

**Tech Stack:** Next.js/React/TypeScript, shadcn/Radix UI kit (`@core/ui/*`), Vitest +
Testing Library (confirm exact test runner from an existing `.test.tsx` file before writing
new ones — do not assume Jest).

**Governing document:**
`reports/SCRIPE_CustomFields_Wave2_Step2.2_FrontendRegistry_Pre_Plan_Analysis.md` — every
ruling (D1-D12) cited below is defined there with full reasoning, including two corrections
made against real source during the plan-writing pass itself (D3's original inference was
wrong; D10's line citation was verified). Read it in full before Task 1.

## Global Constraints

- **D3 (the load-bearing architecture ruling):** the EDIT dispatch table keys on
  `FieldConfig["type"]`, NOT on raw `CustomFieldValueTypeName`. Do not build a second,
  parallel raw-type dispatch for editing — `customFieldsCrudIntegration.tsx`'s
  `VALUE_TYPE_TO_FIELD_TYPE` mapping is confirmed load-bearing (feeds every consumer,
  including all 8 duplicated sites) and stays unchanged.
- **D8:** `generic-form.tsx`'s own internal chain (`:612-964`) is never touched by this
  plan. If a task's diff touches that file at all, that is scope creep — stop and reconsider.
- **D9:** the shared EDIT renderer must accept `isViewMode` (or equivalent read-only flag)
  as a first-class optional prop from Task 2 onward — `FeatureDefinitionFormView.tsx`
  (one of the 8 consumer sites) needs it; do not add it as an afterthought once that site's
  own task is reached. Whether the shared Select control uses `GenericSelect` (used by 5 of
  8 current sites) or the raw Radix `Select` primitive (used by `TenantPlanStepCustomFields.tsx`
  and `TemplateFormView.tsx`) is a real, named a11y/UX decision — Task 2 makes this decision
  explicitly (ruling: use `GenericSelect`, the majority pattern with the better keyboard/a11y
  surface per the accessibility checklist every new interactive control in this plan must
  meet — semantic roles, full keyboard operability, visible focus states) and every later
  task that touches a raw-`Select` site must convert it, not preserve the divergence.
- **D4:** the definitions-admin catalog (Group B) collapse is IN SCOPE for this plan, not
  deferred — its own task (Task 6) is not optional.
- **D5:** Select client-side option-membership validation (ordinal, case-sensitive,
  mirroring the backend's `SelectValueTypeHandler`) is NEW behavior this plan adds
  deliberately, not an incidental side effect — name it explicitly in that task's commit,
  same discipline as the backend's own D35 ruling.
- **D6:** the Select handler's save-path code must carry an explicit comment stating the
  `value === label` invariant (never a synthetic option id) and pointing at the backend's
  `SelectValueTypeHandler.Validate` as the reason a future "clean up GenericSelect to use
  ids" change would silently break saves.
- **D7:** any new i18n key uses the `{x}` interpolation convention (already used everywhere
  in this module) — never `{{x}}`. New keys nest under `custom-field.en.ts`/`.ar.ts`'s
  existing `valueTypes` block sibling structure, added in lockstep across both locale files.
- **Zero-behavior-change bar for every task except the deliberate D5 addition**: every
  existing test for every file a task touches must still pass, unchanged (only import/call
  updates, never an assertion change), and every existing visual/behavioral output (labels,
  badge colors, table formatting, save payloads) must be byte-identical to before.
- **Re-verify every cited line number against the REAL current file before writing code** —
  this plan's citations were verified during the pre-plan/plan-writing pass on 2026-08-17;
  a concurrent session may have touched these files since. Treat every `file:line` in this
  plan as "as of 2026-08-17," not as gospel.
- Never use raw `npm test`/`yarn test` shortcuts that bypass this repo's actual configured
  script — use whatever `package.json` defines (check it in Task 1) via `npm run <script>`
  or the repo's own established CLI, matching the backend program's `scripe` discipline of
  using the project's own tooling, not ad-hoc commands.
- Never reference Claude/Anthropic in commit messages, code, or comments.

---

### Task 1: Define the type-catalog module + both dispatch table shapes (no consumers rewired yet)

**Files:**
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field/src/presentation/registry/valueTypeRegistry.ts`
  (path: confirm this is the right module-relative location by checking where
  `CustomFieldValueTypeName` is already canonically defined in this submodule — likely
  alongside or near `CustomFieldModel.ts`/`CustomField.ts`; adjust the path if a more
  established `presentation/registry/` or `domain/registry/` convention exists elsewhere in
  this codebase, e.g. check `signin/layouts/index.ts`'s own directory placement as precedent)
- Test: co-located `valueTypeRegistry.test.ts`

This task defines the DATA SHAPE and the catalog only — no component implementations yet
(those are Tasks 2-5), no consumer rewiring (Tasks 7+). Establishes the single source of
truth every later task plugs into.

- [ ] **Step 1: Confirm the test runner and existing conventions**

Read `package.json`'s `scripts` block and one existing `.test.ts`/`.test.tsx` file's imports
(e.g. `CustomFieldMapper.valueType.test.ts`) to confirm exact test framework
(Vitest vs Jest), assertion library, and any project-specific test-setup import. Match
exactly — do not assume.

- [ ] **Step 2: Define the catalog entry shape and the registry object**

```typescript
import type { FieldConfig } from "@core/ui/forms/generic-form";

/**
 * Mirrors CustomFields.Domain.Enums.CustomFieldValueType's wire names -- see
 * CustomFieldValueModel.ts for the canonical definition this re-exports rather
 * than redeclaring a 5th time (closes one of the 4 independent redeclarations
 * this plan's own pre-plan analysis catalogued, see Task 8).
 */
export type { CustomFieldValueTypeName } from "../../../custom-field-value/src/data/models/CustomFieldValueModel";

import type { CustomFieldValueTypeName } from "../../../custom-field-value/src/data/models/CustomFieldValueModel";

/** Badge tone for this type in read-only/admin contexts -- matches VALUE_TYPE_VARIANTS's existing 5 values exactly (CustomFieldListView.tsx, ported verbatim in Task 6). */
export type ValueTypeBadgeVariant = "default" | "secondary" | "info" | "success" | "warning";

export interface ValueTypeCatalogEntry {
  /** The FieldConfig["type"] this value type maps to for editing -- identical to VALUE_TYPE_TO_FIELD_TYPE's existing values, ported verbatim, not reinvented. */
  fieldConfigType: FieldConfig["type"];
  /** Badge tone shown in the definitions-admin list (CustomFieldListView.tsx). */
  badgeVariant: ValueTypeBadgeVariant;
  /** Whether this type has a placeholder concept (false for Boolean/Date -- ported verbatim from NO_PLACEHOLDER_VALUE_TYPES, inverted). */
  hasPlaceholder: boolean;
  /** Whether this type owns an Options list (true only for Select). */
  hasOptions: boolean;
  /** i18n key for this type's display label, under the customField.valueTypes.* namespace already established (custom-field.en.ts/.ar.ts). */
  labelKey: string;
}

export const VALUE_TYPE_CATALOG: Record<CustomFieldValueTypeName, ValueTypeCatalogEntry> = {
  Text: {
    fieldConfigType: "text",
    badgeVariant: "secondary",
    hasPlaceholder: true,
    hasOptions: false,
    labelKey: "customField.valueTypes.text",
  },
  Number: {
    fieldConfigType: "number",
    badgeVariant: "info",
    hasPlaceholder: true,
    hasOptions: false,
    labelKey: "customField.valueTypes.number",
  },
  Boolean: {
    fieldConfigType: "switch",
    badgeVariant: "success",
    hasPlaceholder: false,
    hasOptions: false,
    labelKey: "customField.valueTypes.boolean",
  },
  Date: {
    fieldConfigType: "date",
    badgeVariant: "warning",
    hasPlaceholder: false,
    hasOptions: false,
    labelKey: "customField.valueTypes.date",
  },
  Select: {
    fieldConfigType: "select",
    badgeVariant: "default",
    hasPlaceholder: true,
    hasOptions: true,
    labelKey: "customField.valueTypes.select",
  },
};

/** All 5 known type names, in the same fixed display order used everywhere else in this module (CustomFieldListView.tsx's valueTypeOptions, InlineAddCustomFieldDialog.tsx). */
export const ALL_VALUE_TYPES: readonly CustomFieldValueTypeName[] = [
  "Text",
  "Number",
  "Boolean",
  "Date",
  "Select",
];
```

Before finalizing, `Read` `CustomFieldListView.tsx`'s `VALUE_TYPE_VARIANTS`,
`NO_PLACEHOLDER_VALUE_TYPES`, and `valueTypeOptions`/`valueTypeLabels` (lines ~34-123 as of
this plan's writing, re-verify) and `customFieldsCrudIntegration.tsx`'s
`VALUE_TYPE_TO_FIELD_TYPE` (lines ~15-21) to confirm every value above is byte-identical to
the current hardcoded versions — this catalog must reproduce EXISTING behavior exactly, not
a redesigned version of it.

- [ ] **Step 3: Write the exit-gate completeness test**

```typescript
import { describe, it, expect } from "vitest"; // adjust import per Step 1's confirmed runner
import { VALUE_TYPE_CATALOG, ALL_VALUE_TYPES } from "./valueTypeRegistry";

describe("VALUE_TYPE_CATALOG", () => {
  it.each(ALL_VALUE_TYPES)("has a complete catalog entry for %s", (type) => {
    const entry = VALUE_TYPE_CATALOG[type];
    expect(entry).toBeDefined();
    expect(entry.fieldConfigType).toBeTruthy();
    expect(entry.badgeVariant).toBeTruthy();
    expect(typeof entry.hasPlaceholder).toBe("boolean");
    expect(typeof entry.hasOptions).toBe("boolean");
    expect(entry.labelKey).toMatch(/^customField\.valueTypes\./);
  });

  it("has exactly 5 entries, matching ALL_VALUE_TYPES", () => {
    expect(Object.keys(VALUE_TYPE_CATALOG).sort()).toEqual([...ALL_VALUE_TYPES].sort());
  });

  it("only Select owns options", () => {
    for (const type of ALL_VALUE_TYPES) {
      expect(VALUE_TYPE_CATALOG[type].hasOptions).toBe(type === "Select");
    }
  });
});
```

- [ ] **Step 4: Run the test suite, build, commit**

```bash
# use whatever script Step 1 confirmed, e.g.:
npm run test -- valueTypeRegistry
npm run build
git add src/modules/custom-fields/custom-fields/custom-field/src/presentation/registry/
git commit -m "feat: define frontend value-type catalog (Wave 2 Step 2.2)"
```

---

### Task 2: Shared EDIT control renderer — establish the pattern with Text + Number + Boolean

**Files:**
- Create: `.../custom-field/src/presentation/registry/renderCustomFieldControl.tsx`
- Test: co-located `renderCustomFieldControl.test.tsx`

Ports Text/Number/Boolean's branches from `WebhookFormCustomFieldsSection.tsx`'s existing
switch (lines ~62-130 as of this writing, re-verify against real current source — and cross-
check against at least 2 of the other 7 consumer sites to confirm they're genuinely
byte-identical for these 3 types before treating one site as canonical) into ONE shared
function every consumer site will call starting Task 7. Select and the divergent sites'
special props (`isViewMode`) are Tasks 3-5 — this task establishes the pattern with the 3
simplest, least-divergent types first, mirroring how the backend plan ported Text before
Select.

- [ ] **Step 1: Read and cross-check the real current source**

`Read` `WebhookFormCustomFieldsSection.tsx` in full (confirmed 8-consumer-site canonical
shape per the pre-plan analysis) AND at least `CreateLeadCustomFieldsSection.tsx` (another
`GenericSelect`-using, non-divergent site) to confirm the Text/Number/Boolean branches are
genuinely identical between them before porting — if they've drifted, that's itself a
finding to report, not silently paper over by picking one arbitrarily.

- [ ] **Step 2: Define the shared component's props and the Text/Number/Boolean branches**

```tsx
"use client";

import { Input } from "@core/ui/input";
import { Label } from "@core/ui/label";
import { Switch } from "@core/ui/switch";
import type { FieldConfig } from "@core/ui/forms/generic-form";

export interface CustomFieldControlProps {
  fc: FieldConfig;
  value: unknown;
  onChange: (value: unknown) => void;
  /** D9: FeatureDefinitionFormView.tsx needs this from day one, not bolted on later. */
  isViewMode?: boolean;
}

/** Ported verbatim from the 8 duplicated consumer sites' own toFieldInputValue helper. */
function toFieldInputValue(value: unknown): string {
  return value === undefined || value === null ? "" : String(value);
}

/**
 * The shared per-type edit control every consumer site (WebhookFormCustomFieldsSection.tsx
 * and 7 siblings) calls instead of hand-rolling its own switch (Wave 2 Step 2.2, D3). Keyed
 * on FieldConfig["type"], the vocabulary every site already receives via
 * customFieldsCrudIntegration.tsx's VALUE_TYPE_TO_FIELD_TYPE -- see the governing pre-plan
 * analysis for why this key was chosen over the raw CustomFieldValueTypeName.
 */
export function renderCustomFieldControl({ fc, value, onChange, isViewMode }: CustomFieldControlProps): React.ReactNode {
  if (fc.type === "switch") {
    return (
      <div key={fc.name} className="flex items-center justify-between">
        <Label htmlFor={fc.name} className="text-sm font-medium">
          {fc.label}
        </Label>
        <Switch
          id={fc.name}
          checked={Boolean(value)}
          onCheckedChange={(v) => onChange(v)}
          disabled={isViewMode}
        />
      </div>
    );
  }

  // Select is Task 3 -- this task intentionally does not handle fc.type === "select" yet.
  // Date is Task 4.

  return (
    <div key={fc.name} className="space-y-2">
      <Label htmlFor={fc.name} className="text-sm font-medium">
        {fc.label}
      </Label>
      <Input
        id={fc.name}
        type={fc.type === "number" ? "number" : "text"}
        value={toFieldInputValue(value)}
        onChange={(e) => onChange(e.target.value)}
        placeholder={fc.placeholder}
        required={fc.required}
        readOnly={isViewMode}
        className="text-sm"
      />
    </div>
  );
}
```

Verify the exact `Switch`/`Input`/`Label` prop names (`checked`/`onCheckedChange`/`disabled`
for `Switch`; `readOnly` support on `Input`) against the real `@core/ui/switch` and
`@core/ui/input` component source before finalizing — this plan's snippet is grounded in
`WebhookFormCustomFieldsSection.tsx`'s own usage but re-verify the prop names compile against
the actual component definitions, and confirm `Input` genuinely supports a `readOnly` prop
(if not, `disabled` may be the correct D9 mechanism instead — check how `FeatureDefinitionFormView.tsx`
itself currently implements `isViewMode` for its own Input-family fields before guessing).

- [ ] **Step 3: Write tests covering Text/Number/Boolean rendering and onChange wiring**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { renderCustomFieldControl } from "./renderCustomFieldControl";

describe("renderCustomFieldControl", () => {
  it("renders a text input for fc.type text and reports changes", async () => {
    const onChange = vi.fn();
    render(
      <>{renderCustomFieldControl({
        fc: { name: "cf_1", type: "text", label: "Nickname" },
        value: "",
        onChange,
      })}</>
    );
    const input = screen.getByLabelText("Nickname");
    await userEvent.type(input, "a");
    expect(onChange).toHaveBeenCalledWith("a");
  });

  it("renders a number input for fc.type number", () => {
    render(
      <>{renderCustomFieldControl({
        fc: { name: "cf_2", type: "number", label: "Score" },
        value: 5,
        onChange: vi.fn(),
      })}</>
    );
    expect(screen.getByLabelText("Score")).toHaveAttribute("type", "number");
  });

  it("renders a switch for fc.type switch and reports boolean changes", async () => {
    const onChange = vi.fn();
    render(
      <>{renderCustomFieldControl({
        fc: { name: "cf_3", type: "switch", label: "Active" },
        value: false,
        onChange,
      })}</>
    );
    await userEvent.click(screen.getByRole("switch", { name: "Active" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("disables the switch control when isViewMode is true (D9)", () => {
    render(
      <>{renderCustomFieldControl({
        fc: { name: "cf_4", type: "switch", label: "Active" },
        value: true,
        onChange: vi.fn(),
        isViewMode: true,
      })}</>
    );
    expect(screen.getByRole("switch", { name: "Active" })).toBeDisabled();
  });
});
```

Adjust selector/role queries once Step 2's real component names/roles are confirmed against
the actual `@core/ui/switch`/`@core/ui/input` implementations (e.g. does `Switch` render
with `role="switch"` — verify, don't assume).

- [ ] **Step 4: Run tests, build, commit**

```bash
npm run test -- renderCustomFieldControl
npm run build
git add .../registry/renderCustomFieldControl.tsx .../registry/renderCustomFieldControl.test.tsx
git commit -m "feat: shared edit control renderer for Text/Number/Boolean (Wave 2 Step 2.2)"
```

---

### Task 3: Add Date to the shared control renderer

**Files:** modify `renderCustomFieldControl.tsx` + its test.

Port the `fc.type === "date"` branch (`<DatePicker>`) from `WebhookFormCustomFieldsSection.tsx`
verbatim (re-verify exact current props — `id`/`type`/`value`/`onChange`/`required`, plus
confirm whether `DatePicker` supports a read-only/disabled prop for D9's `isViewMode`, since
the plan's Task 2 snippet doesn't cover it and this is where it must be added).

- [ ] Write a failing test (renders `DatePicker` for `fc.type === "date"`, reports `onChange`,
  respects `isViewMode`), implement, confirm passing.
- [ ] Build, test, commit: `git commit -m "feat: add Date to the shared control renderer (Wave 2 Step 2.2)"`

---

### Task 4: Add Select to the shared control renderer — the most complex task, D5/D6/D9 all apply here

**Files:** modify `renderCustomFieldControl.tsx` + its test.

Port the `fc.type === "select"` branch (`GenericSelect`, per D9's ruling — not the raw Radix
`Select` used by the 2 divergent sites, both of which get converted onto `GenericSelect` in
Task 7 rather than preserving their divergence). Read `WebhookFormCustomFieldsSection.tsx`'s
Select branch (verbatim source) AND `GenericSelect`'s own component definition (confirm the
real prop names: `options`/`value`/`onValueChange`/`placeholder`/`type="single"` as used
today) before writing this task's code.

- [ ] **D5: add client-side option-membership validation.** After the value change, before
  calling `onChange`, or as a separate `validate` export the consuming save-flow can call —
  design decision for the implementer, but it must be ORDINAL and CASE-SENSITIVE, mirroring
  the backend's `SelectValueTypeHandler.Validate` exactly (do not silently make it
  case-insensitive "to be more forgiving" — that would diverge from what the backend
  actually accepts, producing a confusing UX where the frontend says valid but the backend
  422s, or vice versa). Add a dedicated test proving a differently-cased value against a
  real configured option is rejected (mirrors the backend's own
  `Validate_ShouldPreserveCaseSensitivity_RejectingDifferentCasing` test, same intent,
  frontend side).
- [ ] **D6: add the `value === label` invariant comment** at the point this branch constructs
  its `onChange` payload — state explicitly that a synthetic option id must never be sent,
  only the label string, and why (points at the backend's `SelectValueTypeHandler`).
- [ ] **D9: `isViewMode` support** — confirm `GenericSelect` accepts a `disabled`
  (or equivalent) prop and wire it.
- [ ] Write tests: renders `GenericSelect` with the field's `options` for `fc.type ===
  "select"`, reports label-string changes via `onChange`, rejects/flags an out-of-list value
  per the new D5 validation, respects `isViewMode`.
- [ ] Build, test, commit: `git commit -m "feat: add Select to the shared control renderer, close option-membership validation gap (Wave 2 Step 2.2, D5/D6)"`

---

### Task 5: Read-side format-function table (mirrors `buildCustomFieldColumn`'s existing switch)

**Files:**
- Create: `.../registry/formatCustomFieldValue.ts` (or `.tsx` if any branch needs JSX, e.g.
  the Boolean branch's `<Badge>` — check Task 2-4's precedent for file-extension convention)
- Test: co-located test
- Modify: `SCRIPE-Frontend/src/core/crud/customFieldsExtension.tsx` — `buildCustomFieldColumn`'s
  switch (lines ~224-253 as of this writing, re-verify) now calls the new shared function
  instead of its own inline switch. **This is a `core` file — confirm the new shared module
  is importable from `core` without violating the "core never imports from modules" rule**
  (§3 of the pre-plan analysis: `customFieldsExtension.tsx` is explicitly the ONE legal
  extension-point boundary; the new registry module lives inside the `custom-fields` module,
  so `core` importing it directly would violate the same boundary this file's own doc
  comment describes). **Resolve this before writing code**: either (a) the format-function
  table itself lives in `core` (since Group D's dispatch key, raw `CustomFieldValueTypeName`,
  is already duplicated as a type in `core` per Group A — this may be the more architecturally
  correct home), keeping only the EDIT table (Task 2-4, keyed on `FieldConfig["type"]`, which
  `core` also already has via `GenericForm`'s own `FieldConfig` type) in the `custom-fields`
  module; or (b) `customFieldsExtension.tsx`'s `CustomFieldsExtensionApi` gets a new function
  member the module registers, the same pattern already used for `getFormFields`/`saveValues`.
  **Read `customFieldsExtension.tsx`'s own architecture doc comment (lines 1-14) carefully
  and pick the option consistent with its stated boundary rule** — do not guess; this is a
  real architectural decision the plan-writing pass could not fully resolve without deeper
  investigation the pre-plan analysis flagged as open (§7).

- [ ] Port the Number/Boolean/Date/Text-and-Select-fallthrough branches from
  `buildCustomFieldColumn`'s switch verbatim (locale-aware `toLocaleString`/
  `toLocaleDateString`, the `Badge` for Boolean, the `NaN` guards for Number/Date) into the
  new shared function(s), preserving the `EmptyCustomFieldCell`/`isEmptyCustomFieldValue`
  gating exactly as-is (that logic is type-BLIND, per the pre-plan analysis §1 Group G's own
  correction of the original task brief — do not touch it, it's correct and unrelated to
  per-type dispatch).
- [ ] Rewire `buildCustomFieldColumn` to call the new shared function instead of its inline
  switch. Zero-behavior-change bar: existing rendering (locale formatting, badge colors,
  em-dash empty state) must be pixel/text-identical to before.
- [ ] Add the "every type has a read/format entry" completeness test, mirroring Task 1's.
- [ ] Build, test, commit: `git commit -m "refactor: extract read-side format dispatch from buildCustomFieldColumn (Wave 2 Step 2.2)"`

---

### Task 6: Collapse the definitions-admin catalog duplication (Group B, D4)

**Files:**
- Modify: `CustomFieldListView.tsx` — replace `SELECT_VALUE_TYPE`, `NO_PLACEHOLDER_VALUE_TYPES`,
  `VALUE_TYPE_VARIANTS`, `valueTypeOptions`, `valueTypeLabels`, and all 4 `isVisible` guard
  sites (create-form pair + edit-form pair, ~lines 235/242/317/324/337-338 as of this
  writing) with lookups against Task 1's `VALUE_TYPE_CATALOG`/`ALL_VALUE_TYPES`.
- Modify: `InlineAddCustomFieldDialog.tsx` — same collapse for its own independently-declared
  `SELECT_VALUE_TYPE`/`NO_PLACEHOLDER_VALUE_TYPES`/hardcoded option array/`isVisible` guards.
- Modify or retire: `CustomFieldListView.valueTypeParity.test.ts` — this test's own header
  comment (per the pre-plan analysis §3) already names itself as "the Wave 0 stopgap" for
  exactly this collapse. Once both files consume the SAME catalog object (not two
  independently-maintained copies), the parity test either becomes trivially-always-true
  (in which case retire it, its job is done) or gets replaced by Task 1's own "5 complete
  entries" completeness test, which is the real, permanent version of what it was checking
  for. Do not silently delete it without confirming which; state the decision in this task's
  commit message.
- Test: `CustomFieldListView.optionsVisibility.test.tsx` (existing, pins a real prior shipped
  bug — the edit-form options-visibility guard — per the pre-plan analysis §1 Group B) must
  still pass UNCHANGED after this collapse; this is the sharpest regression risk in this
  task, since D4's whole point is removing the 2x in-file duplication that bug lived in.

- [ ] Replace every Group B site with a `VALUE_TYPE_CATALOG`/`ALL_VALUE_TYPES` lookup. The
  `isVisible` guards become e.g. `(form) => VALUE_TYPE_CATALOG[form.valueType as
  CustomFieldValueTypeName]?.hasPlaceholder` / `.hasOptions` — confirm this reads identically
  to the old `Set`/string-equality checks for every one of the 5 types, and that a genuinely
  invalid/unset `valueType` (mid-selection, before the user picks one) degrades the same way
  the old code did (the old `NO_PLACEHOLDER_VALUE_TYPES.has(String(form.valueType))` on an
  unset value evaluates falsy the same way an `?.` optional-chained lookup miss does — verify
  this equivalence explicitly, it's an easy off-by-behavior to introduce silently).
- [ ] Run `CustomFieldListView.optionsVisibility.test.tsx` and every other pre-existing test
  in both files UNCHANGED — this is the zero-behavior-change bar's sharpest test for this
  whole plan, given the bug this test pins.
- [ ] Build, test, commit: `git commit -m "refactor: collapse definitions-admin type-catalog duplication onto shared registry (Wave 2 Step 2.2, D4)"`

---

### Task 7: Rewire the 8 consumer sites onto the shared EDIT renderer

**Files (all 8, per the pre-plan analysis §1 Group E — CORRECTED 2026-08-17 during Task 4's
review: the original research undercounted the raw-Radix-`Select` sites at 2; Task 4's
reviewer independently read all 8 files' actual Select-rendering code and found 3, twice
verified — once in the original review, once in its scoped re-review. Use THIS list, not
§1 Group E's original count.):**
- `WebhookFormCustomFieldsSection.tsx` — uses `GenericSelect`
- `CreateLeadCustomFieldsSection.tsx` — uses `GenericSelect`
- `DefinitionFormCustomFieldsSection.tsx` — uses `GenericSelect`
- `SubmitDsrModal.tsx` — uses `GenericSelect`
- `SaveAsThemeModal.tsx` — uses `GenericSelect` for its custom-fields branch specifically
  (it also imports raw Radix `Select` for an unrelated, non-custom-field part of the same
  file — confirmed by reading the actual branch, do not let the import list alone mislead
  you)
- `TenantPlanStepCustomFields.tsx` (**divergent — currently raw Radix `Select`, converts to
  `GenericSelect` per D9's ruling, a real, visible UX change for this one site — call it out
  explicitly, don't bury it in a "no behavior change" commit**)
- `TemplateFormView.tsx` (**divergent, same raw-`Select`-to-`GenericSelect` conversion as
  `TenantPlanStepCustomFields.tsx`**)
- `FeatureDefinitionFormView.tsx` (**divergent on TWO axes, not one — corrected from the
  original single-axis "isViewMode only" framing: (a) it is ALSO raw Radix `Select`, same
  conversion as the 2 sites above; (b) it is the only site with `isViewMode` support. Both
  must be handled for this site, not just the isViewMode one.**)

This is 8 structurally-identical rewires (replace the local switch/if-chain with a call to
`renderCustomFieldControl`) plus 3 sites needing the Select-control conversion (one of which
ALSO needs the isViewMode fidelity check). Given the count, this task MAY be split into 2-3
smaller tasks by the plan's own execution loop if a single dispatch proves too large for one
reviewable diff — the implementer/controller should judge this at dispatch time rather than
force all 8 into one commit if the diff is unwieldy.

- [ ] For each site: replace the local per-type switch/if-chain with
  `{vm.customFieldConfigs.map((fc) => renderCustomFieldControl({ fc, value: ..., onChange:
  ..., isViewMode: ... }))}`, preserving each site's own surrounding layout/wrapper markup
  exactly (the shared renderer only replaces the INNER per-type branch, not the section
  header, add-trigger, or empty-state markup each site keeps), and removing each site's own
  now-redundant local `toFieldInputValue` helper.
- [ ] For `TenantPlanStepCustomFields.tsx`/`TemplateFormView.tsx`/`FeatureDefinitionFormView.tsx`:
  confirm the `GenericSelect` conversion is a deliberate, reviewed UX change (not silently
  absorbed) — add a note to the commit message naming the a11y/keyboard-behavior improvement
  explicitly. Recall Task 4's own review flagged a real a11y risk here (T1): these 3 sites'
  raw-Radix `Select` renders a native, HTML-labelable `<button>` trigger today, so their
  `<Label htmlFor={fc.name}>` associations currently WORK; `GenericSelect`'s trigger is a
  non-labelable `role="combobox"` div with no `aria-label`/`aria-labelledby` wiring (a
  pre-existing gap in the other 5 sites, confirmed NOT worsened by this plan for those 5 —
  but converting these 3 sites onto `GenericSelect` would newly break their currently-working
  label association unless this task also wires a proper `aria-label` (or equivalent) onto
  the shared renderer's Select branch as part of this conversion. Do not silently regress
  accessibility for these 3 sites — either fix `GenericSelect`'s labelling as part of this
  task, or explicitly flag it as a must-fix-before-merge blocker if it can't be resolved
  within this task's own scope.**
- [ ] For `FeatureDefinitionFormView.tsx`: add a dedicated test proving `isViewMode` disables
  every one of the 5 control types identically to its pre-rewire behavior, not just the ones
  its existing tests happened to cover.
- [ ] Run every pre-existing `.customfields.test.tsx` for all 8 consumer sites (confirmed to
  exist per the pre-plan analysis's own file inventory — `WebhookForm.customfields.test.tsx`,
  `useWebhookFormViewModel.customFields.test.tsx`, etc.) UNCHANGED except necessary
  import/setup updates.
- [ ] Build, test, commit (per-site or batched per the controller's own judgment at dispatch
  time): `git commit -m "refactor: rewire consumer sites onto the shared edit control renderer (Wave 2 Step 2.2)"`

---

### Task 8: Collapse the 4-way `CustomFieldValueTypeName` type redeclaration (Group A)

**Files:** `CustomFieldValueModel.ts` (canonical — confirmed the earliest/most complete
definition per Task 1's own re-export choice), `CustomFieldModel.ts`, `CustomField.ts`,
`customFieldsExtension.tsx`.

The 3 non-canonical redeclarations import from `CustomFieldValueModel.ts` instead of
independently redeclaring, EXCEPT `customFieldsExtension.tsx` — its own doc comment
(lines 24-31) states this duplication is DELIBERATE, because `core` cannot import from
`modules` (the same boundary rule §5 of the pre-plan analysis discusses for Task 5's own
architecture question). **`customFieldsExtension.tsx`'s copy stays a duplicate — this is not
a bug to fix, it's the one legitimate exception**, per its own documented reasoning. Only
collapse the 2 module-internal redeclarations (`CustomFieldModel.ts`, `CustomField.ts`) onto
`CustomFieldValueModel.ts`'s canonical type.

- [ ] Replace `CustomFieldModel.ts:19` and `CustomField.ts:23`'s independent redeclarations
  with an import from `CustomFieldValueModel.ts`. Confirm no circular-import issue (check the
  existing dependency direction between these 3 files before assuming this is safe).
- [ ] Run every test touching these 3 files unchanged.
- [ ] Build, test, commit: `git commit -m "refactor: collapse 2 of 4 CustomFieldValueTypeName redeclarations onto the canonical definition (Wave 2 Step 2.2)"`

---

### Task 9: `Descriptor` — define the backend interface member Step 2.1 deferred, now that this step is its real consumer

**Files:**
- Modify (backend, SCRIPE-Backend repo): `IValueTypeHandler.cs` — add the `Descriptor`
  member Step 2.1's own final review found ruled-in but dropped (see
  `reports/SCRIPE_CustomFields_Wave2_Step2.1_ValueTypeHandler_Pre_Plan_Analysis.md` §6/§7 and
  the ledger's Wave 2 Step 2.1 section for the full history).
- Modify (backend): all 5 `*ValueTypeHandler.cs` implementations — add their own `Descriptor`
  value.
- Modify (backend): `DependencyInjection.cs` if any registration-shape change is needed
  (unlikely, `Descriptor` is a property, not a constructor dependency).
- Design the shape grounded in what THIS plan's Task 1 `ValueTypeCatalogEntry` actually
  needs (label i18n key, badge variant, placeholder/options flags) — do not invent a
  speculative shape; `Descriptor`'s real job is backing exactly this frontend catalog, now
  that it exists, per Step 2.1's own §7 ruling that its shape should be grounded in real need
  rather than guessed in the abstract.

This is the one task in this plan that touches the BACKEND repo, not the frontend — flagged
explicitly so the implementer/controller doesn't skip it as out-of-scope. Whether frontend
Task 1's `VALUE_TYPE_CATALOG` should eventually be GENERATED from (or validated against) the
backend's `Descriptor` values via an API endpoint, versus staying hand-maintained in lockstep
(matching this module's own established "duplicate deliberately, document why" convention
per Group A), is a real open question this task's own implementer should note but not
necessarily resolve — hand-maintained parity (with Task 1's completeness test as the
guardrail) is almost certainly sufficient for 5 types and matches this codebase's existing
convention; a generated/validated approach is more plausible once the catalog grows
significantly (Wave 3+).

- [ ] Add `Descriptor` to the interface + all 5 handlers, following the shape decided above.
- [ ] Backend build/test (`scripe build backend`/`scripe test backend` from
  `D:/01_PROJECTS/SCRIPE`, never raw `dotnet`).
- [ ] Commit (backend repo): `git commit -m "feat: add IValueTypeHandler.Descriptor, deferred by Step 2.1 (Wave 2 Step 2.2)"`

---

### Task 10: i18n — new keys for D5's Select validation message

**Files:** `custom-field.en.ts`, `custom-field.ar.ts`.

D5 (Task 4) needs a real, localized error message for a rejected out-of-list Select value.
Add it under the existing `valueTypes` sibling structure, `{x}` interpolation convention
(D7), in lockstep across both locale files.

- [ ] Add the new key(s) (e.g. `customField.values.selectInvalidOption`, matching the
  backend's own `customFields.values.selectInvalidOption` naming for cross-stack
  consistency) to both locale files with real English and Arabic copy.
- [ ] Wire it into Task 4's Select validation.
- [ ] Build, test, commit: `git commit -m "feat: add localized Select validation message (Wave 2 Step 2.2, D7)"`

---

### Task 11: Component/integration test sweep + exit-gate proof

**Files:** new or extended test files across the touched module; no production code.

Prove the plan's own exit gate: does adding a 6th type now genuinely touch only Task 1's
catalog + Task 2-4's renderer + (if it owns options) Task 4's Select-adjacent logic, with
ZERO hand-editing of any of the 8 consumer sites, `CustomFieldListView.tsx`, or
`InlineAddCustomFieldDialog.tsx`? Per the backend Step 2.1 plan's own precedent, do NOT
actually add a stub 6th type in this plan (`Email` is Wave 3's real first new type, not a
throwaway proof) — instead, walk each of the 8+3 consumer/admin sites and confirm by
inspection that none contains a literal 5-case enumeration anymore, mirroring how the
backend's Task 10/final-review did its own module-wide grep sweep.

- [ ] Run a repo-wide search for the 5 literal type-name strings (`"Text"`, `"Number"`,
  `"Boolean"`, `"Date"`, `"Select"`) across the touched module, and for every hit outside
  `VALUE_TYPE_CATALOG`/tests, confirm it's either (a) a value flowing through the catalog
  itself, (b) the one legitimate `customFieldsExtension.tsx` duplication (Task 8's own
  documented exception), or (c) a genuine miss this task must fix or explicitly carry
  forward with a named reason — same discipline as the backend program's own final-grep
  sweep in Step 2.1.
- [ ] Add/confirm integration coverage: at least one test per consumer site proving its
  custom-fields section still round-trips a value of each of the 5 types through the shared
  renderer end-to-end (render → change → captured `onChange` value), not just unit-level
  renderer tests in isolation.
- [ ] Build, full test suite, commit: `git commit -m "test: exit-gate sweep + integration coverage for the frontend value-type registry (Wave 2 Step 2.2)"`

---

### Task 12: Ledger + design-spec closure (doc-only)

**Files:**
- Modify: `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` (superproject)
- Modify: `reports/SCRIPE_CustomFields_Value_Type_System_Design.md` §8 (mark Step 2.2
  complete, correct its "7 chains/4 forms" framing per D1)

Same structure as every prior ledger section in this program: summary blockquote, per-task
table, deferred items (at minimum: the definitions-vs-values `useEntityCustomFields.ts`
possible-duplicate-hook finding the research surfaced but this plan didn't scope in; D11's
perf defect, explicitly deferred; whichever of Task 6's parity-test retire-vs-replace
decision was made), full-range re-verification, final whole-branch review outcome, range end
state, closing status line.

- [ ] Write and commit both doc updates as this plan's final commit sequence (superproject),
  then bump the `SCRIPE-Backend` submodule pointer (Task 9's own commit) as a separate commit
  if Task 9 was executed in this same pass.
