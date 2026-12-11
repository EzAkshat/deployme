import "server-only";

import { readBackend } from "@/lib/server/read-backend";
import type {
  AdminUsersPage,
  AuditPage,
  AdminHealth,
  AdminOverview,
  AdminLog,
  AdminTeamsPage,
  AdminTeamDetails,
  AdminUserDetails,
} from "./types";

export function getAdminUsers(search: string, after?: string) {
  const query = new URLSearchParams();

  if (search) query.set("search", search);
  if (after) query.set("after", after);

  const suffix = query.toString();

  return readBackend<AdminUsersPage>(
    `/admin/users${suffix ? `?${suffix}` : ""}`,
  );
}

export function getAdminUserDetails(userId: number | string) {
  return readBackend<AdminUserDetails>(
    `/admin/users/${encodeURIComponent(String(userId))}`,
  );
}

export function getAdminTeams(search?: string, after?: string) {
  const query = new URLSearchParams();

  if (search) query.set("search", search);
  if (after) query.set("after", after);

  const suffix = query.toString();

  return readBackend<AdminTeamsPage>(
    `/admin/teams${suffix ? `?${suffix}` : ""}`,
  );
}

export function getAdminTeamDetails(
  teamId: string,
  options?: {
    membersAfter?: string;
    projectsAfter?: string;
    invitationsAfter?: string;
  },
) {
  const query = new URLSearchParams();

  if (options?.membersAfter) query.set("membersAfter", options.membersAfter);
  if (options?.projectsAfter) query.set("projectsAfter", options.projectsAfter);
  if (options?.invitationsAfter)
    query.set("invitationsAfter", options.invitationsAfter);

  const suffix = query.toString();

  return readBackend<AdminTeamDetails>(
    `/admin/teams/${encodeURIComponent(teamId)}${suffix ? `?${suffix}` : ""}`,
  );
}

export function getAdminAudit(before?: string) {
  const suffix = before ? `?${new URLSearchParams({ before }).toString()}` : "";

  return readBackend<AuditPage>(`/admin/audit${suffix}`);
}

const HEALTH_TIMEOUT_MS = 10_000;

export function getAdminHealth() {
  return readBackend<{ health: AdminHealth }>("/admin/health", {
    timeoutMs: HEALTH_TIMEOUT_MS,
  });
}

export function getAdminOverview() {
  return readBackend<{ overview: AdminOverview }>("/admin/overview");
}

export function getAdminLogs(options?: {
  limit?: number;
  level?: string;
  source?: string;
  search?: string;
}) {
  const query = new URLSearchParams();
  if (options?.limit) query.set("limit", String(options.limit));
  if (options?.level && options.level !== "all") query.set("level", options.level);
  if (options?.source && options.source !== "all") query.set("source", options.source);
  if (options?.search) query.set("search", options.search);

  const suffix = query.toString();
  return readBackend<{ logs: AdminLog[] }>(`/admin/logs${suffix ? `?${suffix}` : ""}`);
}