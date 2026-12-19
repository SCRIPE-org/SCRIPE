# بنية الواجهة الأمامية

> عرّف المسارات الجديدة باستخدام `createFileRoute` داخل `src/routes/_modules/`. تولّد إضافة Vite ملف `src/routeTree.gen.ts` أثناء التطوير والبناء. أضف ملفات المسارات المصدرية فقط إلى Git، فهو يتجاهل شجرة المسارات المولّدة. لتوليدها يدويًا شغّل `pnpm routes:generate`. يعيد كل من `pnpm typecheck` و`pnpm test` توليدها تلقائيًا. انشر `dist/` و`build-server/` معًا.

```bash
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
pnpm --dir SCRIPE-Frontend exec vitest run
```

نمط View/ViewModel متوافق مع مبادئ SOLID، هيكل الوحدة، ونمط الموصل لتكامل Vite + TanStack Router.

تم بناء واجهة SCRIPE الأمامية باستخدام Vite + TanStack Router باتباع نمط View/ViewModel الصارم والمتوافق مع مبادئ SOLID. تتكون كل صفحة من واجهة مستخدم نقية (View) تفوض جميع المنطق إلى خطافات (Hooks) الـ ViewModel. يضمن هذا الفصل قابلية الاختبار، وإعادة الاستخدام، وقابلية الصيانة.

## نمط View/ViewModel المتوافق مع مبادئ SOLID

يضمن نمط SOLID أن يكون لكل جزء من واجهة المستخدم مسؤولية واحدة. تقوم الـ Views بتصيير (Render) أكواد JSX، وتدير الـ ViewModels الحالة والمنطق، بينما توفر المكونات (Components) أقسام واجهة مستخدم قابلة لإعادة الاستخدام.

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## قواعد المشهد (View)

| ما يجب على المشهد فعله | ما لا يجب على المشهد فعله |
| --- | --- |
| ✅ Max ~200 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### مثال على المشهد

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

## قواعد الـ ViewModel

الـ ViewModels عبارة عن خطافات React تحتوي على جميع منطق الأعمال. إنها تجمع ViewModels الخاصة بأقسام محددة (الإحصائيات، الفلاتر، الجدول) وتُرجع واجهات محددة النوع تستهلكها الـ Views.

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

## هيكل ملف الوحدة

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

## نمط الموصل (Connector)

يفصل نمط الموصل صفحات موجه تطبيق Vite + TanStack Router (مكونات React) عن Views الوحدة (مكونات العميل). الصفحات في src/routes/ عبارة عن موصلات نحيفة تقوم باستيراد وتصيير الـ Views الخاصة بالوحدة. وهي تتعامل فقط مع التوجيه، والبيانات الوصفية، ومعلمات URL.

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
> لا تضع أبداً منطق الأعمال، أو جلب البيانات، أو النماذج، أو إدارة الحالة في ملفات src/routes/. هذه مكونات خادم تقوم فقط بربط المسارات بـ Views الوحدة.

---

## See Also

- [نظرة عامة على البنية](../../technical-docs/02-architecture)
- [مبدأ SOLID: الـ View والـ ViewModel](../../technical-docs/02-architecture)
- [إدارة الحالة (State Management)](../../technical-docs/02-architecture)

