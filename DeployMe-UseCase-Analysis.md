# DEPLOYME — FULL-STACK UML USE CASE ANALYSIS & ARCHITECTURAL SPECIFICATION

**Author:** Senior Software Architect, Requirements Engineer & UML Modeling Specialist  
**Target System:** `DeployMe Platform` (`deployme-final/`)  
**Specification Date:** November 21, 2026  
**UML Standard:** OMG UML 2.5.1 Use Case Metamodel  
**Artifact Status:** Verified · Evidence-Based · Production Codebase Audited  

---

## 1. Executive Summary & Project Architecture

DeployMe is a modern full-stack static site deployment platform designed to provide a developer experience comparable to Vercel and Netlify. It orchestrates GitHub repository ingestion, isolated containerized Docker builds, live Server-Sent Events (SSE) build streaming, transactional outbox dispatching, multi-tenant subdomain routing (`https://<subdomain>.deployme.in`), team collaboration with fine-grained Role-Based Access Control (RBAC), and centralized platform governance.

### Verified Architecture & System Boundaries

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 EXTERNAL CLIENTS                                       │
│    Visitor (Browser)     Authenticated User (Browser)     Platform Administrator       │
└────────────┬───────────────────────────┬───────────────────────────────┬───────────────┘
             │                           │                               │
             ▼                           ▼                               ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        DEPLOYME PLATFORM (SYSTEM BOUNDARY)                            │
│                                                                                        │
│  ┌───────────────────────────────┐     ┌────────────────────────────────────────────┐  │
│  │   Next.js 16 Web Frontend     │     │      Express 5 REST API Backend            │  │
│  │   (App Router, Turbopack,     │◄───►│      (Zod, Pino, Session Auth, RBAC,      │  │
│  │    Proxy / Host Subdomains)   │     │       SSE Activity Stream, Edge Delivery)  │  │
│  └───────────────────────────────┘     └──────────────────────┬─────────────────────┘  │
│                                                               │                        │
│                   ┌───────────────────────────────────────────┴─────────────────┐      │
│                   ▼                                                             ▼      │
│  ┌──────────────────────────────────┐                    ┌──────────────────────────┐  │
│  │  PostgreSQL 16 (Prisma 7 ORM)    │                    │  Redis 7 & BullMQ Queue  │  │
│  │  Multi-Tenant Persistence        │                    │  Build Jobs & Outbox     │  │
│  └──────────────────────────────────┘                    └──────────────┬───────────┘  │
│                                                                         │              │
│                                                                         ▼              │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │  Deployment Worker (`deployment-worker.ts`) & Docker Engine Sandbox              │  │
│  │  (Unprivileged rootless containers, drop-all capabilities, offline build cache)   │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────┬───────────────────────────────────────────────┘
                                         │
             ┌───────────────────────────┼───────────────────────────────┐
             ▼                           ▼                               ▼
┌─────────────────────────┐ ┌─────────────────────────┐ ┌──────────────────────────────┐
│     GitHub Platform     │ │    Google Identity      │ │    Email Service (Resend)    │
│  (OAuth, App API,       │ │  (OAuth 2.0 Social      │ │  (Passwordless OTP &         │
│   Push Webhooks)        │ │   Authentication)       │ │   Team Invitation Delivery)  │
└─────────────────────────┘ └─────────────────────────┘ └──────────────────────────────┘
                                         │
                                         ▼
                            ┌─────────────────────────┐
                            │      Cloudflare R2      │
                            │  (S3-Compatible Object  │
                            │   Storage for Artifacts)│
                            └─────────────────────────┘
```

---

## 2. Actor Identification & Permission Metamodel

Actors represent external entities (human users or external cloud systems) that interact with the DeployMe Platform. Internal workers, background dispatchers, database tables, and queues exist *inside* the system boundary and are **not** modeled as actors.

### Primary Actors (User Hierarchy)

```
        ┌─────────────┐
        │   Visitor   │
        └─────────────┘
               ▲
               │
        ┌─────────────┐
        │Authenticated│
        │    User     │
        └──────┬──────┘
               │
      ┌────────┼─────────────────┬─────────────────┐
      │        │                 │                 │
┌─────┴─────┐  │          ┌──────┴──────┐   ┌──────┴──────┐
│  Project  │  │          │    Team     │   │    Site     │
│Collaborator  │          │   Member    │   │Administrator│
└───────────┘  │          └──────┬──────┘   └──────┬──────┘
               │                 │                 │
        ┌──────┴──────┐   ┌──────┴──────┐   ┌──────┴──────┐
        │   Project   │   │    Team     │   │    Super    │
        │    Owner    │   │   Manager   │   │Administrator│
        └─────────────┘   └──────┬──────┘   └─────────────┘
                                 │
                          ┌──────┴──────┐
                          │    Team     │
                          │    Owner    │
                          │             │
                          └─────────────┘
