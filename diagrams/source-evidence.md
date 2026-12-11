# DeployMe — Source Evidence & Verification Ledger

This document maps every diagram element back to verified repository documentation and implementation files, and records discrepancies found between older drafts and the current codebase/final report.

---

## 1. Discrepancies & Retired Concepts Identified

| Item | Older / Draft Source | Authoritative Source (`Final Report` + Code) | Resolution Applied |
|---|---|---|---|
| **`ProjectShare` / `Project Collaborator`** | `DeployMe-UseCase-Analysis.md`, `DeployMe-UseCase*.puml` (Nov 21, 2026) | `server/src/services/project-authorization.ts` (*"Per-project sharing (ProjectShare) is retired in favor of team-only collaboration"*), `DeployMe_Project_Report_Final.docx` Table 1.1 & Sec. 4.1 | **Excluded** from all diagrams (`Figures 4.1–4.3`, `5.1–5.3`). Collaboration is strictly team-only (`OWNER`, `MANAGER`, `MEMBER`). |
| **Prisma Model Count (26 vs 27)** | `report.md` line 36 states "27 models ... 40 migration folders" (before `ProjectShare` drop migration) | `server/prisma/schema.prisma` (verified **26 models**, **12 enums**), `server/prisma/migrations/` (**41 directories**), `DeployMe_Project_Report_Final.docx` Table 5.1 | Use **26 models, 12 enums, 41 migrations** across all diagrams. |
| **Just-in-Time Admin Access Grants** | Models `AdministratorAccessGrant` and `AdministratorAccessAudit` exist in `schema.prisma` | `DeployMe_Project_Report_Final.docx` Table 1.1 & FR21 mark them **Partial (Schema Only)**; no routes/UI exist in `server/src/routes/admin.ts` | **Included in ERDs (`Figures 5.1, 5.3`)** clearly annotated as `(Schema Only)`; **excluded from Admin Use Cases (`Figure 4.3`)** because no active workflow/API exists. |
| **Custom Domains & SSR** | Mentioned in Ch. 8 Future Enhancements / FR22 (`Planned`) | Not implemented (`*.deployme.in` static hosting only) | **Excluded** from current-system diagrams. |

---

## 2. Per-Diagram Source Evidence Checklist

### Figure 2.1 — DeployMe System Architecture
- **Report Spec:** `DeployMe_Project_Report_Final.docx` Sec. 2.1 (`Figure 2.1` placeholder).
- **Verified Code & Config:**
  - `app/package.json` (`next 16.4.6`, port `3001`), `app/src/proxy.ts` (host routing: `APP_ORIGIN` vs `ADMIN_ORIGIN` -> `/admin/*` rewrites), `app/src/lib/server/backend.ts` (`BACKEND_URL` BFF forwarding with `deployme_session` cookie).
  - `server/package.json` (`express 5.3.0`, `prisma 7.10.0`, `bullmq 6.4.0`, `ioredis 6.0.0`, `dockerode 5.0.1`, `@aws-sdk/client-s3`, `@octokit/app`, `resend`), `server/src/app.ts` (port `3000`, routers `/auth`, `/teams`, `/admin`, `/projects`, `/uploads`, `/webhooks/github`, `/integrations/github`, `/health`, `/ready`, `/ready/deployments`, subdomain + `/sites/:subdomain` edge delivery).
  - `server/src/workers/deployment-worker.ts` (BullMQ worker on `deployments` queue + `dockerode` + R2 upload + heartbeat).
  - `server/src/workers/outbox-dispatcher.ts` (2,000 ms polling `DeploymentOutbox`, `ProjectArchiveOutbox`, recovery, container/temp/R2 cleanup, heartbeat).
  - `server/src/services/isolated-build.ts` (`--network=none`, UID `1000`, 2 GB RAM, 1 CPU, 256 PIDs, 10m timeout, offline npm/pnpm tarballs).
  - `server/src/services/project-activity-listener.ts` (PostgreSQL `LISTEN deployme_project_activity` via `REALTIME_DATABASE_URL` -> SSE).
  - `server/src/config/database.ts`, `redis.ts`, `r2.ts`, `docker.ts`.

### Figures 4.1, 4.2, 4.3 — UML Use Case Diagrams
- **Report Spec:** `DeployMe_Project_Report_Final.docx` Table 3.1 (FR1–FR20), Table 4.1 (Actor Hierarchy), Sec. 4.1 placeholders.
- **Verified Code:**
  - **Fig 4.1 (Auth, GitHub Integration, Direct Upload):** `server/src/routes/auth.ts` (Email OTP request/verify, Google/GitHub OAuth start/callback, onboarding, profile, sessions, logout), `server/src/routes/github-integration.ts` (connect, disconnect, installations, browse repos/branches, autodetect build config), `server/src/routes/uploads.ts` + `app/src/features/upload/lib/client-inspection.ts` (initialize, file transfer with SHA-256, finalize, redeploy upload project).
  - **Fig 4.2 (Projects, Builds, Edge Delivery, Team RBAC):** `server/src/routes/teams.ts` (create team, view team, invite via Resend, accept/decline/revoke invite, update member role `OWNER`/`MANAGER`/`MEMBER`, remove/leave with last-owner guard, delete team), `server/src/routes/projects.ts` (import repo, create team project, configure settings/subdomain, encrypted AES-256-GCM secrets, public build vars, manual redeploy, rollback, archive/restore), `server/src/routes/project-activity.ts` (deployment history/metrics, live SSE logs), `server/src/routes/github-webhooks.ts` (HMAC-SHA256 push webhook -> automated deploy), `server/src/services/edge-delivery.ts` (visitor access via `*.deployme.in` streamed from R2).
  - **Fig 4.3 (Admin Portal):** `app/src/proxy.ts` (`admin.localhost` / `admin.deployme.in`), `server/src/routes/auth.ts` (`/auth/admin/request-otp`, `/auth/admin/verify-otp`), `server/src/middleware/require-admin.ts`, `server/src/routes/admin.ts` (overview metrics, dependency health/readiness, multi-process logs, users directory, suspend/restore user, teams directory, projects inspection, force-archive/restore project, cancel stuck deployment, `SUPER_ADMIN` role mutation, immutable audit trail).

