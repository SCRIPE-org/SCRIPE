# 03 — Fix & Test Backlog for Argon / Flash (`SCRIPE-733`, `SCRIPE-748`, `SCRIPE-744`)

- **Document ID**: `SCRIPE-CRM-GOAL05-CODEX-FIX-BACKLOG-2026-10-31`
- **Companion Verdict**: [`02_CODEX_REAL_CODE_REVIEW_VERDICT.md`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-CRM/15_GOAL_05_IMPLEMENTATION_REVIEW/02_CODEX_REAL_CODE_REVIEW_VERDICT.md)
- **Execution Mandate**: Execute `FIX-01` through `FIX-10` sequentially in a single bounded corrective pass. **Do not start `SCRIPE-734`** until all 10 fixes and their acceptance tests pass.

---

## 1. Sequential Corrective Backlog (`FIX-01` – `FIX-10`)

### `FIX-01` [P0] — Encrypt Wire IDs (`IIdEncryptionService`), Base64 `RowVersion`, `ApiResponse<T>` Envelope & Replay `200 OK`
- **Verified Jira Key**: `SCRIPE-733` (`CRM Lead | Secure intake, ownership, list/detail and idempotency`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/DTOs/CrmLeadDto.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/DTOs/CrmLeadDto.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadsQueryHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadsQueryHandler.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadByIdQueryHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadByIdQueryHandler.cs)
- **Expected Behavior**:
  1. Change `[HttpGet("{id:guid}")]` to `[HttpGet("{id}")]` in `LeadsController.cs`; decrypt route `id` and incoming `assignedTeamId`/`ownerUserId` via `IIdEncryptionService` (`400 CRM_INVALID_ENCRYPTED_ID` on invalid ciphertext or raw GUID).
  2. Change `CrmLeadDto` ID properties (`Id`, `OwnerUserId`, `OwnerTeamId`, `VerifiedPartyId`) from `Guid`/`Guid?` to encrypted `string`/`string?`, and change `RowVersion` from `byte[]?` to Base64 `string`.
  3. Wrap controller responses in `ApiResponse<T>.Ok(...)` and return `200 OK` when `CreateLeadCommandHandler` returns an idempotent replay vs. `201 Created` on initial creation.
- **Acceptance Test**:
  - `CRM.Application.Tests/LeadIntakeTests.cs`: Assert `CrmLeadDto.Id` is encrypted via `IIdEncryptionService` (never a raw GUID string), `RowVersion` is a valid 24-char Base64 string, passing a raw GUID to `GET /api/v1/crm/leads/{id}` returns `400 CRM_INVALID_ENCRYPTED_ID`, and idempotent replay returns `IsReplay = true` (`200 OK`).

---

### `FIX-02` [P0] — Align `LeadStatus` Enum (`0..4`), `D1=B` Intake Schema & Add `PUT /leads/{id}` and `PUT /leads/{id}/owner`
- **Verified Jira Key**: `SCRIPE-733` (`CRM Lead | Secure intake, ownership, list/detail and idempotency`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Enums/LeadStatus.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Enums/LeadStatus.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Entities/CrmLead.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Entities/CrmLead.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommand.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommand.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandValidator.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandValidator.cs)
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/UpdateLeadCommand.cs` + `UpdateLeadCommandHandler.cs` *(new)*
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/AssignLeadOwnerCommand.cs` + `AssignLeadOwnerCommandHandler.cs` *(new)*
  - [`SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs)
  - [`SCRIPE-Frontend/src/modules/crm/leads/src/domain/models/crm-lead.types.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/domain/models/crm-lead.types.ts)
