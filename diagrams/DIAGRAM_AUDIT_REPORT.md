# DeployMe — Academic Diagram Audit Report (Post-Correction Status)

> **Initial Audit Date:** Prior to Stage 1–3 corrections (`diagrams/backup/` holds all 10 untouched originals).  
> **Post-Correction Update:** Reflects all verified corrections applied across Figures `2.1`, `4.1–4.6`, and `5.1–5.3`, validated against `server/prisma/schema.prisma`, `app/` + `server/` implementation, OMG UML 2.5.1, Crow's Foot (Information Engineering) notation, and `project-report/REPORT_TEMPLATE.md`.  
> **Scope Integrity:** Zero changes were made to `app/`, `server/`, `server/prisma/`, `project-report/*.docx`, `project-report/REPORT_TEMPLATE.md`, root `README.md`, `docs/API.md`, `diagrams/deployme-architecture-test.drawio`, or root legacy `DeployMe-UseCase*` files.

---

## 1. Inventory of Existing Diagrams & University Template Alignment

### A. Verified Final Report Diagrams in `diagrams/` (10 Editable `.drawio` + 10 Exported 2x `.png`)

| Fig # | Editable Source (`.drawio`) | Exported Word Asset (`.png`) | Diagram Type | Final Notation & Typography | Report Placement (`DeployMe_Project_Report_Final.docx`) | Final Status |
|---|---|---|---|---|---|---|
| **Figure 2.1** | `diagrams/figure-2.1-system-architecture.drawio` | `diagrams/exports/figure-2.1-system-architecture.png` | System Architecture | Software Block & Boundary Architecture (`A4 Landscape`, `Times New Roman`) | Ch. 2, Sec. 2.1 | **Compliant & Corrected** |
| **Figure 4.1** | `diagrams/figure-4.1-use-case-auth-github-upload.drawio` | `diagrams/exports/figure-4.1-use-case-auth-github-upload.png` | Behavioural (Use Case) | OMG UML 2.5.1 Use Case (`A4 Landscape`, `Times New Roman`) | Ch. 4, Sec. 4.1 | **Compliant & Corrected** |
| **Figure 4.2** | `diagrams/figure-4.2-use-case-projects-builds-teams.drawio` | `diagrams/exports/figure-4.2-use-case-projects-builds-teams.png` | Behavioural (Use Case) | OMG UML 2.5.1 Use Case (`A4 Landscape`, `Times New Roman`) | Ch. 4, Sec. 4.1 | **Compliant & Corrected** |
| **Figure 4.3** | `diagrams/figure-4.3-use-case-admin-governance.drawio` | `diagrams/exports/figure-4.3-use-case-admin-governance.png` | Behavioural (Use Case) | OMG UML 2.5.1 Use Case (`A4 Landscape`, `Times New Roman`) | Ch. 4, Sec. 4.1 | **Compliant & Corrected** |
| **Figure 4.4** | `diagrams/figure-4.4-activity-authentication.drawio` | `diagrams/exports/figure-4.4-activity-authentication.png` | Behavioural (Activity) | OMG UML 2.5.1 Activity with Swimlanes (`A4 Landscape`, `Times New Roman`) | Ch. 4, Sec. 4.2 | **Compliant & Corrected** |
| **Figure 4.5** | `diagrams/figure-4.5-activity-github-deployment.drawio` | `diagrams/exports/figure-4.5-activity-github-deployment.png` | Behavioural (Activity) | OMG UML 2.5.1 Activity with Swimlanes (`A4 Landscape`, `Times New Roman`) | Ch. 4, Sec. 4.2 | **Compliant & Corrected** |
| **Figure 4.6** | `diagrams/figure-4.6-activity-upload-edge-delivery.drawio` | `diagrams/exports/figure-4.6-activity-upload-edge-delivery.png` | Behavioural (Activity) | OMG UML 2.5.1 Activity with Swimlanes (`A4 Landscape`, `Times New Roman`) | Ch. 4, Sec. 4.2 | **Compliant & Corrected** |
| **Figure 5.1** | `diagrams/figure-5.1-erd-domain-overview.drawio` | `diagrams/exports/figure-5.1-erd-domain-overview.png` | Data / Database (ERD Overview) | Crow's Foot IE Notation (`A4 Landscape`, `Times New Roman`) | Ch. 5, Sec. 5.1 | **Compliant & Corrected** |
| **Figure 5.2** | `diagrams/figure-5.2-erd-projects-deployments.drawio` | `diagrams/exports/figure-5.2-erd-projects-deployments.png` | Data / Database (Detailed ERD) | Crow's Foot IE Notation (`A4 Landscape`, `Times New Roman`) | Ch. 5, Sec. 5.1 | **Compliant & Corrected** |
| **Figure 5.3** | `diagrams/figure-5.3-erd-identity-teams-audit.drawio` | `diagrams/exports/figure-5.3-erd-identity-teams-audit.png` | Data / Database (Detailed ERD) | Crow's Foot IE Notation (`A4 Landscape`, `Times New Roman`) | Ch. 5, Sec. 5.1 | **Compliant & Corrected** |

