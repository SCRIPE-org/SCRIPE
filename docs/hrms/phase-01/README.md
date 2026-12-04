# SCRIPE HRMS — Phase 01 Revised Execution Pack

**Prepared:** 2026-10-27  
**Status:** Implementation handoff (approved *product direction*; code state still requires local verification).  
**Task:** Extend and reconcile the EXISTING `Hrms` / Staff Management implementation. **Do not create a new HRMS module or rewrite the existing one.**  
**Owner intent:** Egypt-first, industry-agnostic HR foundation; KISS/YAGNI; SCRIPE's actual architecture and UI system are binding.

## Drop-in location

Copy the complete contents of this pack to the SCRIPE **superproject root** under:

```text
SCRIPE/
└─ docs/
   └─ hrms/
      └─ phase-01/
         ├─ README.md
         ├─ 01_CURRENT_STATE_AND_GATES.md
         ├─ 02_PHASE_01_PRODUCT_AND_TECH_SPEC.md
         ├─ 03_UI_UX_EXECUTION_SPEC.md
         ├─ 04_ACCEPTANCE_EVIDENCE_MATRIX.md
         ├─ ANTIGRAVITY_START_PROMPT.md
         ├─ references/
         │  └─ STAFF_MANAGEMENT_AGENT_REPORT_AS_RECEIVED.md
         └─ design-reference/
            ├─ directory_light_en.png
            └─ employee_profile_light_en.png
```

If the repository already has a governed HRMS docs location, **follow its convention** and update the prompt path. Keep the files together. Do **not** scatter specifications into backend source directories.

## Reading order for Antigravity

1. Local `AGENTS.md` / `CODEX.md` / `CLAUDE.md`, module engineering and UI conventions.
2. `01_CURRENT_STATE_AND_GATES.md` — report-based inventory vs. unverified facts, migration/retention risks.
3. `02_PHASE_01_PRODUCT_AND_TECH_SPEC.md` — binding Phase 01 feature scope and constraints.
4. `03_UI_UX_EXECUTION_SPEC.md` — screens, interaction states and actual SCRIPE design-system rules.
5. `04_ACCEPTANCE_EVIDENCE_MATRIX.md` — tests, evidence and release gates.
6. Original Antigravity report in `references/` **as a discovery input, not verified implementation evidence**.
7. `ANTIGRAVITY_START_PROMPT.md` — the copy/paste execution instruction.

## What Phase 01 delivers

An authorized HR operator can:

- Browse, search and filter real employees in their permitted tenant and organizational scope.
- Create an employee quickly, with a stable auto-generated tenant-level employee code, without creating a login account.
- View/update a unified employee profile (core work-related fields only).
- Manage a modest tenant-wide Job Catalog and optional Job Grades.
- Assign one home branch, one optional primary department, optional additional same-branch departments, and an optional direct manager (same tenant; different branch permitted).
- Review meaningful audited changes using existing SCRIPE mechanisms.

**Phase 01 explicitly excludes:** contracts and their lifecycle, payroll, leave, attendance, shifts, national ID/bank/medical/family data, recruitment, performance, self-service, full dashboards, generic policy engines and broad refactors.

## Critical reuse decision

The 2026-10-27 Antigravity **report claims** seven domain entities, seven API controllers, seven existing UI submodules, existing HRMS registration, CQRS, tenant filters, permission/feature gates and migrations. The agent must verify these claims against the actual checked-out code. Reuse stable contracts, tests and working business functions; extend them minimally. The earlier 2026-10-24 spec describes the same intended functional Phase 01 but is **superseded by this revised handoff's reuse/reconciliation rules**.

## Design reference warning

The two preview images are **visual inspiration only**, not the implementation architecture or complete spec. They may show illustrative data and labels. The repository's **Nexus semantic tokens**, `@core/ui`, `@core/crud`, existing form patterns, SCRIPE logo assets, EN/AR translations, light/dark and RTL behavior govern actual UI. **Do not implement a new design system or mock dashboard statistics.**

## Start execution

Copy the contents of `ANTIGRAVITY_START_PROMPT.md` into the locally operating Antigravity agent after putting this folder into the repository. **Do not request GitHub connection or external access.** Agent reads and implements against local repositories.

## Source priority

1. Checked-out code, migrations, tests, actual runtime, repo governance = **implementation truth and rules**.
2. SCRIPE canonical ownership blueprint and current Product UI / brand source = **product/architecture visual authority**.
3. This pack = **approved Phase 01 scope and acceptance**.
4. Past discovery docs and visual mocks = **context only**.

If there is a conflict with a real repository constraint, record the exact file/behavior and implement the smallest safe-compatible alternative. Never silently contradict an approved business requirement or refactor unrelated platforms.