```

### Actor Identification Table

| Actor Name | Type | Inherits From | Description & Primary Responsibilities | System Permissions & Restrictions | Source Evidence |
|---|---|---|---|---|---|
| **Visitor** | Human (Primary) | None | Unauthenticated visitor browsing the platform or receiving team invitation links. | Can view public landing, docs, legal, and system status pages; can initiate authentication (OTP or OAuth); can view published websites via edge subdomain; can open invitation links. Cannot access private dashboards, projects, or API endpoints. | `app/src/proxy.ts`, `app/src/components/layout/app-header.tsx:39`, `server/src/routes/auth.ts:18` |
| **Authenticated User** | Human (Primary) | Visitor | User with an active session verified via OTP or OAuth. | Can complete onboarding; update personal profile; manage active browser sessions; disconnect GitHub; create teams; view their personal dashboard. | `server/src/routes/auth.ts:312`, `server/src/middleware/authenticate.ts:14`, `schema.prisma:10` |
| **Project Owner** | Human (Primary) | Authenticated User | Creator or explicit owner of a project (personal or team). | Full project administration: update build/output directories, configure subdomains, manage encrypted secrets, update public variables, grant/revoke collaborator shares, trigger manual rebuilds, archive and restore projects. | `server/src/services/projects.ts:50`, `server/src/routes/projects.ts:88`, `schema.prisma:168` |
| **Project Collaborator** | Human (Primary) | Authenticated User | User granted explicit access to a project via `ProjectShare`. | Permissions determined by share flags: `canView` (read logs and metrics), `canDeploy` (trigger manual rebuilds), `canManage` (update project configuration). Cannot delete or archive project. | `server/src/services/projects.ts:74`, `server/src/routes/projects.ts:384`, `schema.prisma:215` |
| **Team Member** | Human (Primary) | Authenticated User | Base member of a collaborative team organization (`TeamRole.MEMBER`). | Can view team overview, team projects, and fellow members. Cannot invite members, modify roles, or remove teammates. | `server/src/services/teams.ts:25`, `app/src/test/unit/permissions.test.mjs:4`, `schema.prisma:369` |
| **Team Manager** | Human (Primary) | Team Member | Elevated team administrator (`TeamRole.MANAGER`). | Inherits Team Member capabilities; can invite new members via email; revoke pending invitations; create team-scoped projects; remove regular members. Cannot transfer team ownership or demote owners. | `server/src/services/teams.ts:35`, `server/src/routes/teams.ts:142`, `schema.prisma:368` |
| **Team Owner** | Human (Primary) | Team Manager | Founder or primary owner of a team (`TeamRole.OWNER`). | Full team governance: rename team, change member roles (promote/demote managers), remove members (with last-owner safety check: cannot demote/remove the last remaining owner). | `server/src/services/teams.ts:40`, `server/src/routes/teams.ts:280`, `schema.prisma:367` |
| **Site Administrator** | Human (Primary) | Authenticated User | Platform-wide administrator (`PlatformRole.SITE_ADMIN`). | Accesses administrative dashboard (`/admin`); inspects platform health and Redis/Postgres readiness; views cross-process logs (`/admin/logs`); inspects all projects across tenants; suspends/restores user accounts; force-archives/restores projects; terminates stuck builds. | `server/src/routes/admin.ts:35`, `server/src/middleware/require-admin.ts:10`, `schema.prisma:374` |
| **Super Administrator** | Human (Primary) | Site Administrator | Top-tier platform governance authority (`PlatformRole.SUPER_ADMIN`). | Inherits all Site Administrator authority; can promote users to `SITE_ADMIN` or demote administrators (with self-demotion prevention); views sensitive operational audit trail (`/admin/audit`). | `server/src/routes/admin.ts:212`, `server/src/features/auth/roles.ts:10`, `schema.prisma:373` |
| **GitHub Platform** | External System (Supporting) | None | External code hosting and OAuth identity platform. | Handles OAuth login; provides repository tree inspection; provides snapshot archives for containerized builds; delivers authenticated HMAC-signed push webhooks to trigger automated deployments. | `server/src/services/github-app.ts:45`, `server/src/routes/github-webhooks.ts:18`, `schema.prisma:411` |
| **Google Identity** | External System (Supporting) | None | External OAuth 2.0 social authentication provider. | Validates user identity and returns verified profile/email during sign-in. | `server/src/routes/auth.ts:220`, `schema.prisma:53` |
| **Email Service (Resend)**| External System (Supporting) | None | External transactional email delivery provider. | Transmits 6-digit passwordless OTP codes and team invitation tokens to recipient inboxes. | `server/src/services/email.ts:12`, `server/src/config/env.ts:12` |
| **Cloudflare R2** | External System (Supporting) | None | S3-compatible cloud object storage. | Receives build distribution tarballs; stores route manifests (`_routes/<subdomain>.deployme.in.json`); streams static assets to edge delivery visitors. | `server/src/config/r2.ts:12`, `server/src/services/edge-delivery.ts:35`, `schema.prisma:481` |

---

## 3. Complete Use Case Inventory

### Module 1: Authentication & Account Management

| ID | Use Case Name | Primary Actor | Supporting Actor | Preconditions | Trigger | Main Success Outcome | Relevant Code Evidence |
|---|---|---|---|---|---|---|---|
| **UC-01** | Sign In with Email OTP | Visitor | Email Service (Resend) | User has valid email address. | Visitor enters email and submits form. | OTP code generated and sent via Resend. Included use case `UC-01a` verifies token and creates session. | `server/src/routes/auth.ts:30-80` |
| **UC-01a**| Verify OTP Code | Visitor | None | Active `OtpChallenge` exists. | User submits 6-digit code. | Hash matches, challenge consumed, session cookie issued. | `server/src/routes/auth.ts:82-145` |
| **UC-02** | Sign In with Social OAuth | Visitor | Google / GitHub | OAuth provider configured. | Visitor clicks "Continue with Google" or "Continue with GitHub". | OAuth state validated, access token exchanged, user provisioned, session cookie issued. | `server/src/routes/auth.ts:170-295` |
| **UC-03** | Complete Onboarding Profile | Authenticated User | None | User signed up but `onboardingCompletedAt == null`. | Redirected to `/onboarding`. | Username and display name saved; user redirected to dashboard. | `server/src/routes/auth.ts:312-355` |
| **UC-04** | Manage Active Sessions | Authenticated User | None | User is authenticated. | User navigates to Settings > Security. | User views active session metadata; can revoke specific sessions or click "Log out everywhere". | `server/src/routes/auth.ts:390-440` |
| **UC-05** | Update User Profile | Authenticated User | None | User is authenticated. | User updates display name in Settings. | Name updated in database; updated user profile returned. | `server/src/routes/auth.ts:360-385` |
| **UC-06** | Sign Out | Authenticated User | None | User is authenticated. | User clicks "Sign Out". | Session revoked in database; session cookie cleared; redirected to login. | `server/src/routes/auth.ts:445-470` |

### Module 2: GitHub Integration

| ID | Use Case Name | Primary Actor | Supporting Actor | Preconditions | Trigger | Main Success Outcome | Relevant Code Evidence |
|---|---|---|---|---|---|---|---|
| **UC-07** | Connect GitHub Account | Authenticated User | GitHub Platform | User is logged in. | User clicks "Connect GitHub". | GitHub App installation / user authorization flow completed; token encrypted at rest. | `server/src/routes/github-integration.ts:40-110` |
| **UC-08** | Disconnect GitHub Account | Authenticated User | None | GitHub is currently connected. | User clicks "Disconnect GitHub". | GitHub connection record removed; user can no longer import new GitHub repositories. | `server/src/routes/github-integration.ts:120-140` |
| **UC-09** | Browse Repositories & Branches | Authenticated User | GitHub Platform | GitHub is connected. | User visits New Project page (`/new`). | Paginated repository list and active branches fetched from GitHub API. | `server/src/routes/github-integration.ts:150-220` |
| **UC-10** | Autodetect Build Configuration | Authenticated User | GitHub Platform | Repository selected. | User selects repository to import. | Repository root inspected; framework preset (Next.js, Vite, Astro), build command, and output dir autodetected. | `server/src/routes/github-integration.ts:230-290` |

### Module 3: Project Management & Configuration

| ID | Use Case Name | Primary Actor | Supporting Actor | Preconditions | Trigger | Main Success Outcome | Relevant Code Evidence |
|---|---|---|---|---|---|---|---|
| **UC-11** | Create Project from Repository | Project Owner | GitHub Platform | GitHub connected; repo chosen. | User submits project configuration. | Project record created; initial deployment job enqueued into BullMQ; initial build triggered. | `server/src/routes/projects.ts:45-120` |
| **UC-12** | View Project Dashboard | Project Owner / Collaborator | None | User has `canView` or is Owner. | User selects project card. | Project overview, subdomain URL, latest deployment status, and deployment history rendered. | `server/src/routes/projects.ts:130-165` |
| **UC-13** | Configure Build Settings | Project Owner | None | User owns project or has `canManage`. | User updates root directory, build/install command, output directory, or SPA fallback. | Settings persisted; future builds execute with new configuration. | `server/src/routes/projects.ts:170-220` |
| **UC-14** | Configure Custom Subdomain | Project Owner | None | User owns project. | User specifies RFC 1123 subdomain. | Uniqueness verified; subdomain assigned (`https://<subdomain>.deployme.in`). | `server/src/routes/projects.ts:230-270` |
| **UC-15** | Manage Encrypted Secrets | Project Owner | None | User owns project or has `canManage`. | User creates/deletes environment variables. | Value encrypted with AES-256-GCM + AAD; masked in UI; injected into Docker build containers. | `server/src/routes/projects.ts:320-370` |
| **UC-16** | Manage Public Build Variables | Project Owner | None | User owns project or has `canManage`. | User updates public key-value JSON pairs. | Public variables saved in `Project.publicBuildVariables`. | `server/src/routes/projects.ts:280-315` |
| **UC-17** | Manage Collaborator Access | Project Owner | None | Project is a personal project. | Owner enters collaborator user ID and sets permissions (`canView`, `canDeploy`, `canManage`). | `ProjectShare` record created or updated. | `server/src/routes/projects.ts:430-490` |
| **UC-18** | Archive Project | Project Owner | None | Project is currently active. | Owner clicks "Archive Project". | `archivedAt` timestamp set; `ProjectArchiveOutbox` enqueued; site routing disabled. | `server/src/routes/projects.ts:500-535` |
| **UC-19** | Restore Project | Project Owner | None | Project is currently archived. | Owner clicks "Restore Project". | `archivedAt` cleared; project restored to active dashboard. | `server/src/routes/projects.ts:540-575` |

