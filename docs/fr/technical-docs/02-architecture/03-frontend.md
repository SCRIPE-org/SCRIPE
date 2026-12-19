# Architecture du Frontend

> Définissez les nouvelles routes avec `createFileRoute` dans `src/routes/_modules/`. Le plugin Vite génère `src/routeTree.gen.ts` en développement et lors de la compilation. Versionnez uniquement les fichiers sources des routes. Git ignore l’arbre généré. Exécutez `pnpm routes:generate` pour le régénérer manuellement. Les commandes `pnpm typecheck` et `pnpm test` le régénèrent automatiquement. Déployez `dist/` et `build-server/` ensemble.

```bash
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
pnpm --dir SCRIPE-Frontend exec vitest run
```

Modèle Vue/ViewModel SOLID, structure des modules et modèle connecteur pour l'intégration de Vite + TanStack Router.

Le frontend de SCRIPE est construit avec Vite + TanStack Router en suivant un modèle strict Vue/ViewModel SOLID. Chaque page est composée d'une Vue (UI pure) qui délègue toute la logique aux hooks du ViewModel. Cette séparation garantit la testabilité, la réutilisation et la maintenabilité.

## Modèle Vue/ViewModel SOLID

Le modèle SOLID garantit que chaque composant de l'interface utilisateur a une responsabilité unique. Les Vues rendent le JSX, les ViewModels gèrent l'état et la logique, et les Composants fournissent des sections d'interface utilisateur réutilisables.

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## Règles de la Vue

| Une Vue DOIT | Une Vue NE DOIT PAS |
| --- | --- |
| ✅ Max ~200 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### Exemple de Vue

<!-- UserManagementView.tsx — Pure UI View -->
<!-- highlight lines: 4, 8, 9, 10 -->
```typescript

/**
 * Presentation UI component rendering the user management view.
 * Arranges layout boundaries and accessibility targets (WCAG, tab index) using the core design library (@core/ui/*). Coordinates text fields, submit indicators, and validation warning messages.
 */
export function UserManagementView() {
  const vm = useUserManagementViewModel();

  return (
    <div>
      <h1>{vm.title}</h1>
      <FilterSection {...vm.filters} />
      <Spacer />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView {...vm.table} columns={vm.columns} />
    </div>
  );
}
// ~15 lines. Views are this short. Always.
```

## Règles du ViewModel

Les ViewModels sont des hooks React qui contiennent toute la logique métier. Ils composent des ViewModels spécifiques aux sections (statistiques, filtres, tableaux) et renvoient des interfaces typées consommées par les Vues.

<!-- useUserManagementViewModel.ts — Orchestrator -->
<!-- highlight lines: 3, 4, 5, 6, 9 -->
```typescript
export function useUserManagementViewModel() {
  // Compose section ViewModels (Single Responsibility)
  const statistics = useStatisticsViewModel();
  const filters = useFilterViewModel();
  const table = useCrudViewModel(crudConfig);
  const blockAction = useBlockUserAction();

  // Columns defined HERE, not in View or Component
  const columns = useMemo(() => [
    column.index("No"),
    column.text("name", "Name"),
    column.text("email", "Email"),
    column.status("status", "Status", statusMap),
    column.switch("block", "Block", blockAction),
    column.date("createdAt", "Created", { locale: "en-GB" }),
  ], [blockAction]);

  return {
    title: t("userManagement.title"),
    statistics,
    filters,
    table,
    columns,
  };
}
```

## Structure de Fichiers du Module

<!-- Standard Frontend Module Structure -->
```text
module/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API exports
└── src/
    ├── domain/               # Business Logic (Pure TypeScript)
    │   ├── entities/         # Zod schemas + business rules
    │   └── interfaces/       # Repository contracts
    │
    ├── data/                 # Data Access Layer
    │   ├── models/           # API DTOs (raw response shapes)
    │   ├── mappers/          # DTO ↔ Entity transformations
    │   └── repositories/     # Interface implementations
    │
    └── presentation/         # UI Layer (SOLID Pattern)
        ├── viewmodels/       # Section ViewModels + Orchestrator
        ├── views/            # Pure UI Pages (~200 lines max)
        └── components/       # Section Components
```

## Modèle Connecteur

Le modèle connecteur sépare les pages du routeur d'application Vite + TanStack Router (React components) des Vues du module (Client Components). Les pages dans src/routes/ sont de simples connecteurs qui importent et affichent les Vues du module. Elles ne gèrent que le routage, les métadonnées et les paramètres d'URL.

#### createFileRoute

```tsx
// src/routes/_modules/admin/user-management.tsx
import { createFileRoute } from '@tanstack/react-router';
import { UserManagementView } from '@modules/admin/user-management';

export const Route = createFileRoute('/_modules/admin/user-management')({
  component: UserManagementView,
});
```

#### View.tsx (Client Component)

```typescript
// src/modules/admin/user-management/src/presentation/views/UserManagementView.tsx

/**
 * Presentation UI component rendering the user management view.
 * Arranges layout boundaries and accessibility targets (WCAG, tab index) using the core design library (@core/ui/*). Coordinates text fields, submit indicators, and validation warning messages.
 */
export function UserManagementView() {
  const vm = useUserManagementViewModel();
  // ... pure JSX composition
}
```

> [!WARNING]
> Ne placez JAMAIS de logique métier, de requêtes de données, de formulaires ou de gestion d'état dans les fichiers src/routes/. Ce sont des React components qui connectent uniquement les routes aux Vues du module.

---

## See Also

- [Vue d'ensemble de l'Architecture](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)
- [Gestion de l'État (State Management)](../../technical-docs/02-architecture)

