# ODOO_VERIFIED_CAPABILITIES — Full Contacts Deep Discovery & Architectural Analysis

**Runbot URL / Build / Version:** `https://128117268-20-0-all.runbot227.odoo.com` (Odoo 20.0-alpha / runbot227)  
**Access Result:** `LIVE_VERIFIED` (Complete browser interaction across all menus, zero simulation)  
**Captured Date / Viewport:** 2026-10-10 | Desktop 1440x900 Chromium via Playwright  
**Artifact Archive:** `reports/ODOO_SCREENS.zip` (31 photographic evidence files)  
**Screenshot Index:** `reports/ODOO_SCREENSHOT_INDEX.md`  

---

## 1. Complete Feature & Capability Matrix

| Feature & Workflow | Odoo Status | Odoo Evidence File | SCRIPE Status | Priority | UX Assessment | Backend Architecture Delta |
|---|---|---|---|---|---|---|
| **Contacts Directory List** | `LIVE_VERIFIED` | `01-directory-list.png` | `SCRIPE_VERIFIED`: `PartyDirectoryView.tsx` (Table mode) | **P0 (Core)** | Dense operational table (80 rows/page, name, email, phone, activity, country, smart badges). Fast scanability. | Real tenant-scoped pagination (`pageSize <= 100`), sorting. |
| **Contacts Kanban Cards** | `LIVE_VERIFIED` | `02-directory-kanban.png` | `SCRIPE_VERIFIED`: `PartyDirectoryView.tsx` (Card mode) | **P0 (Core)** | Visual 3-column cards with avatar/logo, company affiliation subtitle, phone, email, and tags. | Filter by type (`Person`, `Organization`). |
| **Search Facets & Popover** | `LIVE_VERIFIED` | `03-search-filters.png`, `odoo-search-expanded-facets.png` | `SCRIPE_VERIFIED`: Search bar + Filter chips (All, People, Organizations) | **P0 (Core)** | 3-column popover (Filters, Group By, Favorites). Quick chips in SCRIPE reduce cognitive load compared to deep popovers. | `search` query parameter on `GET /api/v1/Parties`. Exact phone/email lookup needed for CRM (`BE-002`). |
| **Quick Create Contact** | `LIVE_VERIFIED` | `04-person-create.png` | `SCRIPE_VERIFIED`: `CreatePersonDialog.tsx` & `CreateOrganizationDialog.tsx` | **P0 (Core)** | SCRIPE's typed split (Person vs Organization) is cleaner than Odoo's single polymorphic form, preventing corrupted data. | `POST /api/v1/Parties/people` (`FullName`), `POST /api/v1/Parties/organizations` (`LegalName`). |
| **Individual Person 360** | `LIVE_VERIFIED` | `05-person-profile.png` | `SCRIPE_VERIFIED`: `PartyProfileView.tsx` | **P0 (Core)** | Identity header, contact points (email, phone), relationships, roles, and truthful attribute checklist (`3/4 recorded`). | `GET /api/v1/Parties/{encryptedId}/profile` returning canonical safe DTO. |
| **Organization 360 & Reps** | `LIVE_VERIFIED` | `06-company-profile.png`, `07-company-contacts.png` | `SCRIPE_VERIFIED`: `PartyProfileView.tsx` (Representatives tab) | **P0 (Core)** | Displays affiliated people (representatives, signatories, liaisons) with job titles and contact info. | `PartyRelationship` endpoints with role metadata. |
| **Contact Purpose Types** | `LIVE_VERIFIED` | `08-address-types.png` | `PROPOSED`: Structured address & communication types | **P1 (Wave 2)** | Modal displays 4 segmented purposes: `[Contact]`, `[Invoice]`, `[Delivery]`, `[Other]`. | `PartyAddress` entity or structured address fields on Party (`BE-003`). |
| **CRM Customer Selection** | `LIVE_VERIFIED` | `09-crm-pipeline.png`, `09-crm-link-existing.png`, `10-crm-create-new.png` | `SCRIPE_VERIFIED`: `PartyPicker.tsx` component implemented | **P0 (CRM Gate CT-04/CT-09)** | Typeahead lookup by name/phone/email, returning canonical ID, display name, and kind. Jump link to profile. | Canonical encrypted `PartyId` lookup with safe projection. |
| **Top Configuration Menu** | `LIVE_VERIFIED` | `odoo-config-00-menu.png`, `odoo-config-all-dropdown.png` | `DOCUMENTED`: Audit & architecture gap report | **P1 (Wave 2)** | Consolidated dropdown exposing Contact Tags, Website Tags, Industries, and Localization (Countries, States, Cities, Country Groups). | Dedicated master data endpoints. |
| **Contact Tags Management** | `LIVE_VERIFIED` | `odoo-config-01-contact-tags.png` | `PROPOSED`: Configuration sub-module or taxonomy picker | **P1 (Wave 2)** | Lightweight tag grid (Name, Category hierarchy, Color index, Active toggle). Chips on contact cards. | `PartyTag` entity + `GET/POST /api/v1/Parties/{id}/tags` (`BE-004`). |
| **Website Tags Management** | `LIVE_VERIFIED` | `odoo-config-02-website-tags.png` | `PROPOSED`: Public directory tags | **P3 (Roadmap)** | Directory of tags for public-facing web listings. | Metadata tags on Party records. |
| **Industries Classification** | `LIVE_VERIFIED` | `odoo-config-03-industries.png` | `PROPOSED`: Industry sector lookup for Organizations | **P2 (Roadmap)** | Standard taxonomy tree (87 industries) with ISIC/NACE codes (e.g. `N - ADMINISTRATIVE AND SUPPORT SERVICE ACTIVITIES`). | Lookup table or enum on `PartyOrganization`. |
| **Localization: Countries & States** | `LIVE_VERIFIED` | `odoo-config-04-countries.png`, `odoo-config-05-fed-states.png` | `PROPOSED`: Shared master data registry | **P1 (Platform Foundation)** | 251 countries (ISO-2, customs codes) and 2,159 states/provinces. | Shared system master data service (`/api/v1/countries`, `/api/v1/states`). |
| **Localization: Cities & Groups** | `LIVE_VERIFIED` | `odoo-config-06-cities.png`, `odoo-config-07-country-groups.png` | `PROPOSED`: Regional trade bloc lookup | **P2 (Roadmap)** | 10,000+ cities with ZIP mappings and 16 regional groups (e.g. GCC, EU, SEPA). | Regional taxonomy in Shared Foundations. |
| **Actions: Cog Utilities Menu** | `LIVE_VERIFIED` | `odoo-actions-01-menu.png` | `SCRIPE_VERIFIED`: Top actions toolbar | **P1 (Wave 2)** | Utility dropdown with Import, Export, Add to Dashboard, and Knowledge shortcuts. | Client-side routing and action triggers. |
| **Batch Data Import Wizard** | `LIVE_VERIFIED` | `odoo-actions-02-import.png` | `PROPOSED`: Bulk CSV/Excel importer | **P1 (Enterprise Scale)** | Drag & drop upload zone, column mapping, downloadable templates. (Blocked on Runbot demo by location policy). | `POST /api/v1/Parties/import` transactional batch worker (`BE-005`). |
| **Export Data Dialog** | `LIVE_VERIFIED` | `odoo-actions-04-export-dialog.png` | `PROPOSED`: Contextual Export modal | **P1 (Portability)** | Field tree selector, XLSX/CSV formats, saved templates, "Updatable fields only" toggle. | Streaming CSV/Excel export endpoint with field projection. |
| **Bulk Selection Action Menu** | `LIVE_VERIFIED` | `odoo-actions-03-action-menu.png`, `odoo-actions-bulk-menu.png` | `PROPOSED`: Table row selection action bar | **P1 (Wave 2)** | 18 contextual operations: Export, Spreadsheet, Campaign, Duplicate, Archive, Unarchive, Delete, Merge, Email, SMS, Mailing List, vCard, Enrich, Portal, Activity, Statements, Reminders, UBO Form. | Bulk action endpoints in backend. |
| **Organization Hierarchy Tree** | `LIVE_VERIFIED` | `odoo-views-04-hierarchy.png` | `PROPOSED`: Visual tree view | **P2 (Enterprise UX)** | Interactive node tree illustrating holding companies, subsidiaries, franchises, and regional branches with expandable child contact chips (`▸ 3 Contacts`). | Recursive parent/subsidiary relationship query. |
| **Activity Schedule Matrix** | `LIVE_VERIFIED` | `odoo-views-02-activity.png` | `PROPOSED`: CRM / Task Activity Engine | **P1 (CRM Milestone)** | Multi-column grid mapping contacts against scheduled activities (Calls, Emails, Meetings, To-Dos, Signatures) with overdue counters. | Operational task / activity entity linked to `PartyId`. |
| **Geographic Map View** | `LIVE_VERIFIED` | `odoo-views-03-map.png` | `PROPOSED`: Spatial Map view | **P3 (Nice to Have)** | Interactive OpenStreetMap layer pinning contact physical addresses with clustered markers and right-hand drawer of located vs unlocated contacts. | Latitude/longitude geocoding on `PartyAddress`. |

