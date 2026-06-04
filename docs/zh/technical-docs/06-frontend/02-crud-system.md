# CRUD 系统

useCrudViewModel 钩子、GenericCrudView、数据表格 (DataTable) 以及模态框管理。

CRUD 系统提供了一套完整的、可重用的解决方案，用于构建列表/详情/表单页面。

## 架构概览

**CRUD System Architecture**

```mermaid
graph TD
    view(["GenericCrudView"])
    %% view: Orchestrates table, dialogs, pagination
    datatable(["DataTable"])
    %% datatable: Flexible table with sorting, search, selection
    formDialog(["FormDialog"])
    %% formDialog: Create/Edit form in a dialog
    confirm["ConfirmDialog"]
    %% confirm: Delete/bulk action confirmation
    viewModel{{"useCrudViewModel"}}
    %% viewModel: Hook: all CRUD state & mutations
    repo["ICrudRepository"]
    %% repo: Data access abstraction
    view --> datatable
    view --> formDialog
    view --> confirm
    view -->|"uses"| viewModel
    viewModel -->|"calls"| repo
```

## useCrudViewModel 钩子 (Hook)

泛型钩子，封装了分页、搜索、排序、选择以及 CRUD 状态管理的所有逻辑。

<!-- useCrudViewModel — Configuration -->
```typescript
interface CrudViewModelConfig<T, TCreate, TUpdate> {
  // Data fetching
  queryKey: string;
  fetchFn: (params: PaginationParams) => Promise<PaginatedResult<T>>;
  
  // Mutations (optional)
  createFn?: (data: TCreate) => Promise<T>;
  updateFn?: (id: string, data: TUpdate) => Promise<T>;
  deleteFn?: (id: string) => Promise<void>;
  
  // Bulk operations (optional)
  bulkDeleteFn?: (ids: string[]) => Promise<void>;
  bulkDeleteAllFn?: (filter: FilterParams, excludeIds: string[]) => Promise<void>;
  bulkActionFn?: (ids: string[], action: string) => Promise<void>;
  
  // Configuration
  defaultPageSize?: number;           // Default: 10
  searchDebounceMs?: number;          // Default: 300
  enableSelection?: boolean;          // Default: false
  enableBulkActions?: boolean;        // Default: false
  enableGlobalFilter?: boolean;       // Default: true
  staleTime?: number;                 // Default: 5 min
  
  // Form configuration
  formSchema?: ZodSchema;             // For validation
  defaultFormValues?: Partial<TCreate>;
  
  // Callbacks
  onCreateSuccess?: (item: T) => void;
  onUpdateSuccess?: (item: T) => void;
  onDeleteSuccess?: () => void;
  onError?: (error: Error) => void;
}
```

<!-- useCrudViewModel — Returned Interface -->
```typescript
interface CrudViewModelReturn<T> {
  // Data
  items: T[];
  totalCount: number;
  isLoading: boolean;
  error: Error | null;
  
  // Pagination
  page: number;
  pageSize: number;
  totalPages: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  
  // Search
  search: string;
  setSearch: (search: string) => void;
  debouncedSearch: string;
  
  // Sorting
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  setSorting: (field: string, direction: 'asc' | 'desc') => void;
  
  // Selection
  selectedIds: Set<string>;
  selectAll: boolean;
  toggleSelect: (id: string) => void;
  toggleSelectAll: () => void;
  clearSelection: () => void;
  
  // CRUD operations
  create: UseMutationResult<T, Error, TCreate>;
  update: UseMutationResult<T, Error, { id: string; data: TUpdate }>;
  remove: UseMutationResult<void, Error, string>;
  
  // Dialog state
  isCreateDialogOpen: boolean;
  isEditDialogOpen: boolean;
  isDeleteDialogOpen: boolean;
  editingItem: T | null;
  deletingItem: T | null;
  openCreateDialog: () => void;
  openEditDialog: (item: T) => void;
  openDeleteDialog: (item: T) => void;
  closeDialogs: () => void;
  
  // Bulk
  bulkDelete: () => void;
  bulkAction: (action: string) => void;
}
```

## GenericCrudView 组件

预置的核心展示组件，仅通过极少的代码即可组合调度数据表格与表单弹窗。