### B. Unchanged Auxiliary & Legacy Artifacts (Documented Only — Not Deleted)
1. **`diagrams/deployme-architecture-test.drawio`:** Preserved untouched test diagram (4-node high-level check); excluded from the report export set in `diagrams/exports/`.
2. **Legacy Root-Level PlantUML Artifacts:** `DeployMe-UseCase.puml/.png/.svg`, `DeployMe-UseCase-ProjectDeployment.puml/.png/.svg`, `DeployMe-UseCase-TeamAdmin.puml/.png/.svg`, `DeployMe-UseCase-test.png`, and `DeployMe-UseCase-Analysis.md` remain untouched on disk and superseded by Figures `4.1–4.3`. They must **not** be inserted into the report because they contain retired `ProjectShare` / `Project Collaborator` terms.
3. **`diagrams/backup/`:** Preserves all 10 pre-correction `.drawio` files verbatim prior to any edits.

---

## 2. Crow's Foot Notation & Prisma Schema Audit (Figures 5.1, 5.2, 5.3) — Final State

- **Notation Fidelity:** All three ERDs strictly use Crow's Foot end markers (`ERmandOne` `||`, `ERzeroToOne` `|o`, `ERzeroToMany` `o<`) matching `server/prisma/schema.prisma`. `ERoneToMany` (`|<`) remains documented in each legend but unused on FK edges because Prisma/PostgreSQL foreign keys do not enforce non-zero minimum child cardinality.
- **26-Model & Logical-Ref Accuracy:**
  - **Figure 5.1:** Now includes all omitted FK and logical links (`User -> TeamInvitation` split as `invitedBy` `||——o<` and `acceptedBy?` `|o——o<`, `User -> ProjectImportRequest` `||——o<`, `Deployment -> ProjectImportRequest` `||——|o`, `Project -> UploadSession` `||——o<`, `User -> UploadSession` `||——o<`, dashed logical `Project -> ArtifactUploadAttempt` `||- - -o<`, `User -> AdministratorAccessAudit` `||——o<`), plus explicit role labels `"actor / target"` (`r20`) and `"req / appr / adm"` (`r22`).
  - **Figure 5.2:** Now includes mandatory `User (ref-user) -> UploadSession` (`||——o<`, labeled `userId (uploader)`), dashed `Project -> ArtifactUploadAttempt` (`Logical Ref (no FK)`), explicit `"Logical Ref (no FK)"` labels on `m13`/`m14`, and an academic legend note stating representative columns are shown for A4 legibility while Tables `5.13–5.28` list full columns.
  - **Figure 5.3:** Split `n8` into separate mandatory `invitedBy` (`||——o<`) and nullable `acceptedBy?` (`|o——o<`) edges; separated multi-role User FKs into explicit individual edges (`actorUserId`, `targetUserId` into `PlatformAdminAudit`; `requesterUserId`, `approverUserId`, `administratorUserId` into `AdministratorAccessGrant`); clarified via legend note that `projectId?` on Admin governance models is a logical scalar reference without a Prisma `@relation` FK.

