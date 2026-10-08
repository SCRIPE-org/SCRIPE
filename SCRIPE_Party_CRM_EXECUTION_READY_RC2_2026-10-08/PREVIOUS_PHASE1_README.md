# SCRIPE — Enterprise Source Pack vNext / Evidence Workbench

**Snapshot date:** 2026-10-08  
**Status:** PHASE 0 / EVIDENCE-LED FOUNDATION — not the finished all-code, all-feature 10,000+-line corpus.  
**Primary goal:** Build an evidence-backed, feature-level, reusable source of truth for the complete SCRIPE company/platform, horizontals, verticals and custom solutions; use it to stabilize Party and deliver the first serious CRM, then HRMS and later Venue/Finance according to validated dependencies.

## Critical distinction

This **is not** a new implementation plan that silently supersedes existing governing documents. It is a documented working entrypoint that preserves founder-approved decisions and exposes unsettled questions. The long-form PRDs/ARDs/ERDs and the final module dossiers will be built iteratively from code, tested behavior, approved decisions, and historical materials with verified provenance.

**Truth labels:** `VERIFIED_RUNTIME` (observed runtime + tests), `AS_BUILT_CODE` (inspected code/schema), `TARGET_APPROVED` (founder/governing ADR), `TARGET_PROPOSED`, `REFERENCE_UNVERIFIED`, `UNKNOWN`, `BLOCKED`, `DEFERRED`. A document's length does not upgrade its truth label.

## Read order

1. `00_GOVERNANCE/AUTHORITY_AND_PACK_RULES.md` — rules, provenance, scope.
2. `01_DECISIONS/DECISION_CHECKPOINT_2026-10-08.md` — confirmed decisions, open scope.
3. `03_ROADMAP/EXECUTION_DEPENDENCY_ROADMAP.md` — sequencing and explicit non-goals.
4. `04_PARTY/PARTY_DOMAIN_READINESS_BASELINE.md` — Party current state and CRM gates.
5. `05_CRM/CRM_KICKOFF_BOUNDARY_AND_SCOPE.md` — SaaS Contact Sales, services, platform separation.
6. `02_EVIDENCE/SOURCE_AND_CONFLICT_LEDGER.md` — first source conflicts and evidentiary standard.
7. `06_MODULE_CATALOG/MODULE_COVERAGE_MATRIX.md` — coverage by product/module.
8. `90_REFERENCE_INVENTORY/DOCS_ZIP_FILE_MANIFEST.md` — full catalog of docs.zip, not endorsement.

## Inputs actually checked for this draft

- Github `SCRIPE-org/SCRIPE-Backend`, `main` at `d5fc2468b3393ff35d67cb2724342eb49dd89943` (Party code and selected consumers; not full-platform live test).
- Github `SCRIPE-org/SCRIPE-Frontend`, `main` at `102d521acf3946f2dbaf614d010449b7e387b613` (Party frontend, Venue CustomerPicker and Booking UI; not runtime test).
- `SCRIPE_PartyKernel_Deep_AsBuilt_Boundary_and_CRM_Readiness_Audit.md` — code audit dated 2026-10-07; no tests run in that audit.
- Founder-approved ADR-001 and ADR-002; founder's 2026-10-08 clarification about contextual minimum contact and no phone-free Venue booking.
- `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md`, `SCRIPE_Company_Identity_Platform_Direction_and_Positioning_CURRENT.md`, `SOURCE_OF_TRUTH_GOVERNANCE.md`, `MASTER_PRD.md`, `MASTER_ARD.md`, relevant business and product references.
- `docs.zip`: **294 archived Markdown reference files**, inventoried (not code-verified or automatically promoted).

## Scope control

**Current work:** Party critical domain contracts + CRM PRD/ARD/ERD/migration readiness. **Following work:** CRM vertical slices; HRMS Party linkage, then Venue/Finance ordering evaluated on real product dependencies; all other modules maintained in the long-term coverage map. No active Venue refactor or production system will be changed merely by authoring this pack.

## What is NOT done

- No code changes, commits, migrations, builds, provider parity checks or production access.
- No assertion that all 294 docs.zip files or the 3 MB existing master PRD are up-to-date.
- No complete feature-level audit of every horizontal/vertical yet.
- No final decision about Party search implementation, identifiers, role policy, merge, payment workflow, CRM pipeline configuration, HRMS integration or Venue/Finance sequence.

## Completion model for the eventual large source pack

Each module gets its own evidence-backed specification with per-feature status; business journeys; domain aggregates/invariants; complete API/permissions/event/data contracts; UI design and RTL; error, concurrency, audit, migration, integration, performance, testing and observability requirements; dependencies and phased delivery. Volume follows complexity, not an artificial line quota. All historical files remain traceable, with explicit supersession rather than silent replacement.


## 2026-10-08 — Current conversation additions

The founder confirmed: **focus on enterprise-wide source pack and CRM first**, not continued Venue edge-case discussion. Venue booking's phone requirement stands, and deposit/advance concerns are recorded only for later Venue/Finance treatment.

