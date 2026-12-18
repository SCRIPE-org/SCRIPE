import { Metadata } from "@core/routing/metadata";
import dynamic from "@core/routing/dynamic";
import { ModuleErrorBoundary } from "@core/ui/module-error-boundary";

const EditionOverviewView = dynamic(() =>
  import("@modules/entitlements/editions").then((m) => ({ default: m.EditionOverviewView })),
);

export const metadata: Metadata = {
  title: "Edition Overview",
  description: "View the complete configuration of this subscription edition",
};

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditionOverviewPage({ params }: Props) {
  const { id } = await params;

  return (
    <ModuleErrorBoundary moduleName="entitlements.editions.wizard.overview">
      <EditionOverviewView editionId={id} />
    </ModuleErrorBoundary>
  );
}
