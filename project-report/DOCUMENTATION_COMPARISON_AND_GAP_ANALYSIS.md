# DeployMe — Three-Document Academic Report Comparison & Documentation Gap Audit (Phase 1 — Read Only)

> **Audit Mode & Strict Phase-1 Integrity:** Strictly **READ-ONLY**. Zero modifications were made to `DeployMe_Project_Report_Final_With_Diagrams.docx`, `SRS_TEMPLATE.docx`, any `.drawio` source or `.png` export, `app/`, `server/`, or `server/prisma/`.  
> **Authority Hierarchy Applied:**  
> 1. **Document A (`SRS_TEMPLATE.docx` + university front-matter/typing instructions)** — Mandatory university academic requirements.  
> 2. **Document B (`LUMINA_SRS_FINAL_08.pdf`)** — Completed M.Sc. IT presentation benchmark (critically evaluated; project-specific LUMINA content never copied).  
> 3. **Actual DeployMe Repository (`app/`, `server/`, `server/prisma/`)** — Authoritative technical source of truth.  
> 4. **Document C (`DeployMe_Project_Report_Final_With_Diagrams.docx`)** — Document under audit.

---

## 1. Executive Summary

A three-way visual, structural, and code-level comparison was completed across **`SRS_TEMPLATE.docx`** (Document A), **`LUMINA_SRS_FINAL_08.pdf`** (Document B), and **`DeployMe_Project_Report_Final_With_Diagrams.docx`** (Document C), alongside DeployMe's actual TypeScript monorepo (`app/`, `server/`, `server/prisma/`).

### Key Assessment
- **Technical & Visual Substance (Strong):** Document C accurately describes DeployMe's implemented system (`Next.js 16.4.6` BFF, `Express 5.3.0` API, `PostgreSQL` + `Prisma 7.10.0` with `26` models / `12` enums / `41` migrations, `Redis` + `BullMQ` + transactional outbox, isolated non-root Docker builds, Cloudflare R2 edge delivery), cleanly separates retired/partial/planned scope, embeds all `10` validated academic diagrams (`Figures 2.1`, `4.1–4.6`, `5.1–5.3`) and `13` unwatermarked live UI screenshots (`Figures 6.1–6.13`), and reports executed unit tests (`81/81` server + `18/18` app) honestly while leaving `32` unrun Docker integration files marked `Not Executed`.
- **University Template Compliance & Polish (Deficient — Not Yet Submittable):**
  1. Document C was built as an independent custom `.docx` mimicking the university design rather than populating the actual university template files (`SRS_TEMPLATE.docx`, `01_Project_Title_Page_2026-27.docx`, `02_Project_Certificate_2026-27.docx`).
  2. Four unresolved submission placeholders remain on the Title Page and Certificate, accompanied by an internal year contradiction (`2027–2028` on Title Page, Certificate, and every running header vs. `2026–27` / `December 2026` in official templates, Chapter 7, Chapter 10, and migrations).
  3. Seven structural table schemas differ from `SRS_TEMPLATE.docx` (`Table of Content`, `List of Figures`, `List of Tables`, `Hardware`, `Software`, `Data Dictionary`, and `Test Cases`). Notably, Chapter 5 Data Dictionary tables (`Tables 5.3–5.28`) omit `Sr. No.` and `Size` columns, contain **`140 / 246` auto-generated generic column descriptions (`"<field> attribute on <Model>."`)**, suffer identifier wrapping (`onboardingComplete\ndAt`), and omit PostgreSQL `@@index`/`@@unique`/`onDelete` rules.
  4. `Table 2.3` omits several verified mounted routes (`POST /auth/logout` method, `PATCH/DELETE /projects/:projectId/secrets/:secretId`, `PATCH /projects/:projectId/public-build-variables`, `POST /projects/:projectId/github-repository`, `GET /uploads/:uploadId`, `/projects/uploads` alias, `POST /admin/deployments/:deploymentId/cancel`, `GET /integrations/github/callback` & `/repositories`).
- **Critical Finding on Reference Benchmark (`LUMINA_SRS_FINAL_08.pdf`):** LUMINA demonstrates strong university conformance in its `For Development` / `For Deployment` hardware/software tables, 6-column Data Dictionary prose, grouped Chapter 3 & 10 layouts, and strict use of official bordered TOC/LOF/LOT tables. However, LUMINA also contains **serious mistakes we must NOT copy**: it reproduces `SRS_TEMPLATE.docx`'s TOC conflict (`5.1.2` in TOC vs. `5.1.1` in body), copies identical text into `1.2` and `1.3`, omits captions on all `6` Chapter 4 diagrams, skips `Sr. No. 10–11` in `Table 10`, truncates `Fig. 10`'s caption (`"Fig. 10 – Figure showing"`), embeds a watermarked stock photo in `Fig. 12`, omits Chapter 6 figures from LOF, and marks every fault/disconnect scenario `Pass` without test execution metadata.

**Submission Readiness Verdict:** **NOT READY FOR FINAL SUBMISSION.** Require user confirmation of unresolved institutional/date metadata and approval of this audit before executing Phase 2 template reconstruction.

---

## 2. Identity and Role of All Three Source Documents

Workspace and attachment verification established the exact paths, formats, sizes, and page counts below (explicitly distinguishing local workspace files from conversation attachments):

