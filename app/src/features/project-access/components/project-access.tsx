import Link from "next/link";
import { RefreshButton } from "@/components/ui/refresh-button";
import type { ProjectAccessData } from "../types";
import { MemberAccessCard } from "./member-access-card";

export function ProjectAccess({ data }: { data: ProjectAccessData }) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Project collaboration is managed through team membership roles. Team{" "}
        <strong>Owners</strong> and <strong>Managers</strong> can view, deploy,
        and manage team projects. Team <strong>Members</strong> have read-only
        visibility into project activity and logs.{" "}
        <Link
          href={`/teams/${encodeURIComponent(data.project.teamId)}/members`}
          className="underline hover:text-foreground"
        >
          Manage team roles →
        </Link>
      </p>

      <RefreshButton label="Refresh access" />

      {data.members.map((member) => (
        <MemberAccessCard
          key={member.user.id}
          projectId={data.project.id}
          member={member}
        />
      ))}
    </div>
  );
}
