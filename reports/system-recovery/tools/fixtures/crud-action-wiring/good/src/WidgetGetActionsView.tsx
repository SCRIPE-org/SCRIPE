import { GenericCrudView } from "@core/crud/components/generic-crud-view";
import type { CrudConfig } from "@core/crud/components/generic-crud-view";

export function WidgetGetActionsView({ vm, t }: { vm: any; t: any }) {
  const config: CrudConfig<any> = {
    createFields: [{ name: "name", type: "text" }],
    editFields: [{ name: "name", type: "text" }],
    deleteService: (id: string) => vm.deleteItem(id),
    getActions: (_vm, tFn, handleDelete) => [
      { label: tFn("common.edit"), onClick: (item: any) => vm.openEditModal(item) },
      { label: tFn("common.delete"), onClick: (item: any) => handleDelete?.(item) },
    ],
  };
  return <GenericCrudView viewModel={vm} config={config} />;
}