| Source Label | Exact Filename | Verified Location | Format & Size | Page Count | Document Role & Scope |
|---|---|---|---|---:|---|
| **Document A** | `SRS_TEMPLATE.docx` | **Not present in `D:\Projects\deployme-final\`**. Located in conversation attachments: `.user_uploaded\media_1796547518368_b39e1250.docx` *(also `.user_uploaded\media_1796544319447_7d86ff4d.docx`, `.user_uploaded\media_1796548313040_fd26ebee.docx`)*; companion front-matter files in `.user_uploaded\` (`01_Project_Title_Page_2026-27.docx`, `02_Project_Certificate_2026-27.docx`, `03_Acknowledgement.doc`, `04_Abstract.doc`, `Typing_Instructions.docx`, PDFs) and local guide `project-report/REPORT_TEMPLATE.md` | Word `.docx` (`34,712 bytes`) | **13 pages** (`docProps/app.xml`, US Letter `8.5 × 11 in`) | **Official University Template.** Authoritative schema for chapters, front-matter tables (`TOC`, `LOF`, `LOT`), Hardware/Software comparison tables, Functional/Non-Functional requirement columns, 6-col Data Dictionary, and 6-col Test Cases. |
| **Document B** | `LUMINA_SRS_FINAL_08.pdf` | **Not present in `D:\Projects\deployme-final\`**. Located in conversation attachments: `.user_uploaded\media_1796548318776_3bd62738.pdf` and provided visually page-by-page (`pages 1–42`) | PDF `.pdf` (`3,071,886 bytes`) | **42 PDF pages** (`7` front-matter pages + `35` Arabic body pages) | **Completed Reference Report.** Presentation and structural benchmark from another M.Sc. IT group (`Lumina`). Evaluated for presentation only; project-specific technical details never reused. |
| **Document C** | `DeployMe_Project_Report_Final_With_Diagrams.docx` | **Located in local workspace:** `D:\Projects\deployme-final\project-report\DeployMe_Project_Report_Final_With_Diagrams.docx` *(paired PDF render: `DeployMe_Project_Report_Final_With_Diagrams.pdf`, `3,681,190 bytes`)* | Word `.docx` (`5,276,166 bytes`) | **78 PDF/Word pages** (`9` front-matter pages + `69` Arabic body pages `1–69`) | **Document Under Audit.** Latest working DeployMe report with all `10` finalized diagrams inserted across `17` Word sections (Portrait + selective Landscape). *(Note: `DeployMe_Project_Report.docx` and `DeployMe_Project_Report_Final.docx` are identical `2,466,879 B` pre-diagram snapshots.)* |

---

## 3. Extracted Official University Requirements

Derived from Document A (`SRS_TEMPLATE.docx`), official companion files (`01_Project_Title_Page_2026-27.docx`, `02_Project_Certificate_2026-27.docx`, `03_Acknowledgement.doc`/`.pdf`, `04_Abstract.doc`/`.pdf`, `Typing_Instructions.docx`), and `project-report/REPORT_TEMPLATE.md`:

### A. Document Formatting & Layout Rules (`Typing_Instructions.docx` + Front-Matter PDFs)
- **Paper Size & Margins:** `A4`, Normal margins (`1.00 in` top/bottom/left/right). *(Internal conflict: `SRS_TEMPLATE.docx` and `01_Title_Page` XML use US Letter `8.5 × 11 in`, whereas `Typing_Instructions.docx`, `02_Certificate`, `03_Ack.doc`, and `04_Abs.doc` specify/use `A4`.)*
- **Typography:** **`Times New Roman`** across the entire report:
  - Main Chapter Titles (Heading 1): `18 pt Bold` *(note internal conflict: `SRS_TEMPLATE.docx` Heading 1 style defines `16 pt` and Heading 2 defines `Cambria 14 pt`, while `Typing_Instructions.docx` requires `Times New Roman 18 / 16 / 14 / 12 pt`)*.
  - Section Headings (Heading 2): `16 pt Bold`.
  - Sub-section Headings (Heading 3): `14 pt Bold`.
  - Running Text: `12 pt Regular`, Line Spacing `1.5`, Paragraph Spacing `Before: 0 pt`, `After: 0 pt`, Alignment `Justify`.
- **Front-Matter Rules:**
  - **Title Page:** No border, no page number; institute emblem (`image1.png`); Title, University, Degree, Students + Enrollment IDs, Guided by + Designation, BMIIT/UTU/Bardoli, Year & Submission Month.
  - **Certificate:** Decorative `dashDotStroked` border (`sz=24`), no page number, top university watermark + bottom BMIIT emblem (`image1.jpeg`, `image2.png`), footer campus address, Date, certification sentence (`1st Semester of Master of Science in Information Technology`, `academic year 2026–27`), Project Guide + Director (`Dr. Jitendra Nasriwala` in template), and single centered `External Examiner(s)`.
  - **Acknowledgement:** **Double-line page border**, heading `ACKNOWLEDGEMENT`, `12 pt`, `1.5` spacing, `Justify`, **"No paragraph formatting and no Bold"**, no page number.
  - **Abstract:** **Double-line page border**, heading `ABSTRACT`, `12 pt` **Italic**, `1.5` spacing, `Justify`, **"No paragraph formatting"**, no page number.
- **Numbering Rule:** Title Page, Certificate, Acknowledgement, and Abstract carry **no page numbers**; Chapter `1` starts Arabic numbering (`1`).

### B. Required Sections & Mandatory Template Table Schemas (`SRS_TEMPLATE.docx`)
1. `Table of Content` — 5-column bordered table (`Chapters | Particulars | Page No.` with column spans for numbers/subheadings).
2. `List of Figures and Diagrams` — 3-column bordered table (`Figure No. | Figure Description | Page No.`).
3. `List of Tables` — 3-column bordered table (`Table No. | Table Description | Page No.`).
4. **Chapter 1: Introduction** — `1.1 Problem Definition`, `1.2 Project Purpose` (`Purpose` in TOC), `1.3 Project Scope` (`Scope` in TOC).
5. **Chapter 2: Overall Description** — `2.1 Product Perspective / Environment Description`
   - `2.1.1 Hardware Interface / Hardware Specification`: Table (`Specification | For Development | For Deployment`)
   - `2.1.2 Software Interface / Software Specification`: Table (`Software Component | For Development | For Deployment`)
6. **Chapter 3: System Specific Requirements**
   - `3.1 Functional Requirements`: Table (`RN | Description | Comments`)
   - `3.2 Non-Functional Requirements`: Table (`RN | Description | Comments`)
7. **Chapter 4: System Analysis** — `4.1 Use Case Diagrams`, `4.2 Activity Diagrams`.
8. **Chapter 5: System Design** — `5.1 System Design` *(labeled `5.1 Database Design` in TOC)* → `5.1.1 Data Dictionary` *(labeled `5.1.2 Data Dictionary` in TOC)*: Table (`Sr. No. | Field Name | Data Type | Size | Constraints | Description`).
9. **Chapter 6: System Implementation** — `6.1 Screenshots`.
10. **Chapter 7: Testing** — `7.1 Test Cases`: Table (`Sr. No. | Input Field | Input Value | Output Value | Expected Output | Result`).
11. **Chapter 8: Future Enhancement**
12. **Chapter 9: Conclusion**
13. **Chapter 10: Bibliography**

---

## 4. Required Three-Way Comparison Matrices

### Table A — University Template Compliance

| Requirement | Template Location | DeployMe Status | Finding | Required Action |
|---|---|---|---|---|
| **Built directly from official university `.docx`/`.doc` files** | `01_Title`, `02_Cert`, `03_Ack`, `04_Abs`, `SRS_TEMPLATE.docx` | **Non-Compliant** | Document C was authored independently with custom styles rather than populating the supplied `.docx` templates. | Rebuild final report directly on official university templates (`A4`, `Times New Roman`). |
| **Paper Size (`A4`), Normal Margins (`1.00 in`), `Times New Roman` (`18/16/14/12`), `1.5` spacing, `0/0` before/after, Justified body** | `Typing_Instructions.docx`, `REPORT_TEMPLATE.md` | **Compliant** *(with minor layout polish)* | XML check confirms `11907 × 16839` twips (`A4`), `1440` twip margins (`1.0 in`), `<w:docDefaults>` `Times New Roman`, `18/16/14/12 pt`, `line=360` (`1.5`), `after=0`, `jc=both`. | Keep `A4` & `Times New Roman`; explicitly set `rFonts` on heading/caption styles too so no Word theme fallback ever occurs. |
| **Title Page complete metadata & single UTU logo** | `01_Project_Title_Page_2026-27.docx` | **Incomplete (Placeholders)** | UTU logo embedded (`image1.png`); however `[<Guide Designation — To Be Confirmed>]` & `[Submission Month Year — e.g., December 2027]` remain unresolved and year says `2027–2028`. | Obtain user confirmation for Guide designation, month/year, and academic year (`2026–27` vs `2027–2028`). |
| **Certificate layout, date, signatory, border & logos** | `02_Project_Certificate_2026-27.docx` | **Incomplete (Placeholders)** | Both institutional logos (`image1.jpeg`, `image2.png`), campus footer, and `dashDotStroked` border present; Date (`[DD Month, YYYY]`), Director (`[Dr. Jitendra Nasriwala — Confirm Signatory]`), and year (`2027–2028`) unresolved; signature lines overlap faint UTU watermark (`p_02.png`). | Confirm Date, Director, Academic Year; fix spacing above/around watermark and remove signature-line clash. |
| **Acknowledgement & Abstract formatting & double border** | `03_Ack` / `04_Abs` `.doc` & `.pdf` | **Mostly Compliant** | Centered caps titles, no bold on Ack body, full italic on Abs body, no page numbers, justified `12 pt`. Border (`thinThickSmallGap`) renders almost single-thick visually (`p_03.png`, `p_04.png`) vs. `double` thin parallel lines in official instructions. | Switch Sec 3 border to symmetric `<w:pgBorders ... w:val="double">` and place Acknowledgement and Abstract cleanly on one page each (`SRS`/instruction fidelity). |
| **Bordered Front-Matter `TOC` (5-col), `LOF` (3-col), `LOT` (3-col)** | `SRS_TEMPLATE.docx` Tables 1–3 | **Non-Compliant (Style Diff)** | Uses Word dot-leader paragraphs (`toc 1/2/3`) in Roman pages `i–v` instead of bordered university grid tables. *(Content/page numbers themselves are accurate.)* | Rebuild `TOC`, `LOF`, and `LOT` using `SRS_TEMPLATE.docx`'s exact 5-col / 3-col bordered table layouts (confirming Roman numbering `i..v` preference). |
| **Chapter 1 (`1.1`, `1.2`, `1.3`)** | `SRS_TEMPLATE.docx` Ch. 1 | **Compliant** *(improved numbering)* | Adds explicit numbered headings (`1.1`–`1.3`) matching `SRS_TEMPLATE` TOC (`SRS_TEMPLATE` body omits numbers and uses plain `List Paragraph`). Clear prose + `Table 1.1`. | Retain numbered headings `1.1–1.3` and prose + `Table 1.1`. |
| **Chapter 2 (`2.1`, `2.1.1 Hardware`, `2.1.2 Software`)** | `SRS_TEMPLATE.docx` Ch. 2 Tables 4–5 | **Structural Schema Mismatch** | `Table 2.1` and `Table 2.2` replace `Specification \| For Development \| For Deployment` and `Software Component \| For Development \| For Deployment` with custom columns (`Layer \| Technology & Verified Version \| Role`). Adds unrequested `2.1.3`. | Reformat `Table 2.1` & `Table 2.2` to include explicit `For Development \| For Deployment` columns; retain `2.1.3` as a clearly tagged subsection after fixing routes. |
| **Chapter 3 (`3.1 FR`, `3.2 NFR`)** | `SRS_TEMPLATE.docx` Ch. 3 Tables 6–7 | **Adapted (`5-col`/`3-col`)** | `Table 3.1` uses 5 cols (`ID \| Module \| Requirement Title \| Detailed Behavioral Specification \| Status`) and `Table 3.2` uses 3 cols (`ID \| Quality Attribute \| Measurable Requirement & Implemented Control`), expanding template `RN \| Description \| Comments`. | Preserve module, title, and status clarity (or fold into `RN \| Module / Category \| Description \| Comments/Status` matching template intent cleanly). |
| **Chapter 4 (`4.1 Use Case`, `4.2 Activity`)** | `SRS_TEMPLATE.docx` Ch. 4 | **Compliant** *(richer depth)* | Embeds `3` UML 2.5.1 Use Case diagrams + `3` UML 2.5.1 Activity diagrams + `Table 4.1` Actor Hierarchy. Needs brief individual figure walkthroughs and closing prose after `Fig. 4.6`. | Retain all `6` diagrams; add concise walkthrough text per Use Case diagram and closing explanation after `Fig. 4.6`. |
| **Chapter 5 (`5.1`, `5.1.1 Data Dictionary`)** | `SRS_TEMPLATE.docx` Ch. 5 Table 8 | **Schema & Quality Non-Compliant** | Uses `4` cols instead of `6` (`Sr. No. \| Field Name \| Data Type \| Size \| Constraints \| Description`); `140/246` fields have generic `"attribute on <Model>"` text; `25` IDs and `14` FKs use vague boilerplate; missing `@@index`/`onDelete`; orphan unnumbered H3 `Entity Relationship Architecture`. | Rebuild `Tables 5.3–5.28` with 6 official columns (`-` for unsized Postgres types), write genuine descriptions for all `246` fields, widen column widths, document indexes/cascades, and fix H3 structure. |
| **Chapter 6 (`6.1 Screenshots`)** | `SRS_TEMPLATE.docx` Ch. 6 | **Compliant** *(minor gap)* | `13` verified live screenshots (`Figs 6.1–6.13`) + architectural bullets + local env note. Missing UI walkthrough text per screenshot group and `/projects/[projectId]/access` deprecation explanation. | Retain screenshots; add short workflow narration and clarify retired sharing access page. |
| **Chapter 7 (`7.1 Test Cases`)** | `SRS_TEMPLATE.docx` Ch. 7 Table 9 | **Structural Schema Mismatch** | Uses custom `6` cols (`Test Case ID \| Test Scenario \| Test Input \| Expected Result \| Actual Result \| Status`) instead of template `Sr. No. \| Input Field \| Input Value \| Output Value \| Expected Output \| Result`, and mixes executed unit (`TC-01..19`) with unexecuted integration (`TC-20..25`). | Separate executed unit/validation tests from pending Docker integration scenarios (`Table 7.3`), and adopt/map official Table 9 columns clearly. |
| **Chapter 8 (`Future Enhancement`), Ch. 9 (`Conclusion`), Ch. 10 (`Bibliography`)** | `SRS_TEMPLATE.docx` Ch. 8–10 | **Compliant** *(minor improvements)* | All 3 chapters present with verified content. Bibliography lacks category headings, access dates on `[1]–[11]`, and complete citations for Node/PostgreSQL/GitHub App/Google OAuth/Resend. | Retain; group Bibliography like LUMINA's clean category sections and add `[Accessed]` dates + missing stack references. |

---

### Table B — Reference Report (`LUMINA_SRS_FINAL_08.pdf`) Comparison

| Section | LUMINA Presentation | DeployMe Presentation | Difference | Recommendation |
|---|---|---|---|---|
| **Title Page** (`PDF p. 1`) | Green headings, bold UC college/degree, dash-joined roll IDs, Guide name + designation (`Assistant Professor`), UTU emblem, `December 2026`. | Monochromatic black, `22–13 pt` Times New Roman, parenthesized roll IDs, `[<Guide Designation>]` unresolved, `2027–2028 \| [Month Year]`. | LUMINA resolves all details and uses institution color/clean vertical rhythm; DeployMe uses brackets & conflicting `2027–2028`. | Adopt clean hierarchy & complete metadata (keeping DeployMe's clean formal typography unless supervisor requests green highlights). |
| **Certificate** (`PDF p. 2`) | Watermark + BMIIT logo, campus footer, `12th December, 2026`, `academic year 2026–27`. Bug: *"a student of"* for 3 authors; missing line above `External Examiner(s)`. | Watermark + BMIIT logo, campus footer, unresolved Date & Director, `2027–2028`. Signature lines intersect watermark letters. | DeployMe correctly says `"students"` and puts a signature line above `External Examiner(s)`, but retains unresolved placeholders and wrong year. | Fix DeployMe placeholders/year and adjust vertical spacing so Guide/Director lines sit cleanly relative to UTU watermark. |
| **Acknowledgement & Abstract** (`PDF pp. 3–4`) | Single thick black border (not double-line); verbose (`7` Ack paragraphs, `4` Abs paragraphs); Abs body italicized. | Heavy `thinThickSmallGap` border (`p_03.png`); tight (`4` Ack paragraphs, `3` Abs paragraphs); Abs italicized cleanly (`p_04.png`). | DeployMe is tighter and technically richer; both slightly miss a crisp symmetric double-line border. | Keep DeployMe's concise prose; switch border to true crisp `double` border (`1.5 pt` or `2.25 pt`) per PDF instructions. |
| **TOC / LOF / LOT** (`PDF pp. 5–7`) | Official bordered tables (`5-col` TOC, `3-col` LOF, `3-col` LOT). Unnumbered pages. Bugs: copies `5.1.2 Data Dictionary`, skips Ch. 6 in LOF, wrong `Table 14` page (`31` vs `28`). | Dot-leader Word TOC/LOF/LOT (`Roman pp. i–v`), completely accurate page numbers covering all `23` figures & `38` tables. | LUMINA matches `SRS_TEMPLATE.docx` visual table layout; DeployMe guarantees accurate auto-pagination across all figures/tables. | Use `SRS_TEMPLATE.docx`'s exact **bordered 5-col / 3-col tables** populated with **DeployMe's complete & exact page numbers** (`Figures 2.1–6.13` and `Tables 1.1–7.3`). |
| **Chapter 1** (`PDF p. 8`) | Narrative only (`1.1`, `1.2`, `1.3`). Fatal flaw: **`1.2` and `1.3` are 100% identical copy-pasted text.** | Structured intro + crisp bullets in `1.1`, `1.2`, and scope matrix `Table 1.1` in `1.3`. | DeployMe completely avoids LUMINA's duplicate prose bug and gives transparent scope classification. | **Keep DeployMe's Chapter 1** (`1.1`, `1.2`, `1.3 + Table 1.1`). |
| **Chapter 2** (`PDF pp. 9–10`) | `2.1` (4 paragraphs, no architecture diagram!), `2.1.1` (`9` rows) & `2.1.2` (`5` rows) strictly using `For Development \| For Deployment` columns, plain black grid tables, captions below (`Table 1`, `Table 2`). | `2.1` + **`Figure 2.1`** Landscape architecture diagram + `proxy.ts`/routing details; `2.1.1` (`4` rows) & `2.1.2` (`8` rows) use custom columns (`Role / Notes`) without Dev/Deploy split; adds `2.1.3` (`Table 2.3`). | LUMINA's `For Development \| For Deployment` format is vastly clearer and matches `SRS_TEMPLATE.docx`; DeployMe has far superior technical depth (`Figure 2.1`, versions, `2.1.3`). | **Combine best of both:** Keep `Figure 2.1` & `2.1.3` (fixed), and reformat `Table 2.1` & `Table 2.2` into **`For Development \| For Deployment`** columns. |
| **Chapter 3** (`PDF pp. 11–13`) | `3.1` splits FRs by module bullets (`Tables 3–7`, 3 cols `RN \| Description \| Comments`); `3.2` uses `Table 8` (`NFR1–7`). No chapter intro text. | Intro paragraph + unified `Table 3.1` (`FR1–FR22`, 5 cols including `Module` & `Status`) + unified `Table 3.2` (`NFR1–NFR8`). | DeployMe adds vital requirement intro text and `Status` honesty (`Partial`, `Planned`); LUMINA groups FRs neatly by module. | Retain DeployMe's unified tables (or add short module-group overview prose) preserving `ID`, `Category/Module`, `Description`, `Status/Comments`. |
| **Chapter 4** (`PDF pp. 14–19`) | `1` simple Use Case (`p. 7`) + `5` tiny single-lane Activity Diagrams (`pp. 8–12`). **Zero prose, zero printed figure captions**, multiple UML errors (overlapping text `Tap 'Self-Drive'...`, wrong Join bar, missing Merge). | `Table 4.1` Actor Table + `3` UML 2.5.1 Use Case Diagrams (`Figs 4.1–4.3`) + `3` multi-swimlane UML 2.5.1 Activity Diagrams (`Figs 4.4–4.6`) in crisp A4 Landscape with Fork/Merge/Flow Finals. | DeployMe is dramatically stronger technically and in UML 2.5.1 compliance; only lacks short individual explanations per figure & after `Fig. 4.6`. | Keep all `6` DeployMe diagrams untouched; add brief explanatory paragraphs for `Figs 4.1–4.3` and post-`Fig. 4.6`. |
| **Chapter 5** (`PDF pp. 20–24`) | `5.1 System Design` explains local JSON store (no relational DB/ERDs). `5.1.1` presents 5 clean 6-col DD tables (`Tables 9–13`) with `-` for unsized types & specific descriptions (though `Table 10` skips `Sr. No. 10–11`). | `5.1 System Design` + `Table 5.1` + `3` Crow's Foot ERDs (`Figs 5.1–5.3`) + `Table 5.2` (12 enums) + `26` DD tables (`Tables 5.3–5.28`) in 4-col format with `140` generic placeholders. | DeployMe models a real 26-table relational database with valid ERDs, whereas LUMINA executes the **6-column Data Dictionary presentation** cleanly (minus `Table 10` numbering bug). | Adopt LUMINA/template **6-col DD structure** (`Sr. No. \| Field Name \| Data Type \| Size \| Constraints \| Description` with `-` for unsized Postgres types) and write real descriptions for all `246` DeployMe fields. |
| **Chapter 6** (`PDF pp. 25–34`) | `5` hardware photos + `7` mobile UI screens (`Figs 1–12`, unbordered/mixed widths; `Fig. 10` cut-off caption; `Fig. 12` watermarked `alamy` stock image; zero prose). | Analytical overview bullets + local capture note + `13` unwatermarked browser screenshots (`Figs 6.1–6.13`) in clean `#CCCCCC` frames. | DeployMe is vastly cleaner visually and technically authentic; minor improvements: add brief screenshot walkthrough prose & clarify `/projects/[id]/access`. | Keep all `13` DeployMe screenshots; add concise walkthrough paragraphs linking workflows (`Login -> Dashboard -> Import/Upload -> Build -> Admin`). |
| **Chapter 7** (`PDF pp. 35–38`) | Directly starts `7.1 Test cases` (`Table 14`, 6 cols `Sr. No. \| Input Field \| Input Value \| Output Value \| Expected Output \| Result`). Marks all `46` sub-rows `Pass` without showing commands/dates/failures. | `Table 7.1` (Verification commands) + `Table 7.2` (`TC-01..25` custom 6 cols mixing `PASS` unit tests and `Not Executed` integration scenarios) + `Table 7.3` (`32` unexecuted integration files). | DeployMe is academically honest (separates verified unit tests from Docker-blocked integration tests); LUMINA strictly follows `SRS_TEMPLATE.docx` Table 9 columns. | Retain DeployMe's factual honesty (`Table 7.1` & `Table 7.3`) while aligning `Table 7.2` strictly to executed tests using official Table 9 column headers (or clean split). |
| **Chapter 8 & 9** (`PDF pp. 39–41`) | Expanded prose: `7` numbered future items (each with short paragraph), `4` conclusion paragraphs. | `5` bolded-bullet future items, `2` concise dense conclusion paragraphs. | Both strong; LUMINA's spacious subsection spacing in Ch. 8 reads smoothly, while DeployMe is denser and strictly fact-grounded. | Retain DeployMe's `5` genuine future enhancements & conclusion; slightly improve visual breathing room. |
| **Chapter 10** (`PDF p. 42`) | Grouped cleanly under **3 subheadings** (`Research Papers`, `Technical Documentation`, `Learning Resources and Online References`), `[1]–[10]`. No access dates. | Flat ungrouped numbered list `[1]–[12]`. Entry `[12]` cites DeployMe's own repo (`docs/API.md` + `schema.prisma`). No access dates. | LUMINA's 3-category bibliography looks far more polished for an academic report; DeployMe omits stack docs (`Node`, `PostgreSQL`, `GitHub App`, `Google OAuth`, `Resend`, `Zod`, `Pino`). | Group DeployMe's Bibliography into clear categories (e.g., *Standards & Specifications*, *Platform & Framework Documentation*, *Project Repository Artifacts*), add `[Accessed]` dates, and fill missing stack docs. |
| **Header, Footer & Borders** | No running header. Bottom-left Arabic `1..35` + bottom-right slash enrollment IDs (`ID1 / ID2 / ID3`). Uniform thick border on every page (`pp. 2–42`). | Top header (`DeployMe... M.Sc. IT (2027–2028)`) + bottom footer (`Enrollment No.: ... Page X of 69`). No border on Title; distinct borders on Cert/Ack/Abs/Body. | DeployMe differentiates front-matter borders properly per university instructions; header year `(2027–2028)` conflicts with `2026`. | Fix header year or align header/footer policy with supervisor; keep differentiated university front-matter borders. |