### Module 4: Deployment & Edge Delivery

| ID | Use Case Name | Primary Actor | Supporting Actor | Preconditions | Trigger | Main Success Outcome | Relevant Code Evidence |
|---|---|---|---|---|---|---|---|
| **UC-20** | Trigger Manual Deployment | Project Owner / Collaborator | GitHub Platform, Cloudflare R2 | User has `canDeploy` permission. | User clicks "Deploy Latest Commit" / "Redeploy". | New `Deployment` record created; job enqueued to BullMQ; isolated container build executed. | `server/src/routes/projects.ts:380-425` |
| **UC-20a**| Build & Publish Static Artifact | (Included Action) | GitHub Platform, Cloudflare R2 | Job dequeued by BullMQ worker. | Worker starts processing build job. | Snapshot downloaded, offline dependencies cached, unprivileged Docker container runs build, artifacts uploaded to R2, routing manifest stored. | `server/src/workers/deployment-worker.ts`, `server/src/services/isolated-build.ts` |
| **UC-21** | Trigger Automated Git Deployment | GitHub Platform | Cloudflare R2 | Project linked to GitHub App repository. | Developer pushes commit to production branch on GitHub. | GitHub delivers webhook; HMAC-SHA256 signature verified; automated deployment job enqueued. | `server/src/routes/github-webhooks.ts:15-65` |
| **UC-21a**| Verify Webhook HMAC Signature | (Included Action) | None | Request received at `/webhooks/github`. | Webhook payload delivered. | SHA-256 digest compared with `GITHUB_WEBHOOK_SECRET` in constant time. | `server/src/services/github-webhooks.ts:20-50` |
| **UC-22** | Stream Real-Time Build Logs | Project Owner / Collaborator | None | Deployment is queued or in-progress. | User opens live deployment viewer. | Server-Sent Events (SSE) stream incremental terminal logs directly to client browser. | `server/src/routes/project-activity.ts:45-90` |
| **UC-23** | View Deployment Metrics & History | Project Owner / Collaborator | None | Project has recorded deployments. | User visits Deployment History tab. | Table of past builds rendered with duration, peak RAM utilization, CPU time, and exit status. | `server/src/routes/project-activity.ts:15-40` |
| **UC-24** | Access Deployed Website | Visitor | Cloudflare R2 | Project has published deployment. | Visitor requests `https://<subdomain>.deployme.in/<path>`. | Edge delivery service sanitizes path, matches route manifest, and streams static assets with SPA fallback from R2. | `server/src/services/edge-delivery.ts:30-110` |

