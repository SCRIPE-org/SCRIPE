# CRM product and source reconciliation

Status: **READY WITH CONDITIONS** for product discovery; **BLOCKED** for implementation until product decisions, actual dependency acceptance, contract freeze and explicit authorization. This is source interpretation, not proof of running functionality.

## Sources and authority

**Current layout recheck:** `LEGACY_ORIGINAL/` and `NEW_R3_SOURCE_PACK/` now contain extracted directories `SCRIPE_CRM_CHAT_HANDOFF_2026-10-08/` and `SCRIPE_CRM_R3_EXECUTION_MASTER_2026-10-26/` respectively. The ZIP locations described in the initial observation below are no longer present at those paths. Archive-member paths in this report identify the extracted handoff directory as well. A later `rg --files --hidden --no-ignore SCRIPE-CRM -g '*.zip'` returned no files; the extracted handoff also has no `06_ARCHIVED_SOURCE_PACKS/` directory. Its historical source index and manifest list four nested ZIPs, but those listed archives are **not available at the inspected local CRM path**. This finding does not establish why they are absent or whether copies exist elsewhere. Do not present their contents as reviewed.

The actual root is `SCRIPE-CRM/`. `START_HERE.txt` directs readers to `R3_READ_FIRST/00_START_HERE/START_HERE_AR.md`; follow its nine-step sequence. The extracted `R3_READ_FIRST/` contains all requested sections 00–07 and 09. The R3 ZIP is in `NEW_R3_SOURCE_PACK/`; `LEGACY_ORIGINAL/` contains the October 8 handoff ZIP, whose inventory includes original PRD, ARD, decision register, open decisions and design materials. `PROJECT_REFERENCE_SNAPSHOT/` and `PROJECT_REFERENCE_ARCHIVES/` hold broader historical resources. R3 says the October 9 R2 ZIP was unavailable and its content reconstructed; do not label R3 byte-identical R2. Selected legacy handoff contents were inspected as described below; not every embedded document or image was individually reviewed.

Current code, applicable AGENTS, tests and migrations determine existing implementation; signed owner decisions determine intended business rules; R3, RC2, historic Jira and Figma provide supporting evidence. See [source precedence](../R3_READ_FIRST/01_GOVERNANCE/SOURCE_PRECEDENCE.md) and [RC2](../R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md). The RC2 report asserts an approved boundary direction (reusable CRM for HQ and eligible tenants; HQ is an internal tenant; platform control plane separate; Won does not provision). Treat that as **reported approved direction**, pending verification of the underlying owner approval, not evidence of implemented behavior.

## Six decisions

The [signoff form](../R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md) marks all six **PENDING** and RC2 has an empty founder signature. No later signed record was found in the inspected pack; current Jira cannot be checked. Historical recommendations are not approved:

| Decision | Choices A / B / C | Historic recommendation | Status |
|---|---|---|---|
| Buyer scope | B2B only / B2B-first Person and Organization / equal B2B-B2C | B | Pending |
| Direct opportunity | Lead required / direct with source and rationale / manager only | B | Pending |
| Pipeline | fixed global / tenant-editable default / multiple configurable | B | Pending |
| Visibility | owner only / owner, assigned team and explicit manager grants / tenant-wide | B | Pending |
| Tasks and messaging | CRM-owned engines / WorkManagement and Communication / timeline only | B | Pending |
| Bespoke handoff | CRM delivery / project as task / typed delivery-owner handoff | C | Pending |

Approval must identify actor, option, constraints and rationale; it does not authorize code or cutover. Default stage identities, transition graph, close facts, currency rules and override permissions also require explicit agreement. RC2 proposes terminal outcomes and one editable pipeline; historical Figma documentation depicts Closed Won as a board column and multiple pipelines. Actual live design and owner decision must determine resolution; no prototype interaction establishes business authority. Lead qualification and an Opportunity's qualification stage are separate concepts.

## Capabilities and status

| Category | Product intent / verification |
|---|---|
| Approved P0 | No complete signed P0 feature list was found. Boundary direction above is reported approved in RC2; inspect the underlying ADR and later decisions before representing it as independently verified. |
| Proposed P0 | Tenant-scoped lead intake, source/provenance, ownership, qualification and candidate matching; Party references without automatic merge; opportunity lifecycle, controlled stages and close; scoped reports; accounts/contacts and activity; WorkManagement/Communication references; HQ outcome handoffs; bilingual accessible UX. Details depend on the six choices and contracts. See [P0 and future](../R3_READ_FIRST/02_PRODUCT/PRODUCT_SCOPE_P0_AND_FUTURE.md). |
| Future or separate approval | Multiple pipelines, automated forecasting/AI, CRM custom-field runtime, campaigns and mass outreach, global Party merge, full delivery/project execution and financial revenue management. |
| Existing implementation | Source-pack claims are historical. See current as-built, Party and Platform Sales inventories in this discovery set for code-grounded results; no CRM functionality is marked implemented by this document. |
| Legacy migration | Platform Sales historical lead, activities and communications require a current source and data inventory, approved mapping and separately authorized single-writer migration. See `05` and `08`. |

