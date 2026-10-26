# Gestión de Estado (Frontend)

TanStack, Zustand y la toma de decisiones correcta sobre dónde almacenar qué en React.

La principal causa del código espagueti resuelta a través del aislamiento del origen de los datos.

## Categorías de Estado

**State Management Architecture**

```mermaid
graph TD
    server(["Server State (TanStack Query v5)"])
    %% server: API data: admins, users, tenants, roles, etc.
    global{{"Global UI State (Zustand)"}}
    %% global: Auth, sidebar, theme, toasts
    local(["Local Component State (useState)"])
    %% local: Form inputs, modals, toggles
    lang(["Language State (LanguageProvider)"])
    %% lang: Arabic/English, RTL/LTR, translations
```

| State Type | Tool | Location | Persistence |
| --- | --- | --- | --- |
| Server Data | TanStack Query v5 | ViewModels | In-memory cache (configurable staleTime) |
| Auth/Session | Zustand + persist | @core/store | localStorage |
| Theme/Sidebar | Zustand | @core/store | Optional |
| Toasts | Zustand | @core/store | None |
| Language | LanguageProvider | @core/providers | localStorage |
| Form Inputs | useState / React Hook Form | Components | None |
| Modal/Toggle | useState | Components | None |

## TanStack Query (Estado del Servidor)

Espejo directo de la API. Cachea las respuestas HTTP para la aplicación UI.

<!-- Query Key Factory Pattern -->
```typescript
// Consistent query key structure for cache management
/**
 * Exported constant defining parameters and fields for admin keys configurations.
 */
export const adminKeys = {
  all:     ["admins"] as const,
  lists:   ()           => [...adminKeys.all, "list"] as const,
  list:    (filters: F)  => [...adminKeys.lists(), filters] as const,
  details: ()           => [...adminKeys.all, "detail"] as const,
  detail:  (id: string) => [...adminKeys.details(), id] as const,
};

// Usage in ViewModel
const { data, isLoading } = useQuery({
  queryKey: adminKeys.list({ page, search, sortBy, sortDir }),
  queryFn: () => adminRepo.getAll({ page, search, sortBy, sortDir }),
  staleTime: 2 * 60 * 1000,  // 2 min
});

// Invalidation after mutation
const queryClient = useQueryClient();
queryClient.invalidateQueries({ queryKey: adminKeys.all });
```

<!-- query-client.ts — Global Query Cache Configuration -->
```typescript
import { QueryClient } from "@tanstack/react-query";

/**
 * Documentation for QueryClient
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,    // 2 minutes query cache freshness
      refetchOnWindowFocus: false, // Prevents background query spam
      retry: 1,                    // Fail fast on network interruption
    },
  },
});
```

## Mutaciones e Invalidación de Caché

<!-- Mutation Pattern with Cache Invalidation -->
```typescript
export function useCreateAdmin() {
  const queryClient = useQueryClient();
  const repo = container.adminRepository;
  const { t } = Language();

  return useMutation({
    mutationFn: async (data: CreateAdminInput) => {
      const result = await repo.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      // Invalidate all admin queries to refetch
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      toast.success(t("admins.createSuccess"));
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
```

## Zustand (Estado Global UI)

Ligero y poderoso, enfocado únicamente a controles compartidos que la API desconoce.

| Store | Purpose | Persisted? |
| --- | --- | --- |
| useAppStore | User session, permissions, roles, sidebar status, density setting, tenant context | Yes (localStorage, partialized) |
| useCurrencyPreference | Preferred display currency and converting rules | Yes (only display mode setting) |
| useToastStore | Toast notification queue (auto-dismiss) | No |

#### App Store State & Actions

<!-- useAppStore.ts — Core Interface -->
```typescript
interface AppState {
  // Sidebar State
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // UI Density
  density: "compact" | "comfortable" | "spacious";
  setDensity: (density: "compact" | "comfortable" | "spacious") => void;

  // Auth State
  user: User | null;
  isAuthenticated: boolean;
  permissions: PermissionCode[];
  roles: AdminRole[];
  restrictedFields: Record<string, string[]>;
  setAuth: (user: User, permissions: PermissionCode[], roles: AdminRole[], isFreshLogin?: boolean) => void;
  logout: () => void;

  // Tenant & Subscription Info
  tenantCode: string | null;
  setTenantCode: (code: string | null) => void;
  editionName: string | null;
  subscriptionStatus: string | null;

  // Hydration State
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}
```

#### Persist & Hydration Config

<!-- useAppStore.ts — Persist Middleware -->
```typescript
persist(
  (set) => ({ ... }),
  {
    name: "app-storage",
    // 1. Partialize: excludes in-memory tokens, keeps user hints and layout config
    partialize: (state) => ({
      sidebarOpen: state.sidebarOpen,
      density: state.density,
      user: state.user,
      isAuthenticated: state.isAuthenticated,
      permissions: state.permissions,
      roles: state.roles,
      tenantCode: state.tenantCode,
      subscriptionStatus: state.subscriptionStatus,
      editionName: state.editionName,
      mustChangePassword: state.mustChangePassword,
      defaultRedirectPath: state.defaultRedirectPath,
    }),
    // 2. Hydration Sync: prevents flashing of server-rendered components
    onRehydrateStorage: () => (state) => {
      state?.setHasHydrated(true);
    },
  }
)
```

## Estado de Localización

Manejado por un contexto personalizado apoyado en localStorage.

<!-- Language() Hook — API -->
```typescript
const {
  language,      // 'en' | 'ar'
  direction,     // 'ltr' | 'rtl'
  setLanguage,   // (lang: 'en' | 'ar') => void
  t,             // (key: string, vars?: Record<string, string>) => string
} = Language();

// Usage:
t('common.save');                           // "Save"
t('errors.minLength', { min: '8' });        // "Must be at least 8 characters"

// RTL-aware styling:
<div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
```

## Anti-Patrones Comunes

| No ubique lógica de negocio ni mutaciones asíncronas directamente en componentes de Vista de React. | Encapsule todo el estado, propiedades computadas y mutaciones en ViewModels dedicados. |
| --- | --- |
| ❌ Store API data in Zustand (useEffect + fetch → Zustand setState) | ✅ Use TanStack Query for all server-state (useQuery + useQueryClient) |
| ❌ Prop-drill sidebar/theme state through 5+ components | ✅ Access Zustand directly where needed (useScripetore()) |
| ❌ Use [locale] file-based routing for i18n | ✅ Use LanguageProvider + t() function with localStorage persistence |
| ❌ Create new Zustand stores per module | ✅ Use hooks + TanStack Query per module; Zustand only for global UI |

---

## See Also

- [Sistema CRUD](../../technical-docs/25-frontend)
- [Arquitectura del Frontend](../../technical-docs/02-architecture)
- [Localización (i18n)](../../technical-docs/25-frontend)

