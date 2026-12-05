# SCRIPE HRMS — Phase 02 Master Execution Prompt
## Employee Lifecycle, Employment Contracts & Personal Records

You are the implementation agent working inside the existing SCRIPE repository. **Execute Phase 02 end-to-end in three bounded sequential sprints**, building on the **accepted Phase 01 Employee Core & Workspace baseline**. Do not stop after producing a plan. After EACH sprint, produce a factual report before moving to the next. Proceed automatically if its acceptance gates pass; stop only for a genuine blocking issue that cannot safely be resolved within scope.

## 0. Established baseline — do not rebuild

Phase 01 was reported **ACCEPTED on the tested PostgreSQL environment**. It delivered the employee directory, quick add, employee profile, tenant-scoped employee codes, job definitions/grades, home branch and departments, manager reporting, and Nexus-based EN/AR responsive UI. It preserved the seven legacy HRMS resources, `StaffMember.Id`, `IStaffReader`, and existing cross-module contracts. Evidence lives in `docs/hrms/phase-01/PHASE_01_IMPLEMENTATION_EVIDENCE.md`.

The reported P01 verification included PostgreSQL migrations, 266 HRMS application tests, frontend production build, and live browser smoke checks. SQL Server/Oracle provider **runtime** tests were not verified and must not be silently represented as passed. Reuse this baseline; do not repeat a broad P01 audit.

## 1. Source-of-truth and mandatory discovery (bounded)

Before editing, read the repository's **current** `AGENTS.md` and other coding instructions, HRMS module structure, Phase 01 specification/evidence, module ownership rules, and the existing SCRIPE UI/theme conventions. Locate the actual code before deciding names, abstractions, database migration approach, or frontend directories.

- Backend: extend the existing `SCRIPE-Backend/src/Modules/Hrms` modular-monolith structure; preserve Domain/Application/Infrastructure, Clean Architecture, CQRS/AstraFlow, Result Pattern, validators, DbContext, tenant rules, and provider-specific migration conventions.
- Frontend: extend `SCRIPE-Frontend/src/modules/hrms/hrms` and existing `/hrms/employees` workspace. Preserve **View → ViewModel → Repository → Service → IApiService**, module-owned endpoint registries/DI, TanStack Query, `@core/ui` primitives and existing Nexus semantic tokens.
- Respect the existing **Organization, Party/Contacts, Identity, Compliance, Media, and Documents** boundaries as verified in code. Cross-module interactions use existing IDs/readers/contracts; never cross-module EF navigation, foreign keys, direct DbContext access, or hidden joins.
- Do not create a separate HR module, rewrite Staff Management, alter the accepted P01 Employee ID design, or duplicate a current source of truth.
- Preserve user changes and local branch/worktree state. At start, capture current branch/HEAD, dirty files and relevant baseline commands. No resets, destructive data operations, broad refactoring, or unrelated changes.

Create or update a short `docs/hrms/phase-02/PHASE_02_EXECUTION_NOTES.md` with the actual as-built touchpoints, deviations from this brief, and non-goals. **Keep discovery focused**; move to implementation.

## 2. Governing scope and product intent

**Egypt-first**, but **industry-agnostic**: the HR workflows should suit Egyptian software companies, manufacturers, hospitals, contractors, and other private employers without sports-specific assumptions. This phase is foundational employee management, **not** recruitment, leave, attendance, payroll, or a generalized international HR rules engine.

UX principle: one coherent Employee Profile; progressive disclosure and quick entry. No separate CRUD page for every new entity. Build only the minimum durable model and workflows needed by the stated use cases; avoid premature frameworks, custom form builders, configurable approval engines, state-machine infrastructure, or bespoke document platforms.

**Phase 02 is exactly:**
- Sprint 1: Employment Lifecycle & History.
- Sprint 2: Employment Contracts.
- Sprint 3: Personal Records & Employee Documents.

Each sprint includes backend + frontend + relevant migrations + security + targeted tests + a report. Use real application services and persisted data; no demo-only implementations.

## 3. Sprint 1 — Employee Lifecycle & History

### Deliverable
Enhance the **existing StaffMember and EmploymentRecord flow**, not a parallel employee table:
- Distinguish `Pending Start`, `Active`, `Ended` (or precisely map to existing equivalent persisted concepts, keeping compatibility with the P01 `Status` / `IsActive` semantics).
- Record hire/start date correctly; support an **optional probation period** (start/end, outcome/notes if needed). Probation does not replace employment status; leave likewise does not make an employee `Ended`.
- Provide controlled, authorized operations for **branch/department transfer**, **job/grade change or promotion**, **direct manager change**, and **employment termination** with effective date, reason where relevant, actor, and historical previous/new values.
- End employment explicitly under HR control, capturing reason and employment end date; **no automatic termination** when probation or a contract reaches its date.
- Preserve current P01 organizational rules (one home branch, optional primary department, supporting departments in home branch; same-tenant manager, acyclic reporting), validating new assignments against them.
- Show a reliable employee history/timeline. Do not present generic CreatedAt/UpdatedAt audit timestamps as if they establish specific past job/department values. Reuse dated assignment history where authoritative; add the smallest purpose-built employment change record needed for actions that otherwise lose meaning.
- Do not build promotion approvals, offboarding workflows, future-dated orchestration engines, or rehire support beyond what verified existing constraints genuinely require.

