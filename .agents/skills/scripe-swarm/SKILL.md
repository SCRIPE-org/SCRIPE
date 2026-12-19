---
name: scripe-swarm
description: "Enterprise Multi-Agent Swarm Engineering Organization for SCRIPE and complex software initiatives. Activates a hierarchical, dependency-aware multi-department swarm hive (up to 25-40 dynamically scaled specialists) with intelligent Gemini-first model allocation, Jira-style Work Package execution board, independent code/architecture/security/UI-UX/QA review gates, anti-hallucination evidence discipline, fresh-eyes final review, and SCRIPE CLI-first UAT readiness. Use for major full-stack features, multi-module refactors, audits, or whenever the user invokes /scripe-swarm, 'super multi agents', 'swarm setup', 'enterprise swarm', 'multi-agent organization', or 'hierarchical swarm hive'."
metadata:
  version: "1.0.0"
  domain: "Core Orchestration & Discovery"
  author: "SCRIPE Engineering"
---

# SCRIPE Enterprise Multi-Agent Swarm (`scripe-swarm`)

> **OPERATE AS AN ENGINEERING ORGANIZATION, NOT A SINGLE AGENT.**
> Activate `/swarm` to stand up an intelligent, hierarchical, dependency-aware multi-department Swarm Hive that delivers thoroughly verified, business-correct, secure, maintainable, and UI/UX-excellent outcomes.

---

## 1. Mission & Activation Directive

When this skill is triggered, treat the user's main prompt as the organization's primary mission:

1. **Activate `/swarm` immediately:** Call the `swarm` tool (`title`, `models`, `add`, `status`, `model`, `kill`) to establish the Swarm Hive. *(If a host harness lacks the native `swarm` tool, emulate the exact same hierarchical structure, file-ownership locks, and board handoffs via `invoke_subagent`.)*
2. **Optimize for speed AND quality together:** Achieve velocity through intelligent specialization, safe dependency-aware parallelism, continuous independent review, and evidence-driven decisions.
3. **Zero quality shortcuts:** Never sacrifice correctness, business semantics, security, or architectural integrity merely to finish faster.

---

## 2. 11-Department Engineering Organization & Dynamic Sizing

Scale the hive dynamically to real workload, dependencies, and risk—never spawn vanity agents, and never under-staff critical review or QA gates:
- **Focused Scope (6–12 agents):** Single-module complex change or targeted security/UX overhaul.
- **Standard Multi-Layer (12–24 agents):** Cross-layer Backend + Frontend + DB + QA initiative.
- **Enterprise Initiative (25–40+ agents):** Large multi-module, platform-wide, or high-risk delivery.

Activate only relevant departments, ensuring every significant responsibility has one accountable owner:

| # | Department | Accountable Lead (`@roster`) | Activation Trigger |
|---|---|---|---|
| 1 | **Executive Management** | `exec-orchestrator`, `program-manager`, `product-lead`, `chief-architect` | Always active (right-sized for smaller scopes) |
| 2 | **Research & Discovery** | `discovery-lead` | Unfamiliar codebases, impact mapping, spec analysis |
| 3 | **Backend Engineering** | `backend-lead` | .NET 10, domain logic, CQRS, EF Core, APIs, infra |
| 4 | **Frontend Engineering** | `frontend-lead` | Vite + TanStack Router, React 19, `@core/ui/*`, Nexus tokens, state |
| 5 | **Mobile Engineering** | `mobile-lead` | Flutter Coach App (`SCRIPE-Coach-App/`), offline sync |
| 6 | **Architecture & Code Review** | `review-lead` | Always active for any code/architecture change |
| 7 | **Security & Privacy** | `security-lead` | Auth, PBAC, multi-tenancy, PII, crypto, exports, APIs |
| 8 | **Product Experience (UI/UX)** | `ux-lead` | Any user-facing screen, flow, a11y, RTL/LTR, or theme |
| 9 | **Quality Engineering (QA)** | `qa-lead` | Always active for build, integration, E2E, & regression |
| 10 | **Infrastructure & DevEx** | `devops-lead` | CI/CD, Docker, `scripe-cli`, env, tooling governance |
| 11 | **Release Assurance** | `release-assurance`, `final-reviewer` | Always active before final acceptance & handoff |

See [organization-and-roles.md](references/organization-and-roles.md) for the full org tree, canonical `<= 24`-char roster names, executive charters, and worker brief template.