---

### Table C — Extra Content in DeployMe Beyond Official Template

| Extra Section / Content | Reason Added | Value to Report | Recommendation |
|---|---|---|---|
| **`2.1.3 Backend REST, SSE, and Edge Delivery Interfaces` (`Table 2.3`)** | Document Express 5 API endpoints, SSE stream, and R2 proxy (`app.ts` + `routes/*.ts`). | **High** — Essential software engineering interface map for a full-stack SaaS platform. | **Retain** (`[Recommended Addition]`); fix missing routes & methods (`POST /auth/logout`, `/projects/uploads`, `/admin/deployments/:id/cancel`, etc.). |
| **`Table 1.1` Scope & Implementation Status Matrix** | Explicitly distinguish Completed, Schema-Only, Retired, and Planned capabilities. | **High** — Prevents examiners from assuming schema-only or retired features are active. | **Retain** inside `1.3 Project Scope`. |
| **`Table 3.1` (`FR1–FR22`, 5 cols) & `Table 3.2` (`NFR1–NFR8`)** | Expand template's `RN \| Description \| Comments` to capture Module & Verification Status. | **High** — Much clearer traceability than bare `FR1 \| ... \| ...`. | **Retain** columns or align header naming gracefully (`RN \| Module \| Requirement & Description \| Status / Comments`). |
| **Expanded Ch. 4 Diagrams (`3` Use Cases, `3` Activity Diagrams, `Table 4.1`)** | Multi-actor SaaS platform (Visitors, Teams `OWNER`/`MANAGER`/`MEMBER`, `SITE_ADMIN`/`SUPER_ADMIN`, 2 ingestion pipelines) cannot fit legibly in `1` Use Case + `1` Activity diagram. | **High** — Justified by multi-tenant domain complexity; verified UML 2.5.1 compliant. | **Retain all 6 diagrams**; add short narrative walkthroughs per figure & post-`Fig. 4.6`. |
| **Expanded Ch. 5 ERDs (`Figs 5.1–5.3`), `Table 5.1`, `Table 5.2` (12 Enums), `H4` `5.1.1.1–26`** | 26-model PostgreSQL/Prisma schema needs visual overview + detailed clusters + enum catalog. | **High** (`Figs 5.1–5.3`, `5.1–5.2`); **Medium** (`H4` subheadings aid scanning). | **Retain** `Figs 5.1–5.3`, `Table 5.1–5.2`; keep or simplify `H4` subheadings; **relocate** unnumbered H3 `Entity Relationship Architecture` cleanly into `5.1` (or `5.1.1`). |
| **`6.1` Local Verification Env Note (`19 projects, 6 teams... Redis Unavailable`)** | Explain why `Figure 6.13` (`/health`) shows `Redis: Unavailable`. | **High** — Factual honesty directly explaining visual screenshot state. | **Retain**. |
| **`Table 7.1` (Command Summary) & `Table 7.3` (32 Unexecuted Integration Files)** | Document real `pnpm test`/`typecheck`/`lint` results separately from Docker-blocked integration tests. | **High** — Protects academic integrity against claiming unexecuted tests passed. | **Retain** (`[Recommended Addition]`); separate cleanly from `Table 7.2`. |
| **Selective A4 Landscape Sections (`Sec 6, 8, 10, 12, 14, 16`) + `PAGEREF _BodyEndPage`** | Prevent tiny unreadable scaling on dense 26-entity ERDs & multi-swimlane diagrams. | **High** — Verified legible on A4 PDF inspection (`pp. 14, 24–26, 28, 30, 32, 35–37`). | **Retain**. |
| **`140` auto-generated `"<field> attribute on <Model>."` + `26` duplicate `"DEFAULT NOW(), DEFAULT now()"` strings** | Automated Data Dictionary generator output artifact. | **Negative (Noise)** — Degrades academic quality and crowds out real documentation. | **Remove / Replace** all `140` filler lines and `26` duplicate `DEFAULT now()` tokens. |