### Module 5: Team Collaboration & RBAC

| ID | Use Case Name | Primary Actor | Supporting Actor | Preconditions | Trigger | Main Success Outcome | Relevant Code Evidence |
|---|---|---|---|---|---|---|---|
| **UC-25** | Create Team | Authenticated User | None | User is authenticated. | User submits team name and slug. | `Team` created; user assigned `TeamMembership` with `role: OWNER`. | `server/src/routes/teams.ts:40-75` |
| **UC-26** | View Team Projects & Members | Team Member | None | User is a member of the team. | User navigates to `/teams/:teamId`. | Team dashboard renders team-scoped projects, member roster, and pending invitations. | `server/src/routes/teams.ts:80-115` |
| **UC-27** | Invite Team Member via Email | Team Manager | Email Service (Resend) | User is Team Manager or Owner. | Manager inputs recipient email and role. | Tokenized `TeamInvitation` created; invitation email delivered via Resend. | `server/src/routes/teams.ts:120-175` |
| **UC-28** | Accept Team Invitation | Visitor / User | None | Valid invitation token exists. | Invitee clicks link in email. | Token verified; user added to team roster with invited role; invitation marked `ACCEPTED`. | `server/src/routes/teams.ts:180-230` |
| **UC-29** | Revoke Team Invitation | Team Manager | None | Invitation is in `PENDING` state. | Manager clicks "Revoke Invitation". | Invitation marked `REVOKED`; invitation token invalidated. | `server/src/routes/teams.ts:235-265` |
| **UC-30** | Update Team Member Role | Team Owner | None | User is Team Owner; target != last owner. | Owner changes member role (`MEMBER` <-> `MANAGER`). | Target's `TeamMembership.role` updated; last-owner protection enforced. | `server/src/routes/teams.ts:270-320` |
| **UC-31** | Remove Team Member / Leave | Team Manager / Member | None | User is Manager (removing member) or Member (leaving). | User clicks "Remove" or "Leave Team". | Membership deleted; last-owner cannot leave without transferring ownership. | `server/src/routes/teams.ts:325-375` |
| **UC-32** | Create Team-Scoped Project | Team Manager | GitHub Platform | User is Team Manager or Owner. | Manager creates project from team dashboard. | Project created with `teamId` association; accessible to all team members. | `server/src/routes/teams.ts:380-430` |