**Read these NEW artifacts next:**

- `02_EVIDENCE/GITHUB_MAIN_TECHNICAL_SURFACE_INVENTORY.md` — 17 backend and 12 frontend module directories; code surfaces/structural caveats.
- `02_EVIDENCE/SOURCE_COVERAGE_AND_READ_STATUS.md` — exactly what has and has not been inspected.
- `02_EVIDENCE/DOCS_ZIP_HIGH_RISK_CLAIM_RECONCILIATION.md` — dangerous discrepancies in existing documentation (fuzzy merge, GL, shifts, lead→tenant).
- `04_PARTY/PARTY_FEATURE_LEVEL_AS_BUILT_VS_TARGET.md` — 20 feature dimensions and CRM entry gates.
- `05_CRM/CRM_FOUNDATION_PRODUCT_AND_HANDOFF_CATALOG.md` — 10 distinct sales cases, one engine and separate privileged provisioning.
- `05_CRM/ENTITLEMENTS_LEGACY_CRM_EXTRACTION_EVIDENCE_AND_MIGRATION.md` — protected legacy data migration review.
- `07_HRMS/HRMS_PARTY_ALIGNMENT_BASELINE.md` — early Party/Staff linkage proof.
- `08_CROSS_MODULE/CANONICAL_BUSINESS_OWNERSHIP_AND_HANDOFFS.md` — ownership and target integration boundaries.
- `03_ROADMAP/CRM_FIRST_FEATURE_WAVES_AND_ACCEPTANCE_GATES.md` — staged roadmap including documentation quality gates.
- `06_MODULE_CATALOG/TECHNICAL_DOSSIERS/` — one honest source/evidence queue for each of 17 backend modules.

**No false exhaustive review:** 5,422 backend + 4,177 frontend file paths were represented by Git tree inventories; they were NOT all opened and read line-by-line. A high-assurance source pack requires automated per-file review ledgers + verification. This workbench is the first foundation, not the finished megapack.


## Phase 1 — critical path deepening (2026-10-08)

This release **adds decision-grade draft specifications** for Party + CRM, rather than claiming a complete audit of all code files or immediate implementation authorization. Read these first:

1. `02_EVIDENCE/CRITICAL_PATH_CODE_EVIDENCE_REGISTER.md` — 28 code-grounded findings with original GitHub file refs and test caveats.
2. `04_PARTY/PARTY_TARGET_PRD_AND_DATA_DICTIONARY_V1_PROPOSED.md` — Person and Organization field-by-field target catalogue, contextual readiness and examples.
3. `04_PARTY/PARTY_ARCHITECTURE_ERD_AND_MIGRATION_SPEC_PROPOSED.md` — architectural and data design, atomic creation and migration sequence.
4. `04_PARTY/PARTY_SEARCH_RESOLUTION_AND_DUPLICATE_POLICY_PROPOSED.md` — Arabic/English normalized search, dedup decisions, privacy and merge boundaries.
5. `05_CRM/CRM_MASTER_PRD_PRODUCT_CAPABILITIES_V1_PROPOSED.md` — 30 CRM capabilities + 15 concrete sales stories (HQ SaaS/custom/partner and tenant sales).
6. `05_CRM/CRM_ARCHITECTURE_ERD_AND_CROSS_CONTEXT_SECURITY_PROPOSAL.md` — shared CRM aggregate proposal, Control Plane authorization, fulfillment saga and events.
7. `05_CRM/ENTITLEMENTS_LEAD_EXTRACTION_AND_SAFE_CUTOVER_RUNBOOK_V1.md` — exact legacy fields and failure modes, cutover/migration/rollback requirements.
8. `08_CROSS_MODULE/PARTY_CRM_HRMS_VENUE_FINANCE_INTEGRATION_CONTRACT_MATRIX.md` — boundaries and interfaces.
9. `03_ROADMAP/PARTY_CRM_DELIVERY_BACKLOG_WITH_EVIDENCE_GATES.md` — proposed sequenced implementable backlog with test gates.
10. `01_DECISIONS/IMMEDIATE_DECISIONS_AND_NO_REOPEN_LIST.md` — confirmed ADRs vs open choices grouped in three workshops.
11. `02_EVIDENCE/DOCS_ZIP_PARTY_CRM_CLAIM_RECONCILIATION_V1.md` — selected historical-doc vs source contradictions.
12. `02_EVIDENCE/NEXT_REPOSITORY_VERIFICATION_RUNS.md` — live agent runtime verification handoff.

**No new architectural decision in Phase 1 is marked APPROVED**. Existing founder ADRs remain binding; newly suggested table names, DTOs, lifecycle states and policies are TARGET_PROPOSED, awaiting decision and live test evidence. Other modules remain inventoried at Phase 0 resolution; do not confuse total repo file counts with a line-by-line review.

13. `06_MODULE_CATALOG/MODULE_CLASS_SURFACE_INVENTORY_AS_BUILT_CODE.md` — static class source-name inventory of 17 backend module directories and 12 frontend module folders (file existence ≠ implemented capability).
