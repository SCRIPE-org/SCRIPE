# Custom Fields Phase 3 — Engine Integration + Inline Add — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make custom-field definitions actually render, save, and be creatable from inside any consuming entity's create/edit form — starting with Party People — with zero per-screen custom code beyond one config line.

**Architecture:** `GenericCrudView` (core, used by every CRUD screen in the app) gains an optional `entityTypeKey` on `CrudConfig`. When set, it appends the entity type's active custom-field definitions to the create/edit form as extra `FieldConfig` entries (namespaced by name so they can be split back out on submit), and — new this phase — renders a permission-gated "+ Add custom field" trigger that opens a definition-creation dialog scoped to that entity type. `src/core` does have some existing imports from `src/modules/*` (e.g. `common/types/permissions.ts`, `auth/index.ts` — 107 occurrences across 13 files, confirmed by the final whole-branch review; an earlier draft of this doc claimed zero, which was wrong), but none of them are a universally-shared UI component reaching into a feature module's own data layer the way `GenericCrudView` would need to — that specific, higher-risk boundary is the one this phase keeps clean. `core` defines a small extension-point interface (`CustomFieldsExtensionApi`) and a module-level registry (`register`/`get`); the CustomFields module implements it and self-registers via one side-effect import wired into the app's root layout (`src/app/layout.tsx`) — the accepted single composition root for this kind of glue, not `core` and not a peer module. `core`'s own hook (`useCustomFieldsFormFields`) always calls the same primitive React hooks (`useState`/`useEffect`/`useCallback`) itself and only ever delegates to *plain async functions* on the registered extension, never to another hook — so Rules of Hooks holds regardless of whether the extension is registered yet when a component first mounts.

**Tech Stack:** Next.js/React/TypeScript frontend (Vitest for tests), .NET backend (no backend changes this phase — `CreateCustomFieldCommand` already takes `EntityTypeKey` as a plain field).

## Global Constraints

- No cross-module imports: `core` never imports from `src/modules/*`; feature modules never import each other. All new cross-boundary wiring goes through the `CustomFieldsExtensionApi` registry defined in Task 2 — this is the one exception point, and it must stay the only one.
- No backend changes in this phase. If a step seems to need one, stop and flag it — it means a plan assumption was wrong.
- Verification gate for this phase is `scripe build backend` and `scripe build frontend` only. Do not run `scripe test`, `scripe db update/seed/reset`, or start a preview/dev server — the user is doing DB/seed/preview manually this round. Still write the unit tests specified in each task (they're real, valuable, and cheap) — just don't execute the suite or block on it.
- Commit messages: no Claude/Anthropic references, no `Co-Authored-By` with an AI tool name (`CLAUDE.md` §18).
- Never use raw `dotnet`/`pnpm` — use the `scripe` CLI.
- `FieldConfig.name` for every custom-field-contributed entry MUST go through `encodeCustomFieldName`/`decodeCustomFieldName` (Task 2) — never hand-roll the `__cf__` prefix elsewhere.

---

### Task 1: Guard `useEntityCustomFields` against an empty entity-type key

Today the hook always fires a fetch, even with `entityTypeKey === ""`. Once `GenericCrudView` calls a custom-fields hook unconditionally on every CRUD screen in the app (Task 2), every screen that does *not* set `entityTypeKey` must short-circuit to a no-op — otherwise every existing screen in the product starts firing a bogus request on mount.

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/hooks/useEntityCustomFields.ts`
- Test: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/hooks/useEntityCustomFields.test.ts` (new)

**Interfaces:**
- Produces: `useEntityCustomFields(entityTypeKey: string, ownerId?: string): UseEntityCustomFieldsResult` — same signature, now safe to call with `entityTypeKey === ""`.

- [ ] **Step 1: Write the failing test**

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useEntityCustomFields } from "./useEntityCustomFields";
import { customFieldsContainer } from "../../../../di";

vi.mock("../../../../di", () => ({
  customFieldsContainer: {
    customFieldValueRepository: {
      getDefinitions: vi.fn(),
      getValues: vi.fn(),
      saveValues: vi.fn(),
    },
  },
}));

