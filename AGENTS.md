# SCRIPE Repository-Wide AI Engineering Governance (AGENTS.md)

> Universal engineering constitution for all AI agents, subagents, and automated harnesses (Antigravity, Claude Code, OpenAI Codex, Cursor, Windsurf, Devin) on the SCRIPE codebase.

---

## 1. Platform Identity & Monorepo Map

**SCRIPE** is a multi-tenant Sports Operations OS uniting three operational pillars:
- **SCRIPE Venue:** Facility topology, resource scheduling, conflict engine, booking lifecycle.
- **SCRIPE Academy:** Multi-sport academy operations, athlete registration, rosters, term schedules.
- **SCRIPE Football Intelligence:** Football tactics, pitch builder, position trials, drills, evaluations.

### Monorepo Structure
| Path | Stack | Purpose |
|---|---|---|
| `SCRIPE-Backend/` | .NET 10, EF Core, AstraFlow | Modular monolith API, CQRS, multi-DB persistence |
| `SCRIPE-Frontend/` | Next.js 15/16, React 19, Tailwind | Web portal, sub-module structure, `@core/ui` library |
| `SCRIPE-Docs-Portal/` | Next.js 16, React 19, Tailwind | Standalone documentation portal (docs.scripe.org :3002) |
| `SCRIPE-Coach-App/` | Flutter, Dart | Native mobile app for coaches, pitch-side evaluations |
| `SCRIPE-Dev-Tools/` | Node.js (`scripe.js`) | CLI for builds, migrations, scaffolding, schema codegen |

---

## 2. Core Development & Verification Commands

Essential build, test, and verification commands:

```powershell
# Backend (.NET)
dotnet build SCRIPE-Backend.slnx
dotnet test SCRIPE-Backend.slnx

# Frontend (Next.js)
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend test
pnpm --dir SCRIPE-Frontend lint

# Documentation Portal (Next.js 16)
pnpm --dir SCRIPE-Docs-Portal build
pnpm --dir SCRIPE-Docs-Portal test
node SCRIPE-Dev-Tools/scripe.js build docs
node SCRIPE-Dev-Tools/scripe.js dev docs
node SCRIPE-Dev-Tools/scripe.js docs sync

# Unified CLI Runner
node SCRIPE-Dev-Tools/scripe.js build frontend
node SCRIPE-Dev-Tools/scripe.js build backend
node SCRIPE-Dev-Tools/scripe.js build docs
node SCRIPE-Dev-Tools/scripe.js test --all

# Mobile (Flutter)
flutter test SCRIPE-Coach-App
flutter analyze SCRIPE-Coach-App
```

---

## 3. Non-Negotiable Architecture Invariants

### 3.1 Backend Invariants
1. **3-Project Module Boundary:** Every backend module must contain exactly:
   - `Scripe.Module.{Name}.Domain`: Pure domain entities, value objects, domain events (`INotification`). Zero external dependencies.
   - `Scripe.Module.{Name}.Application`: CQRS commands/queries, AstraFlow handlers, validators, DTOs.
   - `Scripe.Module.{Name}.Infrastructure`: EF Core `DbContext`, entity configurations, repositories, external adapters.
2. **Result Pattern (No Business Exceptions):** Handlers MUST return `Result<T>` or `Result`. Never throw exceptions for business control flow or expected validation errors. Global `UnhandledExceptionBehavior` catches unexpected runtime exceptions only.
3. **CQRS via AstraFlow:** State changes are Commands; data retrievals are Queries. Cross-module sync uses domain events via the Outbox pattern.
4. **Dual-Mode Enterprise Persistence:**
   - **Mode 1 (Single Database):** All modules connect to one physical database (`Database:ConnectionString`), but every module strictly retains and enforces its own isolated schema (`identity.*`, `venue.*`, `analytics.*`). Tables are never collapsed into `dbo`/`public`.
   - **Mode 2 (Multi Database):** Modules can point to independent physical databases (`Database:Modules:{Module}:ConnectionString`) with zero code refactoring.
   - **Per-Module Outbox/Inbox:** Every module owns and migrates its dedicated `outbox_messages` and `inbox_messages` tables inside its own schema.
   - **Zero Cross-Module Physical Constraints:** Cross-module EF navigation properties or `.HasForeignKey` are strictly prohibited. Inter-module references must be logical IDs (`Guid`). Synchronous reads use `Contracts` interfaces; asynchronous updates use domain events via the Outbox.
