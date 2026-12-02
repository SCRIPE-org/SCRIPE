# Jira-Style Execution Board, Concurrency Safety & Handoffs

> Reference guide for `.agents/skills/scripe-swarm/references/execution-board-and-handoffs.md`.

---

## 1. Jira-Style Execution Hierarchy & Work Package Schema

Decompose the main mission strictly into:

```text
Initiative
  └── Epics
        └── Work Packages (WP-001, WP-002, ...)
              └── Tasks
                    └── Review & Verification
```

Maintain a master board (in board posts or an artifact/scratch ledger) using existing project-management capabilities—never invent external Jira infrastructure.

### Mandatory 14-Field Work Package Record

```text
Work Package ID:        WP-XXX
Epic:                   <Epic Name>
Objective:              <Clear, measurable technical + product outcome>
Business Justification: <Why this matters to users/business rules>
Technical Scope:        <Layers, modules, APIs, UI, migrations included & excluded>
Acceptance Criteria:    <Numbered, testable pass/fail criteria>
Implementation Owner:   @<worker-name>
Accountable Tech Lead:  @<dept-lead>
Independent Reviewer:   @<reviewer-name> (MUST differ from Implementation Owner)
QA Owner:               @<qa-worker>
Dependencies:           <Upstream WP-IDs or "None">
Affected Files/Repos:   <Exact directories/files locked for this WP>
Current Status:         BACKLOG | READY | IN PROGRESS | CODE REVIEW | ARCHITECTURE REVIEW | SECURITY REVIEW | QA VERIFICATION | PRODUCT ACCEPTANCE | REJECTED | DONE
Risks & Blockers:       <Active risks, shared-file contention, external blockers>
Required Verification:  <Exact commands, tests, arch-check, Playwright/screenshots>
```

---

## 2. Work Package Lifecycle & Rejection Loop

### Forward Execution State Machine

```text
BACKLOG
   ↓
READY (dependencies satisfied, file ownership locked, brief issued)
   ↓
IN PROGRESS
   ↓
CODE REVIEW (independent diff inspection)
   ↓
ARCHITECTURE REVIEW (boundaries, contracts, KISS/YAGNI)
   ↓
SECURITY REVIEW (where applicable — veto authority)
   ↓
QA VERIFICATION (automated + real integration/E2E)
   ↓
PRODUCT ACCEPTANCE (where applicable — Product Lead & UX)
   ↓
DONE (accepted by Receiving Dept + PM + Release Assurance)
```

### Mandatory Failure / Rejection Loop

```text
REJECTED (with actionable findings & evidence)
   ↓
RETURNED TO RESPONSIBLE OWNER
   ↓
ROOT-CAUSE REMEDIATION (plus sibling-defect check)
   ↓
INDEPENDENT RE-REVIEW (fresh verification of fix)
   ↓
REGRESSION VERIFICATION (confirm no collateral breakage)
```

**Non-Negotiable Rule:** No implementation agent may declare its own Work Package `DONE`.

---

## 3. Dependency-Aware Parallel Execution DAG

Before launching concurrent work, map the actual critical path, independent streams, Backend–Frontend API/DTO contracts, DB migration sequence, and test dependencies:

```text
[1] Discovery & Business/Requirements Analysis (@discovery-*, @product-lead)
                          │
                          ▼
[2] Architecture & API/DTO/Schema Contract Design (@chief-architect, @backend-lead, @frontend-lead)
                          │
            ┌─────────────┴─────────────┐
            ▼                           ▼
[3A] Backend Engineering        [3B] Frontend / Mobile Engineering
  (Domain -> App -> Infra/DB)     (Contracts/Services -> Repos -> VM -> Views/Locales)
            │                           │
            ▼                           ▼
[4A] Independent BE Review      [4B] Independent FE Review
  (@rev-be-arch, @rev-biz-logic)  (@rev-fe-arch, @rev-code-qual)
            │                           │
            └─────────────┬─────────────┘
                          ▼
[5] Integration & Concurrency QA (@qa-lead, @qa-integration, @qa-db-concur)
                          │
                          ▼
[6] Independent Security Review (@security-lead, @sec-*)   [Parallel when ready]
                          │
                          ▼
[7] Live UI/UX & Playwright Visual Verification (@ux-lead, @qa-pw-visual)
                          │
                          ▼
[8] Product Acceptance & Fresh-Eyes Final Review (@product-lead, @final-reviewer)
                          │
                          ▼
[9] Release Assurance & Consolidated Evidence Package (@release-ready, @evidence-spec, @program-manager)
```

