# 🚀 DeployMe · Full-Stack Monorepo

**The modern static-site deployment platform with automated Git ingestion, zero-config file/folder uploads, containerized Docker builds, live deployment logs, and multi-tenant hosting.**

DeployMe provides a complete Vercel/Netlify-style developer experience for deploying static websites and frontend applications. From repository import or direct build upload to subdomain routing, DeployMe handles source inspection, offline dependency preparation, isolated container builds, artifact storage, live SSE log streaming, team collaboration, and platform administration.

> **Documentation:** [API Reference (`docs/API.md`)](./docs/API.md) · [Backend Guide (`server/README.MD`)](./server/README.MD) · [Frontend Guide (`app/README.MD`)](./app/README.MD)

---

## 📦 Monorepo Structure

```text
deployme/
├── package.json                 # Monorepo root scripts & dev dependencies
├── pnpm-workspace.yaml          # Workspace configuration (packages: server, app)
├── pnpm-lock.yaml               # Unified lockfile
├── .github/workflows/ci.yml     # GitHub Actions CI pipeline
├── docs/
│   └── API.md                   # Complete REST & SSE API reference
├── server/                      # Express 5 API, Prisma 7 ORM, build & outbox workers
│   ├── src/
│   │   ├── routes/              # Auth, projects, deployments, admin, webhooks
│   │   ├── services/            # OAuth, tokens, Docker build runner, outbox, audit
│   │   ├── workers/             # BullMQ deployment worker & transactional outbox
│   │   ├── scripts/             # Super-admin bootstrap & diagnostic scripts
│   │   └── config/              # Zod environment schema & dependency clients
│   ├── prisma/                  # Prisma 7 schema & PostgreSQL migrations
│   ├── docker/                  # Isolated customer build Dockerfile
│   ├── deploy/                  # Production env, reverse-proxy & systemd templates
│   ├── test/                    # Unit & integration test suites
│   ├── compose.test.yml         # Isolated Docker Postgres 17 & Redis 7 for tests
│   ├── .env.example             # Backend development env template
│   └── .env.test.example        # Backend test env template
└── app/                         # Next.js 16 frontend (App Router, React 19, Tailwind CSS 4)
    ├── src/
    │   ├── app/                 # Routes ((app), (auth), api/, integrations/)
    │   ├── features/            # Domain modules (auth, projects, deployments, upload, admin, teams)
    │   ├── components/          # Reusable UI components, icons, navigation
    │   ├── lib/                 # Domain helpers, server BFF fetchers, formatting
    │   └── proxy.ts             # Host-aware routing (user app vs admin portal)
    ├── test/                    # Frontend unit tests
    └── .env.example             # Frontend local env template
```

---

## 🚀 Getting Started (Fresh Clone)

### Prerequisites

