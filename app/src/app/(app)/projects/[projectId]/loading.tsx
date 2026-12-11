import { PageContainer } from "@/components/layout/page-container";
import { Skeleton, SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";

export default function ProjectDetailLoading() {
  return (
    <PageContainer size="wide">
      <div className="space-y-8 animate-in fade-in duration-300">
        {/* Project Header Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-48 sm:w-64" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-28 rounded-lg" />
            <Skeleton className="h-10 w-32 rounded-lg" />
          </div>
        </div>

        {/* Project Details Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-xl border border-border bg-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-48 w-full rounded-lg" />
            </div>
            <SkeletonTable rows={4} columns={5} />
          </div>

          <div className="space-y-6">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
