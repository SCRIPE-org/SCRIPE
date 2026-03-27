---
trigger: always_on
---

# NEXORA Frontend Patterns & State Management Rules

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

### View Pattern (60 lines max)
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

### Using Translations
```typescript
const { t, language, direction, setLanguage } = Language();
t("common.loading");                    // Simple
t("errors.minLength", { min: 5 });     // Interpolation
```

### Adding New Translations
- Add keys to `src/core/locales/en.ts` and `src/core/locales/ar.ts`
- Module-specific translations via feature-scoped locale files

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

### API Endpoints Config (`core/config/api-endpoints.ts`)
- All API URLs centralized — NEVER hardcode URLs in services
- Use `buildUrl()` for query parameters
- Module API base URLs from `.env` via `api-factory.ts`

### Key Rules
- **NEVER use `fetch` directly** — always use `IApiService` via DI
- **NEVER hardcode API URLs** — use `API_ENDPOINTS` constants
- **ALWAYS sanitize user inputs** before sending to API
- **ALWAYS handle loading/error states** in viewmodels