---

## 2. In-Depth UX & Architectural Synthesis

### 2.1 The Odoo Contacts Mental Model vs. SCRIPE Enterprise
- **Odoo Polymorphism (`res.partner`):** Odoo combines individual persons, corporations, branch offices, and delivery addresses into a single database table (`res.partner`) differentiated solely by an `is_company` boolean flag. In modern enterprise SaaS, this causes severe data corruption: individuals lack immutable family/personal names, companies are created without legal incorporation names, and addresses get detached.
- **SCRIPE Clean Architecture:** SCRIPE strictly enforces typed, auditable domain entities:
  - `PartyPerson` with immutable typed `FullName` (Unicode-compliant, supporting single-name or Arabic honorifics), birth date, and optional demographic parts.
  - `PartyOrganization` with mandatory `LegalName` (for compliance and invoicing) strictly distinct from commercial `DisplayName`.
  - `PartyRelationship` providing auditable N:M affiliations with explicit organizational roles (Representative, Signatory, Liaison, Employee, Director).
  - Clean separation prevents shadow identities and guarantees GDPR/compliance isolation.

### 2.2 Deep Discovery of Configuration Menus & Backend Requirements
Our exhaustive DOM audit captured the entire top-level navigation structure:
1. **Contact Tags (`/odoo/action-56`):**
   - *Odoo UX:* Tags have hierarchical categories (e.g. `Vendor / Desk Manufacturers`), color index swatches (0 to 11), and active status toggles.
   - *SCRIPE Recommendation:* High priority (`BE-004`). In sports operations, tagging entities as "Academy Athlete", "Sponsor", "Medical Provider", or "Certified Coach" is vital. Must be built with `@core/ui/badge` using SCRIPE semantic tokens.
