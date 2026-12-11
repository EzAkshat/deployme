# DeployMe — Diagram Correction Log

This log records every controlled correction applied to the 10 finalized academic diagrams in `diagrams/`. All untouched pre-correction `.drawio` sources remain preserved in `diagrams/backup/`.

---

## Stage 1 — UML 2.5.1 Activity Diagrams

### 1. Figure 4.5 — `diagrams/figure-4.5-activity-github-deployment.drawio`
- **Source Evidence:** `server/src/routes/projects.ts`, `server/src/routes/webhooks.ts`, `server/src/services/deployments.ts`, `server/src/workers/outbox-dispatcher.ts`, `server/src/workers/deployment-worker.ts`.
- **Changes Applied:**
  1. Added explicit UML Fork bar `fork-tx` after `act-tx-insert` (`TX: Insert Deployment (PENDING) + DeploymentOutbox`), splitting cleanly into `Return 202 Accepted (PENDING)` and async `Poll Outbox (2,000 ms)`.
  2. Terminated `Return 202 Accepted (PENDING)` (`act-202`) cleanly via UML Flow Final node `flow-final-202` (`⊗`, `shape=mxgraph.flowchart.summing_function;rotation=45;`).
  3. Added explicit UML Fork bar `fork-enqueue` after `act-enqueue` (`Enqueue Job to BullMQ (deployments Queue)`), splitting cleanly into `Mark Outbox Event Processed` and worker execution `Dequeue Job & Claim processingToken (BUILDING)`.
  4. Terminated `Mark Outbox Event Processed` (`act-mark-outbox`) cleanly via UML Flow Final node `flow-final-outbox` (`⊗`).
  5. Added explicit UML Merge diamond `merge-sse` before `Broadcast SSE Activity Stream` (`act-sse-stream`) so alternative `Mark READY + Metrics + NOTIFY` (`f28`) and `Mark FAILED & NOTIFY SSE` (`f29`) branches merge rather than forming an invalid implicit UML Join.
  6. Converted dashed cross-lane edges (`f17`, `f20`, `f28`, `f29`, `f30`) to solid open-arrow UML 2.5.1 control-flow edges (`endArrow=open;endFill=0;`).
  7. Standardized typography to `fontFamily=Times New Roman;` and explicit `labelBackgroundColor=#FFFFFF;`.

### 2. Figure 4.6 — `diagrams/figure-4.6-activity-upload-edge-delivery.drawio`
- **Source Evidence:** `app/src/app/api/uploads/[uploadId]/file/route.ts` (`export async function POST`), `server/src/routes/uploads.ts` (`router.post('/:uploadId/file', ...)`), `server/src/services/upload-session.ts`, `server/src/services/edge-delivery.ts`.
- **Changes Applied:**
  1. Corrected `PUT /api/uploads/:id/file` to **`POST /api/uploads/:id/file`** on `act-bff-file` matching the actual Next.js BFF and Express route handlers.
  2. Added explicit UML Decision loop node `dec-more-files` after `Store Verified Static Object` (`act-r2-put`) with `[more files]` returning to `Stream File per Manifest` and `[all files uploaded]` advancing to `POST /api/uploads/:id/finalize`.
  3. Terminated Part A cleanly with an Activity Final node (`final-pub-ring`/`final-pub-dot`) directly after `Write _routes/<sub>.json Manifest` (`act-r2-route`), removing invalid edge `u20`.
  4. Separated Part B (`Independent Visitor HTTP Edge Delivery Request`) visually with dashed separator `sep-line`, partition labels `sep-label-a`/`sep-label-b`, and an independent Initial Node `init-edge`.
  5. Added missing `[missing]` -> `404 Site Not Found` branch on route lookup (`dec-route`) alongside `[archived]` -> `410 Gone (Archived)`.
  6. Added `Resolve Asset Key in R2 (Exact / .html / index.html)` + decision `dec-obj` with `[found]` -> `Stream Static Asset (MIME + Cache)` and `[not found & !spa]` -> `Return 404 / 404.html`, removing duplicate `Read _routes` text from asset streaming.
  7. Standardized typography to `fontFamily=Times New Roman;` and `labelBackgroundColor=#FFFFFF;`.

