# 08 — S0–S5 Delivery Wave Plan, 26-Issue Matrix & Candidate Flash Briefs

- **Document ID:** `SCRIPE-CRM-GOAL03-DELIVERY-WAVES-2026-10-27`
- **Status:** **`PLANNING & WAVE SETUP ONLY — IMPLEMENTATION NOT AUTHORIZED` (`C1-RC2` IS `NOT FROZEN`)**
- **Live Jira Baseline:** `26` verified issues (`SCRIPE-723`–`SCRIPE-748`, `7` Epics + `19` Tasks/Stories), `60` directed `Blocks` links, `0` sprints on shared Scrum Board `100` (`SCRIPE Dev`), FixVersion `CRM P0 — Planned (Gated)` (`10080`, `released: false`).

---

## 1. Uncommitted `S0`–`S5` Delivery Wave Plan (Zero Dates, Shared Board Safe)

Because `SCRIPE Dev` (`boardId: 100`) uses shared project-wide Filter `10132`, **zero sprints or calendar dates were created in Jira**. The six uncommitted delivery waves (`S0`–`S5`) below define exact topological execution order; if sprint containers are desired after `SCRIPE-731` freeze, create them **unstarted and undated** on a dedicated `SCRIPE CRM` board (`project = SCRIPE AND labels = crm-p0 ORDER BY Rank ASC`):

| Wave | Name | Included Jira Keys | Entry Gate | Exit Gate |
|---|---|---|---|---|
| **`S0`** | **Global Gate 0 & Parallel HQ Preflight** | `SCRIPE-730`, `SCRIPE-731` *(+ parallel independent `SCRIPE-741` when read-only DB access is approved)* | `01_FOUNDER_DECISION_RECORD.md` (`730` comment `10548` done) + `05_CRM_C1_RELEASE_CANDIDATE.md` (`C1-RC2`) + `14_C1_WIRE_DTO_CATALOG.md` | Codex focused delta verdict `C1_APPROVABLE` + explicit owner `C1-v1.0 FROZEN` authorization (`731`). *(Note: `741` does **not** block `S1`–`S4`.)* |
| **`S1`** | **Foundations & PartyKernel P1 Seam** | `SCRIPE-732` (`Slice 0`), `SCRIPE-748` (`Slice 1A`), `SCRIPE-744` (`Slice 1B`) | `S0` Global Gate 0 (`730` + `731`) accepted + clean Git/worktree check | `PartyKernel` P1 tests green (`732`); `CrmDbContext` + ADR-011 Outbox/Inbox + PostgreSQL foundation green (`748`); `src/modules/crm` MVVM shell + EN/AR locales + Nexus tokens green (`744`). |
| **`S2`** | **Leads Intake/Conversion & Party Accounts/Contacts** | `SCRIPE-733`, `SCRIPE-734` (`Slice 2`); `SCRIPE-735`, `SCRIPE-736` (`Slice 3`) | `732` + `748` + `744` accepted | Real-API Vertical Integration Gate green for Lead intake/idempotency/qualification/Party crash-recovery (`733`, `734`) and FLS-masked Account 360/Contacts (`735`, `736`). |
| **`S3`** | **Opportunities, 5-Stage Accessible Kanban & Pipeline Admin** | `SCRIPE-737`, `SCRIPE-738`, `SCRIPE-746` (`Slice 4`) | `748` + `744` accepted *(+ `734`/`735` for Lead-converted & Account-linked Deal flows)* | 5 active stages + terminal `Won`/`Lost`, `PD-1` Party gate non-bypassable by `stage.override`, pointer + keyboard Kanban rollback (`403`/`409`/`422`), safe 5-stage label/order configuration & immutable transition history (`746`). |
| **`S4`** | **Activities, Comms & Per-Currency Scoped Reporting** | `SCRIPE-739`, `SCRIPE-740` (`Slice 5`); `SCRIPE-745` (`Slice 6`) | `748` + `744` + `737` accepted | Append-only timeline + idempotent `WorkManagement` follow-ups (`739`), canonical `Communication` status (`740`), pre-SQL `D4/B` + `Iso4217` per-currency *Pipeline Estimates* & audited export (`745`). |
| **`S5`** | **HQ Fulfillment, Single-Writer Cutover & Final Release Gate** | `SCRIPE-743`, `SCRIPE-742` (`Slice 7`); `SCRIPE-747` (`Slice 8`) | `737` + `748` for `743`; `741` + `743` + owner cutover approval for `742`; all `18` predecessors for `747` | 6-case `PlatformOnly` HQ fulfillment tests (`743`), 100% legacy row disposition + single-writer cutover & rehearsed rollback (`742`), full 2-tenant security/Playwright/WCAG/RTL release gate (`747`). |

