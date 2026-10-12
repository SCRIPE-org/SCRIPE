# ODOO Live Browser Screenshot Index

**Audit Date:** 2026-10-10  
**Target Environment:** Odoo Runbot 20.0 Enterprise (`https://128117268-20-0-all.runbot227.odoo.com`)  
**Auditor:** SCRIPE Principal Product Designer & Frontend Architect (Antigravity)  
**Viewport:** 1440x900 (Desktop), Chromium headless via Playwright  
**Archive:** `reports/ODOO_SCREENS.zip` (31 Photographic Evidence Files)

---

## Complete Screenshot Inventory (31 Evidence Artifacts)

### Part 1: Core Contacts Directory, Profiles & Forms
| File | Feature / Screen | Odoo Path / URL | Steps & Interactions | Evidence Status |
|---|---|---|---|---|
| `00-initial.png` | Runbot Login Screen | `/web/login?redirect=%2Fodoo%2Fcontacts` | Initial redirect to login form; email/password fields | `LIVE_VERIFIED` |
| `01-directory-list.png` | Contacts Table / Dense List | `/odoo/contacts` | Active List view (`≡`); columns: Name, Email, Phone, Activities, Country, Smart Badges | `LIVE_VERIFIED` |
| `02-directory-kanban.png` | Contacts Kanban Grid | `/odoo/contacts` | Clicked Kanban toggle (`▦`); 3-column cards with avatar/logo, company affiliation, email, phone, location, tags, badges | `LIVE_VERIFIED` |
| `03-search-filters.png` | Search Popover & Group By | `/odoo/contacts` | Clicked search input; shows Filters (VAT, Invoices, Employees), Group By (Company, Country, Salesperson), Favorites | `LIVE_VERIFIED` |
| `04-person-create.png` | Contact Quick Create Form | `/odoo/contacts/new` | Clicked "New"; shows Name (company or person), Company Employer link, Address, Tax ID, Tags, Tabs, Chatter | `LIVE_VERIFIED` |
| `05-person-profile.png` | Individual Person 360 Profile | `/odoo/contacts/130` (Abigail Carter) | Clicked Abigail Carter; shows Opportunities (1), Sales (1), Invoiced, Activities (overdue to-dos), contact methods | `LIVE_VERIFIED` |
| `06-company-profile.png` | Company 360 Profile | `/odoo/contacts/20` (Acme Corporation) | Clicked Acme Corporation; shows logo, full address, TIN, Tags (Vendor/Desk Manufacturers), Opportunities (5), Sales (25) | `LIVE_VERIFIED` |
| `07-company-contacts.png` | Company Child Contacts & Reps | `/odoo/contacts/20` (Acme Corporation) | Scrolled to Contacts tab; shows linked sub-contacts: Addison Olson, Douglas Fletcher, Floyd Steward with job titles & avatars | `LIVE_VERIFIED` |
| `08-address-types.png` | Related Contacts / Address Modal | `/odoo/contacts/20` (Acme Corporation) | Clicked `+ Add Related Contacts`; modal displays 4 types: `[Contact]`, `[Invoice]`, `[Delivery]`, `[Other]` | `LIVE_VERIFIED` |

### Part 2: Configuration Top Navigation & Master Data
| File | Feature / Screen | Odoo Path / URL | Steps & Interactions | Evidence Status |
|---|---|---|---|---|
| `odoo-config-00-menu.png` | Configuration Dropdown Menu | Top Navigation Bar | Clicked "Configuration" in top navbar; revealed Contact Tags, Website Tags, Industries, and Localization section | `LIVE_VERIFIED` |
| `odoo-config-all-dropdown.png` | Complete Configuration Menu Hierarchy | Top Navigation Bar | Exhaustive capture of Configuration options: Contact Tags, Website Tags, Industries, Countries, Fed. States, Cities, Country Group | `LIVE_VERIFIED` |
| `odoo-config-01-contact-tags.png` | Contact Tags Management | `/odoo/action-56` | Grid of tags (e.g. Employee, Customer, Vendor) with Category hierarchy, Color index swatch, Active toggle, and New Tag button | `LIVE_VERIFIED` |
| `odoo-config-02-website-tags.png` | Website Tags Directory | `/odoo/action-2235` | Website public categorization tags list | `LIVE_VERIFIED` |
| `odoo-config-03-industries.png` | Industries Classification | `/odoo/action-57` | Sector classification tree (87 industries) with Name and ISIC/NACE Full Name (e.g. `N - ADMINISTRATIVE AND SUPPORT SERVICE ACTIVITIES`) | `LIVE_VERIFIED` |
| `odoo-config-04-countries.png` | Countries Master Data | `/odoo/action-59` | Master country registry (251 records) with Country Name, Country Code (ISO-2), Customs Name, Customs Code, Customs Abbreviation | `LIVE_VERIFIED` |
| `odoo-config-05-fed-states.png` | Federal States / Provinces | `/odoo/action-61` | Administrative division list (2,159 states) with State Name, State Code, and Parent Country | `LIVE_VERIFIED` |
| `odoo-config-06-cities.png` | Cities Registry | `/odoo/action-89` | City index (10,000+ cities) with City Name, ZIP/Postal Code, State, and Country | `LIVE_VERIFIED` |
| `odoo-config-07-country-groups.png` | Country Groups & Trade Blocs | `/odoo/action-60` | Regional grouping (16 groups, e.g. GCC, EU, SEPA, Americas) with member country tags and codes | `LIVE_VERIFIED` |

