import { PageContainer } from "@/components/layout/page-container";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";

export default function StatusLoading() {
  return (
    <PageContainer size="wide">
      <div className="space-y-8 animate-in fade-in duration-300">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>

        {/* Banner Skeleton */}
        <div className="h-24 w-full rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-5 w-5 rounded-full" />
            <div className="space-y-2 w-1/3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </div>

        {/* 90-day graph skeleton */}
        <SkeletonCard className="h-36" />

        {/* Grid of services */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}
