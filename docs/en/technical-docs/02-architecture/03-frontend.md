# Frontend Architecture

> Edit page connectors in `src/app/`, then run `pnpm --dir SCRIPE-Frontend routes` to regenerate `src/routes/`. Deploy `dist/` and `build-server/` together.

SOLID View/ViewModel pattern, module structure, and the connector pattern for Vite + TanStack Router integration.

The SCRIPE frontend is built with Vite + TanStack Router following a strict SOLID View/ViewModel pattern. Every page is composed of a pure UI View that delegates all logic to ViewModel hooks. This separation ensures testability, reusability, and maintainability.

## SOLID View/ViewModel Pattern

The SOLID pattern ensures each piece of the UI has a single responsibility. Views render JSX, ViewModels manage state and logic, and Components provide reusable UI sections.

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## View Rules

|  View SHOULD |  View SHOULD NOT |
| --- | --- |
| ✅ Max ~200 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### View Example

<!-- UserManagementView.tsx — Pure UI View -->
<!-- highlight lines: 4, 8, 9, 10 -->
```typescript
'use client';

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

## ViewModel Rules

ViewModels are React hooks that contain all business logic. They compose section-specific ViewModels (statistics, filters, table) and return typed interfaces consumed by Views.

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

## Module File Structure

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

## Connector Pattern

The connector pattern separates TanStack Router pages (React components) from module Views (Client Components). Pages in src/app/ are thin connectors that import and render module Views. They handle routing, metadata, and URL params only.

#### page.tsx (Server Connector)

```typescript
// src/app/(modules)/admin/user-management/page.tsx
import { Metadata } from 'next';
import { UserManagementView } from '@modules/admin/user-management';

export const metadata: Metadata = {
  title: 'User Management | SCRIPE',
};

export default function Page() {
  return <UserManagementView />;
}
// That's it. Route connector. No logic. Just connects.
```

#### View.tsx (Client Component)

```typescript
// src/modules/admin/user-management/src/presentation/views/UserManagementView.tsx
'use client';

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
> NEVER put business logic, data fetching, forms, or state management in src/app/ files. These are React components that only connect routes to module Views.

---

## See Also

- [Architecture Overview](../../technical-docs/02-architecture)
- [SOLID View/ViewModel](../../technical-docs/02-architecture)
- [State Management](../../technical-docs/02-architecture)

