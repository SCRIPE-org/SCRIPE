import { GenericCrudView } from "@core/crud/components/generic-crud-view";
import type { CrudConfig } from "@core/crud/components/generic-crud-view";

// BUG: createFields/editFields set, but no getActions/renderActions/actions prop --
// Edit/Delete are completely unreachable, matching finding F-23's exact shape.
export function GadgetListView({ vm }: { vm: any }) {
  const config: CrudConfig<any> = {
    createFields: [{ name: "name", type: "text" }],
    editFields: [{ name: "name", type: "text" }],
  };
  return <GenericCrudView viewModel={vm} config={config} />;
}
