# CRM — decision board: define product now while Party ships

**No more "build CRM without deciding CRM".** Run the CRM read-only agent immediately, produce concise actual workflows and a PRD, then founder approves the *product*, not arbitrary tables. This is a **proposed start-point**; only ADR-001 reuse/internal tenant and general Party ownership are approved.

## Recommended first release product: one enterprise B2B CRM

**Navigation:** Today / My Work; Leads & Inquiries; Accounts (organizations or individuals); Contacts; Opportunities + Pipeline Kanban; Activities & Follow-ups; Reports basics; Admin Setup. Product should work for a generic tenant as well as SCRIPE HQ; company-specific integrations are an entitlement-restricted add-on, not a forked CRM.

### Core objects + canonical owner

| Object | Definition | Owner | Launch? |
|---|---|---|---|
| `Party Person/Organization` | Who is this person/company? names, contacts, identity, verified keys, relationships | PartyKernel | prerequisite |
| `Lead/Inquiry` | A specific inbound/outbound sales interest, possibly unqualified, with source/context | CRM | P0 |
| `Account` | CRM view/business relationship to a Party (not duplicate legal name/contact master) | CRM projection/link + Party canonical | P0 |
| `Contact` | Person's commercial participation in CRM, references Party Person and optionally organizational affiliation | CRM relation + Party Person | P0 |
| `Opportunity` | A qualified potential transaction with owner, expected value/currency, close date, pipeline/stage | CRM | P0 |
| `SalesPipeline/Stage` | Tenant-controlled workflow with stable stage identifiers, permitted transitions, defaults | CRM | P0 minimal / P1 advanced |
| `Activity` | Calls, meetings, notes, task-linked follow-ups; traceable interaction history | CRM; existing WorkManagement/Communication via abstractions | P0 |
| `Fulfillment` | What happens when opportunity wins: new SaaS, tenant upgrade, professional service, partner | CRM business outcome + authorized integration adapter | P0 for HQ, not generic privilege |

### Minimum real journeys to decide (not skip)

1. Public Enterprise Contact Sales enters SCRIPE HQ CRM. Qualified New SaaS opportunity → controlled entitlement/provisioning only after explicit approval, idempotent correlation.
2. Existing subscribing tenant asks for higher plan/more modules → no automatic new tenant, link existing tenant and entitlement change.
3. Custom ERP, website, app or bespoke consultancy → opportunity can close won without provisioning any SCRIPE platform tenant; deliver project/engagement handoff.
4. Partner/reseller deal → commercial partnership lifecycle, not fake SaaS tenant.
5. Another independent tenant's sales team uses same CRM with its own Party data, permissions, pipelines and sales analytics; never sees SCRIPE HQ records.
6. Repeated inquiry from same company can be new genuine deal; company matching is not authorization or blanket dedup. Multiple colleagues contact the same buyer account.

### Focused decision memo to ask founder ONCE (6 decisions)

**D1** Does initial CRM cover only B2B or also B2C/individual customers? Recommendation: both Party Person/Org as accounts, with B2B-first UX. **D2** Do Leads always become Opportunities or can opportunities be created directly? Recommendation: direct allowed with auditable qualification. **D3** Default sales stages and custom pipelines? Recommendation: ship editable tenant pipeline with one default, but approval of stage/state invariants separate. **D4** Account ownership & sharing: private owner, sales team or tenant-wide by default? Recommendation: role and team-scoped access, configurable, deny-by-default. **D5** How far to go in P0 communications/task automation? Recommendation: timeline + manual tasks + existing messaging hooks, defer mass marketing and AI. **D6** How to structure services/custom delivery handoff? Recommendation: typed `FulfillmentIntent`/referenced outcome; don't invent project-management implementation inside CRM.

The CRM spec agent must present 2-3 tradeoff options for each unresolved policy and its recommendation, **not long repetitive generic definitions**; founder can accept a package at once or decide the blockers. No CRM implementation until owner accepts the minimal object/role/stage/fulfillment decisions.

## Initial P0 Definition of Done

- Correct Lead→qualified Opportunity and direct-create flows, provenance, owner assignment, activities and next action.
- Party-linked Person/Org/Account/Contact relationships without copied master identity; shared contact and buying committee support.
- Tenant-safe permissions and export privacy; AR/EN/RTL; works for SCRIPE HQ & ordinary tenant using same engine.
- Deterministic dedup of same submission retry vs intentional second inquiry; no forced global company uniqueness.
- New SaaS, existing SaaS and custom sale are distinct outcomes; provisioning is separate idempotent privileged operation.
- Migration of `PlatformLead`, `LeadActivity`, `LeadCommunicationLog` with counts, run logs, reconciliation, safe rollback; public form cutover last.
- No double truth for payments: Finance owns invoice/payment; Entitlements owns SaaS subscription/edition; CatalogPricing owns price definitions; CRM owns sales intent.

**Not P0:** full CPQ, accounting ledger, marketing campaigns, AI lead scoring, forecasting engine, general-purpose BPM workflow editor, massive HRMS/Venue redesign.
