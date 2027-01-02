# SCRIPE Repository-Wide AI Engineering Governance (AGENTS.md)
# v6.0 Universal AI Constitution

> Universal engineering constitution for all AI agents, subagents, and automated harnesses (Antigravity, Claude Code, OpenAI Codex, Cursor, Windsurf, Devin) operating on the SCRIPE platform.

---

## 1. Core Operating Philosophy

```
  ========================================================================
     CLI-FIRST.               ARCHITECTURE-ALWAYS.    EVIDENCE-REQUIRED.
  ========================================================================
   If a command exists,     Never bypass module     No task is complete
   always execute it via    boundaries, Result<T>,  without passing tests
   `scripe <command>`.      or sub-module rules.    and `scripe check`.
  ========================================================================
```

### Instruction Precedence Law
When instructions conflict, agents MUST resolve them in strict descending order of precedence:
1. **Platform Safety & System Prompts** (Sandbox boundaries, read-only guards, identity)
2. **Explicit User Instructions** (Current turn requirements and direct specifications)
3. **Repository Constitution (`AGENTS.md`)** (Universal architecture invariants and policies)
4. **Scoped Domain Rules (`.agents/rules/*.md`)** (Focused layer rules triggered by globs/context)
5. **Specialized Agent Skills (`.agents/skills/*/SKILL.md`)** (Procedural execution blueprints)
6. **Reference Catalogs (`.agents/skills/*/references/*.md`)** (Deep documentation loaded on demand)
7. **General Model Knowledge** (Baseline programming defaults)

---

## 2. Monorepo Map & Stack Identity

**SCRIPE** is a multi-tenant Sports Operations Operating System uniting three operational pillars:
- **SCRIPE Venue:** Facility topology, resource scheduling, conflict engine, booking lifecycle.
- **SCRIPE Academy:** Multi-sport academy operations, athlete registration, rosters, term schedules.
- **SCRIPE Football Intelligence:** Football tactics, pitch builder, position trials, drills, evaluations.

### Monorepo Structure
| Sub-Path | Stack | Purpose & Boundaries |
|---|---|---|
| `SCRIPE-Backend/` | .NET 10, EF Core, AstraFlow | Modular monolith API, CQRS, multi-DB persistence (SQL Server, Oracle, PostgreSQL) |
| `SCRIPE-Frontend/` | Vite + TanStack Router, React 19, Tailwind | Primary operational web portal, sub-module architecture, mandatory `@core/ui/*` library |
| `SCRIPE-Docs-Portal/` | Next.js 16, React 19, Tailwind | Standalone technical and commercial documentation portal (`docs.scripe.org` / `:3002`) |
| `SCRIPE-Coach-App/` | Flutter, Dart | Native mobile application for pitch-side coaching and athlete evaluations |
| `SCRIPE-Dev-Tools/` | Node.js / TypeScript (`scripe-cli`) | Enterprise CLI toolchain (204 commands): scaffolding, codegen, migrations, verification |

---

## 3. Core Development & Verification Commands

All platform workflows MUST run through the unified CLI runner:

```bash
# Compilation
scripe build backend           # Build .NET 10 solution
scripe build frontend          # Build Vite + TanStack Router frontend
scripe build docs              # Build decoupled documentation portal
scripe build all               # Build entire monorepo

# Hot Reload Development
scripe dev backend             # Launch ASP.NET Core API
scripe dev frontend            # Launch Vite + TanStack Router web application (:3000)
scripe dev docs                # Launch Documentation Portal (:3002)

# Quality & Verification Gates
scripe test --all              # Run backend and frontend test suites
scripe lint                    # Monorepo linting
scripe format --check          # Code formatting validation
scripe arch-check              # Clean Architecture and boundary verification (0 errors required)
scripe check                   # Universal Gate: Lint + format + build + test + locales

# Capability & Skill Discovery
scripe skill find "<query>"    # Instant deterministic search of skills, commands, rules
scripe skill list              # List all 27 SCRIPE skills across 7 architectural domains
```

