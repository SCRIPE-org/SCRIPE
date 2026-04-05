# State Management

> **Source**: `LanguageProvider.tsx`, `useAuthStore.ts`, `useUIStore.ts`, TanStack Query configuration, Zustand stores
> **Depth**: Three-tier state strategy, store implementations, query key factories, SSR considerations.

---

## Three-Tier State Architecture

```mermaid
graph TB
    subgraph "Tier 1: Server State (TanStack Query v5)"
        TQ[useQuery / useMutation]
        CACHE[Query Cache<br/>5-min staleTime]
        BG[Background Refetch]
        INV[invalidateQueries]
    end

    subgraph "Tier 2: Global UI State (Zustand v4)"
        AUTH[useAuthStore<br/>JWT, user, permissions]
        UI[useUIStore<br/>sidebar, theme]
        PERSIST[zustand/persist<br/>localStorage]
    end

    subgraph "Tier 3: Local State (useState)"
        FORM[Form inputs]
        MODAL[Modal open/close]
        FILTER[Local filters]
    end
```

## Decision Matrix

| Question | Answer → Use |
|----------|-------------|
| Does it come from an API? | TanStack Query |
| Does the whole app need it? | Zustand |
| Does it need cache/refetch? | TanStack Query |
| Just for this component? | useState |
| Needs localStorage persistence? | Zustand + persist |

---

## Tier 1: TanStack Query (Server State)

### Query Key Factory Pattern

```typescript
// Every module follows this pattern for cache key consistency
export const adminKeys = {
  all: ['admins'] as const,
  list: (filters: { page: number; search: string }) =>
    [...adminKeys.all, 'list', filters] as const,
  detail: (id: string) =>
    [...adminKeys.all, 'detail', id] as const,
};
```

### ViewModel Hook Pattern

```typescript
export function useAdmins(filters: { page: number; search: string }) {
  const repo = container.adminRepository;
  
  return useQuery({
    queryKey: adminKeys.list(filters),
    queryFn: async () => {
      const result = await repo.getAll(filters);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    staleTime: 5 * 60 * 1000,      // Data fresh for 5 min
    gcTime: 10 * 60 * 1000,         // Garbage collect after 10 min unused
    refetchOnWindowFocus: false,     // Don't spam the API
  });
}
```

### Mutation + Cache Invalidation

```typescript
export function useCreateAdmin() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateAdminInput) => adminRepository.create(data),
    onSuccess: () => {
      // Invalidate all admin queries to refetch fresh data
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}
```

---

## Tier 2: Zustand Stores

### Auth Store (`@core/store/useAuthStore`)

```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  permissions: string[];
  
  login: (user: User, token: string) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null, token: null, isAuthenticated: false, permissions: [],
      
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      hasPermission: (perm) => get().permissions.includes(perm),
    }),
    { name: 'auth-storage', partialize: (s) => ({ token: s.token, user: s.user }) }
  )
);
```

### UI Store (`@core/store/useUIStore`)

```typescript
interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark' | 'system';
  
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}
```

---

## Tier 3: LanguageProvider (Localization State)

```typescript
const { language, direction, t, setLanguage } = Language();

// SSR-safe: returns fallbacks during server rendering
// Persists to localStorage key: "language"
// Auto-sets dir="rtl" / dir="ltr" on <html>
// Auto-adds font-arabic / font-english class to <body>
```

### Module Locale Registration

Each module lazily registers its own translations via `useModuleLocales`:

```typescript
// In any view or component that uses module-specific keys:
useModuleLocales(() => import("../../../locales"), "module-name");

// Then use t() as normal — module keys are merged into the global registry
const title = t("moduleName.title");
```

Core `locales/` contains only shared keys (~1,156). Module-specific keys are co-located
with each module and lazy-loaded on first render.

---

## Anti-Patterns

| ❌ Don't | ✅ Do |
|-----------|-------|
| Put API data in Zustand | Use TanStack Query for all API data |
| `useEffect` + `fetch` + `useState` | `useQuery` with queryFn |
| Prop-drill sidebar state | `useUIStore()` directly in component |
| Context for server data | TanStack Query handles caching, dedup, refetch |
