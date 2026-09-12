# Gestión de Estado (State Management)

TanStack Query para el estado del servidor, Zustand para el estado global de UI y LanguageProvider para localización.

SCRIPE utiliza tres herramientas de gestión de estado, cada una para una categoría específica: TanStack Query para datos del servidor (resultados de API), Zustand para el estado global de UI (autenticación, barra lateral, tema) y useState para el estado local del componente (formularios, interruptores).

## Matriz de Decisión

| Question | Answer: YES → Use | Example |
| --- | --- | --- |
| Does it come from an API? | TanStack Query v5 | Employee list, audit logs, dashboard stats |
| Does the whole app need it? | Zustand | Auth state, sidebar, theme, toasts |
| Is it for this component only? | useState | Form inputs, modal open/close, toggles |
| Does it need persistence? | Zustand with persist middleware | Auth token, language preference |
| Does it need caching/refetch? | TanStack Query | Any server data with stale-while-revalidate |

## TanStack Query (Estado del Servidor)

Usa TanStack Query para cualquier dato que provenga de la API. Maneja caché, recargas en segundo plano, paginación, actualizaciones optimistas y deduplicación de solicitudes automáticamente.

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

## Zustand (Estado Global de UI)

Usa Zustand para el estado global de la UI que necesita ser compartido entre componentes pero que no proviene del servidor. Hay exactamente 3 stores aprobados.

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

## Anti-Patrones

|  SÍ HACER |  NO HACER |
| --- | --- |
| ✅ Use TanStack Query for ALL server data | ❌ DON'T put server data in Zustand |
| ✅ Access Zustand stores directly where needed | ❌ DON'T prop-drill global state through 5+ components |
| ✅ Use useState for component-local state | ❌ DON'T use useEffect+fetch for API calls |
| ✅ Let TanStack Query handle caching & refetching | ❌ DON'T create manual cache invalidation |
| ✅ Use key factories for consistent cache keys | ❌ DON'T mix concerns in a single hook |

## Localización (LanguageProvider)

La localización usa un LanguageProvider personalizado con persistencia en localStorage. Soporta 7 idiomas, detección automática de RTL/LTR y claves de traducción con notación de puntos (dot-notation) e interpolación.

| Feature | Implementation | Details |
| --- | --- | --- |
| Language Switching | LanguageProvider context | Cookie/localStorage, NOT URL-based |
| RTL/LTR Support | Auto-set dir + lang on <html> | Arabic: RTL, all others: LTR |
| Font Classes | font-arabic / font-english on <body> | Auto-applied on switch |
| Dot-Notation Keys | t('common.save') | Nested dictionary access |
| Interpolation | t('errors.minLength', { min: 5 }) | {{min}} placeholder replacement |
| SSR Fallback | Returns key itself during SSR | Graceful degradation |

> [!WARNING]
> ¡NO uses carpetas [locale] en src/app/! La localización se maneja mediante el contexto de LanguageProvider, no a través de enrutamiento basado en archivos. Ni next-intl, ni next-i18next, ni URLs basadas en idioma (/en/, /es/).

---

## See Also

- [Arquitectura del Frontend](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)

