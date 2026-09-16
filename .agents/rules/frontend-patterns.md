---
trigger: always_on
---

# SCRIPE Frontend Patterns & State Management Rules

> These rules cover state management, CRUD engine, permissions, providers,
> and patterns specific to the Next.js frontend.

---

## State Management

### Dual-Store Strategy
| Store | Purpose | Library |
|---|---|---|
| **Client State** | Auth, UI prefs, toast, tenant context | Zustand |
| **Server State** | API data, caching, refetch | TanStack Query v5 |

### Zustand Stores (`core/store/`)
- `useAppStore` — auth state, user data, permissions, tenant context
- `useUIStore` — sidebar, modals, themes, layout preferences
- **NEVER put server data (API responses) in Zustand** — use TanStack Query

### TanStack Query Patterns
```typescript
// In viewmodels, use query keys consistently:
const queryKey = ["entities", page, pageSize, filters];

// Invalidate after mutations:
queryClient.invalidateQueries({ queryKey: ["entities"] });
```

---

## Generic CRUD Engine (`core/crud/`)

The CRUD engine provides reusable components for data management:

### View Pattern (200 lines max)
```tsx
export function MyEntityView() {
  const vm = useMyEntityViewModel();
  return (
    <div>
      <StatisticsSection {...vm.statistics} />
      <FilterSection {...vm.filters} />
      <GenericCrudView crud={vm.table} columns={vm.columns} />
    </div>
  );
}
```

### Column Helpers
```typescript
column.index("No");           // Row number
column.text("name", "Name");  // Simple text
column.date("createdAt", "Date", { locale: "en-GB" });
column.status("status", "Status", statusMap);
column.switch("isActive", "Active", { getChecked, onChange, isLoading });
column.link("email", "Email", { type: "email" });
column.custom("field", "Header", renderFn);
```

### ViewModel Contract
```typescript
// Standard return shape for CRUD ViewModels:
{
  table: { items, pagination, ... },
  columns: ColumnDef[],
  statistics: StatisticsData,
  filters: FilterControls,
  form: { create, update, delete, ... },
}
```

---

## Permission System (Frontend)

### Checking Permissions
```tsx
// Hook
const canCreate = usePermission("admins.create");

// Component
<PermissionGate permission="reports.export">
  <ExportButton />
</PermissionGate>
```

### Adding Permissions for New Features
1. Add constants to `src/core/common/types/permissions.ts`:
   ```typescript
   export const SYSTEM_PERMISSIONS = {
     MY_ENTITY: {
       VIEW: "my_entity.view",
       CREATE: "my_entity.create",
       UPDATE: "my_entity.update",
       DELETE: "my_entity.delete",
     },
   };
   ```
2. Add route mapping in `PAGE_PERMISSIONS`:
   ```typescript
   "/my-entities": [SYSTEM_PERMISSIONS.MY_ENTITY.VIEW],
   ```

> ⚠️ **Frontend permission checks are UX-only (hide/show buttons).
> Backend is ALWAYS the security gatekeeper.**

---

## Provider Stack (`core/providers/`)

The app wraps in these providers (order matters):
1. `QueryProvider` — TanStack Query
2. `LanguageProvider` — i18n + RTL/LTR switching
3. `MainProvider` — Auth guard + hydration protection

### Auth Flow (Frontend)
1. Login → receive JWT + refresh token (httpOnly cookie)
2. JWT stored in Zustand `useAppStore`
3. Axios interceptor attaches Bearer token + CSRF + replay headers
4. On 401 → automatic refresh via `/auth/refresh`
5. On refresh fail → redirect to login

---

## Localization (Frontend)

### Architecture: Eager-Loaded Module Locales (Zero-Flash)
- **Core kernel (`core/locales/`)**: Shared keys (~1,156) — validation, common UI, navigation, charts
- **Module registry (`core/locales/module-registry.ts`)**: Eagerly imports ALL module locales at build time (~568KB) — zero flash on first render
- **Module locales (`modules/{module}/locales/`)**: Feature-specific keys, co-located with modules for maintainability
- **Auto-wiring**: `scripe new-module` and `scripe remove-module` automatically update `module-registry.ts`

