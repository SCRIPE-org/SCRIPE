# Odoo versus SCRIPE Party/Contacts — evidence-based capability matrix

**Legend:** Odoo = docs proof (not runbot UI); SCRIPE = latest source-backed agent reports, not independently runtime certified. Target = proposal. Priorities do not imply all features must ship in P1.

| Capability | Odoo documented | SCRIPE last known | SCRIPE Contacts target / recommended priority |
|---|---|---|---|
| Person / Company type | Yes | Person / Organization typed atomic commands present | Preserve canonical Party, better multi-kind chooser (core, now) |
| Company legal / display name distinction | Docs show name and Tax ID; legal/trading distinction not verified | Explicit LegalName separate DisplayName | Keep explicit separation (core, now) |
| Full Unicode one-token names | Not specifically validated from docs | Exact FullName P1 ADR/tests | Preserve no guessed splitting (core, now) |
| Kanban/tiles and list | General Odoo UI common; specific runbot NOT inspected | Directory table/card agent-reported | Robust keyboard list/cards with actual filters, useful density, consistent selection (core) |
| Contact point / email / phone | Yes | Basic ContactPoint, optional secondary writes | multiple categorized channels, validation vs verification, status/provenance (Wave2) |
| Person linked to company | Yes | PartyRelationships, representative tab | Search-and-link an existing Person Party; directional/time-bound roles (Wave2/3) |
| Billing/delivery/other addresses | Yes | PartyAddress missing by agent report | Purpose-specific structured addresses, privacy (Wave2) |
| Tags/categories | Yes | No reliable Party tags implementation evidence | Evaluate genuine workflow need and domain ownership (proposed) |
| Notes | Yes | No reliable Party notes evidence | Audited user notes only with permission boundaries (proposed) |
| CRM link existing vs create new | Yes at documented lead conversion & quotation flows | Party lookup provider `party.person` exists; consumers vary, frontend generic creation problem | Reusable consumer integration contract; **do not edit CRM yet** |
| Search/filter/sort | Odoo capabilities generally; runbot specific unverified | Limited debounced name list; client-side potential duplicates | Shared search primitives + Party ranking/tenant/FLS, AR/EN/phone/email (Wave2) |
| Duplicate candidate search | Odoo Contacts merge and Data Cleaning docs | MergeCandidate status only, Person name warning client-side | permissioned candidate scoring and human review (Wave4) |
| Controlled merge | Odoo supports manual/auto under conditions | Actual identity merge not proven | Transactional, audited survivor mapping + cross-module contract; no automatic identity merge (Wave4 with later consumer acceptance) |
| Import/export | Odoo docs XLSX/CSV with external IDs | Not demonstrated in latest Party UI | Preview, mapping, validation, idempotent upsert and audit; later gated |
| Bulk actions | List-based mass operations in Odoo | No reliable current SCRIPE proof | Safe bulk operations/undo where appropriate; separate permissions |
| Activity / chatter | Odoo activities across apps documented | Created/modified metadata only | Authenticated, true Party change events; cross-module timeline later |
| Role/relationships | Person company relation in Odoo | PartyRole & PartyRelationship basic | Typed directed, temporal, provenance, permissioned (Wave3) |
| National/business identifiers | Yes fields | Legacy DOB/minor/Tax, separate typed identifiers incomplete | typed jurisdiction-specific sensitive identifiers, no generic unique assumption (Wave2) |
| Tenant isolation | Odoo multi-company rules (different model) | SCRIPE tenant scoping in handlers/reports | Preserve tenant isolation, FLS, role grants in all selections/search |
| Idempotent create | Not established from Odoo docs | Person durable; Org missing | Shared contract + Party-owned receipt; fail-safe network retry (P1) |
| Verified confidence / data quality | No basis to claim specific Odoo feature | Antigravity score/Verified labels untrusted | Distinguish completeness vs verification vs readiness, no fake percentage |
| Mobile/RTL | Not validated in demo | 390px/Arabic screenshots self-reported | Actual visual tests across form/selection/edge states |

## What should make SCRIPE meaningfully better

1. **Progressive enrichment**: create canonical record fast without mandatory invalid demographic assumptions; context-specific readiness when workflow demands it.
2. **Find-before-create**: high-signal existing matches with Arabic/English transliteration considerations, partial name, email, phone, permission-safe identifiers; human choice, not forced global uniqueness.
3. **Operational disambiguation**: profile preview with consented contact details, affiliations, activity summary and confidence/explanations where authorized.
4. **Safer retry**: stable per-intent idempotency for durable create; transparent secondary-write partial success with recovery actions.
5. **Controlled identity governance**: explicit candidate review, survivor field selection, lifecycle/redirection/safe references, auditable actions, never fake merge.
6. **Role/relationship semantics**: graph relationships do not automatically grant security roles or legal representative authority.
7. **Accessibility + RTL + speed**: keyboard, feedback and error recovery in dense desktop workflows, mobile readability, paged lists, no arbitrary hardcoded demo scores.

## Deliberate differences from Odoo

- SCRIPE's `PartyId` canonical identity is tenant-owned and distinct from CRM Account, HR Staff or Identity User. Never equate Odoo `res.partner` architecture with SCRIPE's modular boundaries.
- Odoo auto-merge options are not a default mandate for SCRIPE; high-stakes identities require steward governance.
- Odoo's contact/address modeling doesn't compel SCRIPE to implement address as a subtype/contact duplicate rather than Party-owned structured address with context.
- No national registry integration solely to tick a comparison box; decide geography/legal/commercial value first.
