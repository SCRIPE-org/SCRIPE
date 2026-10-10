# SCRIPE Contacts → CRM Dependency Gate (Evidence-Driven)

**Gate scope:** only the Contacts/Party foundation the upcoming CRM requires. This is not broad Odoo parity or CRM execution.

## Status convention

Each CT test outcome must be `PASS (with linked evidence)`, `FAIL`, `BLOCKED (reason + approval needed)`, or `NOT RUN`. A reported test count or screenshot path is *not* a pass without actual output/artifact. For transient browser demos, missing access is `BLOCKED`, not a SCRIPE product failure.

| ID | Must work | Evidence (Codex / Antigravity / joint) | Initial state |
|---|---|---|---|
| CT-01 | Person create atomic, tenant-owned immutable canonical `PartyId`, FullName exact Unicode including Arabic; same-intent retry returns same canonical identity | Party relational tests, HTTP, actual UI create and retry; payload + output with sensitive content redacted | NOT RUN |
| CT-02 | Organization create atomic, required LegalName distinct from display; network uncertainty must NOT create duplicates | Org create contracts + tests; durable receipt if implemented and approved, otherwise explicitly safe recovery + owner-accepted limitations; no blind retry | NOT RUN |
| CT-03 | Supported new Party creates **cannot** produce untyped root; generic legacy route risks/consumers fully classified | Inventory every verified caller; prove supported Party-owned UI uses typed endpoints; any still-reachable external root-only create is explicitly unresolved, not false universal invariant claim | NOT RUN |
| CT-04 | Find existing Person/Org by effective authorized name; phone/email if required by **actual CRM first journey**; preview and return canonical encrypted Party ID; avoid forced duplicate | Backend tenant/FLS lookup tests and functioning browser picker; clear unsupported field scope; paged behavior | NOT RUN |
| CT-05 | Create/edit/view phone/email methods, recover from secondary-save failure without creating new Party; link existing Person to Organization as representative when authorized | API persistence and UI save + failure/retry test; stable relationship/ContactPoint IDs | NOT RUN |
| CT-06 | Security & privacy: tenant boundaries, permissions, feature/quota, 200-route FLS restricted/unrestricted, canonical DTO safe, deletion visibility | HTTP 200 FLS and negatives, quota/concurrency, cross-tenant tests, frontend forbidden/empty/error screens | NOT RUN |
| CT-07 | Contacts visible with correct label and useful List/Cards, create/edit/profile/picker and rep UI in English/Arabic RTL across desktop/tablet/mobile | Actual current SCRIPE screenshots, interaction recording/test, keyboard/a11y/390px no overflow, no fake quality/verification | NOT RUN |
| CT-08 | Real frontend ↔ real backend ↔ isolated persisted database smoke for core journeys; mocks never mislabeled as full E2E | Verified URL/commands/data outcomes, tests, scoped DB environment approval; provider scope stated | BLOCKED UNTIL OWNER APPROVES ISOLATED DB WRITES/TESTS |
| CT-09 | Stable **Party-owned** lookup/create selection contract that CRM can use without copying Party data or accessing private fields | Checked endpoint DTOs, canonical ID/type, permitted safe display, errors/permissions, basic contract tests and documented caveats | NOT RUN |

## Minimum acceptance journeys

1. Arabic one-word Person name with no phone/email: create, reopen and edit; no automatic name split.
2. Create Organization with `LegalName` and different `DisplayName`; search Person and link existing representative; reopen both without duplicates.
3. Search person/org with tenant-scope and permitted phone/email; preview safely, **select existing**, return encrypted Party reference.
4. Simulate double-click, retry, lost response/timeout, quota exhausted and second write fails; prove how UI preserves a single Party and what the user can recover.
5. Permission denied/feature disabled/quota full/soft deleted/cross-tenant attempts; no privacy leakage.
6. EN/AR RTL and 390px device; list/card/create/edit/profile/picker keyboard and focus behavior; current screenshots.
7. Actual API persistence + reload where DB operation is separately approved.

## Decision policy

- **GO** only if CT-01..CT-09 are PASS with evidence or explicitly accepted scoped exception. Any exception must identify exact first CRM use case it does not block, security/integrity risk, timebox/owner and validation method. Security or canonical duplicate integrity holes are **not** eligible for silent exception.
- **CONDITIONAL GO for CRM design and nonintegrated development** may be granted earlier if typed create/safe lookup contract is source-verified, while runtime and schema-dependent blockers remain openly tracked. Never label as production-ready integration.
- **NO-GO for CRM integration** if an actual supported path can create duplicate/invalid canonical Party records, safety/privacy projection fails, pickup/find/reuse fails, or API/DB E2E can't be established and owner hasn't accepted a constrained dev-only gate.

## Do not postpone CRM for these unless its approved MVP actually requires them

Full Odoo parity, cross-module merge/redirect, fancy duplicate review dashboards, large imports/exports, chatter, speculative scoring charts, external tax authority verification, broad new tagging/notes engines, generalized ES/OpenSearch or multi-index architecture.

## Formal handoff packet

Codex supplies: `PARTY_BACKEND_CONTRACTS_VERIFIED.md`, `PARTY_LEGACY_CREATE_CALLER_MATRIX.md`, `PARTY_BACKEND_TEST_EVIDENCE.md`, any `PARTY_SCHEMA_APPROVAL_REQUESTS.md`.

Antigravity supplies: `ODOO_VERIFIED_CAPABILITIES.md` and actual screenshots (or browser access blocker), `FRONTEND_API_GAP_REQUESTS.md`, `SCRIPE_ACTUAL_SCREENSHOTS.zip`, `PARTY_PICKER_SELECTION_CONTRACT.md`, `FRONTEND_TEST_EVIDENCE.md`.

Joint owner acceptance: one `CONTACTS_TO_CRM_FINAL_GO_NO_GO.md` recording CT-01...09, evidence links/file names, actual open blockers, provider/runtime coverage, exceptions and explicit approval. **CRM work is a separate project owner decision after the review.**