---

## 4. Non-Negotiable Architecture Invariants

### Dependency upgrades

- For every dependency or tool added or upgraded, check the authoritative registry for the latest stable release compatible with the supported runtimes, peer requirements and security baseline. Record any compatibility constraint and the version tested. Never automatically downgrade, use a preview as a fallback or silently relax compatibility checks.
- Keep builds and restores reproducible with reviewed pins and lockfiles. Resolve upgrades explicitly, inspect the dependency diff and run the affected builds and tests. If verification fails, retain the last tested pins and report the blocker.
- Upgrade the AstraFlow family in `SCRIPE-Backend/Directory.Packages.props` and `astraflow.cli` in the root `.config/dotnet-tools.json` together to the same stable release. Verify both manifests, restore the tool and test the backend before merging the coordinated changes. Read versions from these manifests whenever generating code or guidance.

### 4.1 Backend Invariants
1. **3-Project Module Boundary:** Every backend module must contain exactly:
   - `Scripe.Module.{Name}.Domain`: Pure domain entities, value objects, domain events (`INotification` via `AstraFlow.Contracts`). Zero external dependencies.
   - `Scripe.Module.{Name}.Application`: CQRS commands/queries, AstraFlow handlers, validators, DTOs.
   - `Scripe.Module.{Name}.Infrastructure`: EF Core `DbContext`, entity configurations, repositories, background workers, external adapters.
2. **Result Pattern (No Business Exceptions):** Handlers MUST return `Result<T>` or `Result`. Never throw exceptions for expected business errors or validation failures. `UnhandledExceptionBehavior` catches unexpected runtime exceptions only.
3. **AstraFlow Total Ecosystem Lock (Flagship In-House Framework):** AstraFlow is our proprietary .NET 10 application framework and package family, designed and developed in-house. SCRIPE-Backend uses the aligned AstraFlow family across its applicable capabilities: `AstraFlow.Mediator` & `AstraFlow.Contracts` for CQRS and notifications; `AstraFlow.Generators` for compile-time mappings and registrations; `AstraFlow.Mapper` and `AstraFlow.Mapper.Conventions` for generated and convention mapping; `AstraFlow.Mapper.EntityFrameworkCore` for query projections and provider translation checks; `AstraFlow.Security` for sensitive-data policies; `AstraFlow.FluentValidation` for validation integration; `AstraFlow.Diagnostics` for startup reports; `AstraFlow.AspNetCore` for HTTP result and diagnostics integration; `AstraFlow.OpenTelemetry` for framework traces and metrics; `AstraFlow.Assertions` and `AstraFlow.Testing` for backend test assertions and harnesses; `AstraFlow.Analyzers` for compile-time guidance; and `AstraFlow.Cli` for architecture inspection, validation, reports, graph output, scans, and assertion analysis. `AstraFlow` is the aggregate package and `AstraFlow.Cli` is pinned in the local tool manifest. Use .NET 10; do not retarget to .NET 11 preview. Whenever an agent or engineer encounters an issue, limitation, or edge case in any `AstraFlow.*` package or CLI tool, the agent MUST NOT silently bypass it, but must output a standardized AstraFlow Framework Enhancement & Patch Report per `.agents/skills/scripe-backend/references/astraflow-ecosystem-and-evolution.md` so the framework team can patch and evolve it.
4. **Dual-Mode Enterprise Persistence:**
   - **Mode 1 (Single Database):** All modules connect to one physical database (`Database:ConnectionString`), but every module strictly retains and enforces its own isolated schema (`identity.*`, `venue.*`, `analytics.*`). Tables are NEVER collapsed into `dbo`/`public`.
   - **Mode 2 (Multi Database):** Modules can point to independent physical databases (`Database:Modules:{Module}:ConnectionString`) with zero code refactoring.
   - **Per-Module Outbox/Inbox:** Every module owns and migrates its dedicated `outbox_messages` and `inbox_messages` tables inside its own schema.
   - **Zero Cross-Module Physical Constraints:** Cross-module EF navigation properties or `.HasForeignKey` are strictly prohibited. Inter-module references must be logical IDs (`Guid`). Synchronous reads and shared document/exchange ports live in `Core.Application/Abstractions/`, `Core.Application/DataExchange/`, and `Core.Application/Documents/` (per `BE-001`; separate `{Name}.Contracts` projects are superseded/prohibited); asynchronous updates use domain events via the Outbox.
