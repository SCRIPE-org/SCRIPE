# Управление состоянием (State Management)

TanStack Query для серверного состояния, Zustand для глобального состояния UI и LanguageProvider для локализации.

SCRIPE использует три инструмента управления состоянием, каждый для определенной категории: TanStack Query для данных сервера (результаты API), Zustand для глобального состояния UI (авторизация, сайдбар, тема) и useState для локального состояния компонентов.

## Матрица принятия решений

| Question | Answer: YES → Use | Example |
| --- | --- | --- |
| Does it come from an API? | TanStack Query v5 | Employee list, audit logs, dashboard stats |
| Does the whole app need it? | Zustand | Auth state, sidebar, theme, toasts |
| Is it for this component only? | useState | Form inputs, modal open/close, toggles |
| Does it need persistence? | Zustand with persist middleware | Auth token, language preference |
| Does it need caching/refetch? | TanStack Query | Any server data with stale-while-revalidate |

## TanStack Query (Состояние сервера)

Используйте TanStack Query для любых данных, поступающих из API. Он автоматически обрабатывает кэширование, фоновое обновление, пагинацию, оптимистичные обновления и дедупликацию запросов.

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

## Zustand (Глобальное состояние UI)

Используйте Zustand для глобального состояния UI, которое необходимо разделять между компонентами, но которое не поступает с сервера. Одобрено ровно 3 хранилища (stores).

| Store | Purpose | Persistence | Location |
| --- | --- | --- | --- |
| useAuthStore | User session, tokens, permissions | localStorage (persist) | @core/store/useAuthStore |
| useScripetore | Sidebar, theme, mobile menu | None | @core/store/useScripetore |
| useToastStore | Toast notification queue | None | @core/store/useToastStore |

<!-- Auth Store — Zustand with persist -->
<!-- highlight lines: 2, 17, 18, 19, 20 -->
```typescript
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) => set({
        user, token, isAuthenticated: true,
      }),

      logout: () => set({
        user: null, token: null, isAuthenticated: false,
      }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
);
```

## Анти-паттерны

|  ПРАВИЛЬНО |  НЕПРАВИЛЬНО |
| --- | --- |
| ✅ Use TanStack Query for ALL server data | ❌ DON'T put server data in Zustand |
| ✅ Access Zustand stores directly where needed | ❌ DON'T prop-drill global state through 5+ components |
| ✅ Use useState for component-local state | ❌ DON'T use useEffect+fetch for API calls |
| ✅ Let TanStack Query handle caching & refetching | ❌ DON'T create manual cache invalidation |
| ✅ Use key factories for consistent cache keys | ❌ DON'T mix concerns in a single hook |

## Локализация (LanguageProvider)

Для локализации используется кастомный LanguageProvider с сохранением в localStorage. Поддерживает 7 языков, автоматическое определение RTL/LTR и ключи перевода с точечной нотацией и интерполяцией.

| Feature | Implementation | Details |
| --- | --- | --- |
| Language Switching | LanguageProvider context | Cookie/localStorage, NOT URL-based |
| RTL/LTR Support | Auto-set dir + lang on <html> | Arabic: RTL, all others: LTR |
| Font Classes | font-arabic / font-english on <body> | Auto-applied on switch |
| Dot-Notation Keys | t('common.save') | Nested dictionary access |
| Interpolation | t('errors.minLength', { min: 5 }) | {{min}} placeholder replacement |
| SSR Fallback | Returns key itself during SSR | Graceful degradation |

> [!WARNING]
> НЕ используйте папки [locale] в src/app/! Локализация обрабатывается через контекст LanguageProvider, а не через маршрутизацию на основе файлов. Никакого next-intl, next-i18next или URL-зависимого языка (/en/, /ru/).

---

## See Also

- [Архитектура фронтенда](../../technical-docs/02-architecture)
- [Паттерн SOLID View/ViewModel](../../technical-docs/02-architecture)

