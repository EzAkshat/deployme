# DeployMe Backend API Reference

Base URL (local development): `http://127.0.0.1:3000`
Authentication uses an `HttpOnly`, `SameSite=Lax` opaque session cookie (`deployme_session`). Mutating routes validate `Origin`/`Referer` (`requireTrustedOrigin`) and return standardized JSON errors (`{ "error": { "message": "...", "code"?: "..." } }`).

---

## Health & Readiness

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Liveness probe and PostgreSQL/Redis readiness status |
| `GET` | `/workers/presence` | Admin/Internal | Live BullMQ worker and outbox heartbeat status |

---

## Authentication (`/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/request-otp` | Public (rate-limited) | Issue 6-digit login OTP email |
| `POST` | `/auth/verify-otp` | Public (rate-limited) | Verify OTP challenge and establish session cookie |
| `POST` | `/auth/admin/request-otp` | Public (rate-limited) | Administrator portal OTP request |
| `POST` | `/auth/admin/verify-otp` | Public (rate-limited) | Verify OTP for `SITE_ADMIN`/`SUPER_ADMIN` accounts |
| `POST` | `/auth/oauth/start` | Public (rate-limited) | Generate state challenge + GitHub/Google authorization URL |
| `POST` | `/auth/oauth/callback` | Public (rate-limited) | Exchange OAuth code, enforce verified email, and create session |
| `GET` | `/auth/me` | Session | Current user profile & linked provider status |
| `PATCH` | `/auth/profile` | Session | Update `name` or `username` |
| `PATCH` | `/auth/onboarding` | Session | Complete onboarding name setup |
| `POST` | `/auth/logout` | Session | Revoke current session cookie |
| `GET` | `/auth/sessions` | Session | List active sessions for current user |
| `DELETE` | `/auth/sessions/:sessionId` | Session | Revoke a specific session |
| `POST` | `/auth/sessions/revoke-others` | Session | Revoke all sessions except current |

---

## Teams (`/teams`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/teams` | Session | List user's teams with membership role |
| `POST` | `/teams` | Session | Create a new team (`OWNER`) |
| `GET` | `/teams/:teamId` | Team member | Get team details and caller role |
| `GET` | `/teams/:teamId/members` | Team member | List team members and roles |
| `PATCH` | `/teams/:teamId/members/:userId/role` | `OWNER` | Update member role (`OWNER`/`MANAGER`/`MEMBER`) |
| `DELETE` | `/teams/:teamId/members/:userId` | `OWNER`/`MANAGER` | Remove member from team |
| `POST` | `/teams/:teamId/leave` | Team member | Leave team (blocks last `OWNER`) |
| `POST` | `/teams/:teamId/invitations` | `OWNER`/`MANAGER` | Send role-scoped team invitation |
| `GET` | `/teams/:teamId/invitations` | `OWNER`/`MANAGER` | List pending/past invitations |
| `DELETE` | `/teams/:teamId/invitations/:invitationId` | `OWNER`/`MANAGER` | Revoke pending invitation |
| `POST` | `/teams/invitations/accept` | Session | Accept an invitation token |
| `POST` | `/teams/invitations/decline` | Session | Decline an invitation token |
| `DELETE` | `/teams/:teamId` | `OWNER` | Delete team when no active projects remain |

---

## Projects, Settings, Secrets, Subdomains & Deployments (`/projects`)