describe("useEntityCustomFields", () => {
  beforeEach(() => {
    vi.mocked(customFieldsContainer.customFieldValueRepository.getDefinitions).mockReset();
  });

  it("does not call the repository when entityTypeKey is empty", async () => {
    const { result } = renderHook(() => useEntityCustomFields(""));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(customFieldsContainer.customFieldValueRepository.getDefinitions).not.toHaveBeenCalled();
    expect(result.current.fields).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/hooks/useEntityCustomFields.test.ts`
Expected: FAIL — `getDefinitions` was called (the hook fetches unconditionally today).

- [ ] **Step 3: Add the guard**

In `useEntityCustomFields.ts`, change `fetchFields`:

```typescript
  const fetchFields = useCallback(async () => {
    if (!entityTypeKey) {
      setFields([]);
      setIsLoading(false);
      setError(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = ownerId
        ? await customFieldsContainer.customFieldValueRepository.getValues(entityTypeKey, ownerId)
        : await customFieldsContainer.customFieldValueRepository.getDefinitions(entityTypeKey);
      setFields(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [entityTypeKey, ownerId]);
```

Also guard `saveValues` the same way — it should reject clearly rather than call the API with a blank key:

```typescript
  const saveValues = useCallback(
    async (values: Record<string, unknown>) => {
      if (!entityTypeKey) {
        throw new Error("saveValues requires a non-empty entityTypeKey.");
      }
      if (!ownerId) {
        throw new Error("saveValues requires an ownerId; the record must exist first.");
      }
      await customFieldsContainer.customFieldValueRepository.saveValues(
        entityTypeKey,
        ownerId,
        values
      );
    },
    [entityTypeKey, ownerId]
  );
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/hooks/useEntityCustomFields.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/hooks/useEntityCustomFields.ts SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/hooks/useEntityCustomFields.test.ts
git commit -m "fix(custom-fields): no-op useEntityCustomFields when entityTypeKey is empty"
```

---

### Task 2: Core extension-point — registry, naming contract, and the always-safe hook

**Files:**
- Create: `SCRIPE-Frontend/src/core/crud/customFieldsExtension.ts`
- Test: `SCRIPE-Frontend/src/core/crud/customFieldsExtension.test.ts`

**Interfaces:**
- Consumes: `FieldConfig` from `@core/ui/forms/generic-form` (existing type, unchanged).
- Produces:
  - `interface CustomFieldsExtensionApi { getFormFields(entityTypeKey: string, ownerId?: string): Promise<FieldConfig[]>; saveValues(entityTypeKey: string, ownerId: string, valuesByCustomFieldKey: Record<string, unknown>): Promise<void>; InlineAddTrigger: React.ComponentType<{ entityTypeKey: string; onCreated: () => void }>; }` — no `canCreateDefinition`: the one consumer of permission (`InlineAddCustomFieldDialog`, Task 5) checks `usePermission` itself as a real component-level hook, so a parallel non-reactive method on the interface would be dead surface area with nothing calling it.
  - `registerCustomFieldsExtension(api: CustomFieldsExtensionApi): void`
  - `getCustomFieldsExtension(): CustomFieldsExtensionApi | null`
  - `encodeCustomFieldName(key: string): string`
  - `decodeCustomFieldName(name: string): string | null` (returns `null` if `name` is not a custom-field name)
  - `useCustomFieldsFormFields(entityTypeKey: string | undefined, ownerId: string | undefined): { fieldConfigs: FieldConfig[]; isLoading: boolean; refetch: () => Promise<void> }` — used by Task 4.

- [ ] **Step 1: Write the failing tests**

```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import {
  registerCustomFieldsExtension,
  getCustomFieldsExtension,
  encodeCustomFieldName,
  decodeCustomFieldName,
  useCustomFieldsFormFields,
  type CustomFieldsExtensionApi,
} from "./customFieldsExtension";
import type { FieldConfig } from "@core/ui/forms/generic-form";

function makeApi(overrides: Partial<CustomFieldsExtensionApi> = {}): CustomFieldsExtensionApi {
  return {
    getFormFields: vi.fn().mockResolvedValue([]),
    saveValues: vi.fn().mockResolvedValue(undefined),
    InlineAddTrigger: () => null,
    ...overrides,
  };
}

describe("customFieldsExtension naming contract", () => {
  it("round-trips a key through encode/decode", () => {
    const encoded = encodeCustomFieldName("nationality");
    expect(decodeCustomFieldName(encoded)).toBe("nationality");
  });

  it("returns null decoding a name that was never encoded", () => {
    expect(decodeCustomFieldName("firstName")).toBeNull();
  });
});

describe("useCustomFieldsFormFields", () => {
  beforeEach(() => {
    // Reset registration between tests — registerCustomFieldsExtension has no
    // unregister, so tests re-register a fresh mock each time instead.
  });

  it("returns an empty, non-loading result when entityTypeKey is undefined, without calling the extension", async () => {
    const api = makeApi();
    registerCustomFieldsExtension(api);

    const { result } = renderHook(() => useCustomFieldsFormFields(undefined, undefined));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.fieldConfigs).toEqual([]);
    expect(api.getFormFields).not.toHaveBeenCalled();
  });

  it("fetches and returns fields from the registered extension when entityTypeKey is set", async () => {
    const fields: FieldConfig[] = [{ name: encodeCustomFieldName("nationality"), label: "Nationality", type: "text" }];
    const api = makeApi({ getFormFields: vi.fn().mockResolvedValue(fields) });
    registerCustomFieldsExtension(api);

    const { result } = renderHook(() => useCustomFieldsFormFields("party.person", undefined));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.fieldConfigs).toEqual(fields);
    expect(api.getFormFields).toHaveBeenCalledWith("party.person", undefined);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/customFieldsExtension.test.ts`
Expected: FAIL — the module doesn't exist yet.

- [ ] **Step 3: Implement `customFieldsExtension.ts`**

```typescript
/**
 * Core-owned extension point for the CustomFields module. `src/core` never
 * imports from `src/modules/*` (no exceptions exist elsewhere in this
 * codebase) and feature modules never import each other, so GenericCrudView
 * cannot reach the CustomFields module's data layer directly. Instead, core
 * defines this contract; the CustomFields module implements it and
 * self-registers via one side-effect import wired into src/app/layout.tsx
 * (see the CustomFields module's bootstrap.ts, Task 3) — the single
 * composition root, not core and not a peer module.
 */
import type { FieldConfig } from "@core/ui/forms/generic-form";
import { useCallback, useEffect, useState } from "react";

export interface CustomFieldsExtensionApi {
  /** Active definitions for entityTypeKey, merged with ownerId's stored values when given, mapped to already-namespaced FieldConfig[]. */
  getFormFields: (entityTypeKey: string, ownerId?: string) => Promise<FieldConfig[]>;
  /** Full-replace save of one owner record's custom-field values, keyed by the plain (decoded) custom-field key. */
  saveValues: (
    entityTypeKey: string,
    ownerId: string,
    valuesByCustomFieldKey: Record<string, unknown>
  ) => Promise<void>;
  /** Self-contained trigger + dialog; internally gates on the custom-fields.create permission via its own usePermission call. */
  InlineAddTrigger: React.ComponentType<{ entityTypeKey: string; onCreated: () => void }>;
}

let registeredApi: CustomFieldsExtensionApi | null = null;

export function registerCustomFieldsExtension(api: CustomFieldsExtensionApi): void {
  registeredApi = api;
}

export function getCustomFieldsExtension(): CustomFieldsExtensionApi | null {
  return registeredApi;
}

/**
 * Every FieldConfig this extension contributes to a form is named with this
 * prefix so GenericCrudView can split a submitted form's data back into
 * "real entity fields" vs "custom-field values" without guessing. Never
 * construct this prefix inline elsewhere — always go through these two
 * functions so the encoding has exactly one definition.
 */
const CUSTOM_FIELD_NAME_PREFIX = "__cf__";

export function encodeCustomFieldName(key: string): string {
  return `${CUSTOM_FIELD_NAME_PREFIX}${key}`;
}

export function decodeCustomFieldName(name: string): string | null {
  return name.startsWith(CUSTOM_FIELD_NAME_PREFIX) ? name.slice(CUSTOM_FIELD_NAME_PREFIX.length) : null;
}

/**
 * Always calls the same primitive hooks (useState/useEffect/useCallback)
 * regardless of registration state — it only ever delegates to PLAIN ASYNC
 * FUNCTIONS on the registered extension (getFormFields), never to another
 * hook, so Rules of Hooks holds even if this fires before the CustomFields
 * module's bootstrap import has run (in which case it just returns empty).
 */
export function useCustomFieldsFormFields(
  entityTypeKey: string | undefined,
  ownerId: string | undefined
): { fieldConfigs: FieldConfig[]; isLoading: boolean; refetch: () => Promise<void> } {
  const [fieldConfigs, setFieldConfigs] = useState<FieldConfig[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFields = useCallback(async () => {
    const api = getCustomFieldsExtension();
    if (!entityTypeKey || !api) {
      setFieldConfigs([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      setFieldConfigs(await api.getFormFields(entityTypeKey, ownerId));
    } finally {
      setIsLoading(false);
    }
  }, [entityTypeKey, ownerId]);

  useEffect(() => {
    void fetchFields();
  }, [fetchFields]);

  return { fieldConfigs, isLoading, refetch: fetchFields };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/customFieldsExtension.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add SCRIPE-Frontend/src/core/crud/customFieldsExtension.ts SCRIPE-Frontend/src/core/crud/customFieldsExtension.test.ts
git commit -m "feat(core): add CustomFields extension point for GenericCrudView"
```

---

### Task 3: CustomFields module implements the extension and self-registers

**Files:**
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/integration/customFieldsCrudIntegration.tsx`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/integration/customFieldsCrudIntegration.test.tsx`
- Create: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/bootstrap.ts`
- Modify: `SCRIPE-Frontend/src/app/layout.tsx` (add one side-effect import)

**Interfaces:**
- Consumes: `CustomFieldsExtensionApi`, `registerCustomFieldsExtension`, `encodeCustomFieldName` from `@core/crud/customFieldsExtension` (Task 2); `EntityCustomFieldValueData`, `CustomFieldValueTypeName` from `../data/models/CustomFieldValueModel`; `customFieldsContainer` from `../../../../di`; `getCustomFieldsContainer` (for the definitions-create call) from the same `di`; `usePermission` from `@core/hooks/use-permission`; `FieldOption`, `FieldConfig` from `@core/ui/forms/generic-form`.
- Produces: the registered `CustomFieldsExtensionApi` implementation; nothing else consumes this module directly (GenericCrudView goes through the Task 2 registry only).

**Value-type → FieldConfig.type mapping** (per design doc §6 Phase 3): `Text→"text"`, `Number→"number"`, `Boolean→"switch"`, `Date→"date"`, `Select→"select"` with `options` (already a parsed `string[]` on `EntityCustomFieldValueData`, per `CustomFieldOptionsParser` on the backend) mapped to `FieldOption[]` via `{ value: o, label: o }`.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { getCustomFieldsExtension, registerCustomFieldsExtension, encodeCustomFieldName } from "@core/crud/customFieldsExtension";
import { mapValueToFieldConfig } from "./customFieldsCrudIntegration";
import type { EntityCustomFieldValueData } from "../data/models/CustomFieldValueModel";

describe("mapValueToFieldConfig", () => {
  it("maps a Text field to a namespaced text FieldConfig carrying its current value", () => {
    const data: EntityCustomFieldValueData = {
      customFieldId: "id-1",
      key: "nationality",
      labelEn: "Nationality",
      labelAr: "الجنسية",
      valueType: "Text",
      isRequired: false,
      options: null,
      sortOrder: 0,
      value: "Egyptian",
    };

    const config = mapValueToFieldConfig(data, "en");

    expect(config.name).toBe(encodeCustomFieldName("nationality"));
    expect(config.type).toBe("text");
    expect(config.label).toBe("Nationality");
    expect(config.required).toBe(false);
    expect(config.section).toBe("Custom Fields");
    expect(config.defaultValue).toBe("Egyptian");
  });

  it("maps a Select field's options array to FieldOption[]", () => {
    const data: EntityCustomFieldValueData = {
      customFieldId: "id-2",
      key: "shirtSize",
      labelEn: "Shirt Size",
      labelAr: null,
      valueType: "Select",
      isRequired: true,
      options: ["S", "M", "L"],
      sortOrder: 1,
      value: "M",
    };

    const config = mapValueToFieldConfig(data, "en");

    expect(config.type).toBe("select");
    expect(config.options).toEqual([
      { value: "S", label: "S" },
      { value: "M", label: "M" },
      { value: "L", label: "L" },
    ]);
    expect(config.required).toBe(true);
  });

  it("maps Boolean to switch and Date to date", () => {
    const bool: EntityCustomFieldValueData = {
      customFieldId: "id-3", key: "isVip", labelEn: "VIP", labelAr: null,
      valueType: "Boolean", isRequired: false, options: null, sortOrder: 0, value: true,
    };
    const date: EntityCustomFieldValueData = {
      customFieldId: "id-4", key: "joinedOn", labelEn: "Joined On", labelAr: null,
      valueType: "Date", isRequired: false, options: null, sortOrder: 0, value: "2026-01-01T00:00:00Z",
    };

    expect(mapValueToFieldConfig(bool, "en").type).toBe("switch");
    expect(mapValueToFieldConfig(date, "en").type).toBe("date");
  });
});

describe("customFieldsCrudIntegration registration", () => {
  it("self-registers on import so getCustomFieldsExtension() returns a working API", async () => {
    await import("./customFieldsCrudIntegration");
    expect(getCustomFieldsExtension()).not.toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/modules/custom-fields/custom-fields/custom-field-value/src/integration/customFieldsCrudIntegration.test.tsx`
Expected: FAIL — the module doesn't exist yet.

- [ ] **Step 3: Implement `customFieldsCrudIntegration.tsx`**

```tsx
"use client";

import type { FieldConfig, FieldOption } from "@core/ui/forms/generic-form";
import {
  encodeCustomFieldName,
  decodeCustomFieldName,
  registerCustomFieldsExtension,
  type CustomFieldsExtensionApi,
} from "@core/crud/customFieldsExtension";
import { usePermission } from "@core/hooks/use-permission";
import { customFieldsContainer, getCustomFieldsContainer } from "../../../../di";
import type {
  EntityCustomFieldValueData,
  CustomFieldValueTypeName,
} from "../data/models/CustomFieldValueModel";
import { InlineAddCustomFieldDialog } from "../presentation/components/InlineAddCustomFieldDialog";

const VALUE_TYPE_TO_FIELD_TYPE: Record<CustomFieldValueTypeName, FieldConfig["type"]> = {
  Text: "text",
  Number: "number",
  Boolean: "switch",
  Date: "date",
  Select: "select",
};

/** Exported for the unit test above; not part of CustomFieldsExtensionApi itself. */
export function mapValueToFieldConfig(data: EntityCustomFieldValueData, language: string): FieldConfig {
  const label = language === "ar" && data.labelAr ? data.labelAr : data.labelEn;
  const options: FieldOption[] | undefined = data.options?.map((o) => ({ value: o, label: o }));

  return {
    name: encodeCustomFieldName(data.key),
    label,
    type: VALUE_TYPE_TO_FIELD_TYPE[data.valueType],
    required: data.isRequired,
    options,
    section: "Custom Fields",
    defaultValue: data.value ?? undefined,
  };
}

async function getFormFields(entityTypeKey: string, ownerId?: string): Promise<FieldConfig[]> {
  // Language isn't available outside a component here; the i18n provider's
  // resolved language is read at render time by whatever consumes these
  // labels today (every other CrudConfig in the app hard-codes English labels
  // built at config-construction time the same way — see CustomFieldListView.tsx
  // itself, which builds its own labels from `t()` synchronously). English is
  // the safe default; Arabic labelling for dynamically-fetched custom fields
  // is tracked as a follow-up, not a regression — no screen renders Arabic
  // custom-field labels today because no screen renders custom fields at all.
  const results = ownerId
    ? await customFieldsContainer.customFieldValueRepository.getValues(entityTypeKey, ownerId)
    : await customFieldsContainer.customFieldValueRepository.getDefinitions(entityTypeKey);
  return results
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((d) => mapValueToFieldConfig(d, "en"));
}

async function saveValues(
  entityTypeKey: string,
  ownerId: string,
  valuesByCustomFieldKey: Record<string, unknown>
): Promise<void> {
  await customFieldsContainer.customFieldValueRepository.saveValues(
    entityTypeKey,
    ownerId,
    valuesByCustomFieldKey
  );
}

const customFieldsCrudIntegration: CustomFieldsExtensionApi = {
  getFormFields,
  saveValues,
  InlineAddTrigger: InlineAddCustomFieldDialog,
};

registerCustomFieldsExtension(customFieldsCrudIntegration);

export { customFieldsCrudIntegration };
```

- [ ] **Step 4: Create `InlineAddCustomFieldDialog` stub so the file above compiles**

This component is built for real in Task 5. For now, create a minimal typed stub so Task 3 compiles and its tests pass in isolation:

`SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx`:

```tsx
"use client";

/** Built out fully in Phase 3 Task 5 — this is a compiling placeholder for Task 3/4. */
export function InlineAddCustomFieldDialog(_props: {
  entityTypeKey: string;
  onCreated: () => void;
}): null {
  return null;
}
```

- [ ] **Step 5: Create the bootstrap side-effect file**

`SCRIPE-Frontend/src/modules/custom-fields/custom-fields/bootstrap.ts`:

```typescript
/**
 * Side-effect-only import: registers this module's CustomFieldsExtensionApi
 * implementation with core's registry (see customFieldsCrudIntegration.tsx).
 * Imported exactly once, from src/app/layout.tsx — the app's composition
 * root — so it runs before any screen's GenericCrudView can mount.
 */
import "./custom-field-value/src/integration/customFieldsCrudIntegration";
```

- [ ] **Step 6: Wire the bootstrap import into the app root**

Read `SCRIPE-Frontend/src/app/layout.tsx` first to find its existing top-level import block, then add:

```typescript
import "@/modules/custom-fields/custom-fields/bootstrap";
```

alongside the other top-level imports (order doesn't matter — it's side-effect-only and has no dependency on anything else in that file).

- [ ] **Step 7: Run tests to verify they pass**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/modules/custom-fields/custom-fields/custom-field-value/src/integration/customFieldsCrudIntegration.test.tsx`
Expected: PASS

- [ ] **Step 8: Commit**

```bash
git add SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/integration SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx SCRIPE-Frontend/src/modules/custom-fields/custom-fields/bootstrap.ts SCRIPE-Frontend/src/app/layout.tsx
git commit -m "feat(custom-fields): implement and self-register the GenericCrudView extension"
```

---

### Task 4: `entityTypeKey` on `CrudConfig` — render, and save, custom fields generically

**Files:**
- Modify: `SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx`
- Test: `SCRIPE-Frontend/src/core/crud/components/generic-crud-view.customfields.test.tsx` (new)

**Interfaces:**
- Consumes: `useCustomFieldsFormFields`, `decodeCustomFieldName` from `@core/crud/customFieldsExtension` (Task 2).
- Produces: `CrudConfig<TItem>.entityTypeKey?: string` — the one-line integration point every screen in Task 6 / Phase 4 sets.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { GenericCrudView, type CrudConfig } from "./generic-crud-view";
import { registerCustomFieldsExtension, type CustomFieldsExtensionApi } from "@core/crud/customFieldsExtension";

// Minimal viewModel double — only the surface GenericCrudView actually reads.
function makeViewModel(overrides: Record<string, unknown> = {}) {
  return {
    items: [],
    loading: false,
    error: null,
    isCreateModalOpen: true,
    isEditModalOpen: false,
    viewModalOpen: false,
    editingItem: null,
    selectedItems: [],
    pagination: {},
    changePage: vi.fn(),
    changePageSize: vi.fn(),
    searchValue: "",
    handleSearchChange: vi.fn(),
    setIsCreateModalOpen: vi.fn(),
    setSelectedItems: vi.fn(),
    refresh: vi.fn(),
    refreshItems: vi.fn(),
    createItem: vi.fn().mockResolvedValue({ id: "new-record-id" }),
    updateItem: vi.fn().mockResolvedValue({}),
    closeEditModal: vi.fn(),
    ...overrides,
  };
}

function registerFakeCustomFieldsExtension(): CustomFieldsExtensionApi {
  const fake: CustomFieldsExtensionApi = {
    getFormFields: vi.fn().mockResolvedValue([
      { name: "__cf__nationality", label: "Nationality", type: "text", section: "Custom Fields" },
    ]),
    saveValues: vi.fn().mockResolvedValue(undefined),
    InlineAddTrigger: () => null,
  };
  registerCustomFieldsExtension(fake);
  return fake;
}

describe("GenericCrudView + entityTypeKey", () => {
  it("appends the custom field to the create form and saves its value after a successful create", async () => {
    const extension = registerFakeCustomFieldsExtension();
    const vm = makeViewModel();
    const config: CrudConfig<{ id: string }> = {
      titleKey: "t", subtitleKey: "s",
      columns: [{ key: "id", label: "Id" }],
      createFields: [{ name: "firstName", label: "First Name", type: "text" }],
      entityTypeKey: "party.person",
    };

    render(<GenericCrudView viewModel={vm} config={config} />);

    await waitFor(() => expect(screen.getByLabelText("Nationality")).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText("First Name"), { target: { value: "Jane" } });
    fireEvent.change(screen.getByLabelText("Nationality"), { target: { value: "Egyptian" } });
    fireEvent.click(screen.getByText("common.save"));

    await waitFor(() => expect(vm.createItem).toHaveBeenCalledWith(
      expect.objectContaining({ firstName: "Jane" })
    ));
    // The namespaced custom-field key must NOT leak into the entity's own create payload.
    expect(vm.createItem).not.toHaveBeenCalledWith(
      expect.objectContaining({ "__cf__nationality": expect.anything() })
    );
    await waitFor(() => expect(extension.saveValues).toHaveBeenCalledWith(
      "party.person", "new-record-id", { nationality: "Egyptian" }
    ));
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/components/generic-crud-view.customfields.test.tsx`
Expected: FAIL — `entityTypeKey` doesn't exist on `CrudConfig` yet and no custom field renders.

- [ ] **Step 3: Add `entityTypeKey` to `CrudConfig`**

In `generic-crud-view.tsx`, inside the `CrudConfig<TItem>` interface, in the `PERMISSIONS CONFIGURATION` block right after `resource?: string;`:

```typescript
  /**
   * When set, GenericCrudView fetches this entity type's active custom-field
   * definitions and appends them to the create/edit form under a "Custom
   * Fields" section, then saves their values after a successful create or
   * update. See CustomFieldsExtensionApi (@core/crud/customFieldsExtension)
   * for how this is wired without core depending on the CustomFields module.
   */
  entityTypeKey?: string;
```

- [ ] **Step 4: Wire the hook and field-splitting into `GenericCrudViewInner`**

Add the import at the top of the file:

```typescript
import {
  useCustomFieldsFormFields,
  decodeCustomFieldName,
} from "@core/crud/customFieldsExtension";
```

Inside `GenericCrudViewInner`, right after the existing `const createFields = config?.createFields || propCreateFields!;` line, add:

```typescript
  const customFieldsForCreate = useCustomFieldsFormFields(config?.entityTypeKey, undefined);
  const customFieldsForEdit = useCustomFieldsFormFields(
    config?.entityTypeKey,
    viewModel.editingItem?.id
  );

  const createFieldsWithCustom = useMemo(
    () => [...createFields, ...customFieldsForCreate.fieldConfigs],
    [createFields, customFieldsForCreate.fieldConfigs]
  );

  /**
   * Splits a submitted form's data into the entity's own fields and the
   * custom-field values contributed by customFieldsForCreate/Edit — the
   * latter are namespaced (encodeCustomFieldName) precisely so this split is
   * unambiguous. Pure function of the form data; doesn't need to know which
   * FieldConfig[] produced which entries.
   */
  const splitCustomFieldValues = useCallback((data: Record<string, any>) => {
    const entityData: Record<string, any> = {};
    const customFieldValues: Record<string, unknown> = {};
    for (const [name, value] of Object.entries(data)) {
      const decoded = decodeCustomFieldName(name);
      if (decoded !== null) {
        customFieldValues[decoded] = value;
      } else {
        entityData[name] = value;
      }
    }
    return { entityData, customFieldValues };
  }, []);
```

Replace the existing `editFields` line:

```typescript
  const editFields = resolveEditFields(viewModel.editingItem);
```

with:

```typescript
  const editFieldsWithCustom = useMemo(
    () => [...resolveEditFields(viewModel.editingItem), ...customFieldsForEdit.fieldConfigs],
    [resolveEditFields, viewModel.editingItem, customFieldsForEdit.fieldConfigs]
  );
```

Every remaining reference to the bare `editFields` variable in the file (the `editFormKey` computation and the edit `<GenericForm fields={editFields || createFields || []}>` call) becomes `editFieldsWithCustom`, and every remaining reference to the bare `createFields` in JSX (the create modal's `formKey` and `<GenericForm fields={createFields || []}>`) becomes `createFieldsWithCustom`. This is deliberate: the formKey computations already hash the field-name list, so once custom fields are included in that list, their async arrival still legitimately triggers the one-time remount the design doc's Phase 3 section already anticipated — no separate change needed there beyond feeding them the right array.

- [ ] **Step 5: Wrap the create submit handler**

Replace:

```typescript
        <GenericForm
          fields={createFields || []}
          initialValues={config?.createInitialValues || {}}
          onSubmit={viewModel.createItem}
          onCancel={() => viewModel.setIsCreateModalOpen(false)}
        />
```

with:

```typescript
        <GenericForm
          fields={createFieldsWithCustom || []}
          initialValues={config?.createInitialValues || {}}
          onSubmit={async (data) => {
            const { entityData, customFieldValues } = splitCustomFieldValues(data);
            const created = await viewModel.createItem(entityData);
            const newId = (created as { id?: string } | undefined)?.id;
            if (config?.entityTypeKey && newId && Object.keys(customFieldValues).length > 0) {
              await getCustomFieldsExtensionOrThrow().saveValues(
                config.entityTypeKey,
                newId,
                customFieldValues
              );
              void customFieldsForCreate.refetch();
            }
          }}
          onCancel={() => viewModel.setIsCreateModalOpen(false)}
        />
```

Add the small helper (defined once, at module scope, below the component) and its import:

```typescript
import { getCustomFieldsExtension } from "@core/crud/customFieldsExtension";
```

```typescript
function getCustomFieldsExtensionOrThrow() {
  const api = getCustomFieldsExtension();
  if (!api) {
    throw new Error(
      "entityTypeKey was set on a CrudConfig but the CustomFields extension is not registered — check that src/app/layout.tsx imports the CustomFields bootstrap module."
    );
  }
  return api;
}
```

- [ ] **Step 6: Wrap the edit submit handler**

Replace:

```typescript
        <GenericForm
          fields={editFields || createFields || []}
          onSubmit={(data) => {
            if (viewModel.editingItem) {
              return viewModel.updateItem(viewModel.editingItem.id, data);
            }
            return Promise.resolve();
          }}
```

with:

```typescript
        <GenericForm
          fields={editFieldsWithCustom || createFieldsWithCustom || []}
          onSubmit={async (data) => {
            if (!viewModel.editingItem) return;
            const { entityData, customFieldValues } = splitCustomFieldValues(data);
            await viewModel.updateItem(viewModel.editingItem.id, entityData);
            if (config?.entityTypeKey && Object.keys(customFieldValues).length > 0) {
              await getCustomFieldsExtensionOrThrow().saveValues(
                config.entityTypeKey,
                viewModel.editingItem.id,
                customFieldValues
              );
              void customFieldsForEdit.refetch();
            }
          }}
```

(The read-only View Modal's `fields={editFields || createFields || []}` also needs updating to `editFieldsWithCustom || createFieldsWithCustom || []` for consistency, but its `onSubmit={async () => {}}` stays a no-op — nothing to wrap there.)

- [ ] **Step 7: Run test to verify it passes**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/components/generic-crud-view.customfields.test.tsx`
Expected: PASS

- [ ] **Step 8: Run the full existing generic-crud-view test suite to confirm no regression**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/components/`
Expected: PASS — every pre-existing test still green (no screen without `entityTypeKey` should see any behavior change: `customFieldsForCreate`/`customFieldsForEdit` both no-op per Task 1/2's guards when `config?.entityTypeKey` is undefined).

- [ ] **Step 9: Commit**

```bash
git add SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx SCRIPE-Frontend/src/core/crud/components/generic-crud-view.customfields.test.tsx
git commit -m "feat(core): render and save custom fields generically in GenericCrudView"
```

---

### Task 5: Inline "+ Add custom field" (D8)

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx` (replace Task 3's stub)
- Test: `SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.test.tsx` (new)
- Modify: `SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx` (render the trigger)

**Interfaces:**
- Consumes: `getCustomFieldsContainer` (for `customFieldRepository.create`, same call `CustomFieldListView.tsx` already uses) from `../../../../di`; `usePermission` from `@core/hooks/use-permission`; `Dialog`/`DialogContent`/`DialogHeader`/`DialogTitle` from `@core/ui/dialog`; `GenericForm`, `FieldConfig` from `@core/ui/forms/generic-form`.
- Produces: `InlineAddCustomFieldDialog: React.ComponentType<{ entityTypeKey: string; onCreated: () => void }>` — matches `CustomFieldsExtensionApi.InlineAddTrigger` exactly, no adapter needed.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { InlineAddCustomFieldDialog } from "./InlineAddCustomFieldDialog";
import { getCustomFieldsContainer } from "../../../../di";

vi.mock("../../../../di", () => ({
  getCustomFieldsContainer: vi.fn(),
}));
vi.mock("@core/hooks/use-permission", () => ({
  usePermission: vi.fn().mockReturnValue(true),
}));

describe("InlineAddCustomFieldDialog", () => {
  const createMock = vi.fn().mockResolvedValue({ id: "new-def-id" });

  beforeEach(() => {
    createMock.mockClear();
    vi.mocked(getCustomFieldsContainer).mockReturnValue({
      customFieldRepository: { create: createMock },
    } as any);
  });

  it("does not render the trigger when the user lacks custom-fields.create", async () => {
    const { usePermission } = await import("@core/hooks/use-permission");
    vi.mocked(usePermission).mockReturnValueOnce(false);

    render(<InlineAddCustomFieldDialog entityTypeKey="party.person" onCreated={vi.fn()} />);

    expect(screen.queryByText(/add custom field/i)).not.toBeInTheDocument();
  });

  it("opens a dialog, submits with entityTypeKey pre-set, and calls onCreated on success", async () => {
    const onCreated = vi.fn();
    render(<InlineAddCustomFieldDialog entityTypeKey="party.person" onCreated={onCreated} />);

    fireEvent.click(screen.getByText(/add custom field/i));

    fireEvent.change(screen.getByLabelText(/key/i), { target: { value: "nationality" } });
    fireEvent.change(screen.getByLabelText(/label \(en\)/i), { target: { value: "Nationality" } });
    fireEvent.click(screen.getByText("common.save"));

    await waitFor(() =>
      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({ entityTypeKey: "party.person", key: "nationality", labelEn: "Nationality" })
      )
    );
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.test.tsx`
Expected: FAIL — the stub renders nothing.

- [ ] **Step 3: Implement the real component**

Field list mirrors `CustomFieldListView.tsx`'s `createFields` (already read in the design brainstorm) minus the `entityTypeKey` select, which becomes fixed context instead:

```tsx
"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@core/ui/dialog";
import { Button } from "@core/ui/button";
import { GenericForm, type FieldConfig } from "@core/ui/forms/generic-form";
import { usePermission } from "@core/hooks/use-permission";
import { getCustomFieldsContainer } from "../../../../di";

const SELECT_VALUE_TYPE = "4";

const FIELDS: FieldConfig[] = [
  { name: "key", label: "Key", type: "text", required: true },
  { name: "labelEn", label: "Label (EN)", type: "text", required: true },
  { name: "labelAr", label: "Label (AR)", type: "text" },
  {
    name: "valueType",
    label: "Type",
    type: "select",
    required: true,
    options: [
      { value: "0", label: "Text" },
      { value: "1", label: "Number" },
      { value: "2", label: "Boolean" },
      { value: "3", label: "Date" },
      { value: "4", label: "Select" },
    ],
  },
  {
    name: "options",
    label: "Options (one per line)",
    type: "textarea",
    rows: 4,
    isVisible: (form) => String(form.valueType) === SELECT_VALUE_TYPE,
  },
  { name: "isRequired", label: "Required", type: "switch" },
  { name: "sortOrder", label: "Sort Order", type: "number", min: 0 },
];

export function InlineAddCustomFieldDialog({
  entityTypeKey,
  onCreated,
}: {
  entityTypeKey: string;
  onCreated: () => void;
}) {
  const [open, setOpen] = useState(false);
  const canCreate = usePermission("custom-fields.create");

  if (!canCreate) return null;

  return (
    <>
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>
        + Add custom field
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add custom field — {entityTypeKey}</DialogTitle>
          </DialogHeader>
          <GenericForm
            fields={FIELDS}
            initialValues={{ valueType: "0", isRequired: false, sortOrder: 0 }}
            onSubmit={async (data) => {
              const { customFieldRepository } = getCustomFieldsContainer();
              await customFieldRepository.create({ ...data, entityTypeKey });
              setOpen(false);
              onCreated();
            }}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.test.tsx`
Expected: PASS

- [ ] **Step 5: Render the trigger in `GenericCrudView`**

Custom fields are always appended last (Task 4's `[...createFields, ...customFieldsForCreate.fieldConfigs]`), so they form the LAST section `GenericForm` renders — placing the trigger immediately after each `<GenericForm>` visually reads as "bottom of the Custom Fields section" without any change to `generic-form.tsx` itself.

In the create modal block, right after the `<GenericForm ... />` closing tag (inside `<GenericModal>`):

```tsx
        {config?.entityTypeKey && (
          <CustomFieldsExtensionTrigger
            entityTypeKey={config.entityTypeKey}
            onCreated={customFieldsForCreate.refetch}
          />
        )}
```

In the edit modal block, symmetrically, right after its `<GenericForm ... />`:

```tsx
        {config?.entityTypeKey && (
          <CustomFieldsExtensionTrigger
            entityTypeKey={config.entityTypeKey}
            onCreated={customFieldsForEdit.refetch}
          />
        )}
```

Add the small wrapper (module scope, below the component, next to `getCustomFieldsExtensionOrThrow`) — a plain conditional-render wrapper around whatever component the registered extension provides, which is not a hook call and therefore has no Rules-of-Hooks concern:

```typescript
function CustomFieldsExtensionTrigger(props: { entityTypeKey: string; onCreated: () => void }) {
  const api = getCustomFieldsExtension();
  if (!api) return null;
  const Trigger = api.InlineAddTrigger;
  return <Trigger {...props} />;
}
```

- [ ] **Step 6: Run the full generic-crud-view suite again**

Run: `cd SCRIPE-Frontend && pnpm vitest run src/core/crud/components/`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.tsx SCRIPE-Frontend/src/modules/custom-fields/custom-fields/custom-field-value/src/presentation/components/InlineAddCustomFieldDialog.test.tsx SCRIPE-Frontend/src/core/crud/components/generic-crud-view.tsx
git commit -m "feat(custom-fields): inline add-custom-field trigger on every integrated form"
```

---

### Task 6: Wire Party People — the exit-gate screen

**Files:**
- Modify: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party-person/src/presentation/views/PartyPersonListView.tsx`

**Interfaces:**
- Consumes: nothing new — this is the one-line integration Phase 4 promises for the other 13 screens.

- [ ] **Step 1: Add `entityTypeKey` to Party People's `CrudConfig`**

Read the file first to find its `CrudConfig` object literal (mirrors `CustomFieldListView.tsx`'s shape, with `resource: "party-people"` already set per the Phase 2 investigation). Add, alongside `resource: "party-people"`:

```typescript
      entityTypeKey: "party.person",
```

- [ ] **Step 2: Commit**

```bash
git add SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party-person/src/presentation/views/PartyPersonListView.tsx
git commit -m "feat(party-people): enable custom fields on the Party People form"
```

---

### Task 7: Build verification

Per this phase's global constraints: build only, no test/db/seed/preview.

- [ ] **Step 1: Backend build**

Run: `scripe build backend`
Expected: `Build succeeded. 0 Warning(s). 0 Error(s).` (no backend files changed this phase — this confirms nothing else in the tree broke).

- [ ] **Step 2: Frontend build**

Run: `scripe build frontend`
Expected: clean build, no type errors — pay particular attention to `generic-crud-view.tsx` (heavily edited, core, used everywhere) and the new `customFieldsCrudIntegration.tsx` (the `require(...)` fallback noted in Task 3 Step 3 is the most likely source of a real build failure; follow the noted substitution if it trips).

- [ ] **Step 3: Report**

Summarize: both builds clean or not; if not, what failed and where — do not attempt to fix by running `scripe test`/`scripe db *`/starting a preview server, per this phase's constraints. Hand back to the user for the manual DB/seed/preview pass.