- **Node.js**: `>=22.15.0 <23`
- **pnpm**: `12.6.0` (enable via `corepack enable` or install `pnpm@12.6.0`)
- **PostgreSQL**: `16+` (17 recommended; default dev DB: `localhost:5432/deployme`)
- **Redis**: `7+` (default: `localhost:6379`)
- **Docker**: Required for isolated GitHub repository builds and for running the local test containers (`compose.test.yml`)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/EzAkshat/deployme.git
cd deployme
pnpm install --frozen-lockfile
```

### 2. Configure Environment Files

Environment files (`.env`, `.env.local`, `.env.test`) are ignored by Git. Create them from the committed templates:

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

Update `server/.env` with your local PostgreSQL, Redis, and integration values:

| Variable | Purpose | Notes |
|---|---|---|
| `NODE_ENV` | Runtime mode | `development` locally |
| `PORT` / `API_HOST` | API bind address | Defaults to `3000` and `127.0.0.1` |
| `TRUST_LOCAL_PROXY` | Loopback proxy trust | `true` when proxied through Next.js locally |
| `DATABASE_URL` | PostgreSQL connection string | e.g. `postgresql://postgres:postgres@localhost:5432/deployme` |
| `REALTIME_DATABASE_URL` | Direct Postgres connection for `LISTEN` | Optional; avoid transaction poolers if set |
| `REDIS_URL` | Redis connection string | e.g. `redis://localhost:6379` |
| `OTP_SECRET` | Secret for OTP hashing | At least 32 characters |
| `PROJECT_SECRET_ENCRYPTION_KEY` / `ENCRYPTION_KEY` | Project secret AES-256-GCM key | Exactly 64 hex chars (32 bytes) |
| `GITHUB_TOKEN_ENCRYPTION_KEY` | GitHub token encryption key | Exactly 64 hex chars (32 bytes) |
| `FRONTEND_ORIGIN` / `ADMIN_ORIGIN` | Allowed app & admin origins | `http://localhost:3001` and `http://admin.localhost:3001` |
| `DEPLOY_DOMAIN` | Edge delivery domain | Default: `deployme.in` |
| `RESEND_API_KEY` / `RESEND_FROM` | Email OTP & invitations (Resend) | Must be set together when enabling real email |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | GitHub OAuth login | Optional; required for GitHub SSO |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google OAuth login | Optional; required for Google SSO |
| `GITHUB_APP_*` | GitHub App repo import & webhooks | `ID`, `PRIVATE_KEY`, `WEBHOOK_SECRET`, `CLIENT_ID`, `CLIENT_SECRET`, `CALLBACK_URL` |
| `R2_BUCKET_NAME`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Cloudflare R2 / S3 storage | Required for artifact upload and edge delivery |
| `PNPM_BUILD_IMAGE` | Local Docker image ID (`sha256:...`) | Required only for pnpm Docker builds (see step 4) |

> Need fresh 32-byte hex keys? Run:
> ```bash
> node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
> ```

Review `app/.env.local` (defaults work out of the box with the local backend):

```dotenv
BACKEND_URL=http://localhost:3000
APP_ORIGIN=http://localhost:3001
ADMIN_ORIGIN=http://admin.localhost:3001
```

### 3. Start PostgreSQL & Redis (Docker Containers)

If you don't already have PostgreSQL and Redis running locally on ports `5432` and `6379`, create persistent Docker containers matching `server/.env.example`:

```bash
# PostgreSQL 17 (matches DATABASE_URL="postgresql://postgres:postgres@localhost:5432/deployme")
docker run -d --name deployme-postgres -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=deployme -v deployme_pg_data:/var/lib/postgresql/data --restart unless-stopped postgres:17-alpine

# Redis 7 (matches REDIS_URL="redis://localhost:6379" — required for BullMQ queue, worker, and outbox dispatcher)
docker run -d --name deployme-redis -p 6379:6379 --restart unless-stopped redis:7-alpine
```

Verify both containers are running and healthy:

```bash
docker ps
docker exec deployme-postgres pg_isready -U postgres -d deployme
docker exec deployme-redis redis-cli ping   # Expected: PONG
```

> If the containers already exist on your machine but are stopped, start them with `docker start deployme-postgres deployme-redis`.
> Note: `server/compose.test.yml` is only for **automated tests** (ports `55432` and `56379`), not local development.

### 4. Generate Prisma Client & Run Migrations

`server/src/generated/prisma` is generated locally and excluded from Git, so generate it before running typechecks, builds, or the server:

```bash
pnpm db:generate
pnpm db:migrate
```

### 5. Prepare Docker Build Images (For GitHub Repository Builds)

Skip this step only if you never run GitHub repository builds (e.g. only **Upload and Deploy** or unit tests). Each machine running `deployment-worker` needs these two images locally:

```bash
# 1. Pull the pinned Node base image (used for npm builds and as base for pnpm)
docker pull node@sha256:4b150b48b4116e2a22f2c39cc27025fbf4f153e2078fd3b14d159fdb5c7279da

# 2. Build the isolated pnpm build image
docker build -f server/docker/pnpm-build.Dockerfile -t deployme-pnpm-build:12.18.0 server

# 3. Inspect the exact image ID (sha256:...)
docker image inspect deployme-pnpm-build:12.18.0 --format '{{.Id}}'
```

