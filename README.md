# 🚀 DeployMe · Full-Stack Monorepo

**The modern static-site deployment platform with automated Git ingestion, containerized Docker builds, live deployment logs, and multi-tenant hosting.**

DeployMe provides a complete Vercel/Netlify-style developer experience for deploying static websites and frontend applications. From repository import to global subdomain routing, DeployMe handles source inspection, offline dependency preparation, isolated container builds, artifact storage, live SSE log streaming, team collaboration, and platform administration.

---

## 📦 Monorepo Structure

```text
deployme-final/
├── package.json           # Monorepo root scripts & dev dependencies
├── pnpm-workspace.yaml    # Workspace configuration (packages: server, app)
├── pnpm-lock.yaml         # Unified lockfile
├── server/                # Express 5 backend, Prisma 7 ORM, build workers, outbox
│   ├── src/
│   │   ├── routes/        # Auth, projects, deployments, admin, webhooks
│   │   ├── services/      # OAuth, tokens, Docker build runner, outbox, audit
│   │   ├── workers/       # BullMQ deployment worker & transactional outbox
│   │   └── config/        # Zod environment schemas & validation
│   ├── prisma/            # Prisma 7 schema & PostgreSQL migrations
│   └── .env               # Backend runtime environment configuration
├── docs/                  # API & architectural documentation (docs/API.md)
├── .github/workflows/     # GitHub Actions CI verification workflow
└── app/                   # Next.js 16 frontend (App Router, Tailwind CSS 4)
    ├── src/
    │   ├── app/           # App routes ((app), (auth), api/, integrations/)
    │   ├── features/      # Domain modules (auth, projects, deployments, upload, admin, teams)
    │   ├── components/    # Reusable UI components, icons, navigation
    │   ├── lib/           # Domain helpers, server BFF fetchers, formatting
    │   └── proxy.ts       # Hostname-aware multi-tenant routing (app vs admin)
    └── .env.local         # Frontend runtime environment configuration
```

---

## ⚡ The Single Running Command

Ensure PostgreSQL and Redis are running locally, then run the entire monorepo (Express API + Next.js Frontend concurrently) with a single command:

```bash
pnpm dev
```