Lead intake should preserve submitted facts and distinguish retries from new interest; candidate suggestions are not merges. Accounts and contacts rely on Party-owned canonical identity. Opportunity totals are commercial estimates, not Finance cash or revenue. HQ expansion must refer to its existing tenant; a new SaaS fulfillment, delivery engagement or partnership requires its own authorized owner and contract. These are proposed workflows until their relevant decisions are signed.

## Evidence limits

Live Jira cannot establish whether a later approval exists (connector grants only the MMC site). R3 lists historical design IDs but they are not live Figma verification. Production data, runtime behavior, DB provider acceptance, current Party readiness and deployed user workflows cannot be inferred from RC2 or prior test totals. Design/code conflicts should be resolved by the owner and recorded with changed acceptance criteria, not silently resolved by developers.

## Original October 8 handoff reconciliation

Read directly inside `LEGACY_ORIGINAL/SCRIPE_CRM_Complete_Chat_Figma_Context_Handoff_2026-10-08 (1).zip`: `00_START_HERE/EXECUTIVE_CONTEXT_AR.md`, `01_SESSION_CONTEXT/NEXT_ACTIONS_AND_ACCEPTANCE_GATES_AR.md`, `03_PRODUCT_AND_ARCHITECTURE/CRM_PARTY_BOUNDARIES_DECISIONS_AND_GAPS_AR.md`, `03_PRODUCT_AND_ARCHITECTURE/SOURCE_PRECEDENCE_AND_CONFLICTS_AR.md`, and `05_ORIGINAL_SOURCE_DOCUMENTS/README.md`, `DOCUMENT_MAP.md`, `DECISION_REGISTER.md`, `OPEN_DECISIONS.md`. Searched targeted ownership and precedence excerpts of `MASTER_PRD.md`, `MASTER_ARD.md`, `SOURCE_OF_TRUTH_GOVERNANCE.md` and the July `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md`; these very large compiled documents were **not read exhaustively**. The embedded RC2 is represented by the R3 snapshot and still requires source/approval validation. Archive paths above are relative to `SCRIPE_CRM_CHAT_HANDOFF_2026-10-08/`.

| Historical evidence | Reconciliation / outstanding action |
|---|---|
| July ownership reconciliation and `MASTER_PRD` distinguish `CRM.PlatformSales` and `CRM.TenantCRM`; the October executive handoff describes **one reusable engine** for HQ and tenant contexts, with specific HQ adapters. | These describe commercial contexts and ownership, not proof that two engines or physical modules must exist. Propose one shared domain engine with context-specific authorization and adapters; owner must approve the physical decomposition against current code. |
| `DECISION_REGISTER.md` lists `DEC-CRM-001 Extract CRM from Entitlements` as resolved on 2026-10-06, but gives no detailed signed decision or migration authorization. | Evidence of historical intended ownership, not proof the extraction occurred or approval to delete/cut over. Reconcile with current code and separately approve the migration. Its `OPEN_DECISIONS.md` lists only legacy documentation cleanup, so its silence does not supersede the later unsigned RC2 six-choice form. |
| Historical design handoff reports four pipelines, a Closed Won column and advanced forecasts; RC2 proposes one editable pipeline, terminal outcomes and basic reporting. | Design intent and proposed product policy differ; sign decisions and review the live Figma file before freezing a design/contract. Neither historical prototype counts nor its sample data proves functionality. |
| The handoff warns that old sources imply Party equals Lead or automatic tenant creation; phone matching can also be ambiguous. | Require explicit identity matching and preserve raw intake; avoid automatic Party merge and provisioning. Confirm detailed duplicate/phone policy with the owner and Party security contract. |
| Old audit descriptions vary on whether all billing belongs to Finance. | Preserve the semantic distinction: platform subscriptions/entitlements versus tenant operational finance, validated against current implementations. |
| Reference token JSON and historical design language differ in palette. | Map actual Figma intent to current frontend semantic tokens, then resolve any conflict in design review; do not infer a palette change from historical assets. |

The archived executive and domain summaries repeat that the six RC2 options are proposed; they do not provide a subsequent signature. Their historical Party audit is static and does not establish current tenant isolation, provider behavior or runtime readiness. Archive-wide review and independent verification of claimed founder ADR approvals remain incomplete.