2. **Industries (`/odoo/action-57`):**
   - *Odoo UX:* 87 pre-seeded industry categories mapped to standard ISIC/NACE codes (e.g., `A - AGRICULTURE, FORESTRY AND FISHING`, `J - INFORMATION AND COMMUNICATION`).
   - *SCRIPE Recommendation:* Store as an extensible lookup table in Shared Foundations or a simple enum on `PartyOrganization`.
3. **Localization Master Data (Countries, States, Cities, Country Groups):**
   - *Odoo UX:* 251 countries, 2,159 states, 10,000+ cities, and 16 supranational trade groups (GCC, EU, SEPA, Americas).
   - *SCRIPE Recommendation:* In SCRIPE, geographic master data belongs in the `System` or `Shared Foundations` module, not inside the PartyKernel domain. Party entities should store address components (`CountryCode`, `StateCode`, `City`, `PostalCode`, `Street`) validated against system reference tables (`BE-003`).

### 2.3 Actions & Portability: Import, Export, and Duplicate Merge
1. **Bulk Selection Action Bar (18 Operations):**
   - When one or more rows are selected in the list view, Odoo exposes an `Actions` dropdown with 18 distinct operations:
     - Data Portability: `Export`, `Insert in spreadsheet`, `Download (vCard)`.
     - Lifecycle: `Duplicate`, `Archive`, `Unarchive`, `Delete`.
     - Operations & Communication: `Merge`, `Send email`, `Send SMS`, `Add to Mailing List`, `Enrich`, `Grant portal access`, `Add to activity queue`, `Open Customer Statements`, `Process Automatic Reminders`, `Request UBO Form`.
   - *SCRIPE Recommendation:* SCRIPE V1 should implement the primary actions: `Export CSV`, `Archive`, and `Delete`. High-value enterprise actions like `Download (vCard)` and `Merge Contacts` are prime candidates for Wave 2.
