<div align="center">

<a id="top"></a>

<img src="./app/src/app/icon.svg" alt="DeployMe Logo" width="84" height="84" />

<h1>DeployMe</h1>

<p>
  <strong>Static-Site Deployment Platform with GitHub Ingestion, Zero-Config Uploads, Isolated Docker Builds &amp; Subdomain Edge Delivery</strong>
</p>

<p>
  DeployMe delivers a modern Vercel/Netlify-style workflow for hosting static websites and prebuilt frontend applications — supporting automated GitHub App push deployments, browser drag-and-drop folder uploads, sandboxed container builds, real-time SSE deployment logs, team RBAC, and platform administration.
</p>

<p>
  <a href="https://github.com/EzAkshat/deployme/actions/workflows/ci.yml">
    <img src="https://github.com/EzAkshat/deployme/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
  </a>
  <img src="https://img.shields.io/badge/Node.js-%3E%3D22.15_%3C23-339933?logo=nodedotjs&logoColor=white" alt="Node.js 22" />
  <img src="https://img.shields.io/badge/pnpm-12.6.0-F69220?logo=pnpm&logoColor=white" alt="pnpm 12.6.0" />
  <img src="https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16.4.6" />
  <img src="https://img.shields.io/badge/Express-5.3-000000?logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/Prisma-7.10-2D3748?logo=prisma&logoColor=white" alt="Prisma 7" />
  <img src="https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 17" />
  <img src="https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white" alt="Redis 7" />
</p>

<p>
  <a href="#project-overview">Overview</a> •
  <a href="#key-features">Features</a> •
  <a href="#architecture-overview">Architecture</a> •
  <a href="#installation-and-setup">Quick Start</a> •
  <a href="#environment-variables">Environment</a> •
  <a href="#api-overview">API</a> •
  <a href="#troubleshooting">Troubleshooting</a> •
  <a href="#roadmap">Roadmap</a>