## Archive text inventory and inspection coverage

Every direct `.md`, `.txt`, `.json`, `.csv` and `.html` entry in the handoff ZIP is enumerated below. **Full** means content was reviewed in this discovery (RC2 via byte-identical R3 snapshot); **targeted** means selected relevant passages or search results only; **inventory** means listed but content not reviewed. Nested ZIP contents, images, and other binaries were not enumerated or inspected here. Filenames are relative to `SCRIPE_CRM_CHAT_HANDOFF_2026-10-08/`.

| Archive member | Bytes | Coverage |
|---|---:|---|
| `00_START_HERE/EXECUTIVE_CONTEXT_AR.md` | 4800 | Full |
| `00_START_HERE/NEW_CHAT_OPENING_MESSAGE_AR.md` | 3059 | Full |
| `00_START_HERE/PACK_ASSETS_MANIFEST.json` | 2928 | Full |
| `00_START_HERE/README_FIRST_AR.md` | 4210 | Full |
| `00_START_HERE/SOURCE_ASSETS_INDEX.md` | 3809 | Full |
| `01_SESSION_CONTEXT/DETAILED_CONVERSATION_RECONSTRUCTION_AR.md` | 19990 | Full |
| `01_SESSION_CONTEXT/NEXT_ACTIONS_AND_ACCEPTANCE_GATES_AR.md` | 4840 | Full |
| `01_SESSION_CONTEXT/RELIABILITY_AND_COVERAGE_NOTE_AR.md` | 2792 | Full |
| `01_SESSION_CONTEXT/USER_INTENT_VERBATIM_EXCERPTS_AR.md` | 3651 | Full |
| `02_FIGMA_DESIGN/CURRENT_FIGMA_DEEP_HANDOFF_AR.md` | 17211 | Full |
| `02_FIGMA_DESIGN/FIGMA_CHANGES_AND_QA_LEDGER.md` | 3981 | Full |
| `02_FIGMA_DESIGN/FIGMA_INVENTORY.json` | 8468 | Inventory |
| `02_FIGMA_DESIGN/ORIGINAL_IMAGE_REFERENCES.md` | 1883 | Full |
| `03_PRODUCT_AND_ARCHITECTURE/CRM_PARTY_BOUNDARIES_DECISIONS_AND_GAPS_AR.md` | 7647 | Full |
| `03_PRODUCT_AND_ARCHITECTURE/SOURCE_PRECEDENCE_AND_CONFLICTS_AR.md` | 5238 | Full |
| `04_REFERENCE_ASSETS/BRAND/SCRIPE_Design_Tokens_Reference_2026-07-18.json` | 8616 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/CRM_P0_DECISION_PACKAGE_RC2.md` | 40974 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/DECISION_REGISTER.md` | 373 | Full |
| `05_ORIGINAL_SOURCE_DOCUMENTS/DOCUMENT_MAP.md` | 706 | Full |
| `05_ORIGINAL_SOURCE_DOCUMENTS/LEGACY_DOC_INVENTORY.md` | 6020 | Full |
| `05_ORIGINAL_SOURCE_DOCUMENTS/MASTER_ARD.md` | 1030002 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/MASTER_ARD_formatted.md` | 1028324 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/MASTER_PRD.md` | 3095113 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/MASTER_PRD_formatted.md` | 3084341 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/OPEN_DECISIONS.md` | 352 | Full |
| `05_ORIGINAL_SOURCE_DOCUMENTS/PROJECT_CONTEXT_BOOTSTRAP.md` | 1415 | Full |
| `05_ORIGINAL_SOURCE_DOCUMENTS/Pasted text.txt` | 42868 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/README.md` | 551 | Full |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_AI_CONTEXT_MASTER.md` | 16599 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_AI_CONTEXT_MASTER_CURRENT_2026-07-17.md` | 13924 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_AI_CONTEXT_MASTER_REFERENCE_PACK_2026-07-17.md` | 11401 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Brand_and_Showcase_System_CURRENT.md` | 40991 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Business_Model_GTM_and_Packaging_CURRENT.md` | 10422 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Company_Identity_Platform_Direction_and_Positioning_CURRENT.md` | 32890 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Decision_Grade_Ecosystem_Architecture_and_Readiness_Audit.md` | 17658 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md` | 1039131 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md` | 1787328 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Final_Platform_Readiness_and_Next_Execution_Decision_Report.md` | 16159 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md` | 149546 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_MASTER_Showcase_EN.html` | 292477 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Massive_Ecosystem_Audit_Report.md` | 158104 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md` | 14881 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md` | 2402893 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_PartyKernel_Deep_AsBuilt_Boundary_and_CRM_Readiness_Audit.md` | 58617 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Product_Knowledge_Base.md` | 30124 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Product_Stories_and_Use_Cases_CURRENT.md` | 9874 | Full |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Project_Resources_Master_Index_REFERENCE_PACK_2026-07-17.md` | 7323 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Project_Resources_UPLOAD_PACK_README.md` | 1895 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md` | 128151 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Sports_Operations_OS_Market_Research_and_Validation_CURRENT.md` | 9850 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md` | 2774623 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Sports_Operations_OS_Vision_and_Strategy_Bible_CURRENT.md` | 8505 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Ultimate_Implementation_Master_Plan.md` | 67072 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Ultimate_Master_Blueprint.md` | 3128632 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md` | 13931 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/SOURCE_OF_TRUTH_GOVERNANCE.md` | 21796 | Targeted |
| `05_ORIGINAL_SOURCE_DOCUMENTS/VENUE_R1_REFACTOR.md` | 194 | Inventory |
| `05_ORIGINAL_SOURCE_DOCUMENTS/book.md` | 1765403 | Inventory |
| `NEW_CHAT_OPENING_MESSAGE_AR.md` | 3059 | Inventory |
| `README_FIRST_AR.md` | 4210 | Inventory |
| `SHA256_MANIFEST.txt` | 10205 | Inventory |

The archive and R3 `CRM_P0_DECISION_PACKAGE_RC2.md` have matching SHA-256 `1f2e3c41d40f8d341c7b6cfddc3b7dd7d01c9761cedb3ac631205cf38753d3a2`; selected R3 excerpts therefore correspond to the embedded RC2 bytes. The handoff explicitly says its conversation history is a reconstruction, not a complete transcript. Historical visual QA is not WCAG, full RTL or responsive certification.

**Coverage update:** the extracted `CURRENT_FIGMA_DEEP_HANDOFF_AR.md`, `FIGMA_CHANGES_AND_QA_LEDGER.md`, and `ORIGINAL_IMAGE_REFERENCES.md` were subsequently read in full. They report historical desktop/dialog QA and explicitly identify unresolved responsive, focus, contrast, ownership and semantic questions. Their October 8 counts and statement that no RTL samples existed are historical: the current MCP inventory in [04](04_FIGMA_MCP_AND_DESIGN_SYSTEM_REVIEW.md) identifies later RTL sample frames and expanded button variants. This does not establish full RTL or accessibility acceptance.

The historical new-chat prompt asks for Figma edits, but it is archived task context, not a current instruction. Goal 0 explicitly prohibits modifying Figma. The manifest is an index of historical copies and its inclusion claims do not prove the nested ZIPs remain in the current extraction.

The historical `SCRIPE_Product_Stories_and_Use_Cases_CURRENT.md` was read in full. Its cross-module stories call for retaining data when a capability is disabled, rechecking authorization on retry/sync, and explaining whether a failure committed and whether retry is safe. These are useful acceptance questions for CRM feature gating, recovery and UI, not proof of deployed behavior or independent P0 approval. The Party merge story describes desired preservation and reversal policy; it does not authorize CRM to merge identities. Apply the current source, owner policies and CRM-specific tests before relying on those stories.

An additional identifier conflict needs correction before relying on a decision reference: `DECISION_REGISTER.md` labels `DEC-CRM-001` as extraction from Entitlements, while `Pasted text.txt` lines 478–496 uses the same ID in an **example** about Party independence. This is evidence of identifier ambiguity, not two independently approved decisions. Locate original decision records and assign unambiguous IDs before approval. `PROJECT_CONTEXT_BOOTSTRAP.md` also gives a broad Product > Architecture > Implementation ordering; its as-built caveat and `Pasted text.txt` lines 321–370 distinguish question types. Apply the user-specified rule: code and tests govern existing facts, explicit approvals govern intended product behavior; escalate actual conflicts.

The historical readiness report urges immediate extraction and labels Party mature, while the Party audit describes static gaps and recommends a contract first. Neither establishes today’s readiness or authorizes extraction. Historic Venue phone-required examples are use-case-specific, not a universal Party phone requirement. Revalidate all such claims against current code and tests.

**Material RC2 mapping correction:** the October RC2 field-mapping table describes `Converted` as meaning legacy SaaS tenant conversion. Current source review found status and bulk-status handlers can assign `Converted` without provisioning or a tenant reference. The historical mapping is therefore unsafe as a blanket current-data interpretation; preserve the original status and reconcile each row against its tenant reference and authoritative provisioning evidence. See [05](05_ENTITLEMENTS_PLATFORM_SALES_INVENTORY.md) and [08](08_SAFE_PLATFORM_SALES_MIGRATION_STRATEGY.md). Do not infer a Won or create a tenant during backfill.
