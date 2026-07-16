# SCRIPE Deferred Module and Capability Completion Registry

This document lists the completion classifications for all SCRIPE platform modules and details the capabilities deferred to future Sports Operations OS execution waves or Horizontal Foundation tracks.

---

## 1. Module Completion Matrix

The following table records the current status and boundaries of every module in the codebase:

| Module | Classification | Status in Current Baseline | Future Wave / Track |
| :--- | :--- | :--- | :--- |
| **1. Identity** | `Complete Core` | Full auth, tenant membership, roles, and permissions. | *None (Maintenance)* |
| **2. Entitlements** | `Complete Core` | Edition gates, tenant platform subscriptions, and quotas. | *None (Maintenance)* |
| **3. Compliance** | `Complete Core` | DSR workflow, retention, consent ledger & snapshots. | *None (Maintenance)* |
| **4. Communication** | `Complete Core` | SMTP, SMS delivery engines, and template seeding. | *None (Maintenance)* |
| **5. Integrations** | `Complete Core` | API keys, OAuth credentials, webhook routing. | *None (Maintenance)* |
| **6. Media** | `Complete Core` | Secure upload and byte storage manager. | *None (Maintenance)* |
| **7. OrganizationCore**| `Backend-Only` | Workspace settings and organizational units (LegalEntity, Branch, Site, Dept, Team) seeded and exposed via backend Swagger API; no frontend UI. | *None (Maintenance)* |
| **8. PartyKernel** | `Complete Foundation`| Person & Organization contacts and relationships (guardian, representative, payer, etc.). | *None (Maintenance)* |
| **9. HRMS** | `Complete Foundation`| Staff member profiles and credentials; nullable date fixes; 0 compile warnings. | *None (Maintenance)* |
| **10. CustomFields** | `Complete Foundation`| Dynamic field definitions and validation logic. | Wave 2B/2C: Form rendering and binding |
| **11. WorkManagement**| `Complete Foundation`| Polymorphic task list / work items, assignee mappings. | *None (Maintenance)* |
| **12. Analytics** | `Complete Foundation`| In-process recording interface; append-only daily metrics projection; no fake CRUD UI. | *None (Maintenance)* |
| **13. Catalog & Pricing**| `Not Implemented` | Zero backend or frontend code. | Wave 2B: Catalog & pricing operational slice |
| **14. Finance** | `Not Implemented` | Zero backend or frontend code. | Wave 2B: Invoice and receivables operational slice |
| **15. Venue (Booking)** | `Not Implemented` | Zero backend or frontend code. | Wave 2B: Resource calendars, availability, conflict checks |
| **16. Academy** | `Not Implemented` | Zero backend or frontend code. | Wave 2C: Multi-sport enrollments, rosters, attendance |
| **17. Football Intel** | `Not Implemented` | Zero backend or frontend code. | Wave 2D: Pitch Builder, metric libraries, trials, Flutter Coach App |
| **18. CRM** | `Deferred` | Zero CRM sales lead pipelines or opportunities. | Track B (H1): Sales lead lifecycle and conversions |
| **19. Marketplace** | `Deferred / Skeleton`| Outer route registered; no marketplace transaction or app store capability. | Future Ecosystem Track |
| **20. Plugins** | `Deferred / Skeleton`| Outer route registered; extension hooks inactive. | Future Ecosystem Track |

---

## 2. Capabilities Deferred to Wave 2B (Next WP)

The next active implementation wave is **Wave 2B (Resource Commerce & Facility Operations)**. It will consume the Organization and Party foundations from Wave 2A and implement:
- **Facility Topology**: Site-level bookable resources, exclusive, shared, or partitioned capacities.
- **Availability Engine**: Calendars, rolling horizons, blackouts, atomic conflict detection.
- **Operator Booking Flows**: Operator-assisted scheduling and block-booking agreements.
- **Catalog & Pricing Slice**: Sellable offering plans, price books, snapshots, taxes.
- **Finance Receivables Slice**: Invoice generation, payment receipts, refunds, credits.
- **Venue Web Portal**: Integrated calendar scheduling grid and receipt views.

---

## 3. Product Ownership Boundaries

To prevent conceptual creep across future waves, the following boundaries are established:
- **Identity != Staff Profile != Party Person**: Logging into the system (Identity) is separate from a staff employment profile (HRMS) or a real-world customer record (Party). Loose string GUID IDs bind them; there are no database foreign keys.
- **Entitlements != Catalog != Finance**: SCRIPE platform subscriptions (Entitlements) are separate from what the tenant sells (Catalog) and the money collected from their customers (Finance).

---

## 4. Deferred Quota Enforcement in Horizontal Modules

Although the `EditionSeeder` defines values for various horizontal module quotas, **no backend validation or enforcement code** exists in the codebase for the following, which are deferred for implementation during their respective feature tracks:
1. **Daily SMTP/SMS limits:** `Communication.ManualEmails.MaxPerDay` is declared but not validated upon email/SMS dispatch.
2. **Customer/Payer Profile Limits:** `PartyKernel.Parties.MaxPerTenant` is not verified during party creation commands.
3. **Active HRMS Staff Profile Limits:** `Hrms.StaffMembers.MaxPerTenant` is unchecked when creating employment/staff records.
4. **Custom Fields Limits:** `CustomFields.MaxPerEntity` is not checked in field definition commands.
5. **Open Tasks Limits:** `WorkManagement.OpenTasks.MaxPerTenant` is not validated in work item creation commands.
6. **Analytics Event Retention Limits:** Append-only event store lacks database retention/pruning jobs to clean older metrics.