### Module 6: Platform Administration & Governance

| ID | Use Case Name | Primary Actor | Supporting Actor | Preconditions | Trigger | Main Success Outcome | Relevant Code Evidence |
|---|---|---|---|---|---|---|---|
| **UC-33** | View Admin Overview & Metrics | Site Administrator | None | User has `SITE_ADMIN` or `SUPER_ADMIN`. | Admin navigates to `/admin`. | Aggregated counts of platform users, projects, active builds, and average durations displayed. | `server/src/routes/admin.ts:40-85` |
| **UC-34** | Inspect System Health & Readiness | Site Administrator | None | User is Site Administrator. | Admin clicks "Service Status". | Live database connection probe, Redis responsiveness, and worker presence indicators rendered. | `server/src/routes/admin.ts:90-125` |
| **UC-35** | View Multi-Process System Logs | Site Administrator | None | User is Site Administrator. | Admin opens `/admin/logs`. | Live circular log buffer streamed across API and worker instances via Redis. | `server/src/routes/admin.ts:450-464` |
| **UC-36** | Suspend User Account | Site Administrator | None | Target user is not suspended. | Admin clicks "Suspend User" with reason. | Target's `suspendedAt` set; all active sessions revoked; user barred from logging in. | `server/src/routes/admin.ts:150-185` |
| **UC-37** | Restore User Account | Site Administrator | None | Target user is currently suspended. | Admin clicks "Restore User" with reason. | Target's `suspendedAt` cleared; user allowed to authenticate again. | `server/src/routes/admin.ts:190-220` |
| **UC-38** | Manage Platform Admin Roles | Super Administrator | None | User is `SUPER_ADMIN`; target != self. | Super Admin changes user role (`USER` <-> `SITE_ADMIN`). | Target's `platformRole` updated; audit record logged. Cannot demote oneself. | `server/src/routes/admin.ts:225-275` |
| **UC-39** | Archive Project by Admin | Site Administrator | None | Target project is active. | Admin clicks "Archive Project". | Project archived; routing disabled; audit trail logged. | `server/src/routes/admin.ts:340-380` |
| **UC-40** | Restore Project by Admin | Site Administrator | None | Target project is archived. | Admin clicks "Restore Project". | Project restored; routing re-enabled; audit trail logged. | `server/src/routes/admin.ts:385-420` |
| **UC-41** | Terminate Stuck Deployment | Site Administrator | None | Build is currently `BUILDING` or `QUEUED`. | Admin clicks "Terminate Build". | Deployment marked `CANCELLED`; container aborted; failure reason recorded; audit logged. | `server/src/routes/admin.ts:425-455` |
| **UC-42** | Inspect Platform Audit Trail | Super Administrator | None | User is `SUPER_ADMIN`. | Super Admin opens `/admin/audit`. | Complete, tamper-evident chronological log of administrative actions, targets, reasons, and timestamps rendered. | `server/src/routes/admin.ts:460-495` |

---

## 4. UML 2.x Relationship Matrix & Semantic Justifications

