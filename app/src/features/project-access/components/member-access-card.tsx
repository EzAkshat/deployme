import type { ProjectAccessMember } from "../types";

const mark = (value: boolean) => (value ? "✓" : "—");

interface MemberAccessCardProps {
  projectId: string;
  member: ProjectAccessMember;
}

export function MemberAccessCard({ member }: MemberAccessCardProps) {
  const isManager = member.role === "OWNER" || member.role === "MANAGER";

  const effectiveView = true;
  const effectiveDeploy = isManager;
  const effectiveManage = isManager;

  return (
    <article className="space-y-3 rounded-xl border border-border bg-surface p-5">
      <div>
        <h2 className="font-semibold [overflow-wrap:anywhere]">
          {member.user.name}
        </h2>
        <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          @{member.user.username} · {member.role}
        </p>
      </div>

      <p className="text-sm">
        Team-role access: View {mark(effectiveView)} · Deploy{" "}
        {mark(effectiveDeploy)} · Manage {mark(effectiveManage)}
      </p>

      <p className="text-xs text-muted-foreground">
        {isManager
          ? "Owners and Managers can view activity, trigger deployments, and manage settings."
          : "Members can view project activity, deployments, and build logs."}
      </p>
    </article>
  );
}