### 3. Figure 4.4 — `diagrams/figure-4.4-activity-authentication.drawio`
- **Source Evidence:** `server/src/routes/auth.ts` (`requireTrustedOrigin`, `oauthRateLimit`, `res.cookie(...)`), `app/src/app/integrations/oauth/callback/route.ts` (`saveSessionCookie(backendRes)`).
- **Changes Applied:**
  1. Split session cookie handling across true runtime ownership: Express API `Issue Set-Cookie Header (HttpOnly, SameSite=Lax)` (`act-api-cookie`) passes `Set-Cookie` to Next.js BFF `Relay / Apply Session Cookie (saveSessionCookie to Browser)` (`act-cookie`).
  2. Added verified Origin and rate-limit enforcement on OAuth steps: `Validate Origin, Rate Limit & Generate State URL` (`act-api-oauth`) and `Rate Limit, Exchange Code & Verify Email` (`act-api-cb`).
  3. Standardized typography to `fontFamily=Times New Roman;` and `labelBackgroundColor=#FFFFFF;`.

---

## Stage 2 — Crow's Foot ERDs

### 4. Figure 5.1 — `diagrams/figure-5.1-erd-domain-overview.drawio`
- **Source Evidence:** `server/prisma/schema.prisma` (all 26 models).
- **Changes Applied:**
  1. Added `User -> TeamInvitation` split accurately into mandatory `invitedBy` (`||——o<`, `r7b`) and optional `acceptedBy?` (`|o——o<`, `r7c`).
  2. Added `User -> ProjectImportRequest` (`||——o<`, `r8b`), `Deployment -> ProjectImportRequest` (`||——|o`, `r17b`), `Project -> UploadSession` (`||——o<`, `r15b`), and `User -> UploadSession` (`||——o<`, `r8c`).
  3. Added dashed logical reference `Project -> ArtifactUploadAttempt` (`||- - -o<`, `r15c`).
  4. Added `User -> AdministratorAccessAudit` (`||——o<`, `r23` `"actor"`) and restored role labels `"actor / target"` on `r20` and `"req / appr / adm"` on `r22`.
  5. Updated legend with cross-reference to Figures `5.2–5.3` and standardized `fontFamily=Times New Roman;`.

### 5. Figure 5.2 — `diagrams/figure-5.2-erd-projects-deployments.drawio`
- **Source Evidence:** `server/prisma/schema.prisma` (`UploadSession.userId`, `ArtifactUploadAttempt.projectId`).
- **Changes Applied:**
  1. Added mandatory FK relationship `User (ref-user) -> UploadSession` (`||——o<`, `m16` `"userId (uploader)"`).
  2. Added dashed logical relationship `Project -> ArtifactUploadAttempt` (`||- - -o<`, `m17` `"Logical Ref (no FK)"`).
  3. Added `"Logical Ref (no FK)"` labels to `m13`/`m14` and added legend clarification stating representative attributes are shown for A4 legibility while Tables `5.13–5.28` specify full columns.
  4. Standardized `fontFamily=Times New Roman;`.

### 6. Figure 5.3 — `diagrams/figure-5.3-erd-identity-teams-audit.drawio`
- **Source Evidence:** `server/prisma/schema.prisma` (`TeamInvitation`, `PlatformAdminAudit`, `AdministratorAccessGrant`, `AdministratorAccessAudit`).
- **Changes Applied:**
  1. Split collapsed edge `n8` into mandatory `n8a` (`invitedBy`, `||——o<`) and nullable `n8b` (`acceptedBy?`, `|o——o<`).
  2. Split multi-FK `User -> PlatformAdminAudit` into distinct edges `n11a` (`actorUserId`) and `n11b` (`targetUserId`), and split `User -> AdministratorAccessGrant` into distinct edges `n12a` (`requesterUserId`), `n12b` (`approverUserId`), and `n12c` (`administratorUserId`).
  3. Clarified `n14` label as `actorUserId`, opened channel spacing for clean non-overlapping labels, noted in the legend that `projectId?` on Admin tables is a logical reference (no Prisma FK) and full columns appear in Tables `5.1–5.12`, and standardized `fontFamily=Times New Roman;`.