</p>

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Diagrams and Visual Inventory](#diagrams-and-visual-inventory)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Application Workflows](#application-workflows)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running and Scripts](#running-and-scripts)
- [API Overview](#api-overview)
- [Authentication and Authorization](#authentication-and-authorization)
- [Database Overview](#database-overview)
- [Security Considerations](#security-considerations)
- [Testing and CI](#testing-and-ci)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)
- [Contact and Support](#contact-and-support)

---

## Project Overview

**DeployMe** is a full-stack pnpm monorepo combining a **Next.js 16** web console and BFF proxy (`app/`) with an **Express 5** control-plane API, **BullMQ** build worker, **Transactional Outbox** dispatcher, and **edge static asset server** (`server/`).

### What Problem It Solves

- **Unified static hosting workflow:** Developers can deploy either directly from connected GitHub repositories (with automatic push webhooks and container builds) or by uploading prebuilt static folders (`dist/`, `build/`, `out/`, or static HTML) without configuring Git at all.
- **Reproducible, untrusted build isolation:** Repository builds execute inside non-root, network-disabled, read-only, resource-capped Docker containers using offline-prepared dependency tarballs.
- **Self-hostable multi-tenancy:** Personal workspaces, role-based teams, encrypted project secrets, instant immutable deployment rollbacks, and a dedicated host-isolated platform admin portal live inside one deployable stack.

### Scope Boundary

DeployMe is built specifically for **static websites and client-rendered/static frontend builds** (`index.html` + static assets served from Cloudflare R2). It does not run arbitrary user-supplied backend servers or custom SSR runtimes.

---

## Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>GitHub App Integration &amp; Auto-Builds</h3>
      <ul>
        <li>Connect repositories via GitHub App OAuth installation &amp; inspection endpoints.</li>
        <li>Inspect branches, package managers (<code>npm</code> / <code>pnpm</code>), frameworks, and output directories automatically.</li>
        <li>HMAC-SHA256 webhook verification triggers queued push deployments with transactional idempotency.</li>
        <li>Supports manual redeploys, rebuilds from saved commits, and instant rollbacks across artifacts.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>Zero-Config Upload &amp; Deploy</h3>
      <ul>
        <li>Browser drag-and-drop folder/file uploads without requiring GitHub.</li>
        <li>Presigned direct R2 upload flow plus chunked backend proxy uploads for seamless local/CORS operation.</li>
        <li>Smart wrapper-folder unwrapping around root <code>index.html</code> and early source-file warnings (<code>.tsx</code>, <code>package.json</code>).</li>
        <li>Default limits: up to <strong>1,000 files</strong>, <strong>100 MB</strong> total, <strong>25 MB</strong>/file, depth <strong>16</strong>, and <strong>2</strong> concurrent uploads/user.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Sandboxed Docker Build Pipeline</h3>
      <ul>
        <li>Builds run inside non-root Docker containers with no network access, read-only rootfs, dropped capabilities, <strong>2 GiB RAM</strong>, <strong>1 CPU</strong>, <strong>256 PIDs</strong>, <strong>10-minute</strong> timeout, and <strong>5 MiB</strong> log cap.</li>
        <li>Host-side source cloning and offline dependency tarball preparation keep credentials out of build containers.</li>
        <li>Live build and activity updates delivered over Server-Sent Events (SSE) backed by PostgreSQL <code>LISTEN</code>/<code>NOTIFY</code>.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>Edge Delivery, Teams &amp; Governance</h3>
      <ul>
        <li>Serves live sites at <code>&lt;subdomain&gt;.&lt;DEPLOY_DOMAIN&gt;</code> (and <code>/sites/:subdomain/*</code>) directly from Cloudflare R2 with clean URLs and optional SPA fallback.</li>
        <li>Team collaboration with email-token invitations and role-derived permissions (<code>OWNER</code>, <code>MANAGER</code>, <code>MEMBER</code>).</li>
        <li>AES-256-GCM encrypted project environment secrets injected only during isolated builds.</li>
        <li>Dedicated admin portal (<code>admin.localhost</code>) with account suspension, project archival, audit logs, and ring-buffered system logs.</li>
      </ul>
    </td>
  </tr>
</table>

### Implementation Status Matrix

| Capability | Status | Details |
|---|---|---|
| Email OTP, GitHub OAuth &amp; Google OAuth Auth | Implemented | 6-digit OTP via Resend, OAuth 2.0 login, host-scoped `HttpOnly` sessions |
| GitHub App Repo Import, Webhooks &amp; Builds | Implemented | Installation listing, inspection, push webhooks, rebuilds, rollback |
| Direct Folder/File Upload &amp; Deploy | Implemented | Presigned R2 &amp; proxy upload sessions, path/extension sanitization |
| Team Collaboration &amp; Project RBAC | Implemented | Team invitations (`accept`/`decline`/`revoke`), role-derived project permissions |
| Subdomain Static Edge Delivery | Implemented | Wildcard subdomain router + `/sites/:subdomain` fallback from R2 |
| Platform Admin Portal &amp; Audit Trails | Implemented | User status/roles, project archive/restore, deployment cancel, `/logs`, `/audit` |
| Production Deployment Templates | Templates Ready | Example `Caddy`, `Nginx`, `systemd`, and `.env` templates under `server/deploy/` and `app/deploy/` |
| Admin Access Grant Approval Workflow | Schema-Only / Planned | `AdministratorAccessGrant` &amp; `AdministratorAccessAudit` tables exist in Prisma schema (`schema.prisma`), with no active runtime routes yet |

---

## Diagrams and Visual Inventory

Existing architecture and database diagrams maintained in [`diagrams/exports/`](./diagrams/exports):

<table>
  <tr>
    <td width="50%" align="center">
      <strong>System Architecture (Figure 2.1)</strong><br/><br/>
      <a href="./diagrams/exports/figure-2.1-system-architecture.png">
        <img src="./diagrams/exports/figure-2.1-system-architecture.png" alt="DeployMe System Architecture Diagram" width="100%" />
      </a>
    </td>
    <td width="50%" align="center">
      <strong>ERD Domain Overview (Figure 5.1)</strong><br/><br/>
      <a href="./diagrams/exports/figure-5.1-erd-domain-overview.png">
        <img src="./diagrams/exports/figure-5.1-erd-domain-overview.png" alt="DeployMe Entity Relationship Diagram Overview" width="100%" />
      </a>
    </td>
  </tr>
</table>

<details>
<summary><strong>Browse All 10 Exported Architecture, UML &amp; ERD Diagrams</strong></summary>

| Diagram | Description | Export |
|---|---|---|
| Figure 2.1 | System Architecture | [`figure-2.1-system-architecture.png`](./diagrams/exports/figure-2.1-system-architecture.png) |
| Figure 4.1 | Use Case: Auth, GitHub &amp; Upload | [`figure-4.1-use-case-auth-github-upload.png`](./diagrams/exports/figure-4.1-use-case-auth-github-upload.png) |
| Figure 4.2 | Use Case: Projects, Builds &amp; Teams | [`figure-4.2-use-case-projects-builds-teams.png`](./diagrams/exports/figure-4.2-use-case-projects-builds-teams.png) |
| Figure 4.3 | Use Case: Admin Governance | [`figure-4.3-use-case-admin-governance.png`](./diagrams/exports/figure-4.3-use-case-admin-governance.png) |
| Figure 4.4 | Activity: Authentication Flow | [`figure-4.4-activity-authentication.png`](./diagrams/exports/figure-4.4-activity-authentication.png) |
| Figure 4.5 | Activity: GitHub Deployment Flow | [`figure-4.5-activity-github-deployment.png`](./diagrams/exports/figure-4.5-activity-github-deployment.png) |
| Figure 4.6 | Activity: Upload &amp; Edge Delivery Flow | [`figure-4.6-activity-upload-edge-delivery.png`](./diagrams/exports/figure-4.6-activity-upload-edge-delivery.png) |
| Figure 5.1 | ERD: Domain Overview | [`figure-5.1-erd-domain-overview.png`](./diagrams/exports/figure-5.1-erd-domain-overview.png) |
| Figure 5.2 | ERD: Projects &amp; Deployments | [`figure-5.2-erd-projects-deployments.png`](./diagrams/exports/figure-5.2-erd-projects-deployments.png) |
| Figure 5.3 | ERD: Identity, Teams &amp; Audit | [`figure-5.3-erd-identity-teams-audit.png`](./diagrams/exports/figure-5.3-erd-identity-teams-audit.png) |

> Editable `.drawio` source files for all figures reside in [`diagrams/`](./diagrams).
>
> **Screenshots Note:** Application UI screenshots and interactive GIF walkthroughs are not yet committed to the repository.

</details>

---

## Technology Stack

| Layer | Technologies | Role in DeployMe |
|---|---|---|
| **Frontend (`app/`)** | Next.js `16.4.6`, React `19.3.0`, TypeScript `^5`, Tailwind CSS `4.3.3` | App Router UI, BFF API/upload proxy routes, host-aware user/admin routing (`src/proxy.ts`) |
| **Backend API (`server/`)** | Node.js `>=22.15.0 <23`, Express `^5.3.0`, TypeScript `^7.0.2`, Zod `^4.6.7`, Pino `^10.4.0` | REST &amp; SSE API, input validation, CORS &amp; origin enforcement, edge static serving |
| **Database &amp; ORM** | PostgreSQL `17`, Prisma `7.10.0` (`@prisma/adapter-pg`, `pg` `^8.23.1`) | Relational persistence (26 models), migrations, `LISTEN`/`NOTIFY` live activity streams |
| **Queue &amp; Cache** | Redis `7`, BullMQ `^6.4.0`, `ioredis` `^6.0.0` | Reliable deployment job queue, worker heartbeats, shared rate limiting, admin log sync |
| **Build Sandbox &amp; Storage** | Docker (`dockerode` `^5.0.1`), Cloudflare R2 (`@aws-sdk/client-s3`), `yauzl`, `tar-stream`, `yaml` | Isolated repository build execution, artifact extraction, S3/R2 storage &amp; edge delivery |
| **Integrations &amp; Email** | Octokit App (`@octokit/app` `^16.1.4`), Resend (`resend` `^6.34.1`), GitHub &amp; Google OAuth 2.0 | Repo installation &amp; commit fetching, webhook verification, transactional OTP &amp; team invite emails |
| **Testing &amp; Tooling** | Node.js built-in test runner (`node --test`), `supertest`, ESLint `9`, `tsx`, `concurrently` | Unit &amp; PostgreSQL/Redis integration tests, typechecking, linting, monorepo dev orchestration |

---

## Architecture Overview

DeployMe separates user-facing web traffic, synchronous control-plane API operations, transactional event dispatch, and untrusted build execution into dedicated runtime processes backed by PostgreSQL, Redis, Docker, and Cloudflare R2.

```mermaid
flowchart LR
    User["Developer / Browser"] -->|"HTTPS / Cookie"| Next["Next.js 16 App & BFF Proxy (:3001)"]
    Visitor["Site Visitor"] -->|"*.deployme.in / /sites/*"| Edge["Edge Static Delivery (Express)"]
    GitHub["GitHub App & Webhooks"] -->|"HMAC-SHA256 POST /webhooks/github"| API["Express 5 Control Plane (:3000)"]

    Next -->|"Proxied API & SSE"| API
    API -->|"Prisma 7 + LISTEN/NOTIFY"| PG[("PostgreSQL 17")]
    API -->|"Presigned URLs / Asset Streams"| R2[("Cloudflare R2")]
    API -->|"Rate Limit / Worker Presence"| Redis[("Redis 7")]

    PG -->|"DeploymentOutbox"| Outbox["Outbox Dispatcher"]
    Outbox -->|"Enqueue Build Job"| BullMQ["BullMQ Queue (Redis)"]
    BullMQ -->|"Claim Job"| Worker["Deployment Worker"]
    Worker -->|"Non-root / --network=none"| Docker["Isolated Build Container"]
    Worker -->|"Upload Built Artifacts"| R2
    Edge -->|"Fetch Active Route & Objects"| R2
```

### Runtime Components

| Process / Component | Source Entry | Primary Responsibilities |
|---|---|---|
| **Frontend Web App** | `app/src/app/**`, `app/src/proxy.ts` | Serves user dashboard (`localhost:3001`) and admin portal (`admin.localhost:3001`); proxies cookies and multipart/upload streams to Express. |
| **Express API Server** | `server/src/server.ts`, `server/src/app.ts` | Auth, OAuth, teams, projects, secrets, upload orchestration, SSE activity streams, GitHub webhooks, admin actions, and edge static delivery. |
| **Outbox Dispatcher** | `server/src/workers/outbox-dispatcher.ts` | Polls `DeploymentOutbox` rows and reliably enqueues jobs onto BullMQ, preventing lost builds between DB commits and Redis. |
| **Deployment Worker** | `server/src/workers/deployment-worker.ts` | Claims BullMQ jobs, downloads GitHub commit tarballs, runs offline dependency prep, launches isolated Docker builds, publishes to R2, and updates active deployment routes. |

---

## Application Workflows

<details>
<summary><strong>Workflow 1: GitHub Import &amp; Automated Push Deployment</strong></summary>

```mermaid
sequenceDiagram
    actor Dev as Developer
    participant App as Next.js App
    participant API as Express API
    participant DB as PostgreSQL
    participant Outbox as Outbox Dispatcher
    participant Worker as Deployment Worker
    participant Docker as Build Container
    participant R2 as Cloudflare R2

    Dev->>API: GitHub Push Webhook / Trigger Deploy
    API->>DB: Create Deployment (QUEUED) + DeploymentOutbox
    Outbox->>Worker: Enqueue Job via BullMQ (Redis)
    Worker->>DB: Mark BUILDING + stream log notifications
    Worker->>Worker: Download tarball & prepare offline deps
    Worker->>Docker: Run build (network=none, read-only, capped)
    Docker-->>Worker: Exit code + output artifact bundle
    Worker->>R2: Upload immutable artifact files + delivery route
    Worker->>DB: Promote Deployment -> READY (project activeDeploymentId)
    App-->>Dev: Live SSE status & build logs updated
```

</details>

<details>
<summary><strong>Workflow 2: Direct Upload &amp; Deploy (Zero-Git Static Publishing)</strong></summary>

```mermaid
flowchart TD
    A["Select folder / files in browser"] --> B["Client collects relative paths & SHA-256 checksums"]
    B --> C["POST /projects/uploads or /uploads (Validate manifest, extensions, depth <= 16, index.html)"]
    C --> D["Create UploadSession + Deployment (UPLOADING)"]
    D --> E{"Upload Transport"}
    E -->|"Direct Mode"| F["Browser PUT to presigned R2 URL"]
    E -->|"Proxy Mode"| G["Browser PUT via /api/uploads/:id/files/:fileId -> Express -> R2"]
    F --> H["POST /uploads/:id/complete-file"]
    G --> H
    H --> I["POST /uploads/:id/finalize"]
    I --> J["Publish delivery route manifest -> Deployment READY"]
    J --> K["Live on https://&lt;subdomain&gt;.&lt;DEPLOY_DOMAIN&gt;"]
```

</details>

---

## Project Structure

```text
deployme/
├── package.json                    # Monorepo root scripts (dev, dev:all, build, test, db:*)
├── pnpm-workspace.yaml             # pnpm workspace packages: server, app
├── pnpm-lock.yaml                  # Unified workspace lockfile
├── .github/workflows/ci.yml        # GitHub Actions CI (Postgres 17 + Redis 7 services)
├── docs/
│   └── API.md                      # API endpoint documentation
├── diagrams/
│   ├── *.drawio                    # Editable UML, Activity & ERD source files
│   └── exports/                    # Rendered PNG diagrams embedded in docs/reports
├── server/                         # Express 5 API, Prisma 7 ORM, BullMQ & Outbox workers
│   ├── prisma/
│   │   ├── schema.prisma           # 26-model PostgreSQL schema
│   │   └── migrations/             # Prisma migrations
│   ├── docker/
│   │   └── pnpm-build.Dockerfile   # Pinned non-root Node + pnpm 12.18.0 build image
│   ├── deploy/                     # Production reference templates (Caddy, Nginx, systemd, env)
│   ├── scripts/
│   │   └── test-runner.mjs         # Isolated test runner enforcing .env.test safety
│   ├── src/
│   │   ├── config/                 # Zod env validation, upload limits, R2/Redis/Prisma clients
│   │   ├── middleware/             # Session auth, admin guard, origin CSRF, rate limiters
│   │   ├── routes/                 # auth, teams, projects, uploads, project-activity, github, admin
│   │   ├── services/               # Build runner, OAuth, OTP, encryption, R2, edge delivery, audit
│   │   ├── workers/                # deployment-worker.ts, outbox-dispatcher.ts
│   │   └── scripts/                # admin:bootstrap & diagnostic check-* scripts
│   ├── test/
│   │   ├── unit/                   # 14 unit test files (no DB/Docker required)
│   │   └── integration/            # 32 HTTP/service/worker integration suites
│   ├── compose.test.yml            # Isolated Postgres 17 (:55432) & Redis 7 (:56379) for tests
│   ├── .env.example                # Backend local development template
│   └── .env.test.example           # Backend automated test environment template
└── app/                            # Next.js 16 frontend (React 19, Tailwind CSS 4)
    ├── deploy/
    │   └── frontend.env.example    # Frontend production environment template
    ├── src/
    │   ├── app/
    │   │   ├── (app)/              # User dashboard, projects, teams, settings & admin portal
    │   │   ├── (auth)/             # Login, onboarding, register
    │   │   ├── api/                # BFF proxy routes for cookies, JSON & file uploads
    │   │   └── integrations/       # GitHub App callback & error pages
    │   ├── features/               # Domain UI modules (admin, auth, deployments, projects, teams, upload)
    │   ├── components/             # Shared UI layout & components
    │   ├── lib/                    # BFF clients, request-site helpers, SEO & domain utilities
    │   └── proxy.ts                # Hostname router separating user app and admin portal
    ├── test/unit/                  # 5 frontend unit test files
    └── .env.example                # Frontend local development template
```

---

## Prerequisites

| Requirement | Supported Version / Notes |
|---|---|
| **Node.js** | `>=22.15.0 <23` (enforced by `engines` in [`server/package.json`](./server/package.json); CI uses `22.15.0`) |
| **pnpm** | `12.6.0` (enable via `corepack enable` or `npm i -g pnpm@12.6.0`) |
| **PostgreSQL** | `16+` (`17-alpine` recommended; dev expects port `5432`, tests expect `55432`) |
| **Redis** | `7+` (`7-alpine` recommended; required for BullMQ queue, deployment worker, outbox dispatcher, and rate limiters) |
| **Docker** | Required for isolated GitHub repository builds and for running [`server/compose.test.yml`](./server/compose.test.yml) integration tests |
| **OS Notes** | Tested on Linux (Ubuntu CI) and Windows. On Windows, use `next build --webpack` when producing production Next.js builds (see [Running and Scripts](#running-and-scripts)). |

---

## Installation and Setup

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/EzAkshat/deployme.git
cd deployme
pnpm install --frozen-lockfile
```

### 2. Configure Environment Files

Create local environment files from the committed templates (all `.env`, `.env.local`, and `.env.test` files are gitignored):

<details>
<summary><strong>Copy Commands for macOS / Linux (Bash) &amp; Windows (PowerShell)</strong></summary>

**macOS / Linux (Bash):**

```bash
cp server/.env.example server/.env
cp app/.env.example app/.env.local
```

**Windows (PowerShell):**

```powershell
Copy-Item server\.env.example server\.env
Copy-Item app\.env.example app\.env.local
```

</details>

Generate fresh 64-hex-character (32-byte) encryption keys and at-least-32-character secrets for `server/.env`:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Minimum values required in `server/.env` to start locally outside tests:
- `DATABASE_URL` (e.g. `postgresql://postgres:postgres@localhost:5432/deployme`)
- `REDIS_URL` (e.g. `redis://localhost:6379`)
- `OTP_SECRET` (min 32 characters)
- `PROJECT_SECRET_ENCRYPTION_KEY` (64 hex chars; or legacy fallback `ENCRYPTION_KEY`)
- `FRONTEND_ORIGIN` (`http://localhost:3001`) and `ADMIN_ORIGIN` (`http://admin.localhost:3001`)

Review `app/.env.local` (template defaults work out of the box locally):

```dotenv
BACKEND_URL=http://localhost:3000
APP_ORIGIN=http://localhost:3001
ADMIN_ORIGIN=http://admin.localhost:3001
```

### 3. Start PostgreSQL &amp; Redis Containers

If PostgreSQL and Redis are not already running locally on ports `5432` and `6379`, start persistent Docker containers matching `server/.env.example`:

```bash
# PostgreSQL 17
docker run -d --name deployme-postgres -p 5432:5432 \
  -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=deployme \
  -v deployme_pg_data:/var/lib/postgresql/data --restart unless-stopped postgres:17-alpine

# Redis 7 (required for BullMQ, deployment worker, outbox dispatcher, and rate limiting)
docker run -d --name deployme-redis -p 6379:6379 --restart unless-stopped redis:7-alpine
```

Verify both containers are ready:

```bash
docker ps
docker exec deployme-postgres pg_isready -U postgres -d deployme
docker exec deployme-redis redis-cli ping   # Expected: PONG
```

> Existing stopped containers can be restarted with `docker start deployme-postgres deployme-redis`. Do not confuse these with [`server/compose.test.yml`](./server/compose.test.yml), which binds test-only containers to ports `55432` and `56379`.

### 4. Generate Prisma Client &amp; Run Migrations

`server/src/generated/prisma` is generated locally and ignored by Git, so generate it before starting services or running typechecks:

```bash
pnpm db:generate
pnpm db:migrate
```

### 5. Build Worker Docker Images (Required for GitHub Repository Builds)

Skip this step only if you never execute repository builds (for example, running only Upload &amp; Deploy or unit tests). Each worker host needs the pinned Node base image and custom `pnpm` build image built locally:

```bash
# 1. Pull the pinned Node base image used by npm builds and as base for pnpm
docker pull node@sha256:4b150b48b4116e2a22f2c39cc27025fbf4f153e2078fd3b14d159fdb5c7279da

# 2. Build the isolated non-root pnpm 12.18.0 build image
docker build -f server/docker/pnpm-build.Dockerfile -t deployme-pnpm-build:12.18.0 server

# 3. Copy the exact image ID (sha256:...) into PNPM_BUILD_IMAGE inside server/.env
docker image inspect deployme-pnpm-build:12.18.0 --format '{{.Id}}'
```

### 6. Start the Stack

Start the API (`:3000`) + Frontend (`:3001`):

```bash
pnpm dev
```

Or launch all four development processes (**API + Web App + Deployment Worker + Outbox Dispatcher**):

```bash
pnpm dev:all
```

Access locally:
- **User Web Application:** `http://localhost:3001`
- **Admin Portal:** `http://admin.localhost:3001` *(map `127.0.0.1 admin.localhost` in your system hosts file if `.localhost` subdomains do not auto-resolve)*
- **API Health &amp; Readiness:** `http://localhost:3000/health`, `http://localhost:3000/ready`, `http://localhost:3000/ready/deployments`

### 7. Optional: Bootstrap Initial Super Admin

1. Sign in once at `http://localhost:3001` and complete onboarding.
2. Promote that account to `SUPER_ADMIN`:
   ```bash
   pnpm --filter DeployMeServer admin:bootstrap your-email@example.com "Initial local super admin setup"
   ```
3. Sign in on `http://admin.localhost:3001`.

---

## Environment Variables

All backend environment variables are validated at startup via Zod in [`server/src/config/env.ts`](./server/src/config/env.ts). Never commit `.env`, `.env.local`, or real secrets.

### Core Backend Configuration (`server/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | Optional | `development` | `development`, `test`, or `production` |
| `PORT` | Optional | `3000` | Express HTTP port (`1`–`65535`) |
| `API_HOST` | Optional | `127.0.0.1` | Bind IPv4/IPv6 address |
| `TRUST_LOCAL_PROXY` | Optional | `false` | Set `true` locally when Next.js proxies loopback cookies |
| `DATABASE_URL` | Required | — | PostgreSQL connection URI |
| `REALTIME_DATABASE_URL` | Optional | — | Direct non-pooled Postgres URI for `LISTEN`/`NOTIFY` SSE updates |
| `REDIS_URL` | Optional | `redis://127.0.0.1:6379` | Redis URI for BullMQ, heartbeats, rate limits &amp; log streaming |
| `OTP_SECRET` | Required (non-test) | — | OTP hashing secret (minimum 32 characters) |
| `PROJECT_SECRET_ENCRYPTION_KEY` | Required (non-test)* | — | 64-hex-char AES-256-GCM key (*or fallback `ENCRYPTION_KEY`) |
| `ENCRYPTION_KEY` | Fallback | — | Legacy 64-hex-char encryption key used if `PROJECT_SECRET_ENCRYPTION_KEY` is unset |
| `GITHUB_TOKEN_ENCRYPTION_KEY` | Optional | — | 64-hex-char key encrypting stored GitHub OAuth tokens |
| `FRONTEND_ORIGIN` | Required in prod | — | Exact allowed user app origin (e.g. `http://localhost:3001`) |
| `ADMIN_ORIGIN` | Required in prod | — | Exact allowed admin portal origin (e.g. `http://admin.localhost:3001`) |
| `DEPLOY_DOMAIN` | Optional | `deployme.in` | Wildcard hostname root for edge static delivery (`*.DEPLOY_DOMAIN`) |

<details>
<summary><strong>Integrations, Docker, R2 Storage &amp; Upload Limit Overrides (`server/.env`)</strong></summary>

| Variable | Required | Default / Pairing Rule | Description |
|---|---|---|---|
| `RESEND_API_KEY` | Optional | Paired with `RESEND_FROM` | Resend API key for OTP and invitation emails |
| `RESEND_FROM` | Optional | Paired with `RESEND_API_KEY` | Verified sender email address |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | Optional | Both needed for GitHub SSO | GitHub OAuth login credentials |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Optional | Both needed for Google SSO | Google OAuth login credentials (aliases `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` also accepted) |
| `GITHUB_APP_ID` / `GITHUB_APP_PRIVATE_KEY` | Optional | Paired together | GitHub App ID and PEM private key |
| `GITHUB_WEBHOOK_SECRET` | Optional | Min 32 characters | Secret validating `POST /webhooks/github` HMAC signatures |
| `GITHUB_INSTALLATION_ID` | Optional | Positive integer | Default/fallback GitHub installation ID |
| `GITHUB_APP_CLIENT_ID` / `SECRET` / `CALLBACK_URL` | Optional | All 3 required if any is set | GitHub App user-authorization flow credentials |
| `R2_BUCKET_NAME` / `R2_ENDPOINT` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | Required for uploads/artifacts | — | Cloudflare R2 / S3-compatible bucket settings |
| `PNPM_BUILD_IMAGE` | Required for pnpm repo builds | `sha256:[a-f0-9]{64}` | Exact local Docker image ID of `deployme-pnpm-build:12.18.0` |
| `DOCKER_HOST` / `DOCKER_SOCKET_PATH` | Optional | Auto-detected | Docker daemon socket path (`//./pipe/docker_engine` on Windows) |
| `DEPLOYME_MAX_UPLOAD_TOTAL_BYTES` | Optional | `104857600` (100 MB) | Max total bytes per upload session |
| `DEPLOYME_MAX_UPLOAD_FILE_BYTES` | Optional | `26214400` (25 MB) | Max single-file size in upload session |
| `DEPLOYME_MAX_UPLOAD_FILE_COUNT` | Optional | `1000` | Max files per upload session |
| `DEPLOYME_MAX_CONCURRENT_UPLOADS` | Optional | `2` | Max active upload sessions per user |
| `DEPLOYME_UPLOAD_SESSION_TTL_MS` | Optional | `1800000` (30 min) | Upload session expiry duration |
| `DEPLOYME_UPLOAD_TRANSFER_TIMEOUT_MS` | Optional | `60000` (60 sec) | Stream inactivity timeout |

</details>

### Frontend Configuration (`app/.env.local`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `BACKEND_URL` | Required (in build/SSR) | `http://127.0.0.1:3000` (fallback in some BFF routes) | Express API base URL called server-side by Next.js |
| `APP_ORIGIN` | Required in `next build` | — | Canonical user portal origin (e.g. `http://localhost:3001`) |
| `ADMIN_ORIGIN` | Required in `next build` | — | Canonical admin portal origin (e.g. `http://admin.localhost:3001`) |
| `NEXT_PUBLIC_APP_URL` | Optional | Derived from `APP_ORIGIN` | Public URL for `sitemap.xml`, `robots.txt`, and Open Graph metadata |
| `NEXT_PUBLIC_DEPLOY_DOMAIN` | Optional | `deployme.in` | Public site subdomain suffix displayed in UI |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional | — | Optional Search Console meta verification tag |

---

## Running and Scripts

### Root Monorepo Commands

| Command | Description |
|---|---|
| `pnpm dev` | Starts Express API (`:3000`) and Next.js Web App (`:3001`) concurrently |
| `pnpm dev:all` | Starts API, Web App, Deployment Worker, and Outbox Dispatcher concurrently |
| `pnpm dev:api` | Starts only the Express API dev server |
| `pnpm dev:app` | Starts only the Next.js frontend dev server |
| `pnpm worker:deployment` | Runs the BullMQ deployment build worker (`dev:worker` is an alias) |
| `pnpm dev:outbox` | Runs the transactional outbox dispatcher from source |
| `pnpm build` | Compiles `DeployMeServer` (`tsc`) and builds `deployme-app` (`next build`) |
| `pnpm typecheck` | Type-checks both `server` and `app` |
| `pnpm typecheck:test` | Type-checks backend unit and integration test suites |
| `pnpm lint` | Runs backend `tsc --noEmit` and frontend ESLint |
| `pnpm test` | Runs backend unit tests and frontend unit tests |
| `pnpm db:generate` | Generates Prisma Client into `server/src/generated/prisma` |
| `pnpm db:migrate` | Runs Prisma development migrations (`prisma migrate dev`) |
| `pnpm db:studio` | Opens Prisma Studio UI at `http://localhost:5555` |

> **Windows Build Tip:** Next.js default Turbopack builds can encounter a PostCSS child-process IPC panic on Windows. Use the Webpack build flag (also used in CI):
> ```bash
> pnpm --filter deployme-app exec next build --webpack
> ```

<details>
<summary><strong>Backend Production &amp; Diagnostic Commands (`server/`)</strong></summary>

| Command | Description |
|---|---|
| `pnpm --filter DeployMeServer start` | Starts compiled Express API (`dist/server.js`) |
| `pnpm --filter DeployMeServer start:deployment` | Starts compiled deployment worker |
| `pnpm --filter DeployMeServer start:outbox` | Starts compiled outbox dispatcher |
| `pnpm --filter DeployMeServer admin:bootstrap <email> "<reason>"` | Promotes an existing onboarded user to `SUPER_ADMIN` |
| `pnpm --filter DeployMeServer test:services:up` | Starts isolated Postgres 17 &amp; Redis 7 test containers |
| `pnpm --filter DeployMeServer test:services:stop` | Stops isolated test containers |

Diagnostic utilities in `server/src/scripts/` include `check-r2.ts`, `check-build-container.ts`, `check-pnpm-build.ts`, `check-deployment-routing.ts`, `check-artifact-publisher.ts`, `check-artifact-orphans.ts`, `check-source-transfer.ts`, and `migrate-project-secrets.ts`.

</details>

---

## API Overview

The Express API binds to `http://127.0.0.1:3000` locally and uses host-scoped `HttpOnly` session cookies (`deployme_session`). Every state-changing endpoint (`POST`, `PUT`, `PATCH`, `DELETE`) enforces `requireTrustedOrigin` against `FRONTEND_ORIGIN` / `ADMIN_ORIGIN` (except GitHub's HMAC-signed `/webhooks/github`), returning JSON `{ error: { message } }` on failures.

| Route Prefix | Module | Capabilities |
|---|---|---|
| `/`, `/health`, `/ready`, `/ready/deployments` | `app.ts` | API metadata, liveness, Postgres readiness, and DB + Redis + worker heartbeat readiness |
| `/sites/:subdomain` &amp; `*.DEPLOY_DOMAIN` | `app.ts` | Static edge asset delivery from R2 |
| `/auth/*` | `auth.ts` | Email OTP (`/request-otp`, `/verify-otp`, `/admin/verify-otp`), GitHub/Google OAuth (`/oauth/start`, `/oauth/callback`), profile, onboarding, logout, and session management |
| `/teams/*` | `teams.ts` | Team creation/listing, token-hashed invitations (`accept`/`decline`/`revoke`), role updates, ownership transfer, leaving, deletion |
| `/projects/*` | `projects.ts` | Subdomain availability, personal &amp; team projects, GitHub import idempotency, deployments, build logs, rebuild/rollback, encrypted secrets CRUD, archive/restore *(note: `/shares` is retired with `410 PROJECT_SHARING_DISABLED`)* |
| `/projects/*` (`activity`) | `project-activity.ts` | Paginated activity feed (`GET /:projectId/activity`) and live Postgres `LISTEN`/`NOTIFY` SSE stream (`GET /:projectId/activity/stream`) |
| `/uploads/*` &amp; `/projects/uploads/*` | `uploads.ts` | Upload session initialization, file transfer proxy, completion tracking, finalization into live deployments |
| `/integrations/github/*` | `github-integration.ts` | GitHub App OAuth connection, installations, repository browsing, and repo config inspection |
| `/webhooks/github` | `github-webhooks.ts` | Signed GitHub App webhook ingestion triggering push deployments |
| `/admin/*` | `admin.ts` | `SITE_ADMIN`/`SUPER_ADMIN` overview, user status/role moderation, project &amp; team inspection, archive/restore, deployment cancel, `/logs`, `/audit`, `/health` |

> Full endpoint schemas live in [`docs/API.md`](./docs/API.md). **Doc Drift Note:** Verify against [`server/src/app.ts`](./server/src/app.ts) and [`server/src/routes/`](./server/src/routes) when integrating — `docs/API.md` still references legacy paths such as `/github/*` (mounted at `/integrations/github/*`), `POST /admin/users/:userId/suspend` (now `PATCH /admin/users/:userId/status`), and `POST /auth/sessions/revoke-others` (now `DELETE /auth/sessions`).

---

## Authentication and Authorization

### Authentication Methods

1. **Passwordless Email OTP:** Generates a 6-digit code hashed with HMAC-SHA256 (`OTP_SECRET`), stored in `OtpChallenge` (max 5 incorrect guesses, expires automatically, enforced atomically for single use), and emailed via Resend.
2. **Social OAuth 2.0:** GitHub and Google OAuth login (`POST /auth/oauth/start`, `POST /auth/oauth/callback`) validates PKCE/state tokens and target portal host (`app` vs `admin`).
3. **Sessions:** Opaque random session tokens stored as SHA-256 digests (`UserSession`) with a 30-day lifetime and per-session or all-other revocation.

### Role &amp; Permission Model

| Scope | Role | Permissions |
|---|---|---|
| **Platform** | `USER` | Standard personal/team project access on user portal |
| **Platform** | `SITE_ADMIN` | Read-only platform operational metadata (`/admin/overview`, `/users`, `/projects`, `/teams`, `/logs`, `/audit`) + project restore/archive/cancel where permitted |
| **Platform** | `SUPER_ADMIN` | Full platform admin actions including `PATCH /admin/users/:userId/role` and `PATCH /admin/users/:userId/status` |
| **Team Projects** | `OWNER` / `MANAGER` | Derived `canView`, `canDeploy`, `canManage` (`canManageSharing` is retired) |
| **Team Projects** | `MEMBER` | Derived `canView` only |
| **Personal Projects** | Owner only | Full view, deploy, and manage rights for `ownerUserId`; suspended accounts or archived projects deny all operations |

---

## Database Overview

DeployMe uses **PostgreSQL 17** via **Prisma 7** (`@prisma/adapter-pg`), storing 26 models defined in [`server/prisma/schema.prisma`](./server/prisma/schema.prisma):

- **Identity &amp; Sessions:** `User`, `UserOAuthAccount`, `OAuthLoginState`, `OtpChallenge`, `UserSession`
- **Teams &amp; Membership:** `Team`, `TeamMembership`, `TeamInvitation`
- **GitHub Integration:** `GitHubConnection`, `GitHubInstallation`, `GitHubOAuthState`, `GitHubWebhookDelivery`
- **Projects, Secrets &amp; Builds:** `Project`, `ProjectImportRequest`, `ProjectSecret`, `Deployment`, `ProjectBuildSetting`, `DeploymentOutbox`, `UploadSession`, `UploadSessionFile`
- **Governance &amp; Audit:** `TeamActivityEvent`, `ArtifactUploadAttempt`, `PlatformAdminAuditLog`, `AdminNote`
- **Schema-Only (Future Governance):** `AdministratorAccessGrant`, `AdministratorAccessAudit`

<details>
<summary><strong>Key Architectural Patterns in the Schema</strong></summary>

- **Transactional Outbox (`DeploymentOutbox`):** Written in the same database transaction as `Deployment` creation so builds are never orphaned if Redis is briefly unreachable.
- **Idempotent Imports &amp; Webhooks:** `ProjectImportRequest` and `GitHubWebhookDelivery` prevent duplicate project imports and duplicate webhook triggers under retries or concurrency.
- **Optimistic Concurrency:** User moderation tracks integer `version` numbers to reject stale concurrent status updates.

</details>

---

## Security Considerations

The following controls are verified directly in `server/src/`:

- **Authenticated Encryption at Rest:** Project secrets and GitHub access tokens use **AES-256-GCM** with Additional Authenticated Data (`server/src/services/project-secret-encryption.ts`).
- **CSRF &amp; Header Hardening:** `x-powered-by` disabled on both Express and Next.js; CSP headers set in `app/next.config.ts`; mutating API routes enforce `requireTrustedOrigin`.
- **Resilient Rate Limiting:** OTP requests, OTP verifications, OAuth flows, and team invitation actions use `ResilientRedisRateLimitStore` (Redis-backed across instances with automatic in-memory fallback).
- **Untrusted Build Sandboxing:** Docker builds run with `--network=none`, dropped Linux capabilities, read-only rootfs, non-root UID/GID (`1000:1000` for pnpm builds), memory/CPU/PID caps, and output truncation.
- **Upload Path &amp; Content Guardrails:** Rejects path traversals (`..`, `\`, null bytes), symlinks, depth `&gt; 16`, disallowed binaries/executables, and sensitive dotfiles (`.env`, `.git`, private keys).
- **Important Trust Assumption:** Workers interacting with a host Docker daemon inherently rely on a privileged host socket; isolate worker nodes in production and review [`server/deploy/`](./server/deploy) templates before internet exposure.

---

## Testing and CI

The backend test harness ([`server/scripts/test-runner.mjs`](./server/scripts/test-runner.mjs)) reads `server/.env.test` and enforces isolated test endpoints (`127.0.0.1:55432/deployme_test` and `127.0.0.1:56379/0`) so development or production databases are never touched.

### Test Suite Inventory

- **Backend Unit Tests:** 14 test files in `server/test/unit/` (runs without Postgres or Redis)
- **Backend Integration Tests:** 32 test files in `server/test/integration/` (HTTP routes, DB concurrency, upload lifecycle, workers)
- **Frontend Unit Tests:** 5 test files in `app/test/unit/` (host routing, upload validation, domain normalization)

### Run Locally

```bash
# 1. Create isolated test env file (one-time)
cp server/.env.test.example server/.env.test

# 2. Fast checks & unit tests (no Docker needed)
pnpm db:generate
pnpm typecheck
pnpm typecheck:test
pnpm --filter deployme-app lint
pnpm test

# 3. Full integration tests (requires Docker)
pnpm --filter DeployMeServer test:services:up
pnpm --filter DeployMeServer test:db:migrate
pnpm --filter DeployMeServer test:integration

# Optional cleanup / single serial suite
pnpm --filter DeployMeServer test:serial test/integration/admin/user-status-http.test.ts
pnpm --filter DeployMeServer test:services:stop
```

Every pull request and push to `main` automatically runs these steps in [`.github/workflows/ci.yml`](./.github/workflows/ci.yml), followed by production TypeScript + Next.js Webpack compilation checks.

---

## Troubleshooting

<details>
<summary><strong>1. Deployment stays queued / Redis connection error on worker startup</strong></summary>

- **Cause:** Redis is not running on port `6379` or `pnpm dev:all` was not used (starting only `pnpm dev` omits the deployment worker and outbox dispatcher).
- **Solution:** Start Redis (`docker start deployme-redis` or `docker run -d --name deployme-redis -p 6379:6379 redis:7-alpine`), ensure `REDIS_URL=redis://localhost:6379` in `server/.env`, and run `pnpm dev:all`.
- **Verify:** `docker exec deployme-redis redis-cli ping` returns `PONG`, and `GET http://localhost:3000/ready/deployments` reports healthy `deployment` and `outbox` workers.

</details>

<details>
<summary><strong>2. Build fails with <code>PNPM_BUILD_IMAGE must be a full Docker image ID</code> or missing image</strong></summary>

- **Cause:** `PNPM_BUILD_IMAGE` is empty, formatted as a tag instead of `sha256:<64 hex>`, or the image was built on a different host.
- **Solution:** Build [`server/docker/pnpm-build.Dockerfile`](./server/docker/pnpm-build.Dockerfile) locally on the worker host and paste the exact output of `docker image inspect deployme-pnpm-build:12.18.0 --format '{{.Id}}'` into `server/.env`.

</details>

<details>
<summary><strong>3. Next.js production build fails with <code>Error: APP_ORIGIN and ADMIN_ORIGIN must be configured</code></strong></summary>

- **Cause:** `next build` statically analyzes or prerenders routes reading `APP_ORIGIN`, `ADMIN_ORIGIN`, and `BACKEND_URL`.
- **Solution:** Ensure `app/.env.local` exists locally or pass `BACKEND_URL`, `APP_ORIGIN`, and `ADMIN_ORIGIN` into your CI/build environment.

</details>

<details>
<summary><strong>4. Windows <code>next build</code> crashes with a Turbopack / PostCSS IPC panic</strong></summary>

- **Cause:** Known Next.js Turbopack child-process IPC issue on Windows.
- **Solution:** Build using Webpack: `pnpm --filter deployme-app exec next build --webpack`.

</details>

<details>
<summary><strong>5. Cannot open <code>http://admin.localhost:3001</code></strong></summary>

- **Cause:** Your OS or browser does not resolve `*.localhost` subdomains to `127.0.0.1` automatically.
- **Solution:** Add `127.0.0.1 admin.localhost` to your system `hosts` file (`C:\Windows\System32\drivers\etc\hosts` on Windows, `/etc/hosts` on macOS/Linux).

</details>

<details>
<summary><strong>6. TypeScript fails with missing <code>server/src/generated/prisma</code> module</strong></summary>

- **Cause:** Prisma client code is gitignored and has not been generated after clone or schema updates.
- **Solution:** Run `pnpm db:generate`.

</details>

---

## Roadmap

### Implemented Core Platform
- [x] Passwordless Email OTP, GitHub OAuth 2.0, and Google OAuth 2.0 authentication
- [x] Multi-session tracking, revocation, and onboarding workflows
- [x] GitHub App repository inspection, commit tarball builds, and webhook push deployments
- [x] Zero-Git browser upload sessions (presigned R2 &amp; proxy mode) with path/content guardrails
- [x] Isolated non-root Docker build containers with resource caps and offline dependency prep
- [x] Transactional outbox + BullMQ worker pipeline + live PostgreSQL `LISTEN`/`NOTIFY` SSE logs
- [x] Team invitations, team-role-derived project permissions, and AES-256-GCM secrets
- [x] Wildcard subdomain edge delivery + instant artifact rollback
- [x] Dedicated host-isolated admin portal (`SITE_ADMIN` / `SUPER_ADMIN`), logs, and audit history
- [x] Automated unit &amp; integration test CI pipeline

### Deployment &amp; Documentation Next
- [ ] Configure public wildcard DNS, TLS, and systemd/reverse-proxy production deployment using `server/deploy/` and `app/deploy/` templates
- [ ] Reconcile legacy endpoint names in `docs/API.md` and `server/README.MD` (Redis-backed rate-limit note)
- [ ] Capture UI dashboard screenshots and workflow GIFs for documentation
- [ ] Implement runtime endpoints/UI for schema-only `AdministratorAccessGrant` and `AdministratorAccessAudit` workflows
- [ ] Add an explicit repository-wide `LICENSE` file

---

## Contributing

Contributions are welcome! To propose a change:

1. Fork the repository and create a descriptive feature or fix branch off `main`.
2. Ensure `server/.env.test` is configured from `server/.env.test.example` and keep changes focused.
3. Run the verification suite before opening a pull request:
   ```bash
   pnpm db:generate
   pnpm typecheck
   pnpm typecheck:test
   pnpm --filter deployme-app lint
   pnpm test
   ```
4. If modifying backend HTTP routes, Prisma schemas, or worker flows, also run `pnpm --filter DeployMeServer test:integration` with Docker test services running.
5. Do not commit `.env`, `.env.local`, `.env.test`, credentials, or generated `dist/` / `.next/` artifacts.

---

## License

A repository-wide `LICENSE` file has **not yet been established** at the monorepo root. [`server/package.json`](./server/package.json) declares `"license": "ISC"`, while root [`package.json`](./package.json) and [`app/package.json`](./app/package.json) do not currently specify a license field.

---

## Acknowledgements

- [Next.js](https://nextjs.org/), [React](https://react.dev/), and [Tailwind CSS](https://tailwindcss.com/) for the frontend application and BFF layer
- [Express](https://expressjs.com/), [Prisma](https://www.prisma.io/), [PostgreSQL](https://www.postgresql.org/), [Redis](https://redis.io/), and [BullMQ](https://docs.bullmq.io/) for the control plane and resilient job orchestration
- [Dockerode](https://github.com/apocas/dockerode), [Octokit](https://github.com/octokit/octokit.js), [Resend](https://resend.com/), and [Cloudflare R2](https://developers.cloudflare.com/r2/) for sandboxed builds, GitHub integration, email delivery, and edge artifact storage

---

## Contact and Support

- **Repository:** [github.com/EzAkshat/deployme](https://github.com/EzAkshat/deployme)
- **Issues &amp; Bug Reports:** [github.com/EzAkshat/deployme/issues](https://github.com/EzAkshat/deployme/issues)
- **CI Workflows:** [github.com/EzAkshat/deployme/actions](https://github.com/EzAkshat/deployme/actions)

<div align="right">
  <a href="#top">Back to top &uarr;</a>
</div>
