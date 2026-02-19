# SOLID View/ViewModel System

> **Source**: `src/modules/*/src/presentation/`
> **Depth**: View-ViewModel separation, orchestrator pattern, component composition.

---

## Core Architecture

```mermaid
graph TB
    subgraph "View (Pure UI, ~60 lines)"
        V[PageView.tsx<br/>'use client']
    end

    subgraph "ViewModel (All Logic)"
        OVM[usePageViewModel.ts<br/>Orchestrator]
        SVM1[useStatisticsViewModel.ts]
        SVM2[useFilterViewModel.ts]
        CVM[useCrudViewModel.ts]
    end

    subgraph "Section Components"
        SC1[StatisticsSection.tsx]
        SC2[FilterSection.tsx]
        SC3[GenericCrudView.tsx]
    end

    V --> OVM
    OVM --> SVM1
    OVM --> SVM2
    OVM --> CVM
    V --> SC1
    V --> SC2
    V --> SC3
```

---

## View Rules

```
✅ Max ~60 lines
✅ Zero useState, Zero useEffect
✅ Only destructures from ViewModel
✅ Returns JSX with component composition
❌ NO business logic
❌ NO API calls
❌ NO data transformations
```

### Example View

```tsx
'use client';

export function UserManagementView() {
  const vm = useUserManagementViewModel();

  return (
    <div className="space-y-6">
      <PageHeader title={vm.title} />
      <StatisticsSection {...vm.statistics} />
      <FilterSection {...vm.filters} />
      <GenericCrudView
        crud={vm.table}
        columns={vm.columns}
        title={vm.tableTitle}
      />
    </div>
  );
}
```

---

## ViewModel Rules

```
✅ All useState lives here
✅ All useQuery/useMutation lives here
✅ All event handlers defined here
✅ All data transformations here
✅ Column definitions here
❌ NO JSX
❌ NO direct DOM manipulation
```

### Orchestrator Pattern

```typescript
export function useUserManagementViewModel() {
  const { t } = Language();
  const statistics = useStatisticsViewModel();
  const filters = useFilterViewModel();
  const table = useCrudViewModel(crudConfig);
  
  const columns = useMemo(() => [
    column.index('#'),
    column.text('fullName', t('users.name')),
    column.text('email', t('users.email')),
    column.status('isBlocked', t('users.status'), statusMap),
    column.switch('isBlocked', t('users.block'), { ... }),
  ], [t]);

  return {
    title: t('users.title'),
    tableTitle: t('users.tableTitle'),
    statistics,
    filters,
    table,
    columns,
  };
}
```

---

## When to Split ViewModels

| Concern | Separate ViewModel? | Example |
|---------|---------------------|---------|
| Statistics cards | ✅ Yes | `useStatisticsViewModel` |
| Filter/search state | ✅ Yes | `useFilterViewModel` |
| CRUD table | ✅ Use `useCrudViewModel` | Core hook |
| Row actions (block/unblock) | ✅ Yes | `useBlockUserAction` |
| Tab navigation | Only if complex | `useTabViewModel` |
| Simple local state | ❌ Keep in orchestrator | Toggle, modal open |
