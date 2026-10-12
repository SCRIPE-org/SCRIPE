# FRONTEND_API_GAP_REQUESTS

**Author:** Antigravity (Principal Frontend Architect & Enterprise UX)  
**Recipient:** Codex (Backend Lead) & Repository Governance  
**Date:** 2026-10-10  
**Context:** SCRIPE Contacts / PartyKernel Foundation for CRM Dependency Gate  

---

## Request 1: Durable Organization Creation Idempotency

- **Request ID:** `CONTACTS-BE-001`
- **Reconciliation Status:** `CODE_ONLY / REQUIRES_MIGRATION` (Delivered by Codex; schema generated in `20261010170537` / `20261010170555` / `20261010170545`, pending deployment).
- **User scenario / business failure:**  
  When an operator clicks "Create Organization", a transient network glitch or slow connection causes the request to time out after the backend has committed the record. If the frontend retries sending the same `Idempotency-Key` or the user clicks "Retry", the backend will either throw a duplicate key error or create a duplicate organization because there is no durable receipt table for Organizations.
- **Why essential for initial CRM dependency, not later:**  
  Corporate accounts are high-value records. Duplicate organization creation directly corrupts CRM account ownership and pipeline tracking.
- **Verified existing route(s)/DTO(s):**  
  `POST /api/v1/Parties/organizations` consuming `CreatePartyOrganizationRequest`.  
  (Person endpoint `POST /api/v1/Parties/people` already has durable `PartyPersonCreateReceipt`).
- **Proposed minimal Party-specific behavior:**  
  Add `PartyOrganizationCreateReceipt` table and idempotent handler behavior mirroring `PartyPersonCreateReceipt` (saving hashed request body + canonical encrypted `PartyId`).
- **Expected safe response fields/role/tenant/FLS rule:**  
  Return 200 OK with the cached original response payload when an identical `Idempotency-Key` is replayed within the retention window (e.g., 24 hours). Return 409 Conflict if key is reused with a different payload.
- **Pagination/search/idempotency requirement:** Durable idempotent response replay.
- **Known schema migration/new index required?** YES (Generated migrations: `20261010170537` SQL Server, `20261010170555` PostgreSQL, `20261010170545` Oracle).
- **Cross-module changes needed?** NONE (isolated entirely inside `Scripe.Module.PartyKernel`).
- **Frontend fallback until done:**  
  Frontend generates and sends stable `Idempotency-Key` across same-intent retries, disables the submit button during in-flight requests, and handles 409 conflict responses gracefully without double-submitting. Server-side durable replay is disclosed as deployment-gated.
- **Priority:** `BLOCKER` for zero-duplicate Organization guarantee (resolved in code, pending DB deploy).

---

## Request 2: Contact Search by Phone & Email (CRM Deduplication)

- **Request ID:** `CONTACTS-BE-002`
- **User scenario / business failure:**  
  When staff receive an incoming inquiry in CRM or use the Party Picker, searching by phone number (e.g., `+971 50 123 4567`) or email (e.g., `info@client.com`) currently yields 0 results because the existing `GET /api/v1/Parties?search=...` query specification filters only by `DisplayName`. This forces staff to accidentally create duplicate contacts.
- **Why essential for initial CRM dependency, not later:**  
  As verified in live Odoo CRM (`09-crm-link-existing.png` / `10-crm-create-new.png`), the primary customer matching flow in CRM relies on email and phone lookup.
- **Verified existing route(s)/DTO(s):**  
  `GET /api/v1/Parties?search={query}&type={type}`
- **Proposed minimal Party-specific behavior:**  
  Update `PartySearchSpecification` in `Scripe.Module.PartyKernel.Application` to match across `DisplayName` OR linked `PartyContactPoint` values (`Value` column for Email and Phone) within the same tenant.
- **Expected safe response fields/role/tenant/FLS rule:**  
  Only search within caller's `TenantId`. Do not expose contact points if Field-Level Security (FLS) restricts them; return matched Party summary with `isMatchOnContactPoint: true`.
- **Pagination/search/idempotency requirement:** Standard `page` and `pageSize <= 100`.
- **Known schema migration/new index required?** NO (existing `PartyContactPoints` table has `Value` column; adding an index on `(TenantId, Value)` is recommended for performance).
- **Cross-module changes needed?** NONE.
- **Frontend fallback until done:**  
  Frontend picker searches by name and informs the operator that phone/email search is backend-dependent.
- **Priority:** `CONDITIONAL` (Essential for CRM customer deduplication; does not block basic directory browsing).

---

## Request 3: Party Address Persistence Contract

