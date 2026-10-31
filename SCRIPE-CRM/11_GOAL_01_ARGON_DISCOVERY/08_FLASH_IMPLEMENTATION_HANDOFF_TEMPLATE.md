# 08 — Vertical-Slice Implementation Handoff Template (`R2 + Goal 03 Sync`)

> **Purpose**: Populate this exact handoff template when delegating an individually approved vertical slice (`Slice 0`–`Slice 7`) after `SCRIPE-731` Final C1 Freeze is explicitly approved (`D1`–`D6` = `B/B/B/B/B/C` and `PD-1`–`PD-6` were approved in conversation on `2026-10-27` per `01_FOUNDER_DECISION_RECORD.md`). Concrete candidate briefs for `SCRIPE-748` and `SCRIPE-733` (`NOT AUTHORIZED UNTIL C1 FROZEN & PREREQUISITES ACCEPTED`) are prepared in [`08_SPRINT_AND_DELIVERY_WAVE_PLAN.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/08_SPRINT_AND_DELIVERY_WAVE_PLAN.md).  
> **Revision**: **`R2 + Goal 03 Sync (2026-10-27)`** — References allocated `SCRIPE-748` (Backend Foundation) + `05_CRM_C1_RELEASE_CANDIDATE.md`, uses `[PermissionRequired]` (`AuthorizationAttributes.cs:11`) and exact solution test paths (`SCRIPE-Backend/tests/CRM.{Domain,Application}.Tests`), and preserves the mandatory Vertical-Slice Real-API Integration Gate.

---

## Implementation Handoff Brief Template

```markdown
# SCRIPE CRM — VERTICAL SLICE IMPLEMENTATION BRIEF
## Slice [X]: [Slice Name] (`SCRIPE-[732..748]`)
## Assigned Track: [Backend (`codex-backend`) | Frontend (`antigravity-frontend`)]

### 1. Authorization & Pre-Flight Gate Status (HARD STOP IF NOT FROZEN)
- **Founder RC2 Decision Record (`SCRIPE-730` — `D1`..`D6` = `B/B/B/B/B/C` & `PD-1`..`PD-6`)**: APPROVED BY OWNER IN CONVERSATION ON 2026-10-27 (`01_FOUNDER_DECISION_RECORD.md`, `SCRIPE-730` comment `10548`)
- **Frozen C1 Contract (`SCRIPE-731`)**: [MUST BE EXPLICITLY FROZEN — Ref: 05_CRM_C1_RELEASE_CANDIDATE.md]
- **Upstream Blocking Jira Issues**: [Confirm all inward `is blocked by` keys = Done; confirm SCRIPE-748 = Backend Foundation and SCRIPE-744 = Frontend-only]

---

### 2. Separated Track Responsibilities & Vertical-Slice Integration Gate

#### Track A — Backend (`codex-backend`) Allowed Paths
- `SCRIPE-Backend/src/Modules/CRM/CRM.Domain/...`
- `SCRIPE-Backend/src/Modules/CRM/CRM.Application/...`
- `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/...`
- `SCRIPE-Backend/src/Host/API/Controllers/CRM/...`
- `SCRIPE-Backend/tests/CRM.Domain.Tests/...` and `SCRIPE-Backend/tests/CRM.Application.Tests/...`
- *(Slice 0 `SCRIPE-732` only)*: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/...` & `SCRIPE-Backend/src/Modules/PartyKernel/...`

#### Track B — Frontend (`antigravity-frontend`) Allowed Paths
- `SCRIPE-Frontend/src/modules/crm/di.ts` and `index.ts` (root barrels/DI ONLY — zero root `src/` or `locales/`)
- `SCRIPE-Frontend/src/modules/crm/<sub-module>/**`
- `SCRIPE-Frontend/src/app/(modules)/crm/**`
- `SCRIPE-Frontend/src/core/locales/module-registry.ts`

#### Mandatory Vertical-Slice Integration Gate (Joint Exit Condition)
- Backend and Frontend implement in parallel against the frozen C1 DTO/route contract, then execute real Frontend-to-Backend HTTP verification (zero mock services/repositories in acceptance) covering `200/201`, `403`, `404` (non-enumerating), `409` (`RowVersion` / idempotency mismatch), and `422` (missing stage exit fields).

#### Forbidden Actions & Out-of-Scope Paths
1. Do **NOT** modify `SCRIPE-Backend/src/Modules/Entitlements/**` or delete `PlatformLead`, `LeadActivity`, `LeadCommunicationLog`, or `LeadsController` outside `SCRIPE-742`/`743`.
2. Do **NOT** reference `PartyKernel.Infrastructure` or `PartyKernelDbContext` from `CRM`, write directly to `party.*` tables, or open cross-`DbContext` transactions between `CrmDbContext` and `PartyKernelDbContext`.
3. Do **NOT** modify `BaseDbContext`, `PermissionAuthorizationHandler`, or `IPartyReader` in `Core` without an owner-approved ADR.
4. Do **NOT** touch other active git worktrees or run destructive git/DB commands (`git reset --hard`, `scripe db reset`).
5. Do **NOT** invent routes, permissions (use `.read` on all CRM HTTP controller routes per RC2, follow `05_CRM_C1_RELEASE_CANDIDATE.md` §3.2 normative `Option A` `.view`/`.update` polymorphic bridge permissions, and **never** add `crm.records.read_all`), DTO properties, or stage keys outside frozen C1 + `14_C1_WIRE_DTO_CATALOG.md`.

---

### 3. Mandatory Backend Architecture Invariants (`AGENTS.md`, `06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md`)
1. **Result Pattern Only**: Handlers return `Result<T>` / `Result`; never throw exceptions for business flow control.
2. **Tenant Isolation, `D4` Object ACL & Soft Delete (`BaseDbContext.cs:151-154, 451-483`)**:
   - `CrmDbContext` sets `IncludeOutboxInMigrations => true` (ADR-011), calls `ApplyTenantFilters(modelBuilder)`, and marks `TenantId` `IsRequired()`.
   - Because `BaseDbContext.cs:151-154` intentionally omits a global `!IsDeleted` filter for Oracle boolean compatibility, every query/handler MUST fail closed when `_currentUser.TenantId == null` and explicitly apply `.Where(x => x.TenantId == tenantId && !x.IsDeleted)` plus `ICrmRecordVisibilityPolicy` (`D4`) **before** count, sort, page, lookup, report `SUM`/`COUNT`, or export.
3. **Encrypted IDs & Concurrency**:
   - Encrypt/decrypt all route & DTO IDs via `IIdEncryptionService`; return non-enumerating `404` on foreign, deleted, malformed, or out-of-scope IDs.
   - Require Base64 `expectedRowVersion` on mutable updates (`PUT`, `/qualify`, `/link-party`, `/stage`, `/close`, `/reopen`, `/owner`, `/fulfillment-requests`); return `409 Conflict` (`crm.concurrency_conflict`) on mismatch.
4. **Canonical Pipeline & Stage Contract (`RC2:74-78,122`)**:
   - Seed the **5 active `StageKey`s**: `default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`. `default.closed_won` and `default.closed_lost` are terminal outcomes via `POST /api/v1/crm/opportunities/{id}/close`—never active Kanban columns.
   - Stage transitions use `POST /api/v1/crm/opportunities/{id}/stage` (`{ targetStageKey, expectedRowVersion, reason? }`) with `crm.opportunities.stage` and require `crm.opportunities.stage.override` + `reason` to skip stages or move backward.
   - Enforce signed `PD-1` rule for when `Opportunity.PartyId` / `AccountId` transitions from optional (`RC2:107`) to required.
5. **Durable Idempotency & PartyKernel Per-Step Recovery**:
   - Persist `CrmIdempotencyReceipt` (`(TenantId, OperationKey, IdempotencyKeyHash)`) in the business transaction; reauthorize replays under current caller authority; return `409` on payload hash mismatch.
   - Use `ICrmPartyReadService` for FLS-masked Party reads/searches and `ICrmPartyWriteFacade` with deterministic per-step keys (`:org`, `:person`, `:contact:{n}`, `:rel`) so mid-sequence crashes recover cleanly on retry without duplicating Parties or auto-deleting canonical rows.
6. **Multi-Provider Verification (`shared-foundations-generation.md:23`)**:
   - Generate migrations via `scripe db` for `PostgreSql`, `SqlServer`, and `Oracle`. Run live integration tests against an approved disposable **PostgreSQL** instance; review `SqlServer`/`Oracle` artifacts and explicitly mark runtime execution `NOT_VERIFIED` when those engines were not run.

---

### 4. Mandatory Frontend & Figma MCP Invariants (`ui-components.md`, `frontend-architecture.md`)
1. **Target Figma Nodes & RC2 Subordination**:
   - Desktop / Dialogs / Mobile / AR RTL nodes per `02_FIGMA_MCP_SCREEN_COMPONENT_INTERACTION_AUDIT.md`, plus all 4 data states (`#46:453` Empty, `#46:466` Loading, `#46:479` Error, `#46:492` Access Denied).
   - Subordinate Figma `#8:2` (6th `Closed Won` column) and `#10:2` (4 pipelines) to RC2 per `#48:431`: render 5 active stage columns + terminal `Close Won` / `Close Lost` actions.
2. **Sub-Module MVVM & Design System**:
   - Strict `View -> ViewModel -> Repository -> Mapper -> Service -> IApiService` (`getModuleApiService("CRM")`).
   - Use `@core/ui/*` primitives and `--nx-*` tokens only (zero raw Figma hexes, zero resting card shadows, `text-nx-on-fill` on Signal Lime, logical RTL classes `ps-*`/`pe-*`/`ms-*`/`me-*`).
   - Kanban stage movement must support pointer drag-and-drop AND keyboard `"Move Stage"` menu with `aria-live` announcements and rollback + `#76:1196` guard banner on `403`/`409`/`422`.

---

### 5. Required Verification Gate Before Handback
1. `dotnet build SCRIPE-Backend/SCRIPE-Backend.slnx -c Release` (0 errors)
2. `dotnet test SCRIPE-Backend/SCRIPE-Backend.slnx -c Release --no-build --filter "FullyQualifiedName~CRM"` (unit + disposable PostgreSQL integration tests green)
3. `pnpm --dir SCRIPE-Frontend build` (0 errors)
4. `node SCRIPE-Dev-Tools/scripe.js validate-locales` (100% EN/AR parity)
```