5. **Multi-Database Agnosticism:** Persistence must support **SQL Server**, **Oracle**, and **PostgreSQL**. No provider-specific SQL dialects. Schemas are created idempotently (`CREATE SCHEMA IF NOT EXISTS`). Run migrations through `scripe db` CLI.

### 3.2 Frontend Invariants
1. **Sub-Module Isolation:** Every feature lives in `src/modules/{module}/{sub-module}/`. Module root contains ONLY `di.ts`, `index.ts`, and sub-modules. **NEVER** create root-level `src/` or `locales/` inside any module directory.
2. **Strict SOLID Data Flow:** `View → ViewModel (hook) → Repository → Service → IApiService → HTTP`.
   - **NEVER** import `IApiService`, `getModuleApiService`, or DTO models into Views or ViewModels.
   - **NEVER** make direct HTTP or `fetch()` calls inside presentation hooks.
3. **Mandatory `@core/ui/*` Design System:** All components MUST use shared UI primitives (`@core/ui/button`, `@core/ui/input`, `@core/ui/dialog`, etc.). Native HTML form elements (`<input>`, `<button>`, `<select>`, `<textarea>`) are prohibited.
4. **React 19 & Compiler Discipline:**
   - Do NOT wrap lightweight derived values (`.find()`, string formatting) in manual `useMemo`.
   - **NEVER** pass optional-chaining or nested property paths (`[field?.id]`) into dependency arrays.
5. **Decoupled Documentation Portal:** Documentation is housed in the standalone submodule `SCRIPE-Docs-Portal` (`docs.scripe.org` / `localhost:3002`). `SCRIPE-Frontend` performs redirects to `NEXT_PUBLIC_DOCS_URL` and contains zero legacy docs pages or content models.
6. **Nexus Token System & Card Anatomy:**
   - Always map surfaces to `--nx-ground` (canvas), `--nx-surface` (cards), and `--nx-raised` (nested containers/headers). Never hardcode dark theme colors (`bg-[#0c101a]`, `text-white`, `border-slate-*`) that break Light Theme.
   - Text hierarchy must use `--nx-ink` (primary/headings), `--nx-ink-2` (secondary/body), and `--nx-ink-3` (muted/metadata).
   - Card anatomy: Cards at rest are flat matte slabs bounded by hairline borders (`border-nx-line`). Resting box shadows (`shadow-xs`, `shadow-sm`, `shadow-md`) and pseudo-gradient accent bars are strictly prohibited. Hover brightens the hairline (`hover:border-nx-line-hi`).
   - High Contrast Rule: Signal Lime (`--nx-accent`, `--nx-accent-fill`) MUST always use ink text (`text-nx-on-fill`), never white text (`text-white`).
   - Semantic Status Tokens: Feature statuses, alerts, and badges MUST use semantic tokens (`success`, `warning`, `destructive`, `info`, `primary`). Raw palette hexes (`#0ea5e9`, `#8b5cf6`, `#10b981`) and raw Tailwind color scales are prohibited.

### 3.3 Data & Performance Invariants
1. **UTC DateTime Discipline:** Always store and compute timestamps in UTC (`DateTime.UtcNow`).
2. **Auditable Base Entities:** All domain entities must inherit from `AuditableEntity` (GUID PK `Id`, `CreatedAt`, `CreatedBy`, `UpdatedAt`, `UpdatedBy`, soft-delete `IsDeleted`, `RowVersion`).
3. **Query Optimization:** Read queries must use `AsNoTracking()` and pagination (`pageSize` guarded to $\le 100$). Never execute unconstrained queries or `.Include()` without projection.

---

## 4. Security & Multi-Tenancy Invariants

1. **5-Layer Defense:**
   - **Layer 1 (Network):** TLS 1.3, rate limits (`per-user`, `login`, `global`), strict CORS origins.
   - **Layer 2 (Auth):** Short-lived JWT (15 min) + httpOnly refresh tokens (30 days), optional 2FA/TOTP.
   - **Layer 3 (PBAC):** Declarative authorization combining RBAC, GBAC, and ABAC. Backend is authoritative.
   - **Layer 4 (Data):** Strict tenant isolation (`TenantId` query filters). Zero cross-tenant leakage. AES-GCM encryption.
   - **Layer 5 (Audit):** Immutable audit log for sensitive operations with actor, tenant context, and diffs.
2. **Credential Safety:** Never commit `.env` files, JWT secrets, passwords, or connection strings.

---

## 5. Modular Rules & Workflows Index

