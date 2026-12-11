import { Suspense } from "react";
import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { LinkButton } from "@/components/ui/link-button";
import { GitHubConnectCard } from "@/features/github/components/github-connect-card";
import { getGitHubConnection } from "@/features/github/queries";
import { DeploymentHistory } from "@/features/projects/components/deployment-history";
import { ProjectList } from "@/features/projects/components/project-list";
import { getPersonalProjects } from "@/features/projects/queries";
import { requireUser } from "@/lib/server/require-user";
import {
  PlusIcon,
  LayersIcon,
  GlobeIcon,
  GithubIcon,
} from "@/components/icons";
import { SkeletonDashboard } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

const PROJECT_ID_PATTERN = /^[\w-]{1,128}$/;

type DashboardProps = {
  searchParams: Promise<{ history?: string | string[] }>;
};

async function DashboardContent({ searchParams }: DashboardProps) {
  await requireUser();

  const [projects, connection, params] = await Promise.all([
    getPersonalProjects(),
    getGitHubConnection(),
    searchParams,
  ]);

  // Only a valid ID that belongs to one of this person's projects counts.
  const requested =
    typeof params.history === "string" &&
    PROJECT_ID_PATTERN.test(params.history)
      ? params.history
      : null;
  const selected = projects.find((project) => project.id === requested) ?? null;

  const liveProjects = projects.filter((p) =>
    Boolean(p.subdomain && p.liveDeployment),
  );
  const configuredSubdomains = projects.filter((p) => Boolean(p.subdomain));
  const pendingSubdomainsCount = Math.max(
    0,
    configuredSubdomains.length - liveProjects.length,
  );

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Personal workspace"
        title="Overview"
        description="Manage your projects, inspect live deployments, and track builds."
        actions={
          <LinkButton href="/new" prefetch={false} className="shadow-xs">
            <PlusIcon /> New project
          </LinkButton>
        }
      />

      <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3 mb-8 shadow-xs">
        <div className="bg-surface p-6 transition-colors hover:bg-surface-secondary/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Total Projects
            </span>
            <LayersIcon className="size-4 text-muted-foreground" />
          </div>
          <div className="mt-3 text-3xl font-semibold tracking-tight text-foreground tabular-nums">
            {projects.length}
          </div>
          <p className="mt-1 text-xs text-subtle-foreground">
            Active repositories &amp; static uploads
          </p>
        </div>

        <div className="bg-surface p-6 transition-colors hover:bg-surface-secondary/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Live Deployments
            </span>
            <GlobeIcon
              className={`size-4 ${liveProjects.length > 0 ? "text-success" : "text-muted-foreground"}`}
            />
          </div>
          <div
            className={`mt-3 text-3xl font-semibold tracking-tight tabular-nums ${
              liveProjects.length > 0 ? "text-success" : "text-foreground"
            }`}
          >
            {liveProjects.length}
          </div>
          <p className="mt-1 text-xs text-subtle-foreground">
            {pendingSubdomainsCount > 0
              ? `${liveProjects.length} serving · ${pendingSubdomainsCount} awaiting ready build`
              : "Subdomains actively serving"}
          </p>
        </div>

        <div className="bg-surface p-6 transition-colors hover:bg-surface-secondary/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              Git Integration
            </span>
            <GithubIcon className="size-4 text-muted-foreground" />
          </div>
          <div className="mt-3 text-lg font-semibold tracking-tight text-foreground truncate">
            {connection ? `@${connection.githubLogin}` : "Not connected"}
          </div>
          <p className="mt-1 text-xs text-subtle-foreground">
            {connection
              ? "Webhook push triggers active"
              : "Connect GitHub or upload directly"}
          </p>
        </div>
      </div>

      <GitHubConnectCard connection={connection} />

      <ProjectList projects={projects} selectedId={selected?.id ?? null} />

      {selected ? <DeploymentHistory project={selected} /> : null}
    </PageContainer>
  );
}

function DashboardSkeleton() {
  return (
    <PageContainer>
      <SkeletonDashboard />
    </PageContainer>
  );
}

export default async function DashboardPage({ searchParams }: DashboardProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