---

## 2. Complete 26-Issue Jira-to-Slice-to-Owner-to-Contract-to-Figma Matrix

Every row corresponds to a verified issue in `https://scripe.atlassian.net` (`SCRIPE-723`–`SCRIPE-748`, `26` issues total: `7` Epics + `19` Tasks/Stories).

| Jira Key | Type | Wave / Slice | Owner Track(s) | Inward `is blocked by` (Live Jira) | `C1-RC2` (`05_` + `14_`) Contract Sections | Figma (`Rs52a0iYvSDRIXwFFxb8ug`) Nodes & States |
|---|---|---|---|---|---|---|
| [`SCRIPE-723`](https://scripe.atlassian.net/browse/SCRIPE-723) | Epic | `S0`–`S1` Governance & Foundation | Governance + `codex-backend` | — *(Parent of `730, 731, 748`)* | §1–§5, §12 | `#48:421` (`#48:431` README), `#67:559` |
| [`SCRIPE-724`](https://scripe.atlassian.net/browse/SCRIPE-724) | Epic | `S1`–`S2` Leads & Qualification | `codex-backend` + `antigravity-frontend` | — *(Parent of `732, 733, 734`)* | §2.2, §3, §4, §5, §6 | `#6:2`, `#6:302`, `#17:3`, `#17:987`, `#54:536` |
| [`SCRIPE-725`](https://scripe.atlassian.net/browse/SCRIPE-725) | Epic | `S2` Accounts & Contacts | `codex-backend` + `antigravity-frontend` | — *(Parent of `735, 736`)* | §2.2, §3.1, §3.5, §4.1, §6 | `#6:490`, `#6:767`, `#7:2`, `#60:794`, `#65:898` |
| [`SCRIPE-726`](https://scripe.atlassian.net/browse/SCRIPE-726) | Epic | `S3` Opportunities & Pipeline | `codex-backend` + `antigravity-frontend` | — *(Parent of `737, 738, 746`)* | §2.2, §4, §7, §11.2 | `#8:2` (5-stage subordinated), `#9:2`, `#10:2`, `#13:2`, `#17:339`, `#17:723`, `#76:559`–`#76:1196` |
| [`SCRIPE-727`](https://scripe.atlassian.net/browse/SCRIPE-727) | Epic | `S4` Activities & Comms | `codex-backend` + `antigravity-frontend` | — *(Parent of `739, 740`)* | §2.2, §4.1, §8.1, §8.2 | `#11:2`, `#6:302` timeline, `#9:2` timeline |
| [`SCRIPE-728`](https://scripe.atlassian.net/browse/SCRIPE-728) | Epic | `S0`/`S5` HQ Fulfillment & Cutover | `codex-backend` + `antigravity-frontend` | — *(Parent of `741, 742, 743`)* | §3.2, §8.3, §10 | `#9:2` HQ Fulfillment card (HQ-only), `#6:767` HQ badge |
| [`SCRIPE-729`](https://scripe.atlassian.net/browse/SCRIPE-729) | Epic | `S1`/`S4`/`S5` UI, Reports & QA | `antigravity-frontend` + `codex-backend` | — *(Parent of `744, 745, 747`)* | §9, §11, §12 | `#4:3` (`#27:22`–`#46:451`), `#5:2`, `#12:2`, `#18:2`, `#46:452` |
| [`SCRIPE-730`](https://scripe.atlassian.net/browse/SCRIPE-730) | Task | `S0` / Gate 1 | Owner + Argon (`comment 10548` synced) | None (`Layer 0`) | §1 (`D1`–`D6` = `B/B/B/B/B/C`, `PD-1`–`PD-6`) | `#48:431` subordinated to `01_FOUNDER_DECISION_RECORD.md` |
| [`SCRIPE-731`](https://scripe.atlassian.net/browse/SCRIPE-731) | Task | `S0` / Gate 1 | Argon + Codex + Owner Freeze | None (`Layer 0`) | Entire `05_CRM_C1_RELEASE_CANDIDATE.md` (`C1-RC2`) + `14_C1_WIRE_DTO_CATALOG.md` | `#48:421`, `#67:559` |
| [`SCRIPE-732`](https://scripe.atlassian.net/browse/SCRIPE-732) | Task | `S1` / Slice 0 (Gate 2) | `codex-backend` *(Backend-Only)* | None in Jira *(Gate 1 enforced via Wave `S0`)* | §3.1, §3.5, §6.1–§6.3 (`ICrmPartyReadService`, `ICrmPartyWriteFacade`) | N/A (Backend seam powering `#17:987`, `#6:490`, `#7:2`) |
| [`SCRIPE-748`](https://scripe.atlassian.net/browse/SCRIPE-748) | Task | `S1` / Slice 1A | `codex-backend` *(Backend-Only)* | `730`, `731` (`Layer 1`) | §2.1, §2.2, §3.2–§3.5, §4.3, §5 (`CrmDbContext`, Outbox/Inbox, PBAC, ACL, receipts) | N/A (Backend foundation) |
| [`SCRIPE-744`](https://scripe.atlassian.net/browse/SCRIPE-744) | Story | `S1` / Slice 1B | `antigravity-frontend` *(Frontend-Only)* | `730`, `731` (`Layer 1`) | §4.2, §11.1, §11.2 (`src/modules/crm` shell, DI, locales, tokens) | Page `4:3` (`#27:22`–`#46:451`, `#42:461`), Page `46:452` (`#46:453`–`#46:492`), EN/AR shell |
| [`SCRIPE-733`](https://scripe.atlassian.net/browse/SCRIPE-733) | Story | `S2` / Slice 2A | `codex-backend` + `antigravity-frontend` | `730, 731, 732, 748` *(+ `744` UI DoR)* | §2.2 (`CrmLead`), §3.3, §4.1–§4.3, §5.1–§5.2 | `#6:2`, `#17:3`, `#54:536`, `#18:55`, `#56:471` (AR), `#46:453`, `#46:492` |
| [`SCRIPE-734`](https://scripe.atlassian.net/browse/SCRIPE-734) | Story | `S2` / Slice 2B | `codex-backend` + `antigravity-frontend` | `732, 733, 748` *(+ `744` UI DoR)* | §4.1 (`/qualify`, `/link-party`, `/convert`), §6.2, §6.3 | `#6:302`, `#17:987`, `#18:112`, `#63:703` (AR), `#63:770` (AR) |
| [`SCRIPE-735`](https://scripe.atlassian.net/browse/SCRIPE-735) | Story | `S2` / Slice 3A | `codex-backend` + `antigravity-frontend` | `731, 732, 748` *(+ `744` UI DoR)* | §2.2 (`CrmAccountPartyRef`), §3.5, §4.1, §6.1 | `#6:490`, `#6:767` (non-HQ scoped), `#60:794`, `#65:898` (AR), `#46:466` |
| [`SCRIPE-736`](https://scripe.atlassian.net/browse/SCRIPE-736) | Story | `S2` / Slice 3B | `codex-backend` + `antigravity-frontend` | `731, 732, 748` *(+ `744` UI DoR)* | §3.5, §4.1 (`/contacts`), §6.1 | `#7:2`, `#63:908` (mobile), `#46:453`–`#46:492` |
| [`SCRIPE-737`](https://scripe.atlassian.net/browse/SCRIPE-737) | Story | `S3` / Slice 4A | `codex-backend` + `antigravity-frontend` | `730, 731, 748` *(+ `744` UI DoR)* | §2.2 (`CrmOpportunity`), §4.1–§4.3, §7.1, §7.2 (`PD-1`–`PD-4`) | `#9:2`, `#17:339`, `CloseOpportunityDialog`, `#61:667`, `#66:811` (AR), `#46:479` |
| [`SCRIPE-738`](https://scripe.atlassian.net/browse/SCRIPE-738) | Story | `S3` / Slice 4B | `codex-backend` + `antigravity-frontend` | `737, 744` (`Layer 3`) | §4.1 (`POST .../stage`), §7.1, §7.2, §11.2 | `#8:2` (5 active stages), `#76:559`, `#76:878`, `#76:1196`, `#60:713`, `#61:741`, `#65:825` (AR), `#66:877` (AR) |
| [`SCRIPE-746`](https://scripe.atlassian.net/browse/SCRIPE-746) | Story | `S3` / Slice 4C | `codex-backend` + `antigravity-frontend` | `730, 731, 737, 748` *(+ `744` UI DoR)* | §2.2 (`CrmPipeline`, `CrmRecordManagerGrant`), §4.1, §7.3 (`D3/B`) | `#10:2` (single default pipeline), `#17:723`, `#13:2` (P0 dictionaries & grants) |
| [`SCRIPE-739`](https://scripe.atlassian.net/browse/SCRIPE-739) | Story | `S4` / Slice 5A | `codex-backend` + `antigravity-frontend` | `730, 731, 748` *(+ `744` UI DoR)* | §2.2 (`CrmSalesActivity`), §3.4, §4.1, §8.1 (`D5/B`) | `#11:2`, `#6:302` & `#9:2` timelines |
| [`SCRIPE-740`](https://scripe.atlassian.net/browse/SCRIPE-740) | Story | `S4` / Slice 5B | `codex-backend` + `antigravity-frontend` | `731, 748` *(+ `739`, `744` DoR)* | §4.1 (`POST /communications`), §8.2 (`D5/B`) | Manual outbound composer & canonical status badges inside `#6:302` & `#9:2` |
| [`SCRIPE-745`](https://scripe.atlassian.net/browse/SCRIPE-745) | Story | `S4` / Slice 6 | `codex-backend` + `antigravity-frontend` | `731, 737, 748` *(+ `739`, `744` DoR)* | §3.3, §3.5, §9.1, §9.2 (`PD-5` per-currency & audited export) | `#5:2` (P0 Command Center), `#12:2` (Reports), `#18:3`, `#65:757` (AR) |
| [`SCRIPE-741`](https://scripe.atlassian.net/browse/SCRIPE-741) | Task | `S0`/`S5` Gate 3A (HQ Only) | `codex-backend` *(Read-Only Preflight)* | None (`Layer 0` — requires explicit read-only DB approval) | §10.1, §10.2 | N/A (Read-only legacy `PlatformLead` profiling & checksum report) |
| [`SCRIPE-743`](https://scripe.atlassian.net/browse/SCRIPE-743) | Story | `S5` / Slice 7A (Gate 3B) | `codex-backend` *(+ HQ-only UI panel)* | `730, 731, 737, 748` (`Layer 3`) | §2.2 (`CrmFulfillmentRequest`), §3.2, §8.3 (`D6/C`, `PD-6`) | `#9:2` HQ Fulfillment card & `#6:767` HQ badge (rendered in `HqTenantId` only) |
| [`SCRIPE-742`](https://scripe.atlassian.net/browse/SCRIPE-742) | Story | `S5` / Slice 7B (Gate 3C) | `codex-backend` + `antigravity-frontend` | `731, 741, 743, 748` (`Layer 4`) | §2.2 (`CrmLegacyOrigin`), §10.2, §10.3 | `/contact-sales` intake compatibility & HQ CRM migrated records |
| [`SCRIPE-747`](https://scripe.atlassian.net/browse/SCRIPE-747) | Task | `S5` / Slice 8 (Gate 4) | `codex-backend` + `antigravity-frontend` + QA | All `18` items (`730`–`746` + `748`, `Layer 5`) | §12 (Full security, FLS, multi-DB, RTL, A11y & E2E matrix) | All P0 Desktop (`4:2`), Dialog (`17:2`), Mobile EN/AR (`18:2`), and State (`46:452`) nodes |

---

## 3. Mandatory Per-Slice Execution, Review & Evidence Protocol

1. **No Unattended Batch Execution**: Gemini Flash may execute **only one explicitly authorized candidate slice brief at a time** after `SCRIPE-731` is frozen and upstream blockers are accepted—never all Jira issues in a single batch.
2. **Dual Independent Gate on Every Slice**:
   - **Codex Gate (`codex-backend` / Security & Architecture Review)**: Verifies `Result<T>` flow, `BaseDbContext` tenant + explicit `!IsDeleted` filters, `ICrmRecordVisibilityPolicy` (`D4/B`) pre-count/pre-aggregation SQL predicates, FLS + non-inference search, `RowVersion` (`409`), `CrmIdempotencyReceipt` replay + revoked-authority denial, per-step `PartyKernel` crash recovery, and disposable **PostgreSQL** integration tests (`SqlServer`/`Oracle` migration artifacts inspected and honestly labeled `NOT_VERIFIED` when engines were not executed).
   - **Argon Gate (`antigravity-frontend` / UX, Real-API & Figma Audit)**: Verifies strict sub-module MVVM (`View → ViewModel → Repository → Mapper → Service → IApiService`), zero mock backend/repositories, `@core/ui/*` + `--nx-*` tokens (`text-nx-on-fill` on Signal Lime, zero resting card shadows), `validate-locales` 100% EN/AR parity, pointer + keyboard + `390×844` mobile touch + RTL behavior, optimistic rollback on `403`/`409`/`422`, full state screenshot capture (`Empty`, `Loading`, `Error`, `Permission Denied`), and side-by-side comparison against the mapped Figma MCP nodes.
3. **Failure Keeps Ticket Open**: Any missing test or contract/visual regression keeps the Jira ticket unaccepted until fixed and re-verified.

---

## 4. Candidate Flash Implementation Brief 1 — `SCRIPE-748` (`CRM Backend Foundation`)

> [!CAUTION]
> **`STATUS: NOT AUTHORIZED UNTIL C1 FROZEN & PREREQUISITES ACCEPTED`**  
> Do **NOT** dispatch this brief to Gemini Flash until `SCRIPE-731` (`05_CRM_C1_RELEASE_CANDIDATE.md` `C1-RC2` + `14_C1_WIRE_DTO_CATALOG.md`) is reviewed by Codex (`C1_APPROVABLE`) and explicitly frozen by the owner.

```markdown
# SCRIPE CRM — VERTICAL SLICE IMPLEMENTATION BRIEF
## Slice 1A: CRM Backend Foundation (`SCRIPE-748`)
## STATUS: NOT AUTHORIZED UNTIL C1 FROZEN & PREREQUISITES ACCEPTED
## Assigned Track: Backend (`codex-backend` — Backend-Only)

### 1. Authorization & Pre-Flight Gate Status (HARD STOP IF NOT FROZEN)
- **Founder Decision Record (`SCRIPE-730`)**: APPROVED BY OWNER IN CONVERSATION ON 2026-10-27 (`01_FOUNDER_DECISION_RECORD.md`, `SCRIPE-730` comment `10548` — `D1`–`D6` = `B/B/B/B/B/C`, `PD-1`–`PD-6`).
- **Frozen C1 Contract (`SCRIPE-731`)**: MUST BE `C1-v1.0 FROZEN` (`05_CRM_C1_RELEASE_CANDIDATE.md` + `14_C1_WIRE_DTO_CATALOG.md`). STOP IMMEDIATELY if still `C1-RC2 — NOT FROZEN`.
- **Workspace Safety**: Log starting `git rev-parse HEAD` & `git submodule status` before editing; do NOT reset worktrees, commit, push, or touch `Entitlements` / `PartyKernel`.

### 2. Allowed & Forbidden Paths
- **Allowed Paths**:
  - `SCRIPE-Backend/SCRIPE-Backend.slnx`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Domain/**`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Application/**`
  - `SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/**`
  - `SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs` (CRM module registration + PartyKernel fail-fast startup guard)
  - `SCRIPE-Backend/src/Host/API/appsettings*.json` (`Database:Modules:CRM:Schema = "crm"` + `Crm:HqPlatformSalesCutoverMode = "LegacyOnly"`)
  - `SCRIPE-Backend/tests/CRM.Domain.Tests/**` and `SCRIPE-Backend/tests/CRM.Application.Tests/**`
- **Forbidden Paths**: `SCRIPE-Frontend/**` (`SCRIPE-744` owns frontend), `SCRIPE-Backend/src/Modules/Entitlements/**`, `SCRIPE-Backend/src/Modules/PartyKernel/**` (`SCRIPE-732` owns Party P1), and `SCRIPE-Backend/src/Core/**` EXCEPT narrowly scoped additive contract interfaces under `Core.Application/Abstractions/Crm/**` (`C1-B3` allows additive cross-module contracts while forbidding modifications to existing Core authorization or infrastructure classes).

### 3. Exact Implementation Scope (`05_CRM_C1_RELEASE_CANDIDATE.md` §2, §3, §5)
1. **Projects & References**: Scaffold `CRM.Domain` (`-> Core.Domain`), `CRM.Application` (`-> CRM.Domain, Core.Application`), `CRM.Infrastructure` (`-> CRM.Application, Core.Infrastructure`), `CRM.Domain.Tests`, and `CRM.Application.Tests` with zero cross-module `.Domain`/`.Application`/`.Infrastructure` project references.
2. **`CrmDbContext` & Multi-Provider Contexts**:
   - Inherit `BaseDbContext`: `ModuleName => "CRM"`, `Schema => base.Schema ?? "crm"`, `IncludeOutboxInMigrations => true` (ADR-011 `crm.outbox_messages` & `crm.inbox_messages`), `ApplyTenantFilters(modelBuilder)`.
   - Scaffold `PostgreSqlCrmDbContext`, `SqlServerCrmDbContext`, and `OracleCrmDbContext` plus entity configurations for core foundation tables (`CrmPipeline`, `CrmPipelineStage` [fixed 5 canonical `StageKey`s, zero retirement columns], `CrmRecordManagerGrant`, `CrmIdempotencyReceipt`, `CrmPartyOperationCorrelation`, `CrmLegacyOrigin`) with `TenantId` `IsRequired()`, explicit string `MaxLength`, `decimal(18,2)` precision, and 16-byte GUID `RowVersion`.
   - Generate initial provider migrations strictly via `node SCRIPE-Dev-Tools/scripe.js db add-migration InitialCrmFoundation -m CRM` (`PostgreSql`, `SqlServer`, `Oracle`).
3. **Security, PBAC (`[PermissionRequired]`), `D4/B` ACL & Polymorphic Registry**:
   - Implement `CrmPermissionProvider : IModulePermissionProvider` registering the exact `32` permissions in `C1-RC2` §3.2 (`27` HTTP route/action permissions + `5` polymorphic bridges: `crm.{leads,accounts,contacts,opportunities}.view` and `crm.contacts.update`, with `PlatformOnly = true` on `provider.sales.fulfillment.request` and **zero** `crm.records.read_all`).
   - Implement `ICrmRecordVisibilityPolicy` enforcing `TenantId == tenantId && !IsDeleted` + sole 3-scope `D4/B` (`OwnerUserId`, `OwnerTeamId`, or active `CrmRecordManagerGrant`; **zero** fourth tenant-wide or admin read-all path).
   - Implement `CrmEntityTypeRegistrar` & `CrmEntityExistenceChecker` (`"crm.lead"`, `"crm.account"`, `"crm.contact"`, `"crm.opportunity"`) enforcing fail-closed null-tenant refusal, `!IsDeleted`, and `ICrmRecordVisibilityPolicy` (non-oracle rule, `C1-RC2` §3.4).
4. **Durable Idempotency Infrastructure**:
   - Implement `ICrmIdempotencyStore` over `CrmIdempotencyReceipt` (`(TenantId, OperationKey, IdempotencyKeyHash)`, 30-day `ExpiresAtUtc`, canonical SHA-256 payload fingerprint, current-caller PBAC + `D4/B` reauthorization before replay, `409` on payload mismatch).

### 4. Mandatory Verification Gate Before Handback
1. `dotnet build SCRIPE-Backend/SCRIPE-Backend.slnx -c Release` (0 warnings/errors in CRM).
2. Disposable **PostgreSQL** integration tests proving:
   - `crm` schema + `crm.outbox_messages` + `crm.inbox_messages` apply cleanly.
   - Cross-tenant queries, `IsDeleted == true` rows, and null-tenant ambient contexts fail closed.
   - `ICrmRecordVisibilityPolicy` and `CrmEntityExistenceChecker` hide non-owner/non-team/ungranted rows without count or existence oracle leakage.
   - `CrmIdempotencyReceipt` replays matching payloads in-transaction, returns `409` on mutated payloads, and denies replay (`403`/`404`) when caller permission or `D4/B` visibility is revoked.
   - `PermissionAuthorizationHandler` rejects `provider.sales.fulfillment.request` when JWT carries non-empty `tenantId`.
3. Inspect `SqlServer` and `Oracle` generated migrations for provider types/lengths and explicitly report their runtime execution status as `NOT_VERIFIED` if live SQL Server/Oracle engines were not run.
```

---

## 5. Candidate Flash Implementation Brief 2 — `SCRIPE-733` (`CRM Lead Intake, Ownership, List/Detail & Idempotency`)

> [!CAUTION]
> **`STATUS: NOT AUTHORIZED UNTIL C1 FROZEN & PREREQUISITES ACCEPTED`**  
> Do **NOT** dispatch this brief to Gemini Flash until `SCRIPE-731` is frozen **AND** upstream blockers `SCRIPE-732` (Party P1), `SCRIPE-748` (Backend Foundation), and `SCRIPE-744` (Frontend Shell Foundation) have passed Codex + Argon acceptance.

```markdown
# SCRIPE CRM — VERTICAL SLICE IMPLEMENTATION BRIEF
## Slice 2A: CRM Lead — Secure Intake, Ownership, List/Detail & Idempotency (`SCRIPE-733`)
## STATUS: NOT AUTHORIZED UNTIL C1 FROZEN & PREREQUISITES ACCEPTED
## Assigned Tracks: Backend (`codex-backend`) + Frontend (`antigravity-frontend`) + Joint Real-API Gate

### 1. Authorization & Pre-Flight Gate Status (HARD STOP IF NOT READY)
- **Founder Decision Record (`SCRIPE-730`)**: APPROVED BY OWNER IN CONVERSATION ON 2026-10-27 (`D1=B`, `D4=B`).
- **Frozen C1 Contract (`SCRIPE-731`)**: MUST BE `C1-v1.0 FROZEN` (`05_CRM_C1_RELEASE_CANDIDATE.md` + `14_C1_WIRE_DTO_CATALOG.md`).
- **Upstream Prerequisites**: `SCRIPE-732`, `SCRIPE-748`, and `SCRIPE-744` MUST be completed and verified.

### 2. Separated Track Scope & Allowed Paths
#### Track A — Backend (`codex-backend`)
- **Paths**: `SCRIPE-Backend/src/Modules/CRM/**`, `SCRIPE-Backend/src/Host/API/Controllers/CRM/CrmLeadsController.cs`, `SCRIPE-Backend/tests/CRM.{Domain,Application}.Tests/**`.
- **Deliverables**:
  - `CrmLead` aggregate + EF configuration (`crm.leads`) + `scripe db add-migration AddCrmLeads -m CRM` (`PostgreSql`, `SqlServer`, `Oracle`).
  - Endpoints (`[PermissionRequired]` + `[API.Filters.Resource("crm.leads")]` + `IIdEncryptionService` + `this.ErrorResult`):
    - `POST /api/v1/crm/leads` (`crm.leads.create`, mandatory `Idempotency-Key`, creates `CrmLead` + initial `CrmSalesActivity` + `CrmIdempotencyReceipt` in one `CrmDbContext` transaction; distinct `Idempotency-Key` with repeat contact creates a distinct commercial Lead without merging).
    - `GET /api/v1/crm/leads` (`crm.leads.read`, `PagedResult<LeadSummaryDto>`, `pageSize <= 100`, `TenantId == tenantId && !IsDeleted` + `ICrmRecordVisibilityPolicy` applied **before** `CountAsync`/`Skip`/`Take`; FLS-restricted `submissionEmail`/`submissionPhone` excluded from `search` SQL predicates and masked in DTOs).
    - `GET /api/v1/crm/leads/{id}` (`crm.leads.read`, indistinguishable `404 CRM_RECORD_NOT_FOUND` on foreign, deleted, malformed, or `D4/B`-out-of-scope IDs; returns Base64 `rowVersion`).
    - `PUT /api/v1/crm/leads/{id}` (`crm.leads.update`, mandatory `expectedRowVersion` -> `409 CRM_CONCURRENCY_CONFLICT` on stale token).
    - `PUT /api/v1/crm/leads/{id}/owner` (`crm.records.assign`, mandatory `expectedRowVersion`, updates `OwnerUserId`/`OwnerTeamId` + records `OwnerAssigned` `CrmSalesActivity`).

#### Track B — Frontend (`antigravity-frontend`)
- **Paths**: `SCRIPE-Frontend/src/modules/crm/leads/**`, `SCRIPE-Frontend/src/modules/crm/di.ts`, `SCRIPE-Frontend/src/app/(modules)/crm/leads/**`, `SCRIPE-Frontend/src/core/locales/module-registry.ts`.
- **Deliverables**:
  - Strict MVVM stack (`CrmLeadEntity` -> `ICrmLeadRepository` -> `CrmLeadService` + `leads.endpoints.ts` -> `getModuleApiService("CRM")`; zero DTOs or `IApiService` in Views/ViewModels).
  - Screens & Dialogs mapped to Figma (`Rs52a0iYvSDRIXwFFxb8ug`) using `@core/ui/*` and `--nx-*` tokens (`text-nx-on-fill` on Signal Lime, zero resting card shadows, logical RTL `ps-*`/`pe-*`):
    - Desktop Leads Inbox (`#6:2`), New Lead Intake Dialog (`#17:3`), Recoverable Validation/Error Banner (`#54:536`), Mobile Leads (`#18:55`), Mobile AR RTL Leads (`#56:471`), and all 4 data states (`#46:453` Empty, `#46:466` Loading, `#46:479` Error, `#46:492` Access Denied).
  - Stable UUID `idempotencyKey` per submit intent on `POST /api/v1/crm/leads` (rotated when user edits payload fields); optimistic/form preservation on `409`/`422`.

### 3. Mandatory Joint Vertical-Slice Verification Gate
1. `dotnet build SCRIPE-Backend/SCRIPE-Backend.slnx -c Release` & `dotnet test ... --filter "FullyQualifiedName~CRM"` green on disposable **PostgreSQL** (`SqlServer`/`Oracle` marked `NOT_VERIFIED` unless engine-tested).
2. `pnpm --dir SCRIPE-Frontend build` & `node SCRIPE-Dev-Tools/scripe.js validate-locales` green (100% EN/AR parity).
3. Real Frontend-to-Backend HTTP E2E tests (zero mock repositories) verifying:
   - Cross-tenant & `D4/B` visibility (`Owner`, `Assigned Team`, `Explicit Manager Grant` vs ungranted colleague) on list `totalCount` and `GET /{id}` (`404`).
   - FLS masking & non-inference search when `submissionEmail`/`submissionPhone` are restricted.
   - `Idempotency-Key` exact replay (`201`/`200`), payload-mismatch `409`, revoked-authority replay `403`/`404`, and `expectedRowVersion` concurrency `409`.
   - Desktop, tablet, and `390×844` mobile screenshots in EN LTR & AR RTL compared against `#6:2`, `#17:3`, `#54:536`, `#18:55`, `#56:471`, and `#46:453`–`#46:492`.
```
