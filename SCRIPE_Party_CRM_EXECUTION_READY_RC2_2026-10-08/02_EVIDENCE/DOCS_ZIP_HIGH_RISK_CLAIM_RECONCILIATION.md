# `docs.zip` Source Claim Conflict Register
**Input nature:** Documentation source archive, not executable authority. This register checks representative high-risk claims against code actually inspected. Remaining archive files are unverified.

| ID | Domain | Archive claim | Evidence outcome | Next step |
|---|---|---|---|---|
| C-001 | Party fuzzy matching and merge | Claims phonetic fuzzy matching, Levenshtein, hashing and POST merge execution | **CONTRADICTED_CODE** — PartySearchSpec only lowercased contains; MergeCandidatesController CRUD only; UpdateMergeCandidate only changes Status/Score | Do not market or spec as shipped; define Party resolution and safe merge contracts. |
| C-002 | Party data type and graph | Shows `abstract Party : TenantAggregateRoot`, graph navigations, verified contacts, Jaro–Winkler merge | **CONTRADICTED_CODE** — Real Party derives AuditableEntity<Guid>; ContactPoint has Type/Value/IsPrimary; typed creation separate | Keep business intent only after separate target specification; do not copy sample C# into ADR/ERD. |
| C-003 | Accounting ledger | Declares immutable general ledger and `JournalEntry` domain implementation | **NO_SUPPORT_IN_INSPECTED_MODULE_TREE** — Finance Entities tree has CustomerInvoice/RecordedPayment/Allocation/Receipt/Refund etc; no JournalEntry/ChartOfAccounts filename under Finance module | Treat as future accounting feature hypothesis, not current operational Finance. |
| C-004 | HRMS shift and leave | Describes shift swapping, leave self-service and labor-law prevention | **UNVERIFIED_ADVANCED_BEHAVIOR** — Current HRMS entities include StaffAvailability weekly windows and StaffAssignment; no LeaveRequest/ShiftSwap entities in inspected HRMS tree | Differentiate existing weekly availability from shift optimization and leave workflows. |
| C-005 | CRM-as-provisioning | Assumes successful sales lead converts into a tenant as generic outcome | **SUPERSEDED_SEMANTICS** — PlatformLead has `ConvertedToTenantId` and enum Converted; founder approved same shared CRM for SaaS/custom implementations/partners | Preserve legacy historical meaning on migration; target outcome model must not create tenant for custom ERP/web/mobile/services. |
| C-006 | Party merge API routes | POST `/api/v1/party-kernel/merge-candidates/{id}/merge` permission `parties.merge.execute` | **CONTRADICTED_CODE** — MergeCandidatesController route `[controller]` and CRUD create/update/delete; no merge command action in inspected controller | Publish API endpoint catalog from controllers/route attributes, not fictional documentation. |
| C-007 | Company scope | Company presented as synonymous with the sports product family | **SUPERSEDED_PRODUCT_SCOPE** — Current 2026-09-06 SCRIPE company reference establishes broader company/platform/products/custom services | Use company-level taxonomy as product framing; sports remains first vertical, not total company identity. |

## Exact claim source paths

- **C-001:** `docs.zip::detailed-docs/technical-docs/10-module-party-kernel/04-deduplication-merge.md`
- **C-002:** `docs.zip::detailed-docs/technical-docs/10-module-party-kernel/2.9-party-kernel-overview.md`
- **C-003:** `docs.zip::detailed-docs/technical-docs/07-module-finance/02-double-entry-ledger.md`
- **C-004:** `docs.zip::detailed-docs/technical-docs/09-module-hrms/03-shift-scheduling.md`
- **C-005:** `docs.zip::detailed-docs/technical-docs/08-module-entitlements/10-crm-leads.md`
- **C-006:** `docs.zip::detailed-docs/technical-docs/10-module-party-kernel/04-deduplication-merge.md`
- **C-007:** `Some older SCRIPE Sports OS references`

## Why this matters for the future 10,000+ line specifications
- The existing long-form text in master plans and `docs.zip` is valuable **as target ideas and historical interpretation**, but several code examples and claim summaries do not match the actual implementation.
- Do not merge old Markdown wholesale into new PRDs. Reclassify each statement by `CURRENT_CODE`, `APPROVED_TARGET`, `UNAPPROVED_TARGET`, `HISTORICAL`, `CONTRADICTED`, `UNKNOWN`.
- For code reality, link to immutable Git SHA + symbol and attach tests. For target, link to approving ADR/business owner; do not mark `implemented` merely because a controller exists.
- Scrutinize the 3 MB `MASTER_PRD.md` and 1 MB `MASTER_ARD.md` against decisions and module ownership, rather than treating document size as acceptance.

## Directly inspected code evidence
- Party type mutation: https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/PartyKernel/PartyKernel.Application/Commands/UpdatePartyCommandHandler.cs
- Name-only search: https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/PartyKernel/PartyKernel.Domain/Specifications/PartySearchSpec.cs
- Merge candidate update: https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/PartyKernel/PartyKernel.Application/Commands/UpdateMergeCandidateCommandHandler.cs
- No merge action in controller: https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Host/API/Controllers/PartyKernel/MergeCandidatesController.cs
- Finance domain entity tree: https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Finance/Finance.Domain/Entities/
- HRMS domain entity tree: https://github.com/SCRIPE-org/SCRIPE-Backend/blob/d5fc2468b3393ff35d67cb2724342eb49dd89943/src/Modules/Hrms/Hrms.Domain/Entities/


## Additional semantic mismatch: intake of existing SCRIPE customers

The actual Entitlements website Contact Sales handler returns `workspace_exists` when an active tenant with matching company/subdomain already exists, **before** creating an inquiry. This behavior is confirmed in the inspected handler but contradicts the newly approved SCRIPE HQ general-company CRM requirement: existing SaaS customers can legitimately request an upgrade, custom system, consultation, or partnership without creating a new tenant. Classify as `LEGACY_INTAKE_LIMITATION_REQUIRES_NEW_CRM_POLICY`, not a general reusable CRM rule. See the detailed legacy extraction dossier.
