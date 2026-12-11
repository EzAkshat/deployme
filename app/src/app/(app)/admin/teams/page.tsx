import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BackLink } from "@/components/layout/back-link";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { DirectoryNotice } from "@/features/admin/components/directory-notice";
import { TeamSearchForm } from "@/features/admin/components/team-search-form";
import { TeamTable } from "@/features/admin/components/team-table";
import { TeamsPagination } from "@/features/admin/components/teams-pagination";
import { getAdminTeams } from "@/features/admin/queries";
import { parseTeamsQuery } from "@/features/admin/query";
import { isAdministrator } from "@/features/auth/roles";
import { requireUser } from "@/lib/server/require-user";

export const metadata: Metadata = {
  title: "Teams · Administration",
  robots: { index: false, follow: false },
};

type TeamsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function failureMessage(status: number): string {
  if (status === 400) return "The search or pagination cursor was rejected.";
  if (status === 503) {
    return "We could not reach the backend. Please try again shortly.";
  }

  return "We could not load the teams directory. Please try again shortly.";
}

async function TeamDirectory({ searchParams }: TeamsPageProps) {
  const user = await requireUser();
  if (!isAdministrator(user)) notFound();

  const query = parseTeamsQuery(await searchParams);
  if (!query.ok) return <DirectoryNotice message={query.message} />;

  const { search, after } = query;
  const result = await getAdminTeams(search, after);

  if (!result.ok) {
    if (result.status === 403) notFound();
    return <DirectoryNotice message={failureMessage(result.status)} />;
  }

  const { teams, nextCursor } = result.data;

  return (
    <>
      <PageHeader
        eyebrow="Platform administration"
        title="Teams"
        description="Inspect platform-wide teams, multiple owners, membership counts, and projects."
      />

      <TeamSearchForm search={search} />

      <p className="mb-4 text-sm text-muted-foreground">
        Showing {teams.length} team{teams.length === 1 ? "" : "s"} on this page.
        {search ? <> Search: “{search}”.</> : null}
      </p>

      {teams.length === 0 ? (
        <EmptyState
          title={after ? "No more matching teams" : "No teams found"}
          description="Try a different search or return to the first page."
        />
      ) : (
        <TeamTable teams={teams} />
      )}

      <TeamsPagination
        search={search}
        isFirstPage={after === undefined}
        nextCursor={nextCursor}
      />
    </>
  );
}

export default function AdminTeamsPage(props: TeamsPageProps) {
  return (
    <PageContainer>
      <BackLink href="/admin">Platform overview</BackLink>

      <div className="mt-6">
        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted-foreground">
              Loading teams directory…
            </p>
          }
        >
          <TeamDirectory {...props} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
