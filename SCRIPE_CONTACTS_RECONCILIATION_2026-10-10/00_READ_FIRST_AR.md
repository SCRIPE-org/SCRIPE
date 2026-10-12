# SCRIPE Contacts — Cross-Agent Reconciliation (2026-10-10)

## Decision
This is an INCREMENTAL CORRECTIVE HANDOFF, not a new project, rewrite, feature expansion, or instruction to recreate the prior audit. The earlier implementation work is local/uncommitted. Keep `PartyKernel`, `PartyId`, canonical tenant ownership and approved domain invariants. Only user-visible names become **Contacts / جهات الاتصال**.

## Evidence classification
- Codex-reported local backend: PartyKernel 323/323; HTTP-focused 15/15; release solution build passed. New organization receipt migrations exist for SQL Server, PostgreSQL, Oracle, **not applied**. No provider runtime upgrade verification. Full solution tests are **not green** (see attached backend evidence).
- Antigravity-reported local frontend: TypeScript no errors; 26/26 Party tests; mocked and not real full-stack E2E. Odoo evidence archive has 31 screenshots; SCRIPE archive has 11 files, several mislabeled/reused.
- We compared the uploaded screenshots as files, NOT current local runtime. Do not claim observed live SCRIPE behavior without rerunning locally.

## Critical reconciliation findings
1. `PartyPicker` documents `partyRepository.getAll()` as its search, while backend delivered two typed canonical lookup endpoints. Generic subtype entity lookups are NOT equivalent; risk of wrong IDs.
2. Backend typed lookup/profile projections do **not** return phone/email/minor-status/TaxId; frontend picker documents these as optional safe preview fields. Remove unsupported fields from default selector; only use separately authorized contact-point reads if explicitly required and permitted.
3. Backend marks Representative/Company affiliation contract unresolved; frontend calls representatives ready. Distinguish attractive UI from persisted typed affiliation and permission/tenant tests. Never repurpose Guardian/EmergencyContact into Representative.
4. Backend source inspection reports generic `POST /api/v1/Parties` still reachable via Party frontend service; frontend says all live forms use typed routes. Trace every reachable caller and show evidence. Do not delete legacy route until all consumers/telemetry checked.
5. Organization idempotency implementation is real in source/tests but its additive migrations are unapplied. A true persisted retry guarantee cannot be claimed for an un-upgraded runtime.
6. ContactPoint writes are separate, NOT in atomic Party create. Recovery must say exactly which committed and enable attach/retry to the existing canonical ID, no automatic duplicate.
7. Frontend screenshot proof is unreliable in places (see `03_SCREENSHOT_QA_FINDINGS.md`).
8. Historical API drafts suggest raw `PartyContactPoint.Value` OR search, new `PartyAddress`, tags, 500-record batch import. None is automatically approved. Contact matching needs permission-aware, secure matching semantics and coordination with parallel Shared Enterprise Search.
9. `PartySelectionResult.id` is an encrypted API transport token. Confirm its stability/storage/resolve semantics before CRM persists it as its cross-module reference. Never assume it's a physical database foreign key.

## Scope for this pass
**Must close now:** contract convergence; typed-create reachable call sites; stable per-intent retry keys; accurate partial-save handling; basic List/Cards + Profile + selector visual/runtime evidence; safe representative behavior or honest disabled/placeholder state; tests; CRM gate.
**Explicitly defer unless a signed-off CRM scenario proves necessity:** tags, map, activity timeline, hierarchy visualization, smart metrics, complex import/export, merge automation, global fuzzy/stemming, arbitrary company taxonomy and global geo services, brand redesign.

## Boundaries
- Source: current repository, AGENTS.md, latest ADRs and current dirty Git state outrank reports. Preserve existing work.
- No fetch/pull/push/commit/PR/stash/reset/branch switches. No DB creation/update/seed/migration application without **new explicit owner approval**. Do not modify Venue/CRM/HRMS/Shared Enterprise Search ownership.
- Backend owner = Codex. Frontend owner = Antigravity. Both coordinate via exact contracts and evidence. No speculative endpoints or guaranteed Odoo parity claims.
- Security: uploaded transcript exposed third-party API credentials. Revoke/rotate those credentials, do not repeat them, remove from shared logs/artifacts, and never feed secrets into prompt-optimization tools.

## Suggested order
1. Send `01_CODEX_CORRECTION_PROMPT.md` + this pack to Codex and `02_ANTIGRAVITY_CORRECTION_PROMPT.md` + this pack to Antigravity. They start in parallel.
2. Antigravity immediately aligns FE to verified typed contracts, reruns actual SCRIPE screenshots with traceable steps, verifies all create paths. Codex checks legacy usages, address/affiliation ownership, resolver/ID semantics, security gaps and exact safe lookup design.
3. Cross-check the resulting `contacts-contract-v1` matrix, then seek approval for an **isolated ephemeral** database smoke. Run focused E2E and decide CRM gate; no blanket GO from mock tests.
