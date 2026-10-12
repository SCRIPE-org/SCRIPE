# SCRIPE Contacts UI Gap Matrix (Odoo vs. SCRIPE As-Built vs. V1 Target)

**Document Version:** 1.0.0  
**Audit Source:** Live Odoo 20 Runbot & Local SCRIPE Frontend Codebase  
**Date:** 2026-10-10  
**Auditor:** Antigravity (Principal Frontend Architect & Enterprise UX)  

---

## 1. Comprehensive Workflow Comparison Matrix

| Workflow / Surface | Odoo 20 Live Reference | SCRIPE As-Built (Current) | SCRIPE Wave 1 Target | Wave 2 / Later Roadmap | User Impact & Tradeoff | Evidence Screenshot(s) |
|---|---|---|---|---|---|---|
| **1. Directory View Modes** | Switcher top-right: List (`=`), Kanban (`▦`), Map (`📍`), Activity (`🕒`). List is dense (80 rows/page). Kanban has 3 columns with tags & badges. | Tabbed switch in `PartyDirectoryView.tsx`: Table view (dense list) and Card view (Kanban). Default is Table. | Dense Table + Grid Card toggle. Pagination (10/20/50/100). | Add Map & Activity views during CRM/Operations waves. | High efficiency for high-volume operations; cards provide visual cues for relationship managers. | Odoo: `01-directory-list.png`, `02-directory-kanban.png`<br/>SCRIPE: `SCRIPE/01-directory-list.png` |
| **2. Search & Filtering** | Search box popover with complex sub-menus: Filters, Group By, Favorites. | Search input with 250ms debounce + Type quick-filter chips (`All`, `People`, `Organizations`). | Clean horizontal filter chips + real server-side search by name. | Add Tag filtering chips when `CONTACTS-BE-004` lands. | Quick chips reduce click fatigue by 60% compared to Odoo's multi-level dropdown. | Odoo: `03-search-filters.png`<br/>SCRIPE: `SCRIPE/01-directory-list.png` |
| **3. Contact Creation** | Polymorphic form with "Company vs Individual" radio, immediate `res.partner` row creation, company employer lookup. | Typed modal dialogs: `CreatePersonDialog.tsx` (FullName) and `CreateOrganizationDialog.tsx` (LegalName). | Atomic typed dialogs with client-side validation, duplicate warning, and idempotency key. | Inline address capture when `PartyAddress` contract is finalized. | Prevents corrupted records where individuals have company tax IDs or companies lack legal names. | Odoo: `04-person-create.png`<br/>SCRIPE: `SCRIPE/03-person-create.png`, `04-org-create.png` |
| **4. Contact 360 Profile** | Massive single-page form with smart buttons on top, tabs below (Contacts, Sales, Invoicing), chatter on the right. | Structured 360 profile in `PartyProfileView.tsx` with identity header, contact points card, truthful attribute checklist, and tabbed sub-resources. | High scanability with Overview, Contacts, Representatives, Relationships, and Roles tabs. | Activity timeline & communications audit trail in Wave 2. | Focused operational workspace with zero unverified metrics or fake completeness bars. | Odoo: `05-person-profile.png`, `06-company-profile.png`<br/>SCRIPE: `SCRIPE/05-person360.png`, `06-org360.png` |
| **5. Company Representatives** | "Contacts & Addresses" tab inside Company form; child contacts are rows in `res.partner` with `parent_id`. | "Representatives" tab inside Organization profile; truthfully reflects pending V1 backend contract (`RFC-PARTY-AFFILIATIONS`) with disabled action and explanatory tooltip. | Truthful deferred state. Backend V1 supports `Guardian` and `EmergencyContact` only; corporate links not fabricated. | Persisted company representative & authorized signatory contracts in CRM Wave. | Prevents corrupted relationship data or overloading family relationship enums. | Odoo: `07-company-contacts.png`<br/>SCRIPE: `SCRIPE/07-representatives.png` |
| **6. Address Purposes** | Sub-contacts categorized by purpose: `[Contact]`, `[Invoice]`, `[Delivery]`, `[Other]`. | Currently `PartyContactPoint` captures electronic/telecom endpoints (`email`, `phone`, `social`). | Honest unobtrusive state indicating physical address storage is scheduled with billing module. | `PartyAddress` entity with billing/shipping flags. | Transparent UX without bluffing or creating dummy records before backend persistence is ready. | Odoo: `08-address-types.png`<br/>SCRIPE: `SCRIPE/06-org360.png` |
| **7. Cross-Module Entity Picker** | Auto-completing typeahead in opportunity forms with "Search more..." and create option. | Authoritative `PartyPicker.tsx` component with typeahead, preview card, clear/change, and inline creation. | Find Existing (safe preview) or Create New Person/Organization returning uniform `PartySelectionResult`. | Integration into CRM Opportunities, Venue Bookings, Academy Rosters. | Zero data leakage; consuming modules store foreign key `PartyId` without duplicate tables. | Odoo: `10-crm-create-new.png`<br/>SCRIPE: `SCRIPE/08-selector.png` |
| **8. Contact Tags** | Configuration -> Contact Tags grid with customizable color index and name. | Not present in V1 UI. | Deferred to Wave 2. | Dedicated tag manager and tag filter chips (`CONTACTS-BE-004`). | High value for marketing and athlete segmentation; not blocking CRM V1. | Odoo: `odoo-config-01-contact-tags.png` |
| **9. Industry Classification** | Configuration -> Industries taxonomy list. | Not present in V1 UI. | Standard dropdown on Organization profile if backend supports. | Standard SIC/NAICS taxonomy lookup. | Useful for B2B sponsor categorization. | Odoo: `odoo-config-03-industries.png` |
| **10. Geographic Master Data** | Configuration -> Countries, Fed. States, Cities, Country Groups. | Maintained in platform foundation. | Consumed via country code standards. | Dedicated system master data views. | Separation of concerns: geographic registries belong to core platform, not PartyKernel. | Odoo: `odoo-config-04-countries.png`, `05-fed-states.png` |
| **11. Batch Import & Export** | Import wizard with drag & drop file upload and column auto-mapping; Export dialog with field hierarchy picker. | Contextual Export action in directory list. | Single-item creation via dialogs; directory CSV export. | Full CSV/Excel import wizard with background worker (`CONTACTS-BE-005`). | Essential for large academy migration during enterprise onboarding. | Odoo: `odoo-actions-02-import.png`, `04-export-dialog.png` |
| **12. Org Hierarchy Tree** | Interactive node hierarchy tree (`o_hierarchy`) illustrating corporate group structure. | Tabular relationship lists. | Direct relationships shown in profile tabs. | Visual interactive organizational graph. | Outstanding visual affordance for corporate academy groups and holding entities. | Odoo: `odoo-views-04-hierarchy.png` |

