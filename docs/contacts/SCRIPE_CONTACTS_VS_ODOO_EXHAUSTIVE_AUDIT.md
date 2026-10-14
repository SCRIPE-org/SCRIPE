# SCRIPE Contacts (`PartyKernel`) vs. Odoo Contacts (`res.partner`) Exhaustive Engineering & UI/UX Audit

> **Document Status**: Canonical Architecture & UI/UX Audit  
> **Target Revision**: SCRIPE C1 Baseline (`PartyKernel`)  
> **Benchmark Reference**: [Odoo 18 Contacts (`res.partner`)](https://128725919-master-all.runbot304.odoo.com/odoo/contacts)  
> **Author**: Antigravity Engineering & QA Squad  

---

## 1. Executive Summary & Honest Verdict

### 1.1 Is C1 Contacts "The Best UI/UX Ever"?
**Honest Verdict: No — not yet.**

While C1 (`C1 CLOSED — CRM M1 GO` as recorded in [`docs/contacts/CONTACTS_CURRENT.md`](./CONTACTS_CURRENT.md)) successfully achieved **backend multi-tenancy isolation, canonical identity separation, PBAC/FLS field-level security, atomic creation, and idempotency replay safety**, **the user-facing operator experience is approximately 55% complete** compared to enterprise CRM platforms like Odoo Contacts.

SCRIPE Contacts currently excels in underlying data integrity and security, but falls short in day-to-day usability due to **silent data loss in creation modals, broken client-side pagination filtering, an information-starved directory, and 6 raw auto-generated scaffolding pages exposed directly in the sidebar navigation**.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   SCRIPE CONTACTS MATURITY SCORECARD                   │
├───────────────────────────────────┬──────────────┬─────────────────────┤
│ Domain Area                       │ Score        │ Status              │
├───────────────────────────────────┼──────────────┼─────────────────────┤
│ Identity Architecture & Data Model│ 9.5 / 10     │ Enterprise Superior │
│ Multi-Tenancy & FLS Security      │ 9.5 / 10     │ Enterprise Superior │
│ Minor & Youth Athlete Protection  │ 9.0 / 10     │ Enterprise Superior │
│ Directory Information Density     │ 3.5 / 10     │ Critical Gaps       │
│ Search & Faceted Filtering        │ 4.0 / 10     │ Severe Limitations  │
│ Creation Flow Integrity           │ 4.0 / 10     │ P0 Data Loss Bugs   │
│ Cross-Module Context (Smart Stats)│ 1.0 / 10     │ Not Implemented     │
│ Navigation & Workspace Dashboard  │ 3.0 / 10     │ Missing Overview    │
│ Overall Operator UI/UX Experience │ 5.5 / 10     │ Needs Refactoring   │
└───────────────────────────────────┴──────────────┴─────────────────────┘
```

---

## 2. Head-to-Head Comparison: SCRIPE vs. Odoo Contacts

### 2.1 Where SCRIPE Wins Over Odoo Contacts
1. **Canonical Party Data Model**:
   - SCRIPE cleanly decouples the identity root (`Party`) from its specialized subtypes (`PartyPerson` and `PartyOrganization`), typed roles (`PartyRole`), directed relationships (`PartyRelationship`), and normalized contact methods (`ContactPoint`).
   - In contrast, Odoo collapses everything into a single monolithic `res.partner` table with over 100 nullable columns where changing an Individual to a Company can mutate underlying relational state.
2. **Field-Level Security (FLS) & PII Protection**:
   - First-class FLS enforcement (`IRestrictedFieldsResolver`) specifically protecting sensitive athlete/member data like `DateOfBirth`, `IsMinor`, and `TaxId`, supplemented by safe `PartyContactLookup` projections.
3. **Youth & Minor Athlete Safety**:
   - Explicit `IsMinor` flag, mandatory `Guardian` relationship validation, and a prominent Amber safety warning banner in `PartyProfileView.tsx`. Odoo lacks a native youth/minor safety model.
4. **Idempotent Atomic Creation & Pre-Creation Duplicate Detection**:
   - SHA-256 `Idempotency-Key` headers on `POST /api/v1/Parties/people` and live, debounced (350ms) duplicate candidate detection directly inside `CreatePersonDialog.tsx` and `CreateOrganizationDialog.tsx` before the user submits.
5. **Profile Completeness Meter**:
   - An intuitive 4-checkpoint weighted completeness meter (Identity 30%, Contact 30%, Role 20%, Relationship 20%) in `PartyProfileView.tsx`.
6. **Bilingual EN/AR & RTL Layout**:
   - Full dictionary-backed EN/AR localization (`party.en.ts` / `party.ar.ts`) with immediate RTL layout flipping.

### 2.2 Where Odoo Contacts Beats SCRIPE Contacts
1. **Directory Card & List Information Density**:
   - Odoo's Kanban cards and list rows display Avatar/Logo, Full Name, Parent Company, Role/Tags, Email, Phone, City/Country, Salesperson/Owner, Next Activity Clock, and instant call/email triggers.
   - SCRIPE's `PartyDirectoryView.tsx` shows **only Initials Avatar, Display Name, Type badge (`Person`/`Organization`), and `Created At: —`**. It provides zero phone numbers, emails, roles, or organization affiliations in the main directory!
2. **Unified Single-Form Creation**:
   - Odoo offers a single creation form with an `Individual | Company` toggle, allowing users to enter affiliation, job title, phone, mobile, email, street address, tax ID, tags, and secondary contact points in one unified submission.
   - SCRIPE splits creation into two separate modals and currently discards `DateOfBirth`, `IsMinor`, and `TaxId` upon submit.
3. **360° Smart Stat Buttons (Cross-Module Context)**:
   - Odoo provides a top-right stat button bar linking the contact directly to Bookings/Meetings, Opportunities, Sales, Invoices, Vendor Bills, and Tickets with real-time counters and 1-click drill-downs.
   - SCRIPE has **zero cross-module stat buttons** linking a contact to Venue Bookings, Academy Enrollments, or Finance Invoices.
4. **Structured Multi-Address & Child Contact Cards**:
   - Odoo allows adding multiple categorized child addresses (`Invoice Address`, `Delivery Address`, `Other Address`) with structured fields (`Street`, `City`, `State`, `PostalCode`, `Country`).
   - SCRIPE's Organization profile displays an unfinished `"Authorized Representatives: Contract Pending (V1)"` placeholder, and `ContactPoint` only stores a single flat string `Value`.
5. **Faceted Search, Group By, & Server-Side Filtering**:
   - Odoo supports multi-field search (Name, Email, Phone, Tax ID, Company, Tag) + `Filters` + `Group By` (by Company, Country, Salesperson, Tag).
   - SCRIPE's `PartySearchSpec.cs` only checks `DisplayName.ToLower().Contains(_search)`. Searching by phone number, email, legal name, or tax ID yields 0 results. Furthermore, the Type filter (`Person`/`Organization`) only filters the 20 items returned on the current page in browser memory!
6. **Chatter, Activity Timeline, & Interactive Merge Wizard**:
   - Odoo provides a full audit Chatter (Send Message, Log Note, Schedule Activity, Attachments, field change diffs) and an interactive side-by-side Deduplicate wizard.
   - SCRIPE has no activity log, no communication notes, and no interactive merge wizard.

---

## 3. Deep Page-by-Page, Dialog-by-Dialog, & Button-by-Button UI/UX Audit

### 3.1 Workspace Entry Route (`/party-kernel`)
- **Source File**: `SCRIPE-Frontend/src/app/(modules)/(workspace-party-kernel)/party-kernel/page.tsx`
- **Current Behavior**:
  ```tsx
  import { redirect } from "next/navigation";

  export default function PartyKernelPage() {
    redirect("/party-kernel/parties");
  }
  ```
- **Finding**: There is no dashboard or operational overview page for Contacts. Clicking "Contacts" in the sidebar immediately bounces the user to the raw table at `/party-kernel/parties`.

---

### 3.2 Contacts Directory (`/party-kernel/parties` → `PartyDirectoryView.tsx`)
- **Source File**: `PartyDirectoryView.tsx`

#### Header & Action Controls
| Element | SCRIPE Behavior | Odoo Behavior | Gap / Issue |
|---|---|---|---|
| **Title & Subtitle** | Localized: `t("party.directory.title")` | Breadcrumb title: `Contacts` | None |
| **New Person Button** | Opens `<CreatePersonDialog>` (lines 201–210) | Single `New` button | Cannot create Person with initial Company affiliation |
| **New Organization Button** | Opens `<CreateOrganizationDialog>` (lines 211–220) | Single `New` button | Disconnected creation experience |
| **Import / Export Actions** | Not present | Actions menu: `Import records`, `Export all` | Missing critical CSV/Excel ingestion capability |

#### Top KPI Filter Strip (Lines 227–288)
- **Card 1 (`All Parties`)**: Shows `totalParties`. Clicking sets `typeFilter = "all"`.
- **Card 2 (`People`)**: Shows `totalPeople`. Clicking sets `typeFilter = "Person"`.
- **Card 3 (`Organizations`)**: Shows `totalOrganizations`. Clicking sets `typeFilter = "Organization"`.
- **Verified Defect (BUG-04)**: In `PartyRepository.ts:42-59`, `getAll` executes `GET /api/v1/Parties` (which has **no `type` query parameter** in `PartiesController.cs:73-91`), filters only the 20 items returned on the current page in browser memory (`items = items.filter(...)`), and still returns the **unfiltered** `result.totalCount`, `result.totalPages`, and `result.hasNextPage`!

#### Search & Filtering Controls (Lines 290–348)
- **Search Omnibox**: 300ms debounced input with clear button.
  - **Verified Defect (BUG-09)**: In `PartySearchSpec.cs:17-18`, search is restricted to `Party.DisplayName.ToLower().Contains(_search)`. Searching by email, phone, legal name, or tax ID returns 0 results.
- **Type Dropdown**: Redundant with KPI filter cards.
- **View Toggle**: Table View vs. Grid View buttons.

#### Table View Rows (Lines 393–518)
- **Columns**: `Display Name` (with avatar initials), `Type` badge (`Person`/`Organization`), `Created At`, `Actions`.
- **Verified Defect (BUG-05)**: `Created At` is **always `"—"`** because `PartyListResponse.cs:6-12` does not include `CreatedAt`.
- **Information Starvation**: No Phone, Email, Role badges, or Organization Affiliation columns.
- **Row Click**: Navigates directly to `/party-kernel/parties/[id]`.

#### Grid View Cards (Lines 520–614)
- Shows Avatar Initials, `displayName`, `Type` badge, and `Created At: —`.
- **Information Starvation**: Cards are visually empty and provide no contact utility.

---

### 3.3 Quick Preview Drawer (`PartyQuickPreviewSheet.tsx`)
- **Source File**: `PartyQuickPreviewSheet.tsx`
- **Trigger**: Eye icon button (`<Eye />`) on table rows or grid cards.
- **Rendered Data**: Initials avatar, `displayName`, `Type` badge, `IsMinor` badge, `hasGuardian` badge, Primary Phone, Primary Email, active Role pills, and relationship count.
- **Verified Flaws**:
  1. **7-Request Fan-Out (BUG-06)**: Opening the drawer calls `partyRepository.getProfile(id)`, which fires **7 parallel HTTP requests**, 5 of which fetch tenant-wide lists (`pageSize: 100`) and filter in browser memory!
  2. **Incomplete Person Edit**: Clicking `Edit` from the preview drawer opens `EditPartyDialog.tsx` with only list-level data (`displayName`), losing `givenName`, `middleNames`, and `familyName`.

---

### 3.4 Party 360° Profile (`/party-kernel/parties/[id]` → `PartyProfileView.tsx`)
- **Source File**: `PartyProfileView.tsx`

```mermaid
graph TD
    ProfileView[PartyProfileView: /party-kernel/parties/id]
    ProfileView --> Hero[Hero Header: Avatar, Name, Type, Minor, Actions]
    ProfileView --> DuplicateBanner[Amber Duplicate Alert Banner]
    ProfileView --> CompletenessMeter[Profile Completeness Card: 4 Checkpoints]
    ProfileView --> TabNav[Tab Navigation Container]

    TabNav --> Tab1[Tab 1: Overview - Identity & Contact Summary]
    TabNav --> Tab2[Tab 2: Contacts - Phone, Email, Address Methods]
    TabNav --> Tab3[Tab 3: Organization / Affiliations]
    TabNav --> Tab4[Tab 4: Relationships]
    TabNav --> Tab5[Tab 5: Roles]
    TabNav --> Tab6[Tab 6: Audit & Merge History]
```

#### Detailed Tab Analysis
1. **Hero Header (Lines 184–321)**:
   - Avatar initials, `displayName`, `Person`/`Organization` badge, `Minor` badge, `Guardian Linked` badge, `canonicalName`, and Edit/Delete buttons.
   - *Gap*: Omits Primary Email, Primary Phone, or active Role badges from the hero bar.
2. **Duplicate Alert Banner (Lines 324–339)**:
   - Appears when `profile.hasDuplicateCandidates` is true.
   - *Defect*: Lacks a direct action button to trigger merge deduplication.
3. **Tab 1: Overview (Lines 381–547)**:
   - **P0 Broken UI (BUG-03)**: Line 439 unconditionally renders `{t("party.profile.dobRestricted")}` (`"Date of birth protected under privacy policy"`) and **never reads `profile.person?.dateOfBirth`**, hiding DOB even from authorized Tenant Admins!
   - Shows raw developer placeholder `"Authorized Representatives: Contract Pending (V1)"` on Organization profiles (line 476).
4. **Tab 2: Contacts (Lines 550–616)**:
   - Displays list of `Phone`, `Email`, and `Address` contact points.
   - *Gaps*: Lacks `tel:` or `mailto:` click-to-call/email protocol links, copy-to-clipboard buttons, and inline "Set as Primary" buttons. Address is a single unformatted text string.
5. **Tab 3: Organization / Affiliations (Lines 619–763)**:
   - **P1 Self-Navigation & Ciphertext Leak (BUG-07)**: In Organization view (lines 721–758), affiliated people display raw encrypted tokens: `Canonical ID: {rel.sourcePartyId}` without resolving names. Clicking `"View Person Profile"` navigates back to the Organization's own profile when the organization is `sourcePartyId`!
6. **Tab 4: Relationships (Lines 766–829)**:
   - **P1 Self-Navigation (BUG-07)**: Always renders `Target: {rel.targetPartyId}` as a raw encrypted token. Clicking `"Open Target Party"` always navigates to `rel.targetPartyId` without verifying which side is the current profile, causing self-navigation loops.
7. **Tab 5: Roles (Lines 832–894)**:
   - Lists assigned roles with delete action. Good functional state, though contains minor hardcoded English strings.
8. **Tab 6: Audit / History (Lines 897–1005)**:
   - **Timestamps Missing (BUG-05)**: `Created At` and `Last Modified` display `"—"` because `PartyProfileResponse.cs` lacks timestamps.
   - **Self-Navigation Bug**: The `Review Merge Candidate` button (line 992) navigates to `m.duplicatePartyId` even when the current party is `m.duplicatePartyId`.

---

### 3.5 Dialog Audit (`party/src/presentation/components/dialogs/`)

#### 1. `CreatePersonDialog.tsx` (Lines 1–584)
- **Strengths**: Composes `fullName` from parts, generates SHA-256 `Idempotency-Key`, runs 350ms debounced duplicate detection, and supports chained Phone/Email creation.
- **P0 Silent Data Loss (BUG-01)**:
  - Form renders active inputs for `Date of Birth` (`#person-dob`, lines 491–502) and `Is Minor` (`#person-is-minor`, lines 505–519).
  - Collects both and passes them into `onSubmit` (lines 219–220).
  - In `PartyRepository.ts:225-234`, `createPerson` **silently ignores `params.dateOfBirth` and `params.isMinor`**!
  - `POST /api/v1/Parties/people` does not accept either field in `CreatePersonRequest`.

#### 2. `CreateOrganizationDialog.tsx` (Lines 1–448)
- **Strengths**: Validates `legalName`, generates `Idempotency-Key`, runs debounced duplicate detection against `lookupOrganizations`.
- **P0 Silent Data Loss (BUG-02)**:
  - Form renders an active `Tax ID` input (`#org-tax-id`, lines 374–382) and passes it to `onSubmit` (line 176).
  - In `PartyRepository.ts:314-320`, `createOrganization` **silently drops `params.taxId`**!
  - `POST /api/v1/Parties/organizations` does not accept `TaxId`.

#### 3. `EditPartyDialog.tsx` (Lines 1–222)
- **Disabled Save Button Bug**: When editing an Organization, the Save button is disabled if `displayName` is cleared (`disabled={isSubmitting || (!isCanonicalPersonEdit && !displayName.trim())}`, line 206), rendering the manual validation check unreachable.
- **Missing Alert Role**: Error banner at line 191 lacks `role="alert"`.
- **Incomplete Editing Scope**: Cannot edit `DateOfBirth` or `IsMinor` for a Person, or `LegalName` and `TaxId` for an Organization.

#### 4. `EditContactDialog.tsx` (Lines 1–203)
- Hardcodes English text in the title (line 113) and calls non-existent translation key `t("party.dialog.markAsPrimary")` at line 170.

---

## 4. Master Defect Catalog

| ID | Severity | File & Lines | Defect Summary & Root Cause |
|---|---|---|---|
| **BUG-01** | **P0 (Silent Data Loss)** | `CreatePersonDialog.tsx:219`, `PartyRepository.ts:225`, `PartiesController.cs:181` | Form collects `dateOfBirth` and `isMinor`, but repository and controller discard both on submit. |
| **BUG-02** | **P0 (Silent Data Loss)** | `CreateOrganizationDialog.tsx:176`, `PartyRepository.ts:314`, `PartiesController.cs:151` | Form collects `taxId`, but repository and controller discard it on submit. |
| **BUG-03** | **P0 (Broken UI)** | `PartyProfileView.tsx:435-442` | Profile view unconditionally renders privacy warning and never displays `profile.person?.dateOfBirth` even for authorized admins. |
| **BUG-04** | **P0 (Broken Pagination)** | `PartyRepository.ts:42-59`, `PartiesController.cs:73-91` | Backend lacks a `type` query parameter. Repository filters only the current 20-item page slice in browser memory, breaking total count and pagination logic. |
| **BUG-05** | **P0 (Missing Timestamps)** | `PartyListResponse.cs:6-12`, `PartyProfileResponse.cs:7-13` | Neither response DTO includes `CreatedAt` or `UpdatedAt`, forcing `formatDate(party.createdAt)` to always output `"—"`. |
| **BUG-06** | **P0 (7-Request Fan-Out)** | `PartyRepository.ts:74-158` | `getProfile(id)` fires 7 parallel requests, 5 of which fetch tenant-wide lists (`pageSize: 100`) and filter in memory. Tenants with >100 records silently lose data on page 2+. |
| **BUG-07** | **P1 (Self-Navigation & Ciphertext)** | `PartyProfileView.tsx:729-754,806-816,985-995` | Displays raw encrypted token strings instead of resolved names; navigation buttons hardcode IDs causing the page to reload itself when navigating related records. |
| **BUG-08** | **P1 (6 Raw Scaffolder Pages in Nav)** | `PartyKernelMenuProvider.cs:51-81` | Exposes 6 CLI-scaffolded raw CRUD tables that show raw encrypted ID strings and require manual GUID entry. |
| **BUG-09** | **P1 (Search Restricted to Name)** | `PartySearchSpec.cs:17-18` | Directory search only queries `Party.DisplayName` — cannot find contacts by phone number, email, full name, legal name, or tax ID. |
| **BUG-10** | **P1 (Incomplete Profile Edit)** | `EditPartyDialog.tsx:66-220` | Cannot edit `DateOfBirth` or `IsMinor` for People, or `LegalName` and `TaxId` for Organizations. |
| **BUG-11** | **P2 (Hardcoded English Strings)** | `PartyProfileView.tsx` (24+ lines), `EditContactDialog.tsx:113,170` | More than 25 unlocalized English string literals break Arabic RTL layout parity. |

---

## 5. Seeding, Entitlements, & Navigation Audit

### 5.1 Menu Provider (`PartyKernelMenuProvider.cs`)
- Declares workspace `Key: "party-kernel"`, `NameEn: "Parties"`, `NameAr: "الأطراف"`, `Icon: "LayoutGrid"`.
- Seeds 1 menu group with 7 child items, **all using the identical generic `"List"` icon**:
  1. `/party-kernel/parties` (`Resource: "parties"`)
  2. `/party-kernel/party-people` (`Resource: "party-people"`)
  3. `/party-kernel/party-organizations` (`Resource: "party-organizations"`)
  4. `/party-kernel/party-roles` (`Resource: "party-roles"`)
  5. `/party-kernel/party-relationships` (`Resource: "party-relationships"`)
  6. `/party-kernel/contact-points` (`Resource: "contact-points"`)
  7. `/party-kernel/merge-candidates` (`Resource: "merge-candidates"`)
- **Key Findings**:
  - Missing an Overview/Dashboard menu item for `/party-kernel`.
  - Exposes 6 internal join-table CRUD routes directly to users in the sidebar navigation.

### 5.2 Permission Provider (`PartyKernelPermissionProvider.cs`)
- Seeds **28 permissions** (`view`, `create`, `update`, `delete` across the 7 resources above).
- Perfectly aligned with frontend route gates and backend controller resource policies.

### 5.3 Feature Provider & Edition Seeder
- Declares `PartyKernel.Access`, `PartyKernel.Enabled`, and `PartyKernel.Parties.MaxPerTenant`.
- **CRITICAL EDITION SEEDER DEFECT (`EditionSeeder.cs:504-541`)**:
  - `sports-starter` ("Club Starter") **forgets to override `PartyKernel.*` features**, inheriting `PartyKernel.Access = "false"`, `PartyKernel.Enabled = "false"`, and `MaxPerTenant = "0"`.
  - **Impact**: Any club tenant assigned to the Starter edition is completely locked out of Contacts!

### 5.4 Database Seeder (`PartyKernelModuleSeeder.cs`)
- Currently runs migrations and seeds option sets (`PartyType`, `ContactPointType`, etc.).
- **Contains zero demo or sample records**: A fresh database seeded with `scripe db seed --dev` results in all Contacts tables starting with `0` records.

---

## 6. Contacts Workspace Dashboard Blueprint (`ContactsOverviewView`)

Modeled directly after Venue's operational pattern (`VenueOverviewView.tsx`), `/party-kernel` should replace its redirect with a dedicated **`ContactsOverviewView`** powered by a single aggregated backend endpoint (`GET /api/v1/Parties/overview`):

```mermaid
graph TD
    A[Contacts Overview Hub: /party-kernel] --> B[Operational Attention Banner]
    A --> C[6-Card Metric Strip]
    A --> D[Role & Distribution Analytics]
    A --> E[Action & Hygiene Queues]

    B --> B1["Pending Duplicate Merges (X)"]
    B --> B2["Minors Missing Linked Guardian (Y)"]

    C --> C1["Total Active Contacts & Quota Gauge"]
    C --> C2["Individual People (Minors Count)"]
    C --> C3["Organizations & Partners"]
    C --> C4["Reachability Rate (Valid Phone/Email %)"]
    C --> C5["Active Role Classifications"]
    C --> C6["Pending Merge Candidates"]

    D --> D1["Role Breakdown Chart (Athlete, Coach, Customer, Sponsor)"]
    D --> D2["Identity Health & Completeness Gauge"]

    E --> E1["Recently Added / Modified Contacts"]
    E --> E2["Deduplication Resolution Queue"]
```

### Dashboard Sections
1. **Header & Tenant Quota Gauge**:
   - Title: **Contacts & Identity Hub** (`مركز جهات الاتصال والهوية`).
   - Quota gauge: Displays current usage (e.g., `85 / 100 Parties Used`) with quick-create CTAs (`+ New Person`, `+ New Organization`).
2. **Action Attention Banner**:
   - Amber alert banner appearing conditionally when unresolved duplicate candidates exist or minor athletes lack an active guardian link.
3. **Top 6 KPI Metric Cards**:
   - *Total Active Contacts*, *Individual People*, *Organizations*, *Reachability Rate*, *Active Role Assignments*, and *Pending Deduplications*.
4. **Analytics Grid (8 + 4 Columns)**:
   - Left (8 cols): Horizontal bar chart of Parties by active Role with 1-click drill-downs into filtered directory views.
   - Right (4 cols): Identity Completeness ring chart.
5. **Action Queues (6 + 6 Columns)**:
   - Left (6 cols): Recently created/modified contacts with direct preview triggers.
   - Right (6 cols): Deduplication & Minor Compliance queue with 1-click action buttons.

---

## 7. Actionable Implementation Roadmap to Enterprise Excellence

```mermaid
flowchart LR
    P1[Phase 1: P0 Data Loss & Integrity Fixes] --> P2[Phase 2: Directory & Search Enrichment]
    P2 --> P3[Phase 3: Navigation & Dashboard Delivery]
    P3 --> P4[Phase 4: Cross-Module Smart Stats]
```

### Phase 1: P0 Data Loss & Profile Integrity Fixes
1. **Wire `DateOfBirth` & `IsMinor` in Person Creation**:
   - Update `CreatePersonRequest` in `PartiesController.cs` and `PartyCreateCommands.cs`.
   - Update `PartyRepository.createPerson` to forward `dateOfBirth` and `isMinor`.
2. **Wire `TaxId` in Organization Creation**:
   - Update `CreateOrganizationRequest` in `PartiesController.cs` and `PartyCreateCommands.cs`.
   - Update `PartyRepository.createOrganization` to forward `taxId`.
3. **Fix Date of Birth Privacy Redaction**:
   - In `PartyProfileView.tsx:435`, display `profile.person?.dateOfBirth` when returned by the FLS-governed API.
4. **Fix Timestamps in DTOs**:
   - Add `CreatedAt` and `UpdatedAt` to `PartyListResponse.cs` and `PartyProfileResponse.cs`.
5. **Fix `EditionSeeder.cs` Starter Tier Lockout**:
   - Explicitly enable `PartyKernel.Access = "true"` and `PartyKernel.Parties.MaxPerTenant = "50"` in `GetSportsStarterFeatureValues`.

### Phase 2: Directory Enrichment & Search Refactoring
1. **Add Server-Side Type & Role Filtering**:
   - Add `?type=` and `?role=` query parameters to `GET /api/v1/Parties`.
   - Update `PartyRepository.getAll` to pass filters to the server instead of filtering in memory.
2. **Expand Search Specification**:
   - Update `PartySearchSpec.cs` to match across `FullName`, `LegalName`, `TaxId`, and associated `ContactPoint.Value` (Phone/Email).
3. **Hydrate Directory List Response**:
   - Include `PrimaryPhone`, `PrimaryEmail`, `Roles[]`, and `PrimaryOrganizationName` in `PartyListResponse.cs`.
   - Update `PartyDirectoryView.tsx` table and grid cards to display contact methods and tags.

### Phase 3: Navigation Cleanup & Overview Dashboard
1. **Clean Up Sidebar Navigation**:
   - Remove the 6 raw `GenericCrudView` sub-items from `PartyKernelMenuProvider.cs`.
   - Retain a streamlined 3-item navigation: `Overview`, `Directory`, and `Deduplication Center`.
2. **Implement `ContactsOverviewView`**:
   - Create `GET /api/v1/Parties/overview` endpoint.
   - Replace redirect in `SCRIPE-Frontend/.../party-kernel/page.tsx` with the `ContactsOverviewView` component.
3. **Add Dev Seeder**:
   - Implement `PartyKernelModuleSeeder.SeedDevAsync` to seed realistic demo athletes, coaches, organizations, and relationships.

### Phase 4: Cross-Module 360° Smart Stat Buttons
1. **Cross-Module BFF Aggregator**:
   - Add summary query in `PartyKernel` or API Gateway fetching counters for:
     - Venue Bookings (`Venue.Bookings`)
     - Academy Enrollments (`Academy.Registrations`)
     - Invoices & Balances (`Finance.Invoices`)
2. **Profile Stat Button Strip**:
   - Add Odoo-style top-right smart buttons to `PartyProfileView.tsx` displaying live badges with 1-click cross-module navigation.
