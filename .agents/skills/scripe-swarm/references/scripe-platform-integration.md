# SCRIPE Platform Integration, Companion Skills & Final Deliverables

> Reference guide for `.agents/skills/scripe-swarm/references/scripe-platform-integration.md`.

---

## 1. Department-to-SCRIPE Platform Mapping

When executing inside the **SCRIPE** monorepo (`d:\01_PROJECTS\SCRIPE`), every Swarm department inherits SCRIPE's mandatory architecture, CLI toolchain, and scoped rules:

| Swarm Department | SCRIPE Paths & Tech Stack | Mandatory Skills & Rules | Primary `scripe` CLI Commands |
|---|---|---|---|
| **Discovery & Architecture** | Monorepo root, `docs/adr/`, `SCRIPE-Docs-Portal/` | `scripe-hub`, `scripe-find-skills`, `scripe-architecture-review`, `scripe-contracts-integration` | `scripe list modules`, `scripe list features <Mod>`, `scripe skill find "<q>"`, `scripe arch-check` |
| **Backend & Database** | `SCRIPE-Backend/` (.NET 10, AstraFlow, EF Core, SQL Server / Oracle / PostgreSQL) | `scripe-backend`, `scripe-scaffolding`, `scripe-codegen`, `scripe-database`, `backend-architecture.md`, `api-conventions.md`, `domain-modeling-and-performance.md`, `astraflow-ecosystem-and-evolution.md` | `scripe new-module`, `scripe new-feature`, `scripe evolve-entity`, `scripe new-cqrs`, `scripe new-event`, `scripe db add-migration`, `scripe db update`, `scripe db diff --all-providers`, `scripe db seed` |
| **Frontend** | `SCRIPE-Frontend/` (Vite + TanStack Router, React 19, Tailwind 4.3.5, Inversify DI, Zustand, TanStack Query) | `scripe-frontend`, `frontend-architecture.md`, `frontend-patterns.md`, `ui-components.md` | `scripe new-component`, `scripe new-hook`, `scripe new-page`, `scripe validate-locales`, `scripe build frontend` |
| **Mobile** | `SCRIPE-Coach-App/` (Flutter, Dart 3, offline SQLite sync) | `scripe-mobile-flutter`, `flutter-expert` | `scripe new-screen`, `scripe build mobile` |
| **Security & Privacy** | 5-Layer Defense, PBAC, Tenant Isolation, AES-GCM, Audit Logs | `scripe-security-crypto`, `scripe-security-audit`, `security-and-infrastructure.md` | `scripe list permissions`, `scripe crypto status`, `scripe crypto verify`, `scripe audit` |
| **Quality, QA & Governance** | Monorepo AST checks, unit/integration/E2E suites, UAT | `scripe-quality`, `scripe-verification-loop`, `scripe-evals`, `naming-conventions.md`, `uat-readiness-and-seeding.md` | `scripe build backend`, `scripe build frontend`, `scripe arch-check`, `scripe test --all`, `scripe check`, `scripe e2e` |
| **Infrastructure & DevEx** | `SCRIPE-Dev-Tools/`, Docker Compose, OpenTelemetry, Redis | `scripe-devops-infra`, `scripe-observability-performance`, `deployment-and-environment.md`, `cli-feedback-and-evolution.md` | `scripe docker up`, `scripe env validate`, `scripe health --ready`, `scripe cache stats`, `scripe doctor --full` |
| **Docs & Archify SSOT** | `SCRIPE-Docs-Portal/` (`:3002`, `public/archify-hub/`, `src/data/archify-catalog.ts`) | `scripe-docs`, `archify`, `archify-docs-portal-ssot.md`, `code-documentation.md` | `scripe docs sync`, `scripe docs validate`, `scripe build docs` |

---

## 2. Non-Negotiable SCRIPE Engineering Invariants

