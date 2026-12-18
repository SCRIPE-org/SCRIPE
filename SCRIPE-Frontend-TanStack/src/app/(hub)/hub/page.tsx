import type { Metadata } from "@core/routing/metadata";
import dynamic from "@core/routing/dynamic";
import { ModuleErrorBoundary } from "@core/ui/module-error-boundary";

const WorkspaceHubView = dynamic(() =>
  import("@modules/home").then((m) => ({ default: m.WorkspaceHubView })),
);

export const metadata: Metadata = {
  title: "Workspace Hub",
  description: "Select your workspace to continue",
};

/**
 * Standalone `/hub` Launchpad route inside `(hub)` without NexusLayout rails.
 */
export default function HubPage() {
  return (
    <ModuleErrorBoundary moduleName="workspaceHub.hubTitle">
      <WorkspaceHubView />
    </ModuleErrorBoundary>
  );
}