### Figures 4.4, 4.5, 4.6 — UML Activity Diagrams
- **Fig 4.4 (Authentication):** `server/src/routes/auth.ts`, `otp-challenge.ts` (6-digit HMAC-SHA256 OTP via Resend, attempt cap), `oauth-login.ts` (`OAuthLoginChallenge` stateHash, Google/GitHub token exchange, primary verified email enforcement), `session.ts` (account suspension check, 256-bit opaque token -> SHA-256 `tokenHash`, `HttpOnly` `SameSite=Lax` cookie), `onboardingCompletedAt` redirect check.
- **Fig 4.5 (GitHub Deployment & Outbox):** `server/src/routes/projects.ts` / `github-webhooks.ts` (Idempotency-Key / `deliveryId` dedupe & HMAC-SHA256), PostgreSQL TX (`DeploymentQuotaLock` max 5 unfinished deployments per scope + `Deployment` `PENDING` + `DeploymentOutbox`), `outbox-dispatcher.ts` (2,000 ms poll, `FOR UPDATE SKIP LOCKED`, `claimToken`, enqueue to BullMQ `deployments`), `deployment-worker.ts` (claim `processingToken`, `BUILDING`, Octokit tarball download, `isolated-build.ts` offline npm/pnpm tarball prep + `--network=none` UID 1000 Docker build, R2 artifact upload + `_routes/<subdomain>.deployme.in.json`, `READY`/`FAILED`, PostgreSQL `NOTIFY` -> SSE stream).
- **Fig 4.6 (Direct Upload & Edge Delivery):** `app/src/features/upload/lib/client-inspection.ts` (strip wrapper dir `dist/`/`build/`, warn unbuilt source, compute SHA-256), `app/src/app/api/uploads/*`, `server/src/routes/uploads.ts` & `upload-validation.ts` (`POST /uploads/initialize` rate-limited, quota lock, <=1,000 files, <=100 MB, <=25 MB/file, <=16 depth, <=2 concurrent sessions, block executables/secrets/`.env`/`.git`), `POST /uploads/:id/file` (raw stream + SHA-256 verify + R2 upload), `POST /uploads/:id/finalize` (verify manifest completeness, write `_routes` manifest, promote `READY`), `edge-delivery.ts` (sanitize path, read `_routes`, `410` if archived/disabled, stream R2 with clean `.html` URLs & optional SPA fallback).

### Figures 5.1, 5.2, 5.3 — Crow's Foot ERDs
- **Authoritative Source:** `server/prisma/schema.prisma` (lines 1–569, all 26 models and 12 enums) verified against `DeployMe_Project_Report_Final.docx` Tables 5.1–5.28.
- Exact foreign keys and unique constraints verified:
  - 1:1 relationships via `@unique` FKs: `User`—`GitHubConnection` (`userId`), `User`—`GoogleConnection` (`userId`), `Project`—`GitRepository` (`projectId`), `Project`—`ProjectArchiveOutbox` (`projectId`), `Project`—`ProjectImportRequest` (`projectId`), `Deployment`—`ProjectImportRequest` (`deploymentId`), `Deployment`—`UploadSession` (`deploymentId`).
  - 1:N relationships: `User`—`Session`, `Session`—`GitHubAuthorizationState`, `User`—`TeamMembership`—`Team`, `Team`—`TeamInvitation`, `User`—`TeamInvitation` (inviter/accepter), `Team`—`Project` (`teamId`?), `User`—`Project` (`ownerUserId`?), `Project`—`ProjectSecret`, `Project`—`Deployment`, `Project`—`UploadSession`, `User`—`UploadSession`, `User`—`ProjectImportRequest`, `Deployment`—`DeploymentResourceUsage`, `GitHubAppInstallation`—`GitRepository`, `User`—`PlatformAdminAudit` (actor/target), `User`—`AdministratorAccessGrant` (requester/approver/admin), `AdministratorAccessGrant`—`AdministratorAccessAudit`.
  - Independent / logical-link models without Prisma `@relation` FKs (connected by logical IDs in schema): `OtpChallenge`, `OAuthLoginChallenge`, `GitHubWebhookDelivery`, `DeploymentQuotaLock`, `DeploymentOutbox` (logical `deploymentId`), `ArtifactUploadAttempt` (logical `deploymentId`, `projectId`).
