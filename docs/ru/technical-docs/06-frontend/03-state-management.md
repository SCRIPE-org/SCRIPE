# Управление состоянием (Frontend)

TanStack Query для состояния сервера, Zustand для глобального UI-состояния и локальный useState.

Избегайте спагетти-кода, используя правильный инструмент для правильного типа состояния.

## Категории состояний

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

## TanStack Query (Состояние сервера)

Обрабатывает все обращения к API, кэширует ответы и дедуплицирует запросы.

<!-- Query Key Factory Pattern -->
```typescript
// Consistent query key structure for cache management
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
  staleTime: 5 * 60 * 1000,  // 5 min
});

// Invalidation after mutation
const queryClient = useQueryClient();
queryClient.invalidateQueries({ queryKey: adminKeys.all });
```

## Мутации и инвалидация кэша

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

## Zustand (Глобальное состояние UI)

Для легких, глобальных данных (Токены, Тема, Боковое меню, Уведомления).

| Store | Purpose | Persisted? |
| --- | --- | --- |
| useAuthStore | User session, tokens, permissions, impersonation | Yes (localStorage) |
| useUIStore | Sidebar open/collapsed, theme, mobile state | Optional |
| useToastStore | Toast notification queue (auto-dismiss) | No |

#### Auth Store

<!-- useAuthStore.ts — Key Interface -->
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isImpersonating: boolean;
  originalUser: User | null;
  
  // Actions
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setTokens: (access: string, refresh: string) => void;
  startImpersonation: (targetUser: User, token: string) => void;
  stopImpersonation: () => void;
}
```

#### UI Store

<!-- useUIStore.ts — Sidebar & Theme -->
```typescript
interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark' | 'system';
  isMobile: boolean;
  
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setIsMobile: (isMobile: boolean) => void;
}
```

## Состояние локализации

Управляется через LanguageProvider с сохранением в localStorage.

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

## Анти-паттерны (Anti-Patterns)

| [frontend.stateManagement.antiPatternsDont] | [frontend.stateManagement.antiPatternsDo] |
| --- | --- |
| ❌ Store API data in Zustand (useEffect + fetch → Zustand setState) | ✅ Use TanStack Query for all server-state (useQuery + useQueryClient) |
| ❌ Prop-drill sidebar/theme state through 5+ components | ✅ Access Zustand directly where needed (useUIStore()) |
| ❌ Use [locale] file-based routing for i18n | ✅ Use LanguageProvider + t() function with localStorage persistence |
| ❌ Create new Zustand stores per module | ✅ Use hooks + TanStack Query per module; Zustand only for global UI |

---

## See Also

- [Система CRUD](../../technical-docs/06-frontend)
- [Архитектура фронтенда](../../technical-docs/02-architecture)
- [Локализация (i18n)](../../technical-docs/06-frontend)