5. **Multi-Database Agnosticism:** Persistence must support **SQL Server**, **Oracle**, and **PostgreSQL**. No provider-specific SQL dialects. Schemas are created idempotently (`CREATE SCHEMA IF NOT EXISTS`). Run migrations exclusively through `scripe db` CLI.

### 4.2 Frontend Invariants

Define new protected pages in `src/routes/_modules/` with `createFileRoute`. Commit source routes under `src/routes/`. Leave `src/routeTree.gen.ts` ignored and never edit or stage it. Vite generates the tree on dev and build. In `SCRIPE-Frontend`, `pnpm typecheck` and `pnpm test` regenerate it automatically. Use `pnpm routes:generate` for a standalone refresh.

1. **Sub-Module Isolation:** Every feature lives in a named sub-module directory (`src/modules/{workspace}/{module}/core/` or `src/modules/{module}/{sub-module}/`). Module root contains ONLY `di.ts`, `index.ts`, and sub-modules. **NEVER** create root-level `src/` or `locales/` inside any module directory.
2. **Strict SOLID Data Flow:** `View → ViewModel (hook) → Repository → Service → IApiService → HTTP`.
   - **NEVER** import `IApiService`, `getModuleApiService`, or DTO models into Views or ViewModels.
   - **NEVER** make direct HTTP or `fetch()` calls inside presentation hooks.
3. **Mandatory `@core/ui/*` Design System:** All feature components MUST use shared UI primitives (`@core/ui/button`, `@core/ui/input`, `@core/ui/dialog`, `@core/ui/card`, etc.). Native HTML form elements (`<input>`, `<button>`, `<select>`, `<textarea>`) are strictly prohibited.
4. **React 19 & Compiler Discipline:**
   - Do NOT wrap lightweight derived values (`.find()`, string formatting) in manual `useMemo`.
   - **NEVER** pass optional-chaining or nested property paths (`[field?.id]`) into dependency arrays.
5. **Decoupled Documentation Portal:** Documentation is housed in the standalone monorepo app `SCRIPE-Docs-Portal` (`docs.scripe.org` / `:3002`). `SCRIPE-Frontend` performs redirects to `VITE_DOCS_URL` and contains zero legacy docs pages or content models.
6. **Nexus Token System & Card Anatomy:**
   - Always map surfaces to `--nx-ground` (canvas), `--nx-surface` (cards), and `--nx-raised` (nested containers/headers). Never hardcode dark theme colors (`bg-[#0c101a]`, `text-white`, `border-slate-*`) that break Light Theme.
   - Text hierarchy must use `--nx-ink` (primary/headings), `--nx-ink-2` (secondary/body), and `--nx-ink-3` (muted/metadata).
   - Card anatomy: Cards at rest are flat matte slabs bounded by hairline borders (`border-nx-line`). Resting box shadows (`shadow-xs`, `shadow-sm`, `shadow-md`) and pseudo-gradient accent bars are strictly prohibited. Hover brightens the hairline (`hover:border-nx-line-hi`).
   - High Contrast Law: Signal Lime (`--nx-accent`, `--nx-accent-fill`) MUST always use ink text (`text-nx-on-fill`), never white text (`text-white`).
   - Semantic Status Tokens: Feature statuses, alerts, and badges MUST use semantic tokens (`success`, `warning`, `destructive`, `info`, `primary`). Raw palette hexes and raw Tailwind color scales are prohibited.