---

### Table D — Missing Content in DeployMe

| Chapter / Section | Missing or Insufficient Content | Why It Matters | Priority |
|---|---|---|---|
| **Title Page & Certificate** | Confirmed Guide designation (`Sapan S. Naik`), Submission Month/Year, Certificate Date, confirmed Director signatory, and reconciled Academic Year (`2026–27` vs `2027–2028`). | Unresolved placeholders (`[...]`) block formal university sign-off and binding. | **Critical** |
| **Front Matter (`TOC`, `LOF`, `LOT`)** | Official bordered university tables (`5-col` TOC, `3-col` LOF, `3-col` LOT) from `SRS_TEMPLATE.docx`. | Mandatory template table structure agreed upon by `SRS_TEMPLATE.docx` and `LUMINA_SRS_FINAL_08.pdf`. | **High** |
| **Chapter 2 (`2.1.1`, `2.1.2`)** | Side-by-side **`For Development`** vs. **`For Deployment`** columns matching `SRS_TEMPLATE.docx` and LUMINA (`Tables 1–2`). | Standardizes comparison of local dev rig vs. production Linux + Docker/R2 host specs. | **High** |
| **Chapter 2 (`2.1.3`)** | Mounted routes omitted from `Table 2.3` (`POST /auth/logout`, `/projects/uploads` alias, `GET /uploads/:uploadId`, `/projects/:id/github-repository`, `/projects/:id/secrets/:secretId`, `/admin/deployments/:id/cancel`, `/integrations/github/callback` & `/repositories`). | Current `Table 2.3` under-reports verified routes and omits HTTP methods (`POST` for logout). | **High** |
| **Chapter 4 (`4.1`, `4.2`)** | Individual prose walkthroughs for `Figures 4.1`, `4.2`, `4.3` and closing workflow narrative after `Figure 4.6`. | Figures should be introduced and interpreted in body text rather than ending a subsection abruptly at a caption. | **Medium** |
| **Chapter 5 (`5.1.1 Data Dictionary`)** | Official **`Sr. No.` and `Size`** columns (`SRS_TEMPLATE.docx` Table 8); meaningful descriptions for **`140 / 246` generic columns**; accurate PK/FK vs. logical-reference distinctions (`25` IDs, `14` FKs); per-table `@@unique`, `@@index`, and `onDelete` (`Cascade`/`Restrict`/`SetNull`) rules. | Core database engineering chapter currently exposes incomplete auto-generated text (`56.9%` filler) and omits `80` schema constraints/indexes. | **Critical** |
| **Chapter 6 (`6.1`)** | Explanation of why `app/src/app/(app)/projects/[projectId]/access/page.tsx` stays in Next.js UI after `ProjectShare` retirement, plus brief workflow narration across the `13` UI screenshots. | Prevents technical reviewers inspecting `app/` from thinking per-project direct user sharing is still active. | **Medium** |
| **Chapter 7 (`7.1 Test Cases`)** | `SRS_TEMPLATE.docx` Table 9 column headers (`Sr. No. \| Input Field \| Input Value \| Output Value \| Expected Output \| Result`), strict separation of executed unit tests vs. unexecuted Docker integration cases, and concrete execution command/timestamp log summary. | Ensures unambiguous compliance with template schema while maintaining strict factual accuracy. | **High** |
| **Chapter 10 (`Bibliography`)** | Category headings (e.g., Technical Docs vs. Standards), `[Accessed]` dates on online URLs `[1]–[11]`, and citations for Node.js, PostgreSQL, GitHub App/Octokit, Google OAuth, Zod, Pino, and Resend. | Strengthens academic citation completeness across all technologies named in Table 2.2. | **Medium** |