### Using Translations
```typescript
const { t, language, direction, setLanguage } = Language();
t("common.loading");                    // Core shared key
t("admin.columns.email");              // Module-scoped key
t("errors.minLength", { min: 5 });     // Interpolation
```

### Module Locale Registration
All module translations are eagerly loaded via `module-registry.ts` — available on first render.
`useModuleLocales()` is still safe to call but becomes a **harmless no-op** since translations are already in the registry.

```typescript
// Optional — translations already available via module-registry.ts
import { useModuleLocales } from "@core/hooks/use-module-locales";

export function MyView() {
  useModuleLocales(() => import("../../../locales"), "my-module");
  const { t } = useI18n();
  return <h1>{t("myModule.title")}</h1>;
}
```

### Adding New Translation Keys
1. **Module keys** → Add to `modules/{module}/locales/{module}.en.ts` and `{module}.ar.ts`
2. **Shared keys** → Only if used by core components or 2+ modules → `core/locales/en.ts` + `ar.ts`
3. **Registry** → New modules are auto-wired by `scripe new-module`. Manual additions: add import + spread in `module-registry.ts`
4. **Parity** → EN and AR files MUST have identical key structures
5. **Unicode** → All AR files must use native UTF-8 (no `\uXXXX` escapes)
6. **Verify** → Run `node src/test/validate-locales.js` after changes

### Docs Module: Lazy-Loading Per-Page Architecture

The docs module (`modules/docs/`) uses a **separate, isolated i18n system** (`DocsI18nProvider`) that supports 7 languages (EN, AR, FR, RU, ZH, ES, DE) and lazy-loads locale chunks per page section.

#### File naming convention
```
locales/pages/{section}.{lang}.ts      # Technical docs
locales/comm-pages/{section}.{lang}.ts # Commercial docs
```
Each file exports a named constant matching the language code: `export const ar = { ... }`

#### Adding a new docs section
1. Create `{section}.en.ts` with EN content
2. Create `{section}.{lang}.ts` for all 6 other languages
3. Add ONE entry to `TECH_SLUG_MAP` or `COMM_SLUG_MAP` in `DocsI18nProvider.tsx`
4. Build to verify: `scripe build frontend`

#### Architecture rules
- **Common chrome only** (`common.*.ts`) is eagerly loaded (~30KB)
- Page sections are lazy-loaded via dynamic `import()` — Turbopack resolves the glob at build time
- The `loadSection(slug)` function is called from `TechnicalDocsView` / `CommercialDocsView` via `useEffect`
- **NEVER import docs locale files from core or other modules** — the docs i18n is fully isolated

---

## Documentation Location — MANDATORY RULE

**ALL technical documentation lives in the frontend docs portal. NEVER create `.md` files in `docs/` or the project root for developer/architecture docs.**

### Where docs live

| Purpose | Location |
|---|---|
| Page structure (sections, flowcharts, code, tables) | `SCRIPE-Frontend/src/modules/docs/src/data/content/{category}/{page}.ts` |
| English text (locale keys) | `SCRIPE-Frontend/src/modules/docs/src/locales/pages/{category}/en.ts` |
| Arabic translation | `SCRIPE-Frontend/src/modules/docs/src/locales/pages/{category}/ar.ts` |
| Other languages (fr, ru, zh, es, de) | Same folder, same pattern |
| Commercial docs | `src/modules/docs/src/data/content/commercial/` and `locales/comm-pages/` |

### Existing doc categories (technical)
`get-started` · `architecture` · `features` · `modules` · `security` · `frontend` · `infrastructure` · `tutorials` · `api-reference`

### When to add to `infrastructure/` vs a new category
- **Background jobs, caching, file storage, health checks, observability** → `infrastructure/`
- **New feature docs** → `features/` or create a new category (new `.ts` content file + locale files for all 7 languages + register in `registry.ts` + add to `pages/index.ts`)

