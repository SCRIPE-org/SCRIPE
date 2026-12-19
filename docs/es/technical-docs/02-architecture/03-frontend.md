# Arquitectura del Frontend

> Define las rutas nuevas con `createFileRoute` en `src/routes/_modules/`. El complemento de Vite genera `src/routeTree.gen.ts` durante el desarrollo y la compilación. Versiona solo los archivos fuente de las rutas. Git ignora el árbol generado. Ejecuta `pnpm routes:generate` para regenerarlo manualmente. Tanto `pnpm typecheck` como `pnpm test` lo regeneran automáticamente. Despliega `dist/` y `build-server/` juntos.

```bash
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
pnpm --dir SCRIPE-Frontend exec vitest run
```

Patrón SOLID View/ViewModel, estructura de módulos y el patrón conector para la integración con Vite + TanStack Router.

El frontend de SCRIPE está construido con Vite + TanStack Router siguiendo un estricto patrón SOLID View/ViewModel. Cada página está compuesta por una Vista (View) de UI pura que delega toda la lógica a los hooks del ViewModel. Esta separación garantiza la testeabilidad, reutilización y mantenibilidad.

## Patrón SOLID View/ViewModel

El patrón SOLID asegura que cada pieza de la UI tenga una sola responsabilidad. Las Vistas renderizan JSX, los ViewModels administman el estado y la lógica, y los Componentes proporcionan secciones de UI reutilizables.

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## Reglas de la Vista (View)

| Una Vista DEBE | Una Vista NO DEBE |
| --- | --- |
| ✅ Max ~200 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### Ejemplo de Vista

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

## Reglas del ViewModel

Los ViewModels son hooks de React que contienen toda la lógica de negocio. Componen ViewModels específicos de la sección (estadísticas, filtros, tablas) y devuelven interfaces tipadas consumidas por las Vistas.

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

## Estructura de Archivos del Módulo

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

## Patrón Conector

El patrón conector separa las páginas del TanStack Router (React components) de las Vistas del módulo (Client Components). Las páginas en src/routes/ son conectores delgados que importan y renderizan las Vistas del módulo. Solo manejan enrutamiento, metadatos y parámetros de URL.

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
> NUNCA pongas lógica de negocio, peticiones de datos, formularios o gestión de estado en los archivos de src/routes/. Estos son React components que solo conectan las rutas a las Vistas del módulo.

---

## See Also

- [Visión General de la Arquitectura](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)
- [Gestión de Estado (State Management)](../../technical-docs/02-architecture)

