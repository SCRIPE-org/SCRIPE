import { Metadata } from "@core/routing/metadata";
import dynamic from "@core/routing/dynamic";
import { ModuleErrorBoundary } from "@core/ui/module-error-boundary";

const TenantPlanDetailView = dynamic(() =>
  import("@modules/entitlements/tenant-plans").then((m) => ({ default: m.TenantPlanDetailView })),
);

export const metadata: Metadata = {
  title: "Plan Details",
  description: "Manage plan features, pricing, versions, and promotions",
};

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function TenantPlanDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <ModuleErrorBoundary moduleName="entitlements.tenantPlans.detailTitle">
      <TenantPlanDetailView planId={id} />
    </ModuleErrorBoundary>
  );
}
