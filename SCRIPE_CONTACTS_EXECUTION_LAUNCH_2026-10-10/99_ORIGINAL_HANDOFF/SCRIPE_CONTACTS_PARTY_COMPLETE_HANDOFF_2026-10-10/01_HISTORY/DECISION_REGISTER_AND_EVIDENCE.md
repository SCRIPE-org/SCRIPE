# Decisions, proposals, blockers, and evidence priority

| Item | Status | Binding interpretation |
|---|---|---|
| ADR-001: SCRIPE HQ uses isolated internal tenant | ACCEPTED | Control plane separate; no nullable-tenant HQ Party exception |
| ADR-002: atomic canonical Person/Organization; exactly one subtype; immutable Party.Type and stable PartyId | ACCEPTED | Legacy generic root-only creation is technical debt, not acceptance of bypass |
| ADR-003: consumer readiness context-specific | ACCEPTED | Generic Party can be name-only; other business data checks are owned by consuming domain, out of Party scope now |
| `PartyPerson.FullName` Option A, optional structured name, separate DisplayName | ACCEPTED 2026-10-09 | Keep legacy nullable first/last; never fabricated backfill |
| `PartyOrganization.LegalName` separate DisplayName | ACCEPTED | Never blindly map DisplayName to legalName |
| User-facing name `Contacts — جهات الاتصال` | RECOMMENDED, OWNER INTEREST | Needs explicit decision on navigation/UI language, NOT automatic technical rename |
| Full technical rename of `PartyKernel` and `Party` entities to `Contacts` | UNAPPROVED; IMPACT AUDIT NEEDED | Dangerous to stable IDs/contracts; do not implement globally |
| Organization durable idempotency | RECOMMENDED, NOT BUILT | Owner expressed strong support; new provider-safe schema change still requires separate implementation approval; coordinate Shared Foundations |
| Shared Search/Idempotency platform | STRATEGIC DIRECTION ACCEPTED | Separate chat, scoped code changes isolated; module semantics stay module-owned |
| Fuzzy Search in Party (Arabic, English, phone, email) | REQUIRED TARGET, NOT BUILT | Use shared primitives; do not claim Elasticsearch needed |
| Odoo as reference | REQUESTED | Compare evidence; no blindly copying Odoo database design or unsafe auto-merge |
| Contacts + addresses + identifiers + relationships + roles | TARGET, PARTIALLY IN PLACE | Decide precise contracts and semantics before implementing unsupported UI |
| Human-reviewed identity resolution + safe merge | TARGET, NOT COMPLETE | `MergeCandidate` status != merge. Cross-module redirects require later integration gate |
| Data quality/dashboard | TARGET, NOT COMPLETE | Separate completeness/verification/readiness, no invented scores |
| Odoo UI visually inspected behind login | FALSE / NOT VERIFIED | Public page redirected to sign-in; requires authorized browser session/screenshots |
| Full Antigravity visual match to refs | AGENT CLAIM, NOT VERIFIED | 10 screenshot filenames reported but images absent here |
| Backend 310 tests/6 HTTP tests | AGENT REPORTED PASS | Source evidence in attached reports; local code/test rerun advised |
| Legacy Person FLS HTTP test | NOT VERIFIED | Test host returned 404 and never reached field projection assertion |
| Database migrations applied | OWNER REPORTED | Treat prior application done; 3-provider isolated runtime not shown; no DB changes authorized |
| CRM integration | FUTURE ONLY | Out of current Party implementation; describe contract/reference flows, not edit module |

## Authority hierarchy

1. Latest explicit founder approval **within exact scope**.
2. Accepted ADRs and approved architectural governance.
3. Current local source + verified real test evidence when actually accessible.
4. Agent-generated reports with command outputs and source lines (supportive, not fully independent).
5. Older docs/plans (historical or proposed).
6. Concept images (visual goals, not implementation).
7. Odoo documentation (external feature evidence, not SCRIPE implementation status).

## Open decisions for new Contacts chat

- UI/menu display rename only, or platform module name rename? Recommend display rename now and technical name not yet.
- UI nav path: retain `/party-kernel/parties` with redirect to new `/contacts` alias? Decide after route usage + permission audit, ensure deep link backwards compatibility.
- How should Contacts vs Contact Methods vs ContactPoint be titled to avoid ambiguity?
- Prioritize verified Odoo UX baselines: smart search/filter, contact forms, person/company links, addresses, context select existing/create new, merge, import/export. Which should be R1 vs later governance wave?
- Can Party/Contact be shared tenant-wide with branch contextual access and record-level privacy? Requires policy check rather than global assumptions.
- Organization create idempotency: define reusable shared contract, then module-owned receipt/store with safe migrations when owner approves.
- Safe FLS permissions by default and retroactive role configuration need controlled risk-assessed plan.
- Actual data quality/completeness score semantics.
- Soft-deletion of subtype independently, restore and purge policies; no destructive changes before decision.
- Odoo runbot session actual screenshot/flow verification (admin demo credentials not stored here).
