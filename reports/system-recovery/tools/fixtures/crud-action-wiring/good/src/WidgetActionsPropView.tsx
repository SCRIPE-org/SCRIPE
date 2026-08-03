import { GenericCrudView } from "@core/crud/components/generic-crud-view";
import type { CrudConfig } from "@core/crud/components/generic-crud-view";

export function WidgetActionsPropView({ vm }: { vm: any }) {
  const config: CrudConfig<any> = {
    createFields: [{ name: "name", type: "text" }],
    editFields: [{ name: "name", type: "text" }],
  };
  const actions = [{ label: "Edit", onClick: (item: any) => vm.openEditModal(item) }];
  return <GenericCrudView viewModel={vm} config={config} actions={actions} />;
}
