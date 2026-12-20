# 前端架构

> 在 `src/routes/_modules/` 下使用 `createFileRoute` 定义新路由。Vite 插件会在开发和构建时生成 `src/routeTree.gen.ts`。只提交路由源文件。Git 会忽略生成的路由树。可运行 `pnpm routes:generate` 手动生成，`pnpm typecheck` 和 `pnpm test` 都会自动重新生成。将 `dist/` 和 `build-server/` 一起部署。

```bash
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
pnpm --dir SCRIPE-Frontend exec vitest run
```

SOLID View/ViewModel 模式、模块结构以及用于 Vite + TanStack Router 集成的连接器模式。

SCRIPE 前端使用 Vite + TanStack Router 构建，遵循严格的 SOLID View/ViewModel 模式。每个页面均由一个纯 UI 视图组成，该视图将所有逻辑委派给 ViewModel Hooks。这种分离确保了可测试性、可重用性和可维护性。

## SOLID View/ViewModel 模式

SOLID 模式确保 UI 的每个部分都具有单一职责。视图 (View) 渲染 JSX，视图模型 (ViewModel) 管理状态和逻辑，组件 (Components) 提供可重用的 UI 块。

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## 视图 (View) 规则

| 视图应当 | 视图不应 |
| --- | --- |
| ✅ Max ~200 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### 视图示例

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

## 视图模型 (ViewModel) 规则

ViewModel 是包含所有业务逻辑的 React Hooks。它们组合特定部分的 ViewModel（统计、过滤器、表格），并返回供视图消费的强类型接口。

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

## 模块文件结构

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

## 连接器模式 (Connector Pattern)

连接器模式将 TanStack Router 页面（React 组件）与模块视图（客户端组件）分离。src/routes/ 中的页面是轻量级连接器，用于导入和渲染模块视图。它们仅处理路由、元数据和 URL 参数。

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
> 永远不要在 src/routes/ 文件中放入业务逻辑、数据获取、表单或状态管理。这些是React 组件，仅负责将路由连接到模块视图。

---

## See Also

- [架构概述](../../technical-docs/02-architecture)
- [SOLID 视图/视图模型](../../technical-docs/02-architecture)
- [状态管理](../../technical-docs/02-architecture)