1. **CLI-First & Feedback Protocol:** Always generate boilerplate, migrations, and checks via `scripe <cmd>`. If any command fails or lacks an option, never silently hide it—report using `.agents/rules/cli-feedback-and-evolution.md` and apply a clean workaround.
2. **Backend Invariants:**
   - Strict 3-project boundary (`Domain`, `Application`, `Infrastructure`); zero cross-module EF `.HasForeignKey` or navigation properties (logical `Guid` IDs + `Contracts` + Outbox/Inbox).
   - **AstraFlow Total Ecosystem Lock:** Use `AstraFlow.*` packages and follow [Dependency upgrades](../../../../AGENTS.md#dependency-upgrades) for coordinated package and CLI changes. Never introduce MediatR, AutoMapper, or AwesomeAssertions. Report AstraFlow bugs per `astraflow-ecosystem-and-evolution.md`.
   - Handlers return `Result<T>` / `Result` (zero business exceptions); mutating commands implement `IIdempotentCommand` (`BE-035`) + `IRequireFeature`; controllers declare `[BelongsToModule]`, `[Resource]`, `[PermissionRequired]`, encrypted IDs (`EncryptedGuidModelBinder`), and `this.ErrorResult(...)`.
   - Dual-Mode Multi-DB parity (`BE-043`) across SQL Server, PostgreSQL, and Oracle; `[AuditRedacted]` (`BE-040`) + `CsvFormulaGuard.Neutralize`; `AuditableEntity` + UTC DateTimes + `AsNoTracking()`.
3. **Frontend Invariants:**
   - Strict sub-module isolation + 5-layer SOLID MVVM (`View -> ViewModel -> Repository -> Service -> IApiService -> HTTP`). Zero `getModuleApiService` or DTOs in Views/ViewModels.
   - 100% `@core/ui/*` primitives (`TanStackCrudTable`, `useEnhancedToast()`, zero native `<input>`/`<button>`/`<select>`/`<textarea>`).
   - Nexus flat matte card anatomy (`--nx-ground`, `--nx-surface`, `--nx-raised`, `border-nx-line`, zero resting shadows, `text-nx-on-fill` on Signal Lime, Tailwind 4.3.5 `FE-037` compliance).
   - 100% EN/AR locale parity in `locales/*.en.ts` and `*.ar.ts` via `t("...")`; zero inline `isAr ? "..." : "..."` static copy ternaries.
   - React 19 compiler discipline (no manual `useMemo` for trivial values, no optional-chaining paths in dependency arrays); query keys scoped with `useCurrentTenantId()`.
4. **Domain-First Naming (`BE-036` / `FE-034`):** Never name files, types, or tests after ephemeral `Wave*`, `Phase*`, `Task*`, `Sprint*`, `Ticket*`, or `Milestone*` delivery labels.
5. **11-Point UAT Readiness & Seeding Protocol:** Every functional vertical slice must wire `IModulePermissionProvider`, `IModuleFeatureProvider`, `EditionSeeder`, Quotas, `IModuleMenuProvider` + `PAGE_PERMISSIONS`, idempotent Production (`IModuleSeeder`) + Dev (`IModuleDevDataSeeder`) seeders (2x clean-DB safe), real unmocked browser UAT (`:5035` + `:3000`) with PNG screenshots, and folder-encapsulated Delivery Report + ZIP Evidence Pack mirrored to the session Brain.
6. **Archify Portal SSOT:** Any multi-section architectural explainer, comparison, or diagram authored during the swarm MUST be verified with `check-render-output.mjs`, published under `SCRIPE-Docs-Portal/public/archify-hub/`, and registered in `SCRIPE-Docs-Portal/src/data/archify-catalog.ts` under `fullstack`, `backend`, or `frontend`.

---

## 3. Companion Skills & Tooling Matrix

Check availability in the current workspace before invoking—never assume an unlisted skill or tool exists:

| Capability | Skill / Tool | Swarm Usage |
|---|---|---|
| Swarm Hive Management | `swarm` tool (`/swarm`) | `models`, `title`, `add`, `status`, `model`, `kill` |
| Discovery & Brainstorming | `/brainstorming`, `scripe-find-skills` | Ambiguity resolution & deterministic skill/CLI lookup |
| Structured Planning | `/plan`, `create-plan` | Architecture blueprints & critical-path sequencing |
| Fresh-Eyes Goldfish Review | `/egm-review`, `/egm-bootstrap` | Independent final review from uninvolved perspectives |
| Visual Design Critique | `/unslop`, `ui-ux-pro-max`, `design-system` | Eliminating generic AI UI slop & verifying Nexus polish |
| Architecture Diagrams & Explainers | `/archify` | Validated HTML explainers & diagrams in Docs Portal `/archify` |
| Browser & E2E QA | `/playwright-e2e`, `/playwright-cli`, `/playwright-skill` | Real unmocked browser flows, responsive/theme/RTL screenshots |
| Persistent Learning | `/learn` | Distilling confirmed root causes or toolchain fixes into rules |

---

## 4. Consolidated 20-Item Final Deliverables & Evidence Package

Assemble one clean, navigable deliverables package (avoid spawning dozens of fragmented reports):

1. Executive Summary
2. Final Implementation Status
3. Engineering Department & Workstream Summary
4. Requirements-to-Implementation Traceability Matrix
5. Completed Work Packages (`WP-ID` -> Owner -> Reviewer -> QA -> Status)
6. Architectural Decisions & ADRs / Archify Portal Links
7. Business Logic Verification Summary
8. Backend Changes Inventory
9. Frontend (& Mobile if applicable) Changes Inventory
10. Security Audit Findings, Threat Coverage & Resolutions
11. Database, Multi-DB Parity & Migration/Seeding Verification
12. QA, Integration & Regression Test Results
13. UI/UX, Accessibility & Bilingual (EN/AR, RTL/LTR) Review Findings
14. Final Screenshots & Visual Evidence Artifact
15. Build, Lint, Format & `scripe arch-check` / `scripe check` Outputs
16. Repository, Branch & Commit Hash Inventory
17. Environment Variable & Configuration Changes
18. Deployment & Operational Requirements
19. Updated Documentation & Remaining Limitations / Blockers
20. Final Readiness Verdict (Program Manager + Release Assurance + Orchestrator sign-off)