| Source Element | Destination Element | UML Relationship | Extension Condition / Stereotype | Technical & Semantic Justification |
|---|---|---|---|---|
| `Super Administrator` | `Site Administrator` | **Generalization** (`<\|--`) | N/A | A Super Administrator is a specialized Site Administrator with additional root platform privileges (role reassignment and audit access). |
| `Site Administrator` | `Authenticated User` | **Generalization** (`<\|--`) | N/A | A Platform Administrator possesses all standard user account, project, and team capabilities in addition to administrative governance. |
| `Team Owner` | `Team Manager` | **Generalization** (`<\|--`) | N/A | A Team Owner can execute every operation a Team Manager can, plus ownership transfer and member role modification. |
| `Team Manager` | `Team Member` | **Generalization** (`<\|--`) | N/A | A Team Manager can execute every operation a Team Member can, plus member invitation and project creation. |
| `Team Member` | `Authenticated User` | **Generalization** (`<\|--`) | N/A | Team membership is a specialized role contextual to an authenticated user account. |
| `Project Owner` | `Authenticated User` | **Generalization** (`<\|--`) | N/A | Project ownership is an authenticated user role with full administrative authority over their project entity. |
| `UC-01` (Sign In with Email OTP) | `UC-01a` (Verify OTP Code) | **Include** (`..>`) | `<<include>>` | Submitting an OTP sign-in request fundamentally incorporates verifying the returned 6-digit challenge token before session issuance. |
| `UC-03` (Complete Onboarding Profile) | `UC-01` (Sign In with Email OTP) | **Extend** (`..>`) | `<<extend>>` `[first-time registration]` | Triggered conditionally only when a newly provisioned user authenticates for the first time (`onboardingCompletedAt == null`). |
| `UC-03` (Complete Onboarding Profile) | `UC-02` (Sign In with Social OAuth) | **Extend** (`..>`) | `<<extend>>` `[first-time registration]` | Triggered conditionally only when a newly provisioned social OAuth user authenticates for the first time. |
| `UC-11` (Create Project from Repo) | `UC-10` (Autodetect Build Config) | **Include** (`..>`) | `<<include>>` | Creating a project always executes automatic repository structure inspection to determine framework presets and output paths. |
| `UC-15` (Manage Encrypted Secrets) | `UC-11` (Create Project from Repo) | **Extend** (`..>`) | `<<extend>>` `[with private credentials]` | Adding encrypted build secrets is an optional configuration extension performed when a repository relies on private runtime variables. |
| `UC-20` (Trigger Manual Deployment) | `UC-20a` (Build & Publish Static Artifact) | **Include** (`..>`) | `<<include>>` | Initiating a manual deployment enqueues the worker job that executes Docker container compilation and artifact publishing. |
| `UC-21` (Trigger Push Deployment) | `UC-20a` (Build & Publish Static Artifact) | **Include** (`..>`) | `<<include>>` | Automated webhook deployment incorporates the identical Docker compilation and artifact publishing pipeline. |
| `UC-21` (Trigger Push Deployment) | `UC-21a` (Verify Webhook HMAC Signature) | **Include** (`..>`) | `<<include>>` | Webhook ingestion strictly incorporates cryptographic verification of GitHub's `X-Hub-Signature-256` header before job queuing. |
| `UC-41` (Terminate Stuck Deployment) | `UC-33` (View Admin Overview & Stats) | **Extend** (`..>`) | `<<extend>>` `[deployment is unresponsive]` | Terminating an ongoing build is an exceptional extension triggered conditionally when an active build is diagnosed as stuck or unresponsive. |

---

## 5. System Boundary Delineation

To maintain UML compliance and architectural accuracy, the system boundary is strictly defined as the **DeployMe Platform**:

### Inside the System Boundary (`DeployMe Platform`)
- **Next.js 16 Web Application:** Server Components, Client Components, Server Actions, Host Proxy Middleware.
- **Express 5 API Service:** REST routing, authentication controllers, Zod validation, rate limiters, session cookies.
- **Data Persistence:** PostgreSQL relational schema, Prisma Client ORM models, transaction logic.
- **Queue & Event Dispatching:** Redis BullMQ queues, Transactional Outbox workers.
- **Build Isolation Runner:** Dockerode controller, ephemeral rootless Docker containers, offline package caches.
- **Edge Delivery Proxy:** Subdomain hostname router, clean URL resolution, SPA fallback, R2 streaming proxy.

### Outside the System Boundary (External Actors & Systems)
- **Human Actors:** Visitors, Authenticated Users, Project Owners, Collaborators, Team Members, Team Managers, Team Owners, Site Administrators, Super Administrators.
- **External Services:** GitHub Platform (OAuth, App API, Webhooks), Google Identity (OAuth), Email Service (Resend), Cloudflare R2 (Object Storage).

---

## 6. Generated UML Diagrams & Export Matrix

All diagrams were compiled and rendered into vector SVG and raster PNG files:

| Artifact File | Description | Visual Verification Link |
|---|---|---|
| [DeployMe-UseCase.puml](file:///d:/Projects/deployme-final/DeployMe-UseCase.puml) | Main System-Level PlantUML Source Code | [DeployMe-UseCase.svg](file:///d:/Projects/deployme-final/DeployMe-UseCase.svg) · [DeployMe-UseCase.png](file:///d:/Projects/deployme-final/DeployMe-UseCase.png) |
| [DeployMe-UseCase-ProjectDeployment.puml](file:///d:/Projects/deployme-final/DeployMe-UseCase-ProjectDeployment.puml) | Project & Deployment Engine Sub-Diagram | [DeployMe-UseCase-ProjectDeployment.svg](file:///d:/Projects/deployme-final/DeployMe-UseCase-ProjectDeployment.svg) · [DeployMe-UseCase-ProjectDeployment.png](file:///d:/Projects/deployme-final/DeployMe-UseCase-ProjectDeployment.png) |
| [DeployMe-UseCase-TeamAdmin.puml](file:///d:/Projects/deployme-final/DeployMe-UseCase-TeamAdmin.puml) | Team RBAC & Platform Governance Sub-Diagram | [DeployMe-UseCase-TeamAdmin.svg](file:///d:/Projects/deployme-final/DeployMe-UseCase-TeamAdmin.svg) · [DeployMe-UseCase-TeamAdmin.png](file:///d:/Projects/deployme-final/DeployMe-UseCase-TeamAdmin.png) |

---

## 7. Main PlantUML Source Code

```plantuml
@startuml DeployMe-UseCase
!theme plain
skinparam backgroundColor #FFFFFF
skinparam packageStyle rectangle
skinparam roundCorner 8
skinparam shadowing false
skinparam handwritten false
skinparam defaultFontName "Segoe UI", Arial, sans-serif
skinparam defaultFontSize 12

skinparam actor {
  BackgroundColor #F8FAFC
  BorderColor #334155
  FontColor #0F172A
}

skinparam usecase {
  BackgroundColor #F1F5F9
  BorderColor #475569
  FontColor #0F172A
  ArrowColor #334155
}

skinparam rectangle {
  BackgroundColor #FFFFFF
  BorderColor #94A3B8
  FontColor #1E293B
}

left to right direction

' ====================================================================
' PRIMARY ACTORS (User Roles & Hierarchies)
' ====================================================================
actor "Visitor" as Visitor
actor "Authenticated User" as User
actor "Project Collaborator" as Collaborator
actor "Project Owner" as ProjectOwner
actor "Team Member" as TeamMember
actor "Team Manager" as TeamManager
actor "Team Owner" as TeamOwner
actor "Site Administrator" as SiteAdmin
actor "Super Administrator" as SuperAdmin

' Actor Generalization Hierarchies
User <|-- ProjectOwner
User <|-- Collaborator
User <|-- TeamMember
TeamMember <|-- TeamManager
TeamManager <|-- TeamOwner
User <|-- SiteAdmin
SiteAdmin <|-- SuperAdmin

' ====================================================================
' SUPPORTING EXTERNAL ACTORS (External Systems & Services)
' ====================================================================
actor "GitHub Platform" as GitHub <<External System>>
actor "Google Identity" as Google <<External System>>
actor "Email Service (Resend)" as Resend <<External System>>
actor "Cloudflare R2" as R2 <<External System>>

' ====================================================================
' SYSTEM BOUNDARY: DEPLOYME PLATFORM
' ====================================================================
rectangle "DeployMe Platform" {

  package "1. Authentication & Account Management" {
    usecase "UC-01: Sign In with Email OTP" as UC_01
    usecase "UC-01a: Verify OTP Code" as UC_01a
    usecase "UC-02: Sign In with Social OAuth" as UC_02
    usecase "UC-03: Complete Onboarding Profile" as UC_03
    usecase "UC-04: Manage Active Sessions" as UC_04
    usecase "UC-05: Update User Profile" as UC_05
    usecase "UC-06: Sign Out" as UC_06
  }

  package "2. GitHub Integration" {
    usecase "UC-07: Connect GitHub Account" as UC_07
    usecase "UC-08: Disconnect GitHub Account" as UC_08
    usecase "UC-09: Browse Repositories & Branches" as UC_09
    usecase "UC-10: Autodetect Build Configuration" as UC_10
  }

  package "3. Project Management & Configuration" {
    usecase "UC-11: Create Project from Repository" as UC_11
    usecase "UC-12: View Project Dashboard" as UC_12
    usecase "UC-13: Configure Build & Output Settings" as UC_13
    usecase "UC-14: Configure Custom Subdomain" as UC_14
    usecase "UC-15: Manage Encrypted Secrets" as UC_15
    usecase "UC-16: Manage Public Build Variables" as UC_16
    usecase "UC-17: Manage Collaborator Access" as UC_17
    usecase "UC-18: Archive Project" as UC_18
    usecase "UC-19: Restore Project" as UC_19
  }

  package "4. Deployment & Edge Delivery" {
    usecase "UC-20: Trigger Manual Deployment" as UC_20
    usecase "UC-21: Trigger Automated Git Deployment" as UC_21
    usecase "UC-21a: Verify Webhook HMAC Signature" as UC_21a
    usecase "UC-20a: Build & Publish Static Artifact" as UC_20a
    usecase "UC-22: Stream Real-Time Build Logs" as UC_22
    usecase "UC-23: View Deployment Metrics & History" as UC_23
    usecase "UC-24: Access Deployed Website" as UC_24
  }

  package "5. Team Collaboration & RBAC" {
    usecase "UC-25: Create Team" as UC_25
    usecase "UC-26: View Team Projects & Members" as UC_26
    usecase "UC-27: Invite Team Member via Email" as UC_27
    usecase "UC-28: Accept Team Invitation" as UC_28
    usecase "UC-29: Revoke Team Invitation" as UC_29
    usecase "UC-30: Update Team Member Role" as UC_30
    usecase "UC-31: Remove Team Member / Leave" as UC_31
    usecase "UC-32: Create Team-Scoped Project" as UC_32
  }

  package "6. Platform Administration & Governance" {
    usecase "UC-33: View Admin Overview & Metrics" as UC_33
    usecase "UC-34: Inspect System Health & Readiness" as UC_34
    usecase "UC-35: View Multi-Process System Logs" as UC_35
    usecase "UC-36: Suspend User Account" as UC_36
    usecase "UC-37: Restore User Account" as UC_37
    usecase "UC-38: Manage Platform Admin Roles" as UC_38
    usecase "UC-39: Archive Project by Admin" as UC_39
    usecase "UC-40: Restore Project by Admin" as UC_40
    usecase "UC-41: Terminate Stuck Deployment" as UC_41
    usecase "UC-42: Inspect Platform Audit Trail" as UC_42
  }

}

' ====================================================================
' USE CASE RELATIONSHIPS (Include & Extend)
' ====================================================================

' Authentication Includes & Extends
UC_01 ..> UC_01a : <<include>>
UC_03 .> UC_01 : <<extend>>\n[first-time registration]
UC_03 .> UC_02 : <<extend>>\n[first-time registration]

' Project Creation Includes
UC_11 ..> UC_10 : <<include>>
UC_15 .> UC_11 : <<extend>>\n[with private credentials]

' Deployment Execution Includes & Extends
UC_20 ..> UC_20a : <<include>>
UC_21 ..> UC_20a : <<include>>
UC_21 ..> UC_21a : <<include>>
UC_41 .> UC_33 : <<extend>>\n[build is stuck]

' ====================================================================
' ACTOR ASSOCIATIONS
' ====================================================================

' Visitor Associations
Visitor -- UC_01
Visitor -- UC_02
Visitor -- UC_24
Visitor -- UC_28

' Authenticated User Associations
User -- UC_04
User -- UC_05
User -- UC_06
User -- UC_07
User -- UC_08
User -- UC_09
User -- UC_25

' Project Owner Associations
ProjectOwner -- UC_11
ProjectOwner -- UC_12
ProjectOwner -- UC_13
ProjectOwner -- UC_14
ProjectOwner -- UC_15
ProjectOwner -- UC_16
ProjectOwner -- UC_17
ProjectOwner -- UC_18
ProjectOwner -- UC_19
ProjectOwner -- UC_20
ProjectOwner -- UC_22
ProjectOwner -- UC_23

' Collaborator Associations
Collaborator -- UC_12
Collaborator -- UC_20
Collaborator -- UC_22
Collaborator -- UC_23

' Team Member Associations
TeamMember -- UC_26

' Team Manager Associations
TeamManager -- UC_27
TeamManager -- UC_29
TeamManager -- UC_31
TeamManager -- UC_32

' Team Owner Associations
TeamOwner -- UC_30

' Site Administrator Associations
SiteAdmin -- UC_33
SiteAdmin -- UC_34
SiteAdmin -- UC_35
SiteAdmin -- UC_36
SiteAdmin -- UC_37
SiteAdmin -- UC_39
SiteAdmin -- UC_40
SiteAdmin -- UC_41

' Super Administrator Associations
SuperAdmin -- UC_38
SuperAdmin -- UC_42

' External Supporting Actor Associations
UC_01 -- Resend : <<delivers OTP>>
UC_27 -- Resend : <<delivers invitation>>
UC_02 -- Google : <<authenticates>>
UC_02 -- GitHub : <<authenticates>>
UC_07 -- GitHub : <<authorizes app>>
UC_09 -- GitHub : <<fetches repos/branches>>
UC_10 -- GitHub : <<inspects tree>>
UC_20a -- GitHub : <<clones repository>>
UC_21 -- GitHub : <<sends push webhook>>
UC_20a -- R2 : <<stores artifacts & manifests>>
UC_24 -- R2 : <<streams web assets>>

@enduml
```

---

## 8. Final Verification & Accuracy Report

1. **Codebase Feature Verification:** Every single use case in the inventory maps directly to active routes (`server/src/routes/`), controllers, Prisma models (`schema.prisma`), and frontend pages (`app/src/app/`).
2. **Exclusion of Unimplemented Artifacts:** GitLab OAuth and Custom Domain features were audited and verified as non-existent in active code; they were strictly excluded from the use case inventory.
3. **Internal vs External Delineation:** Internal background queues (BullMQ), workers (`deployment-worker.ts`), dispatchers (`outbox-dispatcher.ts`), and the database (PostgreSQL/Prisma) were correctly encapsulated inside the system boundary, rather than being misrepresented as external actors.
4. **Metamodel Compliance:** All `<<include>>`, `<<extend>>`, and generalization arrows conform strictly to UML 2.5 standards:
   - Dependency arrows (`..>`) for `<<include>>` point from base to included case.
   - Dependency arrows (`..>`) for `<<extend>>` point from extension case to base case with explicit conditions.
   - Solid lines with hollow arrowheads (`<|--`) model inheritance between actor specializations.
5. **Visual Asset Delivery:** The PlantUML specifications were compiled and rendered into both SVG and PNG image files, confirming zero syntax or layout compilation errors.
