# SCRIPE Academy ↔ `origin/development` Convergence — Internal Jira-Style Program Board (Waves 0–4)

- **Sole Owner:** `@pmo-lead` *(PMO Lead — Program Governance & Status Truth Authority)*
- **Program:** SCRIPE Academy & SportsCore ↔ `origin/development` Convergence (PRs `SCRIPE-Backend#186` & `SCRIPE-Frontend#115` + `SCRIPE-Dev-Tools` + `SCRIPE-Docs-Portal` + `SCRIPE-Coach-App` verification)
- **Authoritative Sources (`VERIFIED FACT`):**
  - `implementation_plan.md` (Final Goldfish-Hardened, Cumulative Gates 1–4)
  - `academy_dev_discovery_report.md` (Read-Only Deep Discovery Report)
  - `consolidated_review_report.md` (Goldfish Independent `/egm-review` + 7 Final Pass Blockers Resolved)
  - `learning_proposal.md` (3 Durable Early Wave 1 Guardrails)
  - `table_and_ui_visual_comparison.md` (Live Pixel Audit & Hybrid Option A + Bounded Option B Lock)
  - `scratch/swarm/00-master-synthesis.md` (Reconciled Rulings `R-01`..`R-14`, `49` BE conflicts + `13` silent traps, `20` FE overlaps)
