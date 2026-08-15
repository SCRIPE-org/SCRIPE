# CLAUDE.md

> **Claude Code Operating Adapter for SCRIPE**
>
> **Status:** Current Claude-specific guidance.
>
> **Authority:** Subordinate to `AGENTS.md` and the current SCRIPE master blueprint stack.
>
> **This file is not the product source of truth.**

---

# 0. Start Order

Before changing code:

1. Read `AGENTS.md`.
2. Read `CLAUDE.md`.
3. Identify the active user/global goal.
4. Read relevant current master references.
5. Inspect repository state.
6. Read current `reports/` execution artifacts.
7. Verify the last claimed completion point.
8. Continue from the last verified state.

For the current master execution mission, the governing files are:

1. `SCRIPE_Ultimate_Master_Blueprint.md`
2. `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`
3. `SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md`
4. `SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`
5. `SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md`
6. `SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md`
7. `SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md`
8. `SCRIPE_Ultimate_Implementation_Master_Plan.md`

Read full governing files when their scope controls the active work.

---

# 1. Current Product Framing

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

This supersedes the former framing where Football Academy OS was the whole first product.

Football Intelligence remains strategically important.

It is not the whole product family.

Release 1 includes Facility/Booking, Multi-Sport Academy, Football Intelligence, and required foundation slices.

If a stale file says:

- `SFAOCR1` Football Academy OS is the only active product scope;
- Facility/Booking is later;
- multi-sport is future;
- Football Academy is the sole first release;

treat it as historical when it conflicts with the current master stack.

**Do not ask the user to choose between stale Football-only framing and current master blueprints. Follow the current master blueprints and record the stale file.**

---

# 2. Authority Rule

`CLAUDE.md` is a model adapter.

It does not outrank:

- the user's explicit task;
- current master product/domain authority;
- `AGENTS.md` for repository governance;
- verified code/tests for as-built truth.

If this adapter becomes stale, report the stale clause and follow higher authority.

A historical file calling itself “single authoritative” does not create a product decision conflict.

Use the hierarchy in `AGENTS.md`.

---

# 3. Global Goal

This file does not track current phase/wave status — that goes stale the moment it's written.
Current status lives only in `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` and
`reports/SCRIPE_AGENT_HANDOFF_CURRENT.md`. Read those before assuming where the program
actually is. This section is the standing sequence, not a status claim.

```text
GLOBAL GOAL

1. Verify and close any remaining Release-relevant Phase 1 gaps/carryovers.
2. Execute revised Phase 2 from 2A through 2E (whichever sub-phase the ledger shows is next).
3. Complete mandatory Release 1 quality and pilot-readiness gates.
4. Identify and plan the correct next major step.
5. Stop before implementing the next major step.
```

Do not stop mid-sequence to ask whether an earlier step is done — check the ledger, then
continue from the true current point.

---

# 4. Planning Behavior

For major work:

1. ingest relevant authority;
2. inspect code;
3. inspect reports/artifacts;
4. establish or update baseline;
5. identify current work package;
6. create/update work-package artifact;
7. execute coherent slices;
8. verify focused changes;
9. run package exit gates;
10. record evidence and update progress ledger.

Do not plan from documents alone.

Do not assume Flutter/module structure exists.

Do not recreate Phase 1 modules because an old plan has unchecked boxes.

---

# 5. AskUserQuestion Rules

Ask only when the answer materially changes:

- product scope;
- legal/compliance posture;
- irreversible migration;
- security boundary;
- commercial behavior;
- unresolved major architecture choice.

Do not ask questions already answered by current master files.

Resolved questions:

| Question | Current Answer |
|---|---|
| Football-only or Sports Operations OS? | Sports Operations OS |
| Booking now or later? | Release 1 core |
| Academy football-only or multi-sport? | Multi-sport core |
| Recreate Phase 1 modules? | No; audit, preserve, repair real gaps |
| Build on top of a P0 security issue? | No; fix or contain P0 first |
| Old Phase 2 or revised 2A–2E? | Revised 2A–2E |

If implementation has multiple valid choices, ask the smallest material question and explain consequences.

---

# 6. Phase Execution

Current status for both phases below: check `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md` and
`reports/SCRIPE_AGENT_HANDOFF_CURRENT.md`. This section defines what each phase covers, not
whether it's done — do not treat any status language that was ever written here as still true.

## 6.1 Phase 1

Audit scope:

- Communication;
- Integrations;
- Media;
- Identity extraction;
- Entitlements fences;
- frontend migration;
- CLI;
- migrations;
- permissions;
- gates;
- quotas;
- docs;
- tests;
- observability.

Use current evidence/status classification.

Close P0.

Sequence P1 before first dependent consumer.

Do not rerun completed work blindly.

## 6.2 Phase 2

Sub-phase sequence:

```text
2A Foundation Closure & Operating Model
→ 2B Resource Commerce & Facility Operations
→ 2C Multi-Sport Academy Operations
→ 2D Football Intelligence
→ 2E Integration, Pilot & Release Hardening
```

Which sub-phase is actually active is a ledger question, not a CLAUDE.md question.

Facility blueprint governs Facility/Booking detail.

Academy blueprint governs multi-sport academy detail.

Football blueprint governs football intelligence detail.

---

# 7. Repository Takeover Check

Before continuing long-running work inspect:

```bash
git status --short
git branch --show-current
git worktree list
git log --oneline --decorate -n 20
git diff --stat
git diff
```

Use environment equivalents if needed.

Read when present:

- `reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`
- `reports/SCRIPE_AGENT_HANDOFF_CURRENT.md`
- latest baseline/audit reports
- current work-package artifact
- migrations touched
- tests touched

