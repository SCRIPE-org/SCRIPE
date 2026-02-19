# Generic CRUD System

> **Source**: `src/core/crud/`
> **Depth**: useCrudViewModel, GenericCrudView, DataTable, column helpers, form dialogs.

---

## CRUD System Architecture

```mermaid
graph TB
    VM[useCrudViewModel<br/>cfg: CrudConfig] --> STATE[State Management<br/>pagination, search, sort]
    VM --> QUERY[useQuery<br/>data fetching]
    VM --> MUTATE[useMutation<br/>create/update/delete]
    
    VIEW[GenericCrudView<br/>Orchestrates UI] --> DT[DataTable<br/>Table rendering]
    VIEW --> FD[FormDialog<br/>Create/Edit]
    VIEW --> CD[ConfirmDialog<br/>Delete confirmation]
    
    VM --> VIEW
```

---

## CrudConfig

```typescript
interface CrudConfig<T> {
  // Data
  queryKey: string[];
  fetchFn: (params: PaginationParams) => Promise<PagedResult<T>>;
  
  // Mutations
  createFn?: (data: any) => Promise<T>;
  updateFn?: (id: string, data: any) => Promise<T>;
  deleteFn?: (id: string) => Promise<void>;
  
  // UI
  entityName: string;           // For confirmation dialogs
  searchPlaceholder?: string;
  defaultPageSize?: number;     // Default: 10
}
```

## useCrudViewModel

Returns everything the view needs:

```typescript
interface CrudViewModelResult<T> {
  // Data
  data: T[];
  totalItems: number;
  isLoading: boolean;
  
  // Pagination
  page: number;
  pageSize: number;
  setPage: (p: number) => void;
  setPageSize: (s: number) => void;
  
  // Search
  search: string;
  setSearch: (s: string) => void;
  
  // Sort
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  onSort: (column: string) => void;
  
  // CRUD Operations
  onCreateClick: () => void;
  onEditClick: (item: T) => void;
  onDeleteClick: (item: T) => void;
  
  // Dialog State
  isFormDialogOpen: boolean;
  isConfirmDialogOpen: boolean;
  editingItem: T | null;
  
  // Form
  onSubmit: (data: any) => Promise<void>;
  onConfirmDelete: () => Promise<void>;
  isSubmitting: boolean;
}
```

---

## Column Helpers

```typescript
import { column } from '@core/crud';

column.index('#');                                    // Row number
column.text('name', 'Name');                          // Plain text
column.date('createdAt', 'Date', { locale: 'en-GB' }); // Formatted date
column.status('status', 'Status', statusMap);          // Colored badge
column.switch('isBlocked', 'Block', { ... });          // Toggle switch
column.link('email', 'Email', { type: 'email' });     // Clickable link
column.custom('actions', 'Actions', renderFn);         // Custom render
```

---

## GenericCrudView

The all-in-one CRUD component:

```tsx
<GenericCrudView
  crud={vm.table}
  columns={vm.columns}
  title="Users"
  createLabel="Add User"
  FormContent={UserForm}        // The form component for create/edit
  searchPlaceholder="Search users..."
/>
```

It renders:
1. **Header** — Title + "Create" button
2. **Search** — Debounced search input
3. **DataTable** — Column rendering with sorting
4. **Pagination** — Page navigation
5. **FormDialog** — Create/Edit form in a modal
6. **ConfirmDialog** — Delete confirmation