---

## Stage 3 — Architecture & UML 2.5.1 Use Case Diagrams

### 7. Figure 2.1 — `diagrams/figure-2.1-system-architecture.drawio`
- **Source Evidence:** `server/src/workers/deployment-worker.ts`, `server/src/workers/outbox-dispatcher.ts`, `server/src/services/redis.ts`, `server/deploy/` templates.
- **Changes Applied:**
  1. Added `Reverse Proxy & TLS Termination` host-based routing layer (`deployme.in`, `admin.*`, `*.`) above Next.js and Express.
  2. Added `BullMQ Deployment Worker <-> PostgreSQL` (`Prisma SQL (Status / Logs / Metrics)`), `GitHub Platform -> BullMQ Deployment Worker` (`Octokit Tarball`), `Outbox Dispatcher -> Docker Build Sandbox` (`Container Cleanup`), and `Outbox Dispatcher -> Cloudflare R2` (`Route & Artifact Cleanup`).
  3. Made `Express 5 <-> Redis 7` (`e6`) bidirectional (`startArrow=classic;endArrow=classic`).
  4. Adjusted `Route & Artifact Cleanup` (`e16`) and `legend-box` positioning so no line intersects the legend; standardized `fontFamily=Times New Roman;`.

### 8. Figure 4.1 — `diagrams/figure-4.1-use-case-auth-github-upload.drawio`
- **Source Evidence:** `server/src/routes/uploads.ts`, `server/src/services/upload-session.ts`, `server/src/services/r2.ts`.
- **Changes Applied:**
  1. Added `<<External System>> Cloudflare R2` (`actor-r2`) connected to `Upload & Deploy Static Site` (`ext7`) and `Redeploy Existing Upload Project` (`ext8`).
  2. Added UML constraint note `{guard: requires DEPLOY permission — Project Owner / Team Manager+}` attached to `Redeploy Existing Upload Project`.
  3. Standardized `fontFamily=Times New Roman;` and `labelBackgroundColor=#FFFFFF;`.

### 9. Figure 4.2 — `diagrams/figure-4.2-use-case-projects-builds-teams.drawio`
- **Source Evidence:** `server/src/routes/projects.ts` (`POST /projects` vs `POST /projects/import`), `server/src/services/authorization.ts`.
- **Changes Applied:**
  1. Replaced unconditional `<<include>>` (`inc5`) between `Create Team-Scoped Project` and `Execute Isolated Build & Publish` with conditional `<<extend>> [import / deploy triggered]` (`extn5` pointing from extension `uc-build-publish` to base `uc-create-team-proj`).
  2. Connected `Team Manager (MANAGER)` directly to `Import GitHub Repository` (`a-mgr0`).
  3. Connected `Import GitHub Repository` directly to `GitHub Platform` (`ext-gh-0`).
  4. Standardized `fontFamily=Times New Roman;` and `labelBackgroundColor=#FFFFFF;`.

### 10. Figure 4.3 — `diagrams/figure-4.3-use-case-admin-governance.drawio`
- **Source Evidence:** `server/src/routes/auth.ts`, `app/src/app/integrations/oauth/callback/route.ts` (`targetHost === "admin"`).
- **Changes Applied:**
  1. Updated `uc-admin-otp` to `Sign In to Admin Portal (Email OTP / Social OAuth 2.0)` and added `Google Identity` (`ext-gg`) and `GitHub Platform` (`ext-gh`) external actors routed cleanly around other use cases.
  2. Standardized boundary title to `DeployMe Platform — Admin Portal (admin.deployme.in / admin.localhost)`.
  3. Standardized `fontFamily=Times New Roman;` and `labelBackgroundColor=#FFFFFF;`.
