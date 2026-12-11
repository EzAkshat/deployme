import type { PlatformRole } from "@/features/auth/types";

export type AdminUser = {
  id: number;
  username: string;
  name: string;
  email: string;
  platformRole: PlatformRole;
  createdAt: string;
  onboardingCompletedAt: string | null;
  suspendedAt?: string | null;
  accountStateVersion?: number;
};

export type AdminUsersPage = {
  users: AdminUser[];
  nextCursor: string | null;
};

export type ChangeRoleInput = {
  userId: number;
  expectedRole: "USER" | "SITE_ADMIN";
  nextRole: "USER" | "SITE_ADMIN";
  previousSuspendedAt?: string | null;
  nextSuspendedAt?: string | null;
  reason: string;
};

export type ChangeRoleResult =
  | { ok: true; changed: boolean }
  | { ok: false; status: number; message: string };

export type AuditAccount = {
  id: number;
  username: string;
  name: string;
};

export type AuditEntry = {
  id: string;
  action: string;
  actorPlatformRole: PlatformRole;
  previousRole: PlatformRole;
  nextRole: PlatformRole;
  previousSuspendedAt?: string | null;
  nextSuspendedAt?: string | null;
  reason: string;
  createdAt: string;
  actor: AuditAccount;
  target: AuditAccount;
};

export type AuditPage = {
  entries: AuditEntry[];
  nextCursor: string | null;
};

export type HealthStatus =
  | "connected"
  | "unavailable"
  | "present"
  | "absent"
  | "unknown";

export type WorkerHealth = {
  status: "present" | "absent" | "unknown";
  count: number | null;
};

export type AdminHealth = {
  collectedAt: string;
  status: "ready" | "not_ready";
  scope: "dependency_connectivity_and_worker_presence";
  probeCacheSeconds: number;
  heartbeatTtlSeconds: number;
  database: "connected" | "unavailable";
  redis: "connected" | "unavailable";
  workers: {
    deployment: WorkerHealth;
    outbox: WorkerHealth;
  };
};

export type ChangeStatusInput = {
  userId: number;
  expectedVersion: number;
  suspended: boolean;
  reason: string;
};

export type ChangeStatusResult = {
  ok: boolean;
  message: string;
  refreshRequired: boolean;
};

export type AdminDeploymentStatus =
  | "PENDING"
  | "QUEUED"
  | "BUILDING"
  | "READY"
  | "FAILED"
  | "CANCELLED";

export type AdminLog = {
  id: string;
  timestamp: string;
  level: "info" | "warn" | "error";
  source: "api" | "worker" | "deployment" | "audit" | "system";
  message: string;
  details?: Record<string, unknown> | null;
};

export type AdminOverview = {
  generatedAt: string;
  users: {
    total: number;
  };
  teams: {
    total: number;
  };
  projects: {
    total: number;
    active: number;
    archived: number;
  };
  deployments: {
    total: number;
    byStatus: {
      status: AdminDeploymentStatus;
      count: number;
    }[];
  };
};

export type AdminTeamOwner = {
  id: number;
  username: string;
  name: string;
};

export type AdminTeam = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  projectCount: {
    total: number;
    active: number;
    archived: number;
  };
  owners: AdminTeamOwner[];
};

export type AdminTeamsPage = {
  teams: AdminTeam[];
  nextCursor: string | null;
};

export type AdminTeamMember = {
  id: string;
  role: "OWNER" | "MANAGER" | "MEMBER";
  joinedAt: string;
  user: {
    id: number;
    username: string;
    name: string;
    email: string;
    platformRole: PlatformRole;
    suspendedAt?: string | null;
  };
};

export type AdminTeamProject = {
  id: string;
  name: string;
  slug: string;
  subdomain: string | null;
  archivedAt: string | null;
  createdAt: string;
  latestDeployment: {
    id: string;
    status: AdminDeploymentStatus;
    createdAt: string;
    publishedAt: string | null;
  } | null;
};

export type AdminTeamInvitation = {
  id: string;
  email: string;
  role: "OWNER" | "MANAGER" | "MEMBER";
  status: "PENDING" | "ACCEPTED" | "REVOKED" | "DECLINED";
  createdAt: string;
  expiresAt: string;
  acceptedAt: string | null;
  revokedAt: string | null;
  declinedAt: string | null;
  invitedBy: {
    id: number;
    username: string;
    name: string;
  };
  acceptedBy: {
    id: number;
    username: string;
    name: string;
  } | null;
};

export type AdminTeamDetails = {
  team: {
    id: string;
    name: string;
    slug: string;
    createdAt: string;
    updatedAt: string;
    counts: {
      members: number;
      projectsTotal: number;
      projectsActive: number;
      projectsArchived: number;
      invitations: number;
    };
  };
  members: AdminTeamMember[];
  membersNextCursor: string | null;
  projects: AdminTeamProject[];
  projectsNextCursor: string | null;
  invitations: AdminTeamInvitation[];
  invitationsNextCursor: string | null;
};

export type AdminUserDetails = {
  user: AdminUser;
  personalProjects: {
    id: string;
    name: string;
    slug: string;
    subdomain: string | null;
    archivedAt: string | null;
    createdAt: string;
    latestDeployment: {
      id: string;
      status: AdminDeploymentStatus;
      createdAt: string;
      publishedAt: string | null;
    } | null;
  }[];
  teamMemberships: {
    id: string;
    role: "OWNER" | "MANAGER" | "MEMBER";
    joinedAt: string;
    team: {
      id: string;
      name: string;
      slug: string;
      createdAt: string;
    };
  }[];
};