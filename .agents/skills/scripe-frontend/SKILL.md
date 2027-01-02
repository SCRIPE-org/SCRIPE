---
name: scripe-frontend
description: Guides Vite + TanStack Router frontend development, sub-module architecture, MVVM data flow, Nexus design tokens, and mandatory @core/ui/* primitives.
---

# SCRIPE Frontend Architecture & Design System Standards

> Mandatory engineering manual for all frontend development in the SCRIPE platform (Vite + TanStack Router, React 19, Tailwind CSS, TypeScript 7).

---

## 1. Sub-Module Directory Isolation

Start with the owning workspace under `src/modules/{workspace}/`. Give every feature a named sub-module. For a workspace with several modules, use `src/modules/{workspace}/{module}/{feature}/`. Single-module workspaces may put their named features directly under the workspace. Keep cross-workspace entry points in `shared`.

Administration owns Identity, Analytics, Communication, Custom Fields, Customization, Data Transfer, Ecosystem, Integrations, Media, Monitoring and Organization Core. Use `administration/identity/users` for operational users. The existing menu key `user` is a wire value and must never dictate the folder name. Compliance has its own workspace. Import features through their public `@modules/*` aliases.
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

## 6. Routes, identity and deployment

- Use native `createFileRoute` entries in `src/routes/**/*.tsx`. Every protected source goes under `src/routes/_modules/({workspace})/`. Parentheses are native TanStack route groups. Match the workspace directory in `src/modules`. Keep the authenticated layout in `_modules.tsx` and its home index in `(shared)`. Preserve nested layouts, guards, typed search and redirect ownership. Public, authentication, account and hub routes retain their own boundaries.
- For example, `src/routes/_modules/(administration)/users.tsx` declares `createFileRoute("/_modules/(administration)/users")`. Use the full ID for `getRouteApi` and typed route hooks. Use `/users` for links, permissions, menu records and the public manifest. Never expose the group in the URL. Routes import feature views and shared layouts from `src/shell/`. Register each public, authenticated or menu-bound path in `src/core/config/app-route-manifest.ts` with the appropriate permissions. Check tenant and platform scope. The API enforces authorization.
- Prefer `Route.useParams()`, validated search and typed TanStack navigation. Shared `@core/routing/navigation` and `@core/routing/link` support dynamic destinations. Let the Vite plugin split route components. Keep the public entry free of workspace-wide imports and registrations.
- Use `src/core/locales/auth-registry.ts` for login, password recovery, account setup and signup. Workspace and preview screens load the full `module-registry.ts` through `WorkspaceI18nProvider`. Verify both languages at first render and after switching shells.
- Commit source routes under `src/routes/`. Leave `src/routeTree.gen.ts` ignored and never edit or stage it. Vite generates the tree on dev and build. In `SCRIPE-Frontend`, `pnpm typecheck` and `pnpm test` regenerate it automatically. Use `pnpm routes:generate` for a standalone refresh. Verify parity with Vitest, including `RouteParity.test.ts` and `app-route-manifest.parity.test.ts`. When moving existing pages, compare the complete generated full paths and navigation destinations before and after.
- Test protected deep links, redirects, language and direction on refresh, EN/AR navigation and manual keyboard traversal. Cover both hub variants. Keep auth, locale and theme handling in the shared providers.
- Development uses Vite on 3000 and the API on 5035. Browser settings use `VITE_*` and are public. Keep identity relay secrets on the Node host. Session establishment, refresh, logout and SSO binding handlers live in `server/session/`.
- Ship `dist/` and `build-server/` together. Start the Node host with `pnpm start`. Route documents and first-party identity requests to the host, and the remaining API and WebSocket traffic to the backend. Static-only hosting breaks session handling and request-specific security headers.

## 7. Verification Gate

```bash
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
pnpm --dir SCRIPE-Frontend lint

# Run frontend test suite
scripe test frontend
```

## 8. Check module loading

Review the [frontend boundaries](../../../docs/adr/frontend-module-boundaries.md) and follow a new route from its file to its feature. Keep editor, graph and workspace dependencies off public authentication paths. Reuse registered services when the shell already installs them. Test isolated mounting and registration order. Verify the host and relay with `pnpm --dir SCRIPE-Frontend test:host` and `pnpm --dir SCRIPE-Frontend test:relay` after building.

## 9. Refactor shared views safely

Run `scripe arch-check --target frontend --rules FE-020 --changed --base origin/development` after editing shared or feature code. Use the Dev Tools revision that includes shared-source coverage. Compare the scope count with the diff before relying on an empty report. A warning is a review prompt, including for existing large files.

Characterize success, empty, loading, denied and failed states first. Move one responsibility per change. Preserve the component and barrel imports used by other modules. For type-only moves verify TypeScript and compare emitted code. For runtime changes exercise affected table, card, calendar, split-pane and Kanban modes in EN and AR, including RTL keyboard navigation, tenant changes and restricted fields. Measure actual renders or transfers before claiming a speedup.

When tenant context changes, clear sensitive drafts and prevent late results from opening dialogs, browser tabs or payment links for the previous tenant. Cover both successful and delayed completions. For virtual rows, test stable item IDs across sorting, measurement by visible index and expanded details. Verify that request language follows the active document in both public and authenticated calls.