---

## 3. UML 2.5.1 & Implementation Audit (Figures 4.1–4.6) — Final State

### A. Use Case Diagrams (Figures 4.1, 4.2, 4.3)
- **Figure 4.1:** Added `<<External System>> Cloudflare R2` linked to `Upload & Deploy Static Site` and `Redeploy Existing Upload Project`; added `{guard: requires DEPLOY permission — Project Owner / Team Manager+}` note attached to `Redeploy Existing Upload Project`.
- **Figure 4.2:** Changed `Create Team-Scoped Project` relationship with `Execute Isolated Build & Publish` from unconditional `<<include>>` to conditional `<<extend>> [import / deploy triggered]` (`uc-build-publish` --> `uc-create-team-proj`); linked `Team Manager (MANAGER)` directly to `Import GitHub Repository`; linked `Import GitHub Repository` directly to `GitHub Platform`.
- **Figure 4.3:** Updated sign-in use case to `Sign In to Admin Portal (Email OTP / Social OAuth 2.0)` and added `Google Identity` and `GitHub Platform` external actors alongside `Email Service (Resend)`; unified subject boundary label to `DeployMe Platform — Admin Portal (admin.deployme.in / admin.localhost)`.

### B. Activity Diagrams (Figures 4.4, 4.5, 4.6)
- **Figure 4.4:** Separated cookie construction and relay responsibilities (`Create Session (SHA-256 Hash)` in PostgreSQL & Redis -> `Issue Set-Cookie Header (HttpOnly, SameSite=Lax)` in Express API -> `Relay / Apply Session Cookie (saveSessionCookie to Browser)` in Next.js BFF); added explicit Origin validation and rate-limiting labels to the OAuth flow (`act-api-oauth`, `act-api-cb`).
- **Figure 4.5:** Added explicit UML Fork bars (`fork-tx`, `fork-enqueue`), UML Flow Final `⊗` nodes (`flow-final-202`, `flow-final-outbox`), and a UML Merge diamond (`merge-sse`) before `Broadcast SSE Activity Stream`; converted all non-standard dashed control edges into solid UML open-arrow control flows.
- **Figure 4.6:** Fixed HTTP method to `POST /api/uploads/:id/file`; added explicit multi-file upload loop (`dec-more-files` with `[more files]` and `[all files uploaded]` guards); terminated Part A (Upload Finalization) cleanly at Activity Final after writing `_routes/<sub>.json`; separated Part B (`Independent Visitor HTTP Edge Delivery Request`) behind a labeled dashed partition with its own Initial Node; added `[missing]` -> `404 Site Not Found` and `[not found & !spa]` -> `Return 404 / 404.html` branches alongside `410 Gone`; removed duplicate `Read _routes` text from asset streaming.

---

## 4. System Architecture Audit (Figure 2.1) — Final State

- Added `Reverse Proxy & TLS Termination` host-based routing tier (`deployme.in`, `admin.*`, `*.`) above the platform boundary.
- Added `BullMQ Deployment Worker <-> PostgreSQL` (`Prisma SQL (Status / Logs / Metrics)`), `GitHub Platform -> BullMQ Deployment Worker` (`Octokit Tarball`), `Outbox Dispatcher -> Docker Build Sandbox` (`Container Cleanup`), and `Outbox Dispatcher -> Cloudflare R2` (`Route & Artifact Cleanup`).
- Converted `Express 5 <-> Redis 7` (`e6`) to bidirectional communication.

---

## 5. Export Format & Report Insertion Guidance

- High-resolution 2x `.png` images (`2600x1880` px) have been generated cleanly in `diagrams/exports/` using headless Chromium rendering of `viewer.diagrams.net`.
- **Why `.png` instead of SVG for `.docx` insertion:** draw.io HTML labels render inside `<foreignObject>` elements in SVG exports, which Microsoft Word (`2016–365`) commonly strips or renders blank. Crisp 2x PNG assets preserve `Times New Roman` typography, Crow's Foot heads, and `⊗` Flow Finals identically when inserted into `project-report/DeployMe_Project_Report_Final.docx`.