### Adding or updating a doc page — checklist
1. **Update/create** the content file in `data/content/{category}/{page}.ts`
2. **Update** `locales/pages/{category}/en.ts` with all new locale keys
3. **Update** all other 6 language files (`ar`, `fr`, `ru`, `zh`, `es`, `de`) with translations
4. If **new page**: import in `data/content/registry.ts` and export in `locales/pages/index.ts`
5. **Build**: `scripe build frontend` → 0 errors

### CLI sync
The CLI (`scripe docs sync`, if available) can regenerate locale stubs for new pages. Until then, do it manually following the steps above.

> ⚠️ **NEVER** create `docs/MY_FEATURE.md` or `README_FEATURE.md` in the project root or `docs/` folder for platform documentation. Those files are invisible to users of the platform. The docs portal is the single source of truth.

---

## Route Structure

```
src/app/
├── (auth)/         # Public auth routes (login, register)
│   └── login/
└── (modules)/      # Protected routes (require auth)
    ├── admins/
    ├── dashboard/
    ├── roles/
    ├── tenants/
    └── {new-module}/  # Add via CLI or manually
```

### Adding a New Route
1. Create `src/app/(modules)/{kebab-name}/page.tsx` (server component)
2. Import and render the view from the module
3. Add permission mapping in `permissions.ts`
4. Add menu item or navigation entry

---

## API Layer (Frontend)

### API Service (`core/network/`)
- Axios-based with interceptors for auth, CSRF, retry, error handling
- 5xx errors auto-retried with exponential backoff
- All inputs sanitized via `@core/common/sanitize.ts`

### API Endpoints Config (SOLE Standard)
- Submodule API URLs are defined locally in a `*.endpoints.ts` file co-located inside the submodule's data service folder. Centralized core config files are deprecated.
- Use `buildUrl()` for query parameters.
- Base URL prefix `V1` is imported from `@/core/config/api-endpoints/_shared`.

---

## React 19 & React Compiler Memoization Rules

Next.js 15/16 with React 19 uses React Compiler for automatic fine-grained memoization. Manual `useMemo` and `useCallback` must strictly follow these rules to avoid breaking compiler optimization:

### 1. Avoid Unnecessary `useMemo` for Lightweight Derived Values
Do NOT wrap simple dictionary lookups, array `.find()`, string interpolation, or lightweight conditionals in `useMemo`.
- ❌ **Wrong**: `const name = useMemo(() => items.find(x => x.id === id)?.name ?? "—", [items, id]);`
- ✅ **Correct**: `const name = items.find(x => x.id === id)?.name ?? "—";`

### 2. Never Use Optional Chaining or Nested Sub-properties in Dependency Arrays
If an object property (e.g. `field?.entityTypeKey`) is used inside `useMemo`, React Compiler infers `field` as the dependency. Having `[field?.entityTypeKey]` in the dependency array causes:
`Compilation Skipped: Existing memoization could not be preserved. Inferred less specific property than source.`
This forces React Compiler to skip optimizing the entire component!

- ❌ **Wrong**:
  ```tsx
  const entityInfo = useMemo(() => {
    return entityTypes.find(e => e.key === field.entityTypeKey);
  }, [entityTypes, field?.entityTypeKey]);
  ```
- ✅ **Correct (Derived Value)**:
  ```tsx
  const entityInfo = field?.entityTypeKey
    ? entityTypes.find(e => e.key === field.entityTypeKey) ?? null
    : null;
  ```
- ✅ **Correct (If expensive computation genuinely needs memoization)**:
  ```tsx
  // Option A: Extract primitive variable before the hook
  const entityTypeKey = field?.entityTypeKey;
  const expensiveResult = useMemo(() => heavyTransform(entityTypeKey), [entityTypeKey]);

  // Option B: Pass full object dependency
  const expensiveResult = useMemo(() => heavyTransform(field), [field]);
  ```

---

## Key Rules
- **NEVER use `fetch` directly** — always use `IApiService` via DI
- **NEVER hardcode API URLs** directly in service methods — always define them in a co-located local endpoints registry file
- **ALWAYS sanitize user inputs** before sending to API
- **ALWAYS handle loading/error states** in viewmodels
- **NEVER use unnecessary manual `useMemo` with nested/optional-chained property dependency mismatches** (breaks React Compiler)

