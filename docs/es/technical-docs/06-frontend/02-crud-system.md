# Sistema CRUD

Hook useCrudViewModel, GenericCrudView, DataTable y el sistema generalizado de recolección de entrada.

Es la espina dorsal del frontend, permitiendo levantar pantallas funcionales al instante conectadas al backend.

## Visión General de la Arquitectura

**Frontend CRUD Data Flow**

```mermaid
graph TD
    view(["View / GenericCrudView"])
    %% view: Renders table, modals, input forms
    vm{{"useCrudViewModel"}}
    %% vm: Coordinates operational state and actions
    query(["useGenericQuery"])
    %% query: Fetch list using keepPreviousData cache preservation
    mutations(["useGenericMutations"])
    %% mutations: Handles create, update, delete mutations
    repo["Repository Layer"]
    %% repo: Maps API DTO models to Domain Entities
    service(["API Service / Axios"])
    %% service: Executes HTTP requests and extracts errors
    view -->|"binds UI state"| vm
    vm -->|"subscribes to"| query
    vm -->|"triggers"| mutations
    query -->|"calls getAll()"| repo
    mutations -->|"calls mutations"| repo
    repo -->|"uses IApiService"| service
```

## Hook useCrudViewModel

Maneja todo el estado base del servidor y mutaciones del lado del cliente.

<!-- useCrudViewModel — Hook Signature & Options -->
```typescript
export interface CrudViewModelOptions {
  initialPageSize?: number; // Default: 10
  enabled?: boolean;         // Default: true
}

export function useCrudViewModel<T extends BaseEntity, TCreate = any, TUpdate = any>(
  key: any[],
  services: {
    getAll: (params: any) => Promise<PaginatedResult<T>>;
    create?: (data: TCreate) => Promise<T>;
    update?: (id: string, data: TUpdate) => Promise<T>;
    delete?: (id: string) => Promise<void>;
  },
  options: CrudViewModelOptions = {}
);
```

<!-- useCrudViewModel — Returned State & Actions Interface -->
```typescript
interface CrudViewModelReturn<T, TCreate, TUpdate> {
  // Data & Status
  items: T[];
  pagination: {
    itemsCount: number;
    pageSize: number;
    page: number;
    pagesCount: number;
  };
  loading: boolean;
  error: string | null;

  // Pagination State & Actions
  page: number;
  pageSize: number;
  changePage: (newPage: number) => void;
  changePageSize: (newSize: number) => void;

  // Search State & Actions
  searchValue: string;
  searchInputRef: React.RefObject<HTMLInputElement>;
  handleSearchChange: (term: string) => void;

  // Selection State & Actions
  selectedItems: string[];
  setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>;

  // Modal Dialog Controllers
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isEditModalOpen: boolean;
  setIsEditModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  viewModalOpen: boolean;
  setViewModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  editingItem: T | null;
  viewItem: T | null;

  // Modal State Transitions
  openEditModal: (item: T) => void;
  closeEditModal: () => void;
  openViewModal: (item: T) => void;
  closeViewModal: () => void;
  refreshItems: () => Promise<void>;
  refresh: () => Promise<void>; // Alias for refreshItems

  // Mutation Wrappers
  createItem: (data: TCreate) => Promise<T>;
  updateItem: (id: string, data: TUpdate) => Promise<T>;
  deleteItem: (id: string) => Promise<void>;

  // Pending States
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
}
```

## Preservación del caché sin parpadeos

Para evitar parpadeos de carga cuando cambian los parámetros de página o búsqueda, useGenericQuery utiliza placeholderData: keepPreviousData. Esto mantiene la cuadrícula visible durante la transición, asegurando una experiencia de usuario perfecta.

<!-- useGenericQuery.ts — Cache Preservation Config -->
```typescript
export function useGenericQuery<T, TParams = any>(
  key: any[],
  fetcher: (params: TParams) => Promise<PaginatedResult<T>>,
  params: TParams,
  enabled: boolean = true,
  options?: Omit<UseQueryOptions<PaginatedResult<T>>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: [...key, params],
    queryFn: () => fetcher(params),
    enabled,
    placeholderData: keepPreviousData, // Keeps the existing grid visible on page/search change
    ...options,
  });
}
```