### Sprint 1 gate
Automated tests demonstrate valid transitions and changes, denied/invalid transitions, effective-date handling, historical accuracy, tenant/branch authorization, manager cycle protection and P01 compatibility. Frontend flows are usable in EN/AR and responsive. Record decisions and evidence before starting Sprint 2.

## 4. Sprint 2 — Employment Contracts

### Deliverable
Build **basic employee contract record keeping** in the current HRMS ownership boundary:
- Fixed-term and indefinite-term contract classification; start date, conditional end date, legal employer reference where the existing Organization model supports it, relevant job/title terms, signing date/metadata, and basic contract reference/number if useful.
- Create, view, update allowable draft metadata, record **renewal/amendment as a new linked historical record** rather than silently rewriting signed terms, and view contract history.
- Allow a secure attachment of a signed contract via **existing Media/Documents capabilities**, as actually supported. HRMS owns the contract's meaning and employee association; a shared media service owns file bytes. Use existing governed download APIs and authorization; do not build a new storage subsystem or general document engine.
- Show simple **expiring-soon / expired-date indicators** and filters. These indicators are informational only: an expiry date must **not** automatically end employment or assert a legal termination.
- Preserve existing `EmploymentRecord` consumers and historical records; evolve or bridge it with the smallest compatible change. Don't create contradictory authoritative employment-contract statuses or dates.
- If agreement compensation terms are required, record only minimum access-controlled **historical contract terms**. Do not implement a live compensation engine, payroll, statutory deductions, or duplicate future authoritative compensation state.

### Sprint 2 gate
Verify create, renewal/history retention, signed record integrity, invalid dates, access control for confidential terms/attachments, read/download authorization, tenant isolation and migration upgrade from P01 data. No electronic signature, template designer, PDF generation, government filing integration or multi-step approval workflow.

## 5. Sprint 3 — Personal Records & Employee Documents

### Deliverable
Extend the unified **Employee Profile** with clear sections that can be progressively completed. Include basic Egypt-first employee data as needed for core HR:
- Personal/contact details: date of birth, nationality where relevant, addresses and contact information. **Reuse Party/Contacts as authoritative for shared person/contact information where existing contracts support it**; do not silently create another conflicting contact record or overwrite shared data from an HR form without an explicit policy.
- Family & dependents: marital status, optional dependents and relationship/basic eligibility facts (no elaborate family graph).
- Government/statutory references: Egyptian national ID and essential tax/social insurance identifiers where necessary; validate cautiously and do not invent legal rules or claim government integration.
- Banking: bank name and payroll receiving reference / account or IBAN if applicable; no transfer execution.
- Benefits/pension enrollment references: basic descriptive enrollment identifiers/dates only; no calculation engine.
- **Medical fitness for work only**: fit/unfit/restriction or certificate/expiry as justified by work needs. Do not collect clinical history, diagnoses, medical treatment notes, or a full medical record.
- Employee documents: minimally classified upload/list/download, optional expiry dates and access control using the verified shared file services. Avoid a generic document lifecycle implementation when absent/unneeded.

**Critical privacy gate:** classify personally sensitive fields; implement authorization on **API reads as well as writes**, not merely UI hiding, `[AuditRedacted]`, or mutation restrictions. Test detail, list, search, lookup, export (if any), and file-download paths for appropriate masking/denial. Mask bank/government identifiers in ordinary displays. Audit sensitive operations without writing plaintext secrets/PII to logs. Preserve legitimate record retention; do not allow the 30-day cleanup job to purge protected new employment/personnel records accidentally. Use existing encryption/security facilities where they actually apply. Never assume encrypted API IDs encrypt database PII.

All fields should be optional unless required for an actual process. Do not expand Quick Add into a large form. No custom form builder, country configuration engine, payroll computation, medical module, or unrelated customer/contact workflows.

### Sprint 3 gate
Prove authorized and unauthorized reads/edits, incomplete profile saves, data masking, tenant and branch scoping, protected attachment access, migration/retention behavior, and EN/AR/RTL/dark/light/responsive UI.

## 6. UX deliverable across all sprints