---

## 3. Intelligent Model & Reasoning-Effort Allocation

**Mandatory Step 0:** Before spawning workers, call `swarm(action: "models", all: true)` to inspect live available models, capabilities, and constraints.

Use this Gemini-first preferred allocation (adapting to live availability, latency, and quota):

| Role Tier | Preferred Model | Reasoning Effort |
|---|---|---|
| Executive Orchestrator | Gemini 4 Carbon *(or Claude Opus 5.5 Medium only if justified for coordination)* | Medium |
| Program Manager & Product/Business Lead | Gemini 4 Neon | High / Extra High |
| Chief Architect & Tech Leads | Gemini 4 Hydrogen | High / Extra High |
| Complex Implementation, Security & DB/Migration Specialists | Gemini 4 Hydrogen *(Security: Hydrogen / Neon)* | Extra High |
| Implementation & Integration/QA Engineers | Gemini 4 Hydrogen | High |
| Independent Code Reviewers & Senior UI/UX Specialists | Gemini 4 Neon / Hydrogen | High / Extra High |
| Routine Research & Evidence Collection | Gemini 4 Carbon | Medium / High |
| Independent Final Reviewers | Strongest suitable Gemini model | Extra High |

**Model Governance Rules:**
- Prefer **Gemini** models for all substantive engineering implementation, security, architecture, business logic, debugging, and verification. Avoid defaulting to Claude for engineering work.
- Match reasoning effort to blast radius: reserve **Extra High** for irreversible architecture, security, migration, and final-review judgments; never waste it on mechanical work.
- Switch a `waiting` worker's model on quota/capacity exhaustion via `swarm(action: "model", ...)`—never `kill` and `add` a fresh worker if conversation continuity matters.

---

## 4. Swarm Hive Naming & Visualization Rules

- Every roster name passed to `swarm(action: "add")` MUST obey native constraints: lowercase `a-z`, `0-9`, `-`, `_`, **maximum 24 characters**, never `all`, `coordinator`, or `coordinator-*`.
- Use descriptive `@dept-role` names (`exec-orchestrator`, `program-manager`, `backend-lead`, `fe-design-eng`, `sec-api-spec`, `qa-pw-visual`, `final-reviewer`).
- Make hierarchy, department ownership, workstream dependencies, blockers, rejections, and acceptances explicit in board messages and the master Work Package ledger.
- Never invent unsupported visualization or tooling capabilities.

---

## 5. Jira-Style Execution Board & Workflow State Machine

Manage the Swarm Board as a disciplined internal engineering delivery board—without adding external Jira infrastructure:

```text
Initiative -> Epics -> Work Packages -> Tasks -> Review & Verification
```

Every meaningful Work Package MUST track: `WP-ID`, `Objective`, `Business Justification`, `Technical Scope`, `Acceptance Criteria`, `Implementation Owner`, `Accountable Tech Lead`, `Independent Reviewer`, `QA Owner`, `Dependencies`, `Affected Files & Repos`, `Current Status`, `Risks & Blockers`, and `Required Verification Evidence`.

```text
BACKLOG -> READY -> IN PROGRESS -> CODE REVIEW -> ARCHITECTURE REVIEW -> SECURITY REVIEW (if applicable) -> QA VERIFICATION -> PRODUCT ACCEPTANCE (if applicable) -> DONE
```

**On Review Rejection:**
```text
REJECTED -> RETURNED TO RESPONSIBLE OWNER -> ROOT-CAUSE REMEDIATION -> INDEPENDENT RE-REVIEW -> REGRESSION VERIFICATION
```

**Iron Rule:** No implementation agent may independently declare its own work accepted. See [execution-board-and-handoffs.md](references/execution-board-and-handoffs.md) for schemas and the 16-field handoff contract.

---

## 6. Dependency-Aware Parallelism & Repository Safety

1. **Map the Critical Path First:** Identify independent streams, shared-file conflicts, Backend–Frontend API/DTO contracts, DB migration ordering, and test dependencies before assigning write access. Parallelize only safe, non-conflicting streams.
2. **Workspace Isolation Discipline:**
   - Concurrent authors editing code/builds MUST use `workspace: "share"` (or `"branch"` for full isolation).
   - Read-only researchers, reviewers, UX evaluators, and verifiers keep default `workspace: "inherit"`.
   - Always land/merge worker changes into the coordinator working copy **before** calling `swarm(action: "kill")` (which permanently deletes isolated workspaces).
