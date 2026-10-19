# SCRIPE Active Project Memory (Context Store)

> Live disk-backed memory layer for all AI agents working on the SCRIPE codebase. Preserves state across chat sessions and tool resets.

---

## 1. Monorepo Identity & Active Stack

- **Platform:** SCRIPE Sports Operations OS
- **Pillars:**
  - *SCRIPE Venue:* Facility topology, resource scheduling, conflict engine, booking lifecycle.
  - *SCRIPE Academy:* Multi-sport academy operations, athlete registration, rosters, term schedules.
  - *SCRIPE Football Intelligence:* Tactics, pitch builder, position trials, drills, evaluations.
- **Backend Stack:** .NET 10, EF Core, AstraFlow CQRS, C# 13, Multi-DB persistence (SQL Server, Oracle, PostgreSQL).
- **Frontend Stack:** Next.js 15/16 App Router, React 19, Tailwind CSS, `@core/ui/*` design system, TanStack Query.
- **Mobile Stack:** Flutter, Dart 3 (Coach App).
- **DevOps/CLI:** Node.js (`SCRIPE-Dev-Tools/scripe.js`).

---

## 2. Global AI Capabilities

- **Total Synchronized Skills:** 3,348+ skills active across:
  - Antigravity: `C:\Users\seifmoustafa\.agents\skills`
  - OpenAI Codex: `C:\Users\seifmoustafa\.codex\skills`
  - Claude Code: `C:\Users\seifmoustafa\.claude\skills`
  - Repository Local: `d:\01_PROJECTS\SCRIPE\.agents\skills`
- **Proprietary SCRIPE Skills:**
  - `scripe-backend`: 3-project boundary, Result pattern, multi-DB agnosticism.
  - `scripe-frontend`: Sub-module isolation, SOLID data flow, `@core/ui/*` mandate.
  - `scripe-orchestrator`: 4-phase swarm orchestration.
  - `scripe-verification-loop`: 5-stage automated zero-defect quality gate.

---

## 3. High-Priority Architecture Invariants

1. **Backend Result Pattern:** Zero business exceptions. All handlers return `Result<T>` or `Result`.
2. **Frontend DI & Data Flow:** `View -> ViewModel -> Repository -> Service -> IApiService`. No DTO leaks or direct fetch in presentation code.
3. **Design System:** Prohibit native HTML inputs (`<input>`, `<button>`, `<select>`). Always use `@core/ui/*`.
4. **Timezone Rule:** All server storage and calculations strictly in UTC (`DateTime.UtcNow`).
5. **Multi-DB Support:** Zero engine-specific SQL dialects.

---

## 4. Universal 5-Domain Routing Matrix (Active across all Agents)

| Domain | Auto-Activated Skills | Core Enforcement |
|---|---|---|
| **Backend** | `scripe-backend`, `senior-backend`, `dotnet-backend-patterns`, `cqrs-implementation`, `tdd-workflow` | 3-project boundary, AstraFlow CQRS, Result pattern (`Result<T>`), UTC timestamps, multi-DB migrations. |
| **Frontend** | `scripe-frontend`, `senior-frontend`, `react-patterns`, `tanstack-query-expert`, `tailwind-design-system` | Sub-module isolation, MVVM flow, 100% `@core/ui/*` mandate, React 19 compiler safety, bilingual locales. |
| **Architecture** | `senior-architect`, `c4-container`, `ddd-strategic-design`, `brainstorming`, `api-design-principles` | C4 containers, multi-tenancy PBAC boundaries, Outbox domain events, persistent ADR ledger. |
| **Verification** | `scripe-verification-loop`, `senior-qa`, `playwright-e2e`, `verification-loop`, `api-contract-validator` | 5-stage gate: `dotnet build`, `pnpm build`, `scripe db status`, test execution, `scripe check`. |
| **Swarms & Management** | `scripe-orchestrator`, `agent-squad`, `team-agent-orchestration`, `subagent-orchestrator`, `orch-pipeline` | Phased subagent swarms: Architect → Backend Lead → Frontend Lead → QA Guardian. |