---

### Table E — Technical Accuracy Verification (Against `app/`, `server/`, `server/prisma/`)

| Report Statement | Actual Implementation Evidence | Accuracy Status | Correction Required |
|---|---|---|---|
| **Monorepo Stack (`Table 2.2`):** Next.js `16.4.6`, React `19.3.0`, Tailwind `4.3.3`, Express `5.3.0`, TS `7.0.2` (server) / `^5` (app), Prisma `7.10.0`, BullMQ `6.4.0`, Redis `ioredis 6.0.0`, `dockerode 5.0.1`, `@aws-sdk/client-s3 3.1161.0`, `@octokit/app 16.1.4`, `Resend 6.34.1`, `Zod 4.6.7`, `Pino 10.4.0` | Verified verbatim in root `package.json`, `app/package.json`, and `server/package.json`. Windows `--webpack` build workaround also verified in `README.md:84`. | **Implemented & Verified** | None (keep exact verified versions inside new `For Development \| For Deployment` layout). |
| **Host-separated Admin Portal & Routes (`2.1`, `app/src/proxy.ts`)** | `app/src/proxy.ts` inspects `Host` / `X-Forwarded-Host`, rewrites `ADMIN_ORIGIN` cleanly to `/admin/*` with `X-Robots-Tag: noindex, nofollow`, and redirects `/admin/*` on `APP_ORIGIN` (`307`). | **Implemented & Verified** | None. |
| **`Table 2.3` Backend REST/SSE Summary** | `server/src/app.ts:120–194` & `server/src/routes/*.ts` confirm `/integrations/github` (report matches `app.ts`, whereas repo `docs/API.md` is stale!) and `/health`, `/ready`, `/ready/deployments`. However `Table 2.3` omits `POST /auth/logout`, `/projects/uploads` mount alias, `GET /uploads/:uploadId`, `PATCH/DELETE /projects/:id/secrets/:secretId`, `PATCH /projects/:id/public-build-variables`, `POST /projects/:id/github-repository`, `GET /projects/:id/deployments/:deploymentId`, `GET /integrations/github/callback` & `/repositories`, `POST /admin/deployments/:id/cancel`. | **Partially Inaccurate (Omissions)** | Update `Table 2.3` directly from `server/src/app.ts` & `routes/*.ts`. *(Do NOT rely on stale `docs/API.md` entries like `/workers/presence` or `/github/*`.)* |
| **Team-Only RBAC & Retired `ProjectShare` (`1.3`, `4.1`, `Table 1.1`)** | `server/prisma/migrations/20261203003000_retire_project_share_and_add_deployment_index` dropped `ProjectShare`; `projects.ts:776, 816` return `410 PROJECT_SHARING_DISABLED`; `app/src/app/(app)/projects/[projectId]/access/page.tsx` renders migration notice UI via `GET /projects/:projectId/access`. | **Retired / Supported Transition Notice** | Add 1–2 sentences in Chapter 6 explaining why `/projects/[projectId]/access` remains in `app/` as a team-migration notice. |
| **`AdministratorAccessGrant` & `AdministratorAccessAudit` (`FR21`, `Tables 5.19–5.20`, `Fig. 5.1/5.3`)** | Defined in `server/prisma/schema.prisma` with enums; zero routes/UI implemented (`admin.ts` has no grant routes). Correctly marked `Partial (Schema Only)` in `Table 1.1` / `FR21` and `(Schema Only)` in ERDs. | **Schema-Defined Only** | Keep consistently separated from implemented Admin Portal features. |
| **Custom Domains (`FR22`), PR Previews, SSR Runtimes (`Table 1.1`, `Ch. 8`)** | No implementation exists in `server/` or `app/`; edge delivery handles `*.deployme.in` / `/sites/:subdomain/*` static R2 assets only. Correctly listed under `Planned` and `Chapter 8`. | **Planned** | None. |
| **Prisma Schema (`26` Models, `12` Enums, `41` Migrations, `artifactSizeBytes Int?`)** | Verified exact count (`26` models, `12` enums, `41` migration directories, `Deployment.artifactSizeBytes Int?` at `schema.prisma:240`). However `Tables 5.3–5.28` mislabel hard Prisma FKs (`Deployment.projectId`, etc.) as `"Foreign key or logical reference..."`. | **Schema Accurate / DD Wording Flawed** | Separate enforced Prisma `@relation` FKs cleanly from logical non-FK references (`DeploymentOutbox`, `ArtifactUploadAttempt`, `PlatformAdminAudit.projectId?`, `AdministratorAccessGrant.projectId?`). |
| **Automated Tests (`Table 7.1`, `7.2`, `7.3`)** | Verified live via `pnpm test`: `DeployMeServer test:unit` passed `81/81` (14 files / 26 suites); `deployme-app test` passed `18/18` (5 `.test.mjs` files). `32` `.test.ts` files in `server/test/integration/` require Docker `compose.test.yml` and were honestly left `Not Executed`. | **Implemented & Verified (Unit) / Honest (Integration)** | Keep unit vs. integration distinction strict; fix table structure only. |
| **Academic Year `2027–2028` (`P[21]`, `P[27]`, Headers)** | Conflicts with official template `2026–27` (`12th December, 2026`), Chapter 7 `December 4, 2026`, Chapter 10 `2026`, and latest migration `20261203003000`. | **Inconsistent / Unconfirmed** | Confirm exact submission academic year with user. |

---

### Table F — Formatting Issues