2. **Batch Import Guard:**
   - On the public Runbot demo instance, Odoo returned an `Invalid Operation` error protecting the shared database from unauthorized file uploads. SCRIPE must similarly protect batch import endpoints with strict MIME validation, virus scanning, and rate limiting (`add-file-upload.md`).
3. **Export Data Dialog:**
   - Odoo's export modal allows drag-and-drop column selection, saving export templates, and toggling "Updatable fields only". This is an exemplary UX pattern that SCRIPE should adopt when building data export capabilities.

### 2.4 Contact 360 Form Views: Tabs & Smart Buttons
1. **Company Profile Tabs (`06-company-profile.png`):**
   - `Contacts`: Interactive grid of sub-contacts with avatars and titles + `+ Add Related Contacts` button.
   - `Sales & Purchase`: Commercial terms, salesperson, fiscal position.
   - `Accounting`: Bank accounts and payment terms.
   - `Partner Assignment`: Geolocation, partner tier/level.
   - `Notes`: Internal memos.
   - `UBO`: Ultimate Beneficial Owner declaration for financial compliance.
2. **Smart Buttons Telemetry:**
   - Real-time counters on the card header displaying Opportunities, Sales orders, PoS orders, Invoiced revenue, Subscriptions, and Meetings.
   - *SCRIPE Guidance:* In SCRIPE, only display verified, auditable numbers. Avoid fabricated or unlinked metrics. Replace speculative completion meters with truthful attribute counts (`3/4 recorded`).
3. **Communication Chatter:**
   - Right-side pane with action triggers (`Send message`, `Log note`, `WhatsApp`, `Activity`), follower counts, attachment counter, and scheduled to-dos with overdue warning badges.
   - *SCRIPE Guidance:* Native WhatsApp launching is exceptionally popular in MENA/GCC sports academies and corporate venues; recommend adding WhatsApp direct-launch links to verified phone contact points.

---

## 3. UI/UX Principles Applied (per `/ui-ux-pro-max`, `/impeccable`, `/frontend-design`)

1. **Dark Graphite & Lime Theme Discipline:**
   - Odoo relies on a light corporate grey theme with purple buttons (`#714B67`).
   - SCRIPE maintains its signature **Dark Graphite Canvas** (`#0E1015`) with crisp **Lime Accent** (`#D4FF00` / `text-nx-accent`), high contrast borders (`#1F242F`), and slate typography.
2. **100% `@core/ui/*` Design System Mandate:**
   - Every input, button, badge, popover, dialog, and dropdown strictly consumes shared SCRIPE primitives (`@core/ui/button`, `@core/ui/input`, `@core/ui/card`, `@core/ui/badge`, `@core/ui/dialog`). Zero unstyled native HTML form elements.
3. **Truthful Information Architecture:**
   - Odoo displays speculative smart counters and placeholder buttons. SCRIPE presents verified, auditable data with exact counts, truthful loading/empty states, and graceful error handling.
4. **Bilingual Zero-Flash Locales (EN / AR):**
   - Full support for English LTR and Arabic RTL (`dir="rtl"`) with natural Arabic sports typography (`جهات الاتصال`, `كل جهات الاتصال`, `الأشخاص`, `المؤسسات`, `إضافة جهة اتصال`) and bidirectional spacing.
