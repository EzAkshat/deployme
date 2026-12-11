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
import { UserActions } from "@/features/admin/components/user-actions";
import { getAdminUserDetails } from "@/features/admin/queries";
import { platformRoleLabel } from "@/features/auth/roles";
import { isAdministrator } from "@/features/auth/roles";
import { formatUtcDate, formatUtcDateTime } from "@/lib/format";
import { requireUser } from "@/lib/server/require-user";

export const metadata: Metadata = {
  title: "User details · Administration",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ userId: string }>;
};

function DetailCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-semibold [overflow-wrap:anywhere]">{value}</dd>
    </div>
  );
}

async function UserDetailsContent({ params }: PageProps) {
  const viewer = await requireUser();
  if (!isAdministrator(viewer)) notFound();

  const { userId } = await params;
  const numericId = Number(userId);

  if (!Number.isSafeInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const result = await getAdminUserDetails(numericId);

  if (!result.ok) {
    if (result.status === 404 || result.status === 403) notFound();
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-5 text-sm text-destructive">
        {result.message || "Unable to load user details."}
      </div>
    );
  }

  const { user, personalProjects, teamMemberships } = result.data;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Platform administration · User details"
        title={`${user.name} (@${user.username})`}
        description="Inspect account identity, personal projects, team memberships, and access controls."
        actions={<RefreshButton label="Refresh details" />}
      />

      {/* Overview Cards */}
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DetailCard label="Account name" value={user.name} />
        <DetailCard label="Username" value={`@${user.username}`} />
        <DetailCard label="Email address" value={user.email} />
        <DetailCard label="Platform role" value={platformRoleLabel(user.platformRole)} />
        <DetailCard
          label="Account status"
          value={
            user.suspendedAt ? (
              <span className="font-semibold text-destructive">
                Suspended (since {formatUtcDate(user.suspendedAt)})
              </span>
            ) : (
              <span className="text-success">Active</span>
            )
          }
        />
        <DetailCard
          label="Onboarding status"
          value={user.onboardingCompletedAt ? "Completed" : "Pending"}
        />
        <DetailCard label="Account created (UTC)" value={formatUtcDateTime(user.createdAt)} />
        <DetailCard label="Account ID" value={`#${user.id}`} />
      </dl>

      {/* Administrative Controls */}
      <section aria-labelledby="controls-heading" className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <h2 id="controls-heading" className="text-lg font-semibold">
          Administrative controls
        </h2>
        <p className="text-xs text-muted-foreground">
          Platform role changes require Super Administrator authority. Account suspension requires an explicit reason and is permanently recorded in the platform audit log.
        </p>

        <div className="pt-2">
          <UserActions viewer={viewer} user={user} />
        </div>
      </section>

      {/* Section 1: Personal Projects */}
      <section aria-labelledby="personal-projects-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="personal-projects-heading" className="text-lg font-semibold">
            Personal projects ({personalProjects.length})
          </h2>
          <span className="text-xs text-muted-foreground">
            Projects owned directly by this personal account.
          </span>
        </div>

        {personalProjects.length === 0 ? (
          <p className="text-sm text-muted-foreground">No personal projects owned by this account.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface p-5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-5 font-medium">Project</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Status</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Latest deployment</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Created (UTC)</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {personalProjects.map((p) => (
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
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      <Link
                        href={`/projects/${encodeURIComponent(p.id)}`}
                        prefetch={false}
                        className="text-xs font-semibold underline underline-offset-4"
                      >
                        Inspect project →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 2: Team Memberships */}
      <section aria-labelledby="teams-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="teams-heading" className="text-lg font-semibold">
            Team memberships ({teamMemberships.length})
          </h2>
          <span className="text-xs text-muted-foreground">
            Teams this user belongs to and their respective team roles.
          </span>
        </div>

        {teamMemberships.length === 0 ? (
          <p className="text-sm text-muted-foreground">This user is not a member of any teams.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-surface p-5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-5 font-medium">Team</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Team role</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Joined (UTC)</th>
                  <th scope="col" className="py-3 pr-5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {teamMemberships.map((m) => (
                  <tr key={m.id} className="border-b border-border last:border-0">
                    <th scope="row" className="py-3.5 pr-5 font-normal">
                      <Link
                        href={`/teams/${encodeURIComponent(m.team.id)}`}
                        prefetch={false}
                        className="font-medium underline underline-offset-4 hover:text-foreground"
                      >
                        {m.team.name}
                      </Link>
                      <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {m.team.slug}
                      </div>
                    </th>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      <Tag>
                        {m.role}
                      </Tag>
                    </td>
                    <td className="py-3.5 pr-5 text-xs text-muted-foreground whitespace-nowrap">
                      {formatUtcDate(m.joinedAt)}
                    </td>
                    <td className="py-3.5 pr-5 whitespace-nowrap">
                      <Link
                        href={`/teams/${encodeURIComponent(m.team.id)}`}
                        prefetch={false}
                        className="text-xs font-semibold underline underline-offset-4"
                      >
                        Inspect team →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Safety Notice */}
      <div className="rounded-xl border border-border bg-surface-secondary/50 p-4 text-xs text-muted-foreground">
        Privacy & Security Policy: User session tokens, OTP secrets, GitHub access tokens, and passwords are never exposed through administrative endpoints.
      </div>
    </div>
  );
}

export default function AdminUserPage(props: PageProps) {
  return (
    <PageContainer>
      <BackLink href="/users">Users directory</BackLink>

      <div className="mt-6">
        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted-foreground">
              Loading user details…
            </p>
          }
        >
          <UserDetailsContent {...props} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