### Architecture Rules (`.agents/rules/`)
| Rule | Scope |
|---|---|
| [api-conventions.md](.agents/rules/api-conventions.md) | Result<T> pattern, endpoint structure, rate limits |
| [backend-architecture.md](.agents/rules/backend-architecture.md) | Clean Architecture 3-project setup, AstraFlow CQRS |
| [cli-tools.md](.agents/rules/cli-tools.md) | CLI commands (`scripe build`, `test`, `db`, `new-module`) |
| [code-documentation.md](.agents/rules/code-documentation.md) | Docs portal architecture and writing standards |
| [deployment-and-environment.md](.agents/rules/deployment-and-environment.md) | Multi-DB config (SQL Server, Oracle, PG), Docker |
| [domain-modeling-and-performance.md](.agents/rules/domain-modeling-and-performance.md) | AuditableEntity, specifications, events, UTC, queries |
| [frontend-architecture.md](.agents/rules/frontend-architecture.md) | Sub-module structure, DI container, MVVM data flow |
| [frontend-patterns.md](.agents/rules/frontend-patterns.md) | Zustand, TanStack Query, CRUD engine, React Compiler |
| [security-and-infrastructure.md](.agents/rules/security-and-infrastructure.md) | 5-layer security, PBAC policies, tenant isolation |
| [shared-foundations-generation.md](.agents/rules/shared-foundations-generation.md) | Capability decisions for module, feature, lookup, search and event scaffolding |
| [ui-components.md](.agents/rules/ui-components.md) | Mandatory `@core/ui/*` primitives, design system tokens |

### Standard Workflows (`.agents/workflows/`)
| Workflow | Scope |
|---|---|
| [add-feature.md](.agents/workflows/add-feature.md) | Full-stack feature sequence across domain, app, UI |
| [add-module.md](.agents/workflows/add-module.md) | Scaffold new module with DI auto-wiring and endpoints |
| [add-entity-field.md](.agents/workflows/add-entity-field.md) | Model modifications, EF mapping, multi-DB migrations |
| [add-permissions-and-features.md](.agents/workflows/add-permissions-and-features.md) | Register PBAC permissions in backend seeds and UI gates |
| [add-file-upload.md](.agents/workflows/add-file-upload.md) | File upload flows with MIME validation and storage |
| [add-event-notification.md](.agents/workflows/add-event-notification.md) | Domain events, Outbox dispatchers, notification bus |
| [build-and-verify.md](.agents/workflows/build-and-verify.md) | Pre-commit verification checklist (lint, test, build) |
| [run-migrations.md](.agents/workflows/run-migrations.md) | Multi-DB migration generation and execution workflow |
| [setup-workspace.md](.agents/workflows/setup-workspace.md) | Developer workspace setup and environment bootstrap |
| [update-locales.md](.agents/workflows/update-locales.md) | Bilingual (EN/AR) locale keys and zero-flash registry |
| [deploy-production.md](.agents/workflows/deploy-production.md) | Production deployment gates, Docker, health checks |

---

## 6. Active Sprint & Milestone Reference

For active milestone scope, Wave 2A–2E tasks, and the 8 authority blueprints, see [reports/CURRENT_SPRINT.md](reports/CURRENT_SPRINT.md).

---

## 7. Universal 5-Domain Autonomous Routing Matrix

Every agent turn must autonomously classify user requests into one or more domains and execute with the corresponding specialized skills:

| Domain | Auto-Activated Skills | Mandatory Protocol |
|---|---|---|
| **Backend** | `scripe-backend`, `senior-backend`, `dotnet-backend-patterns`, `cqrs-implementation`, `tdd-workflow` | 3-project boundary, AstraFlow CQRS, Result pattern (`Result<T>`), UTC timestamps, multi-DB agnosticism. |
| **Frontend** | `scripe-frontend`, `senior-frontend`, `react-patterns`, `tanstack-query-expert`, `tailwind-design-system` | Sub-module isolation, MVVM flow, 100% `@core/ui/*` mandate, React 19 compiler safety, bilingual locales. |
| **Architecture** | `senior-architect`, `c4-container`, `ddd-strategic-design`, `brainstorming`, `api-design-principles` | C4 containers, multi-tenancy PBAC boundaries, Outbox domain events, persistent ADR ledger. |
| **Verification** | `scripe-verification-loop`, `senior-qa`, `playwright-e2e`, `verification-loop`, `api-contract-validator` | 5-stage gate: `dotnet build`, `pnpm build`, `scripe db status`, test execution, `scripe check`. |
| **Swarms & Management** | `scripe-orchestrator`, `agent-squad`, `team-agent-orchestration`, `subagent-orchestrator`, `orch-pipeline` | Phased subagent swarms: Architect → Backend Lead → Frontend Lead → QA Guardian. |

