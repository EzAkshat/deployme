import { Suspense } from "react";
import { connection } from "next/server";
import { buildPublicMetadata } from "@/lib/seo";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { SkeletonTable } from "@/components/ui/skeleton";
import { probeSystemStatusAction } from "@/features/status/actions";
import { StatusDashboard } from "@/features/status/components/status-dashboard";

export const metadata = buildPublicMetadata({
  title: "System Status",
  description:
    "Live operational readiness checks for DeployMe API, PostgreSQL, Redis, deployment workers, and outbox dispatcher.",
  path: "/status",
});

async function StatusContent() {
  await connection();
  const initial = await probeSystemStatusAction();
  return <StatusDashboard initial={initial} />;
}

export default function StatusPage() {
  return (
    <div className="flex min-h-[calc(100dvh-57px)] flex-col justify-between">
      <div className="flex-1">
        <PageContainer size="wide">
          <Breadcrumbs items={[{ name: "System Status", href: "/status" }]} />
          <PageHeader
            eyebrow="Live Readiness"
            title="Platform Status"
            description="Real-time readiness probes across the API, database, Redis queue store, and background workers."
          />

          <Suspense fallback={<SkeletonTable rows={5} columns={3} />}>
            <StatusContent />
          </Suspense>
        </PageContainer>
      </div>

      <SiteFooter />
    </div>
  );
}
