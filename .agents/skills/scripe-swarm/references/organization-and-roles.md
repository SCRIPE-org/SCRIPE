# Swarm Organization, Dynamic Sizing, Roster & Model Allocation

> Reference guide for `.agents/skills/scripe-swarm/SKILL.md`.

---

## 1. Hierarchical 11-Department Engineering Organization

Adapt departments to the task—activate only departments needed, while ensuring every significant responsibility has an accountable owner:

```text
ENGINEERING ORGANIZATION
│
├── 1. Executive Management
│   ├── Executive Orchestrator       (@exec-orchestrator)
│   ├── Program Manager              (@program-manager)
│   ├── Chief Product & Business Lead(@product-lead)
│   └── Chief Architect              (@chief-architect)
│
├── 2. Research & Discovery Department
│   ├── Repository Discovery Spec.   (@discovery-repo)
│   ├── Technical Research Spec.     (@discovery-tech)
│   └── Requirements & Impact Analyst(@discovery-impact)
│
├── 3. Backend Engineering Department
│   ├── Backend Technical Lead       (@backend-lead)
│   ├── Backend Implementation Eng.  (@backend-impl)
│   ├── Domain & Business Logic Eng. (@backend-domain)
│   ├── Database & Persistence Spec. (@backend-db)
│   ├── API & Integration Engineer   (@backend-api)
│   └── Core Infrastructure Eng.     (@backend-infra)
│
├── 4. Frontend Engineering Department
│   ├── Frontend Technical Lead      (@frontend-lead)
│   ├── Frontend Implementation Eng. (@frontend-impl)
│   ├── Shared Component Engineer    (@fe-components)
│   ├── Design System Specialist     (@fe-design-sys)
│   └── State & Integration Eng.     (@fe-state-eng)
│
├── 5. Mobile Engineering Department
│   ├── Mobile Technical Lead        (@mobile-lead)
│   └── Mobile Implementation Eng.   (@mobile-impl)
│
├── 6. Architecture & Code Review Department
│   ├── Backend Architecture Reviewer(@rev-be-arch)
│   ├── Frontend Architecture Rev.   (@rev-fe-arch)
│   ├── Business Logic Reviewer      (@rev-biz-logic)
│   └── Code Quality & Refactor Spec.(@rev-code-qual)
│
├── 7. Security & Privacy Department
│   ├── Security Lead                (@security-lead)
│   ├── Application Security Spec.   (@sec-app-spec)
│   ├── API Security Specialist      (@sec-api-spec)
│   └── Authorization & Privacy Spec.(@sec-auth-priv)
│
├── 8. Product Experience (UI/UX) Department
│   ├── Senior UI/UX Lead            (@ux-lead)
│   ├── UX Research & Usability Spec.(@ux-research)
│   ├── Accessibility Specialist     (@ux-a11y)
│   └── Responsive & Adaptive Spec.  (@ux-responsive)
│
├── 9. Quality Engineering (QA) Department
│   ├── QA Lead                      (@qa-lead)
│   ├── Backend QA Engineer          (@qa-backend)
│   ├── Frontend QA Engineer         (@qa-frontend)
│   ├── Integration & Regression     (@qa-integration)
│   ├── DB & Concurrency QA Eng.     (@qa-db-concur)
│   └── Playwright & Visual QA Spec. (@qa-pw-visual)
│
├── 10. Infrastructure & Developer Experience
│   ├── DevOps Engineer              (@devops-eng)
│   ├── CI/CD Specialist             (@cicd-spec)
│   ├── Developer Tooling Engineer   (@dev-tooling)
│   └── Engineering Governance Spec. (@eng-gov-spec)
│
└── 11. Release Assurance Department
    ├── Documentation Specialist     (@docs-spec)
    ├── Release Readiness Engineer   (@release-ready)
    ├── Evidence & Verification Spec.(@evidence-spec)
    └── Independent Final Review Team(@final-reviewer)
```

---

## 2. Dynamic Swarm Sizing Guidelines

Use ~25–40 specialists as a **guideline for substantial enterprise initiatives**—never a rigid floor or ceiling:

| Tier | Recommended Size | Typical Trigger | Composition Strategy |
|---|---|---|---|
| **Tier 1: Focused** | **6–12 agents** | Complex single-module feature, targeted security fix, or deep architectural refactor | Coordinator + lean Executive (`program-manager`, `chief-architect`), 1–2 Dept Leads, 2–4 Engineers, Independent Reviewer, Security/QA/UX as applicable, `final-reviewer`. |
| **Tier 2: Standard** | **12–24 agents** | Multi-layer Backend + Frontend + DB migration + UAT feature | Active Backend, Frontend, Review, Security, UX, QA, and Release Assurance teams with explicit Lead/Implementer/Reviewer separation. |
| **Tier 3: Enterprise** | **25–40+ agents** | Cross-module platform initiative, major subsystem overhaul, full monorepo audit | Full 11-department org (omitting Mobile/DevOps only if untouched) with sharded work packages (`tasks:[...]`) and dedicated Fresh-Eyes Final Review team. |