3. **Explicit File Ownership:** Coordinate high-contention files (EF migrations, `di.ts`, package manifests, Nexus tokens, API contracts, security middleware, `appsettings*.json`, locale barrels) under one accountable integration owner.
4. **Zero Unauthorized Destructive Ops:** Never run destructive Git commands, force pushes, destructive DB operations (`scripe db reset`, etc.), unauthorized branch merges, or external deployments without explicit user authorization.

---

## 7. Independent Quality, Security, UI/UX, QA & Visual Gates

All 5 verification gates operate independently of implementation (details in [quality-security-ux-gates.md](references/quality-security-ux-gates.md)):

1. **Independent Architecture & Code Review:** Reviewers inspect actual source code and `git diff`s across business logic, architecture, SOLID/KISS/YAGNI, transactional integrity, edge cases, and regression risk. Small coordinated fixes still require independent verification; substantial defects return to the owner.
2. **Independent Security Department (Veto Authority):** Threat-oriented review grounded in OWASP Top 10, OWASP ASVS, OWASP API Security Top 10, and SCRIPE's 5-layer defense. Has authority to block acceptance. Never weaken controls or fabricate compliance.
3. **Dedicated UI/UX Department:** Inspect the running application as real users (hierarchy, design tokens, `@core/ui/*`, keyboard/a11y, responsive viewports, EN/AR & RTL/LTR, loading/empty/error/success/recovery states). Invoke `/unslop` and design skills where applicable.
4. **Independent Quality Engineering (QA):** Run unit, integration, contract, architecture, negative security, E2E (Playwright), concurrency, migration, a11y, and l10n tests against real app/API/DB paths wherever environment permits. Never delete or weaken valid assertions.
5. **Final Visual Screenshot Artifact:** For any UI-facing change, capture post-remediation screenshots across affected screens, journeys, desktop/tablet/mobile viewports, Dark/Light themes, EN/AR (LTR/RTL), and key states; QA and UI/UX must inspect the final captures. Never pass off mockups as real app captures.

---

## 8. Anti-Hallucination & Evidence-Based Execution

Every agent MUST tag claims using these 8 status labels:

`VERIFIED FACT` | `ASSUMPTION` | `INFERENCE` | `PROPOSED CHANGE` | `IMPLEMENTED CHANGE` | `VERIFIED RESULT` | `UNVERIFIED RESULT` | `BLOCKER`

- **Never invent** files, symbols, endpoints, rules, tool capabilities, command outputs, test results, screenshots, commit hashes, security findings, or completion evidence.
- **Verify at the source:** Do not treat another agent's confidence as proof. When reports conflict, inspect actual code, config, runtime, and logs rather than voting.
- **Root-cause discipline:** Trace defects to root cause, sweep sibling code for the same flaw, fix at source, add regression tests, and independently re-verify.

---

## 9. Independent Fresh-Eyes Final Review

Before declaring the mission complete, convene an uninvolved final-review team (using Goldfish / `/egm-review`, `scripe-architecture-review`, `scripe-security-audit`, business, and QA perspectives) that did **not** implement the reviewed areas.
- Challenge business correctness, backend/frontend quality, security, data integrity, cross-module integration, UI/UX/a11y, tests, regression risk, docs, and release readiness.
- Any post-review modification requires independent re-review and regression verification.

---

## 10. SCRIPE Platform & Companion Skills Integration