- **Expected Behavior**:
  1. Reconcile `LeadStatus` to exact C1 values: `New = 0, Working = 1, Qualified = 2, Converted = 3, Disqualified = 4` (and update frontend `LeadStatus` union type and status pills/locales accordingly).
  2. Enforce `D1=B` on `CrmLead` and `CreateLeadCommandValidator`: require at least one of `SubmissionCompanyName` (`CompanyName`) or `SubmissionContactName` (`FirstName`/`LastName` or `ContactName`) without failing when a B2B lead omits individual first/last name or a B2C lead omits company name (`422 CRM_LEAD_IDENTITY_REQUIRED` if both are blank). Add lifecycle audit fields (`QualifiedAtUtc`, `DisqualifiedAtUtc`, `ConvertedAccountId`, `ConvertedContactId`, `ConvertedOpportunityId`, `ConvertedAtUtc`).
  3. Add `PUT /api/v1/crm/leads/{id}` (`[PermissionRequired("crm.leads.update")]`) with Base64 `RowVersion` concurrency check (`409 CRM_CONCURRENCY_CONFLICT`) and terminal state guard (`409 CRM_LEAD_ALREADY_TERMINAL`).
  4. Add `PUT /api/v1/crm/leads/{id}/owner` (`[PermissionRequired("crm.records.assign")]`) with Base64 `RowVersion` concurrency check and owner/team assignment update.
- **Acceptance Test**:
  - `CRM.Application.Tests/LeadIntakeTests.cs`: Verify `D1=B` creation succeeds with company-only or contact-only and fails with `CRM_LEAD_IDENTITY_REQUIRED` when both are blank; verify `PUT /leads/{id}` rejects stale `RowVersion` with `409 CRM_CONCURRENCY_CONFLICT` and rejects updates to `Converted`/`Disqualified` leads with `409 CRM_LEAD_ALREADY_TERMINAL`; verify `PUT /leads/{id}/owner` updates `OwnerUserId`/`OwnerTeamId`.

---

### `FIX-03` [P0] — Enforce Atomic Single-Transaction Idempotency, `400` Missing Key, `409` Hash Mismatch & Replay Security
- **Verified Jira Key**: `SCRIPE-733` (`CRM Lead | Secure intake, ownership, list/detail and idempotency`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Services/CrmIdempotencyStore.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Services/CrmIdempotencyStore.cs)
  - [`SCRIPE-Frontend/src/modules/crm/leads/src/data/services/CrmLeadService.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/data/services/CrmLeadService.ts)
  - [`SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsViewModel.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/viewmodels/useLeadsViewModel.ts)
- **Expected Behavior**:
  1. Require `Idempotency-Key` / `X-Idempotency-Key` (`8..128` chars); return `400 CRM_IDEMPOTENCY_KEY_REQUIRED` when missing or invalid.
  2. Compute SHA-256 `payloadHash` over canonical business fields (excluding `IdempotencyKey`).
  3. In `CrmIdempotencyStore.GetByKeyAsync`, filter `r.ExpiresAtUtc > DateTime.UtcNow`.
  4. When an active receipt exists: if `existingReceipt.PayloadHash != payloadHash`, return `409 CRM_IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`; otherwise re-verify caller D4 visibility (`CanViewRecordAsync`) and FLS projection on the target lead before returning the replay DTO (`404` if caller cannot view the lead).
  5. Stage both `CrmLead` and `CrmIdempotencyReceipt` on `CRMDbContext` and persist in **one single** `_unitOfWork.SaveChangesAsync(cancellationToken)` transaction (remove the separate `_dbContext.SaveChangesAsync` inside `CrmIdempotencyStore.RecordReceiptAsync`).
  6. In `useLeadsViewModel.ts` / `CrmLeadService.ts`, generate the idempotency key once per dialog submission attempt and reuse that same key across network retries until the submission succeeds or form payload changes.
- **Acceptance Test**:
  - `CRM.Application.Tests/LeadIntakeTests.cs`: Test missing key (`400`), same key + different payload (`409 CRM_IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`), expired receipt creates a new record, replay by a different non-visible user returns `404`, and `_unitOfWork.SaveChangesAsync` is called exactly once per create.

---

