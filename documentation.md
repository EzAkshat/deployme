# DeployMe — Project Report Content (Template-Aligned)

> **Instructions:** Fill in the bracketed personal/institutional placeholders (`<...>`, `[...]`), replace every `[IMAGE PLACEHOLDER]` / `[DIAGRAM PLACEHOLDER]` / `[SCREENSHOT PLACEHOLDER]` with your actual image files, run `pnpm test` to record observed results in Chapter 7, and fill in `Page No.` in the index tables once formatted in Word. Follow the **Typing Instructions** at the end of this file.

---

## Title Page

<!-- No Page Number | No Page Border -->

**[PROJECT TITLE: DeployMe – Automated Static-Site Deployment Platform]**

A project submitted to  
**UKA TARSADIA UNIVERSITY**  
in partial fulfillment of the requirements for the degree of  
**Master of Science**  
in  
**Information Technology**

By  
**Naik Akshat Sandip** (`202604102510029`)  
**Surma Hanif** (`202604102510032`)

Guided by  
**Dr. Sapan Naik**  
Associate Professor

`[IMAGE PLACEHOLDER: Uka Tarsadia University Logo ("LEARN - LEAD - LIGHT")]`

Babu Madhav Institute of Information Technology  
Uka Tarsadia University  
Bardoli – 394350  
December 2026

---

## CERTIFICATE

<!-- No Page Number | Decorative Border per Official Certificate Template -->

`[IMAGE PLACEHOLDER: Uka Tarsadia University Watermark / Header Emblem]`

**Date:** `12th December, 2026` *(confirm exact date with guide)*

This is to certify that **Naik Akshat Sandip** (`202604102510029`) and **Surma Hanif** (`202604102510032`), **students** of **1st Semester** of **Master of Science in Information Technology**, have submitted the project entitled “**DeployMe – Automated Static-Site Deployment Platform**” in partial fulfilment of the requirements for the academic year 2026–27.

| _________________ <br> Dr. Sapan Naik <br> Project Guide | _________________ <br> Dr. Jitendra Nasriwala <br> Director |
|---|---|
| **_________________ <br> External Examiner(s)** | |

`[IMAGE PLACEHOLDER: Babu Madhav Institute of Information Technology Diamond Logo]`

BABU MADHAV INSTITUTE OF  
INFORMATION TECHNOLOGY

---

## ACKNOWLEDGEMENT

<!-- No Page Number | Double-Line Page Border | Times New Roman 12 pt | Regular (NO Bold in Body) | Line Spacing 1.5 | Justify | No Paragraph Formatting -->

We express sincere gratitude to Uka Tarsadia University and Babu Madhav Institute of Information Technology for providing the academic environment and computing facilities needed to complete this project.

We are thankful to Dr. Jitendra Nasriwala, Director, Babu Madhav Institute of Information Technology, for his continuous encouragement and institutional support throughout the semester.

We extend heartfelt thanks to Dr. Sapan Naik, Associate Professor, for his valuable guidance, technical feedback, and regular reviews during the design and implementation of DeployMe.

Finally, we thank the faculty members, classmates, and family for their constant support and cooperation during the development and documentation of this work.

---

## ABSTRACT

<!-- No Page Number | Double-Line Page Border | Times New Roman 12 pt | ENTIRE BODY IN ITALIC | Line Spacing 1.5 | Justify | No Paragraph Formatting -->

*DeployMe is a full-stack, multi-tenant static-site deployment platform engineered as a pnpm monorepo with a Next.js 16.4.6 frontend and Backend-for-Frontend (BFF) layer paired with an Express 5.3.0 REST, Server-Sent Events (SSE), and static edge-delivery backend. Durable application and deployment state is managed in PostgreSQL through Prisma 7.10.0 across 26 relational models, 12 enums, and 41 schema migrations, while asynchronous execution is coordinated via transactional outboxes and Redis-backed BullMQ workers.*

*The platform supports passwordless 6-digit email OTP verification via Resend as well as Google and GitHub OAuth 2.0 authentication using HttpOnly opaque session cookies. Users manage personal projects or collaborate through team workspaces governed by OWNER, MANAGER, and MEMBER role-based access control. Static sites can be published through two ingestion pipelines: automated GitHub App repository imports and HMAC-SHA256 push webhooks built inside network-disabled (--network=none), resource-capped Docker containers with offline npm and pnpm dependency preparation and AES-256-GCM encrypted project secrets, or zero-config direct file and folder uploads validated with SHA-256 checksums and strict quota enforcement.*

