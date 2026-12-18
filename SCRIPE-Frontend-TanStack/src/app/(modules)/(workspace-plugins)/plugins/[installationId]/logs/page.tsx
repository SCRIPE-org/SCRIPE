import { Metadata } from "@core/routing/metadata";
import dynamic from "@core/routing/dynamic";
import { ModuleErrorBoundary } from "@core/ui/module-error-boundary";

const PluginLogsView = dynamic(() =>
  import("@modules/plugins").then((m) => ({ default: m.PluginLogsView })),
);

export const metadata: Metadata = {
  title: "Plugin Execution Logs",
  description: "View execution logs for an installed plugin",
};

interface PluginLogsPageProps {
  params: Promise<{ installationId: string }>;
}

export default async function PluginLogsPage({ params }: PluginLogsPageProps) {
  const { installationId } = await params;
  return (
    <ModuleErrorBoundary moduleName="plugins.logs">
      <PluginLogsView installationId={installationId} />
    </ModuleErrorBoundary>
  );
}