### `FIX-04` [P0] — Fix Tenant Context (`403`), D4 Team/Record Grant Filtering & Wire FLS (`IRestrictedFieldsResolver`)
- **Verified Jira Keys**: `SCRIPE-748` (`CRM Backend Foundation`) & `SCRIPE-733` (`CRM Lead`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Host/API/Controllers/CRM/LeadsController.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Commands/CreateLeadCommandHandler.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadsQueryHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadsQueryHandler.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadByIdQueryHandler.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Leads/Queries/GetLeadByIdQueryHandler.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Services/CrmRecordVisibilityPolicy.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Services/CrmRecordVisibilityPolicy.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/Repositories/CrmLeadRepository.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/Repositories/CrmLeadRepository.cs)
- **Expected Behavior**:
  1. When `_currentUser.Id` is present but `_currentUser.EffectiveTenantId` is null/empty, return `Error.Forbidden("CRM_TENANT_CONTEXT_REQUIRED", ...)` (`403`), not `401`.
  2. Populate `CallerTeamIds` from user claims/context in `LeadsController` (or inside handlers via `ICurrentUser`) so `OwnerTeamId` team visibility works in `GetLeadsQueryHandler` and `GetLeadByIdQueryHandler`.
  3. Add entity-type scoping (`CrmGrantEntityType.Lead`) to `ResolveActiveGrantsAsync` in `CrmRecordVisibilityPolicy.cs:116-118` so a record grant for an Account/Opportunity never grants access to a Lead.
  4. Decorate `LeadsController` with `[API.Filters.Resource("crm.leads")]`, inject `IRestrictedFieldsResolver` into lead handlers, populate `MaskedFieldKeys` while nulling restricted fields on read, reject writes to restricted fields with `403 CRM_FLS_FIELD_WRITE_DENIED`, and skip `x.Email` / `x.Phone` in `CrmLeadRepository.GetPagedAsync` search when restricted.
- **Acceptance Test**:
  - `CRM.Application.Tests/LeadIntakeTests.cs` & `CrmRecordVisibilityTests.cs`: Verify authenticated user without `EffectiveTenantId` receives `403 CRM_TENANT_CONTEXT_REQUIRED`; team member with matching `CallerTeamIds` sees team-owned lead; `CrmGrantEntityType.Account` record grant does not expose a Lead; FLS-restricted `"email"` is nulled in `CrmLeadDto`, listed in `MaskedFieldKeys`, and excluded from search matching.

---

### `FIX-05` [P0/P1] — Fix Multi-DB Migrations (`NOT NULL tenant_id`, Lowercase Oracle `"crm"`, Remove `IsDeleted` Concurrency Token)
- **Verified Jira Keys**: `SCRIPE-748` (`CRM Backend Foundation`) & `SCRIPE-733` (`CRM Lead`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/CRMDbContext.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/CRMDbContext.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/EntityConfigurations/CrmLeadConfiguration.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/EntityConfigurations/CrmLeadConfiguration.cs)
  - All 6 other configurations in [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/EntityConfigurations/`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/EntityConfigurations/)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Migrations/`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Migrations/) (`PostgreSql`, `SqlServer`, `Oracle`)
- **Expected Behavior**:
  1. Configure `builder.Property(e => e.TenantId).IsRequired();` on all 7 CRM entity configurations (or globally in `CRMDbContext.OnModelCreating`) so `tenant_id` is `nullable: false` across PostgreSQL, SQL Server, and Oracle.
  2. Remove `builder.Property(e => e.IsDeleted).IsConcurrencyToken();` from `CrmLeadConfiguration.cs:63-64` and ensure `builder.HasQueryFilter(e => !e.IsDeleted);` is configured.
  3. Ensure `CRMDbContext` preserves lowercase schema `"crm"` across all providers (fixing uppercase `"CRM"` in the Oracle migration).
  4. Regenerate the 3 provider migrations via `scripe db remove-migration -m CRM` + `scripe db add-migration Initial_CRM_Leads -m CRM --no-build`.
- **Acceptance Test**:
  - Inspect generated `PostgreSql`, `SqlServer`, and `Oracle` migrations and model snapshots to verify `tenant_id` has `nullable: false` on all 7 tables, `schema: "crm"` is lowercase on all 3 providers, and `is_deleted` is not marked as a concurrency token.

---

