import { PageContainer } from "@/components/layout/page-container";
import { Skeleton, SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <PageContainer size="wide">
      <div className="space-y-8 animate-in fade-in duration-300">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>

        <SkeletonTable rows={6} columns={5} />
      </div>
    </PageContainer>
  );
}
