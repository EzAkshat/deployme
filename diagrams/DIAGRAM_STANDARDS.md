# DeployMe — Diagram Notation, Standards & Formatting Rules

This document defines the exact formal standards and academic drawing conventions applied to every diagram generated in `diagrams/`. Formal standards (OMG UML 2.5.1, Crow's Foot / IE ERD notation) are kept strictly distinct from recommended layout and styling practices.

---

## 1. General Academic & draw.io Presentation Rules

### Formal Project Rules (`AGENTS.md` + `drawio` skill)
- **Editable Native Source:** Every diagram is authored as native `mxGraphModel` XML inside `diagrams/*.drawio`.
- **XML Well-Formedness:** Root structure `<mxGraphModel adaptiveColors="auto"><root><mxCell id="0"/><mxCell id="1" parent="0"/>...</root></mxGraphModel>`; unique cell `id`s; **zero** XML comments (`<!-- -->`); escaped HTML entities (`&amp;`, `&lt;`, `&gt;`, `&quot;`) inside attribute values; every edge contains `<mxGeometry relative="1" as="geometry"/>` (never self-closing).
- **A4 Academic Page Framing:** Use standard A4 page geometry (`pageWidth="827" pageHeight="1169"` for portrait or `pageWidth="1169" pageHeight="827"` for landscape at 96 dpi) so all shapes fit comfortably inside printable margins without clipping.
- **Monochrome-Friendly Academic Palette:** High-contrast grayscale fills (`#FFFFFF`, `#F8FAFC`/`#F5F5F5`, `#EBEBEB`), dark charcoal borders/connectors (`#1A1A1A` / `#333333`), readable sans-serif typography (`11–14 pt`), zero decorative gradients or distracting neon colors.
- **Layout Hygiene:** Zero overlapping shapes, minimized connector crossings, consistent alignment, orthogonal or straight semantic routing, and clear title headers matching report figure numbers and captions.

---

## 2. System Architecture Diagram (`Figure 2.1`)

- **Applicable Standard / Convention:** Software Architecture Process & Trust-Boundary Block Diagram (C4 Container-level inspiration; **not** a UML Deployment or Component diagram unless explicitly stereotyped).
- **Required Elements:**
  - Explicit trust/deployment boundary containers (External Clients, Application Tier, Background Workers & Sandbox, Data & Object Persistence, External Cloud Services).
  - Distinct process/runtime nodes with verified ports and technology labels.
  - Database/storage cylinder notation (`shape=cylinder3`) for stateful stores (PostgreSQL, Redis, Cloudflare R2).
  - Directional connectors labeled with actual protocols/mechanisms (`HTTPS`, `HTTP/JSON BFF`, `SSE`, `Prisma / PostgreSQL`, `LISTEN/NOTIFY`, `BullMQ / ioredis`, `Dockerode`, `S3 API`, `Octokit`, `OAuth 2.0`, `Resend API`).
- **Directionality & Naming:** Arrows indicate request initiation, job/data flow, or webhook push direction; dashed arrows (`dashed=1`) denote asynchronous/event-driven channels (polling, Redis pub/queue, `LISTEN/NOTIFY`, webhooks) with an explicit legend.

---

## 3. UML Use Case Diagrams (`Figures 4.1, 4.2, 4.3`)

- **Formal Standard:** **OMG Unified Modeling Language (OMG UML) Version 2.5.1** (Section 18, *UseCases*).
- **Required Elements & Notation:**
  - **System Boundary (Subject):** Named rectangle enclosing all internal use cases (e.g., `DeployMe Platform`).
  - **Actors (`shape=umlActor`):** Placed strictly **outside** the system boundary. Primary human actors on the left; supporting/external system actors on the right (stereotyped `<<External System>>` or cleanly labeled). Internal workers, queues, and database tables are **never** modeled as actors.
  - **Use Cases (`ellipse`):** Verb–noun phrases placed strictly **inside** the system boundary. No `UC-01` IDs unless explicitly required by the report (the report does not require `UC-xx` codes inside the ellipses).
- **Connector & Relationship Rules:**
  - **Communication Association:** Solid line (`endArrow=none`) connecting an actor outside the boundary to a use case inside the boundary.
  - **Actor Generalization:** Solid line with hollow closed triangle arrowhead (`endArrow=block;endFill=0`) pointing from specialized actor to parent actor (e.g., `Super Administrator` → `Site Administrator` → `Authenticated User` → `Visitor`; `Team Owner` → `Team Manager` → `Team Member` → `Authenticated User`; `Project Owner` → `Authenticated User`).
  - **`<<include>>`:** Dashed directed arrow (`dashed=1;endArrow=open;endFill=0`) from **base** use case to **included** use case.
  - **`<<extend>>`:** Dashed directed arrow (`dashed=1;endArrow=open;endFill=0`) from **extension** use case to **base** use case, with optional extension condition in brackets (e.g., `[first-time user]`, `[deployment stuck]`).
- **Project-Specific Constraint:** Exclude retired `ProjectShare` / `Project Collaborator` concepts; represent team-only project collaboration (`Team Member`, `Team Manager`, `Team Owner`) and personal `Project Owner`.

---

## 4. UML Activity Diagrams (`Figures 4.4, 4.5, 4.6`)

- **Formal Standard:** **OMG Unified Modeling Language (OMG UML) Version 2.5.1** (Section 15 & 16, *Activities* & *Actions*).
- **Required Elements & Notation:**
  - **Activity Partitions (Swimlanes):** Vertical swimlanes representing participating tiers/processes (`swimlane`).
  - **Initial Node:** Filled black circle (`ellipse;fillColor=#1A1A1A`).
  - **Action Nodes:** Rounded rectangles (`rounded=1;arcSize=20`) labeled with concise verb phrases.
  - **Control Flow Connectors:** Solid lines with open or classic directional arrowheads (`endArrow=open` or `endArrow=classic`) showing execution order.
  - **Decision & Merge Nodes:** Diamond (`rhombus`) with mutually exclusive bracketed guard conditions (`[valid]`, `[invalid]`, `[first-time user]`, etc.) on outgoing flows from decision nodes.
  - **Fork & Join Nodes:** Thick black synchronization bar where genuine concurrent/parallel execution occurs (when applicable).
  - **Activity Final Node:** Bullseye (outer ring + inner filled black circle) terminating normal/exception flows (or Flow Final `⊗` if only one branch terminates).
- **Common Mistakes Avoided:** Do not omit initial/final nodes; do not leave decision branches unguarded; do not mix ER/flowchart symbols for DB operations inside swimlane actions without UML action semantics.

---

## 5. Entity Relationship Diagrams (`Figures 5.1, 5.2, 5.3`)

- **Formal Notation:** **Crow's Foot (Information Engineering / Barker-IE) Notation** — explicitly specified by `DeployMe_Project_Report_Final.docx` Section 5.1 (*"Figures 5.1 through 5.3 specify the Entity Relationship Diagrams in Crow's Foot notation"*).
- **Required Elements & Notation:**
  - **Entity Boxes:** Structured table/entity rectangles (`shape=table` or swimlane-header entity blocks) showing Entity Name, Primary Key (`PK`), Foreign Keys (`FK`), Unique Keys (`UK`), and essential typed attributes (with nullable `?` / non-null indicators).
  - **Crow's Foot Cardinality & Optionality Markers** (draw.io native `ERone`, `ERmandOne`, `ERzeroToOne`, `ERoneToMany`, `ERzeroToMany` markers):
    - **Mandatory One (`||`):** `ERmandOne`
    - **Optional One (`|o`):** `ERzeroToOne`
    - **Mandatory Many (`|<`):** `ERoneToMany`
    - **Optional Many (`o<`):** `ERzeroToMany`
  - **Directionality & Connector Rules:** No arrowheads (`endArrow` / `startArrow` strictly use Crow's Foot ER markers, never UML `1..*` text or standard arrows). Straight/orthogonal `entityRelationEdgeStyle` or `orthogonalEdgeStyle` connectors.
  - **Consistency with Schema:** All 26 Prisma models, PKs, FKs, unique 1:1 foreign keys (`@unique`), and self-contained tables (`OtpChallenge`, `OAuthLoginChallenge`, `GitHubWebhookDelivery`, `DeploymentQuotaLock`, `DeploymentOutbox`, `ArtifactUploadAttempt`) must match `server/prisma/schema.prisma` exactly. Note schema-only status (`AdministratorAccessGrant`, `AdministratorAccessAudit`) clearly without inventing unimplemented tables.

---

## 6. Authoritative References

1. Object Management Group (OMG), *Unified Modeling Language (OMG UML) Version 2.5.1*, formal/2017-12-05 (Use Cases §18, Activities §15–16).
2. Information Engineering (IE) / Crow's Foot Relational Data Modeling Standard (James Martin / Clive Finkelstein).
3. draw.io Official Skill & XML Reference (`SKILL.md`, `xml-essentials.md`).
4. `DeployMe_Project_Report_Final.docx` (Chapters 2, 3, 4, 5) & `server/prisma/schema.prisma`.