### `FIX-06` [P0] — Seed `CRM.Enabled` in `EditionSeeder`, Fix `CRMMenuProvider` & Disambiguate `FeatureGatePolicyRegistry`
- **Verified Jira Key**: `SCRIPE-748` (`CRM Backend Foundation`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMFeatureProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMFeatureProvider.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMMenuProvider.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Providers/CRMMenuProvider.cs)
  - [`SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs)
  - [`SCRIPE-Backend/src/Core/Core.Application/Common/FeatureGatePolicyRegistry.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Core/Core.Application/Common/FeatureGatePolicyRegistry.cs)
  - [`SCRIPE-Backend/tests/Core.Application.Tests/ProviderSeederParityTests.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/tests/Core.Application.Tests/ProviderSeederParityTests.cs)
- **Expected Behavior**:
  1. Seed `CRM.Enabled`, `CRM.Pipelines.Custom`, `CRM.MaxPipelines`, `CRM.MaxLeads`, and `CRM.MaxOpportunities` in `EditionSeeder.cs` and add `CRMFeatureProvider` to `ProviderSeederParityTests.cs`.
  2. In `CRMMenuProvider.cs:36`, change `FeatureFlag = "CRM.Access"` to `FeatureFlag = "CRM.Enabled"` and populate `Children` for `/crm` (Overview) and `/crm/leads` (Leads).
  3. Disambiguate `CreateLeadCommand` in `FeatureGatePolicyRegistry.cs:153` so `CRM.Application.Leads.Commands.CreateLeadCommand` maps to `"CRM.Enabled"`.
- **Acceptance Test**:
  - Run `dotnet test SCRIPE-Backend/tests/Core.Application.Tests/Core.Application.Tests.csproj --filter ProviderSeederParityTests` and verify `0` failures.

---

### `FIX-07` [P0] — Implement `CrmEntityExistenceChecker` for `"crm.lead"` & Synchronize 32 Permission Constants
- **Verified Jira Keys**: `SCRIPE-748` (`CRM Backend Foundation`) & `SCRIPE-744` (`CRM frontend`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Application/Services/CrmEntityExistenceChecker.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Application/Services/CrmEntityExistenceChecker.cs)
  - [`SCRIPE-Frontend/src/modules/crm/permission-constants.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/permission-constants.ts) *(move into `src/modules/crm/overview/src/domain/constants/permission-constants.ts` or re-export via `index.ts`)*
  - [`SCRIPE-Frontend/src/core/common/types/permissions.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/core/common/types/permissions.ts)
- **Expected Behavior**:
  1. In `CrmEntityExistenceChecker.cs`, query `ICrmLeadRepository` + `ICrmRecordVisibilityPolicy` for `"crm.lead"` so visible non-deleted leads return `true` and non-existent/soft-deleted/out-of-scope leads return `false`.
  2. Synchronize `CRM_PERMISSIONS` in frontend with the exact 32 permission codes defined in `CRMPermissionProvider.cs`, and remove root-level `src/modules/crm/permission-constants.ts` so module root contains only `di.ts`, `index.ts`, and sub-modules (`overview/`, `leads/`).
- **Acceptance Test**:
  - Update `CRM.Application.Tests/CrmEntityExistenceCheckerTests.cs` to assert `ExistsAsync` returns `true` for a visible `CrmLead` and `false` for an out-of-scope or deleted `CrmLead`.

---

### `FIX-08` [P1] — Implement Idempotent Default Pipeline Seeding in `CRMModuleSeeder` & Validate `CrmPipelineStage`
- **Verified Jira Key**: `SCRIPE-748` (`CRM Backend Foundation`)
- **Real Code Paths**:
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/CRMModuleSeeder.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Persistence/CRMModuleSeeder.cs)
  - [`SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Entities/CrmPipelineStage.cs`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Backend/src/Modules/CRM/CRM.Domain/Entities/CrmPipelineStage.cs)
- **Expected Behavior**:
  1. Implement idempotent seeding of the default tenant pipeline and its 5 canonical active stages (`default.discovery`, `default.qualification`, `default.solution_fit`, `default.proposal`, `default.negotiation`) in `CRMModuleSeeder.cs`.
  2. Enforce `0..100` bounds on `CrmPipelineStage.ProbabilityPercent`.
- **Acceptance Test**:
  - Add unit test in `CRM.Application.Tests/CrmPipelineStageTests.cs` verifying `CRMModuleSeeder` idempotently seeds the 5 canonical active stages and `CrmPipelineStage` rejects probability `< 0` or `> 100`.

---

### `FIX-09` [P0/P1] — Fix Frontend Silent Error Masking, Permission Gating, `@core/ui/*` Primitives & Dialog Error UX
- **Verified Jira Keys**: `SCRIPE-744` (`CRM frontend`) & `SCRIPE-733` (`CRM Lead`)
- **Real Code Paths**:
  - [`SCRIPE-Frontend/src/modules/crm/leads/src/data/services/CrmLeadService.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/data/services/CrmLeadService.ts)
  - [`SCRIPE-Frontend/src/modules/crm/overview/src/data/services/CrmOverviewService.ts`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/overview/src/data/services/CrmOverviewService.ts)
  - [`SCRIPE-Frontend/src/modules/crm/leads/src/presentation/views/LeadsView.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/views/LeadsView.tsx)
  - [`SCRIPE-Frontend/src/modules/crm/leads/src/presentation/components/CreateLeadDialog.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/leads/src/presentation/components/CreateLeadDialog.tsx)
  - [`SCRIPE-Frontend/src/modules/crm/overview/src/presentation/components/CrmShell.tsx`](file:///d:/01_PROJECTS/SCRIPE/SCRIPE-Frontend/src/modules/crm/overview/src/presentation/components/CrmShell.tsx)
- **Expected Behavior**:
  1. Remove the `try/catch` blocks in `CrmLeadService.getLeads` (`lines 42-50`) and `CrmOverviewService.getOverviewSummary` (`lines 14-76`) that swallow HTTP/network/auth errors into fake empty rows or `"SAR 0"` metrics; rethrow errors so `useLeadsViewModel` and `useCrmOverviewViewModel` transition to `stage === "failed"` and render the error/unavailable `<Alert variant="destructive">`.
  2. In `LeadsView.tsx`, render `<LeadsTable>` **only** when `state.stage === "success"` (never alongside the loading spinner or destructive error alert), gate the `+ New Lead` button with `usePermission("crm.leads.create")`, and replace raw `<button>` filter pills with `Button` from `@core/ui/button`.
  3. In `CreateLeadDialog.tsx`, surface backend submission errors (`state.submitError`) inside the dialog and add `aria-invalid` / `aria-describedby` to validated inputs.
  4. In `CrmShell.tsx`, replace raw `<button>` tab elements with `Button` from `@core/ui/button` and remove `shadow-nx-sm`.
- **Acceptance Test**:
  - `LeadsView.test.tsx` & `CrmOverviewView.test.tsx`: Assert that when `getLeads` or `getOverviewSummary` rejects with a network/`500`/`403` error, the view renders the destructive error alert (`crmLeads.messages.loadFailed`) and **does not** render `<EmptyState />` (`crmLeads.table.emptyTitle`) or `"SAR 0"`.

---

### `FIX-10` [P0/P1] — Verification Gate Execution & Disposable Relational Runtime Check
- **Verified Jira Keys**: `SCRIPE-748`, `SCRIPE-744`, `SCRIPE-733`
- **Commands Required**:
  ```bash
  dotnet build SCRIPE-Backend/src/Host/API/API.csproj
  dotnet test SCRIPE-Backend/tests/CRM.Application.Tests/CRM.Application.Tests.csproj
  pnpm --prefix SCRIPE-Frontend test src/modules/crm/
  pnpm --prefix SCRIPE-Frontend exec tsc --noEmit
  node SCRIPE-Dev-Tools/scripe-cli/dist/bin/scripe.js arch-check --target CRM
  ```
- **Expected Behavior**:
  - All backend and frontend unit/component tests pass (`0` failures), `arch-check --target CRM` reports `100/100` (`0` violations), and if an authorized disposable PostgreSQL instance is available, apply `scripe db update -m CRM` and run relational create/list/byId/replay integration tests (otherwise explicitly record `RELATIONAL_RUNTIME` as `BLOCKED_NO_DISPOSABLE_DB`).
