import { PageContainer } from "@/components/layout/page-container";
import { SkeletonDashboard } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <PageContainer size="wide">
      <SkeletonDashboard />
    </PageContainer>
  );
}