- **Last Updated:** `2026-11-30` *(FINAL SEAL — Synced through Board Seq #530 — **`22/22` WPs `100% DONE` — ALL WAVES 0–4 ACCEPTED & SIGNED!** Goldfish **`0 P0 | 0 P1 | 0 P2` (`#514`)**, Disposable DBs dropped & `SCRIPE_UAT=20|318|0|27391679` untouched (`#517`), Universal CLI Gate + `447/447` `PR #186` CSharpier (`1a37ad548`), **`PR #186` & `PR #115` PUSHED `OPEN`+`MERGEABLE` (UNMERGED `#524`)**, byte-identical `.zip` `0491F8BB...` (`0` secret hits `#526`), & **`3/3` Final Sign-Offs `PASS` (`@qa-lead` `#527`, `@security-lead` `#528`, `@product-business-lead` `#529`)**!)*

---

## 1. Epistemic Truth Legend & Mandatory Governance Laws

Every status update, evidence entry, and risk item on this board MUST carry an explicit epistemic tag:
- **`[VERIFIED FACT]`** — Directly observed in source code, git output, database state, or signed discovery reports.
- **`[VERIFIED RESULT]`** — Fresh, verbatim exit code and output from an executed build, migration, unit test, security test, `arch-check`, or unmocked Playwright run on the current code state.
- **`[INFERENCE]`** — Logical engineering deduction derived from verified facts (requires verification before WP closure).
- **`[ASSUMPTION]`** — Unverified premise (e.g., runtime Oracle listener privileges) that MUST be probed and converted into `[VERIFIED RESULT]` or `[BLOCKER]`.
- **`[BLOCKER]`** — Verified impediment preventing progression; escalates immediately to Department Lead and `@coordinator`.

### Non-Negotiable PMO Laws
1. **Strict Lifecycle:** Every Work Package follows:
   `BACKLOG → READY → IN PROGRESS → ENGINEERING REVIEW → SECURITY REVIEW → QA VERIFICATION → PRODUCT ACCEPTANCE → DONE` *(with `BLOCKED` overlay if impeded)*.
   - Where a WP has no direct security or product-UX surface, `SECURITY REVIEW` or `PRODUCT ACCEPTANCE` may be marked `N/A (Justification recorded)` **only** with `@security-lead` or `@product-business-lead` concurrence.
2. **Zero Self-Approval / Zero Unverified `DONE`:** `@pmo-lead` **NEVER** marks any WP `DONE` without:
   - Independent review sign-off from a non-author reviewer (`@review-backend-arch`, `@review-frontend-arch`, `@review-core-ownership`, `@security-lead`, or `@chief-architect`), **AND**
   - Concrete, unmocked `[VERIFIED RESULT]` QA evidence verified by `@qa-lead`.
3. **Domain-First Naming Mandate (`BE-036` / `FE-034`):** `WP-W{wave}-{num}` IDs are strictly for internal PMO tracking outside `d:\01_PROJECTS\SCRIPE`. **Zero** code files, test files, classes, interfaces, or specs inside `d:\01_PROJECTS\SCRIPE` may use `Wave*`, `Phase*`, `Sprint*`, `Task1*`, or `WP-*` names.
4. **Database & PR Protection:** `SCRIPE_UAT` and `SCRIPE_CRM_DISPOSABLE_TEST` are strictly read-only/protected. **Zero** pushes or updates to PRs `#186`/`#115` until Wave 4 (`WP-W4-04`) receives explicit `@coordinator` + founder authorization.
5. **Single-Writer File Lock Compliance:** Every edit MUST match active locks in `scratch/convergence/file-ownership-registry.md`.

---

## 2. Executive Program Rollup (Waves 0–4)

| Wave | Epic | Total WPs | `BACKLOG` | `READY` | `IN PROGRESS` | `IN REVIEW / QA` | `BLOCKED` | `DONE` | Current Wave Gate |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| **Wave 0** | `EPIC-W0` Preflight, Dual Baselines & Contract Lock | **5** | 0 | 0 | 0 | 0 | 0 | **5** | **`5/5 DONE` (`#139`)** — All Wave 0 baselines (`PG`/`SQL`/`Oracle` LIVE `#77`), `contract-lock.md` v1.6.1 `7/7` SEALED (`#112`), & governance gates ACCEPTED |
| **Wave 1** | `EPIC-W1` Multi-Repo Merge, CPM & Early `/learn` | **4** | 0 | 0 | 0 | 0 | 0 | **4** | **`4/4 DONE` (`#134/#139`)** — Local atomic commits landed (`DevTools cc3426b5`, `BE e99c2f1f`, `FE 4c2b7745`, `Root 3cbda7d9`) |
| **Wave 2** | `EPIC-W2` Backend/Security, 3-DB & Reverse-Pollination | **6** | 0 | 0 | 0 | 0 | 0 | **6** | **`6/6 DONE` (`#328/#331`)!** Local commits `fa9d5e644` + live-UAT fixes `4a62c95db`, `6ddb96913`, `875fd2982`, `178a44db8` (`280/280 + 19/19` `0`-skip live 3-DB `#463`, `API 976/976`, `Core 856/856`, `arch-check 93/0`, `SCRIPE_UAT` untouched) |
| **Wave 3** | `EPIC-W3` Canonical `TanStackCrudTable` & FE Remediation | **3** | 0 | 0 | 0 | 0 | 0 | **3** | **`3/3 DONE` (`#489`)!** Atomic local commit **`63cf278bb`** (`515` files, `GenericTable` permanently retired, `0` security diff, **`563/563` Vitest `4,130/4,130`**, `228/228` LIVE routes, `arch-check 91/0`, `FE-037: 0`, `CoachApp 326/326`, **`7/7` Independent Sign-Offs `PASS` `#471/#481/#482/#483/#484/#485/#487`**)! |
| **Wave 4** | `EPIC-W4` EGM, 3-Pillar Docs, Live UAT & Closure | **4** | 0 | 0 | 0 | 0 | 0 | **4** | **`4/4 DONE` (`#514/#517/#520–#529`)!** Goldfish **`0 P0 \| 0 P1 \| 0 P2` (`#514`)**, disposable DBs dropped & `SCRIPE_UAT=20\|318\|0\|27391679` untouched (`#517`), Universal CLI Gate + `447/447` CSharpier (`1a37ad548`), **`PR #186` & `PR #115` PUSHED `OPEN` + `MERGEABLE` (`#524`)**, byte-identical `.zip` (`0491F8BB...`, `87` entries, `0` secret hits `#526`) + **`3/3` Final Sign-Offs `PASS` (`@qa-lead` `#527`, `@security-lead` `#528`, `@product-business-lead` `#529`)**! |
| **TOTAL** | **5 Epics** | **22** | **0** | **0** | **0** | **0** | **0** | **22** | **`22/22 DONE (100% PROGRAM COMPLETE — ALL WAVES 0–4 ACCEPTED & SIGNED!)`** |

---

## 3. Master Kanban Summary Table

| WP ID | Parent Epic | Wave | Title | Owner | Lead | Independent Reviewer(s) | QA Coverage | Dependencies | Status | Acceptance Decision |
|---|---|---|---|---|---|---|---|---|---|---|
| **`WP-W0-01`** | `EPIC-W0` | Wave 0 | Multi-Repo Preflight Branch Revalidation & Clean Baseline | `@integration-lead` | `@integration-lead` | `@review-backend-arch`, `@review-frontend-arch` | `@qa-lead` | None | **`DONE`** *(#67, #75, #130, #132, #137)* | **`ACCEPTED`** |
| **`WP-W0-02`** | `EPIC-W0` | Wave 0 | Dual DB Baselines (`BASE_A`, `BASE_B`) & SQL/Oracle Probe | `@backend-migrations` | `@backend-lead` | `@review-backend-arch` | `@qa-lead` | `WP-W0-01` | **`DONE`** *(#77 `BASE_B` dump + PG/SQL/Oracle LIVE; #130, #132)* | **`ACCEPTED`** |
| **`WP-W0-03`** | `EPIC-W0` | Wave 0 | Backend-Frontend Contract Lock (`contract-lock.md`) | `@chief-architect` | `@chief-architect` | `@security-lead`, `@review-backend-arch`, `@review-frontend-arch`, `@review-core-ownership` | `@qa-lead` | None | **`DONE`** *(v1.6.1 **SEALED `7/7`** `#112`)* | **`ACCEPTED (7/7 SEALED)`** |
| **`WP-W0-04`** | `EPIC-W0` | Wave 0 | FE Table Consumer Inventory & Academy Per-View Disposition | `@frontend-lead` | `@frontend-lead` | `@review-frontend-arch`, `@review-core-ownership` | `@qa-lead` | None | **`DONE`** *(FE `#102` + Product `#100` + Core `#96` SIGNED)* | **`ACCEPTED`** |
| **`WP-W0-05`** | `EPIC-W0` | Wave 0 | QA Master Plan, Product Acceptance Spec & Release Readiness Log | `@qa-lead`, `@product-business-lead`, `@release-assurance` | `@pmo-lead` | `@chief-architect`, `@security-lead` | `@qa-lead` | None | **`DONE`** *(`#65/#67/#71/#76/#137`, Sec `#80`, Arch `#112`)* | **`ACCEPTED`** |
| **`WP-W1-01`** | `EPIC-W1` | Wave 1 | `SCRIPE-Backend` Clean Merge (`49` Conflicts, `13` Traps, `3` BE `.md`) | `@integration-git-engineer` | `@integration-lead` | `@review-backend-arch`, `@security-lead` | `@qa-lead` | `WP-W0-01`, `WP-W0-02` | **`DONE`** *(Commit `e99c2f1f` `#134`; Sec `#128`, QA `#130`, BE Arch `#132`)* | **`ACCEPTED`** |
| **`WP-W1-02`** | `EPIC-W1` | Wave 1 | `SCRIPE-Backend` CPM, AstraFlow `2.4.7`, Assertions, Docker & Host | `@integration-build` | `@integration-lead` | `@review-backend-arch`, `@security-lead` | `@qa-lead` | `WP-W1-01` | **`DONE`** *(Commit `e99c2f1f` `#134`; `dotnet build` `0`, `295/295` + `79/79` tests; Sec `#128`, QA `#130`, BE Arch `#132`)* | **`ACCEPTED`** |
| **`WP-W1-03`** | `EPIC-W1` | Wave 1 | `SCRIPE-Frontend` Clean Merge, `74` Hygiene, `FE-034`, Manifest, `4` Root `.md` | `@integration-git-engineer` → `@integration-build` | `@integration-lead` | `@review-frontend-arch`, `@security-lead` | `@qa-lead` | `WP-W0-01` | **`DONE`** *(Commits FE `4c2b7745` + Root `3cbda7d9` `#134`; FE `#127`, Sec `#128`, QA `#130` `8/8` parity)* | **`ACCEPTED`** |
| **`WP-W1-04`** | `EPIC-W1` | Wave 1 | Early `/learn` Guardrails (`FE-037`, `BE-043`, CLI, Rules, Tests) | `@governance-cli` | `@chief-architect` | `@review-backend-arch`, `@review-frontend-arch`, `@security-lead` | `@qa-lead` | None | **`DONE`** *(Commits DevTools `cc3426b5` + Root `3cbda7d9` `#134`; FE `#108`, Sec `#113/#128`, BE `#114`, QA `#130`)* | **`ACCEPTED`** |
| **`WP-W2-01`** | `EPIC-W2` | Wave 2 (2A/2C) | Domain Fixes, `SportsCore` ACLs (`Venue`/`CRM`), `BE-036`, Configs | `@backend-sports-core`, `@backend-integrations`, `@backend-academy`, `@backend-idempotency` | `@backend-lead` | **`@review-backend-arch` (`PASS #321`)**, **`@review-core-ownership` (`PASS #265/#483`)** | **`@qa-lead` (`PASS #324`)**, `@qa-backend-integ` (`#311/#318`) | `WP-W0-03`, `WP-W1-02`, `WP-W1-04` | **`DONE`** *(Commit `fa9d5e644` `#328`; Core `#265/#483`, BE Arch `#321`, Sec `#322`, QA `#324`)* | **`ACCEPTED`** |
| **`WP-W2-02`** | `EPIC-W2` | Wave 2 (2A/2B) | Core Infra (`CoreSequenceCounters`/Notifs/QR/Age/Purger) & 3-DB Migrations | `@backend-core-infra`, `@backend-migrations` | `@backend-lead` | **`@review-backend-arch` (`PASS #321`)**, **`@review-core-ownership` (`PASS #265/#483`)** | **`@qa-lead` (`PASS #324`)**, `@qa-db-concurrency` (`#309/#463`: `18/18` drift `0`, `280/280` live 3-DB) | `WP-W2-01` | **`DONE`** *(Commit `fa9d5e644` `#328`; Core `#265/#483`, BE Arch `#321`, Sec `#322`, QA `#324`)* | **`ACCEPTED`** |
| **`WP-W2-03`** | `EPIC-W2` | Wave 2 (2A/2C) | Lockstep `SEC-08` (`16` Ctrls), `SportsController` PBAC, QR Rotate/Card | `@backend-sports-core`, `@backend-academy`, `@backend-idempotency`, `@security-wire-id` (`85/85` `#294`) | `@backend-lead` | **`@security-lead` (`PASS #322/#423`)**, **`@review-backend-arch` (`PASS #321`)** | **`@qa-lead` (`PASS #324/#422`)**, `API.UnitTests` `976/976` | `WP-W0-03`, `WP-W2-01`, `WP-W2-02` | **`DONE`** *(Commits `fa9d5e644` + `875fd2982` `#426`; BE Arch `#321`, Sec `#322/#423`, QA `#324/#422`)* | **`ACCEPTED`** |
| **`WP-W2-04`** | `EPIC-W2` | Wave 2 (2A/2C) | Branch Scope Resolver, Youth FLS, `[AuditRedacted]`, `AdminReader` & Export `FileGuard` | `@backend-core-infra`, `@backend-academy`, `@backend-idempotency`, `@security-tenant-iso` (`43/43` `#422`) | `@backend-lead` | **`@security-lead` (`PASS #322/#370/#423`)**, **`@review-core-ownership` (`PASS #265/#483`)**, **`@review-backend-arch` (`PASS #321`)** | **`@qa-lead` (`PASS #324/#371/#422`)**, `Acad 280/280`, `Sports 19/19`, `Id 1,631/1,631` | `WP-W0-03`, `WP-W2-01`, `WP-W2-02` | **`DONE`** *(Commits `fa9d5e644` + `6ddb96913` + `875fd2982`; Core `#265/#483`, BE Arch `#321`, Sec `#322/#370/#423`, QA `#324/#371/#422`)* | **`ACCEPTED`** |
| **`WP-W2-05`** | `EPIC-W2` | Wave 2 (2A/2C) | CQRS/Idempotency, `10` Editions, Quotas, Notifs, Search, `DataTransfer`, UAT | `@backend-integrations`, `@backend-academy`, `@backend-idempotency` | `@backend-lead` | **`@review-backend-arch` (`PASS #321`)**, **`@review-core-ownership` (`PASS #265/#483`)**, **`@product-business-lead` (`PASS #331/#462/#485`)** | **`@qa-lead` (`PASS #324/#461`)**, `2x` UAT seed PASS | `WP-W2-02`, `WP-W2-03`, `WP-W2-04` | **`DONE`** *(Commits `fa9d5e644` + `4a62c95db` + `6ddb96913` + `875fd2982` + `178a44db8`; `5/5` Sign-Offs `PASS`)* | **`ACCEPTED`** |
| **`WP-W2-06`** | `EPIC-W2` | Wave 2 (Gate) | `Core.Application.Tests` Parity Wiring & Full Wave 2 Exit Verification | `@backend-idempotency`, `@qa-backend-integ`, `@qa-db-concurrency`, `@security-wire-id`, `@security-tenant-iso` | `@backend-lead` | **`@review-backend-arch` (`PASS #321`)**, **`@security-lead` (`PASS #322/#487/#528`)**, **`@product-business-lead` (`PASS #331/#485/#529`)** | **`@qa-lead` (`PASS #324/#484/#527`)** | `WP-W2-02`, `WP-W2-03`, `WP-W2-04`, `WP-W2-05` | **`DONE`** *(Final BE HEAD `1a37ad548` `#524`; `280/280 + 19/19` live 3-DB `#463`, `5/5` Sign-Offs `PASS`)* | **`ACCEPTED`** |
| **`WP-W3-01`** | `EPIC-W3` | Wave 3 (3A) | Canonical `TanStackCrudTable` (`6` Gaps) & Core UI/Hook Extractions | `@frontend-tanstack`, `@frontend-crud-ui`, `@qa-playwright` | `@frontend-lead` | **`7/7 PASS`:** `@review-frontend-arch` (`#482`), `@review-core-ownership` (`#483`), `@ux-a11y` (`#481`), `@ux-expert` (`#471`), `@product-business-lead` (`#485`), `@security-lead` (`#487`) | **`@qa-lead` (`PASS #484`)**, `@qa-fe-functional` (`4,130/4,130 #480`) | `WP-W0-04`, `WP-W1-03`, `WP-W1-04` | **`DONE`** *(Commit **`63cf278bb`** `#489`; `7/7` Sign-Offs `PASS`)* | **`ACCEPTED`** |
| **`WP-W3-02`** | `EPIC-W3` | Wave 3 (3A/3B) | Academy Nexus/TW `3.4.17`/Platform `FE-037`/Security/MVVM/Toast/i18n/SEC-08 | `@frontend-nexus`, `@frontend-arch`, `@frontend-academy`, `@frontend-crud-ui` | `@frontend-lead` | **`7/7 PASS`:** `@review-frontend-arch` (`#482`), `@review-core-ownership` (`#483`), `@ux-a11y` (`#481`), `@ux-expert` (`#471`), `@product-business-lead` (`#485`), `@security-lead` (`#487`) | **`@qa-lead` (`PASS #484`)**, `@qa-fe-functional` (`4,130/4,130 #480`) | `WP-W0-03`, `WP-W1-03`, `WP-W1-04`, `WP-W3-01` | **`DONE`** *(Commit **`63cf278bb`** `#489`; `FE-037: 0`, `arch-check 91/0`, `228/228` LIVE routes, `7/7` Sign-Offs `PASS`)* | **`ACCEPTED`** |
| **`WP-W3-03`** | `EPIC-W3` | Wave 3 (Gate) | Batch 1 → Batch 2 Cutover, `stage.tsx`, `GenericTable` Retirement & CoachApp | `@frontend-crud-ui`, `@frontend-nexus`, `@qa-fe-functional`, `@qa-playwright` | `@frontend-lead` | **`7/7 PASS`:** `@review-core-ownership` (`#483`), `@review-frontend-arch` (`#482`), `@ux-expert` (`#471`), `@ux-a11y` (`#481`), `@product-business-lead` (`#485`), `@security-lead` (`#487`) | **`@qa-lead` (`PASS #484`)** (`CoachApp 326/326`, `RP-09 20/20`, `smoke 3/3`, `8/8` personas) | `WP-W2-06`, `WP-W3-01`, `WP-W3-02` | **`DONE`** *(Commit **`63cf278bb`** `#489`; `GenericTable` retired, `4,130/4,130` Vitest, `7/7` Sign-Offs `PASS`!)* | **`ACCEPTED`** |
| **`WP-W4-01`** | `EPIC-W4` | Wave 4 | `/egm-bootstrap` Recalculation, `EGM.md` Contracts & Drift Report (`0`) | `@governance-egm` (`#506`) + `@integration-git-engineer` (`#509/#524`) | `@chief-architect` | **`@final-goldfish` (`PASS 0/0/0 #514`)**, `@review-core-ownership` | **`@qa-lead` (`#527`)**, `EGM COUNT=45 \| BAD_PATHS=0 \| BROKEN_LINKS=0` (`#514`) | `WP-W2-06`, `WP-W3-03` | **`DONE`** *(Commits `f3daaf465` -> `1a37ad548` BE & `9fb8ce89c` FE; Goldfish `0/0/0` `#514`; pushed to `PR #186`/`#115` `#524`)* | **`ACCEPTED`** |
| **`WP-W4-02`** | `EPIC-W4` | Wave 4 | 3-Pillar `/archify` SSoT & `SCRIPE-Docs-Portal` Full Alignment | `@docs-archify` (`#507`) + `@integration-git-engineer` (`#509`) | `@chief-architect` | **`@final-goldfish` (`PASS 0/0/0 #514`)**, **`@product-business-lead` (`PASS #529`)**, **`@security-lead` (`ARCHIFY_SECRET_HITS=0 #528`)** | **`@qa-lead` (`#527`)**, `4/4` HTMLs `0` err/warn + `build docs 8/8 LIVE` (`#507/#514/#520`) | `WP-W2-06`, `WP-W3-03` | **`DONE`** *(Commit **`3452d29`** on `development` local/unpushed `#509/#524`; `146/146` assets, `0` dirty; Goldfish `0/0/0` `#514`)* | **`ACCEPTED`** |
| **`WP-W4-03`** | `EPIC-W4` | Wave 4 | Unmocked Live Founder UAT (`8` Personas), Goldfish 10-Track Audit & Universal Gates | `@final-goldfish` (`#514`) + `@qa-playwright` (`#510`) + `@qa-db-concurrency` (`#517`) + `@coordinator` (`#520–#523`) | `@coordinator` | **`@final-goldfish` (`ACCEPT 0 P0 \| 0 P1 \| 0 P2 #514`)**, `@ux-expert` (`#512`), `@ux-a11y` (`#513`), **`@product-business-lead` (`PASS #529`)** | **`@qa-lead` (`PASS #484/#527`)**, `b1_20`+`b2_11` refreshed (`#510`), DB drop clean (`#517`), `447/447` CSharpier (`1a37ad548` `#524`) | `WP-W4-01`, `WP-W4-02` | **`DONE`** *(Goldfish **`0/0/0` `#514`**; `SCRIPE_CONV_*` dropped & `SCRIPE_UAT=20\|318\|0\|27391679` untouched `#517`; `scripe build` BE/FE/Docs `0` + `arch-check 92/0` + `447/447` CSharpier `0` `#520–#524`)* | **`ACCEPTED`** |
| **`WP-W4-04`** | `EPIC-W4` | Wave 4 (Gate) | Final Traceability, Super Delivery Report, Evidence ZIPs, Handoff & PR Gate | `@release-assurance` (`#526`) + `@pmo-lead` + `@integration-git-engineer` (`#524`) | `@coordinator` | **`@security-lead` (`UNCONDITIONAL ACCEPT #528`)**, **`@product-business-lead` (`ACCEPTED/SIGNED #529`)** | **`@qa-lead` (`PASS #527`)** (`ZIP_MATCH=True`, `87` entries, `74` PNGs, `0` secret hits `#526`) | `WP-W4-03` *(all `21/21` prior WPs `DONE`!)* | **`DONE`** *(`PR #186` `1a37ad548` & `PR #115` `9fb8ce89c` PUSHED `OPEN`+`MERGEABLE` `#524`; `.zip` `SHA-256: 0491F8BB...` mirrored `#526`; **`3/3` Final Sign-Offs `PASS` `#527/#528/#529`** — **`22/22 = 100% DONE`**!)* | **`ACCEPTED (100% PROGRAM SEALED)`** |

---

## 4. Detailed Work Package Specifications (Waves 0–4)

### EPIC-W0 — Wave 0: Preflight Revalidation, Dual Baseline Snapshots & Contract Lock

#### `WP-W0-01` — Multi-Repo Preflight Branch Revalidation & Clean Baseline
- **Parent Epic:** `EPIC-W0` | **Wave:** `Wave 0` | **Status:** `READY`
- **Business Objective:** Confirm exact upstream state across all 6 SCRIPE repositories before any merge begins so zero upstream commits are dropped and zero dirty state contaminates convergence.
- **Technical Scope:**
  - Re-fetch `origin/development` and `origin/Academy` across Root (`.`), `SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`, `SCRIPE-Docs-Portal`, and `SCRIPE-Coach-App`.
  - Confirm clean working trees, record exact pre-merge HEAD and `origin/development` commit SHAs, and verify whether any new commits arrived since discovery baseline (`SCRIPE-Backend` `c1f21d40af6` vs `16b9742d597`, `SCRIPE-Frontend` `6d8c57cf817` vs `b657da3c39e`).
  - Confirm `SCRIPE_UAT` and `SCRIPE_CRM_DISPOSABLE_TEST` remain untouched.
- **Acceptance Criteria:**
  1. Verbatim `git status` & `git rev-parse` evidence for all 6 repos recorded in `release-readiness-log.md`.
  2. Any delta vs discovery SHAs flagged immediately to `@coordinator`, `@backend-lead`, `@frontend-lead`, and `@pmo-lead`.
  3. Zero mutating git operations performed.
- **Owner:** `@integration-lead` | **Lead:** `@integration-lead` | **Independent Reviewer:** `@review-backend-arch`, `@review-frontend-arch` | **QA Coverage:** `@qa-lead`
- **Dependencies:** None
- **Exact Files / Repos:** Read-only across `d:\01_PROJECTS\SCRIPE` (`.`, `SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`, `SCRIPE-Docs-Portal`, `SCRIPE-Coach-App`); writes logged in `scratch/convergence/release-readiness-log.md` via `@release-assurance`.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#67`, `#75`): All 6 repos clean at baseline SHAs (`SCRIPE-Backend` `c1f21d40a` / `origin/development` `16b9742d597` confirmed via `git ls-remote`; `SCRIPE-Frontend` `6d8c57cf8` / `origin/development` `b657da3c3` local refs verified — `ls-remote` hit offline DNS `Could not resolve host: github.com`; `SCRIPE-Dev-Tools` `development` `[ahead 2]` `9cd5ee402`; `SCRIPE-Docs-Portal` `main` `9ab7cc167`; `SCRIPE-Coach-App` `development` `c4a75d7c2`; Root `.` `411ad3b94`). Awaiting reviewer sign-off & `WP-W0-02` Baseline B completion.
- **Acceptance Decision:** `PENDING`

#### `WP-W0-02` — Dual Disposable DB Baselines (`SCRIPE_CONV_BASE_A`, `SCRIPE_CONV_BASE_B`) & SQL/Oracle Environment Probe
- **Parent Epic:** `EPIC-W0` | **Wave:** `Wave 0` | **Status:** `READY` *(CRITICAL PATH — HARD GATE for `WP-W1-01`)*
- **Business Objective:** Preserve an authentic pre-convergence Academy PostgreSQL database (`Baseline B`) alongside a greenfield `origin/development` clone (`Baseline A`) so both greenfield installation and existing-customer upgrade + `LastNumber` backfill paths are provably tested without risking `SCRIPE_UAT`.
- **Technical Scope:**
  - Verify `SCRIPE_CONV_BASE_A` (clone of `SCRIPE_UAT`) is intact and `SCRIPE_UAT` / `SCRIPE_CRM_DISPOSABLE_TEST` are completely untouched.
  - While `SCRIPE-Backend` is STILL on pre-convergence `Academy` (`c1f21d40a`), populate `SCRIPE_CONV_BASE_B` with pre-convergence Core + Identity + Academy schema (`Initial`..`DEF005`) plus legacy `AthleteNumberSequences` (`LastNumber = 3`) and `Athletes` (`ATH-00001`, `ATH-00002`, `ATH-00003`).
  - Verify `SCRIPE_CONV_SQL_DISPOSABLE` connectivity via `sqlcmd -S "localhost\SCRIPE" -E`.
  - Probe Oracle listener (`lsnrctl start` / `OracleOraDB21Home1TNSListener`) without bypassing permissions; if Access Denied, record exact `[BLOCKER]` telemetry rather than fabricating Oracle runtime proof.
- **Acceptance Criteria:**
  1. `SCRIPE_CONV_BASE_A` verified intact with exact table/schema count.
  2. `SCRIPE_CONV_BASE_B` contains pre-convergence `__EFMigrationsHistory` + `AthleteNumberSequences` (`LastNumber = 3`) + 3 seeded `Athletes` verified by read-only SQL query (zero secrets/passwords printed!).
  3. SQL Server connectivity `[VERIFIED RESULT]` and Oracle listener `[VERIFIED RESULT]` or `[BLOCKER]` documented.
  4. Explicit `[done] Wave 0 Baseline B ready` signal posted to `@integration-lead`, `@backend-lead`, `@pmo-lead`, and `@coordinator`.
- **Owner:** `@backend-migrations` | **Lead:** `@backend-lead` | **Independent Reviewer:** `@review-backend-arch` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-01` (read-only confirm `c1f21d40a`)
- **Exact Files / Repos:** Read-only on `SCRIPE-Backend`; disposable DBs `SCRIPE_CONV_BASE_A`, `SCRIPE_CONV_BASE_B`, `SCRIPE_CONV_CLEAN`, `SCRIPE_CONV_SQL_DISPOSABLE` ONLY.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#77`): `SCRIPE_UAT` unchanged (`27,391,679` B, `318` tables, `20` schemas, `64` migrations, `0` tenants); `SCRIPE_CONV_BASE_A` intact (`27,424,447` B, `318` tables, `64` migrations); `SCRIPE_CONV_BASE_B` populated from `c1f21d40a` (`31` migrations: `8` Academy `Initial..DEF005` + `1` SportsCore + `22` peer, `21` `academy.*` + `7` `sportscore.*` tables, tenant `PRECONV`, `AthleteNumberSequences.last_number = 3`, `3` `Athletes` `ATH-00001..00003`, `pg_dump -Fc` snapshot `SCRIPE_CONV_BASE_B_preconv.dump` `1,142,522` B); SQL Server `SCRIPE_CONV_SQL_DISPOSABLE` `ONLINE` (`0` tables, `SCRIPE_CRM_DISPOSABLE_TEST` untouched); Oracle `21c XE` LIVE via `net start OracleOraDB21Home1TNSListener` (`XEPDB1` `READ WRITE` on `:1521` — zero Oracle blocker!). Bonus Wave 2 catch logged (`W0-CATCH-12`: `OutboxTableInitializer.EnsureAllTablesAsync()` pre-creating `inbox_messages`/`outbox_messages` before `Initial` migration → `42P07`). Ready for `@review-backend-arch` & `@qa-lead` review.
- **Acceptance Decision:** `PENDING`

#### `WP-W0-03` — Wave 0 Backend-Frontend Contract Lock (`contract-lock.md`)
- **Parent Epic:** `EPIC-W0` | **Wave:** `Wave 0` | **Status:** `READY`
- **Business Objective:** Lock every external API wire contract, encrypted ID boundary (`SEC-08`), security policy, permission/feature/quota key, and cross-module ACL before Wave 2 Backend and Wave 3 Frontend implementation proceed so zero Backend/Frontend drift occurs.
- **Technical Scope:**
  - Inspect all 16 Academy/SportsCore controllers (`SCRIPE-Backend/src/Host/API/Controllers/`), Frontend `src/modules/academy` endpoint registries & `src/app/academy/card/[token]`, and Core abstractions (`ISequenceGenerator`, `IOperationalScopeAccessResolver`, `IRestrictedFieldsResolver`, `INotificationService`, `EncryptedGuidModelBinder`, `ISecureIdCodec`, `GenericCrudView`, `TanStackCrudTable`).
  - Publish authoritative `scratch/convergence/contract-lock.md` locking:
    - Exact routes & removal of unversioned `api/academy` and `api/sports`.
    - `SEC-08` encrypted wire IDs across routes, query params, DTOs, nested IDs, and exports (`AllowLegacyPlaintextStringFallback = false`, `AllowPlaintextGuidRouteFallback = false`).
    - `POST /api/v1/academy/athletes/{id}/qr/rotate` and public non-PII `GET /api/v1/academy/athletes/card/{token}` (zero raw `AthleteId`, active tenant/branch/feature check).
    - Full RBAC/PBAC permission catalog (Academy 44 + resolved 6 phantoms + `SportsCore` permissions), feature key (`Academy.Enabled`), quotas (`Academy.MaxAthletes`, `Academy.MaxPrograms`, `Academy.MaxTrainingGroups`), `DataTransfer` 5 dataset keys (`academy.fees-receivable` = `ExportOnly`), 9 `AcademyEntityTypeCatalog` keys (`academy.season -> academy-programs`), and `ISportsCoreContract`/`IVenueSportsContract`/`ICrmSportsContract` ACL contracts + `SCRIPE-Coach-App` compatibility rules.
- **Acceptance Criteria:**
  1. `scratch/convergence/contract-lock.md` published with zero TBD placeholders.
  2. Explicit co-sign from `@backend-lead`, `@frontend-lead`, `@product-business-lead`, and `@security-lead`.
  3. Independent review acceptance from `@review-backend-arch`, `@review-frontend-arch`, and `@review-core-ownership`.
- **Owner:** `@chief-architect` | **Lead:** `@chief-architect` | **Independent Reviewer:** `@security-lead`, `@review-backend-arch`, `@review-frontend-arch`, `@review-core-ownership` | **QA Coverage:** `@qa-lead`
- **Dependencies:** None
- **Exact Files / Repos:** Sole write target: `scratch/convergence/contract-lock.md`; read-only inspection on `SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Coach-App`.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#81`): `scratch/convergence/contract-lock.md` published incorporating `#66`, `#68`, `#71`, `#72`. Pending verification of `#80` (`AcademyUatController` `[PermissionRequired("system.security.manage")]` + ONE `SportsController` key) & `#82` (`encodeURIComponent`, `ProgramOfferingsView` hardcoded UUIDs) + formal `SIGN-OFF` from all 7 co-signers (`@backend-lead`, `@frontend-lead`, `@product-business-lead`, `@security-lead`, `@review-backend-arch`, `@review-frontend-arch`, `@review-core-ownership`).
- **Acceptance Decision:** `PENDING`

#### `WP-W0-04` — Frontend Table Engine Consumer Inventory & Per-View Academy UI Disposition Matrix
- **Parent Epic:** `EPIC-W0` | **Wave:** `Wave 0` | **Status:** `READY`
- **Business Objective:** De-risk the 100-view `GenericCrudView` → `TanStackCrudTable` cutover and guarantee every Academy view has an unambiguous architectural target before Wave 3 edits start.
- **Technical Scope:**
  - Inventory every consumer of `GenericCrudView`, `GenericTable`, and `TanStackCrudTable` across `SCRIPE-Frontend/src/` (including `stage.tsx:51,221`, `generic-table.a11y.test.tsx`, `GenericCrudView.tsx:370` `customTableProps` across `CRM` Leads/Opportunities, `7` `HRMS` list views, `Admins`, `Venue` Receivables, and remaining modules).
  - Publish explicit per-view Academy UI disposition table classifying every Academy view into: (a) `GenericCrudView` (`TanStackCrudTable` + opt-in presets), (b) standalone `TanStackCrudTable`, or (c) bespoke `@core/ui/*` workspace (e.g., `AttendanceRegisterView`, `AcademyTrialsView`).
- **Acceptance Criteria:**
  1. 100% of `GenericTable` / `GenericCrudView` / `TanStackCrudTable` import sites listed with exact `file:line` paths and Batch 1 vs Batch 2 assignment.
  2. 100% of Academy views mapped with explicit justification (zero unmapped views).
  3. Independent review sign-off by `@review-frontend-arch` and `@review-core-ownership`.
- **Owner:** `@frontend-lead` | **Lead:** `@frontend-lead` | **Independent Reviewer:** `@review-frontend-arch`, `@review-core-ownership` | **QA Coverage:** `@qa-lead`
- **Dependencies:** None
- **Exact Files / Repos:** Read-only on `SCRIPE-Frontend/src/**`; writes solely to `scratch/convergence/frontend-table-disposition.md`.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#82`): `scratch/convergence/frontend-table-disposition.md` published (`TanStackCrudTable` `0` prod callers; `GenericTable` `4` renders across `generic-crud-view.tsx:1798`, `stage.tsx:51,221`, `generic-table.a11y.test.tsx`; `GenericCrudView` `100` non-test module files across `10` modules, `54` JSX sites, `9` `customTableProps`; `18` Academy routes dispositioned across Bucket A `9`, Bucket B `3`, Bucket C `9`). Awaiting `@review-frontend-arch` & `@review-core-ownership` review.
- **Acceptance Decision:** `PENDING`

#### `WP-W0-05` — Master QA Verification Plan, Product Acceptance Spec & Release Readiness Log
- **Parent Epic:** `EPIC-W0` | **Wave:** `Wave 0` | **Status:** `READY`
- **Business Objective:** Establish unambiguous QA test matrices, commercial/product acceptance criteria, and release/deployment evidence tracking before code mutations begin.
- **Technical Scope:**
  - `@qa-lead`: Author `scratch/convergence/qa-test-plan.md` covering Wave 1 gates, Wave 2 Backend/DB/Security/Concurrency/Idempotency/Core-Parity suites, Wave 3 Vitest/Oxlint/Locale/Batch 1–2 Playwright E2E, and Wave 4 visual evidence + 8 UAT personas (rejecting mocked UI/API proofs).
  - `@product-business-lead`: Author `scratch/convergence/product-acceptance.md` capturing multi-sport Academy/SportsCore/Venue/CRM/CoachApp workflows, 6 `EditionSeeder` matrices, numeric quotas, public non-PII card policy, youth safeguarding, and EN/AR business terminology.
  - `@release-assurance`: Initialize `scratch/convergence/release-readiness-log.md` with baseline commit hashes, env/port/appsettings delta table, DB migration inventory, and Evidence Pack structure (`SCRIPE-CRM/EXECUTION_REPORTS/ACADEMY_CONVERGENCE/`).
- **Acceptance Criteria:**
  1. All 3 governance artifacts exist in `scratch/convergence/` and align 1:1 with `implementation_plan.md` & `uat-readiness-and-seeding.md`.
  2. Reviewed by `@chief-architect` and `@security-lead`.
- **Owner:** `@qa-lead`, `@product-business-lead`, `@release-assurance` | **Lead:** `@pmo-lead` (coordination) | **Independent Reviewer:** `@chief-architect`, `@security-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** None
- **Exact Files / Repos:** `scratch/convergence/qa-test-plan.md` (`@qa-lead`), `scratch/convergence/product-acceptance.md` (`@product-business-lead`), `scratch/convergence/release-readiness-log.md` (`@release-assurance`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#65`, `#67`, `#71`, `#76`, `#80`): `qa-test-plan.md`, `release-readiness-log.md`, and `product-acceptance.md` authored + synced with `#66`–`#73`. `@security-lead` (`#80`): **`SECURITY APPROVED`** (verified `public-discovery` at `RateLimitingConfiguration.AuthPolicies.cs:132` & `export-heavy` at `RateLimitingConfiguration.cs:188`). Awaiting `@chief-architect` review sign-off.
- **Acceptance Decision:** `PENDING`

---

### EPIC-W1 — Wave 1: Clean Git Convergence, Packaging Hygiene & Early `/learn` CLI Guardrails

#### `WP-W1-01` — `SCRIPE-Backend` Clean Git Merge (`49` Conflicts, `13` Silent Traps, `CrossModule -> Services`, Repo Hygiene)
- **Parent Epic:** `EPIC-W1` | **Wave:** `Wave 1` | **Status:** `READY` *(HARD PREREQUISITE: Execute merge ONLY after `WP-W0-02` posts `Baseline B ready`!)*
- **Business Objective:** Converge `SCRIPE-Backend` (`Academy`) cleanly with `origin/development` with zero conflict markers, zero security regressions, zero `CrossModule/` gate failures, and zero stale ephemeral root reports.
- **Technical Scope:**
  - Run `git merge origin/development --no-commit` on `SCRIPE-Backend` ONLY after `@integration-lead` + `@backend-lead` confirm `WP-W0-02` (`SCRIPE_CONV_BASE_B`) is captured.
  - Resolve all **49** conflicts deterministically per `00-master-synthesis.md §4.1` and fix silent traps per `§4.2`:
    - `--theirs` on `src/Core/Core.Infrastructure/Services/IdEncryptionService.cs` & `IdEncryptionOptions.cs` (zero `Guid.TryParse` fallback!).
    - `--theirs` on `Directory.Build.props`, `FeatureGatePolicyRegistry.cs`, 8 conflicting controllers (`CatalogPricing`, `PartyKernel`, `Venue`), `CommunicationModuleSeeder.cs`, `TenantKeyRewrapJob.cs`, and all **18** conflicting test `.csproj` files — **keeping `Core.Application.Tests.csproj` clean of `Academy`/`SportsCore` ProjectReferences until `WP-W2-06`!**
    - Union merges on `IAdminReader.cs`, `IStaffReader.cs`, `AdminReader.cs` (hoisting `OperationalScopeGrants` & filtering `TargetKind != TenantContext`, `< 300` lines), `Finance.Infrastructure/DependencyInjection.cs`, `OrganizationCore.Infrastructure/DependencyInjection.cs`, `FinanceUnitOfWork.cs`, Finance 3-DB ModelSnapshots (`10.0.14` + `ModuleIdempotencyReceipt` + `CustomerInvoice` unique index), `BackgroundJobsConfiguration.cs`, `SeedingExtensions.cs` (`--seed-uat-academy` before generic `--seed*`, `EnsureDevSeedingAllowed`, `await app.DisposeAsync()`), and `RuntimeArchitectureTests.cs` (`24` labels incl. `"Academy"`, `"SportsCore"`, `"DataTransfer"`).
    - Relocate all `CrossModule/` files to `Services/` (`FinanceContract`, `BranchOperationsReader`, `PartyKernelContract`, `CatalogPricingContract`, `PartyKernelContractIntegrityTests`, `FinanceContractIntegrityTests`, `CatalogPricingContractIntegrityTests`) and update namespaces/DI; split `PartyKernelContract.cs` + `PartyKernelContract.Relationships.cs` (`<= 350` lines) handling `QuotaChangedConcurrently`.
    - Add `--seed-uat-academy` to `SeedingEnvironmentGuard.EnsureNoForbiddenFlagsInProduction`; clean `AcademyModuleSeeder.cs` (drop dead `SeedDevAsync`, guard `MigrateAsync` with `IsRelational()`).
    - Clean hardcoded port `55436` & `scripe_codex_qa_` in `TrainingSessionPostgreSqlTests.cs:71-73`; delete/archive all **7** stale root `.md` reports (`6` `ACADEMY_SPORTSCORE_*_REPORT.md` + `ACADEMY_OWNER_VIDEO_UX_RECOVERY.md`).
- **Acceptance Criteria:**
  1. `git diff --check` = 0 conflict markers; `0` files or namespaces containing `CrossModule`.
  2. `IdEncryptionService.cs` matches `origin/development` verbatim (verified by `@security-lead`).
  3. `Core.Application.Tests.csproj` has ZERO `Academy`/`SportsCore` ProjectReferences in Wave 1.
  4. `PartyKernelContract.cs` `<= 350` lines; `0` stale root reports; `TrainingSessionPostgreSqlTests.cs` cleaned.
  5. Independent review acceptance from `@review-backend-arch` and `@security-lead`; lock handed off cleanly to `@integration-build` via `@integration-lead`.
- **Owner:** `@integration-git-engineer` | **Lead:** `@integration-lead` | **Independent Reviewer:** `@review-backend-arch`, `@security-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-01`, **`WP-W0-02` (HARD GATE)**
- **Exact Files / Repos:** `SCRIPE-Backend/**` (merge resolution & hygiene) + 7 stale root `.md` reports in `d:\01_PROJECTS\SCRIPE\`.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#99`): Clean `--no-commit` merge staged (`0` unmerged paths, `0` conflict markers, `0` untracked files); `IdEncryptionService.cs` & `IdEncryptionOptions.cs` `0` diff vs `origin/development`; `7` `CrossModule->Services` relocations (`0` remaining `CrossModule` dirs/refs); `PartyKernelContract` split (`201` + `213` lines `<= 350`) + `AdminReader` (`137` lines `<= 300`); `18` test `.csproj` `--theirs` (`Core.Application.Tests.csproj` `0` diff vs `origin/development`); `3` stale BE `.md` removed; `TrainingSessionPostgreSqlTests.cs:71-73` cleaned. Lock handed off to `@integration-build` (`#101`); awaiting `@review-backend-arch` & `@security-lead` audit alongside `WP-W1-02`.
- **Acceptance Decision:** `PENDING`

