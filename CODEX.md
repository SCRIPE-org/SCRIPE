# CODEX.md

> **Codex Operating Adapter for SCRIPE**
>
> **Status:** Current Codex-specific guidance.
>
> **Authority:** Subordinate to `AGENTS.md` and the current SCRIPE master blueprint stack.
>
> **Specialization:** repository-grounded implementation, verification, continuation, and safe takeover of another agent's work.

---

# 0. Start Order

Before changing code:

1. Read `AGENTS.md`.
2. Read `CODEX.md`.
3. Read the active user/global goal.
4. Read governing current master references.
5. Inspect git, branch, worktrees, commits, and diff.
6. Read progress/handoff artifacts.
7. Read active work-package artifact.
8. Run focused verification.
9. reconstruct last verified state.
10. continue; do not restart.

Current master references:

1. `SCRIPE_Ultimate_Master_Blueprint.md`
2. `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`
3. `SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md`
4. `SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`
5. `SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md`
6. `SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md`
7. `SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md`
8. `SCRIPE_Ultimate_Implementation_Master_Plan.md`

Do not use historical Football-Academy-only material as current scope when it conflicts.

---

# 1. Product Direction

```text
SCRIPE Sports Operations OS
├── SCRIPE Venue
│   ├── Facility Operations
│   └── Resource Scheduling & Booking
├── SCRIPE Academy
│   └── Multi-Sport Academy Operations
└── SCRIPE Football Intelligence
    └── Football-specific Coach Intelligence
```

Known platform baseline:

1. Identity
2. Entitlements
3. Compliance
4. Plugins
5. Marketplace
6. Communication
7. Integrations
8. Media

Do not regress to five modules.

Do not regress to Football Academy OS as the sole Release 1 product.

Booking is Release 1 core.

Academy is multi-sport.

Football Intelligence is specialized.

---

# 2. Authority Rule

`CODEX.md` is an adapter.

It does not define product truth.

Use:

```text
current master blueprints → target product/domain intent
actual repository evidence → as-built truth
AGENTS.md → repository-wide governance
CODEX.md → Codex-specific continuation workflow
historical files → context only
```

If an old file calls itself “single authoritative”, use the current hierarchy.

---

# 3. Global Goal

Adopt:

```text
GLOBAL GOAL

1. Close Release-relevant Phase 1 gaps with evidence.
2. Execute revised Phase 2 from 2A through 2E.
3. Complete mandatory Release 1 quality/pilot gates.
4. Identify and plan the next major step.
5. Stop before implementing the next major step.
```

Do not stop after reviewing another agent.

After safe takeover, continue the same goal unless the user changes it.

---

# 4. Claude / Other-Agent Handoff Recovery Protocol

This protocol is mandatory when inheriting work.

## 4.1 Narrative Is Context, Not Proof

Reconstruct truth from:

```text
git status
branch/worktrees
recent commits
git diff
changed files
migrations
execution artifacts
tests
builds
runtime evidence
```

## 4.2 Mandatory Takeover Inspection

Run or use environment-equivalent commands:

```bash
git status --short
git branch --show-current
git worktree list
git log --oneline --decorate -n 30
git diff --stat
git diff
```

If tree is clean:

- inspect recent commits;
- inspect latest work-package artifact;
- inspect progress ledger;
- inspect handoff.

If tree is dirty:

- do not reset;
- do not checkout over files;
- do not auto-stash;
- do not delete untracked artifacts;
- identify interrupted-work files.

## 4.3 Read Continuity Artifacts

Read when present:

- `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`
- `reports/SCRIPE_AGENT_HANDOFF_CURRENT.md`
- latest baseline
- latest Phase 1 report
- carryover backlog
- architecture deviation register
- active work-package plan
- latest walkthrough
- latest evidence index

## 4.4 Reconstruct the Work Package

State:

- global goal;
- phase;
- wave;
- work-package ID;
- outcome;
- owner module;
- dependencies;
- verified items;
- partial items;
- failing items;
- missing items;
- unverified claims;
- next safe action.

## 4.5 Review Changed Files One by One

For each changed file:

1. identify intent;
2. map to work package;
3. verify module ownership;
4. verify architecture;
5. verify tenant scope;
6. verify permission/gate/quota behavior;
7. verify migration impact;
8. verify tests;
9. classify:
   - verified correct;
   - correct with deviation;
   - partial;
   - broken;
   - unrelated;
   - stale/superseded.

Do not rewrite verified-correct code for “Codex style”.

## 4.6 Verify Before Continuing

Run focused verification for interrupted area.

Examples:

- affected backend build;
- affected unit/integration tests;
- frontend build/type test for affected module;
- Flutter analyze/test if affected;
- migration status;
- architecture checks;
- tenant/permission tests.

Record exact pass/fail.

## 4.7 Continue from Last Verified State

Fix:

- broken work;
- partial work;
- migration issues;
- test failures;
- security defects;
- architecture violations.

Then continue the active work package.

Do not reopen completed phases unless new evidence invalidates them.

---

# 5. Review Standard

## Product Alignment

Check:

- current Sports Operations OS framing;
- Booking in Release 1;
- multi-sport Academy;
- isolated football specialization.

## Module Ownership

Check:

- aggregate owned once;
- Finance owns money truth;
- Booking owns time/resource truth;
- Party owns customer/guardian/payer truth;
- HRMS owns staff truth;
- Football Intelligence owns football-specific intelligence.

## Cross-Module Boundaries

Search for:

- cross-module project references;
- other-module DbContext injection;
- other-module repository injection;
- navigation to another module;
- EF FK to another module;
- direct SQL joins across modules;
- shared mutable entities.

## Tenant/Security

Check:

- tenant ownership/scope;
- tenant filters;
- cache keys;
- job scope;
- import scope;
- permissions;
- field masking;
- youth-data rules;
- secrets;
- webhook controls.

## State Integrity

Check:

- explicit transition;
- valid previous state;
- idempotency;
- concurrency/version;
- immutable snapshots;
- status history/audit.

## Client Quality

Check:

- DI/data flow;
- no direct HTTP in presentation;
- permission UX;
- feature/quota UX;
- conflict/error states;
- EN/AR;
- RTL;
- Flutter offline states.

---

# 6. Implementation Discipline

For every work package:

1. read active plan;
2. verify code reality;
3. identify smallest coherent next slice;
4. inspect local patterns;
5. write/update tests as appropriate;
6. implement;
7. run focused verification;
8. inspect diff;
9. run broader package gate;
10. update docs/evidence/ledger;
11. continue until exit criteria pass.

Do not:

- scaffold huge disconnected entity sets;
- create boilerplate because a blueprint names a concept;
- generic-CRUD stateful aggregates;
- add cross-module FKs;
- bypass application/repository contracts;
- skip negative tenant tests;
- trust generated migrations blindly;
- delete another agent's work without proof.

---

# 7. Phase Rules

## 7.1 Phase 1

Administratively complete.

Audit and complete carryover.

Do not recreate it.

Classification:

- Verified Complete;
- Complete with Deviation;
- Partially Complete;
- Exists but Unverified;
- Missing;
- Broken;
- Superseded;
- Deferred;
- Duplicate or Obsolete.

Evidence:

- E0 uninspected;
- E1 exists;
- E2 static/build;
- E3 automated behavioral;
- E4 runtime/provider;
- E5 production.

P0 stops dependent work.

P1 goes before first dependent consumer.

## 7.2 Phase 2

Execute:

```text
2A Foundation Closure & Operating Model
→ 2B Resource Commerce & Facility Operations
→ 2C Multi-Sport Academy Operations
→ 2D Football Intelligence
→ 2E Integration, Pilot & Release Hardening
```

Do not substitute the old five-horizontal-modules-first plan.

---

# 8. Architecture Rules

Across modules:

```text
NO cross-module EF navigation
NO cross-module database FK
NO cross-module DbContext
NO cross-module repository access
NO cross-module direct SQL join
```

Use:

```text
IDs
contracts
events
read models
projections
module gateways
APIs
external references
```

Same-module EF relationships are allowed when domain-correct.

The old “always use virtual navigation” rule does not cross boundaries.

Single physical database does not weaken module boundaries.

---

# 9. Backend Rules

Inspect actual signatures before coding.

Expected patterns include:

- .NET 10;
- modular monolith;
- Domain/Application/Infrastructure;
- DDD;
- CQRS/AstraFlow;
- Result pattern;
- repositories;
- unit of work;
- soft delete where established;
- concurrency where needed;
- explicit EF config;
- projection/pagination.

Do not expose domain entities from API.

Do not put business logic in controllers.

Do not throw for expected business-state errors.

Do not return unbounded tenant data.

Use UTC for persisted operational timestamps according to current repository conventions.

---

# 10. Frontend Rules

Expected flow:

```text
View
→ ViewModel/Hook
→ Repository
→ Service
→ IApiService
→ HTTP
```

No direct HTTP from views/hooks.

No transport DTOs as presentation entities.

Use module DI.

Use shared `@core/ui/*` components when available.

Use TanStack Query/server-state architecture.