### Part 3: Top Action Utilities, Search Facets, Import & Export
| File | Feature / Screen | Odoo Path / URL | Steps & Interactions | Evidence Status |
|---|---|---|---|---|
| `odoo-actions-01-menu.png` | Cog / Actions Utilities Menu | Next to Contacts Title | Clicked 3-dots icon next to Contacts title; revealed Import, Export, Spreadsheet, Dashboard, Knowledge | `LIVE_VERIFIED` |
| `odoo-actions-02-import.png` | Batch Data Import Guard | `/odoo/contacts/import` | Triggered Import; Runbot returned `Invalid Operation: Access denied from your location` (documented Runbot public demo sandbox restriction) | `LIVE_VERIFIED` |
| `odoo-actions-03-action-menu.png` | Record Selection Context Menu | Top Control Panel | Selected contact row; contextual `Actions` button revealed Export, Insert in spreadsheet, Send to Campaign, Duplicate, Archive, Unarchive, Delete, Merge, Send email, Send SMS, Add to Mailing List, Download (vCard), Enrich, Grant portal access, Add to activity queue, Open Customer Statements, Process Automatic Reminders, Request UBO Form | `LIVE_VERIFIED` |
| `odoo-actions-bulk-menu.png` | Bulk Selection Actions Capture | Contacts List View | Multi-row selection showing complete context menu items | `LIVE_VERIFIED` |
| `odoo-actions-04-export-dialog.png` | Export Data Modal | Contacts List View | Clicked Action → Export; modal displays available fields hierarchy tree, format switcher (XLSX, CSV), template selector, and "Updatable fields only" toggle | `LIVE_VERIFIED` |
| `odoo-search-expanded-facets.png` | Search Bar Focus & Facet Menu | Contacts Control Panel | Search bar focused showing full facet triggers | `LIVE_VERIFIED` |

### Part 4: Specialized Contact Views
| File | Feature / Screen | Odoo Path / URL | Steps & Interactions | Evidence Status |
|---|---|---|---|---|
| `odoo-views-04-hierarchy.png` | Organization Hierarchy Tree | `/odoo/contacts` (Hierarchy view) | Clicked hierarchy toggle (`o_hierarchy`); interactive card tree showing parent corporations with expandable child contact chips (`▸ 3 Contacts`) | `LIVE_VERIFIED` |
| `odoo-views-02-activity.png` | Contact Activity Schedule | `/odoo/contacts` (Activity view) | Clicked activity clock toggle (`o_activity`); multi-column schedule grid mapping contacts against To-Dos, Emails, Calls, Meetings, UBO requests, Documents, and Signature requests | `LIVE_VERIFIED` |
| `odoo-views-03-map.png` | Geographic Coordinates Map View | `/odoo/contacts` (Map view) | Clicked map pin toggle (`o_map`); interactive Leaflet/Mapbox OpenStreetMap layer pinning physical addresses with right drawer listing located vs unlocated contacts | `LIVE_VERIFIED` |

### Part 5: Contact 360 Profiles
| File | Feature / Screen | Odoo Path / URL | Steps & Interactions | Evidence Status |
|---|---|---|---|---|
| `odoo-profile-full-form.png` | Full Profile Form View | Contacts Form View | Overview of 360 contact form layout | `LIVE_VERIFIED` |

### Part 6: CRM Integration Touchpoints (Recorded per Gate Reference)
| File | Feature / Screen | Odoo Path / URL | Steps & Interactions | Evidence Status |
|---|---|---|---|---|
| `09-crm-pipeline.png` | CRM Kanban Pipeline | `/odoo/crm` | Shows Kanban pipeline stages: New, Qualified, Proposition, Won with revenue totals | `LIVE_VERIFIED` |
| `09-crm-link-existing.png` | CRM Opportunity Customer Link | `/odoo/crm/173` | Opened opportunity "Info about services"; displays Contact "Acme Corporation", inherited email/phone, revenue $25k | `LIVE_VERIFIED` |
| `10-crm-create-new.png` | CRM Customer Autocomplete / Picker | `/odoo/crm/173` | Clicked Contact field; shows live dropdown of existing contacts + "Search more..." + direct navigate arrow (`→`) | `LIVE_VERIFIED` |

---

## Summary Statistics
- **Total Screenshots Captured:** 31
- **Top Menu Pages Discovered:** 8 (Contacts Directory + 7 Configuration Submenus)
- **Specialized Views Discovered:** 5 (List, Kanban, Map, Hierarchy, Activity)
- **Selection Actions Discovered:** 18 distinct bulk operations
- **Archive Status:** Compressed into `reports/ODOO_SCREENS.zip`