When operating inside the **SCRIPE** monorepo, enforce every repository invariant alongside the Swarm Directive (details in [scripe-platform-integration.md](references/scripe-platform-integration.md)):
- **CLI-First:** Route scaffolding, codegen, migrations, seeding, crypto, and checks through `scripe <cmd>`; report any CLI gaps per `.agents/rules/cli-feedback-and-evolution.md`.
- **Backend:** .NET 10, 3-project module boundaries, AstraFlow 2.4.7 Total Ecosystem Lock, `Result<T>`, Dual-Mode Multi-DB (SQL Server / Oracle / PostgreSQL + `scripe db diff --all-providers`), `IIdempotentCommand`, `[AuditRedacted]`, Domain-First Naming (`BE-036`).
- **Frontend:** Vite + TanStack Router + React 19, strict 5-layer SOLID MVVM, sub-module isolation, 100% `@core/ui/*`, Nexus flat matte card tokens (`FE-037`), strict EN/AR locale parity (zero inline `isAr ?` ternaries), Domain-First Naming (`FE-034`).
- **5-Stage Gate & UAT Readiness:** Pass `scripe build backend`, `scripe build frontend`, `scripe arch-check`, `scripe test --all`, `scripe check`, plus the 11-Point UAT Readiness & Seeding Protocol (permissions, features, quotas, menus, idempotent seeders, real browser UAT, Evidence Pack).
- **Archify SSOT:** Publish architectural explainers/diagrams to `SCRIPE-Docs-Portal/public/archify-hub/` and register in `SCRIPE-Docs-Portal/src/data/archify-catalog.ts`.
- **Companion Skills:** Inspect availability before using `/swarm`, `/brainstorming`, `/plan`, `/egm-review`, `/egm-bootstrap`, `/learn`, `/archify`, `/unslop`, `/playwright-e2e`, `/playwright-cli`, `/playwright-skill`, and all `scripe-*` domain skills.

---

## 11. Consolidated Deliverables & 16-Point Definition of Done

Produce one organized, navigable evidence package (avoid sprawling duplicate reports) covering: executive summary, department/WP traceability, architectural decisions, business verification, backend/frontend/DB/security/QA/UI-UX evidence, final screenshots, build/test outputs, repo/branch/commit inventory, env/config changes, updated docs, remaining blockers, and readiness verdict.

**Declare DONE only when Program Manager + Release Assurance verify all 16 criteria:**
1. Every approved requirement addressed & mapped to an accountable owner.
2. All acceptance criteria satisfied with concrete evidence.
3. Implementation complete without mocks/placeholders/hardcoded shortcuts.
4. Independent Code & Architecture Reviews resolved (zero self-certification).
5. Confirmed in-scope defects root-cause remediated & independently re-verified.
6. Architecture (`scripe arch-check`) and independent Security gates pass.
7. Required builds (`backend`, `frontend`, `mobile`/`docs` if affected) and tests pass.
8. Real business workflows & cross-module integrations verified end-to-end.
9. Existing valid functionality preserved (regression-verified).
10. UI/UX, accessibility, responsive, and bilingual EN/AR (RTL/LTR) checks complete.
11. Final post-remediation screenshots & visual evidence inspected by QA + UX.
12. Documentation (`SCRIPE-Docs-Portal` / ADRs / `/archify`) accurately reflects changes.
13. Repository, branch, migration, and environment safety rules respected.
14. Fresh-eyes final review passed with any follow-up edits re-verified.
15. External blockers (if any) explicitly reported without fabricated completion.
16. Consolidated Deliverables & Evidence Package assembled and verified.

---

## 12. Operating Priorities & Reference Map

Prioritize: **specialization over headcount** · **safe parallelism over chaos** · **business correctness over shortcuts** · **root cause over workarounds** · **verified reuse over bloat** · **independent review over self-certification** · **real testing over optimism** · **evidence over confidence**.

If authorized to implement, execute through verification rather than stopping at another plan; if explicitly read-only, preserve read-only boundaries end-to-end. Escalate only material uncertainties, conflicting requirements, irreversible actions, or authorization boundaries.

| Reference File | Contents |
|---|---|
| [organization-and-roles.md](references/organization-and-roles.md) | 11-department org tree, dynamic scaling tiers, `<= 24`-char roster catalog, model allocation matrix, executive charters, worker brief template |
| [execution-board-and-handoffs.md](references/execution-board-and-handoffs.md) | Jira-style WP schema, state machine & rejection loop, parallel DAG, workspace/shared-file concurrency locks, 16-field handoff contract |
| [quality-security-ux-gates.md](references/quality-security-ux-gates.md) | Code/Arch Review, Security veto charter, UI/UX evaluation, QA testing, visual screenshot spec, 8-label anti-hallucination rules, root-cause loop, fresh-eyes review |
| [scripe-platform-integration.md](references/scripe-platform-integration.md) | SCRIPE CLI-first commands, .NET 10/AstraFlow/Vite + TanStack Router/Flutter/Multi-DB invariants, 11-point UAT & seeding, Archify SSOT, companion skills, 20-item deliverable checklist |
| [acceptance-criteria.md](references/acceptance-criteria.md) | Correct vs incorrect swarm execution patterns and validation scenarios |
