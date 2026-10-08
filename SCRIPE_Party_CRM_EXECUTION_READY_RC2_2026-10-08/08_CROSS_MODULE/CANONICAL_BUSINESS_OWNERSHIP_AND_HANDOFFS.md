# Cross-Module Boundaries — Proposed Contract Map

**Approved high-level:** SCRIPE internal Tenant + one reusable CRM/Party/HRMS; platform control plane independent; typed Party creation atomic; contextual business-data requirements. **Integration contract signatures below remain target proposals.**

## Ownership matrix

| Business fact | Canonical owner | Consuming examples | Forbidden duplicate |
|---|---|---|---|
| Tenant identity, subscription, edition, feature permission | Platform Identity/Entitlements Control Plane | SCRIPE HQ SaaS CRM reporting | Recording a new tenant in CRM as if created |
| Real-world person/organization and contact facts | PartyKernel | CRM, HRMS, Venue, Finance, Academy | Independent customer/person copies in every module |
| Login credentials/access | Identity | CRM owner login, staff access, tenant admin | Party person becomes auth principal automatically |
| Lead/opportunity/pipeline lifecycle | CRM | SCRIPE HQ, normal tenant sales teams | Entitlements becomes generic CRM again |
| Staff employment/credentials/availability | HRMS | Operations, Academy staffing | Party absorbs employment terms |
| Internal legal entities/branches/departments/sites | OrganizationCore | HRMS assignments, permission scope | Party organizations replace internal hierarchy |
| Tenant sellable products and pricing | CatalogPricing | CRM quotes and Venue | Finance or Party defines sellable price books |
| Venue reservations/resources/scheduling | Venue/Booking context | CRM fulfillment, Finance invoice refs | CRM modifies reservations directly |
| Tenant operational receivables and recorded payments | Finance | Venue and CRM read models | CRM stage Won treated as cash paid |
| SaaS subscription charge/commission | Entitlements platform billing | SCRIPE HQ reporting | Tenant Finance owns platform charges indiscriminately |
| Notification rendering/delivery | Communication | CRM sales emails, booking notices | CRM owns SMTP/delivery provider semantics |
| Audit, consent/DSR/privacy obligations | Compliance / relevant domain | Party & CRM & HRMS | Global display of sensitive data to all tenant employees |
| Generic extensibility | CustomFields | Party and CRM extra business fields | Dynamic fields replace fundamental Party identity invariants |

## Must-have contract patterns

**Party resolution** — tenant identity from authenticated current scope; search by allowed attributes; result includes stable PartyId, display-safe summary, match explanations/confidence where approved. Distinguish lookup existence from sensitive data access.

**Party completeness/readiness** — consuming module states action, subject IDs and policy context; authoritative Party facts are read through purpose-limited contracts; caller owns action gate. No bypass from frontend configuration.

**CRM → Control Plane fulfillment** — qualified/approved business intent, allowed SaaS offering, verified target tenant/new-tenant indicator, authorized service actor, idempotency, correlation ID, outbox/inbox or equivalent reliable handoff. Control Plane is sole creator of tenant/subscription.

**CRM → custom delivery** — winning an implementation/service deal creates or requests a delivery engagement in its own owning domain. WorkManagement is optional supportive tasks, not automatically a project/contract execution truth.

**HRMS → Party** — maintain `PartyId` reference without EF navigation/FK; request person-safe summary; HR-only details never surfaced in Party/CRM general search.

**Finance → Party** — exact party scoped read/validation; retain financial party snapshots appropriate for historic invoices and tax/legal obligations even when Party name changes or record is deactivated.

## Non-negotiable authorization concerns

- Scope from authenticated claims/membership, not unvalidated caller-supplied `tenantId`.
- Permission/action checks on endpoints and handlers, not only menu visibility.
- No cross-module direct EF navigation, FK, or same-database joins that hide boundaries.
- No global search combining all tenant Parties absent a separately approved, privacy-reviewed data product.
- Cross-tenant platform admin drill-down only via explicit grant, reason, audit and authorization, never through the SCRIPE HQ tenant role alone.

## Target validation matrix

- Same Party ID used in CRM/HRMS/Finance/Venue, with source-of-truth ownership preserved.
- Shared phone does not force two people to merge; exact verified identifiers cannot leak in picker suggestions.
- Contact Sales lead for SCRIPE HQ neither appears in Customer A CRM nor allows provision by Customer A.
- A Won services opportunity does not create a Tenant; an SaaS renewal does not create a duplicate Tenant.
- Party deletion, anonymization and merge policies do not rewrite historic financial/booking facts by accident.