Project collaboration is **team-only**: personal projects allow only their owner; team projects grant `VIEW`+`DEPLOY`+`MANAGE` to `OWNER`/`MANAGER` and `VIEW` to `MEMBER`.

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/projects/personal` | Session | List user's active personal projects |
| `GET` | `/projects/personal/archived` | Session | List archived personal projects |
| `GET` | `/projects/teams/:teamId/projects` | Team member | List active team projects |
| `GET` | `/projects/teams/:teamId/projects/archived` | Team member | List archived team projects |
| `POST` | `/projects` | Team `OWNER`/`MANAGER` | Create project |
| `POST` | `/projects/import` | Session + `Idempotency-Key` | Atomic GitHub repo import + initial deployment |
| `GET` | `/projects/check-subdomain` | Session | Check subdomain availability & suggestion |
| `GET` | `/projects/:projectId` | View | Project metadata & delivery status |
| `GET` | `/projects/:projectId/overview` | View | Recent deployments & resource summary |
| `GET` | `/projects/:projectId/access` | Manage | Team member derived role matrix (`OWNER`/`MANAGER`/`MEMBER`) |
| `GET` | `/projects/:projectId/settings` | Manage | Read build settings & public build variables |
| `PATCH` | `/projects/:projectId/settings` | Manage | Update build directories/commands/SPA fallback/public vars |
| `PATCH` | `/projects/:projectId/subdomain` | Manage | Update subdomain, disable old route & reconcile new route |
| `POST` | `/projects/:projectId/archive` | Manage | Archive project and queue delivery route shutdown |
| `POST` | `/projects/:projectId/restore` | Manage | Restore archived project and reactivate delivery route |
| `GET/POST` | `/projects/:projectId/secrets` | Manage | List secret names or upsert encrypted secret |
| `PATCH/DELETE` | `/projects/:projectId/secrets/:secretId` | Manage | Update/rename or delete project secret |
| `GET` | `/projects/:projectId/deployments` | View | Cursor-paginated deployment history |
| `POST` | `/projects/:projectId/deployments` | Deploy | Request manual deployment |
| `GET` | `/projects/:projectId/deployments/:deploymentId` | View | Deployment metadata & usage |
| `GET` | `/projects/:projectId/deployments/:deploymentId/logs` | View | Deployment build logs (secrets redacted) |
| `POST` | `/projects/:projectId/deployments/:deploymentId/rollback` | Deploy | Promote `READY` deployment atomically & reconcile route |
| `POST` | `/projects/:projectId/deployments/:deploymentId/redeploy` | Deploy | Trigger rebuild (Git) or promote artifacts (Upload) |
| `GET` | `/projects/:projectId/activity/stream` | View | Server-Sent Events (SSE) activity & log stream |
| `PUT/DELETE` | `/projects/:projectId/shares*` | Manage | Retired (`410 PROJECT_SHARING_DISABLED`) |

---

## Direct Static Uploads (`/uploads` & `/projects/uploads`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/uploads/initialize` | Session (rate-limited) | Validate manifest (≤1,000 files, ≤100 MB total, ≤25 MB/file) & create session |
| `POST` | `/uploads/:uploadId/file` | Session (rate-limited) | Upload raw file body with `X-Upload-Path` header, verifying size & SHA-256 |
| `POST` | `/uploads/:uploadId/finalize` | Session (rate-limited) | Verify completeness + `index.html`, mark `READY`, and publish edge route |
| `POST` | `/uploads/:uploadId/cancel` | Session | Cancel upload & schedule R2 cleanup |
| `GET` | `/uploads/:uploadId` | Session | Fetch upload session progress |

---

## GitHub Integration & Webhooks

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/github/connection` | Session | Connected GitHub login |
| `POST` | `/github/connect` | Session | Create state token + GitHub authorize URL |
| `GET` | `/github/callback` | Session | Exchange OAuth code and store encrypted GitHub token |
| `GET` | `/github/installations/:installationId/repositories` | Session | List repositories accessible to user + app installation |
| `POST` | `/github/inspect` | Session | Inspect repository framework/build settings at HEAD |
| `POST` | `/webhooks/github` | HMAC `X-Hub-Signature-256` | Process push events & trigger production deployments idempotently |

---

## Platform Administration (`/admin`)

Requires `SITE_ADMIN` or `SUPER_ADMIN` (`SUPER_ADMIN` required for role mutations and audit logs).

- `GET /admin/me`, `GET /admin/overview`, `GET /admin/health`, `GET /admin/logs`
- `GET /admin/users`, `GET /admin/users/:userId`, `POST /admin/users/:userId/suspend`, `POST /admin/users/:userId/restore`, `PATCH /admin/users/:userId/role` (`SUPER_ADMIN`)
- `GET /admin/teams`, `GET /admin/teams/:teamId`
- `GET /admin/projects`, `GET /admin/projects/:projectId`, `POST /admin/projects/:projectId/archive`, `POST /admin/projects/:projectId/restore`
- `POST /admin/deployments/:deploymentId/cancel`
- `GET /admin/audit` (`SUPER_ADMIN`)
