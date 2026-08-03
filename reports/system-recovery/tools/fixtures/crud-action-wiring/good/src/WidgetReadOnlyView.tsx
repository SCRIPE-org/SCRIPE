import { GenericCrudView } from "@core/crud/components/generic-crud-view";
import type { CrudConfig } from "@core/crud/components/generic-crud-view";

// Legitimately read-only: no createFields/editFields at all, nothing to gate.
export function WidgetReadOnlyView({ vm }: { vm: any }) {
  const config: CrudConfig<any> = {
    columns: [{ key: "name", label: "Name" }],
  };
  return <GenericCrudView viewModel={vm} config={config} />;
}