*Built artifacts and route manifests are published to Cloudflare R2 object storage and served through subdomain-aware edge delivery (*.deployme.in and /sites/:subdomain/*) with clean URL resolution, optional single-page application fallback, and live build log streaming via PostgreSQL LISTEN/NOTIFY. A dedicated host-separated Platform Administration Portal (admin.*) equips SITE_ADMIN and SUPER_ADMIN operators with real-time platform metrics, dependency health checks, system logs, user suspension controls, project governance, stuck-build cancellation, and an immutable audit trail.*

---

## Table of Content

<!-- Template Alignment Note: Both Table of Content and Chapter 5 use 5.1 System Design and 5.1.1 Data Dictionary so numbering stays consistent. Update Page No. column after laying out in Word. -->

| Chapters | Particulars | | | Page No. |
|---|---|---|---|---|
| 1 | Introduction | | | `[Page]` |
| | 1.1 | Problem Definition | | `[Page]` |
| | 1.2 | Purpose | | `[Page]` |
| | 1.3 | Scope | | `[Page]` |
| 2 | Overall Description | | | `[Page]` |
| | 2.1 | Product Perspective/ Environment Description | | `[Page]` |
| | | 2.1.1 | Hardware Interface/ Hardware Specification | `[Page]` |
| | | 2.1.2 | Software Interface/ Software Specification | `[Page]` |
| 3 | System Specific Requirements | | | `[Page]` |
| | 3.1 | Functional Requirement | | `[Page]` |
| | 3.2 | Non-functional Requirement | | `[Page]` |
| 4 | System Analysis | | | `[Page]` |
| | 4.1 | Use case Diagram | | `[Page]` |
| | 4.2 | Activity Diagrams | | `[Page]` |
| 5 | System Design | | | `[Page]` |
| | 5.1 | System Design | | `[Page]` |
| | | 5.1.1 | Data Dictionary | `[Page]` |
| 6 | System Implementation | | | `[Page]` |
| | 6.1 | Screenshots | | `[Page]` |
| 7 | Testing | | | `[Page]` |
| | 7.1 | Test Cases | | `[Page]` |
| 8 | Future Enhancement | | | `[Page]` |
| 9 | Conclusion | | | `[Page]` |
| 10 | Bibliography | | | `[Page]` |

---

## List of Figures and Diagrams

| Figure No. | Figure Description | Page No. |
|---|---|---|
| Figure 2.1 | DeployMe System Architecture | `[Page]` |
| Figure 4.1 | Use Case Diagram – Authentication, GitHub Integration, and Direct Static Upload | `[Page]` |
| Figure 4.2 | Use Case Diagram – Projects, Containerized Builds, Edge Delivery, and Team RBAC | `[Page]` |
| Figure 4.3 | Use Case Diagram – Platform Administration and Governance Portal | `[Page]` |
| Figure 4.4 | Activity Diagram – Email OTP and Google/GitHub OAuth Authentication Flow | `[Page]` |
| Figure 4.5 | Activity Diagram – GitHub Deployment, Transactional Outbox, and Isolated Docker Build Flow | `[Page]` |
| Figure 4.6 | Activity Diagram – Direct Static Upload and Edge Static Delivery Flow | `[Page]` |
| Figure 5.1 | Entity Relationship Diagram – 26-Model Domain Overview | `[Page]` |
| Figure 5.2 | Entity Relationship Diagram – Projects, Deployments, Outbox, GitHub, and Upload Sessions | `[Page]` |
| Figure 5.3 | Entity Relationship Diagram – Identity, Sessions, Teams, and Platform Governance | `[Page]` |
| Figure 6.1 | Public Landing Page (`http://localhost:3001/`) | `[Page]` |
| Figure 6.2 | Authentication Portal (`/login`) | `[Page]` |
| Figure 6.3 | User Workspace Overview (`/dashboard`) | `[Page]` |
| Figure 6.4 | New Project — Import from GitHub (`/new`) | `[Page]` |
| Figure 6.5 | New Project — Upload Files (`/new?source=upload`) | `[Page]` |
| Figure 6.6 | Project Activity & Deployments (`/projects/[projectId]`) | `[Page]` |
| Figure 6.7 | Project Settings & Subdomain Configuration (`/projects/[projectId]/settings`) | `[Page]` |
| Figure 6.8 | Team Workspace (`/teams/[teamId]`) | `[Page]` |
| Figure 6.9 | Account Settings (`/settings`) | `[Page]` |
| Figure 6.10 | Platform Administration Overview (`http://admin.localhost:3001/dashboard`) | `[Page]` |
| Figure 6.11 | Platform Users Directory (`http://admin.localhost:3001/users`) | `[Page]` |
| Figure 6.12 | Platform Projects Directory (`http://admin.localhost:3001/projects`) | `[Page]` |
| Figure 6.13 | Operational Status & Dependency Readiness (`http://admin.localhost:3001/health`) | `[Page]` |

---

## List of Tables

| Table No. | Table Description | Page No. |
|---|---|---|
| Table 2.1 | Hardware Interface / Specification (For Development vs. For Deployment) | `[Page]` |
| Table 2.2 | Software Interface / Specification (For Development vs. For Deployment) | `[Page]` |
| Table 3.1 | Functional Requirements (`FR1` – `FR15`) | `[Page]` |
| Table 3.2 | Non-Functional Requirements (`NFR1` – `NFR7`) | `[Page]` |
| Table 5.1 | PostgreSQL Enumerated Types (`12` Enums) | `[Page]` |
| Table 5.2 – Table 5.27 | Data Dictionary Tables for the `26` Prisma Models | `[Page]` |
| Table 7.1 | Test Cases (`Sr. No. 1` – `10`) | `[Page]` |

---

# Chapter 1: Introduction

<!-- Start Arabic Page Numbering at Page 1 here -->

## 1.1 Problem Definition

Deploying static websites and frontend applications typically forces developers to assemble and maintain multiple separate tools—custom CI/CD scripts, artifact buckets, reverse proxies, DNS subdomain routing, and secret stores—before a single site can go live. In addition, executing untrusted third-party repository builds directly on a shared API host creates severe security and reliability risks, including arbitrary filesystem access, environment secret leakage, outbound network abuse, and CPU or memory exhaustion.

Teams also struggle with fragmented access control and unsafe manual workflows when non-Git uploads are required. Uploading an already-built static folder without automated checks often breaks relative paths when wrapper folders (`dist/`, `build/`, `public/`) are included, or inadvertently exposes sensitive files such as `.env`, `.git`, private keys, and server executables. DeployMe addresses these gaps by combining isolated containerized builds, validated direct static uploads, team-scoped collaboration, and immutable artifact delivery in one platform.

## 1.2 Purpose

The purpose of **DeployMe** is to provide a secure, multi-tenant static-site deployment platform with a streamlined developer experience. Specifically, the system aims to:

- Offer passwordless Email OTP and Google/GitHub OAuth 2.0 authentication without storing user passwords.
- Support both GitHub-connected automated builds (via GitHub App installation and push webhooks) and zero-config direct file/folder static uploads.
- Execute untrusted repository builds inside network-disabled, non-root, resource-capped Docker containers using offline npm and pnpm dependency preparation and AES-256-GCM encrypted project secrets.
- Guarantee durable asynchronous deployment orchestration using PostgreSQL transactional outboxes, BullMQ worker queues, stale-job recovery, and real-time SSE build log streaming.
- Deliver published static sites cleanly over subdomain routes (`*.deployme.in` and `/sites/:subdomain/*`) from Cloudflare R2 object storage while providing a separate administrative governance portal (`admin.*`).

## 1.3 Scope

DeployMe focuses exclusively on **static website and frontend application hosting**. Its scope based on the implemented repository is defined as follows:

- **Included in Current System:**
  - **Authentication & Sessions:** Passwordless 6-digit HMAC-SHA256 Email OTP via Resend (`10`-minute TTL, max `5` attempts), Google and GitHub OAuth 2.0 login, onboarding, profile management, and multi-session revocation using `HttpOnly` opaque session cookies.
  - **Team & Project Ownership:** Personal projects (`ownerUserId`) and team-owned projects (`teamId`) governed strictly by `TeamMembership` roles (`OWNER`, `MANAGER`, `MEMBER`), email invitations, ownership transfer, and last-owner safeguards.
  - **GitHub Integration & Isolated Builds:** GitHub App connection and installation repository browsing, build auto-detection, idempotent project import (`Idempotency-Key`), HMAC-SHA256 push webhooks, manual redeploys, deployment rollbacks, and isolated Docker builds (`--network=none`, UID `1000`, `1` CPU, `2 GB` RAM, `256` PIDs, `10`-minute timeout, `5 MB` log cap).
  - **Direct Static Upload:** Client-side folder inspection (wrapper stripping, unbuilt-source warnings) and streaming file uploads with SHA-256 verification, enforcing max `1,000` files, `100 MB` aggregate size, `25 MB` per file, depth `16`, `2` concurrent uploads per user, and `30`-minute session TTL.
  - **Edge Static Delivery & Observability:** Immutable artifact storage and `_routes` manifests in Cloudflare R2, subdomain/path static serving with clean `.html` URLs and optional SPA fallback (`410 Gone` on archived projects), live SSE build logs, and per-execution CPU/memory resource tracking.
  - **Platform Administration (`admin.*`):** Host-aware admin portal for `SITE_ADMIN` and `SUPER_ADMIN` with platform overview metrics, PostgreSQL/Redis/worker health checks, ring-buffered logs, user suspension/restoration, team/project inspection, project archive/restore, stuck deployment cancellation, role updates (`SUPER_ADMIN`), and `PlatformAdminAudit` logging.
- **Explicitly Out of Scope / Not Active:**
  - **Per-Project Direct Sharing (`ProjectShare`):** Retired in favor of team-only collaboration (`PUT/DELETE /projects/:projectId/shares` return `410 PROJECT_SHARING_DISABLED`).
  - **Just-in-Time Admin Access Grants:** `AdministratorAccessGrant` and `AdministratorAccessAudit` exist in the database schema only, with no active routes or UI.
  - **Custom User Domains, PR Preview Deployments, and SSR/Full-Stack Runtimes:** Not implemented; delivery serves static sites on platform subdomains (`*.deployme.in` / `*.localhost`) and `/sites/:subdomain/*`.

---

# Chapter 2: Overall Description

## 2.1 Product Perspective / Environment Description

DeployMe operates as a `pnpm` monorepo divided into two applications (`app/` and `server/`) running as four coordinated runtime processes (launched together via `pnpm dev:all`):

1. **Frontend & BFF (`app/`, Next.js 16.4.6, port `3001`):** Serves the React 19 user interface, proxies authenticated requests and file uploads to the backend without exposing backend URLs or session tokens to browser JavaScript, and enforces hostname-based separation (`APP_ORIGIN` vs `ADMIN_ORIGIN`) in `app/src/proxy.ts` by rewriting `admin.*` requests to `/admin/*` and redirecting direct `/admin/*` visits on the main host.
2. **Backend API & Edge Delivery (`server/`, Express 5.3.0, port `3000`):** Exposes `/auth`, `/teams`, `/admin`, `/projects`, `/uploads` (and `/projects/uploads` alias), `/webhooks/github`, `/integrations/github`, `/health`, `/ready`, `/ready/deployments`, and static edge delivery (`*.deployme.in`, `*.localhost`, and `/sites/:subdomain/*`).
3. **Deployment Worker (`server/src/workers/deployment-worker.ts`):** Consumes BullMQ jobs from the `deployments` queue, claims deployments using `processingToken`, runs isolated Docker builds via `dockerode`, streams logs, samples memory/CPU usage, and publishes static artifacts and route manifests to Cloudflare R2.
4. **Outbox Dispatcher (`server/src/workers/outbox-dispatcher.ts`):** Polls every `2,000 ms` using `FOR UPDATE SKIP LOCKED` to dispatch `DeploymentOutbox` jobs to BullMQ, process `ProjectArchiveOutbox` tasks, recover stale builds, clean expired upload sessions/abandoned containers/temp directories, and reconcile orphaned R2 upload attempts.

PostgreSQL serves as the authoritative store for durable state and powers real-time SSE updates via `LISTEN/NOTIFY` (`deployme_project_activity`). Redis backs BullMQ queues, rate-limit counters, and worker heartbeats.

`[DIAGRAM PLACEHOLDER: Figure 2.1 — DeployMe System Architecture (source: diagrams/v2/exports/figure-2.1-system-architecture.png)]`

### 2.1.1 Hardware Interface / Hardware Specification

| Specification | For Development | For Deployment |
|---|---|---|
| Processor | Multi-core x64 CPU (e.g., Intel Core i5 / AMD Ryzen 5) with hardware virtualization enabled for Docker | Server CPU supporting Linux containers (isolated build containers capped at `1` vCPU via `BUILD_LIMITS.cpus`) |
| RAM | 8 GB / 16 GB RAM (to run Next.js, Express, PostgreSQL, Redis, and Docker Desktop) | 8 GB / 16 GB+ RAM (isolated build containers capped at `2 GB` RAM via `BUILD_LIMITS.memoryBytes`) |
| Hard Disk | 256 GB SSD (monorepo dependencies, local Docker images, and database storage) | SSD storage for OS, PostgreSQL, Redis, and temporary build/tarball staging (artifacts persisted in Cloudflare R2) |
| Other Hardware | Keyboard, Mouse, Monitor, Internet connection | Cloud/VPS server infrastructure with network connectivity to PostgreSQL, Redis, R2, GitHub, Google, and Resend |

### 2.1.2 Software Interface / Software Specification

| Software Component | For Development | For Deployment |
|---|---|---|
| Operating System | Windows 11 (Docker Desktop Linux Engine `//./pipe/dockerDesktopLinuxEngine`; local Windows build uses `next build --webpack`) | Linux Server (Docker socket `/var/run/docker.sock`) |
| Frontend Technology | Next.js `16.4.6`, React `19.3.0`, TypeScript `^5`, Tailwind CSS `4.3.3` | Next.js `16.4.6` production server (`next start --port 3001`) |
| Backend Technology | Node.js `>=22.15.0 <23`, Express `5.3.0`, TypeScript `7.0.2`, Prisma `7.10.0`, BullMQ `6.4.0`, `ioredis 6.0.0`, `dockerode 5.0.1`, `@aws-sdk/client-s3 3.1161.0`, `@octokit/app 16.1.4`, `Resend 6.34.1`, `Zod 4.6.7`, `Pino 10.4.0` | Compiled Node.js runtime (`dist/server.js`, `dist/workers/deployment-worker.js`, `dist/workers/outbox-dispatcher.js`) |
| Database | PostgreSQL `16+` and Redis `7+` | Managed/Production PostgreSQL, Redis, and Cloudflare R2 (S3-compatible object storage) |
| IDE / Editor | Visual Studio Code (with TypeScript, ESLint `9`, Prettier `3.9.10`, Prisma Studio) | Not applicable |
| Web Server | Next.js Dev Server (`:3001`) and Express API (`:3000`) | Reverse proxy (e.g., Nginx / Cloudflare) routing `app`, `admin.*`, `api`, and `*.deployme.in` |
| Browser | Google Chrome / Microsoft Edge / Mozilla Firefox | Supported modern browsers (supporting `HttpOnly` cookies, `EventSource` SSE, and Folder Upload APIs) |
| Third Party Tools | `pnpm 12.6.0`, Docker Desktop, Git, `tsx 4.23.15` | Docker Engine (`node` and `pnpm` build images), GitHub App & OAuth, Google OAuth, Resend Email API |

---

# Chapter 3: System Specific Requirements

## 3.1 Functional Requirements

Table 3.1 lists the implemented functional requirements (`FR1`–`FR15`) verified against the Express routers and Next.js application modules.

| RN | Description | Comments |
|---|---|---|
| FR1 | Users shall authenticate via passwordless 6-digit Email OTP (`POST /auth/request-otp`, `POST /auth/verify-otp`, and admin variants) delivered via Resend with attempt caps. | Authentication |
| FR2 | Users shall sign in via Google or GitHub OAuth 2.0 (`POST /auth/oauth/start`, `POST /auth/oauth/callback`) with state hash validation and primary verified email checks. | Social OAuth |
| FR3 | Authenticated users shall complete onboarding, update profile fields, inspect active sessions, revoke individual/all sessions, and log out (`GET /auth/me`, `PATCH /auth/onboarding`, `PATCH /auth/profile`, `GET/DELETE /auth/sessions`, `POST /auth/logout`). | Account & Sessions |
| FR4 | Users shall create teams, list teams, view/update/remove members under `OWNER`, `MANAGER`, and `MEMBER` roles, transfer ownership, leave teams (with last-owner guard), and delete teams (`/teams`). | Team RBAC |
| FR5 | Team owners/managers shall send email invitations and revoke pending invitations, while invitees shall accept or decline invitations (`/teams/:teamId/invitations`, `/teams/invitations/accept`, `/teams/invitations/decline`). | Team Invitations |
| FR6 | Users shall connect their GitHub account via GitHub App (`POST /integrations/github/connect`, `GET /integrations/github/callback`), browse installations/repositories, and inspect repository build settings (`POST /integrations/github/inspect`). | GitHub Integration |
| FR7 | Users shall import GitHub repositories (`POST /projects/import` with `Idempotency-Key`) or create upload-based personal/team projects (`POST /projects`, `POST /projects/teams/:teamId/projects`) with subdomain checks (`GET /projects/check-subdomain`). | Project Creation |
| FR8 | Users shall upload pre-built static websites via direct file/folder upload (`POST /uploads/initialize`, `POST /uploads/:uploadId/file`, `POST /uploads/:uploadId/finalize`, `POST /uploads/:uploadId/cancel`, `GET /uploads/:uploadId`) with client wrapper-root stripping and server SHA-256 verification. | Direct Upload |
| FR9 | Project owners and team managers/owners shall manage build settings, public build variables, and AES-256-GCM encrypted project secrets (`/projects/:projectId/settings`, `/public-build-variables`, `/secrets`). | Build Settings & Secrets |
| FR10 | The system shall trigger builds automatically from verified GitHub push webhooks (`POST /webhooks/github`), support manual redeploys (`POST /projects/:projectId/deployments`), and support rollback to prior artifacts (`POST /projects/:projectId/deployments/:deploymentId/rollback`). | Deployment Control |
| FR11 | The deployment worker shall clone/download GitHub tarballs, prepare offline npm/pnpm dependencies, execute builds in isolated `--network=none` Docker containers, collect CPU/memory metrics, and publish artifacts and `_routes` manifests to Cloudflare R2. | Isolated Builds |
| FR12 | Authorized users shall view deployment history, resource summaries, and live SSE logs (`/projects/:projectId/deployments`, `/activity`, `/activity/stream`). | Observability & Logs |
| FR13 | Visitors shall access published static sites over `*.deployme.in`, `*.localhost`, or `/sites/:subdomain/*` streamed from R2 with path traversal protection, clean `.html` URLs, optional SPA fallback, and `410` responses for archived projects. | Edge Delivery |
| FR14 | Authorized users shall archive and restore projects and inspect archived personal or team project lists (`POST /projects/:projectId/archive`, `POST /projects/:projectId/restore`). | Project Lifecycle |
| FR15 | Platform admins (`SITE_ADMIN`, `SUPER_ADMIN`) shall access the host-separated `admin.*` portal to inspect overview metrics, dependency health, logs, users, teams, and projects, suspend/restore users, archive/restore projects, and cancel stuck deployments; `SUPER_ADMIN` shall also modify platform roles and view `PlatformAdminAudit`. | Platform Administration |

## 3.2 Non-Functional Requirements

Table 3.2 specifies the security, isolation, reliability, and maintainability requirements implemented across the platform.

| RN | Description | Comments |
|---|---|---|
| NFR1 | The Next.js App Router UI shall present intuitive project dashboards, drag-and-drop upload feedback with unbuilt-source warnings, and real-time SSE log streaming. | Usability |
| NFR2 | Authentication shall enforce passwordless 6-digit HMAC-SHA256 OTPs (`10`-minute TTL, max `5` attempts) or verified OAuth 2.0, 256-bit opaque session tokens stored as SHA-256 hashes in `HttpOnly` `SameSite=Lax` cookies, `requireTrustedOrigin` CSRF checks, and Redis/memory-fallback rate limiters. | Authentication & CSRF Security |
| NFR3 | Project secrets and GitHub OAuth tokens shall be encrypted at rest using AES-256-GCM with Additional Authenticated Data (AAD); secret values shall only be injected into isolated build containers and shall be redacted from build logs. | Data Protection & Privacy |
| NFR4 | Untrusted GitHub repository builds shall run in Docker containers with `--network=none`, non-root UID `1000`, `2 GB` memory cap, `1` CPU cap, `256` PIDs cap, `10`-minute timeout, `5 MB` log cap, and `nosuid,nodev` tmpfs mounts. | Container Isolation |
| NFR5 | Direct uploads shall enforce max `1,000` files, `100 MB` aggregate size, `25 MB` per file, depth `16`, `2` concurrent sessions per user, `30`-minute TTL, and block executables/server scripts, `.env`, `.git`, and path traversals; `DeploymentQuotaLock` shall limit concurrent unfinished deployments to `5` per scope. | Quota & Abuse Prevention |
| NFR6 | Deployment dispatch and project archiving shall use PostgreSQL transactional outboxes (`DeploymentOutbox`, `ProjectArchiveOutbox`) with `FOR UPDATE SKIP LOCKED`, worker heartbeats, stale build recovery, and orphan R2/container/temp cleanup. | Reliability & Consistency |
| NFR7 | Both frontend and backend shall maintain strict TypeScript type checking, Zod schema/environment validation, Prisma migrations (`41` migrations), and separate unit and integration test suites. | Maintainability |

---

# Chapter 4: System Analysis

## 4.1 Use Case Diagrams

DeployMe models user and external-system interactions in compliance with OMG UML 2.5.1 notation. Primary human actors follow an inheritance hierarchy: **Unauthenticated Visitor** (accesses live static sites and starts login) → **Authenticated User** (manages profile/sessions, personal projects, GitHub connection, direct uploads, and teams) → **Team Member** (`MEMBER`) → **Team Manager / Owner** (`MANAGER` / `OWNER`). Platform operators are modeled separately as **Site Admin** (`SITE_ADMIN`) → **Super Admin** (`SUPER_ADMIN`). External integrations (**GitHub**, **Google OAuth**, **Resend**, and **Cloudflare R2**) act as secondary system actors; database tables and internal background workers are excluded as actors.

Figure 4.1 covers authentication (Email OTP and OAuth 2.0), GitHub App integration, and direct static uploads. Figure 4.2 covers project lifecycle management, isolated containerized builds, edge delivery, and team RBAC. Figure 4.3 covers platform administration and governance on the `admin.*` portal.

`[DIAGRAM PLACEHOLDER: Figure 4.1 — Use Case Diagram: Authentication, GitHub Integration, and Direct Static Upload (source: diagrams/v2/exports/figure-4.1-use-case-auth-github-upload.png)]`

`[DIAGRAM PLACEHOLDER: Figure 4.2 — Use Case Diagram: Projects, Containerized Builds, Edge Delivery, and Team RBAC (source: diagrams/v2/exports/figure-4.2-use-case-projects-builds-teams.png)]`

`[DIAGRAM PLACEHOLDER: Figure 4.3 — Use Case Diagram: Platform Administration and Governance Portal (source: diagrams/v2/exports/figure-4.3-use-case-admin-governance.png)]`

## 4.2 Activity Diagrams

Three multi-swimlane OMG UML 2.5.1 activity diagrams capture DeployMe’s core execution flows:

- **Figure 4.4 (Authentication Flow):** Details both the 6-digit Email OTP challenge (`OtpChallenge`) and Google/GitHub OAuth 2.0 login (`OAuthLoginChallenge`), including suspension checks, SHA-256 session token persistence, `Set-Cookie` BFF relay (`HttpOnly`, `SameSite=Lax`), and onboarding redirection.
- **Figure 4.5 (GitHub Deployment & Outbox Flow):** Traces repository import or HMAC-SHA256 push webhook verification, `DeploymentQuotaLock` validation, atomic creation of `Deployment` and `DeploymentOutbox`, outbox polling (`FOR UPDATE SKIP LOCKED`), BullMQ enqueueing, isolated `--network=none` Docker build with offline tarballs, R2 publication, and PostgreSQL `NOTIFY` SSE streaming.
- **Figure 4.6 (Direct Upload & Edge Delivery Flow):** Separates client/server static upload validation (`POST /uploads/initialize`, per-file streaming `POST /uploads/:uploadId/file` loop with SHA-256 checks, and `POST /uploads/:uploadId/finalize`) from edge request routing (path sanitization, `_routes` lookup, `410 Gone` check for archived sites, clean URL resolution, and optional SPA fallback).

`[DIAGRAM PLACEHOLDER: Figure 4.4 — Activity Diagram: Email OTP and Google/GitHub OAuth Authentication Flow (source: diagrams/v2/exports/figure-4.4-activity-authentication.png)]`

`[DIAGRAM PLACEHOLDER: Figure 4.5 — Activity Diagram: GitHub Deployment, Transactional Outbox, and Isolated Docker Build Flow (source: diagrams/v2/exports/figure-4.5-activity-github-deployment.png)]`

`[DIAGRAM PLACEHOLDER: Figure 4.6 — Activity Diagram: Direct Static Upload and Edge Static Delivery Flow (source: diagrams/v2/exports/figure-4.6-activity-upload-edge-delivery.png)]`

---

# Chapter 5: System Design

## 5.1 System Design

DeployMe uses PostgreSQL as its single source of truth for relational application state, managed via Prisma `7.10.0` (`server/prisma/schema.prisma`) across **26 models**, **12 PostgreSQL enums**, and **41 migration directories**.

Entity relationships distinguish **enforced foreign keys** (`@relation` with explicit `Cascade`, `Restrict`, or `SetNull` delete rules) from **logical references** (plain scalar IDs without `@relation` on `DeploymentOutbox`, `ArtifactUploadAttempt`, `PlatformAdminAudit.projectId`, and `AdministratorAccessGrant.projectId` so outbox, cleanup, and audit history survive parent deletion). The schema is documented across three Crow’s Foot Entity Relationship Diagrams:

`[DIAGRAM PLACEHOLDER: Figure 5.1 — Entity Relationship Diagram: 26-Model Domain Overview (source: diagrams/v2/exports/figure-5.1-erd-domain-overview.png)]`

`[DIAGRAM PLACEHOLDER: Figure 5.2 — Entity Relationship Diagram: Projects, Deployments, Outbox, GitHub, and Upload Sessions (source: diagrams/v2/exports/figure-5.2-erd-projects-deployments.png)]`

`[DIAGRAM PLACEHOLDER: Figure 5.3 — Entity Relationship Diagram: Identity, Sessions, Teams, and Platform Governance (source: diagrams/v2/exports/figure-5.3-erd-identity-teams-audit.png)]`

### 5.1.1 Data Dictionary

#### Table 5.1: PostgreSQL Enumerated Types (`12` Enums)

| Sr. No. | Enum Name | Allowed Values | Used By |
|---|---|---|---|
| 1 | `TeamInvitationStatus` | `PENDING`, `ACCEPTED`, `REVOKED`, `DECLINED` | `TeamInvitation.status` |
| 2 | `TeamRole` | `OWNER`, `MANAGER`, `MEMBER` | `TeamMembership.role`, `TeamInvitation.role` |
| 3 | `PlatformRole` | `SUPER_ADMIN`, `SITE_ADMIN`, `USER` | `User.platformRole`, `PlatformAdminAudit` |
| 4 | `DeploymentStatus` | `PENDING`, `QUEUED`, `BUILDING`, `READY`, `FAILED`, `CANCELLED` | `Deployment.status` |
| 5 | `AdministratorAccessScope` | `PROJECT_METADATA`, `PROJECT_PRIVATE_DATA`, `PROJECT_SECRETS`, `DEPLOYMENT_DETAILS` | `AdministratorAccessGrant.scope` (Schema Only) |
| 6 | `AdministratorAccessStatus` | `PENDING`, `APPROVED`, `DENIED`, `REVOKED`, `EXPIRED` | `AdministratorAccessGrant.status` (Schema Only) |
| 7 | `AdministratorAccessAuditAction` | `REQUESTED`, `APPROVED`, `DENIED`, `ACCESSED`, `REVOKED`, `EXPIRED` | `AdministratorAccessAudit.action` (Schema Only) |
| 8 | `ArtifactUploadAttemptStatus` | `UPLOADING`, `ADOPTED`, `CLEANUP_PENDING`, `CLEANED` | `ArtifactUploadAttempt.status` |
| 9 | `PlatformAdminAuditAction` | `USER_PLATFORM_ROLE_CHANGED`, `USER_SUSPENDED`, `USER_RESTORED`, `PROJECT_ARCHIVED_BY_ADMIN`, `PROJECT_RESTORED_BY_ADMIN`, `DEPLOYMENT_CANCELLED_BY_ADMIN` | `PlatformAdminAudit.action` |
| 10 | `ProjectSource` | `GITHUB`, `UPLOAD` | `Project.source` |
| 11 | `DeploymentSource` | `GITHUB`, `UPLOAD` | `Deployment.source` |
| 12 | `UploadSessionStatus` | `PENDING`, `UPLOADING`, `COMPLETED`, `FAILED`, `CANCELLED`, `EXPIRED` | `UploadSession.status` |

---

#### Table 5.2: `User`

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `Int` | `-` | Primary Key, Auto Increment | Unique numeric identifier for each platform user. |
| 2 | `username` | `String` | `-` | Not Null, Unique | Unique user handle used in dashboards and team attribution. |
| 3 | `name` | `String` | `-` | Not Null | User display name shown in UI, teams, and admin views. |
| 4 | `email` | `String` | `-` | Not Null, Unique | Normalized primary email address used for OTP and OAuth matching. |
| 5 | `platformRole` | `PlatformRole` | `-` | Not Null, Default `'USER'` | Platform-level privilege (`USER`, `SITE_ADMIN`, or `SUPER_ADMIN`). |
| 6 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the user account was created. |
| 7 | `onboardingCompletedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when initial user onboarding finished; null if pending. |
| 8 | `suspendedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when an administrator suspended the account; null if active. |
| 9 | `accountStateVersion` | `Int` | `-` | Not Null, Default `0` | Monotonic version counter incremented on role or suspension changes. |

#### Table 5.3: `GitHubConnection`

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the user’s GitHub connection record. |
| 2 | `userId` | `Int` | `-` | Not Null, Unique, Foreign Key → `User(id)` (`ON DELETE CASCADE`) | Owner user linked 1:1 to this GitHub connection. |
| 3 | `githubUserId` | `BigInt` | `-` | Not Null, Unique | Numeric GitHub account ID returned by GitHub OAuth. |
| 4 | `githubLogin` | `VarChar` | `255` | Not Null | GitHub username (`login`) displayed in integration settings. |
| 5 | `accessTokenEncrypted` | `String` | `-` | Not Null | AES-256-GCM encrypted GitHub OAuth access token. |
| 6 | `refreshTokenEncrypted` | `String` | `-` | Nullable | Optional AES-256-GCM encrypted GitHub refresh token. |
| 7 | `accessTokenExpiresAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Expiration timestamp of the stored GitHub access token. |
| 8 | `refreshTokenExpiresAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Expiration timestamp of the stored GitHub refresh token. |
| 9 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the GitHub connection was created. |
| 10 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the most recent token or profile refresh. |

#### Table 5.4: `GoogleConnection`

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the user’s Google OAuth link. |
| 2 | `userId` | `Int` | `-` | Not Null, Unique, Foreign Key → `User(id)` (`ON DELETE CASCADE`) | Owner user linked 1:1 to this Google account. |
| 3 | `googleSub` | `VarChar` | `255` | Not Null, Unique | Immutable Google OpenID Connect subject identifier (`sub`). |
| 4 | `googleEmail` | `VarChar` | `255` | Not Null | Verified Google account email recorded during OAuth callback. |
| 5 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the Google account was linked. |
| 6 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the last update to the Google link. |

#### Table 5.5: `OAuthLoginChallenge`

*Indexes: `(stateHash)`, `(expiresAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for an in-flight OAuth login challenge. |
| 2 | `provider` | `VarChar` | `50` | Not Null | OAuth provider identifier (`google` or `github`). |
| 3 | `stateHash` | `String` | `-` | Not Null, Unique | Cryptographic hash of the anti-CSRF OAuth `state` parameter. |
| 4 | `targetHost` | `VarChar` | `20` | Not Null, Default `'app'` | Target portal host (`app` or `admin`) for post-callback redirect. |
| 5 | `expiresAt` | `DateTime` | `-` | Not Null (`Timestamp(3)`) | Expiration timestamp after which the OAuth state is rejected. |
| 6 | `consumedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the state token was redeemed (prevents replay). |
| 7 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the OAuth login flow started. |

#### Table 5.6: `OtpChallenge`

*Indexes: `(email, createdAt)`, `(expiresAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for an issued Email OTP challenge. |
| 2 | `email` | `String` | `-` | Not Null | Normalized target email address receiving the 6-digit OTP. |
| 3 | `codeHash` | `String` | `-` | Not Null | HMAC-SHA256 hash of the 6-digit verification code. |
| 4 | `expiresAt` | `DateTime` | `-` | Not Null (`Timestamp(3)`) | Expiration timestamp (10 minutes from creation). |
| 5 | `attemptCount` | `Int` | `-` | Not Null, Default `0` | Number of failed verification attempts recorded against this challenge. |
| 6 | `consumedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the challenge was verified or superseded. |
| 7 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the OTP challenge was created. |

#### Table 5.7: `GitHubAuthorizationState`

*Indexes: `(sessionId)`, `(expiresAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for a GitHub App authorization state record. |
| 2 | `stateHash` | `String` | `-` | Not Null, Unique | SHA-256 hash of the OAuth state token bound to the user’s session. |
| 3 | `sessionId` | `String` | `-` | Not Null, Foreign Key → `Session(id)` (`ON DELETE CASCADE`) | Active session that initiated the GitHub connection flow. |
| 4 | `expiresAt` | `DateTime` | `-` | Not Null (`Timestamp(3)`) | Expiration timestamp for completing the GitHub callback. |
| 5 | `consumedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the state was consumed during callback processing. |
| 6 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the authorization state was created. |

#### Table 5.8: `Session`

*Indexes: `(userId, expiresAt)`, `(expiresAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the authenticated user session. |
| 2 | `userId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE CASCADE`) | User who owns this session. |
| 3 | `tokenHash` | `String` | `-` | Not Null, Unique | SHA-256 hash of the 256-bit opaque cookie token (raw token never stored). |
| 4 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the session was issued. |
| 5 | `expiresAt` | `DateTime` | `-` | Not Null (`Timestamp(3)`) | Session expiration timestamp. |
| 6 | `revokedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the user or system revoked the session; null if active. |

#### Table 5.9: `Team`

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the collaboration team. |
| 2 | `name` | `VarChar` | `100` | Not Null | Human-readable team display name. |
| 3 | `slug` | `VarChar` | `100` | Not Null, Unique | URL-safe unique team slug. |
| 4 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the team was created. |
| 5 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the latest team metadata update. |

#### Table 5.10: `TeamMembership`

*Unique Constraint: `(teamId, userId)`. Indexes: `(userId)`, `(teamId, role)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for a user’s membership in a team. |
| 2 | `teamId` | `String` | `-` | Not Null, Foreign Key → `Team(id)` (`ON DELETE CASCADE`) | Team to which the user belongs. |
| 3 | `userId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE CASCADE`) | User holding membership in the team. |
| 4 | `role` | `TeamRole` | `-` | Not Null, Default `'MEMBER'` | Team RBAC role (`OWNER`, `MANAGER`, or `MEMBER`). |
| 5 | `joinedAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the user joined the team. |

#### Table 5.11: `TeamInvitation`

*Indexes: `(teamId, email, status)`, `(email, status)`, `(expiresAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for a team invitation. |
| 2 | `teamId` | `String` | `-` | Not Null, Foreign Key → `Team(id)` (`ON DELETE CASCADE`) | Target team for the invitation. |
| 3 | `email` | `String` | `-` | Not Null | Invitee email address. |
| 4 | `role` | `TeamRole` | `-` | Not Null, Default `'MEMBER'` | Team role granted if the invitation is accepted. |
| 5 | `status` | `TeamInvitationStatus` | `-` | Not Null, Default `'PENDING'` | Lifecycle state (`PENDING`, `ACCEPTED`, `REVOKED`, or `DECLINED`). |
| 6 | `tokenHash` | `String` | `-` | Not Null, Unique | Hash of the invitation token emailed via Resend. |
| 7 | `invitedByUserId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE CASCADE`) | User who sent the invitation. |
| 8 | `acceptedByUserId` | `Int` | `-` | Nullable, Foreign Key → `User(id)` (`ON DELETE SET NULL`) | User who accepted the invitation, once redeemed. |
| 9 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the invitation was sent. |
| 10 | `expiresAt` | `DateTime` | `-` | Not Null (`Timestamp(3)`) | Expiration timestamp of the invitation token. |
| 11 | `acceptedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the invitation was accepted. |
| 12 | `revokedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when an owner/manager revoked the invitation. |
| 13 | `declinedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the invitee declined the invitation. |

#### Table 5.12: `Project`

*Unique Constraints: `(teamId, slug)`, `(ownerUserId, slug)`. Indexes: `(teamId, archivedAt)`, `(ownerUserId, archivedAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the deployed project. |
| 2 | `teamId` | `String` | `-` | Nullable, Foreign Key → `Team(id)` (`ON DELETE CASCADE`) | Owning team ID for team projects; null for personal projects. |
| 3 | `ownerUserId` | `Int` | `-` | Nullable, Foreign Key → `User(id)` (`ON DELETE RESTRICT`) | Owning user ID for personal projects; null for team projects. |
| 4 | `name` | `VarChar` | `100` | Not Null | Human-readable project name. |
| 5 | `slug` | `VarChar` | `100` | Not Null | URL-safe project slug unique within its owning user or team. |
| 6 | `rootDirectory` | `VarChar` | `255` | Not Null, Default `'.'` | Subdirectory within the repository where builds execute. |
| 7 | `installCommand` | `VarChar` | `500` | Not Null, Default `'npm ci'` | Dependency installation command executed inside the build container. |
| 8 | `buildCommand` | `VarChar` | `500` | Not Null, Default `'npm run build'` | Static site build command executed inside the build container. |
| 9 | `outputDirectory` | `VarChar` | `255` | Not Null, Default `'dist'` | Build output directory whose files are published to R2. |
| 10 | `spaFallback` | `Boolean` | `-` | Not Null, Default `false` | Enables falling back missing routes to `index.html` for client-side SPAs. |
| 11 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the project was created. |
| 12 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the latest project or settings modification. |
| 13 | `archivedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Soft-archive timestamp; archived projects disable delivery (`410`). |
| 14 | `source` | `ProjectSource` | `-` | Not Null, Default `'GITHUB'` | Project origin pipeline (`GITHUB` or `UPLOAD`). |
| 15 | `subdomain` | `VarChar` | `63` | Nullable, Unique | RFC 1123 subdomain assigned for edge static delivery. |
| 16 | `publicBuildVariables` | `Json` | `-` | Not Null, Default `'{}'` | Non-secret build-time environment variables injected into builds. |

#### Table 5.13: `ProjectArchiveOutbox`

*Index: `(processedAt, nextAttemptAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the project archive/restore outbox entry. |
| 2 | `projectId` | `String` | `-` | Not Null, Unique, Foreign Key → `Project(id)` (`ON DELETE CASCADE`) | Project whose R2 delivery route must be disabled or restored. |
| 3 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the outbox entry was created. |
| 4 | `processedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when R2 route synchronization succeeded. |
| 5 | `claimedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the outbox dispatcher claimed this row. |
| 6 | `claimToken` | `String` | `-` | Nullable | Unique worker claim token preventing concurrent duplicate processing. |
| 7 | `attempts` | `Int` | `-` | Not Null, Default `0` | Number of delivery-route sync attempts made so far. |
| 8 | `nextAttemptAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Earliest timestamp for the next retry attempt. |
| 9 | `lastError` | `Text` | `-` | Nullable | Last error message recorded if an R2 route update failed. |

#### Table 5.14: `Deployment`

*Indexes: `(projectId, createdAt)`, `(projectId, status, publishedAt)`, `(status, createdAt)`, `(status, processingStartedAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the deployment record. |
| 2 | `projectId` | `String` | `-` | Not Null, Foreign Key → `Project(id)` (`ON DELETE CASCADE`) | Parent project associated with this deployment. |
| 3 | `commitSha` | `VarChar` | `40` | Nullable | Git commit SHA built for GitHub deployments; null for direct uploads. |
| 4 | `source` | `DeploymentSource` | `-` | Not Null, Default `'GITHUB'` | Ingestion source (`GITHUB` or `UPLOAD`). |
| 5 | `status` | `DeploymentStatus` | `-` | Not Null, Default `'PENDING'` | Current lifecycle state (`PENDING`, `QUEUED`, `BUILDING`, `READY`, `FAILED`, `CANCELLED`). |
| 6 | `failureReason` | `VarChar` | `255` | Nullable | Sanitized error summary when status is `FAILED` or `CANCELLED`. |
| 7 | `processingToken` | `String` | `-` | Nullable | Unique lease token isolating the active build or upload attempt. |
| 8 | `processingStartedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when a worker claimed the deployment for processing. |
| 9 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the deployment was created. |
| 10 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the last deployment status or log update. |
| 11 | `artifactBucket` | `String` | `-` | Nullable | Cloudflare R2 bucket name holding the published static files. |
| 12 | `artifactPrefix` | `String` | `-` | Nullable | R2 object key prefix under which this deployment’s artifacts reside. |
| 13 | `publishedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the deployment became `READY` and live at the edge. |
| 14 | `buildSettings` | `Json` | `-` | Nullable | Snapshot of build commands, output directory, and public variables used. |
| 15 | `logText` | `Text` | `-` | Not Null, Default `""` | Redacted build log output persisted for viewing and SSE replay. |
| 16 | `logBytes` | `Int` | `-` | Not Null, Default `0` | Current byte length of `logText`. |
| 17 | `logTruncated` | `Boolean` | `-` | Not Null, Default `false` | Indicates whether logs exceeded the `5 MB` cap and were truncated. |
| 18 | `logUpdatedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp of the most recent log append. |
| 19 | `buildStartedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when isolated container execution started. |
| 20 | `buildFinishedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when isolated container execution finished. |
| 21 | `artifactFileCount` | `Int` | `-` | Nullable | Total number of static files published for this deployment. |
| 22 | `artifactSizeBytes` | `Int` | `-` | Nullable | Total byte size of published artifacts for this deployment. |
| 23 | `processingJobId` | `String` | `-` | Nullable | BullMQ job identifier assigned when dispatched. |
| 24 | `processingAttempt` | `Int` | `-` | Not Null, Default `0` | Current processing attempt counter for recovery tracking. |

#### Table 5.15: `DeploymentResourceUsage`

*Index: `(deploymentId, startedAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for a build container resource sample record. |
| 2 | `deploymentId` | `String` | `-` | Not Null, Foreign Key → `Deployment(id)` (`ON DELETE CASCADE`) | Deployment whose build container was measured. |
| 3 | `processingToken` | `String` | `-` | Not Null, Unique | Processing token tying telemetry strictly to one execution attempt. |
| 4 | `executionNumber` | `Int` | `-` | Not Null | Sequential execution attempt number for the deployment. |
| 5 | `startedAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when resource polling began. |
| 6 | `finishedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when resource polling ended. |
| 7 | `lastSampleAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp of the most recent Docker stats sample. |
| 8 | `cpuTimeMs` | `Float` | `-` | Nullable | Total measured container CPU time in milliseconds. |
| 9 | `peakObservedMemoryBytes` | `Float` | `-` | Nullable | Peak observed container RAM usage in bytes during the build. |
| 10 | `sampleCount` | `Int` | `-` | Not Null, Default `0` | Number of container stat samples collected. |
| 11 | `collectionCompleted` | `Boolean` | `-` | Not Null, Default `false` | Marks whether final container resource collection completed cleanly. |

#### Table 5.16: `DeploymentOutbox`

*Indexes: `(processedAt, createdAt)`, `(claimedAt, processedAt, createdAt)`, `(deploymentId)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the transactional outbox event. |
| 2 | `deploymentId` | `String` | `-` | Not Null | Logical reference to `Deployment(id)` (omits `@relation` so outbox records stay independent). |
| 3 | `eventType` | `VarChar` | `100` | Not Null | Outbox event name (e.g., deployment dispatch or routing update). |
| 4 | `payload` | `Json` | `-` | Not Null | Serialized event payload consumed by the outbox dispatcher. |
| 5 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the outbox row was written inside the transaction. |
| 6 | `processedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the dispatcher successfully processed the event. |
| 7 | `claimedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when a dispatcher poll claimed this row. |
| 8 | `claimToken` | `String` | `-` | Nullable | Unique claim identifier held during dispatch. |
| 9 | `attempts` | `Int` | `-` | Not Null, Default `0` | Number of dispatch attempts executed. |
| 10 | `lastError` | `String` | `-` | Nullable | Last error encountered if BullMQ or route dispatch failed. |

#### Table 5.17: `ProjectSecret`

*Unique Constraint: `(projectId, name)`. Index: `(projectId)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the encrypted project secret. |
| 2 | `projectId` | `String` | `-` | Not Null, Foreign Key → `Project(id)` (`ON DELETE CASCADE`) | Project that owns this environment secret. |
| 3 | `name` | `VarChar` | `255` | Not Null | Environment variable key (unique per project). |
| 4 | `valueCiphertext` | `String` | `-` | Not Null | AES-256-GCM encrypted envelope (`v1.<iv>.<tag>.<ciphertext>`) bound to project AAD. |
| 5 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the secret was created. |
| 6 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp when the secret value was last rotated. |

#### Table 5.18: `AdministratorAccessGrant` *(Schema Only — No Active Routes/UI)*

*Indexes: `(administratorUserId, status, expiresAt)`, `(requesterUserId, requestedAt)`, `(projectId, status)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for a just-in-time admin access grant. |
| 2 | `requesterUserId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE RESTRICT`) | User requesting elevated administrative inspection access. |
| 3 | `approverUserId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE RESTRICT`) | User designated to approve or deny the grant. |
| 4 | `administratorUserId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE RESTRICT`) | Administrator receiving temporary access if approved. |
| 5 | `projectId` | `String` | `-` | Nullable | Logical reference to `Project(id)` scoped by the grant. |
| 6 | `reason` | `VarChar` | `1000` | Not Null | Justification text recorded for the access request. |
| 7 | `scope` | `AdministratorAccessScope` | `-` | Not Null | Requested data scope (`PROJECT_METADATA`, `PROJECT_PRIVATE_DATA`, `PROJECT_SECRETS`, or `DEPLOYMENT_DETAILS`). |
| 8 | `status` | `AdministratorAccessStatus` | `-` | Not Null, Default `'PENDING'` | Grant state (`PENDING`, `APPROVED`, `DENIED`, `REVOKED`, or `EXPIRED`). |
| 9 | `requestedAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when access was requested. |
| 10 | `approvedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the grant was approved. |
| 11 | `expiresAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Expiration timestamp for temporary access. |
| 12 | `revokedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the grant was revoked early. |

#### Table 5.19: `AdministratorAccessAudit` *(Schema Only — No Active Routes/UI)*

*Indexes: `(grantId, createdAt)`, `(actorUserId, createdAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for an access grant audit event. |
| 2 | `grantId` | `String` | `-` | Not Null, Foreign Key → `AdministratorAccessGrant(id)` (`ON DELETE RESTRICT`) | Parent grant associated with this audit event. |
| 3 | `actorUserId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE RESTRICT`) | User who performed the audited grant action. |
| 4 | `action` | `AdministratorAccessAuditAction` | `-` | Not Null | Audited event type (`REQUESTED`, `APPROVED`, `DENIED`, `ACCESSED`, `REVOKED`, `EXPIRED`). |
| 5 | `details` | `Json` | `-` | Nullable | Structured metadata describing the audited event. |
| 6 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the audit record was appended. |

#### Table 5.20: `GitHubAppInstallation`

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique internal identifier for a GitHub App installation. |
| 2 | `installationId` | `BigInt` | `-` | Not Null, Unique | GitHub-assigned numeric installation ID used by `@octokit/app`. |
| 3 | `accountLogin` | `VarChar` | `255` | Not Null | GitHub user or organization login where the app is installed. |
| 4 | `accountType` | `VarChar` | `50` | Not Null | GitHub account type (`User` or `Organization`). |
| 5 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the installation was recorded. |
| 6 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the last installation metadata sync. |

#### Table 5.21: `GitRepository`

*Indexes: `(installationRecordId)`, `(owner, name)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for the linked GitHub repository record. |
| 2 | `projectId` | `String` | `-` | Not Null, Unique, Foreign Key → `Project(id)` (`ON DELETE CASCADE`) | Project linked 1:1 to this GitHub repository. |
| 3 | `installationRecordId` | `String` | `-` | Not Null, Foreign Key → `GitHubAppInstallation(id)` (`ON DELETE RESTRICT`) | GitHub App installation providing repository access. |
| 4 | `providerRepositoryId` | `BigInt` | `-` | Not Null, Unique | Numeric GitHub repository ID used for webhook matching. |
| 5 | `owner` | `VarChar` | `255` | Not Null | GitHub repository owner (`user` or `org`). |
| 6 | `name` | `VarChar` | `255` | Not Null | GitHub repository name. |
| 7 | `defaultBranch` | `VarChar` | `255` | Not Null | Repository’s default branch reported by GitHub. |
| 8 | `productionBranch` | `VarChar` | `255` | Not Null, Default `'main'` | Branch whose push webhooks trigger automated deployments. |
| 9 | `connectedAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the repository was connected to the project. |
| 10 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the last branch or repository metadata update. |

#### Table 5.22: `GitHubWebhookDelivery`

*Index: `(status, receivedAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique internal identifier for a received GitHub webhook delivery. |
| 2 | `deliveryId` | `VarChar` | `255` | Not Null, Unique | GitHub `X-GitHub-Delivery` UUID used for idempotent deduplication. |
| 3 | `event` | `VarChar` | `100` | Not Null | GitHub `X-GitHub-Event` header value (e.g., `push`). |
| 4 | `receivedAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the webhook payload arrived. |
| 5 | `processedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when webhook processing finished. |
| 6 | `status` | `VarChar` | `50` | Not Null, Default `'RECEIVED'` | Delivery processing status (`RECEIVED`, processed, ignored, or failed). |
| 7 | `error` | `String` | `-` | Nullable | Error details if webhook verification or handling failed. |

#### Table 5.23: `ProjectImportRequest`

*Unique Constraint: `(userId, idempotencyKey)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for an idempotent project import record. |
| 2 | `userId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE CASCADE`) | User who submitted the `POST /projects/import` request. |
| 3 | `idempotencyKey` | `VarChar` | `128` | Not Null | Client-supplied `Idempotency-Key` header preventing duplicate imports. |
| 4 | `requestHash` | `VarChar` | `64` | Not Null | SHA-256 hash of the import payload to detect conflicting retries. |
| 5 | `projectId` | `String` | `-` | Not Null, Unique, Foreign Key → `Project(id)` (`ON DELETE RESTRICT`) | Created project returned on idempotent replay. |
| 6 | `deploymentId` | `String` | `-` | Not Null, Unique, Foreign Key → `Deployment(id)` (`ON DELETE RESTRICT`) | Initial deployment created alongside the imported project. |
| 7 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the import request was recorded. |

#### Table 5.24: `DeploymentQuotaLock`

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `scopeKey` | `VarChar` | `160` | Primary Key | Lock row key (`personal:<userId>` or `team:<teamId>`) serialized via `SELECT ... FOR UPDATE`. |
| 2 | `revision` | `BigInt` | `-` | Not Null, Default `0` | Monotonic lock revision incremented when checking the `5` unfinished deployment cap. |

#### Table 5.25: `ArtifactUploadAttempt`

*Unique Constraints: `(deploymentId, processingToken)`, `(artifactBucket, artifactPrefix)`. Indexes: `(status, cleanupAfter)`, `(status, claimedAt)`, `(projectId)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for a tracked R2 artifact upload attempt. |
| 2 | `deploymentId` | `String` | `-` | Not Null | Logical reference to `Deployment(id)` (retained for orphan R2 cleanup). |
| 3 | `projectId` | `String` | `-` | Not Null | Logical reference to `Project(id)` for cleanup indexing. |
| 4 | `processingToken` | `String` | `-` | Not Null | Worker or upload session token owning this R2 prefix. |
| 5 | `artifactBucket` | `String` | `-` | Not Null | Target Cloudflare R2 bucket name. |
| 6 | `artifactPrefix` | `String` | `-` | Not Null | Target R2 key prefix for uploaded objects. |
| 7 | `status` | `ArtifactUploadAttemptStatus` | `-` | Not Null, Default `'UPLOADING'` | Lifecycle state (`UPLOADING`, `ADOPTED`, `CLEANUP_PENDING`, or `CLEANED`). |
| 8 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when artifact upload tracking began. |
| 9 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the last status or cleanup update. |
| 10 | `adoptedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the deployment finalized and adopted the R2 objects. |
| 11 | `cleanupAfter` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Scheduled timestamp after which un-adopted objects may be deleted. |
| 12 | `cleanedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when orphaned R2 objects were deleted. |
| 13 | `claimToken` | `String` | `-` | Nullable | Worker claim token for cleanup execution. |
| 14 | `claimedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when cleanup was claimed. |
| 15 | `cleanupAttempts` | `Int` | `-` | Not Null, Default `0` | Number of R2 cleanup attempts made. |
| 16 | `lastError` | `Text` | `-` | Nullable | Last error encountered during R2 object cleanup. |

#### Table 5.26: `PlatformAdminAudit`

*Indexes: `(createdAt, id)`, `(actorUserId, createdAt, id)`, `(targetUserId, createdAt, id)`, `(projectId, createdAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for an immutable platform admin audit entry. |
| 2 | `actorUserId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE RESTRICT`) | Administrator who performed the action. |
| 3 | `targetUserId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE RESTRICT`) | Affected user (or project owner for project/deployment actions). |
| 4 | `actorPlatformRole` | `PlatformRole` | `-` | Not Null | Acting administrator’s platform role at the time of the action. |
| 5 | `action` | `PlatformAdminAuditAction` | `-` | Not Null | Governance action (`USER_PLATFORM_ROLE_CHANGED`, `USER_SUSPENDED`, `USER_RESTORED`, `PROJECT_ARCHIVED_BY_ADMIN`, `PROJECT_RESTORED_BY_ADMIN`, `DEPLOYMENT_CANCELLED_BY_ADMIN`). |
| 6 | `reason` | `VarChar` | `1000` | Not Null | Mandatory administrative justification recorded with the action. |
| 7 | `previousRole` | `PlatformRole` | `-` | Nullable | Prior platform role on role-change events. |
| 8 | `nextRole` | `PlatformRole` | `-` | Nullable | New platform role on role-change events. |
| 9 | `projectId` | `VarChar` | `128` | Nullable | Logical reference to `Project(id)` on project/deployment actions. |
| 10 | `details` | `Json` | `-` | Nullable | Additional contextual metadata (e.g., client IP or deployment ID). |
| 11 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when the audit entry was written. |
| 12 | `previousSuspendedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | User’s `suspendedAt` value prior to a status change. |
| 13 | `nextSuspendedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | User’s `suspendedAt` value after a status change. |

#### Table 5.27: `UploadSession`

*Indexes: `(userId, status)`, `(projectId, status)`, `(status, expiresAt)`.*

| Sr. No. | Field Name | Data Type | Size | Constraints | Description |
|---|---|---|---|---|---|
| 1 | `id` | `String` | `-` | Primary Key, CUID | Unique identifier for a direct static-site upload session. |
| 2 | `projectId` | `String` | `-` | Not Null, Foreign Key → `Project(id)` (`ON DELETE CASCADE`) | Target upload-based project receiving the files. |
| 3 | `deploymentId` | `String` | `-` | Not Null, Unique, Foreign Key → `Deployment(id)` (`ON DELETE CASCADE`) | Pending deployment created 1:1 for this upload session. |
| 4 | `userId` | `Int` | `-` | Not Null, Foreign Key → `User(id)` (`ON DELETE CASCADE`) | Authenticated user performing the upload. |
| 5 | `processingToken` | `String` | `-` | Not Null, Unique | Upload session token isolating uploaded R2 keys. |
| 6 | `status` | `UploadSessionStatus` | `-` | Not Null, Default `'PENDING'` | Upload state (`PENDING`, `UPLOADING`, `COMPLETED`, `FAILED`, `CANCELLED`, or `EXPIRED`). |
| 7 | `expectedFiles` | `Int` | `-` | Not Null | Declared number of files (`<= 1,000`) to be uploaded. |
| 8 | `expectedBytes` | `BigInt` | `-` | Not Null | Declared aggregate byte size (`<= 100 MB`) across all files. |
| 9 | `uploadedFiles` | `Int` | `-` | Not Null, Default `0` | Count of files uploaded and verified so far. |
| 10 | `uploadedBytes` | `BigInt` | `-` | Not Null, Default `0` | Aggregate bytes uploaded and verified so far. |
| 11 | `fileManifest` | `Json` | `-` | Nullable | Expected and verified relative paths, sizes, and SHA-256 digests. |
| 12 | `clientRootPath` | `VarChar` | `255` | Nullable | Detected wrapper folder name stripped on the client (if any). |
| 13 | `createdAt` | `DateTime` | `-` | Not Null, Default `NOW()` (`Timestamp(3)`) | Timestamp when `/uploads/initialize` created the session. |
| 14 | `updatedAt` | `DateTime` | `-` | Not Null, `@updatedAt` (`Timestamp(3)`) | Timestamp of the last file transfer or state transition. |
| 15 | `expiresAt` | `DateTime` | `-` | Not Null (`Timestamp(3)`) | Expiration timestamp (`30` minutes from initialization). |
| 16 | `completedAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when `/uploads/:uploadId/finalize` succeeded. |
| 17 | `cancelledAt` | `DateTime` | `-` | Nullable (`Timestamp(3)`) | Timestamp when the user cancelled the upload session. |

---

# Chapter 6: System Implementation

## 6.1 Screenshots

All screenshots below were captured from the running local DeployMe Next.js 16 frontend (`http://localhost:3001` and `http://admin.localhost:3001`) connected to the Express 5 API (`127.0.0.1:3000`) and PostgreSQL. *(Note: `/projects/[projectId]/access` intentionally renders a team-collaboration migration notice because `ProjectShare` is retired.)*

1. `[SCREENSHOT PLACEHOLDER: Figure 6.1 — Public Landing Page (http://localhost:3001/) featuring hero navigation and interactive deployment simulator]`
2. `[SCREENSHOT PLACEHOLDER: Figure 6.2 — Authentication Portal (/login) offering Google OAuth, GitHub OAuth, and passwordless Email OTP sign-in]`
3. `[SCREENSHOT PLACEHOLDER: Figure 6.3 — User Workspace Overview (/dashboard) displaying project count, live deployments ribbon, GitHub link, and project cards]`
4. `[SCREENSHOT PLACEHOLDER: Figure 6.4 — New Project — Import from GitHub (/new) showing connected GitHub App accounts and repository selection]`
5. `[SCREENSHOT PLACEHOLDER: Figure 6.5 — New Project — Upload Files (/new?source=upload) showing folder/file dropzone, workspace selector, subdomain input, and SPA fallback toggle]`
6. `[SCREENSHOT PLACEHOLDER: Figure 6.6 — Project Activity & Deployments (/projects/[projectId]) displaying commit metadata, READY status, build duration, Rollback, and Redeploy controls]`
7. `[SCREENSHOT PLACEHOLDER: Figure 6.7 — Project Settings & Subdomain Configuration (/projects/[projectId]/settings) for managing assigned *.deployme.in subdomains and build parameters]`
8. `[SCREENSHOT PLACEHOLDER: Figure 6.8 — Team Workspace (/teams/[teamId]) showing OWNER role badge, team project cards with live subdomain links, and member management navigation]`
9. `[SCREENSHOT PLACEHOLDER: Figure 6.9 — Account Settings (/settings) for profile management, linked integrations, and active browser session control]`
10. `[SCREENSHOT PLACEHOLDER: Figure 6.10 — Platform Administration Overview (http://admin.localhost:3001/dashboard) presenting live user, team, project, and deployment lifecycle metrics]`
11. `[SCREENSHOT PLACEHOLDER: Figure 6.11 — Platform Users Directory (http://admin.localhost:3001/users) with search, role display, suspension controls, and SUPER_ADMIN role mutation]`
12. `[SCREENSHOT PLACEHOLDER: Figure 6.12 — Platform Projects Directory (http://admin.localhost:3001/projects) listing cross-tenant projects, owners, and latest deployment outcomes]`
13. `[SCREENSHOT PLACEHOLDER: Figure 6.13 — Operational Status & Dependency Readiness (http://admin.localhost:3001/health) showing live Database, Redis, and Worker presence checks]`

---

# Chapter 7: Testing

## 7.1 Test cases

DeployMe includes `14` backend unit test files (`server/test/unit/`), `5` frontend unit test files (`app/test/unit/`), and `32` Docker-backed backend integration test files (`server/test/integration/` requiring `compose.test.yml`).

`pnpm test` was executed across both packages (`2026-12-06`): `DeployMeServer` passed **81/81 unit tests across 26 suites** (`0` failed, `0` skipped) and `deployme-app` passed **18/18 unit tests** (`0` failed, `0` skipped), yielding **99/99 unit tests passed**. *(The `32` Docker-backed integration suites in `server/test/integration/` require `compose.test.yml` and were not included in this unit test run.)*

| Sr. No. | Input Field | Input Value | Output Value | Expected Output | Result |
|---|---|---|---|---|---|
| 1. | Subdomain (`suggestedSubdomain` / `SUBDOMAIN_PATTERN`) | `"My App 2026!"` | Valid normalized (`"my-app-2026"`) | Valid RFC 1123 subdomain <= `63` chars | Pass |
| | | `"a".repeat(80)` | Truncated (`63` chars) | Truncated cleanly to `63` chars | Pass |
| | | `"-invalid-"` | Invalid | Rejected by RFC 1123 hostname pattern | Pass |
| 2. | Direct Upload Files (`inspectFiles` / `upload-validation`) | `dist/index.html`, `dist/app.js` | Valid (`index.html`, `app.js`) | Enclosing `dist/` wrapper stripped; accepted | Pass |
| | | `app.js` (missing `index.html`) | Invalid | Rejected due to missing root `index.html` | Pass |
| | | `deploy.sh`, `malware.exe` | Invalid | Rejected (blocked executable file extension) | Pass |
| | | `package.json`, `src/App.tsx` | Warning | Unbuilt source code warning displayed | Pass |
| 3. | Email OTP (`otp` service) | `"  Alice@Example.com "` | `"alice@example.com"` | Whitespace trimmed and lowercased | Pass |
| | | Valid 6-digit code + secret | `true` | Verified against HMAC-SHA256 hash | Pass |
| | | Wrong code (`"999999"`) | `false` | Rejected by `verifyOtpCode` | Pass |
| 4. | OAuth Verification (`oauth-login` service) | Google profile (`email_verified: true`) | Accepted profile | Authenticated email accepted | Pass |
| | | Google profile (`email_verified: false`) | `OAuthError` | Unverified email rejected | Pass |
| 5. | Team Permissions (`permissions` / `project-authorization`) | `OWNER` or `MANAGER` role | `canManage: true`, `canDeploy: true` | Permitted to deploy and manage project | Pass |
| | | `MEMBER` role | `canView: true`, `canDeploy: false` | Read-only access; deployment denied | Pass |
| | | Demote/remove sole `OWNER` | `isLastOwner: true` | Action blocked to preserve team ownership | Pass |
| 6. | Project Secrets (`project-secret-encryption`) | Valid key + plaintext secret | `v1.<iv>.<tag>.<ciphertext>` | AES-256-GCM encrypted & decrypted with AAD | Pass |
| | | Secret present in build log output | Redacted string | Secret masked before storing log text | Pass |
| 7. | Edge Static Delivery (`serveStaticDeliveryAsset`) | `"/../.env"` | Rejected | Path traversal blocked | Pass |
| | | Archived project subdomain | `410 Gone` | Archived site delivery disabled | Pass |

---

# Chapter 8: Future Enhancement

1. **Custom Domain Support & Automated TLS:** Extend edge delivery beyond platform subdomains (`*.deployme.in`) to support custom user domains with automated DNS verification and TLS certificate provisioning.
2. **Just-in-Time Administrator Access Grants:** Implement API routes and admin/owner approval UI on top of the existing `AdministratorAccessGrant` and `AdministratorAccessAudit` schema models for time-bounded, audited support access.
3. **Pull Request Preview Deployments:** Expand GitHub webhook handling beyond production branch pushes to build and publish isolated preview URLs per pull request.
4. **Server-Side Rendered (SSR) & Full-Stack Runtimes:** Extend the isolated build and routing layer to support dynamic server workloads alongside static artifacts.
5. **Per-Team Storage & Build Quotas:** Add configurable artifact retention policies, storage limits, and team-level build concurrency quotas.

---

# Chapter 9: Conclusion

DeployMe successfully implements an end-to-end, multi-tenant static-site deployment platform using a `pnpm` monorepo combining Next.js `16.4.6` (React `19.3.0`, Tailwind CSS `4.3.3`) and Express `5.3.0` backed by PostgreSQL (`Prisma 7.10.0` with `26` models, `12` enums, and `41` migrations), Redis, BullMQ, Docker, and Cloudflare R2.

Through passwordless OTP and OAuth 2.0 authentication, team-scoped RBAC (`OWNER`, `MANAGER`, `MEMBER`), network-disabled container builds with AES-256-GCM encrypted secrets, validated direct static uploads, transactional outbox recovery, SSE log streaming, edge static delivery, and a host-separated Admin Portal, the system satisfies its core security, reliability, and usability objectives.

---

# Chapter 10: Bibliography

1. Next.js Documentation (v16). Available at: https://nextjs.org/docs `[Accessed: Month Year]`
2. React Documentation (v19). Available at: https://react.dev `[Accessed: Month Year]`
3. Express.js API Reference (v5). Available at: https://expressjs.com `[Accessed: Month Year]`
4. Prisma ORM Documentation (v7) & PostgreSQL Documentation. Available at: https://www.prisma.io/docs and https://www.postgresql.org/docs/ `[Accessed: Month Year]`
5. Redis & BullMQ Documentation. Available at: https://redis.io/docs/ and https://docs.bullmq.io/ `[Accessed: Month Year]`
6. Docker Engine & Dockerode Documentation. Available at: https://docs.docker.com/ `[Accessed: Month Year]`
7. Cloudflare R2 & AWS SDK for JavaScript v3 (`@aws-sdk/client-s3`). Available at: https://developers.cloudflare.com/r2/ `[Accessed: Month Year]`
8. GitHub Apps & Webhooks Documentation (`@octokit/app`). Available at: https://docs.github.com/en/apps `[Accessed: Month Year]`
9. Google OAuth 2.0 & Resend Email API Documentation. Available at: https://developers.google.com/identity/protocols/oauth2 and https://resend.com/docs `[Accessed: Month Year]`
10. Zod & Pino Documentation. Available at: https://zod.dev and https://getpino.io `[Accessed: Month Year]`
11. NIST SP 800-38D (AES-GCM) & OMG UML 2.5.1 Specification. Available at: https://csrc.nist.gov/publications/detail/sp/800-38d/final and https://www.omg.org/spec/UML/2.5.1/ `[Accessed: Month Year]`

---

## Typing Instructions Checklist

| Rule | Requirement |
|---|---|
| Font Face | `Times New Roman` |
| Chapter Heading Font Size | `18` |
| Main Heading Font Size | `16` (Bold) |
| Sub Heading Font Size | `14` |
| Sub-to-Sub and Whole Document Font Size | `12` |
| Line and Paragraph Spacing | `1.5` (`Before - 0`, `After - 0`) |
| Page Layout Margins | `Normal` |
| Page Layout Size | `A4` |
| Header | Must include **Project Title** |
| Footer | Must include **Group Members Enrolment Nos. and Page Nos.** |
| Unnumbered Pages | **Title Page, Certificate, Acknowledgement, and Abstract must NOT include Page No.** |
| Bullets & Tables | Choice of readable style; Acknowledgement body = no bold/paragraph formatting; Abstract body = all *italic* |