- **User Web Application**: [http://localhost:3001](http://localhost:3001)
- **Platform Admin Dashboard**: [http://admin.localhost:3001](http://admin.localhost:3001)
- **Backend API**: [http://localhost:3000](http://localhost:3000)

### Run Full Stack with Background Workers

Starts API, Web App, BullMQ Deployment Worker, and Outbox Dispatcher concurrently:

```bash
pnpm dev:all
```

---

## 🛠️ Monorepo Commands

Run these commands from the repository root (`deployme-final/`):

| Command | Action |
|---|---|
| `pnpm dev` | Starts Backend API (`:3000`) and Frontend App (`:3001`) concurrently |
| `pnpm dev:all` | Starts API, Frontend App, Deployment Worker, and Outbox Dispatcher concurrently |
| `pnpm dev:api` | Starts only the Express API development server |
| `pnpm dev:app` | Starts only the Next.js frontend development server |
| `pnpm worker:deployment` | Starts only the BullMQ deployment build worker |
| `pnpm dev:worker` | Alias for `pnpm worker:deployment` |
| `pnpm dev:outbox` | Starts only the Transactional Outbox dispatcher |
| `pnpm build` | Compiles backend TypeScript (`tsc`) and Next.js frontend (`next build`) |
| `pnpm typecheck` | Runs TypeScript type checking across both backend and frontend |
| `pnpm typecheck:test` | Runs TypeScript type checking for backend test suites |
| `pnpm lint` | Runs ESLint across both backend and frontend |
| `pnpm test` | Runs backend and frontend unit test suites |
| `pnpm db:generate`| Generates the Prisma 7 client |
| `pnpm db:migrate` | Runs database migrations with Prisma Migrate |
| `pnpm db:studio`  | Opens Prisma Studio database browser at `localhost:5555` |

See [`docs/API.md`](./docs/API.md) for the complete REST and SSE endpoint reference.

> **Windows Note:** Default `next build` uses Turbopack, which may hit a PostCSS child-process IPC panic on Windows. Use `pnpm --filter deployme-app exec next build --webpack` when building locally on Windows.

---

## ✨ Features & Architecture

### 1. Authentication & Social OAuth 2.0
- **Google & GitHub OAuth**: Complete OAuth 2.0 flow with state verification, access token exchange, verified profile & email resolution, and seamless user provisioning (`/auth/oauth/start`, `/auth/oauth/callback`).
- **Encrypted Secret & Token Storage**: Authenticated AES-256-GCM symmetric encryption with Additional Authenticated Data (AAD) for project environment secrets and GitHub access tokens.
- **Email OTP**: Secure six-digit passwordless email verification via Resend.
- **Session Management**: Cryptographically random opaque tokens stored with expiration and user agent tracking.

### 2. Zero-Config "Upload and Deploy" (No GitHub Required)
- **Direct File & Folder Uploads**: Publish static websites instantly by dragging and dropping files or selecting a folder without connecting a GitHub account.
- **Smart Website Root Detection**: Automatically detects enclosed folder wrappers (e.g. `dist/`, `build/`, `public/`) containing `index.html` and normalizes paths so `index.html` is served as the website root.
- **Client & Server Guardrails**: Warns users if unbuilt source files (`package.json`, `tsconfig.json`, `.tsx`) are uploaded. Rejects executable/server scripts (`.exe`, `.sh`, `.php`), path traversals, null bytes, and sensitive files (`.env`, `.git`, private keys).
- **Redeployment Flow**: Upload updated builds directly to existing upload-based projects while preserving subdomain routing, team permissions, and deployment history.
- **Strict Quotas & Limits**: Supports up to 1,000 files, 100 MB aggregate upload size, 25 MB single-file limit, directory depth up to 16, and max 2 concurrent upload sessions per user.

### 3. Multi-Tenant Subdomain Architecture & Edge Delivery
- **Team-Only Project Collaboration**: Personal projects belong to a single owner, while team projects derive access strictly from `TeamMembership` roles (`OWNER`, `MANAGER`, `MEMBER`).
- **Host-Aware Routing**: `proxy.ts` routes requests based on subdomain:
  - Standard user app on `http://localhost:3001`
  - Admin dashboard on `http://admin.localhost:3001`
- **Edge Static Delivery**: High-performance streaming proxy for built static sites (`https://<subdomain>.deployme.in` and `/sites/:subdomain/*`) directly from Cloudflare R2 object storage with path traversal protection, clean URL resolution, and SPA fallback.

### 4. Containerized Build Isolation
- **Docker Build Runner**: Executes untrusted user repository builds inside isolated, memory-capped, CPU-constrained Docker containers with drop-all Linux capabilities and disabled network.
- **Offline Dependency Cache**: Pre-cached dependencies for npm and pnpm builds for speed and reproducibility.
- **Resource Measurement**: Live tracking of build duration, peak RAM utilization, and CPU usage.

### 5. Platform Administration & Governance
- **Multi-Tenant Administration Portal**: Dedicated admin subdomain (`http://admin.localhost:3001` or `/admin/*`) with clean URLs, host-aware routing, and strict authorization.
- **Role Hierarchy & Separation**:
  - Platform roles: `SUPER_ADMIN`, `SITE_ADMIN`, `USER`.
  - Team roles: `OWNER`, `MANAGER`, `MEMBER`.
  - Platform administrators have inspection and governance capabilities without implicit team membership or deployment powers.
- **Admin Dashboard**: Real-time platform metrics showing users, teams, active vs archived projects, deployment counts by lifecycle status, UTC generation timestamps, and refresh controls.
- **Platform-Wide Teams Directory (`/teams`)**: Search by name or slug with cursor pagination, member counts, active vs archived project statistics, and multi-owner attribution.
- **Team Details View (`/teams/:teamId`)**: Full breakdown of team metadata, members with identity and status, team projects with archive state and latest deployment status, and invitation summaries (with strict omission of token hashes).
- **User Directory & Details (`/users`, `/users/:userId`)**: Search and pagination of user accounts, personal projects, team memberships with team roles, and administrative controls (account suspension with mandatory audit reason; platform role changes restricted to `SUPER_ADMIN`).
- **Platform Projects & Controls (`/projects`, `/projects/:projectId`)**: Search personal and team projects, inspect build measurements and resource usage, cancel stuck builds, and archive/restore projects.
- **Operational Status & Health (`/health`)**: Health monitoring checking PostgreSQL connectivity, Redis responsiveness, BullMQ deployment worker presence, and outbox dispatcher presence.
- **System Logs & Live Monitoring (`/logs`)**: Ring-buffered logs across API requests, BullMQ workers, and system events with real-time auto-refresh and filtering.
- **Audit Trails (`/audit`)**: Super Admin exclusive audit viewer with actor attribution, affected entity, action type, client IP, timestamp, and metadata.
- **Strict Data Privacy**: User session tokens, OTP secrets, GitHub access tokens, and passwords are never exposed through administrative endpoints.

### 6. Thoughtful, Uncluttered UI
- **Dashboard Stat Ribbon**: Key project and deployment indicators directly visible at a glance.
- **Direct Live Links**: Instant access to published subdomains and deployment activity logs from project cards.
- **Clean Social Login Dividers**: Polished authentication form with GitHub and Google SSO options.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `>= 22.15.0 < 23`
- **pnpm**: `12.x`
- **PostgreSQL**: `16+` (Default: `localhost:5432/deployme`)
- **Redis**: `7+` (Default: `localhost:6379`)
- **Docker Desktop**: For isolated build executions

### 1. Clone & Install Dependencies

```bash
git clone <repo-url> deployme-final
cd deployme-final
pnpm install
```

### 2. Configure Environment Variables

The repository comes configured with working development defaults. If adjusting secrets:

- **Backend Configuration**: `server/.env`
  - `DATABASE_URL`: PostgreSQL connection string
  - `REDIS_URL`: Redis connection string
  - `PROJECT_SECRET_ENCRYPTION_KEY` (or `ENCRYPTION_KEY`): 32-byte hex key (64 characters) for project secret encryption
  - `GITHUB_TOKEN_ENCRYPTION_KEY`: 32-byte hex key (64 characters) for GitHub token encryption
  - `DEPLOY_DOMAIN`: Public edge delivery domain (default: `deployme.in`)
  - `OTP_SECRET`: Random 32+ character secret for OTP token hashing
  - `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET`: GitHub OAuth app credentials
  - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`: Google OAuth app credentials
  - `R2_BUCKET_NAME` / `R2_ENDPOINT` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`: Cloudflare R2 credentials

- **Frontend Configuration**: `app/.env.local`
  - `BACKEND_URL`: `http://localhost:3000`
  - `APP_ORIGIN`: `http://localhost:3001`
  - `ADMIN_ORIGIN`: `http://admin.localhost:3001`

### 3. Database Migration

```bash
pnpm db:migrate
```

### 4. Start the Application

```bash
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.
To access admin features, sign in with an account having `SITE_ADMIN` or `SUPER_ADMIN` platform role and visit [http://admin.localhost:3001](http://admin.localhost:3001).

### 5. Publishing via "Upload and Deploy"

1. Sign in to DeployMe at [http://localhost:3001](http://localhost:3001).
2. Click **"New Project"** in the top navigation.
3. Select the **"Upload files"** tab.
4. Drag & drop your pre-built static site folder (e.g. `dist/`, `build/`, or static HTML folder) or click **"Choose folder"** / **"Choose files"**.
   > **Note for React/Vite/Next.js/Vue users**: DeployMe hosts pre-built static assets. Build your site locally first (`npm run build`) and upload the output folder (typically `dist/` or `out/`).
5. Choose your project owner (personal workspace or a team you manage).
6. Enter a project name and an available subdomain.
7. (Optional) Check **"Enable Single Page Application (SPA) fallback"** if using client-side routing.
8. Click **"Upload and deploy"**. Your site will be published with live progress tracking and immediate public delivery!