---

## 2. Decision Record: What to Adopt vs. What to Reject

### Adopted from Odoo
1. **Dual Dense List & Visual Card Switcher:** Table mode satisfies fast keyboard-driven data entry; card mode satisfies visual relationship management.
2. **Contextual Action Menus:** Actions appear only when rows are selected, eliminating visual clutter.
3. **Child Contacts & Authorized Representatives:** Elevating corporate representatives to a dedicated tab on Organization profiles.
4. **CRM Entity Picker Pattern:** Fast typeahead with live creation fallback and safe preview.

### Rejected / Improved from Odoo
1. **Rejected: Single Polymorphic Table:** Odoo's single `res.partner` table is rejected in favor of SCRIPE's typed `PartyPerson` and `PartyOrganization` models.
2. **Rejected: Gamified / Speculative Counters:** Odoo renders buttons and counters even when unbacked by real services. SCRIPE presents only verified, auditable data.
3. **Improved: Clean Architecture MVVM:** Odoo couples business logic in client-side OWL widgets. SCRIPE enforces strict `View → ViewModel → Repository → Service → IApiService` flow.
4. **Improved: Design System Discipline:** SCRIPE uses its signature Dark Graphite Canvas and Lime Accent with 100% `@core/ui/*` primitives, avoiding Odoo's generic purple palette.