| Page / Section | Current Appearance | Template / Reference Comparison | Recommended Correction |
|---|---|---|---|
| **Title Page (`PDF p. 1`)** | Unresolved brackets (`[<Guide Designation>]`, `[Submission Month Year]`), `2027–2028`. Parenthesized roll IDs. | `01_Project_Title_Page_2026-27.docx` & LUMINA (`PDF p. 1`) show complete guide title (`Assistant Professor`), submission month/year (`December 2026`), no brackets. | Resolve all placeholders with user and format identically on `A4` `Times New Roman`. |
| **Certificate (`PDF p. 2`)** | Dashed border, Logos present, unresolved `[DD Month, YYYY]` and `[Dr. Jitendra Nasriwala — Confirm Signatory]`; Guide/Director/Examiner signature lines cut across faint UTU watermark letters (`p_02.png`). | `02_Certificate` sets official watermark/footer/logos/`12th December, 2026`/`2026–27`. *(LUMINA had missing examiner line + singular typo.)* | Confirm Date/Director/Year; adjust vertical whitespace so signatory blocks align cleanly around watermark/emblems. |
| **Ack & Abstract (`PDF pp. 3–4`)** | `thinThickSmallGap` renders as one thick band with almost invisible inner hairline (`p_03.png`, `p_04.png`). Body spacing/no-bold/italic/no-page-no. all match rules. | `03_Ack_Instruction.pdf` & `04_Abs_Instruction.pdf` specify clean symmetric double-line border; `LUMINA` used single thick border (also non-compliant). | Use clean symmetric `<w:pgBorders ... w:val="double">` on dedicated Acknowledgement and Abstract pages. |
| **TOC / LOF / LOT (`PDF pp. 5–7`)** | Tab-leader Word TOC paragraphs (`toc 1/2/3`) on Roman `i–v`. `LOF`/`LOT` captions/page numbers 100% accurate. | Both `SRS_TEMPLATE.docx` and `LUMINA` use bordered tables (`5-col` TOC, `3-col` LOF, `3-col` LOT). *(LUMINA omits Roman numbers and Ch. 6 figures.)* | Convert to official bordered grid tables populated with all `23` figures and `38` tables cleanly paginated. |
| **Running Header & Footer (`PDF pp. 5–78`)** | Top header `DeployMe... M.Sc. IT (2027–2028)` + bottom footer `Enrollment No.: ..., ... Page i / Page 1 of 69`. Single thin border with bottom-right shadow (`shadow="1"`). | `SRS_TEMPLATE.docx` uses `single shadow="1"` border with **no** header/footer; LUMINA puts no header and bottom-left page + bottom-right slash IDs. | Fix `(2027–2028)` year in headers; confirm whether to keep DeployMe's clean `Page X of Y` footer + header or remove header to mirror LUMINA/`SRS_TEMPLATE`. |
| **Chapter 2 & 7 Table Styling (`p_16.png`, `p_71.png`)** | Dark navy shaded headers (`#1B365D` style) + custom columns. Clean `Times New Roman` typography. Mid-token wraps (`MAX_TARBALLS=\n2048`, `DeploymentService\nError`). | `SRS_TEMPLATE.docx` & LUMINA use unshaded black-bordered tables with explicit `For Development \| For Deployment` and `Sr. No. \| Input Field...` columns. | Adopt template column schemas cleanly; adjust column widths / non-breaking wraps to stop awkward mid-identifier splits. |
| **Chapter 5 Data Dictionary (`p_39.png`)** | 4 columns; `onboardingComplete\ndAt` breaks mid-word; `"attribute on User."` repeats visibly; `TableCaption` sits above table. | `SRS_TEMPLATE.docx` Table 8 & LUMINA (`pp. 20–24`) use **6 columns** (`Sr. No. \| Field Name \| Data Type \| Size \| Constraints \| Description`), clean column widths, zero filler text. | Switch to 6-col schema (`-` for unsized Postgres types), widen `Field Name`, write real descriptions, fix mid-word wrapping. |
| **Chapter 6 Prose Wrap (`p_63.png`)** | `next build --\nwebpack` wraps across `--`. Clean bordered screenshot frames, captions centered below. | Clearer UI framing and genuine images than LUMINA's unframed mixed-size screens & watermarked `Fig. 12`. | Keep screenshot frames; use non-breaking hyphen (`U+2011`) in `--webpack` and add brief UI workflow walkthroughs. |
| **Chapter 2–5 Diagram Captions (`page_14.png`, `page_35.png`)** | Internal `.png` header prints `"Figure 2.1: ..."` inside image box AND Word prints `"Figure 2.1: ..."` again directly below the frame. | Minor visual duplication (`diagram PNG` already exported; Phase 1 locks `.drawio`/`.png`). | Retain finalized PNGs untouched (per constraint) or note as optional future export refinement only if user requests diagram edits later. |

---

## 5. Deep-Dive Investigation of the 12 Priority Questions (Prompt Section 7)

1. **Unresolved Title-Page & Certificate Placeholders:**  
   Verified **4 unresolved placeholders** in `DeployMe_Project_Report_Final_With_Diagrams.docx` (`[<Guide Designation — To Be Confirmed>]` on p. 1; `[Submission Month Year — e.g., December 2027]` on p. 1; `Date: [DD Month, YYYY]` on p. 2; `[Dr. Jitendra Nasriwala — Confirm Signatory]` on p. 2) plus conflicting **`Academic Year: 2027–2028`** (on Title Page, Certificate, and **every** body/front header `header4.xml–header17.xml`) vs. `2026–27` (`December 2026`) in university templates and repository timestamps.
2. **Chapter 5 Data Dictionary Numbering Inconsistency (`5.1.2` vs. `5.1.1`):**  
   Checked independently across all three sources:
   - **`SRS_TEMPLATE.docx`:** Internal conflict! Its **Table of Content (Table 1)** reads `5.1 Database Design` → **`5.1.2 Data Dictionary`** (skipping `.1`), whereas its **Chapter 5 body** reads `5.1 System Design` → **`5.1.1 Data Dictionary`**.
   - **`LUMINA_SRS_FINAL_08.pdf`:** **Reproduces the exact template conflict verbatim** (`5.1 Database Design` / **`5.1.2 Data Dictionary`** in TOC `PDF p. 5` vs. `5.1 System Design` / **`5.1.1 Data Dictionary`** in body `PDF p. 20`) because its TOC was manually typed from `SRS_TEMPLATE.docx`.
   - **`DeployMe_Project_Report_Final_With_Diagrams.docx`:** Keeps TOC and Body synchronized (`5.1 System Design` → unnumbered H3 `Entity Relationship Architecture` → `5.1.1 Data Dictionary`), which introduces an orphan unnumbered H3 in TOC.
   - **Recommended Resolution:** Either (a) fold ERD overview prose directly under `5.1 System Design` so **`5.1.1 Data Dictionary`** cleanly follows `5.1`, OR (b) number **`5.1.1 Entity Relationship Architecture`** + **`5.1.2 Data Dictionary`** under `5.1 System Design (Database Design)` — which yields zero skipped numbers, zero orphan headings, AND aligns `5.1.2 Data Dictionary` with the printed university TOC!
3. **Additional Chapter 2 Interface Subsection (`2.1.3`):**  
   Highly valuable addition bridging Next.js BFF and Express 5 REST/SSE/Edge routes (`Table 2.3`). Should be retained as `[Recommended Addition]` under `2.1`, after correcting the omitted routes and HTTP methods listed in Table E.
4. **Additional Architecture (`Fig. 2.1`) and ERD Material (`Figs 5.1–5.3`):**  
   Both `Figure 2.1` and the 3-part Crow's Foot ERDs (`Figures 5.1–5.3`) are essential because DeployMe is a distributed 4-process system backed by a 26-model PostgreSQL schema (unlike LUMINA's schema-less JSON store). Retain cleanly.
5. **Extensive Data Dictionary Size & Readability (26 Tables, 246 Fields):**  
   Visual check (`p_39.png`) revealed cramped narrow Column 1 causing `onboardingComplete\ndAt` mid-word breaks, 4-column schema mismatch against template Table 8, **`140 / 246` generic `"<field> attribute on <Model>."`** strings, **`25`** ambiguous PK descriptions, **`14`** `"or logical reference"` mislabelings, **`26`** duplicate `DEFAULT NOW(), DEFAULT now()` entries, and missing `80` schema `@@index`/`@@unique`/`onDelete` notes. When adapting `SRS_TEMPLATE.docx` Table 8 to PostgreSQL/Prisma, **do NOT invent byte sizes** for variable/unsized types (`Int`, `BigInt`, `Boolean`, `Float`, `DateTime`, `Json`, `String` CUID/Text, `Enum`) — use **`-`** cleanly just as both `SRS_TEMPLATE.docx` (`Int | -`) and `LUMINA` (`Int | -`, `Double | -`) do, and state declared limits (`VarChar(63)`, `VarChar(255)`, `VarChar(1000)`) where explicitly annotated with `@db.VarChar(n)` in `schema.prisma`!
6. **Functional & Non-Functional Requirements Table Structure (Chapter 3):**  
   DeployMe's `Table 3.1` (`5` cols: `ID | Module | Requirement Title | Detailed Behavioral Specification | Status`) is superior in clarity and scope honesty to `SRS_TEMPLATE.docx`'s minimal `RN | Description | Comments` (`LUMINA` used multiple `3`-col tables by module without status tracking). Retain DeployMe's detail (or consolidate `Module / Status` inside `Comments` if strict 3-col matching is desired by the guide).
