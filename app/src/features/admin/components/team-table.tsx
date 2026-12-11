import Link from "next/link";
import { formatUtcDate } from "@/lib/format";
import type { AdminTeam } from "../types";

const HEADINGS = [
  "Team",
  "Members",
  "Projects",
  "Owners",
  "Created (UTC)",
  "Actions",
] as const;

interface TeamTableProps {
  teams: AdminTeam[];
}

export function TeamTable({ teams }: TeamTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface p-5">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Platform teams, membership count, project statistics, and owners
        </caption>

        <thead>
          <tr className="border-b border-border">
            {HEADINGS.map((heading) => (
              <th
                key={heading}
                scope="col"
                className="py-3 pr-5 font-medium whitespace-nowrap"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {teams.map((team) => (
            <tr key={team.id} className="border-b border-border last:border-0">
              <th scope="row" className="py-4 pr-5 font-normal">
                <Link
                  href={`/teams/${encodeURIComponent(team.id)}`}
                  prefetch={false}
                  className="font-medium underline underline-offset-4 [overflow-wrap:anywhere]"
                >
                  {team.name}
                </Link>
                <p className="mt-1 font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]">
                  {team.slug}
                </p>
              </th>

              <td className="py-4 pr-5 whitespace-nowrap tabular-nums">
                {team.memberCount} {team.memberCount === 1 ? "member" : "members"}
              </td>

              <td className="py-4 pr-5 whitespace-nowrap text-xs">
                <div className="font-medium">
                  {team.projectCount.total} total
                </div>
                <div className="mt-1 text-muted-foreground">
                  <span className="text-success">{team.projectCount.active} active</span>
                  {team.projectCount.archived > 0 ? (
                    <span className="ml-1.5 text-muted-foreground">
                      · {team.projectCount.archived} archived
                    </span>
                  ) : null}
                </div>
              </td>

              <td className="py-4 pr-5">
                {team.owners.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    No owners
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {team.owners.map((owner) => (
                      <Link
                        key={owner.id}
                        href={`/users/${owner.id}`}
                        prefetch={false}
                        className="inline-block rounded border border-border bg-surface-secondary px-1.5 py-0.5 text-xs font-medium text-foreground hover:bg-surface-hover transition-colors"
                      >
                        @{owner.username}
                      </Link>
                    ))}
                  </div>
                )}
              </td>

              <td className="py-4 pr-5 whitespace-nowrap">
                <time dateTime={team.createdAt}>
                  {formatUtcDate(team.createdAt)}
                </time>
              </td>

              <td className="py-4 pr-5 whitespace-nowrap">
                <Link
                  href={`/teams/${encodeURIComponent(team.id)}`}
                  prefetch={false}
                  className="text-xs font-semibold underline underline-offset-4"
                >
                  View details →
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
