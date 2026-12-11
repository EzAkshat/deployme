import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { ImportHeader } from "@/features/import/components/import-header";
import { ImportIntro } from "@/features/import/components/import-intro";
import { ImportProblem } from "@/features/import/components/import-problem";
import { InstallationStep } from "@/features/import/components/installation-step";
import { RepositoryStep } from "@/features/import/components/repository-step";
import { resolveImportDestination } from "@/features/import/destination";
import { readGitHubConnection } from "@/features/import/queries";
import { parseImportQuery, type SearchParams } from "@/features/import/url";
import { canManageTeam } from "@/features/teams/permissions";
import { getMyTeams } from "@/features/teams/queries";
import { UploadProjectForm } from "@/features/upload/components/upload-project-form";
import { requireUser } from "@/lib/server/require-user";

export const metadata: Metadata = {
  title: "New project",
  robots: { index: false, follow: false },
};

type NewProjectProps = { searchParams: Promise<SearchParams> };

async function GitHubImportContent({ searchParams }: NewProjectProps) {
  const query = parseImportQuery(await searchParams);
  if (!query.ok) return <ImportProblem message={query.message} />;

  const destination = await resolveImportDestination(query.teamId);
  if (!destination.ok) return <ImportProblem message={destination.message} />;

  const connection = await readGitHubConnection();
  if (!connection.ok) return <ImportProblem message={connection.message} />;

  const github = connection.data.connection;
  if (!github) {
    return (
      <ImportProblem message="Connect your GitHub account to import a repository." />
    );
  }

  return (
    <>
      <ImportHeader team={destination.team} githubLogin={github.githubLogin} />

      {query.installationId === null ? (
        <InstallationStep page={query.page} teamId={query.teamId} />
      ) : (
        <RepositoryStep
          installationId={query.installationId}
          page={query.page}
          teamId={query.teamId}
        />
      )}
    </>
  );
}

export default async function NewProjectPage(props: NewProjectProps) {
  await requireUser();
  const rawParams = await props.searchParams;
  const teamParam =
    typeof rawParams.team === "string" ? rawParams.team : undefined;
  const sourceParam =
    typeof rawParams.source === "string" ? rawParams.source : undefined;

  const destination = await resolveImportDestination(teamParam);
  if (!destination.ok) {
    return (
      <PageContainer>
        <ImportProblem message={destination.message} />
      </PageContainer>
    );
  }

  const myTeams = await getMyTeams();
  const eligibleTeams = myTeams
    .filter((team) => canManageTeam(team.role))
    .map((team) => ({ id: team.id, name: team.name }));

  const connection = await readGitHubConnection();
  const hasGitHub = Boolean(connection.ok && connection.data.connection);

  const activeSource =
    sourceParam === "github"
      ? "github"
      : sourceParam === "upload"
        ? "upload"
        : hasGitHub
          ? "github"
          : "upload";

  const uploadTabHref = `/new?source=upload${teamParam ? `&team=${encodeURIComponent(teamParam)}` : ""}`;
  const githubTabHref = `/new?source=github${teamParam ? `&team=${encodeURIComponent(teamParam)}` : ""}`;

  return (
    <PageContainer>
      <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
        <ImportIntro />

        <section
          aria-label="Create a new project"
          className="min-w-0 rounded-2xl border border-border bg-surface p-5 sm:p-7"
        >
          {/* Source Selector Tabs */}
          <div className="mb-6 flex border-b border-border">
            <Link
              href={uploadTabHref}
              className={`border-b-2 px-4 pb-3 text-sm font-semibold transition-colors ${
                activeSource === "upload"
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Upload files
            </Link>
            <Link
              href={githubTabHref}
              className={`border-b-2 px-4 pb-3 text-sm font-semibold transition-colors ${
                activeSource === "github"
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Import from GitHub
            </Link>
          </div>

          {activeSource === "upload" ? (
            <UploadProjectForm
              teams={eligibleTeams}
              initialTeamId={destination.team?.id ?? ""}
            />
          ) : (
            <Suspense
              fallback={
                <p role="status" className="text-sm text-muted-foreground">
                  Loading your GitHub repositories…
                </p>
              }
            >
              <GitHubImportContent {...props} />
            </Suspense>
          )}
        </section>
      </div>
    </PageContainer>
  );
}
