import { GenericCrudView } from "@core/crud/components/generic-crud-view";
import type { CrudConfig } from "@core/crud/components/generic-crud-view";

export function WidgetRenderActionsView({ vm }: { vm: any }) {
  const config: CrudConfig<any> = {
    createFields: [{ name: "name", type: "text" }],
    editFields: [{ name: "name", type: "text" }],
    renderActions: (item: any) => <button onClick={() => vm.manage(item)}>Manage</button>,
  };
  return <GenericCrudView viewModel={vm} config={config} />;
}
