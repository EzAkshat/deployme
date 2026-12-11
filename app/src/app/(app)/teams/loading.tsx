import { PageContainer } from "@/components/layout/page-container";
import { Skeleton, SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";

export default function TeamsLoading() {
  return (
    <PageContainer size="wide">
      <div className="space-y-8 animate-in fade-in duration-300">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-4 w-60" />
          </div>
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>

        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <SkeletonTable rows={4} columns={4} />
        </div>
      </div>
    </PageContainer>
  );
}