<!-- GenericCrudView — Usage Example -->
```tsx
<GenericCrudView
  crud={vm.table}
  columns={vm.columns}
  title={t("admins.title")}
  
  // Optional customization
  createButtonLabel={t("admins.create")}
  searchPlaceholder={t("admins.searchPlaceholder")}
  emptyMessage={t("admins.noData")}
  
  // Form configuration
  createForm={<AdminForm mode="create" />}
  editForm={<AdminForm mode="edit" item={vm.table.editingItem} />}
  
  // Slot components
  headerSlot={<FilterSection {...vm.filters} />}
  beforeTableSlot={<StatisticsSection {...vm.statistics} />}
/>
```

## 列系统 (Columns)

<!-- Column Helper API — All Builder Methods -->
```typescript
const column = createColumnHelper<Admin>();

// Built-in column types:
column.index("No");                        // Auto-incrementing row number
column.text("firstName", t("name"));       // Simple text rendering
column.date("createdAt", t("date"));       // Formatted date (locale-aware)
column.date("createdAt", t("date"), {      // With custom format
  locale: "en-GB",
  format: "dd/MM/yyyy HH:mm"
});

column.status("isActive", t("status"), {   // Status badge with colors
  true:  { label: t("active"),   color: "success" },
  false: { label: t("inactive"), color: "danger" },
});

column.switch("isBlocked", t("block"), {    // Toggle switch
  getChecked: (row) => row.isBlocked,
  onChange: (row, checked) => vm.toggleBlock(row.id, checked),
  isLoading: vm.isBlockLoading,
});

column.link("email", t("email"), {          // Clickable link
  type: "email",                            // "email" | "phone" | "url"
});

column.image("avatarUrl", t("avatar"), {    // Image thumbnail
  width: 40, height: 40,
  fallback: "/default-avatar.png",
});

column.custom("actions", t("actions"), (row) => (  // Fully custom
  <ActionButtons
    onEdit={() => vm.table.openEditDialog(row)}
    onDelete={() => vm.table.openDeleteDialog(row)}
  />
));
```

## 数据表特性 (DataTable)

### 🔍 全局搜索

针对所有文本列带有防抖 (Debounced) 的后端全局查询支持。

### 🔄 列排序

多字段的正序/倒序排列控制。

### 📄 分页

全服务端分页以支持海量数据呈现。

### ☑️ 行选择

包含全选和反选的复选框逻辑，以对接批量操作 (Bulk)。

### 📱 响应式布局

移动端自动适配优先级折叠和横向滚动。

### 🌐 RTL 支持

语言切换为阿拉伯语时，整个表格镜像翻转排版。

## 表单系统 (Forms)

使用 Zod 驱动验证，将新增/编辑操作接入标准的模态弹窗系统。

<!-- GenericForm + FormDialog — Usage -->
```tsx
// GenericForm provides schema-driven form rendering
<GenericForm
  schema={adminSchema}
  defaultValues={editingAdmin}
  onSubmit={(data) => crud.update.mutate({ id: admin.id, data })}
  isLoading={crud.update.isPending}
  fields={[
    { name: "firstName", label: t("firstName"), type: "text" },
    { name: "email", label: t("email"), type: "email" },
    { name: "roleId", label: t("role"), type: "select",
      options: roles.map(r => ({ value: r.id, label: r.name })) },
    { name: "isActive", label: t("active"), type: "switch" },
  ]}
/>

// FormDialog wraps GenericForm in a dialog
<FormDialog
  open={crud.isEditDialogOpen}
  onClose={crud.closeDialogs}
  title={t("admins.editTitle")}
>
  <GenericForm ... />
</FormDialog>

// ConfirmDialog for destructive actions
<ConfirmDialog
  open={crud.isDeleteDialogOpen}
  onConfirm={() => crud.remove.mutate(crud.deletingItem?.id)}
  onCancel={crud.closeDialogs}
  title={t("admins.deleteTitle")}
  message={t("admins.deleteMessage", { name: crud.deletingItem?.firstName })}
  variant="danger"
  isLoading={crud.remove.isPending}
/>
```

> [!TIP]
> 系统的设计初衷是可扩展而非可修改。通过属性传入或外层包裹 (Wrap) 来拓展功能。

---

## See Also

- [前端状态管理 (State Management)](../../technical-docs/06-frontend)
- [前端架构](../../technical-docs/02-architecture)
- [本地化 (i18n)](../../technical-docs/06-frontend)

