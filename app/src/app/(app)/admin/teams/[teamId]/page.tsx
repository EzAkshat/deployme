import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BackLink } from "@/components/layout/back-link";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { RefreshButton } from "@/components/ui/refresh-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import { getAdminTeamDetails } from "@/features/admin/queries";
import { isAdministrator } from "@/features/auth/roles";
import { formatUtcDate, formatUtcDateTime } from "@/lib/format";
import { requireUser } from "@/lib/server/require-user";

export const metadata: Metadata = {
  title: "Team details · Administration",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ teamId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function DetailCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-semibold [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}

async function TeamDetailsContent({ params, searchParams }: PageProps) {
  const user = await requireUser();
  if (!isAdministrator(user)) notFound();

  const { teamId } = await params;
  const rawParams = await searchParams;

  const membersAfter =
    typeof rawParams.membersAfter === "string" ? rawParams.membersAfter : undefined;
  const projectsAfter =
    typeof rawParams.projectsAfter === "string" ? rawParams.projectsAfter : undefined;
  const invitationsAfter =
    typeof rawParams.invitationsAfter === "string"
      ? rawParams.invitationsAfter
      : undefined;

  const result = await getAdminTeamDetails(teamId, {
    membersAfter,
    projectsAfter,
    invitationsAfter,
  });

  if (!result.ok) {
    if (result.status === 404 || result.status === 403) notFound();
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-5 text-sm text-destructive">
        {result.message || "Unable to load team details."}
      </div>
    );
  }

  const { team, members, projects, invitations, membersNextCursor, projectsNextCursor, invitationsNextCursor } =
    result.data;

  const baseTeamUrl = `/teams/${encodeURIComponent(team.id)}`;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Platform administration · Team details"
        title={team.name}
        description="Inspect team configuration, members, projects, and active invitations."
        actions={<RefreshButton label="Refresh details" />}
      />

      {/* Team Overview Cards */}
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DetailCard label="Team name" value={team.name} />
        <DetailCard label="Slug" value={<span className="font-mono">{team.slug}</span>} />
        <DetailCard label="Team ID" value={<span className="font-mono text-xs">{team.id}</span>} />
        <DetailCard label="Created (UTC)" value={formatUtcDateTime(team.createdAt)} />
        <DetailCard label="Members" value={`${team.counts.members} total`} />
        <DetailCard
          label="Projects"
          value={
            <span>
              {team.counts.projectsTotal} total (
              <span className="text-success">{team.counts.projectsActive} active</span>
              {team.counts.projectsArchived > 0
                ? `, ${team.counts.projectsArchived} archived`
                : ""}
              )
            </span>
          }
        />
        <DetailCard label="Invitations" value={`${team.counts.invitations} total`} />
        <DetailCard label="Last updated (UTC)" value={formatUtcDate(team.updatedAt)} />
      </dl>

      {/* Section 1: Members */}
      <section aria-labelledby="members-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="members-heading" className="text-lg font-semibold">
            Members ({team.counts.members})
          </h2>
          <span className="text-xs text-muted-foreground">
            Owners and managers have administrative powers over the team.
          </span>
        </div>

        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">No members found on this page.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface p-5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-5 font-medium">User</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Email</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Team role</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Platform role</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Account status</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Joined (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id} className="border-b border-border last:border-0">
                    <th scope="row" className="py-3.5 pr-5 font-normal">
                      <Link
                        href={`/users/${m.user.id}`}
                        prefetch={false}
                        className="font-medium underline underline-offset-4 hover:text-foreground"
                      >
                        {m.user.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">@{m.user.username}</p>
                    </th>
                    <td className="py-3.5 pr-5 text-xs break-all">{m.user.email}</td>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      <Tag>
                        {m.role}
                      </Tag>
                    </td>
                    <td className="py-3.5 pr-5 text-xs text-muted-foreground whitespace-nowrap">
                      {m.user.platformRole}
                    </td>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      {m.user.suspendedAt ? (
                        <span className="text-xs font-semibold text-destructive">Suspended</span>
                      ) : (
                        <span className="text-xs text-success">Active</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-5 text-xs text-muted-foreground whitespace-nowrap">
                      {formatUtcDate(m.joinedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {membersNextCursor ? (
          <div className="flex justify-end pt-2">
            <Link
              href={`${baseTeamUrl}?membersAfter=${encodeURIComponent(membersNextCursor)}`}
              prefetch={false}
              className="text-xs font-semibold underline underline-offset-4"
            >
              Next members page →
            </Link>
          </div>
        ) : null}
      </section>

      {/* Section 2: Team Projects */}
      <section aria-labelledby="projects-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="projects-heading" className="text-lg font-semibold">
            Projects ({team.counts.projectsTotal})
          </h2>
          <span className="text-xs text-muted-foreground">
            Inspect project details and live deployment records.
          </span>
        </div>

        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">No projects found for this team.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface p-5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-5 font-medium">Project</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Status</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Latest deployment</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Created (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <th scope="row" className="py-3.5 pr-5 font-normal">
                      <Link
                        href={`/projects/${encodeURIComponent(p.id)}`}
                        prefetch={false}
                        className="font-medium underline underline-offset-4 hover:text-foreground"
                      >
                        {p.name}
                      </Link>
                      <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {p.subdomain ? `${p.subdomain}.deployme.in` : p.slug}
                      </div>
                    </th>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      {p.archivedAt ? (
                        <span className="rounded bg-destructive/15 px-2 py-0.5 text-xs font-medium text-destructive">
                          Archived
                        </span>
                      ) : (
                        <span className="rounded bg-success/15 px-2 py-0.5 text-xs font-medium text-success">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      {p.latestDeployment ? (
                        <StatusBadge status={p.latestDeployment.status} />
                      ) : (
                        <span className="text-xs text-muted-foreground">None</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-5 text-xs text-muted-foreground whitespace-nowrap">
                      {formatUtcDate(p.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {projectsNextCursor ? (
          <div className="flex justify-end pt-2">
            <Link
              href={`${baseTeamUrl}?projectsAfter=${encodeURIComponent(projectsNextCursor)}`}
              prefetch={false}
              className="text-xs font-semibold underline underline-offset-4"
            >
              Next projects page →
            </Link>
          </div>
        ) : null}
      </section>

      {/* Section 3: Invitations */}
      <section aria-labelledby="invitations-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="invitations-heading" className="text-lg font-semibold">
            Invitations ({team.counts.invitations})
          </h2>
          <span className="text-xs text-muted-foreground">
            Invitation tokens and hashes are excluded per platform security policy.
          </span>
        </div>

        {invitations.length === 0 ? (
          <p className="text-sm text-muted-foreground">No invitations recorded for this team.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface p-5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-5 font-medium">Recipient email</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Assigned role</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Status</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Invited by</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Expires (UTC)</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Created (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {invitations.map((inv) => (
                  <tr key={inv.id} className="border-b border-border last:border-0">
                    <td className="py-3.5 pr-5 font-mono text-xs">{inv.email}</td>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      <Tag>{inv.role}</Tag>
                    </td>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          inv.status === "PENDING"
                            ? "text-primary"
                            : inv.status === "ACCEPTED"
                              ? "text-success"
                              : "text-muted-foreground"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-5 whitespace-nowrap text-xs">
                      <Link
                        href={`/users/${inv.invitedBy.id}`}
                        prefetch={false}
                        className="underline underline-offset-4"
                      >
                        @{inv.invitedBy.username}
                      </Link>
                    </td>
                    <td className="py-3.5 pr-5 text-xs text-muted-foreground whitespace-nowrap">
                      {formatUtcDate(inv.expiresAt)}
                    </td>
                    <td className="py-3.5 pr-5 text-xs text-muted-foreground whitespace-nowrap">
                      {formatUtcDate(inv.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {invitationsNextCursor ? (
          <div className="flex justify-end pt-2">
            <Link
              href={`${baseTeamUrl}?invitationsAfter=${encodeURIComponent(invitationsNextCursor)}`}
              prefetch={false}
              className="text-xs font-semibold underline underline-offset-4"
            >
              Next invitations page →
            </Link>
          </div>
        ) : null}
      </section>

      {/* Safety Notice */}
      <div className="rounded-xl border border-border bg-surface-secondary/50 p-4 text-xs text-muted-foreground">
        Platform administration policy: Inspecting a team is an audited read-only action. Viewing a
        team does not add you as a team member, grant access to team projects, or enable site deployment
        privileges.
      </div>
    </div>
  );
}

export default function AdminTeamPage(props: PageProps) {
  return (
    <PageContainer>
      <BackLink href="/teams">Teams directory</BackLink>

      <div className="mt-6">
        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted-foreground">
              Loading team details…
            </p>
          }
        >
          <TeamDetailsContent {...props} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
