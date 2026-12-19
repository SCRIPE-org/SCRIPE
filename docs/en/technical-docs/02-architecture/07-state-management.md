# State Management

TanStack Query for server state, Zustand for global UI state, and LanguageProvider for localization.

SCRIPE uses three state management tools, each for a specific category: TanStack Query for server data (API results), Zustand for global UI state (auth, sidebar, theme), and useState for component-local state (forms, toggles).

## Decision Matrix

| Question | Answer: YES → Use | Example |
| --- | --- | --- |
| Does it come from an API? | TanStack Query v5 | Employee list, audit logs, dashboard stats |
| Does the whole app need it? | Zustand | Auth state, sidebar, theme, toasts |
| Is it for this component only? | useState | Form inputs, modal open/close, toggles |
| Does it need persistence? | Zustand partialize (non-secret hints only) | User profile hints, UI prefs, language (tokens stay memory/cookie-only) |
| Does it need caching/refetch? | TanStack Query | Any server data with stale-while-revalidate |

## TanStack Query (Server State)

Use TanStack Query for any data that comes from the API. It handles caching, background refetching, pagination, optimistic updates, and request deduplication automatically.

<!-- TanStack Query — ViewModel Pattern -->
<!-- highlight lines: 2, 15, 36 -->
```typescript
// Key factory for consistent cache keys
/**
 * Exported constant defining parameters and fields for employee keys configurations.
 */
export const employeeKeys = {
  all: ["employees"] as const,
  list: (filters: { page: number; search: string }) =>
    [...employeeKeys.all, "list", filters] as const,
  detail: (id: string) =>
    [...employeeKeys.all, "detail", id] as const,
};

// Query hook
/**
 * React hook/ViewModel orchestrating state and data flows for employees.
 * Coordinates query synchronization (TanStack Query) with application client store indicators (Zustand) and returns validation fields.
 */
export function useEmployees(filters: { page: number; search: string }) {
  const repo = container.employeeRepository;

  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: async () => {
      const result = await repo.getAll(filters);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Mutation hook (auto-invalidates cache)
/**
 * React hook/ViewModel orchestrating state and data flows for create employee.
 * Coordinates query synchronization (TanStack Query) with application client store indicators (Zustand) and returns validation fields.
 */
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEmployeeInput) => {
      const result = await container.employeeRepository.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}
```

## Zustand (Global UI State)

Use Zustand for global UI state that needs to be shared across components but doesn't come from the server. There are exactly 3 approved stores.

| Store | Purpose | Persistence | Location |
| --- | --- | --- | --- |
| useAppStore + SecureTokenService | Non-secret session hints, permissions & flags (tokens kept strictly in memory) | Partialized UI/user hints only (never secrets) | @core/store/useAppStore |
| useAppStore (UI) / useSudoStore | Sidebar, density, theme, in-memory Sudo elevation | None / Memory | @core/store/useSudoStore |
| useToastStore | Toast notification queue | None | @core/store/useToastStore |

<!-- useAppStore.ts + SecureTokenService — Zero Token Persistence -->
<!-- highlight lines: 1, 2, 17, 18, 19, 20, 21 -->
```typescript
// Access JWTs live strictly in SecureTokenService module memory (never localStorage);
// Refresh tokens stay in HttpOnly cookies managed by CookieAuthMiddleware.
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      mustChangePassword: false,
      requireMfaEnrollment: false,

      setAuth: (user, permissions, roles) => set({ user, permissions, roles, isAuthenticated: true }),
      logout: () => {
        secureTokenService.clearTokens();
        set({ user: null, permissions: [], roles: [], isAuthenticated: false, requireMfaEnrollment: false });
      },
    }),
    {
      name: "app-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        mustChangePassword: state.mustChangePassword,
        requireMfaEnrollment: state.requireMfaEnrollment,
      }),
    }
  )
);
```

## Anti-Patterns

|  DO |  DON'T |
| --- | --- |
| ✅ Use TanStack Query for ALL server data | ❌ DON'T put server data in Zustand |
| ✅ Access Zustand stores directly where needed | ❌ DON'T prop-drill global state through 5+ components |
| ✅ Use useState for component-local state | ❌ DON'T use useEffect+fetch for API calls |
| ✅ Let TanStack Query handle caching & refetching | ❌ DON'T create manual cache invalidation |
| ✅ Use key factories for consistent cache keys | ❌ DON'T mix concerns in a single hook |

## Localization (LanguageProvider + Module Locales)

Localization uses a custom LanguageProvider with localStorage persistence plus a module-scoped locale system. Shared keys (~1,156) live in core/locales/. Module-specific keys are co-located in each module's locales/ directory and loaded lazily via useModuleLocales().

| Feature | Implementation | Details |
| --- | --- | --- |
| Language Switching | LanguageProvider context | Cookie/localStorage, NOT URL-based |
| RTL/LTR Support | Auto-set dir + lang on <html> | Arabic: RTL, all others: LTR |
| Font Classes | font-arabic / font-english on <body> | Auto-applied on switch |
| Dot-Notation Keys | t('common.save') | Nested dictionary access |
| Interpolation | t('errors.minLength', { min: 5 }) | {{min}} placeholder replacement |
| SSR Fallback | Returns key itself during SSR | Graceful degradation |

> [!WARNING]
> Do NOT use [locale] folders in src/routes/! Localization is handled via LanguageProvider context, not file-based routing. No next-intl, no next-i18next, no URL-based language (/en/, /ar/).

---

## See Also

- [Frontend Architecture](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)