7. **Screenshot Captions & Evidence (Chapter 6):**  
   DeployMe's `13` unwatermarked live UI screenshots (`localhost:3001` & `admin.localhost:3001`, clean `#CCCCCC` frames, matching captions & LOF) strictly outperform LUMINA's unframed mixed-ratio figures, truncated `Fig. 10` caption, and watermarked stock `Fig. 12`. Add brief workflow narration connecting each group and note the `access/page.tsx` team-migration screen.
8. **Testing Claims & Unexecuted Integration Tests (Chapter 7):**  
   DeployMe truthfully reports `81/81` server + `18/18` frontend unit assertions (`pnpm test`) and marks `32` Docker integration files (`TC-20..25`, `Table 7.3`) `Not Executed`. Fix the mixing of `PASS` unit tests and `Not Executed` scenarios in one `Table 7.2`, and format executed test cases cleanly to align with `SRS_TEMPLATE.docx` Table 9 (`Sr. No. | Input Field | Input Value | Output Value | Expected Output | Result` or equivalent clear split).
9. **Figure & Table List Consistency:**  
   DeployMe's LOF (`23` figures) and LOT (`38` tables) are 100% consistent with body captions and PDF pages — far better than LUMINA (which drops all `12` Ch. 6 figures from LOF and gives wrong page `31` for `Table 14`). In Phase 2, preserve DeployMe's 100% caption/page accuracy inside `SRS_TEMPLATE.docx`'s bordered 3-column table format.
10. **Header, Footer & Page-Numbering Consistency:**  
    Title/Cert/Ack/Abs correctly omit page numbers; TOC/LOF/LOT use Roman `i–v`; Chapters `1–10` use continuous Arabic `Page 1 of 69` – `Page 69 of 69` across Portrait/Landscape breaks via `PAGEREF _BodyEndPage`. Fix `(2027–2028)` in headers (`header4.xml–header17.xml`).
11. **Bibliography Quality (Chapter 10):**  
    All `12` references exist and are relevant, but the flat list lacks LUMINA's clean category grouping (`Research / Standards`, `Technical Documentation`, `Repository Artifacts`), lacks `[Accessed]` dates, and omits stack entries (`Node.js`, `PostgreSQL`, `GitHub App / Octokit`, `Google OAuth / OIDC`, `Zod`, `Pino`, `Resend`).
