import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { BackLink } from "@/components/layout/back-link";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { RefreshButton } from "@/components/ui/refresh-button";
import { AdminLogsViewer } from "@/features/admin/components/admin-logs-viewer";
import { getAdminLogs } from "@/features/admin/queries";
import { isAdministrator } from "@/features/auth/roles";
import { getCurrentUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: "System Logs · Administration",
  robots: { index: false, follow: false },
};

function LogsNotice({ message }: { message: string }) {
  return (
    <EmptyState title="Unable to load system logs" description={message}>
      <RefreshButton label="Try again" pendingLabel="Trying again…" />
    </EmptyState>
  );
}

async function SystemLogsContent() {
  const session = await getCurrentUser().then(
    (user) => ({ ok: true as const, user }),
    () => ({ ok: false as const }),
  );

  if (!session.ok) {
    return <LogsNotice message="Your session could not be checked. The API or database may be unavailable." />;
  }

  if (!session.user) redirect("/login");
  if (session.user.onboardingCompletedAt === null) redirect("/onboarding");

  if (!isAdministrator(session.user)) {
    notFound();
  }

  const result = await getAdminLogs({ limit: 200 });

  if (!result.ok) {
    if (result.status === 403) notFound();
    return <LogsNotice message="We could not load system logs. Please try again shortly." />;
  }

  return <AdminLogsViewer initialLogs={result.data.logs} />;
}

export default function AdminLogsPage() {
  return (
    <PageContainer>
      <div className="space-y-6">
        <div>
          <BackLink href="/admin">Platform overview</BackLink>
          <PageHeader
            title="System Logs & Monitoring"
            description="Live ring-buffer activity feed across the API, background deployment workers, outbox, and administrative audits."
          />
        </div>

        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-muted-foreground animate-pulse">
              Loading system activity logs…
            </div>
          }
        >
          <SystemLogsContent />
        </Suspense>
      </div>
    </PageContainer>
  );
}
