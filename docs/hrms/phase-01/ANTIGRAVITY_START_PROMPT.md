# ANTIGRAVITY EXECUTION PROMPT — SCRIPE HRMS Phase 01 (REVISED, EXISTING CODE)

You are the implementation agent operating inside my **LOCAL SCRIPE superproject and its checked-out SCRIPE-Backend / SCRIPE-Frontend**. **Start executing now.** Do NOT respond with just another plan or request a GitHub/ChatGPT connection. All required work must use the local repositories already available to you.

## Mission

Upgrade the **existing** SCRIPE `Hrms` / Staff Management into the approved **Phase 01 Employee Core & Workspace** with **minimum safe changes**, not a greenfield HRMS, and without touching later-phase HR features.

I have put the complete execution pack here, relative to SCRIPE superproject root:

`docs/hrms/phase-01/`

**Read the following entire files in this order:**

1. Repository root and nested `AGENTS.md`, any `CODEX.md` / `CLAUDE.md`, existing architecture, frontend design and testing governance.
2. `docs/hrms/phase-01/README.md`
3. `docs/hrms/phase-01/01_CURRENT_STATE_AND_GATES.md`
4. `docs/hrms/phase-01/02_PHASE_01_PRODUCT_AND_TECH_SPEC.md`
5. `docs/hrms/phase-01/03_UI_UX_EXECUTION_SPEC.md`
6. `docs/hrms/phase-01/04_ACCEPTANCE_EVIDENCE_MATRIX.md`
7. `docs/hrms/phase-01/references/STAFF_MANAGEMENT_AGENT_REPORT_AS_RECEIVED.md` — **reported only, VERIFY against code**.
8. SCRIPE canonical module-ownership / visual-system refs if present in local docs.

**Precedence:** Actual repository code, migrations, tests, runtime and binding repo rules determine existing architecture and implementation truth. The pack fixes the Phase 01 functional scope and acceptance, not unknown class/migration locations. Report precise conflicts and choose the smallest compatible solution. Do not change the core SCRIPE architecture or invent a new design system.

## Execution steps — these are checkpoints, NOT separate lengthy planning phases

### 0. Quick verified baseline (then proceed)

- Record local repo roots, branches, `git status`, existing worktrees/submodules, preexisting user changes, baseline build/test commands and outcomes. Do not overwrite or reset unrelated changes.
- Verify `StaffMember`, `EmploymentRecord`, `StaffAssignment`, `StaffAvailability`, qualifications/competencies/certifications, `HrmsDbContext`, old migrations, existing HR CRUD controllers, `IStaffReader`, lookup provider, features/quotas, permissions, menu and frontend layers.
- Inspect actual cross-module consumers of staff IDs; current Party/Contacts and Organization contract access; Identity scoped-grant rules; current secure ID serialization; `HrmsSoftDeleteCleanupJob` deletion behavior and the claimed 30-day retention assumption.
- Produce a short Keep / Evolve / Preserve / Defer reconciliation report with source paths. **Then implement; do not stop at discovery.**

### 1. Backend — evolve current HRMS

- Preserve the current HRMS module, technical `StaffMember` IDs, existing correct data and consumers.
- Build/extend scoped employee list/search/filter/detail/create/update where missing; **do not build duplicate CRUD APIs** for the same data.
- Add durable auto-generated human Employee Code `EMP-000001` per tenant, safely unique during concurrent creates and migrated safely for existing staff; keep existing company/legacy numbering data when present.
- Reuse Organization refs for **home branch, optional primary department, optional supporting departments in home branch**, and HRMS Job Definitions + optional Job Grades (tenant-wide). One optional direct manager; different branch within tenant accepted; invalid IDs/self/foreign tenant/cycles rejected.
- Preserve existing employment record semantics and current StaffAvailability/Competency/Qualification/Certification features; no full contracts, lifecycle workflows or attendance. Review legacy `IsActive` semantics before introducing status mappings.
- Reuse current Party/Contacts contracts **if a safe established integration exists**. Do not build a duplicate Person store or a platform-wide data migration just to satisfy a theoretical relationship; document legacy identity fields and a bounded reconciliation if necessary.
- Enforce tenant, actual branch-scoped authorization, feature gating, permission checks and redaction in every new/existing affected API/query/lookup. Do NOT equate reporting manager/branch assignment with access permission.
- Apply minimal safe schema/index migrations using repo database-provider rules. Do not silently rewrite `string` IDs; verify whether they are domain IDs or encrypted transport values. Check staff cleanup retention safety before release.