12. **Repeated or Unnecessary Technical Explanations:**  
    Overall prose across Chapters `1–9` is concise and non-repetitive (unlike LUMINA's duplicate `1.2`/`1.3`). Repetition is concentrated almost entirely inside **Chapter 5 Data Dictionary tables** (`140` generic attribute lines, `26` duplicate `DEFAULT NOW(), DEFAULT now()`, `25` identical `"autoincrement integer or cuid string"` ID lines) and the duplicated internal diagram figure title vs. Word caption below (`page_14.png`, `page_35.png`).

---

## 6. Errors & Inconsistencies Found in Template (`SRS_TEMPLATE.docx`) and Reference (`LUMINA_SRS_FINAL_08.pdf`)

Do **not** blindly replicate mistakes from either source in Phase 2:

### A. Inside `SRS_TEMPLATE.docx` & Companion Instructions
1. **Chapter 5 Numbering & Title Conflict:** TOC lists `5.1 Database Design` → `5.1.2 Data Dictionary`, whereas body lists `5.1 System Design` → `5.1.1 Data Dictionary`.
2. **Page Size & Font Self-Contradiction:** `SRS_TEMPLATE.docx` & `01_Project_Title_Page_2026-27.docx` use **US Letter** (`8.5 × 11 in`), `Calibri 11 pt` / `16 pt` H1 / `Cambria 14 pt` H2, `1.15` spacing — directly contradicting `Typing_Instructions.docx`, `02_Certificate`, `03_Ack.doc`, and `04_Abs.doc` (**`A4`**, **`Times New Roman`**, `18/16/14/12 pt`, `1.5` spacing, `0/0`).

### B. Inside `LUMINA_SRS_FINAL_08.pdf`
1. **Copied Template TOC Bug (`PDF p. 5` vs `p. 20`):** `5.1 Database Design` / `5.1.2 Data Dictionary` in TOC vs. `5.1 System Design` / `5.1.1 Data Dictionary` in body; residual Word dotted-blue spellcheck underlines in TOC `2.1.1–2.1.2`.
2. **Certificate (`PDF p. 2`):** Says `"a student of 1st Semester"` for three students; omits horizontal signature line above `External Examiner(s)`.
3. **Copy-Pasted Chapter 1 Sections (`PDF p. 8`):** `1.2 Project Purpose` and `1.3 Project Scope` are word-for-word identical.
4. **Chapter 4 Diagram & UML Defects (`PDF pp. 14–19`):** Zero printed figure captions underneath any of the `6` diagrams; UML Use Case uses `<<include>>` on mutually exclusive driving modes; Activity Diagrams contain `"Recieve"` typo, unclosed quote `'System Ready`, `"Tap 'Self-Drive' ButtonTap 'Self-Drive' Button"` overlapping label, and a Sync/Join bar misused instead of a Merge diamond.
5. **Data Dictionary Gaps (`PDF p. 21`):** `Table 10` jumps `Sr. No.` `9 → 12` (missing `10` and `11`); `leftPwm / rightPwm` and `trim_left / trim_right` combine two fields per row.
6. **Chapter 6 & List of Figures (`PDF pp. 6, 25–34`):** `12` screenshot figures (`Fig. 1–12`) are omitted from `List of Figures`; `Fig. 10` caption is cut off (`"Fig. 10 – Figure showing"`); `Fig. 12` shows a watermarked `alamy` stock road photo; zero narrative text exists in Ch. 6.
7. **Chapter 7 (`PDF pp. 7, 35–38`):** LOT lists `Table 14` on Page `31` though Chapter 7 starts on Body p. `28`; every error/hardware-disconnect case claims `Pass` without execution log/date/unit-vs-system context.

---

## 7. Recommended Final Report Structure (Phase 2 Blueprint)

Clearly categorized by governance origin (`[Mandatory Template]`, `[Ref-Inspired]`, `[Project Addition]`, `[Fix Mistake]`, `[Needs Confirmation]`):

- **Front Matter (Unnumbered Pages)**
  - **Title Page** — `[Mandatory Template]` + `[Needs Confirmation: Year, Submission Month, Guide Designation]` (`01_Project_Title_Page_2026-27.docx` structure normalized to `A4` & `Times New Roman`).
  - **Certificate** — `[Mandatory Template]` + `[Needs Confirmation: Year, Date, Director Name]` (`02_Project_Certificate_2026-27.docx` border/logos/footer/single Examiner layout, clean spacing around watermark).
  - **Acknowledgement** — `[Mandatory Template]` (dedicated single page, symmetric crisp double-line border, `12 pt Times New Roman` Regular, `1.5`, Justify).
  - **Abstract** — `[Mandatory Template]` (dedicated single page, symmetric crisp double-line border, `12 pt Times New Roman` Italic, `1.5`, Justify).
- **Front-Matter Indices (Roman Numerals `i, ii, ...`)**
  - **Table of Content** — `[Mandatory Template + Ref-Inspired]` (bordered 5-col grid table `Chapters | Particulars | Page No.`, accurately updated for all chapters/subsections).
  - **List of Figures and Diagrams** — `[Mandatory Template + Ref-Inspired]` (bordered 3-col grid table covering all `23` figures `2.1`, `4.1–4.6`, `5.1–5.3`, `6.1–6.13` with exact page numbers).
  - **List of Tables** — `[Mandatory Template + Ref-Inspired]` (bordered 3-col grid table covering all tables with exact page numbers).
- **Main Body (`A4`, `Times New Roman` `18/16/14/12 pt`, `1.5` spacing, `Before/After = 0`, Justify; Arabic `1..N` continuous across Portrait & Landscape diagram sections `[Project Addition]`)**
  - **Chapter 1: Introduction** `[Mandatory Template]`
    - `1.1 Problem Definition`
    - `1.2 Project Purpose`
    - `1.3 Project Scope` *(with `Table 1.1` Scope Status Matrix `[Project Addition]`)*
  - **Chapter 2: Overall Description** `[Mandatory Template]`
    - `2.1 Product Perspective / Environment Description` *(with `Figure 2.1` System Architecture `[Project Addition]`)*
      - `2.1.1 Hardware Interface / Hardware Specification` *(Rebuilt `Table 2.1` in `Specification | For Development | For Deployment` format `[Ref-Inspired + Mandatory Template]`)*
      - `2.1.2 Software Interface / Software Specification` *(Rebuilt `Table 2.2` in `Software Component | For Development | For Deployment` format `[Ref-Inspired + Mandatory Template]`)*
      - `2.1.3 Backend REST, SSE, and Edge Delivery Interfaces` **`[Project Addition]`** *(Updated `Table 2.3` `[Fix Mistake]`)*
  - **Chapter 3: System Specific Requirements** `[Mandatory Template]`
    - `3.1 Functional Requirements` *(Intro + `Table 3.1` `FR1–FR22`)*
    - `3.2 Non-Functional Requirements` *(Intro + `Table 3.2` `NFR1–NFR8`)*
  - **Chapter 4: System Analysis** `[Mandatory Template]`
    - `4.1 Use Case Diagrams` *(`Table 4.1` Actor Hierarchy `[Project Addition]` + individual walkthrough prose + `Figures 4.1–4.3`)*
    - `4.2 Activity Diagrams` *(Walkthrough prose + `Figures 4.4–4.6` + closing summary after `Fig. 4.6`)*
  - **Chapter 5: System Design** `[Mandatory Template]`
    - `5.1 System Design` *(Architecture patterns + `Table 5.1` Schema Domain Breakdown)*
      - `5.1.1 Entity Relationship Architecture` **`[Project Addition]`** *(or fold prose into `5.1` — see recommended Chapter 5 resolution above)* (`Figures 5.1–5.3`)
      - `5.1.2 Data Dictionary` *(or `5.1.1 Data Dictionary` if `5.1` absorbs ERD text)* *(`Table 5.2` 12 Enums + `Tables 5.3–5.28` rebuilt in 6-col format `Sr. No. | Field Name | Data Type | Size | Constraints | Description`, zero generic filler, per-table `@@unique`/`@@index`/`onDelete` notes `[Fix Mistake + Mandatory Template]`)*
  - **Chapter 6: System Implementation** `[Mandatory Template]` *(verified modules + env note + `/projects/[projectId]/access` deprecation clarification)*
    - `6.1 Screenshots` *(`Figures 6.1–6.13` with concise workflow walkthrough text)*
  - **Chapter 7: Testing** `[Mandatory Template]` *(`Table 7.1` Verified Commands `[Project Addition]`)*
    - `7.1 Test Cases` *(Executed unit/validation test cases formatted cleanly to `SRS_TEMPLATE.docx` Table 9 structure + separate `Table 7.3` Inventory of `32` Unexecuted Docker Integration Suites)*
  - **Chapter 8: Future Enhancement** `[Mandatory Template]`
  - **Chapter 9: Conclusion** `[Mandatory Template]`
  - **Chapter 10: Bibliography** `[Mandatory Template]` *(Categorized `[Ref-Inspired]`, `[Accessed]` dates added, missing stack docs cited `[Fix Mistake]`)*

---

## 8. Prioritized Correction Plan

### Priority 1 — Critical (Blockers Requiring User Confirmation & Template Rebuild)
1. **Resolve Metadata Placeholders (`[Needs Confirmation]`):** Confirm exact **Academic Year** (`2026–27` vs `2027–2028`), **Submission Month/Year**, **Certificate Date**, **Sapan S. Naik**'s designation, and Director signatory (**Dr. Jitendra Nasriwala**). Update Title Page, Certificate, AND all running headers (`header*.xml`) consistently.
2. **Anchor Phase 2 on Exact Official University Template Files:** Build directly upon `01_Project_Title_Page_2026-27.docx`, `02_Project_Certificate_2026-27.docx`, `03_Acknowledgement.doc`, `04_Abstract.doc`, and `SRS_TEMPLATE.docx` (unified to `A4` page size + explicit `Times New Roman` on all styles/runs, preserving our selective A4 Landscape sections for the `10` diagrams).
3. **Rewrite & Reformat Chapter 5 Data Dictionary (`Tables 5.3–5.28`):** Convert from `4` columns to `SRS_TEMPLATE.docx`'s **`6` columns** (`Sr. No. | Field Name | Data Type | Size | Constraints | Description`, using `-` cleanly for unsized Postgres types and declared limits for `@db.VarChar`), eliminate all **`140` `"<field> attribute on <Model>."`** strings, fix `25` ID & `14` FK/logical-ref labels, remove `26` duplicate `DEFAULT NOW(), DEFAULT now()` tokens, prevent mid-word identifier breaks (`onboardingCompletedAt`), and list per-table `@@unique`, `@@index`, and `onDelete` actions.

### Priority 2 — High (Template Table Compliance & Code Accuracy)
4. **Convert Front-Matter Indices & Ch. 2 / Ch. 7 Tables:** Rebuild `Table of Content` (`5-col`), `List of Figures` (`3-col`), `List of Tables` (`3-col`), `Table 2.1` (`For Development | For Deployment`), `Table 2.2` (`For Development | For Deployment`), and `7.1 Test Cases` (`Sr. No. | Input Field | Input Value | Output Value | Expected Output | Result`), separating executed unit assertions from unexecuted integration suites.
5. **Correct `Table 2.3` Endpoint Accuracy:** Add missing mounted methods/paths from `server/src/app.ts` & `routes/*.ts` (`POST /auth/logout`, `/projects/uploads` mount alias, `GET /uploads/:uploadId`, `/:secretId` on `PATCH`/`DELETE`, `PATCH /projects/:id/public-build-variables`, `POST /projects/:id/github-repository`, `GET /projects/:id/deployments/:deploymentId`, `GET /integrations/github/callback` & `/repositories`, `POST /admin/deployments/:id/cancel`).
6. **Resolve Chapter 5 TOC vs. Body Numbering Ambiguity:** Standardize on `5.1 System Design` -> `5.1.1 Entity Relationship Architecture` -> `5.1.2 Data Dictionary` (or `5.1` -> `5.1.1 Data Dictionary` after explicit guide preference check) so TOC and body match with zero orphan H3s.

### Priority 3 — Medium (Academic Prose, Border & Citation Polish)
7. **Fix Front-Matter Borders & Pagination:** Give `Acknowledgement` and `Abstract` clean crisp symmetric `double` borders on dedicated single pages; clean Certificate watermark/line spacing.
8. **Close Narrative & Clarity Gaps:** Add Chapter 2 opening bridge, Chapter 3 framing prose, individual explanations for `Figures 4.1–4.3`, closing explanation after `Figure 4.6`, Chapter 6 screenshot workflow walkthrough + `/projects/[projectId]/access` deprecation note, and fix `--webpack` / identifier wrapping.
9. **Upgrade Chapter 10 Bibliography:** Group citations into categories (inspired by LUMINA's clean grouping), add missing official references (`Node.js`, `PostgreSQL`, `GitHub App / Octokit`, `Google OAuth`, `Zod`, `Pino`, `Resend`), and include verification/access dates.

### Priority 4 — Optional
10. Decide whether to keep DeployMe's custom running header (`Title` + `M.Sc. IT (...)`) or omit the top header to mirror `SRS_TEMPLATE.docx` and `LUMINA_SRS_FINAL_08.pdf`.
11. Decide post-review whether to enable Docker test containers (`compose.test.yml`) so `server/test/integration/` (`32` files) can be legitimately executed and reported before Phase 2, or keep them clearly marked `Not Executed`.

---

## 9. Phase 1 Review Checkpoint (Items to Confirm Before Phase 2)

In accordance with Section 10, here is the exact review checklist before any `.docx` edits begin:

1. **Major Corrections Required:** Rebuild directly onto exact official university templates (`A4` + `Times New Roman`); replace `4` placeholders & align year across Title/Cert/headers; reformat `TOC`/`LOF`/`LOT`/`2.1.1`/`2.1.2`/`5.1.1`/`7.1` to official table schemas; replace `140` generic Data Dictionary descriptions + fix FKs/IDs/indexes; update `Table 2.3` routes; resolve Chapter 5 numbering & add missing diagram/UI walkthrough prose.
2. **Additional Sections Recommended to Retain:** `Table 1.1` (Scope Matrix), `Figure 2.1` (Architecture), `2.1.3` + `Table 2.3` (API Summary once fixed), `Table 4.1` (Actors), all `6` UML 2.5.1 diagrams (`Figs 4.1–4.6`), `Table 5.1`, `Table 5.2` (12 Enums), all `3` Crow's Foot ERDs (`Figs 5.1–5.3`), all `13` Chapter 6 screenshots (`Figs 6.1–6.13`), `Table 7.1` & `Table 7.3` (Verification & Integration Inventory), and A4 Landscape diagram pages.
3. **Unresolved Information Requiring User Confirmation:**
   - **Academic Year & Header Year:** `2026–27` vs. `2027–2028`?
   - **Title Page Submission Month & Year** (e.g., `December 2026` vs. other) and **Sapan S. Naik**'s exact academic designation (e.g., `Assistant Professor`)?
   - **Certificate Signature Date** (e.g., `12th December, 2026` vs. actual submission date) and confirmation of Director signatory (**Dr. Jitendra Nasriwala**)?
   - **TOC Numbering Preference for Chapter 5:** `5.1 System Design` → `5.1.1 Entity Relationship Architecture` → `5.1.2 Data Dictionary` (zero skipped numbers + matches `5.1.2` in university TOC) vs. merging ERD text into `5.1` → `5.1.1 Data Dictionary`?
   - **Header/Footer & Running Integration Tests:** Keep running header or omit header like LUMINA/`SRS_TEMPLATE`? Leave `32` Docker integration tests `Not Executed` or run them in Docker before Phase 2?