#### `WP-W1-02` — `SCRIPE-Backend` CPM, AstraFlow `2.4.7`, `AstraFlow.Assertions`, Docker, Env & Host Wiring
- **Parent Epic:** `EPIC-W1` | **Wave:** `Wave 1` | **Status:** `READY` *(Sequential handoff after `WP-W1-01`)*
- **Business Objective:** Restore full .NET 10 solution compilation under Central Package Management (`AstraFlow` `2.4.7`, `EF` `10.0.14`), align container/service ports, and enforce fail-loud host module registration guards.
- **Technical Scope:**
  - Reconcile `Directory.Packages.props` & `Directory.Build.props` (`AstraFlow*` `2.4.7`, `EF` `10.0.14`, no `AwesomeAssertions`).
  - Strip inline `Version="..."` attributes across `Academy.*` and `SportsCore.*` `.csproj` files (`NU1008`/`NU1605`).
  - Add `AstraFlow.Generators` private analyzer (`OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all"`) + `Mediator`/`Mapper`/`Analyzers` to `Academy.Application.csproj` and `SportsCore.Application.csproj`.
  - Migrate all **31** `.cs` + **2** `.csproj` files (`Academy.Application.Tests`, `SportsCore.Application.Tests`, 3 contract integrity tests) from `AwesomeAssertions` to `AstraFlow.Assertions` (logging any missing overloads per `astraflow-ecosystem-and-evolution.md`).
  - Add **6** missing `COPY` lines for `Academy.*` / `SportsCore.*` `.csproj` files to `SCRIPE-Backend/Dockerfile`.
  - Align `docker-compose.yml`, `.env.example`, and `appsettings*.example.json` (`CRM=:5021`, `DataTransfer=:5022`, `Academy=:5023`, `ServiceDiscovery__Services__SportsCore=http://academy:8080`, `Database__Modules__SportsCore__ConnectionString`).
  - Union `API.csproj` refs and verify `ModuleRegistration.cs` `academyActive` fail-loud DI guards (`PartyKernel`, `OrganizationCore`, `Hrms`, `Finance`, `CatalogPricing`, `SportsCore`) registered before `AddCoreApplication`.