## Eliminación optimista y reversión de caché

Cuando se activa una eliminación, la interfaz elimina optimistamente el elemento del caché de la lista y cancela las consultas activas. Si la llamada API falla, la mutación revierte automáticamente el caché a su estado anterior.

**Optimistic Deletes & Rollback Sequence**

```mermaid
graph TD
    trigger["User Delete Action"]
    %% trigger: Clicks delete confirm dialog
    onMutate{{"onMutate Lifecycle Hook"}}
    %% onMutate: Executes immediately before API request
    cancel(["Cancel Outgoing Queries"])
    %% cancel: Prevents race conditions from active fetches
    backup["Capture Cache Snapshot"]
    %% backup: Saves previous list data to mutation context
    optimistic(["Update Cache In-Memory"])
    %% optimistic: Filters out deleted record from UI state
    apiCall(["Backend API Call"])
    %% apiCall: Executes HTTP DELETE query
    success(["API Call Result"])
    %% success: Checks if backend request succeeded
    rollback["Rollback Cache State"]
    %% rollback: Restores saved list data snapshot on error
    settle(["Re-fetch / Invalidate"])
    %% settle: Forces query invalidate to sync with backend
    trigger --> onMutate
    onMutate --> cancel
    cancel --> backup
    backup --> optimistic
    optimistic --> apiCall
    apiCall --> success
    success -->|"Success"| settle
    success -->|"Failure"| rollback
    rollback -->|"Settles cache"| settle
```

<!-- useGenericMutations.ts — Optimistic Delete Setup -->
```typescript
const deleteMutation = useMutation({
  mutationKey: [...(baseKey as unknown[]), "delete"],
  mutationFn: async (id: string) => services.delete(id),
  onMutate: options?.optimisticDelete
    ? async (id: string) => {
        await queryClient.cancelQueries({ queryKey: baseKey });
        const previous = queryClient.getQueryData(baseKey);
        
        // Optimistically remove from list cache
        queryClient.setQueryData(baseKey, (old: any) => {
          if (!old) return old;
          const items = old.items ?? old.data ?? [];
          const filtered = items.filter((item: any) => item.id !== id);
          return { ...old, items: filtered };
        });
        
        return { previous };
      }
    : undefined,
  onError: (_, __, context) => {
    if (context?.previous !== undefined) {
      // Rollback on failure
      queryClient.setQueryData(baseKey, context.previous);
    }
  },
  onSettled: () => {
    // Sync with database
    queryClient.invalidateQueries({ queryKey: baseKey });
  }
});
```

## Componente GenericCrudView

Ensambla mágicamente la tabla de datos, los modales y el título general pasando únicamente un ViewModel configurado.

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

## Sistema de Columnas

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

## Características del DataTable

### 🔍 Búsqueda Global

Entrada que reacciona con debounce evitando sobrecarga al Servidor Backend.

### 🔄 Ordenamiento de Columnas

Permite múltiples ordenamientos asíncronos.

### 📄 Paginación

Las consultas se limitan en el servidor directamente garantizando alto desempeño UI.

### ☑️ Selección de Filas

Manejo con exclusión y select-all optimizado.

### 📱 Layout Responsivo

Se adapta elegantemente a móviles colapsando las columnas en base a la prioridad.

### 🌐 Soporte RTL

Se autogira bidireccionalmente dependiendo del lenguaje seleccionado.

## Sistema de Formularios

Integrado en Zod. Utiliza GenricForm sobre un diálogo o página completa para operar validaciones precisas.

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
> Nunca modifiques los componentes Generic. Deben envolverse o sobreescribirse parcialmente para extenderlos.

---

## See Also

- [Gestión de Estado (Frontend)](../../technical-docs/06-frontend)
- [Arquitectura del Frontend](../../technical-docs/02-architecture)
- [Localización (i18n)](../../technical-docs/06-frontend)