- **Request ID:** `CONTACTS-BE-003`
- **User scenario / business failure:**  
  Organizations and people need structured physical addresses for billing, delivery, and venue access (as verified in Odoo `08-address-types.png`). Currently, `PartyContactPoint` stores Phone, Email, and Social URL, but structured address lines, city, state, postal code, and country are missing.
- **Why essential for initial CRM dependency, not later:**  
  CRM quotation generation and venue contract generation require structured billing addresses.
- **Verified existing route(s)/DTO(s):**  
  `GET /api/v1/Parties/{id}/profile` (currently returns `contactPoints: []`).
- **Proposed minimal Party-specific behavior:**  
  Introduce `PartyAddress` entity or add address fields to `PartyProfileResponse` (`street1`, `street2`, `city`, `state`, `postalCode`, `country`, `purpose: [Billing, Shipping, Headquarters]`).
- **Expected safe response fields/role/tenant/FLS rule:** Tenant-isolated, auditable entity.
- **Pagination/search/idempotency requirement:** Part of canonical Party Profile.
- **Known schema migration/new index required?** YES (`PartyAddresses` table).
- **Cross-module changes needed?** NONE.
- **Frontend fallback until done:**  
  Frontend shows an honest unobtrusive address state ("Address information will be available with billing integration") without bluffing or creating dummy addresses.
- **Priority:** `DEFERRED` for Wave 1 launch; required before CRM Quote/Invoice milestone.

---

## Request 4: Contact Tags & Classification Taxonomy

- **Request ID:** `CONTACTS-BE-004`
- **User scenario / business failure:**  
  As discovered in Odoo Configuration (`odoo-config-01-contact-tags.png`), enterprise operators require tagging contacts with arbitrary labels (e.g. "VIP Athlete", "Corporate Sponsor", "Equipment Supplier", "Youth Parent") to filter directory views and segment marketing lists. Currently, `PartyKernel` has no tag entity or association endpoint.
- **Why essential for initial CRM dependency, not later:**  
  CRM lead scoring and segmentation rely heavily on tags. Without tags, users cannot categorize contacts beyond binary Person vs Organization.
- **Verified existing route(s)/DTO(s):** None.
- **Proposed minimal Party-specific behavior:**  
  `GET /api/v1/Parties/tags` (list available tenant tags) and `POST /api/v1/Parties/{id}/tags` (associate tag IDs with party).
- **Expected safe response fields/role/tenant/FLS rule:** Tenant-scoped tags (`id`, `name`, `colorHex`, `tenantId`).
- **Pagination/search/idempotency requirement:** Standard list.
- **Known schema migration/new index required?** YES (`PartyTags` table and `PartyTagAssignments` join table).
- **Cross-module changes needed?** NONE.
- **Frontend fallback until done:**  
  Frontend omits tag filtering from core V1 directory, or uses existing `roles` as a coarse categorization.
- **Priority:** `P1` (Post-Wave 1 / CRM Lead Ingestion).

---

## Request 5: Batch Contact Import & Export Endpoints

- **Request ID:** `CONTACTS-BE-005`
- **User scenario / business failure:**  
  As discovered in Odoo Actions (`odoo-actions-02-import.png`, `odoo-actions-04-export-dialog.png`), enterprise onboarding requires migrating existing member/client databases (hundreds or thousands of records) via CSV or Excel. Currently, SCRIPE frontend can only create records one by one via HTTP POST, which is impractical for onboarding large academies or facilities.
- **Why essential for initial CRM dependency, not later:**  
  Customer onboarding is blocked if customer data must be entered manually one by one.
- **Verified existing route(s)/DTO(s):** Individual create routes `POST /api/v1/Parties/people`, `POST /api/v1/Parties/organizations`.
- **Proposed minimal Party-specific behavior:**  
  `POST /api/v1/Parties/batch` accepting an array of up to 500 typed records with transactional commit and itemized error reporting.
  `GET /api/v1/Parties/export?format=csv` streaming filtered records.
- **Expected safe response fields/role/tenant/FLS rule:** Tenant-isolated, role-guarded by `parties.export` / `parties.import`.
- **Pagination/search/idempotency requirement:** Transactional batch receipt.
- **Known schema migration/new index required?** NO (uses existing entity tables).
- **Cross-module changes needed?** Background job runner (`IAutoRegisteredJob`) if batch size exceeds 500 records.
- **Frontend fallback until done:**  
  Frontend provides client-side CSV template preview and single-item loop with progress bar (rate-limited).
- **Priority:** `P1` (Onboarding & Data Portability milestone).
