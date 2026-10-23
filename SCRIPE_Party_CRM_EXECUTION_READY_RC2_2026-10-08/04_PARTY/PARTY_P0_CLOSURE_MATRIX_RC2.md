# Party definition of done, not a claim it's closed

**Scope:** ERP-grade canonical Person/Organization identity usable for CRM, HRMS, Venue, Finance; no speculative full SAP clone. Baseline: Backend `0adcae55...`, Frontend `a658e5ac...`, code-inspected only.

| ID | User outcome | Current evidence | Required solution | Owners | Gate |
|---|---|---|---|---|---|
| PARTY-01 | Create usable person in one request | Root + child separate writes | Atomic Party+Person, FullName roundtrip, stable encrypted ID | Backend P1 | Required/negative/rollback tests |
| PARTY-02 | Create business entity in one request | Root + child separate writes | Atomic Party+Organization, LegalName/DisplayName preserved | Backend P1 | Transaction tests |
| PARTY-03 | Cannot corrupt type | `UpdateParty` mutates Type | Reject immutable Type switch even via direct API | Backend P1 | 409/validation tests |
| PARTY-04 | Stable subtype association | child update assigns PartyId | Forbid ordinary reassignment, protect referential integrity | Backend P1 | Update/foreign tenant tests |
| PARTY-05 | Existing production callers aren't broken | Venue root-only create | additive API & monitored compatibility path, documented coordinated cutover | P1+UI | Existing tests + caller scan |
| PARTY-06 | No orphan/legacy bad records | Old root-only rows possible | tenant-scoped profiling; repair/link or flag; **do not mass delete** | DBA+Backend | Dry-run counts, reversible plan |
| PARTY-07 | People/businesses can be reached | ContactPoint only raw Type/Value | contact normalization, country-aware phone, protected email, preferred contact rules | Backend P2 | Phone/email tests, privacy |
| PARTY-08 | Arabic and English search with phone and email | PartySearchSpec DisplayName contains only | unified tenant-safe directory search, exact + normalized + bounded fuzzy candidate ranking | Backend P2 | relevance + latency budgets, tenant isolation |
| PARTY-09 | No accidental duplicate customer | MergeCandidate CRUD only | suggest candidates before create; explicit human review; no automatic hard merge | Backend P2 | duplicate negatives, false positive safety |
| PARTY-10 | Identifiers aren't globally unsafe | TaxId raw; no jurisdiction model | typed issuer/jurisdiction/ID categories when approved, secure storage/search, policies | Deferred after micro-ADR | Permission & privacy tests |
| PARTY-11 | Party UI usable by staff | Seven CRUD grids, raw GUIDs | Directory → Create Person/Org → Profile tabs/relationships; no user-entered PartyId | Frontend P1/P2 | E2E, AR/EN RTL, accessibility |
| PARTY-12 | Venue creates a real Party | Venue name/type POST | Switch minimal customer creation to atomic endpoint with reachable contact if agreed policy, no booking/deposit refactor | Frontend bridge | No orphan, existing booking regression |
| PARTY-13 | HRMS can reuse canonical person | StaffMember distinct name/email | plan association & backfill; do not refactor HRMS under Party PR | HRMS later | later E2E |
| PARTY-14 | Finance history remains true | CustomerPartyId/PayerPartyId scalar refs | delete/retention and future merge must not erase invoice facts | Cross-module audit | reference safety cases |
| PARTY-15 | Tenant & PII boundaries correct | BaseDbContext filter, PartyReader tenant NotFound | deny null tenant writes, no foreign tenant IDs, FLS/read masking, audit | All | security harness |
| PARTY-16 | Multi-provider deployable | SqlServer/Oracle/PostgreSql migrations | tested migrations/backfill with environment + evidence | Backend+DBA | provider-specific test reports |

## Slice sequencing

**P1 now:** PARTY-01 through 05, essential P15, P16, Unicode baseline; P6 analysis. Do not accept claims of general "Party complete" at P1.

**P2 after contact micro-ADR:** PARTY-07 through 09 and P15/P16. Search quality needs controlled benchmark with Arabic/English and a real data volume, not an all-record in-memory Levenshtein scan. Do **not** stem personal names as if they were dictionary terms; stemming can change identity matches.

**P3 UX + cross-context exit:** PARTY-11/12 with backend contracts; P13/14 documented as exact consumers but not a requirement to rebuild HRMS or Finance in Party release.

## Standard name data behavior

Preserve `FullName` as entered (controlled whitespace trimming only), no mechanical first/last split. Use `DisplayName` for UI; `GivenName`, `FamilyName`, and alternative name records optional. An organization has distinct legal name and presentation name. Existing column migration must be additive and safe on all 3 providers; if no schema freeze for a field placement, agent must propose one concise ADR instead of hacking it.

## Contextual completeness — not global phone-required

Canonical Party may be created as preliminary CRM prospect with name only. *Consumer action* decides whether a verified/reachable contact, guardianship, payment or billing requirements are required. For future Venue reservations, the owner wants a reachable phone; booking deposit mechanics are intentionally **out of scope**. Never stamp a phone as `Verified` merely because it parses as valid.

## Test evidence labels

`NOT_IMPLEMENTED`; `IMPLEMENTED_UNTESTED`; `TESTED_UNIT`; `TESTED_INTEGRATION`; `TESTED_PROVIDER`; `ACCEPTED_UX`; `ROLLED_OUT`. A source file's existence is not acceptance. Automated releases need path-specific outcomes, rollback and updated code SHA.