Evolve **`/hrms/employees/[id]`** rather than scattering every domain aggregate across top-level navigation. Suggested information architecture (adjust to actual P01 UI conventions):
- **Overview**: employee identity + stable employee code + core status and role summary.
- **Employment**: current assignment and actions, lifecycle dates, probation.
- **History**: dated, factual job/department/manager/termination changes.
- **Contracts**: records, renewals, expiry state, authorized attachment actions.
- **Personal / Private Details**: restricted personnel, dependents, government, banking, benefits and fitness sub-sections with permissions.
- **Documents**: accessible files and expiry indicators (combine with Contracts where simpler).

Preserve Employee Directory and Quick Add from P01. Favor grouped sections/tabs over excessive tabs and separate routes; choose the smallest comfortable interaction model that fits existing components. Use only current Nexus design tokens, components and shell; do **not** import the previously generated concept artwork as a new visual style. Include loading, empty, error, forbidden and success states. Verify English/Arabic RTL, light/dark, desktop and ~390px mobile behavior. Do not invent metrics or use fake data in production screens.

## 7. Engineering safety and quality rules

- Do not invent library versions; inspect the current repository.
- Existing architecture and conventions are mandatory. No new mediator, ORM, state manager, permission framework, UI kit, or background-worker stack.
- Persist stable internal logical IDs using the established model; encrypted external ID encoding is a transport concern unless existing architecture clearly states otherwise.
- Apply P01 naming/permission/feature-gate parity and existing API conventions; add only necessary HR operations and capability checks.
- Schema migrations must be safe on a populated P01 database. Include clean-install and upgrade acceptance; PostgreSQL runtime should be tested against **disposable/scratch data**, not by resetting a shared or production database. Generate appropriate SQL Server/Oracle migrations if the repo requires them and label real provider execution honestly.
- No destructive migrations, data rewrites, or retention changes without an explicit safe plan. Do not expose confidential salary, government, bank or fitness data in generic lookups.
- Follow current Egypt employment law requirements only when supported by verified authoritative references; record any unresolved statutory details for legal review, rather than hardcoding uncertain rules or asserting automatic legal compliance. This phase does not implement Egyptian payroll/tax computation.
- No regression to the accepted P01 UX, employee numbering, organizational integrity, or legacy API contracts.
- Quality gates must be proportional and meaningful: backend build; targeted unit/integration tests; frontend typecheck/lint/build; manual or automated browser smoke for mandatory UI journeys where accessible. If a mandatory gate cannot run, mark it **BLOCKED/NOT VERIFIED**, not PASS.
- Do not touch other modules except the narrow, necessary integration change proven by current code.

## 8. Sequential execution and reporting — mandatory

**Execute Sprint 1 → write report → Sprint 2 → write report → Sprint 3 → write report.** Do not wait for user confirmation between successful sprints. If a real P0/security/data-loss blocker occurs, stop before proceeding and report its precise cause and smallest safe remedy. Fix scope-local P0/P1 regressions when possible; do not bypass failing gates or invent evidence.

Store durable evidence in:

```text
docs/hrms/phase-02/
  PHASE_02_EXECUTION_NOTES.md
  SPRINT_01_LIFECYCLE_REPORT.md
  SPRINT_02_CONTRACTS_REPORT.md
  SPRINT_03_PERSONAL_RECORDS_REPORT.md
  PHASE_02_FINAL_ACCEPTANCE.md
```

After **each sprint**, send me a concise progress update with:
1. What was actually implemented (backend, frontend, migrations) and meaningful files changed.
2. Features verified through a real user journey, not just code presence.
3. Test/build/migration commands and exit codes; pass/fail/skipped counts.
4. P01 regressions and security/data-ownership checks.
5. Open blockers, accepted deferrals, and next sprint readiness.
6. Exact report path and working-tree/branch status.

Final report should include an acceptance matrix mapping every Phase 02 criterion to concrete evidence and a verdict: **ACCEPTED**, **ACCEPTED WITH NON-BLOCKING FOLLOW-UPS**, or **BLOCKED**. Distinguish PostgreSQL runtime verification from SQL Server/Oracle structural generation. Do not claim browser E2E, migration execution, API response masking or compliance verification unless actually demonstrated.

## 9. Explicit non-goals and Git discipline

Out of scope for Phase 02: work schedules/shifts, attendance, leave, payroll, automatic statutory calculations, recruitment, performance reviews, employee self-service portal, generalized workflow builder, full documents platform, AI, universal country support, redesign of P01, and broad architecture refactoring.

Do **not** commit, push, merge, open PRs, force-push, alter submodule pointers, or switch/reset branches without explicit authorization. Preserve any unrelated worktree changes. Never expose credentials or PII in reports/screenshots. You may add implementation and evidence files within the authorized working tree.

**Begin now:** read the bounded references and current implementation, write the short execution notes, implement Sprint 1 and verify it, report, then continue sequentially through the remaining sprints as long as quality gates pass.