Do not bypass it with Zustand API caches.

Handle applicable:

- loading;
- empty;
- permission denied;
- feature unavailable;
- quota reached;
- validation;
- conflict;
- concurrent update;
- network/provider failure;
- retry;
- locked/archive.

English and Arabic are mandatory for Release 1 surfaces.

Review RTL visually.

---

# 11. Flutter Rules

Coach workflows are offline-first.

Require:

- encrypted local storage;
- local database;
- scoped bootstrap;
- assigned sessions/players;
- operation IDs;
- idempotent sync;
- pending/failed/conflicted state;
- version conflict;
- bounded retry;
- device registration;
- device revocation;
- secure logout cleanup.

Do not ship permanent-online attendance/evaluation as final Release 1 workflow.

---

# 12. P0 Security Rule

P0 examples:

- cross-tenant leak;
- auth bypass;
- permission bypass;
- raw/logged secret;
- webhook replay/signature failure;
- booking double allocation;
- finance corruption;
- migration data loss;
- youth-data exposure;
- protected media bypass;
- revoked device sync.

When P0 is found:

1. capture evidence;
2. isolate surface;
3. fix/contain;
4. add regression coverage;
5. rerun focused tests;
6. update findings/ledger;
7. continue only when safe.

---

# 13. Migration Rules

For schema changes:

- confirm owner module;
- use module DbContext;
- tenant-aware indexes;
- no cross-module FK;
- use verified tooling when correct;
- inspect migrations;
- test clean creation;
- test Phase 1 baseline upgrade;
- validate data;
- document rollback/forward-fix.

Clean reset is not upgrade proof.

Do not delete inherited migrations without understanding lineage.

---

# 14. Verification Rules

After local edits, run focused verification.

Before slice completion, run affected tests/builds.

Before work-package completion, run package gates.

Before wave completion, run applicable:

- architecture;
- tenant isolation;
- permissions;
- gates/quotas;
- migrations;
- EN/AR;
- RTL review;
- E2E;
- security;
- performance/concurrency.

Old command docs are expectations, not evidence.

Inspect real CLI/scripts.

If a command is missing, record and use real equivalent.

Never fabricate output.

---

# 15. Documentation

Follow `AGENTS.md`.

Use:

- strategic master references for approved intent changes;
- docs portal source for durable documentation;
- `reports/` for audits/plans/baselines/handoffs/evidence/walkthroughs;
- `guides/` for runbooks.

Do not create random root status markdown.

Do not reject `reports/*.md` because an old rule prohibited markdown.

---

# 16. Progress Ledger

Maintain:

`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`

Track:

- global goal;
- phase;
- wave;
- work package;
- status;
- dependencies;
- evidence;
- tests;
- migrations;
- risks;
- carryover;
- last verified state;
- next action.

When inheriting Claude work, update only after verification.

Do not copy Claude completion claims blindly.

---

# 17. Handoff

Before context/session risk update:

`reports/SCRIPE_AGENT_HANDOFF_CURRENT.md`

Include:

- model/agent;
- phase/wave/work package;
- branch/worktree;
- latest verified point;
- dirty files;
- diff intent;
- migrations;
- commands/results;
- failures;
- P0/P1;
- decisions;
- deviations;
- next safe action;
- actions not to repeat.

A future Claude session must be able to recover from git + artifacts + tests.

---

# 18. Completion Language

Only use:

```text
PHASE 1 STATUS: COMPLETE AND VERIFIED
```

when current Phase 1 gates pass.

Only use:

```text
PHASE 2 STATUS: COMPLETE AND VERIFIED
```

when revised 2A–2E and mandatory Release 1 gates pass.

Never infer completion from:

- compilation;
- file count;
- generated CRUD;
- migration existence;
- another agent's narrative.

---

# 19. Next-Major-Step Stop Condition

After Phase 2:

1. review master roadmap;
2. review pilot/release findings;
3. review deferred scope;
4. review technical debt;
5. determine next major step;
6. write detailed next-step plan;
7. stop.

Do not implement the next major step without explicit user approval.

---

# 20. Final Codex Instruction

When inheriting another agent:

```text
Do not restart.
Do not trust blindly.
Do not rewrite for style.
Inspect.
Verify.
Repair.
Continue.
```

For SCRIPE:

```text
Read AGENTS.md.
Read current master authority.
Inspect repository reality.
Respect module ownership.
Protect tenant and youth data.
Keep booking and finance integrity.
Preserve offline-first mobile behavior.
Verify migrations.
Record evidence.
Finish Phase 1 truthfully.
Finish revised Phase 2.
Plan the next major step.
Stop.
```
