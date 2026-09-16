# Gestion de l'État (State Management)

TanStack Query pour l'état du serveur, Zustand pour l'état global de l'UI et LanguageProvider pour la localisation.

SCRIPE utilise trois outils de gestion d'état, chacun pour une catégorie spécifique : TanStack Query pour les données du serveur (résultats de l'API), Zustand pour l'état global de l'interface utilisateur (auth, barre latérale, thème) et useState pour l'état local des composants.

## Matrice de Décision

| Question | Answer: YES → Use | Example |
| --- | --- | --- |
| Does it come from an API? | TanStack Query v5 | Employee list, audit logs, dashboard stats |
| Does the whole app need it? | Zustand | Auth state, sidebar, theme, toasts |
| Is it for this component only? | useState | Form inputs, modal open/close, toggles |
| Does it need persistence? | Zustand with persist middleware | Auth token, language preference |
| Does it need caching/refetch? | TanStack Query | Any server data with stale-while-revalidate |

## TanStack Query (État du Serveur)

Utilisez TanStack Query pour toutes les données provenant de l'API. Il gère automatiquement la mise en cache, l'actualisation en arrière-plan, la pagination, les mises à jour optimistes et la déduplication des requêtes.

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

## Zustand (État Global de l'UI)

Utilisez Zustand pour l'état global de l'interface utilisateur qui doit être partagé entre les composants mais qui ne provient pas du serveur. Il y a exactement 3 stores approuvés.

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

## Anti-Modèles

|  À FAIRE |  NE PAS FAIRE |
| --- | --- |
| ✅ Use TanStack Query for ALL server data | ❌ DON'T put server data in Zustand |
| ✅ Access Zustand stores directly where needed | ❌ DON'T prop-drill global state through 5+ components |
| ✅ Use useState for component-local state | ❌ DON'T use useEffect+fetch for API calls |
| ✅ Let TanStack Query handle caching & refetching | ❌ DON'T create manual cache invalidation |
| ✅ Use key factories for consistent cache keys | ❌ DON'T mix concerns in a single hook |

## Localisation (LanguageProvider)

La localisation utilise un LanguageProvider personnalisé avec persistance dans le localStorage. Il prend en charge 7 langues, la détection automatique RTL/LTR et les clés de traduction à notation pointée avec interpolation.

| Feature | Implementation | Details |
| --- | --- | --- |
| Language Switching | LanguageProvider context | Cookie/localStorage, NOT URL-based |
| RTL/LTR Support | Auto-set dir + lang on <html> | Arabic: RTL, all others: LTR |
| Font Classes | font-arabic / font-english on <body> | Auto-applied on switch |
| Dot-Notation Keys | t('common.save') | Nested dictionary access |
| Interpolation | t('errors.minLength', { min: 5 }) | {{min}} placeholder replacement |
| SSR Fallback | Returns key itself during SSR | Graceful degradation |

> [!WARNING]
> N'utilisez PAS de dossiers [locale] dans src/app/ ! La localisation est gérée via le contexte LanguageProvider, et non par le routage basé sur des fichiers. Pas de next-intl, pas de next-i18next, pas de langues basées sur l'URL (/en/, /fr/).

---

## See Also

- [Architecture du Frontend](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)