- **Safe Parallelism:** Independent workstreams proceed without artificial waits; dependent downstream work waits until upstream contracts or schemas are stable and accepted.
- **No Fake Parallelism:** Never parallelize edits that collide on the same files or unstable contracts just to keep agents busy.

---

## 4. Repository Safety & Concurrent Engineering Protocol

### Workspace Isolation Matrix

| Role / Activity | `workspace` Setting | Rationale |
|---|---|---|
| Discovery, Reviewers, Security Auditors, UX Evaluators, Release Auditors | `inherit` | Read-only inspection of current workspace state |
| Concurrent Authors (Backend, Frontend, Mobile, Docs, Tooling) | `share` (or `branch`) | Isolated working copy prevents file collisions & partial builds |
| Integration Lead / Coordinator merging landed branches | `inherit` | Sequential, verified integration into main working tree |

**Landing Rule:** Before calling `swarm(action: "kill")` on any `share` or `branch` worker, land/merge its verified changes into the coordinator working copy and re-verify compilation/tests. Killing a worker permanently deletes its isolated workspace.

### High-Contention Shared-File Ownership Table

Assign a single **Accountable Integration Owner** before any agent modifies these shared surfaces:

| Shared Surface | Integration Owner | Rule |
|---|---|---|
| EF Core Migrations & `ModelSnapshot` | `backend-db` | Strictly sequential migration generation per module; verify 3-DB parity (`SqlServer`, `PostgreSql`, `Oracle`) |
| `SCRIPE-Frontend/src/modules/*/di.ts` & `index.ts` | `frontend-lead` | One writer at a time or post-merge integration step |
| `@core/ui/*` & Nexus design tokens | `fe-design-sys` | Changes require `ux-lead` + `rev-fe-arch` review |
| Cross-module `Contracts` & shared DTOs | `chief-architect` | Freeze contract before parallel BE/FE implementation |
| Security middleware, PBAC, `EditionSeeder` | `security-lead` / `backend-infra` | Requires Security Department sign-off |
| `package.json`, `.csproj`, `Directory.Packages.props` | `devops-eng` / Tech Lead | Never add unvetted dependencies concurrently |
| Bilingual locale root registries | `fe-state-eng` | Verify 100% EN/AR parity via `scripe validate-locales` |

### Prohibited Operations (Without Explicit User Authorization)
- Destructive Git commands (`reset --hard`, `push --force`, `clean -fd` on user work, unauthorized branch merges).
- Destructive database commands (`scripe db reset`, `scripe db reseed`, `scripe db outbox purge`, `scripe crypto revoke`, `scripe remove-module`).
- Unrequested external deployments or modifications outside the approved scope.

---

## 5. Mandatory 16-Field Department Handoff Contract

Every meaningful handoff from one department or engineer to a receiving department MUST include:

```text
Work Package ID:        WP-XXX
Department:             <Sending Department>
Responsible Engineer:   @<sender>
Receiving Department:   <Receiving Department / @receiver>
Objective:              <What was built or verified>
Dependencies:           <Upstream WPs and status>
Implementation Summary: <Concise factual summary tagged VERIFIED FACT / IMPLEMENTED CHANGE>
Files Changed:          <Exact file paths modified/created>
Contract Changes:       <API, DTO, schema, event, or PBAC changes, or "None">
Business Impact:        <How business rules / user workflows behave>
Security Considerations:<Auth, tenant isolation, validation, redaction, or "None">
Test Results:           <Exact commands run, pass/fail counts — no unrun claims>
Verification Evidence:  <Logs, arch-check output, screenshot paths, exit codes>
Known Risks:            <Open risks, assumptions, or environment caveats>
Requested Review:       <Exact review/QA action requested>
Current Status:         <e.g., CODE REVIEW | QA VERIFICATION | REJECTED>
```

### Receiving Department Decision Protocol

The receiving department MUST respond explicitly with one of four verdicts:
1. **ACCEPT:** All criteria met; transition WP to next workflow state.
2. **REJECT:** Return to Responsible Owner with numbered findings, exact file/line references, reproduction steps, and required remediation.
3. **REQUEST CLARIFICATION / EVIDENCE:** Hold transition until missing verification output or justification is supplied.
4. **ESCALATE:** Route unresolved architectural, product, or cross-department conflicts to `@chief-architect`, `@product-lead`, `@program-manager`, and `@exec-orchestrator`.