- **Acceptance Criteria:**
  1. `dotnet build SCRIPE-Backend.slnx` exits `0` with `0` errors (`[VERIFIED RESULT]`).
  2. `0` remaining references to `AwesomeAssertions` across `SCRIPE-Backend`.
  3. Port alignment (`:5021/:5022/:5023`) matches `R-01` across `docker-compose.yml`, `.env.example`, and `appsettings*.example.json`.
  4. Wave 1 atomic commit created locally (NOT pushed!); reviewed by `@review-backend-arch`.
- **Owner:** `@integration-build` | **Lead:** `@integration-lead` | **Independent Reviewer:** `@review-backend-arch` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W1-01` (write lock transfer via `@integration-lead`)
- **Exact Files / Repos:** `SCRIPE-Backend/Directory.Packages.props`, `Directory.Build.props`, `Dockerfile`, `docker-compose.yml`, `.env.example`, `src/Host/API/API.csproj`, `src/Host/API/appsettings*.example.json`, `src/Host/API/Extensions/ModuleRegistration.cs`, `src/Modules/{Academy,SportsCore}/**/*.csproj`, `tests/{Academy,SportsCore,PartyKernel,Finance,CatalogPricing}.Application.Tests/**`.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#115`): `Directory.Packages.props` (`AstraFlow 2.4.7`, EF `10.0.14`, `Pkcs 10.0.14` clearing `NU1902`/`NU1903`), `AstraFlow.Generators` added to `Academy`/`SportsCore`, inline versions stripped, `0` `AwesomeAssertions` remaining (`AstraFlow.Assertions 2.4.7` `NotStartWith` enhancement logged), `6` `Dockerfile` `COPY` lines, `:5021/:5022/:5023` & `Database.Modules` aligned across `appsettings*.example.json` + `.env.example` (`AllowLegacyPlaintextStringFallback: false`), `Core.Application.Tests.csproj` `0` diff. `dotnet build SCRIPE-Backend.slnx` `exit 0` (`0` errors); `RuntimeArchitecture` `49/49` PASS; `CrossModule` `1/1` PASS; `API.UnitTests~Academy` `8/8` PASS; `Academy.Application.Tests` `226/226` PASS (`2` PG skipped); `SportsCore.Application.Tests` `11/11` PASS (`1` PG skipped); `SCRIPE-Frontend` parity `8/8` PASS (`7/7` route/PBAC incl. `AcademyMenuProvider.cs` + `1/1` nav). Awaiting `@review-backend-arch`, `@security-lead`, and `@qa-lead` final Wave 1 sign-off.
- **Acceptance Decision:** `PENDING`

#### `WP-W1-03` — `SCRIPE-Frontend` Clean Git Merge, `74`-File Hygiene, `FE-034`, Route Manifest & Security Preservation
- **Parent Epic:** `EPIC-W1` | **Wave:** `Wave 1` | **Status:** `READY`
- **Business Objective:** Converge `SCRIPE-Frontend` cleanly with `origin/development` preserving Tailwind `3.4.17`, `sileo`, all 9 security modules, CSP headers, and complete Academy route/i18n registration while purging 74 ephemeral scripts/scratch files.
- **Technical Scope:**
  - Run `git merge origin/development --no-commit` on `SCRIPE-Frontend`.
  - Execute `git rm` on all **74** ephemeral files (`69` `scripts/`, `4` `scratch/`, `1` `fix_venue_exports.py`).
  - Rename `src/modules/custom-fields/custom-fields/custom-field/locales/customField.wave34.locale.test.ts` → `customField.locale.test.ts` (resolving pre-existing `FE-034` Domain-First Naming violation).
  - Resolve all **20** overlapping files deterministically per `00-master-synthesis.md §5.1`: `package.json` (Tailwind `3.4.17`, `sileo`, `@tanstack/react-table`) + `pnpm-lock.yaml` `--theirs`, `.env.example` (`:5021/:5022/:5023` per `R-01`), `next.config.ts` (CSP + `turbopack.root`), `globals.css` (`@import "./academy-effects.css";` at **line 7** right after `sileo/styles.css`), `permissions.ts` (union + `"/academy/card/[token]": []`), `module-registry.ts` (union + trailing comma), `workspace-provider.tsx`/`nexus-primary-rail.tsx`/`nexus-secondary-rail.tsx`/`nexus-topbar.tsx`/`AdminRoleDialogs.tsx`/`WorkspaceHubView.tsx` from `origin/development`, `nexus-layout.tsx` (`origin/development` + 390px `minWidth: 0`), `api-factory.ts`, `api.service.ts` (`resolveRequestWithCredentials` before `/api` strip), `HubSidePanel.tsx` deleted, `validation.ts` auto-merge.
  - Register all **18** Academy routes in `src/core/config/app-route-manifest.ts` (`17` `menu_bound` with `requiresTenantContext: true` + `1` `public` `/academy/card/[token]` per `R-09`), add `@modules/academy` alias in `tsconfig.json`, add **11** `nav.routeSegments` keys in `src/core/locales/{en,ar}.ts`, and fix `"academy.season"` → `"academy-programs"` slug alignment.
  - Preserve all **9** `origin/development` security modules (incl. `postmessage-security.ts`), `.oxlintrc.json`, `.gitleaks.toml`, and `next.config.ts` CSP headers.
  - Verify `pnpm --dir SCRIPE-Frontend install` succeeds cleanly (`@integration-build`).
- **Acceptance Criteria:**
  1. `0` conflict markers, `0` ephemeral files remaining, `FE-034` file cleanly renamed.
  2. All 9 security modules + `.oxlintrc.json` + `next.config.ts` CSP verified intact by `@security-lead`.
  3. `globals.css` line 7 verified; 18 routes in `app-route-manifest.ts` & 11 `nav.routeSegments` EN/AR verified; `pnpm install` exits `0` (`[VERIFIED RESULT]`).
  4. Independent review acceptance by `@review-frontend-arch` and `@security-lead`; local atomic commit (NOT pushed).
- **Owner:** `@integration-git-engineer` *(with `@integration-build` verifying `pnpm install`)* | **Lead:** `@integration-lead` *(with `@frontend-lead`)* | **Independent Reviewer:** `@review-frontend-arch`, `@security-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-01`
- **Exact Files / Repos:** `SCRIPE-Frontend/**` (merge resolution, `git rm`, manifest, `tsconfig.json`, `src/core/locales/{en,ar}.ts`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#69`, `#73`, `#75`): Clean staged merge (`0` conflicts, `74` ephemeral files removed, `FE-034` cleaned, `4` root `.md` staged, `18` manifest routes, `11` `nav.routeSegments`, `9` security modules + `.oxlintrc.json` + CSP preserved); `pnpm --dir SCRIPE-Frontend install --frozen-lockfile` `exit 0` (`pnpm@12.15.0`, `tailwindcss@3.4.17`, `sileo@0.1.6`, `@tanstack/react-table@8.21.3`); `oxlint` `exit 0` (`0` errors, `826` warnings across `5011` files); `nexus-academy-navigation.test.tsx` `1/1` PASS; `app-route-manifest.parity.test.ts` `6/7` PASS (`[VERIFIED FACT]` single failure is pre-merge `SCRIPE-Backend/EntitlementsMenuProvider.cs:203` `/entitlements/leads` — MUST re-verify `7/7` after `WP-W1-01`). Ready for independent review (`@review-frontend-arch`, `@security-lead`).
- **Acceptance Decision:** `PENDING`

#### `WP-W1-04` — Early `/learn` Guardrails & CLI Evolution (`SCRIPE-Dev-Tools` + `.agents/rules/`)
- **Parent Epic:** `EPIC-W1` | **Wave:** `Wave 1` | **Status:** `READY` *(UNBLOCKED IMMEDIATELY — Zero Wave 0 dependency!)*
- **Business Objective:** Activate durable static & dynamic architectural guardrails (`FE-037`, `BE-043`, pending-model/2×-seed checks, generator updates, rules) early in Wave 1 so they protect Waves 2 and 3 in real time.
- **Technical Scope:**
  - Inspect `SCRIPE-Dev-Tools` git branches (`main` `9cd5ee40248` vs `origin/development` `c71b9fb86b7`) and align local `development` cleanly from `main` without discarding commits.
  - Audit `FE-001..FE-036` and `BE-000..BE-042` in `SCRIPE-Dev-Tools/scripe-cli/src/commands/arch-check-scanner.ts` & `arch-check-security-rules.ts`.
  - Implement static **`FE-037`** (Tailwind v3 `nx-*/<alpha>` & hardcoded `text-white` light-mode contrast guard with explicit dark-surface exclusions like `bg-nx-obsidian`) and static **`BE-043`** (EF `.Designer.cs` `[DbContext(typeof(<Provider><Module>DbContext))]`, non-empty `BuildTargetModel`, cross-provider migration count parity, no raw `HasColumnType("jsonb")`/hardcoded schema strings in shared entity configs) in `arch-check-scanner.ts` (`archRules`).
  - Add dynamic `dotnet ef migrations has-pending-model-changes` and `2×` idempotent clean-seed checks into `scripe db` / `scripe check` (NOT inside static `arch-check`).
  - Update templates: `FeatureCommands.cs.hbs` (`IRequireFeature`), `FeatureController.cs.hbs` (`EncryptedGuidModelBinder`, `[Resource]`), `codegen-cqrs.ts` (`--idempotent` default + `IRequireFeature`), and FE component/hook templates (`useEnhancedToast`, `useCurrentTenantId()`, Tailwind `3.4.17` Nexus tokens).
  - Update `.agents/rules/ui-components.md`, `.agents/rules/deployment-and-environment.md`, and `.agents/rules/uat-readiness-and-seeding.md` (Pre-PR Core Convergence Checklist).
  - Build CLI (`pnpm --dir SCRIPE-Dev-Tools/scripe-cli build`) and author + execute positive AND negative Vitest tests in `SCRIPE-Dev-Tools/scripe-cli/tests/`.
- **Acceptance Criteria:**
  1. `pnpm --dir SCRIPE-Dev-Tools/scripe-cli build` exits `0` (`[VERIFIED RESULT]`).
  2. Positive AND negative Vitest tests for `FE-037`, `BE-043`, dynamic `scripe db`/`check` gates, and updated templates pass 100% (`[VERIFIED RESULT]`).
  3. Zero rule ID collisions (`FE-037`, `BE-043` cleanly registered).
  4. Independent review acceptance by `@review-backend-arch` and `@review-frontend-arch`.
- **Owner:** `@governance-cli` | **Lead:** `@chief-architect` | **Independent Reviewer:** `@review-backend-arch`, `@review-frontend-arch` | **QA Coverage:** `@qa-lead`
- **Dependencies:** None
- **Exact Files / Repos:** `SCRIPE-Dev-Tools/**` (sole writer) + `.agents/rules/ui-components.md`, `.agents/rules/deployment-and-environment.md`, `.agents/rules/uat-readiness-and-seeding.md` (sole writer).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#91`): `SCRIPE-Dev-Tools` `development` fast-forwarded to `9cd5ee4`; `FE-037` & `BE-043` activated in `arch-check-scanner.ts:57-62`; dynamic `scripe db diff --all-providers` & `scripe db seed --verify-idempotent` & `scripe check` Steps 6–7 wired (`193` leaf commands parity preserved); templates & 3 `.agents/rules/` updated; `scripe-codegen build` (`exit 0`), `scripe-codegen test` (`48/48` PASS), `scripe-cli build` (`exit 0`), `oxlint` (`0` errors), 15-file Vitest (`172/172` PASS); live smoke checks (`BE-043 Venue=0`, `Academy=13`; `FE-037=952`). Awaiting `@review-backend-arch`, `@review-frontend-arch`, and `@qa-lead` sign-off.
- **Acceptance Decision:** `PENDING`

---

### EPIC-W2 — Wave 2: Backend & Security Remediation, 3-DB Migrations & Backend Reverse-Pollination

#### `WP-W2-01` — Step 2A: Domain Fixes, `SportsCore` Shared Kernel & `Venue`/`CRM` ACLs, Naming (`BE-036`), Configs & Phantom Permissions
- **Parent Epic:** `EPIC-W2` | **Wave:** `Wave 2 (Step 2A)` | **Status:** **`DONE`** *(Commit `fa9d5e644` `#328`)*
- **Business Objective:** Eliminate cross-module coupling (`BE-021`), ephemeral process naming (`BE-036`), domain rubric/permission bugs, PostgreSQL-only EF configs, and wire `SportsCore` as a clean Shared Kernel consumed by `Venue` and `CRM`.
- **Technical Scope:**
  - Align `TrialRubricPolicy.FootballSportId` (`11111111-...`) + pass `sportCode` in `SubmitTrialEvaluationCommandHandler`.
  - Promote `ISportsCoreContract` to `Core.Application.Abstractions` and drop `Academy.Infrastructure.csproj` → `SportsCore.Application.csproj` direct ref (`BE-021`); convert `SportsCoreContract` to `Result<T>` + `!IsDeleted` on 5 queries + duplicate/upsert guard & unique index on `RegisterCoachProfileAsync`.
  - Wire `Venue` (`IVenueSportsContract` + `FacilityResourceUsageType.SportId` entity/config + `BADMINTON`/`TABLE_TENNIS`/`HANDBALL`/`SQUASH` seeds in `SportsCoreModuleSeeder`) and `CRM` (`ICrmSportsContract` + Party 360 participation badges); verify `SCRIPE-Coach-App` compatibility.
  - Rename `Sprint1Dtos.cs`–`Sprint6Dtos.cs` and `Codex` symbols + `/api/v1/academy/analytics/deferred-codex-contract` to Domain-First names (`BE-036`), adding `RequireTenantContext` to adapters.
  - Fix `AcademyTrialConfiguration.cs` (remove PG-only `HasColumnType("jsonb")` & snake-case check constraint) and remove hardcoded `"academy"` schema from 4 `ToTable(...)` entity configs.
  - Fix `[JobOwnership("Academy")]`, `ActivateEnrollmentRequest` commercial waiver fields (`CommercialExceptionReason`/`Justification`), `BulkAttendanceRequest.IdempotencyKey` body `Guid` (`BE-035`), and reconcile 6 phantom permissions + `PermissionResourceNormalizer.KnownActions` (`commercial-override`, `view-all`, `record`).
- **Acceptance Criteria:**
  1. `0` `BE-021`, `0` `BE-035`, `0` `BE-036`, `0` `BE-043` config violations in `scripe arch-check --target backend`.
  2. `TrialRubricPolicy`, `Venue`/`CRM` ACLs, and `SportsCoreContract` duplicate/soft-delete guards covered by unit tests (`[VERIFIED RESULT]`).
  3. Independent review acceptance by `@review-backend-arch` and `@review-core-ownership`.
- **Owner:** `@backend-sports-core`, `@backend-integrations`, `@backend-academy`, `@backend-idempotency` | **Lead:** `@backend-lead` | **Independent Reviewer:** `@review-backend-arch`, `@review-core-ownership` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-03`, `WP-W1-01`, `WP-W1-02`, `WP-W1-04`
- **Exact Files / Repos:** `SCRIPE-Backend` commit `fa9d5e644c8c4bb6db5bdbccdf97050043bff7dc` (`Core.Application/Abstractions/Sports/**`, `SportsCore/**`, `Academy/**`, `Venue/**`, `CRM/**`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#165`, `#168`, `#176`, `#264`, `#309`, `#311`, `#320`, `#321`, `#322`, `#324`, `#328`): `scripe build backend` (`97/97`, `0` errors), `scripe arch-check --target backend --depth deep --json` (`overallScore=93, backendScore=93, critical=0`, `0` `BE-021`/`035`/`036`/`040`/`043`), `SportsCore.Application.Tests` `19/19` live PG (`0` skipped), `Academy.Application.Tests` `269/269` live 3-DB (`0` skipped), `Venue 3/3`, `CRM 2/2`, `API.UnitTests` `976/976`, `Core 856/856`; signed off by `@review-core-ownership` (`#265`), `@review-backend-arch` (`#321`), `@security-lead` (`#322`), `@qa-lead` (`#324`).
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W2-02` — Step 2B: 3-DB Migrations, `.Designer.cs`/Snapshots, `CoreSequenceCounters` Backfill, Generic Idempotency Purger & `SportsCore` Outbox/Seeder
- **Parent Epic:** `EPIC-W2` | **Wave:** `Wave 2 (Step 2B)` | **Status:** **`DONE`** *(Commit `fa9d5e644` `#328`)*
- **Business Objective:** Achieve 100% 3-database (`PostgreSQL`, `SQL Server`, `Oracle`) EF Core migration parity, upgrade Core `SequenceGenerator` to durable multi-DB persistence with zero data loss on existing DB upgrades, and add automatic cross-module idempotency receipt purging.
- **Technical Scope:**
  - Fix 3 PG `.Designer.cs` `[DbContext(typeof(PostgreSqlAcademyDbContext))]` + all 4 `BuildTargetModel` bodies + `PostgreSqlAcademyDbContextModelSnapshot.cs`.
  - Catch up `SqlServer` and `Oracle` across 4 missing Academy migrations (`Sprint7_AthleteIdentity_MultiSport`..`DEF005_TrialsRubricBreakdown`) + reconcile Oracle `"academy"`/`"ACADEMY"` schema casing.
  - Implement durable `CoreSequenceCounters` (`CoreDbContext` 3-DB migrations + `ResetPeriod.None|Yearly` + `IServiceScopeFactory`/`IDbContextFactory` + PG `ON CONFLICT`, SQL Server `MERGE WITH (HOLDLOCK)`, Oracle `MERGE`/`FOR UPDATE` w/ `:p0..:p5` `#308`), backfill `LastNumber` from `AthleteNumberSequences`/`Athletes.MembershipNumber` via `EnsureFloorAsync`, and migrate `AthleteNumberGenerator`.
  - Generate 3-DB migrations for `AcademyEnrollment.IsAgeOverride`, `VenueDbContext` (`FacilityResourceUsageType.SportId`), `Identity` `NotificationDispatchAndBilingualContent`, `DataTransfer` Oracle, and `AddIdempotencyReceipts` across provider contexts + `CoreModuleSeeder`.
  - Register `AddModuleReceiptContext<AcademyDbContext>("Academy")` + generic `ModuleReceiptContextRegistry`-driven `IIdempotencyReceiptPurger` (`IdempotencyReceiptPurgeJob` in `Core.Infrastructure`).
  - Wire `SportsCore` `AddOutboxProcessing<SportsCoreDbContext>()`, `SportsCoreModuleSeeder` (`IModuleSeeder`), and `IModuleRegistration`.
- **Acceptance Criteria:**
  1. `dotnet ef migrations has-pending-model-changes` reports **none** across **PostgreSQL, SQL Server, and Oracle** contexts (`Core`, `Identity`, `Academy`, `SportsCore`, `Venue`, `DataTransfer`) (`[VERIFIED RESULT]`).
  2. BOTH **Baseline A** (`SCRIPE_CONV_BASE_A`, greenfield) and **Baseline B** (`SCRIPE_CONV_BASE_B`, existing Academy DB + `LastNumber` backfill continuing seamlessly at `ATH-00004` without `23505`) upgrade cleanly without altering applied `__EFMigrationsHistory` (`[VERIFIED RESULT]`).
  3. `SCRIPE_CONV_SQL_DISPOSABLE` live SQL Server migration passes (`[VERIFIED RESULT]`); Oracle status verified (`Core 2/2`, `Academy 9/9`, live concurrency `PASS`; 4 pre-existing historical peer Oracle DDL blockers transparently logged with verified delta SQL).
  4. Sequence concurrency, Redis cache-flush, restart, backfill, and yearly rollover tests pass (`[VERIFIED RESULT]`).
  5. Independent review acceptance by `@review-backend-arch` and `@review-core-ownership`.
- **Owner:** `@backend-core-infra`, `@backend-migrations` | **Lead:** `@backend-lead` | **Independent Reviewer:** `@review-backend-arch`, `@review-core-ownership` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W2-01`
- **Exact Files / Repos:** `SCRIPE-Backend` commit `fa9d5e644c8c4bb6db5bdbccdf97050043bff7dc` (`29` 3-DB migrations, `SequenceGenerator.cs`, `CoreModuleSeeder.cs`, `OutboxTableInitializer.cs`, `IdempotencyReceiptPurgeJob*`, `SportsCore.Infrastructure/**`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#214`, `#308`, `#309`, `#320`, `#321`, `#322`, `#324`, `#328`, `#329`): `18/18` `has-pending-model-changes --no-build` = `0` drift; PG `BASE_A`/`BASE_B` (`ATH-00004`)/`CLEAN` `2×`, SQL `SCRIPE_CONV_SQL_DISPOSABLE` `6/6` (`38` rows), Oracle `XEPDB1` `Core 2/2`+`Acad 9/9` + `EnsureFloorOracleAsync` `#308` 20-caller concurrency PASS (`Academy 269/269`, `SportsCore 19/19`, `0` skipped); `SCRIPE_UAT` (`20|318|0|0`) & `SCRIPE_CRM_DISPOSABLE_TEST` untouched; signed off `#265`, `#321`, `#322`, `#324`.
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W2-03` — Step 2C-Sec1: Lockstep `SEC-08` Wire IDs (`16` Controllers), `SportsController` PBAC & Public Non-PII QR Card (`POST /{id}/qr/rotate`)
- **Parent Epic:** `EPIC-W2` | **Wave:** `Wave 2 (Step 2C)` | **Status:** **`DONE`** *(Commit `fa9d5e644` `#328`)*
- **Business Objective:** Enforce strict fail-closed encrypted wire IDs across every Academy/SportsCore HTTP boundary, secure `SportsController` with PBAC without blocking non-Academy tenants, and eliminate write-on-`GET` & PII exposure on public athlete QR passes.
- **Technical Scope:**
  - Lockstep-migrate all **16** Academy & SportsCore controllers (`{id}` routes, query params, DTOs, nested IDs, exports) to `EncryptedGuidModelBinder`/`IIdEncryptionService`; remove dual unversioned routes (`api/academy`, `api/sports`).
  - Secure `SportsController` (`[PermissionRequired("sports-core.sports.view")]`, `SportsCore` `IModulePermissionProvider` & `IModuleFeatureProvider`, `this.ErrorResult`, `IQuery<Result<T>>` un-gated by `Academy.Enabled`).
  - Promote `IQrCodeGenerator` to `Core.Application.Abstractions`/`Core.Infrastructure`.
  - Remove `QrCodeToken` write-on-`GET` → generate token at registration + implement `POST /api/v1/academy/athletes/{id}/qr/rotate` (`IContainsSecretsInResponse`, 32-byte CSPRNG + `.IsUnique()` index).
  - Harden `GetAthleteCardQueryHandler` (`FirstOrDefaultIgnoreFiltersAsync`, `!IsDeleted && Status == "Active"`, real tenant/branch names, active tenant + `Academy.Enabled`, `"public-discovery"` keyed on `RoutePattern.RawText` `#280`, zero raw `AthleteId`).
- **Acceptance Criteria:**
  1. 100% conformance to `scratch/convergence/contract-lock.md`.
  2. Negative & positive `SEC-08` tests prove `400`/`401`/`403`/`404`/`422`/`429` on plaintext GUID, tampered ID, malformed ID, unauthorized role, token spraying, and cross-tenant encrypted ID (`[VERIFIED RESULT]`).
  3. Zero DB writes on `GET` endpoints; `POST /{id}/qr/rotate` invalidates prior token; public card leaks zero PII/GUIDs (`[VERIFIED RESULT]`).
  4. Independent sign-off by `@security-lead` and `@review-backend-arch`.
- **Owner:** `@backend-sports-core`, `@backend-academy`, `@backend-idempotency`, `@security-wire-id` | **Lead:** `@backend-lead` | **Independent Reviewer:** `@security-lead`, `@review-backend-arch` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-03`, `WP-W2-01`, `WP-W2-02`
- **Exact Files / Repos:** `SCRIPE-Backend` commit `fa9d5e644c8c4bb6db5bdbccdf97050043bff7dc` (`16` Controllers, `RateLimitingConfiguration.AuthPolicies.cs`, `Core/Qr/**`, `SportsCore/**`, `AcademyWireIdAndEndpointSecurityTests.cs`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#279`, `#280`, `#294`, `#320`, `#321`, `#322`, `#324`, `#328`): `0` diff on `IdEncryptionService.cs`/`IdEncryptionOptions.cs` (`AllowLegacyPlaintextStringFallback=false`); `AcademyWireIdAndEndpointSecurityTests` **`85/85` PASS** inside post-`#316` `API.UnitTests` **`976/976`** (`0` failed, `0` skipped); `429` anti-spray verified; zero write-on-GET verified; signed off `#321`, `#322`, `#324`.
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W2-04` — Step 2C-Sec2: Branch Scope Resolver, Youth Safeguarding FLS, `[AuditRedacted]` & Binary Export `FileGuard`
- **Parent Epic:** `EPIC-W2` | **Wave:** `Wave 2 (Step 2C)` | **Status:** **`DONE`** *(Commit `fa9d5e644` `#328`)*
- **Business Objective:** Close the dual 100% production branch-isolation bypass, blind phone-enumeration oracle, unredacted minor PII in audit logs, and `FieldProjectionMiddleware` export crashes.
- **Technical Scope:**
  - Extend Core `OperationalScopeTargetKind` with `Branch` + `OrganizationBranchOwnershipVerifier` in `OrganizationCore`; wire `IOperationalScopeAccessResolver` + `IOperationalScopeCacheStampService` + seeded `OperationalScopeGrant` + `IStaffReader` fallback; delete `MultiBranchScopeEvaluator`; keep coach roster checks in `IAcademyAssignmentScopeGuard`.
  - Fix `SessionAccessPolicy` null-scope lockout + enforce branch scope across all 9 unguarded handlers even when `request.BranchId == null`.
  - Add `IContextualFieldRestrictionEvaluator` / `FieldRestrictionContext` in `Core.Application`; harden `YouthSafeguardingPolicy`, nested + `Entries` loop FLS (`AttendanceCommands.cs`, `SessionCommands.cs`), blind phone-oracle guards, and `AcademyEntityExistenceChecker`.
  - Add `[AuditRedacted]` on Academy/SportsCore entities + `[property: AstraSensitive]` on `CoachSportProfileDto.LicenseNumber` (`#280`) + `[Resource("academy-...")]` on all 16 controllers.
  - Wire union `academy-enrollments` ∪ `academy-athletes` FLS + `FieldLevelSecurityKeys.SelfEnforced = true` + `CsvFormulaGuard.StripBidiControls` + `Neutralize` (`#299`) + remove `[Produces("text/csv")]` (`#279`) + `[EnableRateLimiting("export-heavy")]` + `422` invalid dataset rejection.
- **Acceptance Criteria:**
  1. Branch isolation tests prove non-authorized users cannot read/mutate cross-branch records AND zero legitimate operators are locked out across all 8 UAT personas (`[VERIFIED RESULT]`).
  2. Read + write FLS tests prove purpose-bound coach/guardian/override enforcement and closed blind phone oracle (`[VERIFIED RESULT]`).
  3. `[AuditRedacted]` & CSV `CWE-1236` + BiDi + `FileGuard` export tests pass (`[VERIFIED RESULT]`).
  4. Independent sign-off by `@security-lead` and `@review-core-ownership`.
- **Owner:** `@backend-core-infra`, `@backend-academy`, `@backend-idempotency`, `@security-tenant-iso` | **Lead:** `@backend-lead` | **Independent Reviewer:** `@security-lead`, `@review-core-ownership`, `@review-backend-arch` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-03`, `WP-W2-01`, `WP-W2-02`
- **Exact Files / Repos:** `SCRIPE-Backend` commit `fa9d5e644c8c4bb6db5bdbccdf97050043bff7dc` (`OperationalScopeAccessResolver.Branch.cs`, `AdminReader.cs`, `YouthSafeguardingPolicy.cs`, `AcademyDataExchangeHelpers.cs`, `SportsDtos.cs`, adversarial security test suites).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#252`, `#279`, `#280`, `#299`, `#318`, `#320`, `#321`, `#322`, `#324`, `#327`, `#328`): `AcademyBranchAndFlsHardeningTests` + `AcademyAuditRedactionMetadataTests` **`37/37`**, `SportsCoreAuditRedactionMetadataTests` **`4/4`**, `OperationalScopeBranchTests` + `AdminReaderTests` **`17/17`** (`Identity 1,631/1,631`), `SCRIPE_CONV_CLEAN` strict Riyadh/Jeddah `8` grants (`#318`), `BE-036` `100/0`; signed off `#265`, `#321`, `#322`, `#324`.
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W2-05` — Step 2C-App: CQRS/Idempotency, `10` `EditionSeeder` Matrices, Quotas, `ExactAge`, Notifications, Search, `DataTransfer` & UAT Provisioner
- **Parent Epic:** `EPIC-W2` | **Wave:** `Wave 2 (Step 2C)` | **Status:** **`DONE`** *(Commit `fa9d5e644` `#328`; `5/5` Sign-Offs `PASS` incl. `@product-business-lead` `#331`)*
- **Business Objective:** Bring all Academy commands/queries, commercial licensing/quotas, bilingual notifications, fuzzy search/duplicate intake, DataTransfer import/export, and UAT seeding up to full `origin/development` platform parity.
- **Technical Scope:**
  - Convert all `33` commands + `31` queries (`IQuery`/`ICommand` + `IRequireFeature("Academy.Enabled")`, excluding `[AllowAnonymous] GetAthleteCardQuery` per `R-05`), `IIdempotentCommand` / `[NaturallyIdempotent]`.
  - Update all `10` `EditionSeeder.cs` edition matrices (`4` Sports + `6` base/override blocks); enforce `Academy.MaxAthletes`, `Academy.MaxPrograms`, `Academy.MaxTrainingGroups` quotas + live quota lookup in `GetAcademyOverviewQueryHandler` + `GetAccountPlanQueryHandler.Capabilities.cs` (`academy-programs.view`).
  - Promote `ExactAge` & configurable `IsMinor(dob, asOf, adultAge)` to `Core.Domain` (`AgePolicy.cs`).
  - Upgrade Core `INotificationService` (`NotificationDispatchRecord` + bilingual `TitleEn/Ar`/`BodyEn/Ar`); fix `SessionLifecycleNotificationService` send-after-commit & active-tenant check.
  - Wire `Core.Application.Search` (`9`-key `AcademyEntityTypeCatalog`, `AcademyEntityExistenceChecker`, `ContactDuplicateCandidateScorer`), `5` `DataTransfer` providers (`academy.fees-receivable` strictly **`ExportOnly`**), `AcademyUatEnvironmentProvisioner` (`#316` Riyadh/Jeddah `OperationalScopeGrant`, HRMS `IdentityUserId`/`StaffAssignment`, `2×` idempotent), & hardened `AcademyUatController` (`system.security.manage`, `[AdminOnly]`, Dev/Testing only).
- **Acceptance Criteria:**
  1. All `10` `EditionSeeder` matrices & commercial quota limits verified by `@product-business-lead` + automated quota limit tests (`[VERIFIED RESULT]`).
  2. `2×` consecutive `--seed-uat-academy` (`HILAL`) runs exit `0` with `0` duplicate-key/constraint errors (`[VERIFIED RESULT]`).
  3. Notification dedup/retry, bilingual projection, `ContactDuplicateCandidateScorer`, and all 5 `DataTransfer` providers (`fees-receivable` `ExportOnly`) verified by tests (`[VERIFIED RESULT]`).
  4. Independent review by `@review-backend-arch`, `@review-core-ownership`, and `@product-business-lead`.
- **Owner:** `@backend-integrations`, `@backend-academy`, `@backend-idempotency` | **Lead:** `@backend-lead` | **Independent Reviewer:** `@review-backend-arch`, `@review-core-ownership`, `@product-business-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W2-02`, `WP-W2-03`, `WP-W2-04`
- **Exact Files / Repos:** `SCRIPE-Backend` commit `fa9d5e644c8c4bb6db5bdbccdf97050043bff7dc` (`AgePolicy.cs`, `Notifications/**`, `Academy.Application/**`, `DataTransfer/**`, `EditionSeeder.cs`, `GetAccountPlanQueryHandler.Capabilities.cs`, `AcademyUatEnvironmentProvisioner.cs`, `AcademyUatController.cs`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#165`, `#248`, `#264`, `#265`, `#299`, `#316`, `#318`, `#320`, `#321`, `#322`, `#324`, `#328`, `#331`): `DataTransfer 223/223`, `Core 856/856`, `API 976/976`, `Academy 269/269`, `Entitlements 6/6`, `Identity 3/3` (`AccountPlanCapabilityTests`), `2× --seed-uat-academy` (`SCRIPE_CONV_CLEAN`) = `exit 0` (`hilal_scope_grants_active=8`, `scope_override_role_perms=3`, `hilal_staff_linked_user=5`, `hilal_staff_assignments=6`, `SCRIPE_UAT` untouched); signed off by `@review-core-ownership` (`#265`), `@review-backend-arch` (`#321`), `@security-lead` (`#322`), `@qa-lead` (`#324`), and `@product-business-lead` (`#331`, all 10 `EditionSeeder` blocks + Account Plan + live quotas + `WF-01..WF-13` line-by-line verified).
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W2-06` — Step 2C-Parity & Wave 2 Exit Gate: `Core.Application.Tests` Parity Wiring & Full Backend/Security Verification
- **Parent Epic:** `EPIC-W2` | **Wave:** `Wave 2 (Exit Gate)` | **Status:** **`DONE`** *(Commit `fa9d5e644` `#328`; `5/5` Wave 2 Exit Gates `PASS` `#265/#321/#322/#324/#331`!)*
- **Business Objective:** Wire Academy and SportsCore into platform-wide Core architectural/idempotency/permission/seeder parity tests and prove Wave 2 Exit Gate 100% green before Wave 3 live integration begins.
- **Technical Scope:**
  - Append `Academy` and `SportsCore` `ProjectReference`s to `tests/Core.Application.Tests/Core.Application.Tests.csproj`.
  - Update `IdempotencyMigrationPresenceTests` (`20/60`), `IdempotencyGovernanceTests`, `FeatureGatePolicyTests`, `ProviderSeederParityTests`, `PermissionFeatureCatalogIntegrityTests`, `SeedingArchitectureAndSafetyTests` (`21` seeders), and `RuntimeArchitectureTests` (`24` labels).
  - Execute complete Wave 2 Exit Gate commands & tests: `scripe build backend`, 3-DB `18/18` `has-pending-model-changes`, Baseline A + Baseline B upgrades, `2×` `--seed-uat-academy`, `scripe arch-check --target backend --depth deep`, and full test suites.
- **Acceptance Criteria:**
  1. `scripe build backend` = `0` errors; `scripe arch-check --target backend --depth deep` = `0` criticals (incl. `BE-043`) (`[VERIFIED RESULT]`).
  2. All Core parity, `SEC-08`, FLS, branch isolation, quota, `[AuditRedacted]`, sequence, and 3-TX idempotency tests pass 100% (`[VERIFIED RESULT]`).
  3. Baseline A + Baseline B upgrades and `2×` `--seed-uat-academy` pass with `0` errors (`[VERIFIED RESULT]`).
  4. Independent sign-off by `@review-backend-arch`, `@security-lead`, `@qa-lead`, and `@product-business-lead`.
- **Owner:** `@backend-idempotency`, `@qa-backend-integ`, `@qa-db-concurrency`, `@security-wire-id`, `@security-tenant-iso` | **Lead:** `@backend-lead` | **Independent Reviewer:** `@review-backend-arch`, `@security-lead`, `@product-business-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W2-02`, `WP-W2-03`, `WP-W2-04`, `WP-W2-05`
- **Exact Files / Repos:** `SCRIPE-Backend` commit `fa9d5e644c8c4bb6db5bdbccdf97050043bff7dc` (`tests/Core.Application.Tests/**`, `tests/API.UnitTests/**`, `tests/API.IntegrationTests/**`, `tests/{Academy,SportsCore}.Application.Tests/**`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#309`, `#311`, `#318`, `#320`, `#321`, `#322`, `#324`, `#326`, `#327`, `#328`, `#331`): `scripe build backend` (`97/97`, `0` errs), `API.UnitTests` `976/976`, `Core.Application.Tests` `856/856`, `DataTransfer.Application.Tests` `223/223`, `Academy.Application.Tests` `269/269` live 3-DB (`0` skipped), `SportsCore.Application.Tests` `19/19` live PG (`0` skipped), `RuntimeArchitecture` `49/49`, `18/18` EF drift `0`, `2×` UAT seed PASS, `scripe arch-check` `overallScore=93, backendScore=93, critical=0`; `5/5` Wave 2 Exit Gates signed off (`#265`, `#321`, `#322`, `#324`, `#331`).
- **Acceptance Decision:** **`ACCEPTED`**

---

### EPIC-W3 — Wave 3: Canonical `TanStackCrudTable` Unification, Frontend Remediation & Controlled Batch Cutover

#### `WP-W3-01` — Canonical `TanStackCrudTable` (`6` Parity Gaps) & Core UI / Hook Reverse-Pollination Extractions
- **Parent Epic:** `EPIC-W3` | **Wave:** `Wave 3` | **Status:** **`DONE`** *(Commit `63cf278bb` `#489`)*
- **Business Objective:** Deliver a single canonical Core table engine (`TanStackCrudTable`) with full parity over legacy `GenericTable` plus reusable Core presets and promoted Academy UI/hook primitives (zero speculative abstractions, zero sports logic in Core).
- **Technical Scope:** Closed all 6 `TanStackCrudTable` parity gaps + `stickyActions` default + RTL/a11y/React 19 fixes; decoupled `GenericCrudView` `customTableProps`, `effectiveViewSwitchPosition`, & `basis-full sm:basis-auto` mobile toolbar; promoted `CrudStatusTabs` (AAA Dark badge contrast), `CrudCalendarSection` (`month-grid`), `StatGrid`, `WeeklySchedulePicker` (`@core/utils/timezone.ts`), `QrPassCard`/`WhatsAppShareButton`/`PrintActionButton`, `badge.tsx` (omitting `badgeStyle`), `DetailSheet` + `useDetailSheetUrlState`, `@core/utils/date.ts`, and `e2e/helpers/cross-tenant-harness.ts` (`RP-09`).
- **Owner:** `@frontend-tanstack`, `@frontend-crud-ui`, `@qa-playwright` | **Lead:** `@frontend-lead` | **Independent Reviewer:** `@review-frontend-arch`, `@review-core-ownership`, `@ux-expert`, `@ux-a11y`, `@product-business-lead`, `@security-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-04`, `WP-W1-03`, `WP-W1-04`
- **Exact Files / Repos:** `SCRIPE-Frontend` commit `63cf278bb3ff4920824096325d5b5dbf51102654` (`src/core/{crud,ui,hooks,utils}/**`, `e2e/helpers/cross-tenant-harness.ts`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#471`, `#480`–`#489`): Full 3-shard Vitest `563/563` files / **`4,130/4,130` tests passed** (`0` failed/`0` skipped), `tsc --noEmit` `0`, `oxlint` `0`, `validate-locales` `0` (`21,321` keys), `arch-check` `91 / critical: 0 / FE-037: 0 / FE-034: 0`, `build frontend` `228/228` LIVE routes, `RP-09` `20/20` live; `7/7` independent sign-offs `PASS`.
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W3-02` — Academy Nexus Tokens, Tailwind `3.4.17`, `/unslop`, Security, MVVM, `@core/ui/*`, Sileo Toast, i18n & `SEC-08` Lockstep Remediation
- **Parent Epic:** `EPIC-W3` | **Wave:** `Wave 3` | **Status:** **`DONE`** *(Commit `63cf278bb` `#489`)*
- **Business Objective:** Eliminate all Academy light-mode/Tailwind v3 visual failures, security leaks, MVVM/React 19 violations, raw HTML controls, English-only AR views, fabricated placeholder data, and lockstep-migrate all Academy frontend consumers to `SEC-08` encrypted wire IDs.
- **Technical Scope:** Dropped `FE-037` globally from `1,002 -> 0`, deleted `AcademyEffects.tsx`, `FeesReceivablesTable.tsx`, `TrainingGroupsListView.tsx`, `WeeklyScheduleControl.tsx`, `DeferredMetricsNotice`; enforced 5-layer MVVM (`FE-018/019/027 = 0`), `useAcademyScope()` across `14/14` sub-modules, `SEC-08` encrypted IDs, zero `.slice()` wire-ID fallbacks, `footerTokenPreview={null}` + strict PNG QR URI + minor `guardianPhone` safeguarding, `ar-EG-u-nu-latn` Latin numerals, `W3-CATCH-10` (`Issued -> Invoiced` billing reconciliation), `0` `alert()`, `0` static `isAr ?` ternaries, `0` diffs on all 9 security modules + `.oxlintrc.json` + `next.config.ts`.
- **Owner:** `@frontend-nexus`, `@frontend-arch`, `@frontend-academy`, `@frontend-crud-ui` | **Lead:** `@frontend-lead` | **Independent Reviewer:** `@review-frontend-arch`, `@review-core-ownership`, `@security-lead`, `@ux-expert`, `@ux-a11y`, `@product-business-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W0-03`, `WP-W1-03`, `WP-W1-04`, `WP-W3-01`
- **Exact Files / Repos:** `SCRIPE-Frontend` commit `63cf278bb3ff4920824096325d5b5dbf51102654` (`src/modules/academy/**`, `src/app/academy/card/[token]/**`, `src/app/academy-effects.css`, platform `FE-037` remediation).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#440`, `#446`, `#469`, `#471`, `#480`–`#489`): `563/563` Vitest (`4,130/4,130`), `tsc 0`, `oxlint 0`, `validate-locales 0` (`126` pairs / `21,321` keys), `arch-check 91 / critical=0 / FE-037=0`, `build 228/228` LIVE routes, `b1_01..b1_32` + `b2_01..b2_30` + `w4_01..w4_08` live PNGs verified `PASS`; `7/7` independent sign-offs `PASS`.
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W3-03` — Wave 3 Exit Gate: Batch 1 → Batch 2 Cutover, `stage.tsx` Migration, `GenericTable` Retirement & `SCRIPE-Coach-App` Verification
- **Parent Epic:** `EPIC-W3` | **Wave:** `Wave 3 (Exit Gate)` | **Status:** **`DONE`** *(Commit `63cf278bb` `#489`)*
- **Business Objective:** Prove zero visual, functional, accessibility, RTL, or mobile regressions across the entire platform before retiring legacy `GenericTable` and closing Wave 3.
- **Technical Scope:** Batch 1 (`CRM`, `HRMS`, `Admins`, `Venue`, `Academy`) verified `3/3 PASS` (`#387`–`#389`) BEFORE unlocking Batch 2; migrated `stage.tsx:51,221` & `customFieldsExtension.tsx` onto `TanStackCrudTable`/`CrudColumn`, ported `TanStackCrudTable.a11y.test.tsx` (`FE-034`), permanently deleted `generic-table.tsx` (`-1,168` lines) & `generic-table.a11y.test.tsx` (`0` remaining imports/JSX); ran full Batch 2 + `RP-09` `20/20` + `academy-smoke` `3/3` + 8-persona + Guardian UAT + `SCRIPE-Coach-App` verification.
- **Owner:** `@frontend-crud-ui`, `@frontend-nexus`, `@qa-fe-functional`, `@qa-playwright` | **Lead:** `@frontend-lead` | **Independent Reviewer:** `@review-frontend-arch`, `@review-core-ownership`, `@ux-expert`, `@ux-a11y`, `@security-lead`, `@product-business-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W2-06`, `WP-W3-01`, `WP-W3-02`
- **Exact Files / Repos:** `SCRIPE-Frontend` commit `63cf278bb3ff4920824096325d5b5dbf51102654` (`stage.tsx`, `customFieldsExtension.tsx`, `TanStackCrudTable.a11y.test.tsx`, deleted `generic-table.{tsx,a11y.test.tsx}`, `e2e/**`), `SCRIPE-Coach-App` (`c4a75d7c`, read-only verified).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#387`–`#389`, `#393`, `#440`, `#469`, `#471`, `#480`–`#489`): `GenericTable` deleted (`0` refs), `563/563` Vitest (`4,130/4,130`), `build 228/228` LIVE routes, `arch-check 91/0`, `RP-09` `20/20`, `academy-smoke` `3/3`, `8/8` personas + Guardian `PASS`, `SCRIPE-Coach-App` `flutter analyze 0` + `flutter test 326/326`; `7/7` independent sign-offs `PASS`.
- **Acceptance Decision:** **`ACCEPTED`**

---

### EPIC-W4 — Wave 4: `/egm-bootstrap`, 3-Pillar Docs Portal SSoT, Independent Post-Review, Live UAT & PR Closure

#### `WP-W4-01` — `/egm-bootstrap` Post-Consolidation Subtree Recalculation, `EGM.md` Contracts & Drift Audit
- **Parent Epic:** `EPIC-W4` | **Wave:** `Wave 4` | **Status:** **`DONE`** *(Commits `f3daaf465` -> `1a37ad548` BE `PR #186` & `9fb8ce89c` FE `PR #115`; Goldfish `0/0/0` `#514`)*
- **Business Objective:** Establish accurate, non-generic architectural subtree contracts across converged Academy, SportsCore, and Core directories with zero code-to-doc hallucinations.
- **Technical Scope:** Authored `45` non-generic `EGM.md` contracts (`12` BE: `Core`, `SportsCore`, `Academy` + `33` FE: `core/crud`, `core/ui`, `modules/academy`; `target_filename = "EGM.md"`, `0` modified `.cs`/`.ts`/`.tsx`/`.json`/`README.md`/swarm/Docs files); remediated `GF-P1-01` (`5` BE test `.csproj` paths + `setup/sports/EGM.md`, `#506`) and committed cleanly (`#509`) before pushing to `PR #186`/`#115` (`#524`).
- **Owner:** `@governance-egm` + `@integration-git-engineer` | **Lead:** `@chief-architect` | **Independent Reviewer:** `@final-goldfish` (`PASS #514`), `@review-core-ownership` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W2-06`, `WP-W3-03`
- **Exact Files / Repos:** `45` committed `EGM.md` files (`12` in `SCRIPE-Backend` `f3daaf465` -> `1a37ad548`, `33` in `SCRIPE-Frontend` `9fb8ce89c`).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#494`, `#506`, `#509`, `#514`, `#524`): `@final-goldfish` independently verified `EGM COUNT=45 | BAD_PATHS=0 | BROKEN_LINKS=0`; `scripe arch-check --json` `exit 0` (`overallScore: 92, frontendScore: 91, backendScore: 93, critical: 0, BE-036/043: 0, FE-034/037: 0`); pushed to `PR #186` & `PR #115` (`OPEN`, `MERGEABLE`, `0` dirty).
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W4-02` — 3-Pillar `/archify` Single Source of Truth & `SCRIPE-Docs-Portal` Full Alignment
- **Parent Epic:** `EPIC-W4` | **Wave:** `Wave 4` | **Status:** **`DONE`** *(Commit `3452d29` on `development` local/unpushed `#509/#524`; Goldfish `0/0/0` `#514`)*
- **Business Objective:** Publish all 3 mandatory Archify architecture pillars (`fullstack`, `backend`, `frontend`) + org-hive diagram and complete bilingual `Academy`/`SportsCore`/`Core` documentation directly into `SCRIPE-Docs-Portal` (`/archify`).
- **Technical Scope:** Published `4` validated HTMLs (`academy-dev-convergence-{fullstack,backend,frontend}.html` + `scripe-engineering-organization.html`) + `specs/` into `SCRIPE-Docs-Portal/public/archify-hub/` & `.archify/`, registered all 4 in `src/data/archify-catalog.ts` (`fullstack: 31, backend: 23, frontend: 19`, converged SHAs `178a44db8 / 63cf278bb / c4a75d7c`, `146/146` assets present), restored `tsconfig.tsbuildinfo`, aligned branch `development` from `main` (`9ab7cc1`), and committed locally (`3452d29`, unpushed per `#523`).
- **Owner:** `@docs-archify` + `@integration-git-engineer` | **Lead:** `@chief-architect` | **Independent Reviewer:** `@final-goldfish` (`PASS #514`), `@product-business-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W2-06`, `WP-W3-03`
- **Exact Files / Repos:** `SCRIPE-Docs-Portal` (`development` `3452d29f44bdab6e27d933dedb1d5fb5724a7108`, `9` files, `0` dirty, unpushed).
- **Verification Evidence:** `[VERIFIED RESULT]` (`#495`, `#507`, `#509`, `#514`, `#520`): `4/4` `check-render-output.mjs --json` `ok: true, errors: 0, warnings: 0`; `146/146` catalog URLs valid (`0` missing); `scripe validate-locales --docs` `exit 0` (`126` pairs / `21,321` keys, `0` missing); `scripe docs validate` `exit 0` (`Unchanged: 314, Health: 78`); `tsc --noEmit` `exit 0`; `scripe build docs` `exit 0` (`8/8` LIVE routes, `0` errors); Goldfish `0/0/0` (`#514`).
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W4-03` — Final Unmocked Live Founder UAT (`8` Personas), Post-Convergence Goldfish 10-Track Audit & Universal Gates
- **Parent Epic:** `EPIC-W4` | **Wave:** `Wave 4` | **Status:** **`DONE`** *(Goldfish `ACCEPT 0 P0 | 0 P1 | 0 P2` `#514`; DB Drop `#517`; CLI Gate & `447/447` CSharpier `#520–#524`)*
- **Business Objective:** Prove real-world UAT readiness across live API (`:5035`), live UI (`:3000`), and disposable DBs across all 8 personas + Guardian, pass an independent fresh-context 10-track Goldfish audit with zero open P0/P1/P2 defects, drop disposable convergence DBs, and verify Universal CLI Gates.
- **Technical Scope:** Live 8-persona + Guardian UAT (`w4_01..w4_08`, `PASS #440/#469/#484`) + `GF-P2-01` recapture of `b1_20` & `b2_11` (`#510/#512/#513`), independent 10-track `@final-goldfish` audit (`#514` `ACCEPT 0/0/0` in `scratch/goldfish-10-track-final-audit.md`), disposable DB cleanup (`#517` dropped `SCRIPE_CONV_{BASE_A,BASE_B,CLEAN,SQL_DISPOSABLE}`, `0` scratch Oracle users, `SCRIPE_UAT=20|318|0|27391679` untouched), Universal CLI Gate (`scripe build` BE/FE/Docs `0` errors, `scripe arch-check` `overallScore: 92` [`FE 91`/`BE 93`, `0` critical], surgical `dotnet csharpier format` + `check` on `447/447` `PR #186` files -> `0` deviations committed `1a37ad548`, `scripe check --quick` `6/7` stages PASS with Stage 2 reporting only `399` pre-existing untouched `origin/development` files outside `PR #186`).
- **Owner:** `@final-goldfish` + `@qa-playwright` + `@qa-db-concurrency` + `@qa-lead` + `@security-lead` | **Lead:** `@coordinator` | **Independent Reviewer:** `@final-goldfish` (`PASS #514`), `@ux-expert` (`#512`), `@ux-a11y` (`#513`), `@product-business-lead` | **QA Coverage:** `@qa-lead`
- **Dependencies:** `WP-W4-01`, `WP-W4-02`
- **Exact Files / Repos:** `scratch/goldfish-10-track-final-audit.md`, `SCRIPE-Backend` `1a37ad548` (`272` formatted `PR #186` C# files), refreshed `b1_20` & `b2_11` PNGs.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#440`, `#469`, `#484`, `#510`–`#514`, `#517`, `#520`–`#524`): Goldfish `10/10` tracks `0 P0 | 0 P1 | 0 P2`; `SCRIPE_UAT=20|318|0|27391679` & `SCRIPE_CRM_DISPOSABLE_TEST=2|21|0|10401471` untouched; `LISTENERS_3000_5035: 0`; `scripe build` BE/FE/Docs `0` errs; `arch-check 92/0`; `447/447` `PR #186` CSharpier `0` deviations.
- **Acceptance Decision:** **`ACCEPTED`**

#### `WP-W4-04` — Final Traceability Matrix Closure, Super Delivery Report, Evidence Pack ZIPs, Founder UAT Handoff & Authorized PR Gate
- **Parent Epic:** `EPIC-W4` | **Wave:** `Wave 4 (Closure Gate)` | **Status:** **`DONE`** *(`22/22 = 100% DONE` — `#526` Byte-Identical `.zip` + `#527` `@qa-lead` + `#528` `@security-lead` + `#529` `@product-business-lead` `3/3 PASS`!)*
- **Business Objective:** Deliver a complete, auditable Founder UAT Handoff and self-contained Evidence Pack per `uat-readiness-and-seeding.md` (mirrored in Brain + `SCRIPE-CRM/EXECUTION_REPORTS/ACADEMY_CONVERGENCE/`) and push authorized `PR #186` & `PR #115` cleanly (`OPEN`, `MERGEABLE`, UNMERGED) while keeping `SCRIPE-Docs-Portal` local and user edits untouched.
- **Technical Scope:** Sealed `scratch/convergence/traceability-matrix.md` (`100%` of items mapped to exact final commit SHAs & verified evidence); pushed `PR #186` (`1a37ad54802a20817f0083d7aaa7b0d879ff07e8`, `OPEN`/`MERGEABLE`) & `PR #115` (`9fb8ce89c7e098cd425ea84d0d51b8b0aaf4befc`, `OPEN`/`MERGEABLE`) (`#524`, UNMERGED); finalized byte-identical `SCRIPE_ACADEMY_CONVERGENCE_SUPER_DELIVERY_REPORT.md`, `TRACEABILITY_MATRIX_EXPORT.md`, and `SCRIPE_ACADEMY_CONVERGENCE_EVIDENCE_PACK.zip` (`10,205,865` bytes, `SHA-256: 0491F8BB4F7399E0E6EAF4AF8A98CA4DFC17C6763D821C603E12077AA70BFFEF`, `87` entries = `74` post-fix PNGs + `13` docs/logs) across Brain + `SCRIPE-CRM/EXECUTION_REPORTS/ACADEMY_CONVERGENCE/` (`#526`).
- **Owner:** `@release-assurance` + `@pmo-lead` + `@integration-git-engineer` | **Lead:** `@coordinator` | **Independent Reviewer:** **`@security-lead` (`UNCONDITIONAL ACCEPT #528`)**, **`@product-business-lead` (`ACCEPTED/SIGNED #529`)** | **QA Coverage:** **`@qa-lead` (`PASS #527`)**
- **Dependencies:** `WP-W4-03` *(ALL `21/21` prior WPs `DONE`!)*
- **Exact Files / Repos:** `scratch/convergence/{jira-board,file-ownership-registry,traceability-matrix,release-readiness-log}.md`, Brain `ACADEMY_CONVERGENCE_DELIVERY/**`, Brain root mirrors, `SCRIPE-CRM/EXECUTION_REPORTS/ACADEMY_CONVERGENCE/**`, `PR #186` & `PR #115`.
- **Verification Evidence:** `[VERIFIED RESULT]` (`#524`, `#526`–`#529`): `PR #186` & `PR #115` live `gh pr view` `OPEN` + `MERGEABLE` (`0` conflicts, NOT merged); `SCRIPE-Docs-Portal` `3452d29` kept local/unpushed; Root/DevTools user edits preserved; `ZIP_SHA256_MATCH=True` (`0491F8BB...`), `REP_SHA256_MATCH=True` (`04AF4BA2...`), `ZIP_SECRET_HITS=0`, `ARCHIFY_SECRET_HITS=0`, `REPORT_SECRET_HITS=0`; `11/11` DoD & `13/13` `WF-01..WF-13` ACCEPTED; `SCRIPE_UAT=20|318|0|27391679` untouched (`#517`); `LISTENERS_3000_5035=0`.
- **Acceptance Decision:** **`ACCEPTED (100% PROGRAM SEALED — 22/22 DONE)`**