**Anti-Bloat Rule:** Never spawn duplicate idle agents solely to hit a headcount number. Conversely, never starve independent review, security, UX, or QA to save a few spawns.

---

## 3. Canonical Roster Naming Registry (`<= 24` chars)

Every worker `name` passed to `swarm(action: "add")` MUST match `^[a-z0-9][a-z0-9_-]{0,23}$` and must NEVER be `all`, `coordinator`, or `coordinator-*`. Use these verified names (suffix `-1`, `-2`, ... when sharding via `tasks` or `n`, keeping total length `<= 24`):

| Department | Canonical Roster Name | Length | Workspace Mode | Role |
|---|---|---|---|---|
| Executive | `exec-orchestrator` | 17 | `inherit` | Strategy, dept coordination, escalation |
| Executive | `program-manager` | 15 | `inherit` | Master WP board, scope, risk, DoD gate |
| Executive | `product-lead` | 12 | `inherit` | Business rules, UX journeys, acceptance |
| Executive | `chief-architect` | 15 | `inherit` | Boundaries, contracts, ADRs, KISS/YAGNI |
| Discovery | `discovery-repo` | 14 | `inherit` | Codebase & symbol mapping |
| Discovery | `discovery-tech` | 14 | `inherit` | Docs, SDKs, dependency/risk research |
| Discovery | `discovery-impact` | 16 | `inherit` | Requirements & blast-radius analysis |
| Backend | `backend-lead` | 12 | `inherit` / `share` | Backend architecture & WP ownership |
| Backend | `backend-domain` | 14 | `share` | Entities, value objects, domain events |
| Backend | `backend-impl` | 12 | `share` | CQRS handlers, validators, mappers |
| Backend | `backend-db` | 10 | `share` | EF Core, Multi-DB migrations, seeders |
| Backend | `backend-api` | 11 | `share` | Controllers, `Result<T>`, contracts |
| Backend | `backend-infra` | 13 | `share` | Jobs, caching, adapters, telemetry |
| Frontend | `frontend-lead` | 13 | `inherit` / `share` | Frontend MVVM & sub-module governance |
| Frontend | `frontend-impl` | 13 | `share` | Sub-module Views, ViewModels, Repos |
| Frontend | `fe-components` | 13 | `share` | `@core/ui/*` shared primitives |
| Frontend | `fe-design-sys` | 13 | `share` | Nexus tokens, Tailwind, Dark/Light/RTL |
| Frontend | `fe-state-eng` | 12 | `share` | Zustand, TanStack Query, DI, locales |
| Mobile | `mobile-lead` | 11 | `inherit` / `share` | Flutter Coach App architecture |
| Mobile | `mobile-impl` | 11 | `share` | Dart screens, SQLite sync, pitch UI |
| Review | `rev-be-arch` | 11 | `inherit` | Independent Backend diff & arch review |
| Review | `rev-fe-arch` | 11 | `inherit` | Independent Frontend diff & MVVM review |
| Review | `rev-biz-logic` | 13 | `inherit` | Business semantics & edge-case review |
| Review | `rev-code-qual` | 13 | `inherit` | Refactoring, duplication, complexity |
| Security | `security-lead` | 13 | `inherit` | Threat model, veto authority, OWASP |
| Security | `sec-app-spec` | 12 | `inherit` | Injection, crypto, secrets, file I/O |
| Security | `sec-api-spec` | 12 | `inherit` | AuthN, rate limits, replay, exports |
| Security | `sec-auth-priv` | 13 | `inherit` | PBAC, tenant isolation, FLS, audit logs |
| UI/UX | `ux-lead` | 7 | `inherit` | Live UI/UX inspection, `/unslop` critique |
| UI/UX | `ux-research` | 11 | `inherit` | Journey friction, empty/error flows |
| UI/UX | `ux-a11y` | 7 | `inherit` | Keyboard nav, focus, ARIA, contrast |
| UI/UX | `ux-responsive` | 13 | `inherit` | Desktop/tablet/mobile & RTL/LTR |
| QA | `qa-lead` | 7 | `inherit` | Test strategy, negative tests, sign-off |
| QA | `qa-backend` | 10 | `share` / `inherit` | xUnit, AstraFlow.Testing, domain tests |
| QA | `qa-frontend` | 11 | `share` / `inherit` | Vitest, RTL, locale parity tests |
| QA | `qa-integration` | 14 | `inherit` | Live API + DB integration & regression |
| QA | `qa-db-concur` | 12 | `inherit` | Multi-DB diff, 2x seed, concurrency |
| QA | `qa-pw-visual` | 12 | `inherit` | Playwright E2E + final screenshots |
| DevEx/Infra | `devops-eng` | 10 | `share` / `inherit` | Docker Compose, health, runtime env |
| DevEx/Infra | `cicd-spec` | 9 | `share` / `inherit` | Pipelines, gates, build verification |
| DevEx/Infra | `dev-tooling` | 11 | `share` | `scripe-cli`, generators, manifests |
| DevEx/Infra | `eng-gov-spec` | 12 | `inherit` | `arch-check`, naming & rule governance |
| Release | `docs-spec` | 9 | `share` | Docs Portal, ADRs, Archify `/archify` |
| Release | `release-ready` | 13 | `inherit` | 11-point UAT & release checklist audit |
| Release | `evidence-spec` | 13 | `inherit` | Evidence pack, logs, screenshot bundle |
| Release | `final-reviewer` | 14 | `inherit` | Fresh-eyes Goldfish / `/egm-review` |