7. **Strict Bilingual Localization Ownership (`locales/*.en.ts` & `*.ar.ts` via `t("...")`):**
   - **NEVER** write inline bilingual string ternaries (`isAr ? "..." : "..."`, `isRtl ? "..." : "..."`, or `language === "ar" ? "..." : "..."`) for static UI labels, descriptions, placeholders, or messages inside components or hooks.
   - 100% of static UI copy MUST reside in the sub-module's co-located `locales/*.en.ts` and `locales/*.ar.ts` dictionaries and be rendered via `t("...")` with full EN/AR key parity verified by `scripe validate-locales`.
   - `isAr` / `isRtl` / `language === "ar"` may ONLY be used to select dynamic server-persisted entity fields (e.g. `isAr && stage.labelAr ? stage.labelAr : stage.labelEn`) or layout direction (`dir`), never hardcoded UI literals.

### 4.3 Data & Performance Invariants
1. **UTC DateTime Discipline:** Always store and compute timestamps in UTC (`DateTime.UtcNow`).
2. **Auditable Base Entities:** All domain entities must inherit from `AuditableEntity` (GUID PK `Id`, `CreatedAt`, `CreatedBy`, `UpdatedAt`, `UpdatedBy`, soft-delete `IsDeleted`, `RowVersion`).
3. **Query Optimization:** Read queries must use `AsNoTracking()` and pagination (`pageSize` guarded to $\le 100$). Never execute unconstrained queries or `.Include()` without projection.

---

## 5. Security & Multi-Tenancy Invariants

1. **5-Layer Defense:**
   - **Layer 1 (Network):** TLS 1.3, rate limits (`per-user`, `login`, `global`), strict CORS origins.
   - **Layer 2 (Auth):** Policy-driven JWT access tokens (`Jwt:ExpiryMinutes` 30 min default; overridden per tenant/edition via `SessionTimeoutMinutes` and `Identity.Session.TimeoutMinutes`), `scripe_refresh_token` httpOnly rotating cookies (configurable `RefreshTokenExpiryDays` with non-extending `AbsoluteExpiresAt` ceiling and `AccountRevocationCache`), and TOTP 2FA / FIDO2 Passkeys (`Require2FA` enforced via `mfa_enroll`).
   - **Layer 3 (PBAC):** Declarative authorization combining RBAC, GBAC, and ABAC. Backend is authoritative.
   - **Layer 4 (Data):** Strict tenant isolation (`TenantId` query filters). Zero cross-tenant leakage. AES-GCM encryption.
   - **Layer 5 (Audit):** Immutable audit log for sensitive operations with actor, tenant context, and diffs.
2. **Credential Safety:** Never commit `.env` files, JWT secrets, passwords, or connection strings.
3. **Cryptographic Operations:** Manage key rotation, rewrapping, and verification through `scripe crypto *`.

---

## 6. Scoped Rules Index (`.agents/rules/`)

Scoped rules provide in-depth constraints and are activated via deliberate trigger policies:

| Rule File | Activation Trigger | Scope |
|---|---|---|
| [cli-tools.md](.agents/rules/cli-tools.md) | `always_on` | Complete 204-command reference, safety tiers, and property DSL syntax |
| [cli-feedback-and-evolution.md](.agents/rules/cli-feedback-and-evolution.md) | `always_on` | Protocol for detecting, reporting, and proposing CLI improvements |
| [astraflow-ecosystem-and-evolution.md](.agents/skills/scripe-backend/references/astraflow-ecosystem-and-evolution.md) | `always_on` | Mandatory AstraFlow Total Ecosystem Lock, complete migration protocol, and in-house framework defect reporting & evolution protocol |
| [uat-readiness-and-seeding.md](.agents/rules/uat-readiness-and-seeding.md) | `always_on` | Mandatory UAT readiness, seeding protocol, and 11-point Definition of Done |
| [archify-docs-portal-ssot.md](.agents/rules/archify-docs-portal-ssot.md) | `always_on` | Proactive Archify explainer & native diagram generation integrated into `SCRIPE-Docs-Portal` (`/archify` mode) |
| [naming-conventions.md](.agents/rules/naming-conventions.md) | `always_on` | Permanent Domain-First Naming Governance prohibiting ephemeral Wave/Phase/Task/Sprint/Ticket/Milestone artifacts |
| [git-branching-and-pr-workflow.md](.agents/rules/git-branching-and-pr-workflow.md) | `always_on` | Hard rule mandating `scripe-git-pr` & `scripe-coderabbit-triage`: domain+issue branches, commit-as-you-go micro-slices, 12-part PRs |
| [issue-tracker-lifecycle-sync.md](.agents/rules/issue-tracker-lifecycle-sync.md) | `always_on` | Hard rule mandating `scripe-issue-sync`: discovery-first Jira/Linear/GitHub sync, parent+subtask parity, PR linking, hard stop before `Done` |
| [scripe-superpowers-enforcement.md](.agents/rules/scripe-superpowers-enforcement.md) | `always_on` | Hard rule mandating `scripe-superpowers`: 1% skill-activation threshold, priority order, and zero-rationalization discipline |
| [api-conventions.md](.agents/rules/api-conventions.md) | `model_decision` | Result<T> pattern, endpoint structure, pagination, and rate limits |
| [backend-architecture.md](.agents/rules/backend-architecture.md) | `glob` (`SCRIPE-Backend/**`) | Clean Architecture 3-project setup, AstraFlow CQRS, DI wiring |
| [domain-modeling-and-performance.md](.agents/rules/domain-modeling-and-performance.md) | `model_decision` | AuditableEntity, specifications, events, UTC, queries, zero-alloc |
| [frontend-architecture.md](.agents/rules/frontend-architecture.md) | `glob` (`SCRIPE-Frontend/**`) | Sub-module structure, DI container, strict MVVM data flow |
| [frontend-patterns.md](.agents/rules/frontend-patterns.md) | `glob` (`SCRIPE-Frontend/**`) | Zustand, TanStack Query, useCrudViewModel, React 19 compiler |
| [ui-components.md](.agents/rules/ui-components.md) | `glob` (`SCRIPE-Frontend/**`, `SCRIPE-Docs-Portal/**`) | Mandatory `@core/ui/*` primitives, Nexus tokens, card anatomy |
| [security-and-infrastructure.md](.agents/rules/security-and-infrastructure.md) | `model_decision` | 5-layer security, PBAC policies, tenant isolation, AES encryption |
| [deployment-and-environment.md](.agents/rules/deployment-and-environment.md) | `model_decision` | Multi-DB config (SQL Server, Oracle, PG), Docker, environment secrets |
| [shared-foundations-generation.md](.agents/rules/shared-foundations-generation.md) | `model_decision` | Capability decisions for module, feature, lookup, search, and event scaffolding |
| [code-documentation.md](.agents/rules/code-documentation.md) | `model_decision` | Documentation standards, XML comments, TSDoc, and docs syncing |
| [crm-workflow-and-canvas-standards.md](.agents/rules/crm-workflow-and-canvas-standards.md) | `glob` (`SCRIPE-Frontend/src/modules/crm/**`, `SCRIPE-Frontend/src/core/crud/**`, `SCRIPE-Backend/src/Modules/CRM/**`) | Managed graph canvas standards (@xyflow/react, 12 ports, highway routing), Universal Workflow Engine precedence, and unified GenericCrudView mandate |

> `[archify explainer: proactive]` Make an Archify explainer page, unasked, for explanations, comparisons, decisions, diagnoses, reviews and plans that need a table, steps or several sections. In the SCRIPE repository, always compile and publish Archify explainers and native diagrams into `SCRIPE-Docs-Portal` (`/archify` Single Source of Truth mode across Backend, Frontend, and Super Full-Stack).

---

## 7. Modular SCRIPE Skill Suite (`.agents/skills/`)

Procedural workflows have been fully modernized into Agent Skills with progressive disclosure:

```
.agents/skills/
├── scripe-hub/                # Universal Orchestrator & Intent Router (<150 lines)
├── scripe-superpowers/        # 1% Skill Activation & Anti-Rationalization Engine
├── scripe-swarm/              # Enterprise 11-Department Multi-Agent Swarm Organization
├── scripe-orchestrator/       # Focused 4-Phase Full-Stack Feature Pipeline
├── scripe-scaffolding/        # Modules, Sub-Modules & Full-Stack Features
├── scripe-codegen/            # Tactical DDD: Events, Specs, Validators, State Machines
├── scripe-egm-contracts/      # Living EGM.md Module Contracts & Drift Guard
├── scripe-database/           # Multi-DB Migrations, Seeders & Outbox Engine
├── scripe-backend/            # .NET 10 Clean Architecture, AstraFlow & Result<T>
├── scripe-frontend/           # Vite + TanStack Router MVVM, Nexus Tokens & @core/ui/* Primitives
├── scripe-quality/            # 5-Stage Verification Gate & arch-check
├── scripe-root-cause/         # Cross-Layer Debugging, Sibling Sweep & Regression Tests
├── scripe-uat-evidence/       # 11-Point UAT Readiness, Real Browser Captures & Evidence Pack
├── scripe-security-crypto/    # PBAC Authorization, AES-GCM & Key Lifecycle
├── scripe-devops-infra/       # Docker Compose, Environments & Release Lifecycle
├── scripe-git-pr/             # Domain+Issue Branches, Micro-Commits & 12-Part Gold PRs
├── scripe-issue-sync/         # Discovery-First Jira/Linear/GitHub Sync (Hard Stop @ Code Review)
└── scripe-coderabbit-triage/  # Multi-Round CodeRabbit, CodeQL & CI Audit Loop
```

---

## 8. Universal 7-Domain Routing Matrix

Every agent turn must autonomously classify user requests into one or more domains and execute with the corresponding specialized skills:

| Domain | Auto-Activated Skills | Mandatory Protocol |
|---|---|---|
| **Superpowers & Governance** | `scripe-superpowers`, `scripe-hub`, `scripe-find-skills` | 1% skill-check rule before edits, strict priority order, CLI-first routing, zero rationalization. |
| **Delivery, PR & Tracker Sync** | `scripe-git-pr`, `scripe-issue-sync`, `scripe-coderabbit-triage` | Discover Jira/Linear board → `In Progress` → domain+issue branch → commit-as-you-go slices → 12-part PR → CodeRabbit triage → **Hard Stop @ `Code Review`**. |
| **Enterprise Swarm** | `scripe-swarm`, `scripe-orchestrator`, `scripe-hub`, `egm-review` | Hierarchical 11-dept `/swarm` hive, Gemini-first allocation, Jira WP board, independent review/security/UX/QA gates, fresh-eyes review, 16-point DoD. |
| **Backend** | `scripe-backend`, `scripe-codegen`, `dotnet-backend-patterns` | 3-project boundary, AstraFlow CQRS, Result pattern (`Result<T>`), UTC timestamps, multi-DB agnosticism. |
| **Frontend** | `scripe-frontend`, `react-patterns`, `tanstack-query-expert` | Sub-module isolation, MVVM flow, 100% `@core/ui/*` mandate, React 19 compiler safety, bilingual locales. |
| **Architecture & Contracts** | `scripe-hub`, `scripe-scaffolding`, `scripe-egm-contracts`, `archify` | C4 containers, living `EGM.md` contracts with drift checks, multi-tenancy PBAC, Outbox events, Archify `/archify` Docs Portal SSOT. |
| **Verification, Debug & UAT** | `scripe-quality`, `scripe-verification-loop`, `scripe-root-cause`, `scripe-uat-evidence` | 5-stage gate (`scripe check`), root-cause proof + mandatory sibling sweep, real unmocked browser UAT + Evidence Pack. |
| **Database & Infra** | `scripe-database`, `scripe-devops-infra`, `scripe-security-crypto` | Idempotent migrations via `scripe db`, schema isolation, cryptographic verification, Docker Compose. |

