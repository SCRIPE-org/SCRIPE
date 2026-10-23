# Decision Checkpoint — 2026-10-08

## Approved strategic/domain decisions

| ID | Approved direction | Implementation status | Unsettled specifics |
|---|---|---|---|
| ADR-001 | One shared reusable CRM/Party/HRMS capability set; SCRIPE HQ runs business modules in a first-class **internal tenant**; provider control plane independent; authorized SaaS provisioning integration, never automatic on every Won deal. | `TARGET_APPROVED`, not implemented by the ADR | Internal workspace provisioning, data migration, privilege/service boundary |
| ADR-002 | Atomic creation of Party + exactly one Person/Organization subtype; immutable Type and stable PartyId; progressive enrichment rather than invented profile values. | `TARGET_APPROVED`, existing code still permits partial parent and Type changes | Composite command/DTO, migration, name fields, deletion policy |
| BR-003 | **Contextual required data:** Party stores reusable identity/contact facts; consuming workflows define what must exist before commitment, enforced server-side. A global `Phone REQUIRED` on all Parties is rejected as overconstraining. | Founder agrees in principle; detailed architecture still `TARGET_PROPOSED` | Policy storage, required-field boundaries, configured extensions, errors |
| BR-004 | Venue booking requires a **contact telephone**; user rejected phone-free booking exception. | Agreed business constraint; no code or tests; precise event enforcement TBD | Who supplies contact for corporate booking, change of contact, verification, transition gate |
| VENUE-FOLLOWUP | Booking deposit/advance is a relevant required operational topic but its workflow, exceptions, finance truth and enforcement are explicitly **parked** for the later Venue/Finance discussion. | `DEFERRED_DISCUSSION` | Amount, timing, refunds, payments/holds, merchant/provider settlement |

The first two decisions are authoritative in their existing ADR files. The remaining business requirements are recorded from the founder's current agreement; **their technical interpretation is not an approved ERD/ARD.**

## Deliberately still open

Party full names/variants, identifiers, nationality, contact entity semantics, phone verification, per-country national IDs, addresses, dynamic validation policy implementation, controlled match/merge, cleanup with historical references, Identity/HRMS link cardinality, CRM lead-to-party lifecycle, UX, data migrations and detailed deployment topology.

## No sidebar scope creep

Do not re-open Venue booking payments or operational exceptional flows in this Party/CRM documentation workstream. Keep them as named future dependencies. The current question is: 'What must Party provide for a reusable enterprise CRM, and how will CRM safely reuse it?'

## Source locations

- `SCRIPE_Architecture_Decisions/ADR-2026-10-08-001_INTERNAL_PROVIDER_TENANT_AND_SHARED_CRM.md`
- `SCRIPE_Architecture_Decisions/ADR-2026-10-08-002_ATOMIC_PARTY_CREATION_AND_IMMUTABLE_TYPE.md`
- `SCRIPE_Architecture_Decisions/PARTY_CRM_DECISION_REGISTER_DRAFT_2026-10-08.md`
- `SCRIPE_Architecture_Decisions/PARTY_CONTEXTUAL_REQUIRED_DATA_AND_VENUE_CONTACT_POLICY_PROPOSAL_2026-10-08.md`