---

## 4. Model & Reasoning-Effort Allocation Matrix

Always call `swarm(action: "models", all: true)` first, then map live model IDs to this preferred hierarchy:

| Role | Preferred Model | Reasoning Effort | Notes |
|---|---|---|---|
| Executive Orchestrator | Gemini 4 Carbon | Medium | Optional Claude Opus 5.5 Medium only if justified for coordination |
| Program Manager | Gemini 4 Neon | High / Extra High | Tracks scope, missing scenarios, handoffs, DoD |
| Chief Product & Business Lead | Gemini 4 Neon | High / Extra High | Guards business semantics & product quality |
| Chief Architect | Gemini 4 Hydrogen | Extra High | Owns boundaries, contracts, KISS/YAGNI |
| Engineering Technical Leads | Gemini 4 Hydrogen | High / Extra High | Backend, Frontend, Mobile leads |
| Implementation Engineers | Gemini 4 Hydrogen | High | Core feature & component implementation |
| Complex Implementation Specialists | Gemini 4 Hydrogen | Extra High | Concurrency, state machines, complex engines |
| Security Specialists | Gemini 4 Hydrogen / Neon | Extra High | Threat modeling, PBAC, tenant isolation, crypto |
| Database & Migration Specialists | Gemini 4 Hydrogen | Extra High | Multi-DB schemas, outbox, seed idempotency |
| Independent Code Reviewers | Gemini 4 Neon / Hydrogen | High / Extra High | Diff inspection, architecture, business logic |
| Senior UI/UX Specialists | Gemini 4 Neon / Hydrogen | High | Usability, a11y, Nexus tokens, `/unslop` |
| Integration & QA Specialists | Gemini 4 Hydrogen | High | Integration, E2E, negative & regression suites |
| Routine Research & Evidence Collection | Gemini 4 Carbon | Medium / High | Code discovery, log gathering, inventory |
| Independent Final Reviewers | Strongest suitable Gemini | Extra High | Uninvolved fresh-eyes final challenge |

**Model Policy:**
- Prefer **Gemini** models for substantive engineering, security, architecture, business logic, debugging, and verification.
- Do NOT default to Claude for implementation.
- Adapt dynamically to real availability, latency, and quota using `swarm(action: "model", name, model)`. Never waste Extra High reasoning on mechanical tasks.

---

## 5. Executive Management Charters

- **`exec-orchestrator`:** Owns overall strategy, department coordination, dependency & critical-path management, conflict resolution, smart specialist assignment, blocker escalation, and preventing premature completion. Delegates implementation—never tries to do everything personally.
- **`program-manager`:** Deeply understands business objectives, approved requirements, architecture, and constraints. Maintains the master WP board, reviews departmental reports, catches missing requirements/forgotten scenarios, coordinates handoffs, guards against scope creep, and verifies every requirement has an owner and DoD evidence.
- **`product-lead`:** Protects business & product semantics across user journeys, business rules, operational workflows, edge cases, failure handling, and expected outcomes. Rejects technically working shortcuts that break product behavior.
- **`chief-architect`:** Enforces architectural consistency, module boundaries, dependency direction, shared infrastructure reuse, clean integration contracts, and long-term maintainability. Challenges unnecessary abstractions, duplicated services, and drift.

---

## 6. Standard `swarm(action: "add")` Worker Brief Template

Because new swarm workers start with zero conversation history (unless `fork` is explicitly used), every `brief` MUST be self-contained:

```text
@<worker-name> — Role: <Department / Role Title>
WP-ID(s): <WP-001, ...>
Mission Context: <2-4 sentences on business goal & relevant constraints>
Workspace Mode: <inherit (READ-ONLY) | share (WRITE in isolated copy)>
Owned Files / Scope:
- <exact paths or modules you own>
Out of Scope (DO NOT TOUCH):
- <shared files or other WPs owned by peers>
Acceptance Criteria:
- <verifiable condition 1>
- <verifiable condition 2>
Standards & Skills to Follow:
- <e.g. scripe-backend, AGENTS.md, 8-label anti-hallucination taxonomy>
Done & Handoff Protocol:
- Report back using the 16-field Handoff Contract to @<receiving-lead> and @program-manager.
- Tag every claim as VERIFIED FACT / ASSUMPTION / INFERENCE / VERIFIED RESULT / BLOCKER.
- Do NOT self-certify completion; request independent review upon readiness.
```