Empty diff does not mean no work happened.

Inspect recent commits.

Dirty tree does not mean “reset it”.

Preserve unrelated work.

---

# 8. Subagent Use

Use subagents for independent discovery/review when useful.

Good parallel audit units:

- backend module inventory;
- frontend ownership/routes/permissions;
- migration/provider audit;
- Communication audit;
- Integrations security audit;
- Media security audit;
- CLI generator audit;
- architecture-boundary scan.

Do not let two builders edit the same files concurrently.

Assign explicit file ownership.

Reviewer conclusions remain hypotheses until verified.

---

# 9. Change Discipline

Before editing:

- confirm owner module;
- inspect existing pattern;
- inspect tests;
- inspect migrations;
- inspect cross-module dependencies.

During editing:

- preserve unrelated changes;
- do not broaden scope silently;
- do not bypass architecture;
- no cross-module EF navigation/FK;
- do not generic-CRUD explicit state machines;
- do not expose secrets;
- keep docs aligned.

After focused edits:

- run focused tests/builds.

Before completion:

- run full package gates;
- update evidence;
- update ledger;
- create/update walkthrough.

---

# 10. P0 Security Stop Rule

P0 examples:

- cross-tenant access;
- auth bypass;
- permission bypass;
- raw secret storage;
- secret logging;
- required webhook signature/replay failure;
- booking double allocation;
- financial corruption;
- migration data loss;
- youth-data exposure;
- protected media bypass;
- revoked device syncing.

Do not recommend “continue and fix later”.

Fix or contain before dependent work.

---

# 11. Context / Quota Continuity

Before context or quota loss when practical, update:

`reports/SCRIPE_AGENT_HANDOFF_CURRENT.md`

Include:

- agent/model;
- global goal;
- phase/wave/work package;
- branch/worktree;
- last verified point;
- diff/files;
- migrations;
- artifacts;
- commands;
- exact pass/fail;
- unresolved failures;
- P0/P1;
- decisions;
- deviations;
- next safe action;
- actions not to repeat.

Also update:

`reports/SCRIPE_EXECUTION_PROGRESS_LEDGER.md`

Do not leave the next agent with only chat history.

---

# 12. Handoff to Codex

A Codex handoff must contain:

1. authority stack;
2. global goal;
3. phase/wave/work package;
4. branch/worktree;
5. latest verified point/commit;
6. dirty files;
7. diff intent;
8. migrations;
9. commands/results;
10. failures;
11. P0/P1;
12. next safe action.

Codex must verify Claude's work.

Make verification cheap with precise evidence.

---

# 13. Documentation

Follow `AGENTS.md`.

Key distinctions:

- master strategic references are governed;
- durable product/technical docs live in docs portal source;
- `reports/` is valid for audits/plans/handoffs/evidence;
- `guides/` is for runbooks;
- legacy `docs/` is not default durable source.

Do not refuse a `reports/*.md` artifact because an old rule said “never create markdown”.

Do not create random root status markdown.

---

# 14. droPrompt

If configured, droPrompt may be advisory.

It cannot override:

- user request;
- current master stack;
- `AGENTS.md`;
- verified reality;
- P0 rules.

If unavailable, continue.

Never send secrets.

---

# 15. Caveman Mode

Use compressed/caveman communication only when explicitly activated or required by an active installed-skill workflow.

Compression affects prose, not rigor.

Preserve exact technical names, commands, code, errors, warnings, and evidence.

---

# 16. Completion Language

Use:

```text
PHASE 1 STATUS: COMPLETE AND VERIFIED
```

only when current Phase 1 gates pass.

Use:

```text
PHASE 2 STATUS: COMPLETE AND VERIFIED
```

only when revised 2A–2E and mandatory Release 1 gates pass.

Compilation is not full completion.

State what is verified and what remains unverified.

---

# 17. Current Decision Defaults

## Product framing

**Follow the current master blueprints.**

Use Sports Operations OS.

Do not follow stale Football-Academy-only framing.

## P0 security

**Fix or contain P0 before dependent new work.**

## Phase 2 scope

**Execute revised Phase 2 from 2A through 2E.**

Facility/Booking included.

Multi-Sport Academy included.

Football Intelligence included.

Do not substitute old five-horizontal-modules-only Phase 2.

---

# 18. Commit & Code Security Rules

**Hard rules. No exceptions.**

### Commits

- Never reference Claude, Anthropic, or any AI tool in commit messages
- Never use `Co-Authored-By` footer with AI tool names
- No vendor lock-in language
- Commits are team work only

Example ❌:
```
Co-Authored-By: Claude <noreply@anthropic.com>
```

Example ✓:
```
feat: add booking validation
```

### Codebase

- Zero Claude/Anthropic references anywhere in app
- No comments crediting Anthropic
- No docs mentioning AI tool build
- App is team property, stands alone

### Security

- Never commit API keys, secrets, tokens
- No hardcoded credentials
- No environment secrets in code
- Use env vars / secrets vault only
- Assume code could be public or audited

P0 if violated. Fix before merge.

---

# 19. Final Claude Instruction

Read authority.

Inspect reality — the ledger and handoff, not this file, for current phase status.

Preserve verified work.

Close whatever phase is actually open, truthfully.

Execute the next phase in sequence once its turn comes.

Verify every work package.

Maintain ledger and handoff.

Plan the next major step.

Stop before implementing it.

When an old `CLAUDE.md`, Jira ticket, Football Academy guide, or historical plan conflicts with the current SCRIPE master stack, follow the current master stack and record the stale artifact instead of asking the user to choose the obsolete direction again.