Set `PNPM_BUILD_IMAGE` in `server/.env` to the returned `sha256:...` image ID (every machine must run these commands and set its own image ID if built locally).

### 6. Start the Application

Run the API (`:3000`) and Frontend (`:3001`) concurrently:

```bash
pnpm dev
```

Or run the **full stack including BullMQ background workers** (API + Web App + Deployment Worker + Outbox Dispatcher):

```bash
pnpm dev:all
```

Open in your browser:
- **User Web Application**: [http://localhost:3001](http://localhost:3001)
- **Platform Admin Dashboard**: [http://admin.localhost:3001](http://admin.localhost:3001)
- **Backend API**: [http://localhost:3000](http://localhost:3000) (`GET /health`, `GET /ready`, `GET /ready/deployments` to verify DB, Redis, and both worker heartbeats)

> If `admin.localhost` does not resolve automatically on your OS, map `127.0.0.1 admin.localhost` in your system hosts file.

### 7. (Optional) Bootstrap Initial Super Admin

1. Sign in once through [http://localhost:3001](http://localhost:3001) and complete onboarding.
2. Promote that account to `SUPER_ADMIN`:
   ```bash
   pnpm --filter DeployMeServer admin:bootstrap your-email@example.com "Initial local super admin setup"
   ```
3. Sign in at [http://admin.localhost:3001](http://admin.localhost:3001).

---

## 🛠️ Commands Reference

### Root Monorepo Scripts

Run from the repository root:

| Command | Action |
|---|---|
| `pnpm dev` | Starts Backend API (`:3000`) and Frontend App (`:3001`) concurrently |
| `pnpm dev:all` | Starts API, Frontend App, Deployment Worker, and Outbox Dispatcher concurrently |
| `pnpm dev:api` | Starts only the Express API development server |
| `pnpm dev:app` | Starts only the Next.js frontend development server |
| `pnpm worker:deployment` | Starts only the BullMQ deployment build worker (`dev:worker` is an alias) |
| `pnpm dev:outbox` | Starts only the Transactional Outbox dispatcher |
| `pnpm build` | Compiles backend TypeScript (`tsc`) and builds Next.js (`next build`) |
| `pnpm typecheck` | Runs TypeScript type checking across both backend and frontend |
| `pnpm typecheck:test` | Runs TypeScript type checking for backend test suites |
| `pnpm lint` | Runs `tsc --noEmit` on backend and ESLint on frontend |
| `pnpm test` | Runs backend unit tests and frontend unit tests |
| `pnpm db:generate` | Generates the Prisma 7 client |
| `pnpm db:migrate` | Runs Prisma development migrations (`prisma migrate dev`) |
| `pnpm db:studio` | Opens Prisma Studio at `localhost:5555` |

> **Windows Build Note:** Default `next build` uses Turbopack, which may hit a PostCSS child-process IPC panic on Windows. Use `pnpm --filter deployme-app exec next build --webpack` when building the frontend locally on Windows (this is also what CI runs).

### Backend Production & Utility Commands (`server/`)

| Command | Action |
|---|---|
| `pnpm --filter DeployMeServer build` | Compiles backend TypeScript into `server/dist` |
| `pnpm --filter DeployMeServer start` | Starts compiled API (`dist/server.js`) |
| `pnpm --filter DeployMeServer start:deployment` | Starts compiled deployment worker |
| `pnpm --filter DeployMeServer start:outbox` | Starts compiled outbox dispatcher |
| `pnpm --filter DeployMeServer admin:bootstrap <email> "<reason>"` | Bootstraps the first `SUPER_ADMIN` user |

---

## 🧪 Testing & CI

The backend test runner (`server/scripts/test-runner.mjs`) reads `server/.env.test` and enforces isolated test-only credentials (`127.0.0.1:55432/deployme_test` and `127.0.0.1:56379/0`) so tests never touch a development or production database.

### 1. Create `server/.env.test`

**macOS / Linux (Bash):**

```bash
cp server/.env.test.example server/.env.test
```

**Windows (PowerShell):**

```powershell
Copy-Item server\.env.test.example server\.env.test
```

### 2. Run Unit Tests & Checks (No Docker Required)

```bash
pnpm db:generate
pnpm typecheck
pnpm typecheck:test
pnpm --filter deployme-app lint
pnpm test
```

### 3. Run Integration Tests (Requires Docker)

```bash
pnpm --filter DeployMeServer test:services:up
pnpm --filter DeployMeServer test:db:migrate
pnpm --filter DeployMeServer test:integration
```

To run a single test file serially or stop the test containers afterward:

```bash
pnpm --filter DeployMeServer test:serial test/integration/admin/user-status-http.test.ts
pnpm --filter DeployMeServer test:services:stop
```

All of these steps mirror [`.github/workflows/ci.yml`](./.github/workflows/ci.yml), which runs automatically on pushes to `main` and pull requests.

---

## ✨ Key Features & Architecture

### 1. Authentication & Social OAuth 2.0
- **Google & GitHub OAuth**: OAuth 2.0 flow with state verification, access token exchange, verified profile/email resolution, and user provisioning.
- **Email OTP**: Passwordless six-digit email verification via Resend.
- **Encrypted Storage & Sessions**: AES-256-GCM symmetric encryption with AAD for project secrets and GitHub tokens, plus HTTP-only opaque session cookies scoped per hostname.

### 2. Zero-Config "Upload and Deploy" (No GitHub Required)
- **Direct File & Folder Uploads**: Drag and drop pre-built static site folders (`dist/`, `build/`, `out/`, or static HTML) directly in the browser.
- **Smart Root Detection & Guardrails**: Unwraps single wrapper directories containing `index.html`, warns on unbuilt source files (`package.json`, `tsconfig.json`, `.tsx`), and rejects executables, path traversals, and secret files (`.env`, `.git`, keys).
- **Quotas**: Up to 1,000 files, 100 MB total upload size, 25 MB per file, max depth 16, and up to 2 concurrent upload sessions per user.

### 3. Multi-Tenant Subdomain Routing & Edge Delivery
- **Host-Aware Routing**: `app/src/proxy.ts` separates the user app (`http://localhost:3001`) from the admin portal (`http://admin.localhost:3001`).
- **Team Collaboration**: Personal projects belong to a single owner; team projects use `TeamMembership` roles (`OWNER`, `MANAGER`, `MEMBER`) plus explicit `View`, `Deploy`, and `Manage` project grants.
- **Edge Static Delivery**: Streams built static assets from Cloudflare R2 (`https://<subdomain>.deployme.in` and `/sites/:subdomain/*`) with clean URL resolution and optional SPA fallback.

### 4. Containerized Build Isolation & Governance
- **Docker Build Runner**: Builds GitHub repositories inside non-root, read-only, network-disabled, memory/CPU-capped Linux containers with offline npm/pnpm tarball preparation and live resource/SSE log streaming.
- **Platform Administration**: Dedicated admin portal with platform roles (`SUPER_ADMIN`, `SITE_ADMIN`, `USER`), user suspension, project controls, system health (`/health`), ring-buffered logs (`/logs`), and audit trails (`/audit`).

---

## 📤 Pushing Changes to Git

Secrets and local environment files (`server/.env`, `server/.env.test`, `app/.env.local`) and generated artifacts (`dist/`, `.next/`, `server/src/generated/prisma/`) are excluded by `.gitignore`. Before pushing:

```bash
git status
pnpm typecheck
pnpm --filter deployme-app lint
pnpm test
git add .
git commit -m "Describe your changes"
git push origin main
```
