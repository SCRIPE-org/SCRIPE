# 02 — Codex Real-Code Review Verdict: `SCRIPE-733` (`SCRIPE-748`, `SCRIPE-744`)

- **Document ID**: `SCRIPE-CRM-GOAL05-CODEX-REAL-CODE-VERDICT-2026-10-31`
- **Review Date**: `2026-10-31`
- **Reviewer Role**: Independent Codex Reviewer (Evidence-Based Source & Runtime Acceptance Audit)
- **Evaluated Handoff**: [`01_CODEX_LEAD_INTAKE_REVIEW.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/15_GOAL_05_IMPLEMENTATION_REVIEW/01_CODEX_LEAD_INTAKE_REVIEW.md) *(Argon-authored handoff; treated as claim under audit, not approval)*
- **Normative Candidate Baseline**: [`05_CRM_C1_RELEASE_CANDIDATE.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) + [`14_C1_WIRE_DTO_CATALOG.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md)
- **Contract Freeze Disclosure**: Per [`16_CODEX_C1_RC2_DELTA_VERDICT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/16_CODEX_C1_RC2_DELTA_VERDICT.md#L1-L61), `C1-RC2` remains `C1_BLOCKED` on two inline items (`B2` pipeline reorder vs. Proposal Party gate; `B3` no-Core boundary vs. `Core.Application/Abstractions/Crm/*`) and is not yet `C1-v1.0 FROZEN`.
- **Unequivocal Verdict**: **`SCRIPE-733 PARTIALLY IMPLEMENTED — BLOCKED FOR ACCEPTANCE`** *(Do not transition `SCRIPE-748`, `SCRIPE-744`, or `SCRIPE-733` to Done; do not start `SCRIPE-734` until all P0 defects in `03_FIX_AND_TEST_BACKLOG_FOR_ARGON_FLASH.md` are resolved).*

---

## 1. Repository, Submodule & Worktree Hygiene Audit

| Checkout Path | Active Branch | `HEAD` Commit | Git Status & Submodule Pointer Reality | Unrelated Worktree Safety |
|---|---|---|---|---|
| **Root** (`d:/01_PROJECTS/SCRIPE`) | `feature/agentic-system-v6` | `5c7ccde` | `m SCRIPE-Backend`, `m SCRIPE-Frontend` indicate **dirty working trees inside submodules**, **not** committed gitlink pointer updates. Untracked: `SCRIPE-CRM/14_GOAL_04_IMPLEMENTATION_REVIEW/`, `SCRIPE-CRM/15_GOAL_05_IMPLEMENTATION_REVIEW/`. *(Note: older Goal 04 reports claimed branch `Feature/CRM`, whereas root is on `feature/agentic-system-v6`.)* | Active git worktree: single worktree at `D:/01_PROJECTS/SCRIPE`. |
| **Backend** (`d:/01_PROJECTS/SCRIPE/SCRIPE-Backend`) | `codex/security-audit-remediation` | `48bfe2c3` | Modified: `SCRIPE-Backend.slnx`, `src/Host/API/API.csproj`, `src/Host/API/Extensions/ModuleRegistration.cs`, plus pre-existing Venue/Core files. Untracked CRM: `src/Core/Core.Application/Abstractions/Crm/`, `src/Host/API/Controllers/CRM/`, `src/Modules/CRM/`, `tests/CRM.Application.Tests/`. | **Verified safe**: Zero Venue, Tournament, or WorkOrder files were deleted or overwritten by CRM additions. |
| **Frontend** (`d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend`) | `fix/venue-wave-1` | `b64bb564d` | Modified for CRM: `tsconfig.json`, `src/core/common/types/permissions.ts`, `src/core/locales/module-registry.ts`, `src/core/services/api-factory.ts`. Untracked CRM: `src/modules/crm/`, `src/app/(modules)/(workspace-crm)/`. | **Verified safe**: Pre-existing Venue files and `.backup_tournament/` / `src/app/(modules)/tournament/` remain untouched. |

---

## 2. Jira Scope & Acceptance Reality Check (`https://scripe.atlassian.net`)

Argon's handoff ([`01_CODEX_LEAD_INTAKE_REVIEW.md` §2.1](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/15_GOAL_05_IMPLEMENTATION_REVIEW/01_CODEX_LEAD_INTAKE_REVIEW.md#L21-L33)) misstated multiple Jira summaries compared to the verified `https://scripe.atlassian.net` (`cloudId: 74a16902-07a7-43df-89a6-23a9ecf27432`) issue catalog recorded in [`06_JIRA_ACTUAL_CHANGES_AND_LINK_EVIDENCE.md` §3](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/06_JIRA_ACTUAL_CHANGES_AND_LINK_EVIDENCE.md#L73-L105):

| Issue Key | Argon `01_` Handoff Claim | Verified Authoritative Jira Summary (`https://scripe.atlassian.net`) | Current Code vs. Jira Scope Status |
|---|---|---|---|
| `SCRIPE-748` | *"CRM D4/B Record Visibility & PBAC Enforcement"* | **`CRM Backend Foundation \| Domain/Application/Infrastructure, CrmDbContext, DI, Permissions, Provider Migrations`** | **PARTIAL / BLOCKED**: Foundation tables were bundled into `Initial_CRM_Leads` migration; `CRMModuleSeeder` is an empty stub; `CrmEntityExistenceChecker` is a stub; `CRM.Enabled` defaults to `"false"` and is unseeded in `EditionSeeder`. |
| `SCRIPE-744` | *"CRM P0 Wave 1 Scope & Architecture Package"* | **`CRM frontend \| Figma MCP implementation with real APIs and responsive RTL`** | **PARTIAL / BLOCKED**: `/crm` and `/crm/leads` shells exist, but services swallow API errors into fake empty/`SAR 0` states, `permission-constants.ts` has 27 drifted keys, and `LeadsView`/`CrmShell` violate `@core/ui/*` button & card rules. |
| `SCRIPE-733` | *"CRM Lead Intake (Create, list, qualify, disqualify)"* | **`CRM Lead \| Secure intake, ownership, list/detail and idempotency`** | **PARTIAL / BLOCKED**: Only `GET /leads`, `GET /leads/{id:guid}`, and `POST /leads` exist. Missing `PUT /leads/{id}` (`crm.leads.update`) and `PUT /leads/{id}/owner` (`crm.records.assign`), wire IDs are raw GUIDs, `LeadStatus` & `D1=B` fields drift from C1, and idempotency is non-atomic. *(Note: Qualification and conversion belong to **`SCRIPE-734`**, not `SCRIPE-733`.)* |
| `SCRIPE-734` | *"CRM Lead Conversion to Opportunity & Party"* | **`CRM Lead \| Qualification, duplicate candidates and conversion intent`** | **NOT STARTED** (`Blocked by SCRIPE-732` Party P1 & `SCRIPE-733`). |
| `SCRIPE-735` | *"CRM Opportunity Pipeline Board & Stage Transitions"* | **`CRM Account 360 \| Party-backed summary and relationships`** | Misattributed in Argon's handoff (`737` is Opportunities; `738` is Kanban). |
| `SCRIPE-737` | *"CRM Activity Timeline & Audit Logs"* | **`CRM Opportunities \| Create, qualify, pipeline and close`** | Misattributed in Argon's handoff (`739` is Activity Timeline). |
| `SCRIPE-738` | *"CRM Entitlements & Migration Verification"* | **`CRM Kanban \| Keyboard-accessible drag/drop and authoritative stage errors`** | Misattributed in Argon's handoff (`741`/`742` are Legacy Sales migration). |
| `SCRIPE-745` | *"CRM P0 Wave 2 Scope & Custom Fields"* | **`CRM reporting \| Scope-filtered pipeline and sales metrics`** | Misattributed in Argon's handoff. |
| `SCRIPE-746` | *"Canonical 5-Stage Pipeline Engine"* | **`CRM Pipeline Administration \| Tenant default stages, safe editing and history`** | Only `CanonicalActiveStageKey` enum & `CrmPipelineStage` entity exist; zero endpoints or seeders. |

---

## 3. Four-Gate Verification Scorecard

| Gate | Verdict | Evidence Summary |
|---|---|---|
| **`CODE_REVIEW`** | **FAIL (`BLOCKED`)** | **8 P0** and **2 P1** defects confirmed in source code across wire ID encryption, `LeadStatus`/`D1=B` contract, missing `PUT` endpoints, non-atomic idempotency, tenant `401` vs `403`, D4 team/record grants, missing FLS masking, unseeded `CRM.Enabled`, stubbed `CrmEntityExistenceChecker`, and frontend silent error swallowing. |
| **`RELATIONAL_RUNTIME`** | **NOT RUN / BLOCKED** | No verified isolated disposable PostgreSQL instance is provisioned in the test harness; only EF Core `InMemory` unit tests ran. Static inspection of the 3 generated migrations confirms `tenant_id` is `nullable: true` on all 7 CRM tables and Oracle schema is `"CRM"` instead of `"crm"`. |
| **`BROWSER_E2E`** | **NOT RUN / BLOCKED** | Zero Playwright E2E tests exist for `/crm` or `/crm/leads`; only JSDOM Vitest component tests ran. |
| **`JIRA_ACCEPTANCE`** | **FAIL (`BLOCKED`)** | `SCRIPE-733`, `SCRIPE-748`, and `SCRIPE-744` remain in `Backlog` and cannot be accepted until P0/P1 fixes and runtime/E2E gates pass. |

---

## 4. Accepted Findings (Verified Working in Code)

1. **Canonical 5 Active Pipeline Stage Keys (`PD-2`)**: [`CanonicalActiveStageKey.cs:11-57`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Enums/CanonicalActiveStageKey.cs#L11-L57) and [`CrmPipelineStageTests.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/CRM.Application.Tests/CrmPipelineStageTests.cs) match the 5 approved C1 keys (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`) and enforce `RequiresVerifiedParty` at/after `Proposal` (`SortOrder >= proposalSortOrder`).
2. **Feature Quota Non-Blocking Defaults**: [`CRMFeatureProvider.cs:35-65`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMFeatureProvider.cs#L35-L65) keeps `CRM.Pipelines.Custom = "false"`, `CRM.MaxPipelines = "1"`, `CRM.MaxLeads = "-1"`, and `CRM.MaxOpportunities = "-1"`.
3. **Zero Direct `PartyKernel` Physical DB Coupling**: [`CRM.Application.csproj`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/CRM.Application.csproj) and [`CRM.Infrastructure.csproj`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/CRM.Infrastructure.csproj) have zero project references to `PartyKernel.*`, and [`ModuleRegistration.cs:165-177`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs#L165-L177) enforces a runtime DI guard blocking direct `PartyKernel` DbContext/Repository injection.
4. **32 Backend Permissions Registered Without `read_all`**: [`CRMPermissionProvider.cs:21-389`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMPermissionProvider.cs#L21-L389) registers the 32 C1-RC2 permissions (27 HTTP + 5 polymorphic `.view`/`.update` bridges) with zero `read_all` permissions.

---

## 5. Confirmed P0 / P1 Defects (With Exact File & Line Evidence)

### P0-01 — Wire ID Security Breach (Raw GUIDs & Raw `byte[]` RowVersion on HTTP Boundaries) + Replay `201` Status
- **C1 Requirement**: [`14_C1_WIRE_DTO_CATALOG.md` §1.3 & §3.2](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md#L42-L64) require every CRM wire ID (`id`, `ownerUserId`, `assignedTeamId`, `verifiedPartyId`) to be an encrypted opaque `string` via `IIdEncryptionService`, `rowVersion` to be Base64 `string`, responses wrapped in `ApiResponse<T>`, and idempotent replays on `POST /leads` to return `200 OK` (not `201 Created`).
- **Actual Code**:
  - [`LeadsController.cs:59-74`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs#L59-L74): `[HttpGet("{id:guid}")] public async Task<IActionResult> GetLeadById(Guid id, ...)` accepts a raw `Guid` route parameter and returns unwrapped `Ok(result.Value)`.
  - [`LeadsController.cs:76-103`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs#L76-L103): `CreateLead` always returns `CreatedAtAction(nameof(GetLeadById), new { id = result.Value.Id }, result.Value)` (`201 Created`) even when replaying a cached idempotency receipt.
  - [`CrmLeadDto.cs:8-46`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/DTOs/CrmLeadDto.cs#L8-L46): Exposes raw `Guid Id`, `Guid? VerifiedPartyId`, `Guid? OwnerUserId`, `Guid? OwnerTeamId`, `byte[]? RowVersion`, and `CreateLeadRequestDto` accepts raw `Guid? AssignedTeamId`.
- **Smallest Fix**: Inject `IIdEncryptionService`; change route to `[HttpGet("{id}")]`; decrypt route/request IDs (`400 CRM_INVALID_ENCRYPTED_ID` on failure); encrypt outbound DTO IDs; Base64-encode `RowVersion`; wrap responses in `ApiResponse<T>.Ok(...)`; return `200 OK` on replay vs `201 Created` on fresh creation.

### P0-02 — Lead Lifecycle Contract Drift (`LeadStatus`), `D1=B` Intake Schema Mismatch & Missing `PUT` Endpoints
- **C1 Requirement**: [`05_CRM_C1_RELEASE_CANDIDATE.md` §4.1](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/05_CRM_C1_RELEASE_CANDIDATE.md) and [`14_C1_WIRE_DTO_CATALOG.md` §2.1 & §3.2](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/14_C1_WIRE_DTO_CATALOG.md) define `LeadStatus` as `New = 0, Working = 1, Qualified = 2, Converted = 3, Disqualified = 4`, require `D1=B` dual intake (`SubmissionCompanyName` or `SubmissionContactName` non-empty, without mandatory `Title`/`FirstName`/`LastName`), and require `PUT /api/v1/crm/leads/{id}` (`crm.leads.update`) and `PUT /api/v1/crm/leads/{id}/owner` (`crm.records.assign`) in `SCRIPE-733`.
- **Actual Code**:
  - [`LeadStatus.cs:6-28`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Enums/LeadStatus.cs#L6-L28): Defines `New = 10, Contacted = 20, Qualified = 30, Disqualified = 40` (missing `Working` and `Converted`, wrong numeric values).
  - [`crm-lead.types.ts:5`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/domain/models/crm-lead.types.ts#L5): Defines `export type LeadStatus = "New" | "Contacted" | "Qualified" | "Disqualified";`.
  - [`CrmLead.cs:29-56`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Entities/CrmLead.cs#L29-L56) & [`CreateLeadCommandValidator.cs:12-23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandValidator.cs#L12-L23): Require `Title`, `FirstName`, `LastName` instead of `D1=B` (`SubmissionCompanyName` or `SubmissionContactName`) and lack `QualifiedAtUtc`, `DisqualifiedAtUtc`, `ConvertedAccountId`, `ConvertedContactId`, `ConvertedOpportunityId`, `ConvertedAtUtc`.
  - [`LeadsController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs#L1-L105): Missing `PUT /api/v1/crm/leads/{id}` and `PUT /api/v1/crm/leads/{id}/owner`.

### P0-03 — Idempotency Transaction & Replay Security Defects
- **C1 Requirement**: Mandatory `Idempotency-Key` / `X-Idempotency-Key` (`8..128` chars; `400 CRM_IDEMPOTENCY_KEY_REQUIRED`), SHA-256 hash comparison returning `409 CRM_IDEMPOTENCY_KEY_PAYLOAD_MISMATCH` when reused with different payload, single atomic database transaction for entity + receipt, expiry filtering (`ExpiresAtUtc > utcNow`), replay re-authorization (D4 visibility + FLS), and stable key reuse across frontend retries.
- **Actual Code**:
  - [`CreateLeadCommandHandler.cs:53-70`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs#L53-L70): `IdempotencyKey` is optional (`if (!string.IsNullOrWhiteSpace(request.IdempotencyKey))`); never compares `existingReceipt.PayloadHash != payloadHash`; replays `ResponsePayloadJson` directly without checking D4 visibility or FLS for the current caller.
  - [`CreateLeadCommandHandler.cs:93,120,134`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs#L93-L134): Hashes the entire `CreateLeadCommand` record (including `IdempotencyKey`), commits `_unitOfWork.SaveChangesAsync` at line 93, and then calls `_idempotencyStore.RecordReceiptAsync` at line 134 which calls `_dbContext.SaveChangesAsync` a second time in [`CrmIdempotencyStore.cs:54`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Services/CrmIdempotencyStore.cs#L54) (non-atomic dual transaction).
  - [`CrmIdempotencyStore.cs:22-27`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Services/CrmIdempotencyStore.cs#L22-L27): `GetByKeyAsync` does not filter `r.ExpiresAtUtc > DateTime.UtcNow`.
  - [`CrmLeadService.ts:65`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/data/services/CrmLeadService.ts#L65): Generates a brand-new random `idempotencyKey` on every `createLead` invocation instead of preserving one key per logical form submission attempt across retries.

### P0-04 — Tenant Context (`401` vs `403`), D4 Team/Record Grant Visibility Bugs & Missing FLS (`IRestrictedFieldsResolver`)
- **Actual Code**:
  - [`CreateLeadCommandHandler.cs:40-43`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs#L40-L43), [`GetLeadsQueryHandler.cs:33-36`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadsQueryHandler.cs#L33-L36), [`GetLeadByIdQueryHandler.cs:33-36`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadByIdQueryHandler.cs#L33-L36): Return `Error.Unauthorized("NotAuthenticated", ...)` (`401`) when `EffectiveTenantId` is null/empty on an authenticated request instead of `403 Forbidden` (`CRM_TENANT_CONTEXT_REQUIRED`).
  - [`LeadsController.cs:45-51,63`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs#L45-L63): Constructs `GetLeadsQuery` and `GetLeadByIdQuery` without passing `CallerTeamIds` (always `null`), breaking D4/B team visibility for team-assigned leads (`OwnerTeamId`).
  - [`CrmRecordVisibilityPolicy.cs:116-118`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Services/CrmRecordVisibilityPolicy.cs#L116-L118): `ResolveActiveGrantsAsync` loads `ManagerGrantScopeKind.Record` grants into `GrantedRecordIds` without filtering by `TargetEntityType == CrmGrantEntityType.Lead`.
  - [`LeadsController.cs:22-27`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs#L22-L27) & [`CrmLeadRepository.cs:54-61`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/Repositories/CrmLeadRepository.cs#L54-L61): Missing `[API.Filters.Resource("crm.leads")]`, zero `IRestrictedFieldsResolver` masking (`maskedFieldKeys`), and `CrmLeadRepository.GetPagedAsync` searches `x.Email` unconditionally even if `"email"` is FLS-restricted.

### P0-05 — `CRM.Enabled` Defaults to `"false"`, Unseeded in `EditionSeeder`, `CRMMenuProvider` Uses `"CRM.Access"`, and `FeatureGatePolicyRegistry` Collides
- **Actual Code**:
  - [`CRMFeatureProvider.cs:24`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMFeatureProvider.cs#L24): Sets `CRM.Enabled` `DefaultValue = "false"`, and [`EditionSeeder.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs) seeds zero `CRM.*` features, causing [`FeatureCheckBehavior.cs:81-90`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Behaviors/FeatureCheckBehavior.cs#L81-L90) to reject all non-SuperAdmin tenant requests to `CreateLeadCommand` with `403 Forbidden`.
  - [`CRMMenuProvider.cs:36,53`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMMenuProvider.cs#L36-L55): Uses non-existent feature key `"CRM.Access"` (instead of `"CRM.Enabled"`) and has empty `Children`.
  - [`FeatureGatePolicyRegistry.cs:153`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/FeatureGatePolicyRegistry.cs#L153): Maps bare command name `"CreateLeadCommand"` to `Entitlements.PlatformSales`, colliding with `CRM.Application.Leads.Commands.CreateLeadCommand`.

### P0-06 — `CrmEntityExistenceChecker` Stub Unconditionally Returns `false` for `"crm.lead"`
- **Actual Code**: [`CrmEntityExistenceChecker.cs:27-66`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Services/CrmEntityExistenceChecker.cs#L27-L66) discards `_ = _visibilityPolicy;` and returns `false` / empty `HashSet<Guid>()` for `"crm.lead"`, breaking CustomFields and polymorphic entity attachment to leads.

### P0-07 — Truthful Unavailable State Violation (Frontend Services Swallow Errors into Empty / `"SAR 0"` States) & UI Defects
- **Actual Code**:
  - [`CrmLeadService.ts:42-50`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/data/services/CrmLeadService.ts#L42-L50): `catch { return { items: [], totalCount: 0, page, pageSize, totalPages: 0 }; }` masks network, `401`, `403`, and `500` failures as a `200 OK` zero-leads state (`state.stage = "success"` with `<EmptyState />`).
  - [`CrmOverviewService.ts:14-76`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/overview/src/data/services/CrmOverviewService.ts#L14-L76): Calls unimplemented `/crm/pipelines/default`, catches the failure, and returns `"SAR 0"` and `0` deals as if real metrics were loaded.
  - [`LeadsView.tsx:67-75,100-112,137`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/views/LeadsView.tsx#L67-L137): Does not gate `+ New Lead` with `usePermission(CRM_PERMISSIONS.LEADS_CREATE)`, uses native `<button>` elements for filter pills (violating `@core/ui/button` mandate), and renders `<LeadsTable>` during `loading` and `failed` stages.
  - [`CreateLeadDialog.tsx:71-103`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/components/CreateLeadDialog.tsx#L71-L103): Displays no error banner when `onSubmit` returns `false`, and omits `aria-invalid` / `aria-describedby`.
  - [`CrmShell.tsx:112,124`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/overview/src/presentation/components/CrmShell.tsx#L112-L124): Uses native `<button>` and resting shadow `shadow-nx-sm` (violating Nexus flat hairline rule).

### P0-08 — Frontend / Backend Permission Catalog Drift
- **Actual Code**: [`permission-constants.ts:8-56`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/permission-constants.ts#L8-L56) and [`permissions.ts:195-249`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/common/types/permissions.ts#L195-L249) define 27 outdated keys (`crm.leads.write`, `crm.grants.*`, `crm.records.read_assigned`, etc.) that do not match the 32 C1 permissions in [`CRMPermissionProvider.cs:21-389`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMPermissionProvider.cs#L21-L389) (`crm.leads.update`, `crm.records.assign`, etc.), and `permission-constants.ts` sits at module root (`src/modules/crm/`) violating Frontend Invariant 1 (`di.ts`, `index.ts`, and sub-modules only).

### P1-01 — Multi-DB Migration & Configuration Defects (`nullable: true` on `tenant_id`, Oracle `"CRM"` vs `"crm"`, `IsDeleted` Concurrency Token)
- **Actual Code**:
  - [`PostgreSql/20261030004954_Initial_CRM_Leads.cs:23,55`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Migrations/PostgreSql/20261030004954_Initial_CRM_Leads.cs#L23-L55), [`SqlServer/20261030004930_Initial_CRM_Leads.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Migrations/SqlServer/20261030004930_Initial_CRM_Leads.cs), and [`Oracle/20261030004942_Initial_CRM_Leads.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Migrations/Oracle/20261030004942_Initial_CRM_Leads.cs): All 7 CRM tables (`crm_idempotency_receipts`, `crm_leads`, `crm_legacy_origins`, `crm_party_operation_correlations`, `crm_pipelines`, `crm_pipeline_stages`, `crm_record_manager_grants`) generate `tenant_id` with `nullable: true` because `AuditableEntity<Guid>.TenantId` is `Guid?` and entity configurations omit `.Property(e => e.TenantId).IsRequired()`.
  - [`Oracle/20261030004942_Initial_CRM_Leads.cs:14-19`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Migrations/Oracle/20261030004942_Initial_CRM_Leads.cs#L14-L19): Uses uppercase schema `"CRM"` while [`CRMDbContext.cs:26`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/CRMDbContext.cs#L26) sets `HasDefaultSchema("crm")`.
  - [`CrmLeadConfiguration.cs:63-64`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/EntityConfigurations/CrmLeadConfiguration.cs#L63-L64): Calls `builder.Property(e => e.IsDeleted).IsConcurrencyToken();` (making `IsDeleted` a second concurrency token alongside `RowVersion` instead of relying on soft-delete query filtering).
  - Both `SCRIPE-748` foundation tables and `SCRIPE-733` `crm_leads` are bundled into `Initial_CRM_Leads`.

### P1-02 — Empty `CRMModuleSeeder.cs` & Unvalidated `CrmPipelineStage.ProbabilityPercent`
- **Actual Code**: [`CRMModuleSeeder.cs:32-34`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/CRMModuleSeeder.cs#L32-L34) is an empty no-op stub (`// await MyEntitySeeder.SeedIfEmptyAsync(...)`), and [`CrmPipelineStage.cs:23`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Entities/CrmPipelineStage.cs#L23) does not validate `ProbabilityPercent` (`0..100`).

---

## 6. Verified Commands & Real Results Executed in This Review

| Command Executed | Exit Code | Real Result & Observation |
|---|---|---|
| `dotnet build SCRIPE-Backend/src/Host/API/API.csproj` | `0` | Compiles cleanly (`0 Warning(s), 0 Error(s)`). |
| `dotnet test SCRIPE-Backend/tests/CRM.Application.Tests/CRM.Application.Tests.csproj` | `0` | `34 passed, 0 failed` (`184 ms`). Uses `NSubstitute` and EF `InMemory` — **not** relational DB evidence. |
| `pnpm --prefix SCRIPE-Frontend test src/modules/crm/` | `0` | `2 test files, 5 passed` (`CrmOverviewView.test.tsx`, `LeadsView.test.tsx`). |
| `pnpm --prefix SCRIPE-Frontend exec tsc --noEmit` | `1` | `0` errors in `src/modules/crm/**`; `4` pre-existing errors in unmerged `@modules/tournament/*`. |
| `node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js arch-check --target CRM` | `0` | `100/100` static structure score (`0 errors, 0 warnings`), confirming why static `arch-check` alone does not prove contract or runtime compliance. |

---

## 7. Recommended Single Smallest Next Corrective Slice

Do **not** start `SCRIPE-734` (Lead Qualification & Conversion). Execute **only** the bounded corrective pass in [`03_FIX_AND_TEST_BACKLOG_FOR_ARGON_FLASH.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/15_GOAL_05_IMPLEMENTATION_REVIEW/03_FIX_AND_TEST_BACKLOG_FOR_ARGON_FLASH.md) (`FIX-01` through `FIX-10`) to bring `SCRIPE-748`, `SCRIPE-744`, and `SCRIPE-733` into full contract, security, migration, and UI compliance.