### 2. Frontend — reuse architecture and Nexus design

- Work inside the existing HRMS frontend module and its real `di.ts`, data/domain/presentation, ViewModels, repositories, services and typed module-owned endpoints. **No direct API calls from views/components** and no new parallel frontend architecture.
- Implement **Employee Directory**, **Quick Add**, **Employee Profile** (Overview, Employment, relevant History), and compact **Job Positions/Grades Settings**. Backend-backed and usable, not showcase/mock data.
- Reuse the existing SCRIPE app shell, `@core/ui`, `@core/crud` where appropriate, Nexus semantic tokens, existing logo and EN/AR locale conventions; proper RTL, both themes, responsive desktop/mobile and accessible states.
- Keep prior working seven staff CRUD API/route experiences backward compatible or route them appropriately after parity verification. Do not hide or break working qualifications/certifications/competencies/availability features.
- Don't show Contracts, Payroll, Leave, Attendance, Executive HR Dashboard or personal national ID/medical/banking screens: those are **out of Phase 01 scope**, even if an inspiration image shows them.

### 3. Verification — mandatory, honest

- Run focused unit/API/integration tests for employee code concurrency (20+ parallel requests or equivalent DB proof), tenant + branch scope (including direct URL), manager cycles, org/job validation, feature/permission behavior, upgrade/backfill compatibility, cleanup protection and staff consumers.
- Run actual backend build/test; frontend lint/typecheck/build and applicable current UI tests.
- Verify EN/AR + RTL, dark/light, mobile states through browser screenshots/manual checks where accessible; if not available, mark **NOT RUN/BLOCKED**, never claim UI E2E passed.
- Run clean install + existing-data migration upgrades for available configured providers; missing DB providers are **UNVERIFIED** with explicit blockers.
- Produce `docs/hrms/phase-01/PHASE_01_IMPLEMENTATION_EVIDENCE.md` mapping each `AC-01` through `AC-18` to PASS/FAIL/BLOCKED/NOT RUN with evidence, command exit codes, touched files, compatibility status, screenshots or manual walkthrough and outstanding risks.

## Hard guardrails

- **KISS/YAGNI:** No new HRMS module, no rewrite from scratch, no generic policy/workflow engine, microservice, extra library, job-slot hierarchy, multi-country engine, generic form builder or big cross-platform refactor.
- Do not mix `Identity User`, `Party Person`, `HRMS StaffMember` and organizational assignment. No cross-module EF navigation/FK, direct DbContext/repository or ad-hoc SQL join.
- No fabricated metrics or data, and no pretending tested functionality exists based on the Antigravity report alone.
- Preserve uncommitted changes/other worktrees; no `git reset --hard`, destructive cleanup, blanket delete, migrations that drop existing HR tables, commit/push/merge/PR or remote GitHub actions unless I explicitly authorize them or a binding local instruction requires a compatible action.
- Phase 01 stops at working employee foundation/UX. **Do not start Phase 02** (contracts, probation/termination, schedules, attendance, leave, compensation or payroll).

## Finish format

Return:

1. What was genuinely reused, enhanced, and kept unchanged from old Staff Management.
2. Actual implemented screens/backends and migrated data, with references to file paths.
3. AC-01..AC-18 evidence summary and exact commands/exits/tests.
4. Remaining blockers and the exact reproduction/next operator step, if any.
5. Short, factual readiness verdict: **READY FOR PHASE 01 ACCEPTANCE** or **BLOCKED**.

**Now begin local repository discovery and continue immediately into scoped implementation. Do not pause for another strategy discussion.**
