# 08 — Gemini Flash Vertical-Slice Implementation Handoff Template

> **Purpose**: Copy and populate this exact handoff template when delegating an individually approved vertical slice (`Slice 0`–`Slice 7`) to **Gemini Flash** after Gate 0 (`SCRIPE-730` + `SCRIPE-731`) is signed off.

---

## Flash Handoff Brief Template

```markdown
# SCRIPE CRM — GEMINI FLASH IMPLEMENTATION BRIEF
## Slice [X]: [Slice Name] (`SCRIPE-[XXX]`)

### 1. Authorization & Gate Status
- **Owner RC2 Sign-Off (`SCRIPE-730`)**: [SIGNED — Ref: RC2_SIX_DECISIONS_SIGNOFF.md]
- **Frozen C1 Contract (`SCRIPE-731`)**: [FROZEN — Ref: 06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md]
- **Upstream Blocking Tickets**: [List inward `Blocks` keys and confirm status = Done]

---

### 2. Strict Scope & File Boundaries

#### Allowed Files / Directories to Create or Modify
- **Backend**:
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Domain/...`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Application/...`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/...`
  - `SCRIPE-Backend/src/Host/API/Controllers/CRM/...`
  - `SCRIPE-Backend/tests/Modules/CRM/...`
- **Frontend**:
  - `SCRIPE-Frontend/src/modules/crm/di.ts` and `index.ts`
  - `SCRIPE-Frontend/src/modules/crm/<sub-module>/**`
  - `SCRIPE-Frontend/src/app/(modules)/crm/**`
  - `SCRIPE-Frontend/src/core/locales/module-registry.ts`

#### Forbidden Actions & Out-of-Scope Paths
1. Do **NOT** modify `SCRIPE-Backend/src/Modules/Entitlements/**` or delete `PlatformLead`, `LeadActivity`, `LeadCommunicationLog`, or `LeadsController` (reserved strictly for `SCRIPE-742`/`743`).
2. Do **NOT** reference `PartyKernel.Infrastructure` or `PartyKernelDbContext` from `CRM`. Use only the approved `Core.Application.Abstractions` contract (`IEntityLookupRegistry` / `ICrmPartyContractService`).
3. Do **NOT** touch active Codex git worktrees or run destructive git/database commands (`git reset --hard`, `scripe db reset`).
4. Do **NOT** invent endpoints, DTO fields, enum values, or permissions outside the frozen C1 contract.

---

### 3. Mandatory Backend Architecture Invariants (`AGENTS.md`)
1. **Result Pattern Only**: Every command/query handler returns `Result<T>` or `Result`. Never throw exceptions for validation, not-found, conflict, or forbidden cases.
2. **Tenant Isolation & Soft Delete**:
   - `CrmDbContext.OnModelCreating` must call `ApplyTenantFilters(modelBuilder)`.
   - Because `BaseDbContext` has no global `!IsDeleted` filter and `ApplyTenantFilters` is a no-op when `_currentUser.TenantId == null`, every query/handler MUST resolve `Guid tenantId` from `ICurrentUser` (failing closed if null) and explicitly filter `.Where(x => x.TenantId == tenantId && !x.IsDeleted)`.
3. **Optimistic Concurrency**:
   - Mutable entities (`CrmLead`, `CrmAccount`, `CrmContact`, `CrmOpportunity`, `CrmPipeline`, `CrmPipelineStage`) must implement `IConcurrencyAwareEntity`.
   - Every update/transition/close command must compare the client's `RowVersion` and return `Error.Conflict("crm.concurrency_conflict", ...)` (`409 Conflict`) on mismatch.
4. **Encrypted IDs**:
   - All route parameters and DTO IDs must be encrypted `string` via `IIdEncryptionService` (`Encrypt` / `TryDecrypt`). Invalid encrypted IDs or foreign-tenant IDs must return non-enumerating `404 Not Found`.
5. **Durable Idempotency & Outbox**:
   - `CrmDbContext` must set `protected override bool IncludeTransactionalMessagingModel => true;`.
   - Mutations requiring idempotency (`Lead Intake`, `Lead Conversion`, `Stage Move`, `Opportunity Close`, `Follow-Up Create`, `Manual Comm Send`) must persist `CrmIdempotencyReceipt` inside the same database transaction.

---

### 4. Mandatory Frontend & Figma MCP Invariants (`ui-components.md`, `frontend-architecture.md`)
1. **Target Figma Nodes for This Slice**:
   - Desktop: `[e.g., #6:2, #6:302]`
   - Dialogs: `[e.g., #17:3, #17:987, #54:536]`
   - Mobile & RTL: `[e.g., #18:55, #18:112, #56:471, #63:703]`
   - Data States: `#46:453` (Empty), `#46:466` (Loading), `#46:479` (Error/Retry), `#46:492` (Access Denied)
2. **Sub-Module MVVM Law**:
   - `View -> ViewModel (hook) -> Repository -> Mapper -> Service -> IApiService`.
   - Never import `IApiService` or DTO models in Views or ViewModels.
3. **Nexus Token & Contrast Law**:
   - Use `@core/ui/*` primitives (`<Card>`, `<Button>`, `<Input>`, `<Select>`, `<Badge>`, `<Dialog>`, `<Tabs>`).
   - Never use raw Figma hexes (`#090D12`, `#12191E`, `#131A20`, `#192127`, `#2B343C`, `#C4F70F`). Map to `bg-nx-ground`, `bg-nx-surface`, `bg-nx-raised`, `border-nx-line`, `text-nx-ink`, `text-nx-ink-2`, `text-nx-ink-3`.
   - Signal Lime (`bg-primary` / `bg-nx-accent-fill`) MUST use `text-nx-on-fill` (`#0d0d0e`), never `text-white`.
   - Resting cards must have zero box shadow (`border-nx-line bg-nx-surface`).
4. **Accessibility & Localization**:
   - Provide full EN and AR translations in `{sub-module}/locales/` and logical CSS properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `text-start`).
   - Interactive controls (especially Kanban stage movement) must have full keyboard accessibility and `aria-live` error announcements.

---

### 5. Required Verification Commands Before Handback
1. `dotnet build SCRIPE-Backend/SCRIPE-Backend.slnx -c Release` (0 errors)
2. `dotnet test SCRIPE-Backend/SCRIPE-Backend.slnx -c Release --no-build --filter "FullyQualifiedName~CRM"` (all positive + negative tenant/ACL/FLS/concurrency/idempotency tests green)
3. `pnpm --dir SCRIPE-Frontend build` (0 TypeScript or Next.js build errors)
4. `node SCRIPE-Dev-Tools/scripe.js validate-locales` (100% EN/AR key parity)
```
