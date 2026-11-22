---
name: scripe-frontend
description: Guides Next.js 16 frontend development, sub-module architecture, MVVM data flow, Nexus design tokens, and mandatory @core/ui/* primitives.
---

# SCRIPE Frontend Architecture & Design System Standards

> Mandatory engineering manual for all frontend development in the SCRIPE platform (Next.js 15/16, React 19, Tailwind CSS, TypeScript 5.7+).

---

## 1. Sub-Module Directory Isolation

Every module feature lives in a named sub-module directory (`src/modules/{workspace}/{module}/core/` or `src/modules/{module}/{sub-module}/`).
Module root contains ONLY:
- `di.ts` (sub-module DI container)
- `index.ts` (public barrel exports)
- `{sub-module}/` (one directory per feature/page)

> ⚠️ **STRICT PROHIBITION:**  
> **NEVER** create a root-level `src/` or `locales/` folder inside any module. All code and translations must live inside a named sub-module directory.

---

## 2. Strict SOLID Data Flow

```
View → ViewModel (hook) → Repository → Service → IApiService → HTTP
```

### Layer Rules
1. **Views & Components (`presentation/`):** Render UI only using `@core/ui/*` primitives. Never import `IApiService` or DTO models.
2. **ViewModels (`presentation/viewmodels/`):** React state, TanStack Query, and UI business logic. Consume repositories via the DI container.
3. **Repositories (`data/repositories/`):** Call data services and map DTO models to Domain Entities using Mappers.
4. **Services (`data/services/`):** Execute HTTP calls using `IApiService`. Endpoints are co-located in `*.endpoints.ts`.
5. **Entities (`domain/entities/`):** Pure models with computed getters and `.copyWith()`.

---

## 3. Mandatory `@core/ui/*` Design System

**NEVER use native HTML form elements.** Always import primitives from `@core/ui/*`:

| Native Element | Mandatory SCRIPE Primitive |
|---|---|
| `<input>` | `<Input>` from `@core/ui/input` |
| `<button>` | `<Button>` from `@core/ui/button` |
| `<select>` | `<Select>` from `@core/ui/select` |
| `<textarea>` | `<Textarea>` from `@core/ui/textarea` |
| `<dialog>` | `<Dialog>` from `@core/ui/dialog` |
| `<div className="rounded-xl border ...">` | `<Card>` from `@core/ui/card` |
| `<span className="badge">` | `<Badge>` from `@core/ui/badge` |

For complete token values, dark/light theme classes, and card anatomy rules, see [nexus-tokens.md](references/nexus-tokens.md).

---

## 4. Founder UI, Theme Contrast & `GenericCrudView` Governance

1. **CSS Substring Selector Prohibition (`[class*="bg-nx-accent"]`):**
   - **NEVER** use wildcard substring selectors like `[class*="bg-nx-accent"]` in CSS / `globals.css` to override `--nx-on-fill` or `color: #ffffff` in Light Mode, because `[class*="bg-nx-accent"]` unintentionally matches `.bg-nx-accent-fill` (`#c6ff00` Signal Lime) and `.bg-nx-accent-wash`, turning dark ink into unreadable white text on bright lime.
   - `.bg-nx-accent-fill` and its child icons/spans MUST always resolve to `--nx-on-fill: #0d0d0e` (Ink) in **BOTH** Dark and Light themes.
2. **Primary Button vs. Filter Pill / View Toggle Contrast Discipline:**
   - **Primary CTA buttons (`<Button variant="default">`):** Use `bg-nx-accent-fill text-nx-on-fill` (Signal Lime fill + dark ink). Do NOT manually override `<Button>` with `bg-nx-accent` or custom hover/text classes.
   - **Active filter pills, status chips, and view-mode toggles (`Table | Kanban | CardGrid | SplitPane`):** MUST NEVER use solid Signal Lime (`bg-nx-accent-fill`). Active filter pills MUST use `border-nx-accent/40 bg-nx-accent-wash text-nx-accent font-semibold`, and active view-mode switcher buttons MUST use `variant="secondary"` (`bg-nx-raised text-nx-ink font-semibold border-nx-line-hi`).
3. **No Leading `+` in Button Locale Strings ("Double Plus" Trap):**
   - **NEVER** prefix button locale strings with `"+ "` (e.g., `"+ New Lead"`, `"+ New Deal"`, `"+ New Account"`) when the `<Button>` already renders a `<Plus />` icon, as this produces `"+ + New Lead"` in the UI. Locale strings for action buttons MUST contain the label text only (`"New Lead"`, `"New Deal"`, `"New Account"`, `"New Contact"`).
4. **Mandatory `GenericCrudView` for Entity List / Table / Kanban / Directory Pages:**
   - Any module page presenting a collection of entities (whether Table-only, Table + Kanban, or multi-view directory) MUST use `GenericCrudView<T>` (`@core/crud/components/generic-crud-view`) with `viewModes` (`["Table", "Kanban", "CardGrid", "SplitPane"]` or `["Table", "CardGrid", "SplitPane"]`), `stickyActions: true` (so rightmost row actions are never horizontally clipped), and a single unified toolbar (`toolbarContent` + `searchConfig: { enabled: false }` when custom search/filters are in `toolbarContent`).
   - **NEVER** render duplicate search bars or duplicate primary create buttons in both a parent module shell (`CrmShell`) and the child view's section header/table.
5. **Zero Inline Bilingual String Ternaries (`locales/*.en.ts` & `*.ar.ts` Mandate):**
   - **NEVER** hardcode static UI copy using inline `isAr ? "..." : "..."`, `isRtl ? "..." : "..."`, or `language === "ar" ? "..." : "..."` ternaries inside components or viewmodels. All static UI strings MUST be defined in the sub-module's `locales/*.en.ts` and `locales/*.ar.ts` files and rendered via `t("...")`.

---

## 5. React 19 Compiler Discipline

1. **No Manual `useMemo` for Lightweight Expressions:** Let the React 19 Compiler handle memoization. Manual `useMemo` is only permitted for heavy O(N²) calculations or referential stability across external libraries.
2. **Stable Dependency Arrays:** **NEVER** pass optional chaining (`[item?.id]`) or nested object paths into `useEffect` or `useCallback` dependency arrays.

---

## 6. Verification Gate

```bash
# Verify Next.js compilation and type checks
scripe build frontend

# Run frontend test suite
scripe test frontend
```

