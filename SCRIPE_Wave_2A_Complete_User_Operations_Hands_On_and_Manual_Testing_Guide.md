# SCRIPE Wave 2A — Complete User Operations, Hands-On & Manual Testing Guide

**Version:** 1.0 | **Wave:** 2A — Foundation Closure & Operating Model
**Last verified:** 2026-07-15 (against live codebase)
**Author:** Antigravity (audit-verified, click-by-click)

---

## How to Use This Guide

This guide answers one question at a time:
**"I opened SCRIPE. What do I click, what do I enter, what should happen, and how do I know it worked?"**

Every feature card follows this structure:
- **WHERE** — exact URL and how to navigate there
- **WHAT YOU SEE** — the UI you should find
- **WHAT TO DO** — click-by-click steps with real field values
- **WHAT SHOULD HAPPEN** — the expected system response
- **HOW TO VERIFY** — evidence that confirms it worked

**Prerequisites:**
- SCRIPE backend running: `scripe dev backend`
- SCRIPE frontend running: `scripe dev frontend`
- You are logged in as a super-admin (Identity admin user)
- Database seeded: `scripe db seed`

---

## Part 1 — Identity Context Extensions (2A-02)

### Feature 1.1 — Resolve Your Current Identity Context

**Where:** `http://localhost:3000` (any page) → top-right user avatar → Profile / Context

**API:** `GET /api/v1/identity-context/actor`

**What to do:**
1. Log in to SCRIPE with your admin credentials
2. The top-right shows your logged-in user name/avatar
3. To inspect the current actor programmatically, call:
   ```
   GET /api/v1/identity-context/actor
   Authorization: Bearer <your-jwt>
   ```
4. The response shows your current actor: userId, tenantId, roles, active scopes

**What should happen:**
- `200 OK` with a JSON object containing `userId`, `tenantId`, `displayName`, `roles[]`, and `activeScopes[]`
- If your token is expired: `401 Unauthorized` — re-login

**How to verify:**
- Open browser DevTools → Network tab → look for `identity-context/actor` requests
- Or use the Swagger UI at `http://localhost:5001/swagger` and execute `GET /api/v1/identity-context/actor`

---

### Feature 1.2 — View Your Tenant Memberships

**Where:** `GET /api/v1/identity-context/memberships`
**Permission required:** `identity_context.switch`

**What to do:**
1. In Swagger or Postman, call:
   ```
   GET /api/v1/identity-context/memberships
   Authorization: Bearer <your-jwt>
   ```

**What should happen:**
- `200 OK` with array of tenant memberships: each entry has `tenantId`, `tenantName`, `role`, `isActive`
- A fresh database seed has the platform super-tenant with the seeded admin user

**How to verify:**
- Response array has at least 1 entry (your current tenant)
- `isActive: true` for the current active tenant

---

### Feature 1.3 — Switch Active Tenant Context

**Where:** `POST /api/v1/identity-context/switch`
**Permission required:** `identity_context.switch`

**What to do:**
1. Get the list of memberships (Feature 1.2) and note a `tenantId`
2. Call:
   ```
   POST /api/v1/identity-context/switch
   Authorization: Bearer <your-jwt>
   Content-Type: application/json
   { "targetTenantId": "<tenantId-from-step-1>" }
   ```

**What should happen:**
- `200 OK` — response includes a new JWT for the switched tenant context
- Subsequent requests using the new JWT will be scoped to that tenant

**How to verify:**
- Call `GET /api/v1/identity-context/actor` with the new JWT
- The `tenantId` in the response matches the `targetTenantId` you switched to

---

### Feature 1.4 — View Scope Grants (Permission Scopes)

**Where:** `GET /api/v1/identity-context/scopes` and `GET /api/v1/identity-context/scope-grants`
**Permission required:** `identity_context.scopes_view`

**What to do:**
1. Call `GET /api/v1/identity-context/scopes` to see all available scopes for your role
2. Call `GET /api/v1/identity-context/scope-grants` to see scopes explicitly granted to you

**What should happen:**
- Scopes response: list of available scope identifiers (e.g., `"admin:full"`, `"reports:read"`)
- Scope grants: list of explicit grants with `grantedAt`, `grantedBy`, `scope`, `expiresAt`

---

### Feature 1.5 — Grant a Scope to a User

**Where:** `POST /api/v1/identity-context/scope-grants`
**Permission required:** `identity_context.scopes_manage`

**What to do:**
1. Call:
   ```
   POST /api/v1/identity-context/scope-grants
   Authorization: Bearer <your-jwt>
   Content-Type: application/json
   {
     "actorId": "<target-user-id>",
     "scope": "reports:read",
     "expiresAt": "2027-01-01T00:00:00Z"
   }
   ```

**What should happen:**
- `201 Created` with the new scope grant id
- The target user's next JWT (after re-login or refresh) includes the granted scope

**How to verify:**
- Call `GET /api/v1/identity-context/scope-grants` — the new grant appears in the list
- To revoke: `DELETE /api/v1/identity-context/scope-grants/{grantId}`

---

### Feature 1.6 — Register a Device

**Where:** `POST /api/v1/identity-context/devices`
**Permission required:** `identity_context.devices_manage`

**What to do:**
1. Call:
   ```
   POST /api/v1/identity-context/devices
   Authorization: Bearer <your-jwt>
   Content-Type: application/json
   {
     "deviceName": "iPhone 15 Pro",
     "deviceType": "mobile",
     "pushToken": "test-push-token-for-manual-test"
   }
   ```

**What should happen:**
- `201 Created` with `deviceRegistrationId`
- Device is now registered and can receive push notifications via the Communication module

**How to verify:**
- Call `GET /api/v1/identity-context/devices` — the device appears in the list
- To remove: `DELETE /api/v1/identity-context/devices/{deviceRegistrationId}`

---

## Part 2 — Entitlements Fences & Feature Gates (2A-03)

### Feature 2.1 — Navigate to Entitlements Management

**Where:** `http://localhost:3000/entitlements`
**How to get there:** Top navigation or sidebar → **Entitlements** workspace

**What you see:**
- Dashboard showing active subscription plans, feature editions, and quota usage
- Quick-action cards for Plans, Features, Quotas, and Analytics

---

### Feature 2.2 — View All Subscription Plans (Editions)

**Where:** `http://localhost:3000/entitlements/editions`

**What to do:**
1. Click **Editions** in the Entitlements workspace sidebar
2. The list shows all available editions (e.g., Starter, Growth, Enterprise)

**What you see:**
- Table with columns: Edition Name, Status, Monthly Price, Features Count, Active Tenants
- Seeded editions from `EditionSeeder.cs`: the platform ships with at least 3 out-of-the-box editions

**How to verify:**
- At least one edition marked `Active` with at least one assigned feature
- The "Starter" or equivalent edition should exist with basic feature limits

---

### Feature 2.3 — Create a New Plan

**Where:** `http://localhost:3000/entitlements/plans`

**What to do:**
1. Click **Plans** → **Create Plan** button (top-right)
2. Fill in:
   - **Plan Name:** `Wave 2A Test Plan`
   - **Description:** `Manual testing plan for Wave 2A verification`
   - **Edition:** Select any existing edition
   - **Monthly Price:** `0` (for testing)
   - **Trial Days:** `30`
3. Click **Save**

**What should happen:**
- New plan appears in the plans list with status `Draft`
- Notification: "Plan created successfully"

**How to verify:**
- Plan appears in the table with the name `Wave 2A Test Plan`
- Status is `Draft` (not yet published)
- You can click **Publish** to make it available for tenant subscriptions

---

### Feature 2.4 — Check Feature Gates (Feature Flags)

**Where:** `http://localhost:3000/entitlements/feature-gates`
**Also:** Swagger → `GET /api/v1/entitlements/feature-check`

**What to do:**
1. Navigate to Feature Gates in the Entitlements workspace
2. Select a tenant and check which features are enabled
3. Or call:
   ```
   GET /api/v1/entitlements/feature-check?featureName=Hrms.Access&tenantId=<your-tenant-id>
   Authorization: Bearer <your-jwt>
   ```

**What should happen:**
- UI shows a list of features with green/red indicators for each tenant's access
- API returns `{ "isEnabled": true/false, "featureName": "Hrms.Access", "source": "Edition|Override|Default" }`

**Resolution chain:** TenantFeatureOverride → EditionFeature → Feature.DefaultValue

**How to verify:**
- Toggle a feature override for a specific tenant
- Call the feature-check API — the `source` field changes to `Override`
- Reload the tenant's dashboard — features with gated access hide automatically

---

### Feature 2.5 — View Quota Usage

**Where:** `http://localhost:3000/entitlements/quotas`

**What to do:**
1. Navigate to **Quotas** in the Entitlements workspace
2. Select a tenant from the dropdown
3. View quota consumption bars for each quota type

**What you see:**
- Quota type: e.g., `MaxAdminsPerTenant`, `MaxStorageGb`, `MaxApiCallsPerMonth`
- Current usage vs. limit (from the active edition)
- Remaining units

**How to verify:**
- Create a new admin user via Identity
- Return to quotas — `MaxAdminsPerTenant` usage increments

---

### Feature 2.6 — Revenue Analytics (Entitlements)

**Where:** `http://localhost:3000/entitlements/analytics`

**What to do:**
1. Click **Analytics** in the Entitlements workspace
2. View the revenue dashboard: Overview, Revenue, Retention, Forecast, LTV, Health tabs
3. Switch between time ranges (7d, 30d, 90d)

**What you see:**
- Multi-tab dashboard with charted subscription revenue, tenant health, LTV projections
- Export button to download data as CSV

**How to verify:**
- Charts render (even with empty/seed data, the axes and labels must appear)
- `GET /api/v1/entitlements/analytics/revenue-actuals` returns `200 OK`

---

## Part 3 — Compliance Extensions (2A-04)

### Feature 3.1 — Navigate to Compliance

**Where:** `http://localhost:3000/compliance`
**How to get there:** Sidebar → **Compliance** workspace

**What you see:**
- Regulation Profiles, Consent Purposes, Consent Records, and Consent Analytics sections

---

### Feature 3.2 — View Seeded Regulation Profiles

**Where:** `http://localhost:3000/compliance/regulation-profiles`

**What you see:**
- Seeded regulation: **GDPR** (code: `GDPR`, status: Active)
- Each profile has: Name, Code, Description, Jurisdiction, Status

**How to verify:**
- GDPR profile is present after running `scripe db seed`
- Click on GDPR — view its details: effective date, applicable regions

---

### Feature 3.3 — View GDPR Consent Purposes (Including Sports Operations Seed)

**Where:** `http://localhost:3000/compliance/consent-purposes`

**What to do:**
1. Click **Consent Purposes** in the Compliance sidebar
2. The list shows all purposes seeded for the GDPR profile

**What you see (seeded):**
| Key | Name | Legal Basis | Required |
|---|---|---|---|
| `essential` | Essential Services | Contract | ✅ |
| `marketing` | Marketing Communications | Consent | ❌ |
| `analytics` | Data Analytics | Consent | ❌ |
| `academy_enrollment` | Academy Enrollment | Contract | ✅ |
| `youth_data_processing` | Youth Data Processing | Consent | ✅ |
| `coach_evaluation` | Coaching Evaluation & Evidence | Legitimate Interest | ❌ |
| `media_capture` | Training Media Capture | Consent | ❌ |
| `emergency_contact` | Emergency Contact & Medical | Vital Interest | ✅ |

**How to verify:**
- All 8 purposes appear in the list
- Arabic names visible when switching the UI language to Arabic (RTL layout)

---

### Feature 3.4 — Add a Consent Purpose

**Where:** `http://localhost:3000/compliance/consent-purposes` → **Add Purpose**

**What to do:**
1. Click **Add Consent Purpose**
2. Fill in:
   - **Key:** `test_wave2a_purpose`
   - **Name (EN):** `Wave 2A Test Purpose`
   - **Name (AR):** `غرض اختبار الموجة 2أ`
   - **Description:** `Created during manual Wave 2A testing`
   - **Legal Basis:** `Consent`
   - **Required:** Off
   - **Regulation:** GDPR
3. Click **Save**

**What should happen:**
- New purpose appears at the bottom of the list (sort order auto-assigned)
- No duplicate `key` is allowed — trying `essential` again shows a validation error

**How to verify:**
- Purpose appears in list
- API: `GET /api/v1/compliance/consent-purposes` includes the new entry

---

### Feature 3.5 — Record User Consent

**Where:** Swagger → `POST /api/v1/compliance/consents`

**What to do:**
1. Call:
   ```
   POST /api/v1/compliance/consents
   Authorization: Bearer <your-jwt>
   Content-Type: application/json
   {
     "subjectId": "<a-user-id>",
     "purposeId": "<purpose-id-from-3.4>",
     "granted": true,
     "ipAddress": "127.0.0.1"
   }
   ```

**What should happen:**
- `201 Created` with a `consentRecordId`
- A consent snapshot is automatically taken (immutable evidence record)

**How to verify:**
- `GET /api/v1/compliance/consents/my` — the consent record appears
- `GET /api/v1/compliance/analytics` — consent grant rate updated
- ConsentExpiryJob runs nightly and marks expired consents (set `expiresAt` in the past to test)

---

## Part 4 — Organization Core (2A-05)

### Feature 4.1 — Navigate to Organization Management

**Where:** `http://localhost:3000/organization-core`
**How to get there:** Sidebar → **Organization** workspace

**What you see:**
- Legal Entities, Business Units, Branches, Sites, Departments, Teams sections

---

### Feature 4.2 — Create a Legal Entity

**Where:** `http://localhost:3000/organization-core/legal-entities` → **Add Legal Entity**

**What to do:**
1. Click **Add Legal Entity**
2. Fill in:
   - **Name:** `SCRIPE Sports Ltd`
   - **Type:** `Company`
   - **Registration Number:** `REG-2026-001`
   - **Country:** `United Kingdom`
   - **Is Active:** On
3. Click **Save**

**What should happen:**
- Legal entity appears in the list
- Notification: "Legal entity created successfully"

**How to verify:**
- Record appears in the table
- Click the record to view detail — all fields match what you entered
- `GET /api/v1/organization-core/legal-entities` returns the new entity

---

### Feature 4.3 — Create a Business Unit Under a Legal Entity

**Where:** `http://localhost:3000/organization-core/business-units` → **Add Business Unit**

**What to do:**
1. Click **Add Business Unit**
2. Fill in:
   - **Name:** `SCRIPE Academy Division`
   - **Legal Entity:** Select `SCRIPE Sports Ltd` (created in 4.2)
   - **Code:** `ACAD-DIV-01`
   - **Is Active:** On
3. Click **Save**

**What should happen:**
- Business unit appears linked to `SCRIPE Sports Ltd`

**How to verify:**
- Filter the Business Units list by the `SCRIPE Sports Ltd` legal entity
- The unit appears with its code

---

### Feature 4.4 — Create a Branch and a Site

**Where:**
- `http://localhost:3000/organization-core/branches` → **Add Branch**
- `http://localhost:3000/organization-core/sites` → **Add Site**

**Branch (what to do):**
1. Click **Add Branch**
2. Name: `London HQ`, Business Unit: `SCRIPE Academy Division`, Address Line 1: `1 Sports Way`, City: `London`, Country: `United Kingdom`
3. Save

**Site (what to do):**
1. Click **Add Site**
2. Name: `Training Ground Alpha`, Branch: `London HQ`, Latitude: `51.5074`, Longitude: `-0.1278`
3. Save

**How to verify:**
- Both records appear in their respective lists
- Site is linked to Branch, Branch is linked to Business Unit

---

## Part 5 — Party Kernel (2A-06)

### Feature 5.1 — Navigate to Party Kernel

**Where:** `http://localhost:3000/party-kernel`
**Workspace:** Party & Relationships — dedicated workspace in the primary navigation rail

**What you see:**
- Sections: Parties (all), Party People (natural persons), Party Organizations, Contact Points, Party Roles, Party Relationships, Merge Candidates

---

### Feature 5.2 — Create a Party Person (Natural Person)

**Where:** `http://localhost:3000/party-kernel/party-people` → **Add Person**

**What to do:**
1. Click **Add Person**
2. Fill in:
   - **First Name:** `Ahmed`
   - **Last Name:** `Hassan`
   - **Display Name:** `Ahmed Hassan`
   - **Date of Birth:** `1990-03-15`
   - **Nationality:** `Egyptian`
   - **Gender:** `Male`
   - **Is Active:** On
3. Click **Save**

**What should happen:**
- Person record created
- Party appears in both **Party People** and the unified **Parties** list
- Entity type auto-set to `party.person`

**How to verify:**
- Record in list with name `Ahmed Hassan`
- `GET /api/v1/party-kernel/party-people` includes the new record
- Click record → detail view shows all fields

---

### Feature 5.3 — Create a Party Organization

**Where:** `http://localhost:3000/party-kernel/party-organizations` → **Add Organization**

**What to do:**
1. Click **Add Organization**
2. Fill in:
   - **Legal Name:** `Al-Ahly Sports Club`
   - **Trade Name:** `Al-Ahly SC`
   - **Organization Type:** `Sports Club`
   - **Country of Registration:** `Egypt`
   - **Is Active:** On
3. Click **Save**

**What should happen:**
- Organization record created, appears in both **Party Organizations** and **Parties** list
- Entity type: `party.organization`

---

### Feature 5.4 — Add Contact Points to a Party

**Where:** `http://localhost:3000/party-kernel/contact-points` → **Add Contact Point**

**What to do:**
1. Click **Add Contact Point**
2. Fill in:
   - **Party:** Select `Ahmed Hassan` (from 5.2)
   - **Contact Type:** `Email`
   - **Value:** `ahmed.hassan@test.scripe.com`
   - **Is Primary:** On
   - **Is Verified:** Off
3. Click **Save**

**What should happen:**
- Contact point linked to `Ahmed Hassan`

**How to verify:**
- `GET /api/v1/party-kernel/contact-points?partyId=<ahmed-hassan-id>` returns the email
- In Ahmed Hassan's detail view, the contact point appears in the Contact section

---

### Feature 5.5 — Create a Party Relationship

**Where:** `http://localhost:3000/party-kernel/party-relationships` → **Add Relationship**

**What to do:**
1. Click **Add Relationship**
2. Fill in:
   - **From Party:** `Ahmed Hassan`
   - **To Party:** `Al-Ahly Sports Club`
   - **Relationship Type:** `Member`
   - **Effective From:** Today's date
   - **Is Active:** On
3. Click **Save**

**What should happen:**
- Relationship record created showing `Ahmed Hassan` → `Member of` → `Al-Ahly Sports Club`

**How to verify:**
- Record appears in the Party Relationships list
- Both parties appear in each other's relationship views

---

### Feature 5.6 — Assign a Party Role

**Where:** `http://localhost:3000/party-kernel/party-roles` → **Add Role**

**What to do:**
1. Click **Add Role**
2. Fill in:
   - **Party:** `Ahmed Hassan`
   - **Role Type:** `Guardian` (or `Athlete`, `Contact`)
   - **Context:** Leave blank for general role
   - **Is Active:** On
3. Click **Save**

**How to verify:**
- Role appears in Party Roles list linked to `Ahmed Hassan`

---

### Feature 5.7 — Find Merge Candidates

**Where:** `http://localhost:3000/party-kernel/merge-candidates`

**What you see:**
- List of party pairs flagged as potential duplicates (same name, similar contact points)
- Each pair shows: similarity score, suggested merge direction, fields in conflict

**How to verify:**
- Create two Party People with the same name: `Test Duplicate Person`
- Return to Merge Candidates — both should appear as a pair with high similarity score
- Selecting "merge" routes to the merge resolution screen

---

## Part 6 — HRMS Core (2A-07)

### Feature 6.1 — Navigate to Staff Management

**Where:** `http://localhost:3000/hrms`
**Workspace label:** **Staff Management** (navigation rail)

> **Note:** After the Wave 2A defect fix (DEF-001), the workspace is now correctly labeled
> "Staff Management" / "إدارة الموارد البشرية" instead of the previous placeholder "Hrms".

---

### Feature 6.2 — Create a Staff Member

**Where:** `http://localhost:3000/hrms/staff-members` → **Add Staff Member**

**What to do:**
1. Navigate to **Staff Management** → **Staff Members**
2. Click **Add Staff Member**
3. Fill in:
   - **Name:** `Sarah Williams`
   - **Employee Number:** `EMP-2026-001`
   - **Job Title:** `Head Coach`
   - **Department:** Select your business unit/department
   - **Start Date:** `2026-01-01`
   - **Is Active:** On
4. Click **Save**

**What should happen:**
- Staff member record created
- Appears in Staff Members list

**How to verify:**
- Record in list with `Sarah Williams`
- `GET /api/v1/hrms/staff-members` returns the new record
- Permission required: `hrms.staffmembers.view`

---

### Feature 6.3 — Add an Employment Record

**Where:** `http://localhost:3000/hrms/employment-records` → **Add Employment Record**

**What to do:**
1. Click **Add Employment Record**
2. Fill in:
   - **Staff Member:** Select `Sarah Williams`
   - **Employment Type:** `Full-Time`
   - **Contract Type:** `Permanent`
   - **Start Date:** `2026-01-01`
   - **Probation End Date:** `2026-04-01`
   - **Is Active:** On
3. Click **Save**

**How to verify:**
- Employment record appears linked to Sarah Williams
- `GET /api/v1/hrms/employment-records?staffMemberId=<id>` returns the record

---

### Feature 6.4 — Assign a Staff Member to a Role/Position

**Where:** `http://localhost:3000/hrms/staff-assignments` → **Add Assignment**

**What to do:**
1. Click **Add Assignment**
2. Fill in:
   - **Staff Member:** `Sarah Williams`
   - **Assignment Type:** `Primary Role`
   - **Role/Position Title:** `Head Coach - Academy`
   - **Start Date:** `2026-01-01`
   - **Is Active:** On
3. Click **Save**

**How to verify:**
- Assignment record in the list linked to Sarah Williams

---

### Feature 6.5 — Record Staff Competency

**Where:** `http://localhost:3000/hrms/staff-competencies` → **Add Competency**

**What to do:**
1. Click **Add Competency**
2. Fill in:
   - **Staff Member:** `Sarah Williams`
   - **Competency Type:** `UEFA A Licence`
   - **Level:** `Competent`
   - **Verified:** On
   - **Verified Date:** Today
3. Click **Save**

**How to verify:**
- Competency appears linked to Sarah Williams

---

### Feature 6.6 — Add a Qualification

**Where:** `http://localhost:3000/hrms/qualifications` → **Add Qualification**

**What to do:**
1. Click **Add Qualification**
2. Fill in:
   - **Staff Member:** `Sarah Williams`
   - **Qualification:** `BSc Sports Science`
   - **Institution:** `University of Birmingham`
   - **Year Obtained:** `2015`
3. Click **Save**

---

### Feature 6.7 — Add a Certification

**Where:** `http://localhost:3000/hrms/certifications` → **Add Certification**

**What to do:**
1. Click **Add Certification**
2. Fill in:
   - **Staff Member:** `Sarah Williams`
   - **Certification Name:** `First Aid Level 2`
   - **Issuing Body:** `British Red Cross`
   - **Issue Date:** `2024-01-15`
   - **Expiry Date:** `2027-01-15`
3. Click **Save**

**How to verify:**
- Certification linked to Sarah Williams with expiry date
- If expiry is within 30 days, the system flags it as "expiring soon"

---

### Feature 6.8 — Set Staff Availability

**Where:** `http://localhost:3000/hrms/staff-availabilities` → **Add Availability**

**What to do:**
1. Click **Add Availability**
2. Fill in:
   - **Staff Member:** `Sarah Williams`
   - **Day of Week:** `Monday`
   - **Start Time:** `09:00`
   - **End Time:** `17:00`
   - **Is Available:** On
3. Click **Save**

**How to verify:**
- Availability record appears for Sarah Williams on Monday
- This data feeds into the Booking module's staff availability resolver (Wave 2B)

---

## Part 7 — Entity-Type Registry (2A-08)

The Entity-Type Registry is a **runtime cross-module infrastructure primitive** — there is no user-facing CRUD page for it. It is verified via the API.

### Feature 7.1 — View All Registered Entity Types

**Where:** Swagger → `GET /api/v1/entity-type-registry`

**What to do:**
1. Open Swagger at `http://localhost:5001/swagger`
2. Navigate to the **EntityTypeRegistry** section
3. Execute `GET /api/v1/entity-type-registry`

**What should happen:**
`200 OK` with a list of all registered entity types. After a seeded boot, the minimum expected entries are:

| Key | Owning Module | Display Name (EN) |
|---|---|---|
| `party.person` | PartyKernel | Party Person |
| `party.organization` | PartyKernel | Party Organization |
| `hrms.staff-member` | Hrms | Staff Member |
| `hrms.employment-record` | Hrms | Employment Record |
| `hrms.certification` | Hrms | Certification |
| `org.legal-entity` | OrganizationCore | Legal Entity |
| `org.business-unit` | OrganizationCore | Business Unit |
| `org.branch` | OrganizationCore | Branch |
| `org.site` | OrganizationCore | Site |
| `compliance.consent-purpose` | Compliance | Consent Purpose |
| `custom-fields.custom-field` | CustomFields | Custom Field |
| `work-management.work-item` | WorkManagement | Work Item |
| `analytics.event` | Analytics | Analytics Event |

**How to verify:**
- The list includes all types above
- Each has a valid `key`, `owningModule`, `displayNameEn`, and `displayNameAr`

### Feature 7.2 — Validate a Key (Used Internally)

The registry is used internally when:
- `CustomField.EntityTypeKey` is set — the system validates the key via `IEntityTypeRegistry.IsRegistered()`
- `WorkItem.OwnerEntityTypeKey` is set — same validation
- Invalid keys return a validation error, not a 500 error

**To test validation:**
1. Via Swagger, call `POST /api/v1/custom-fields` with `entityTypeKey: "made.up.key"`
2. Expected: `400 Bad Request` with message "Invalid entity type key"

---

## Part 8 — Custom Fields (2A-09)

### Feature 8.1 — Navigate to Custom Fields

**Where:** `http://localhost:3000/custom-fields`
**Workspace:** Accessible from the admin workspace sidebar under **Custom Fields**

---

### Feature 8.2 — Create a Custom Field (Text Type)

**Where:** `http://localhost:3000/custom-fields` → **Add Custom Field**

**What to do:**
1. Click **Add Custom Field**
2. Fill in:
   - **Entity Type Key:** `party.person` (select from dropdown, validated against registry)
   - **Key:** `shirt_size`
   - **Label (EN):** `Shirt Size`
   - **Label (AR):** `مقاس القميص`
   - **Value Type:** `Text`
   - **Required:** Off
   - **Sort Order:** `10`
3. Click **Save**

**What should happen:**
- Custom field definition created and appears in the list
- The field is now available on `party.person` entities

**How to verify:**
- Record in Custom Fields list: key = `shirt_size`, type = `Text`, entity = `party.person`
- `GET /api/v1/custom-fields?entityTypeKey=party.person` returns the new field

---

### Feature 8.3 — Create a Select-Type Custom Field

**Where:** `http://localhost:3000/custom-fields` → **Add Custom Field**

**What to do:**
1. Click **Add Custom Field**
2. Fill in:
   - **Entity Type Key:** `hrms.staff-member`
   - **Key:** `clearance_level`
   - **Label (EN):** `Security Clearance Level`
   - **Label (AR):** `مستوى التصريح الأمني`
   - **Value Type:** `Select`
   - **Options (newline-separated):** `None`, `Basic`, `Enhanced`, `Privileged`
   - **Required:** Off
   - **Sort Order:** `20`
3. Click **Save**

**What should happen:**
- Custom field with 4 options created
- When viewing/editing a Staff Member, a dropdown with these 4 options appears

**How to verify:**
- Record in list with type `Select` and entity type `hrms.staff-member`
- Navigate to an HRMS staff member edit form — `Security Clearance Level` dropdown appears

---

### Feature 8.4 — Create a Boolean Custom Field

**What to do:**
1. Entity Type Key: `party.person`
2. Key: `is_vip`
3. Label EN: `VIP Status`, Label AR: `حالة كبار الشخصيات`
4. Value Type: `Boolean`
5. Required: Off
6. Save

**How to verify:**
- When editing a Party Person, a Yes/No toggle for `VIP Status` appears

---

### Feature 8.5 — Create a Number Custom Field

**What to do:**
1. Entity Type Key: `hrms.staff-member`
2. Key: `weekly_hours`
3. Label EN: `Contracted Weekly Hours`, Label AR: `ساعات العمل الأسبوعية المتعاقد عليها`
4. Value Type: `Number`
5. Required: On
6. Sort Order: `30`
7. Save

---

### Feature 8.6 — Create a Date Custom Field

**What to do:**
1. Entity Type Key: `party.person`
2. Key: `medical_exam_date`
3. Label EN: `Last Medical Exam Date`, Label AR: `تاريخ آخر فحص طبي`
4. Value Type: `Date`
5. Required: Off
6. Sort Order: `40`
7. Save

---

### Feature 8.7 — Deactivate a Custom Field

**Where:** `http://localhost:3000/custom-fields` → select a field → **Deactivate**

**What to do:**
1. Click on `shirt_size` in the list
2. Toggle **Is Active** to Off
3. Save

**What should happen:**
- Field is hidden from new entity forms
- Existing values stored for that field are preserved (soft deactivation, not deletion)

**How to verify:**
- Custom field still appears in the admin list (with Active = No)
- The field no longer appears on the Party Person create/edit form

---

## Part 9 — Work Management (2A-10)

### Feature 9.1 — Navigate to Work Management

**Where:** `http://localhost:3000/work-items`
**Workspace:** Work Management has its own isolated workspace in the navigation rail
**Note:** Work Management owns a generic task/work-item concept. Any module can attach tasks to its entities using the Entity-Type Registry key + entity ID (no cross-module FK).

---

### Feature 9.2 — Create a Standalone Work Item (Task)

**Where:** `http://localhost:3000/work-items` → **Add Work Item**

**What to do:**
1. Click **Add Work Item**
2. Fill in:
   - **Title:** `Review Wave 2A implementation completeness`
   - **Description:** `Go through the Wave 2A ledger and mark all exit gates as passed`
   - **Status:** `To Do`
   - **Priority:** `High`
   - **Due Date:** (next week)
   - **Owner Entity Type Key:** (leave blank for standalone)
3. Click **Save**

**What should happen:**
- Work item appears in the list with status badge `To Do` and priority badge `High`
- Notification: "Work Item created successfully"

**How to verify:**
- Item in list
- `GET /api/v1/work-management/work-items` returns the item
- Status badges use correct colors: `To Do` = grey, `In Progress` = blue, `Blocked` = orange, `Done` = green, `Cancelled` = red

---

### Feature 9.3 — Create a Work Item Linked to a Party Person

**Where:** `http://localhost:3000/work-items` → **Add Work Item**

**What to do:**
1. Click **Add Work Item**
2. Fill in:
   - **Title:** `Follow up on Ahmed Hassan's membership renewal`
   - **Description:** `Contact Ahmed Hassan to confirm renewal intent`
   - **Status:** `To Do`
   - **Priority:** `Normal`
   - **Owner Entity Type Key:** `party.person`
   - **Owner Entity ID:** (paste Ahmed Hassan's ID from Part 5.2)
3. Click **Save**

**What should happen:**
- Work item created with the `party.person` link
- The system validates `party.person` is a valid key via `IEntityTypeRegistry`

**How to verify:**
- Item appears in list with Owner Type showing `party.person`
- Item is linked to Ahmed Hassan's ID (can be filtered by owner entity ID)

---

### Feature 9.4 — Update Work Item Status

**Where:** `http://localhost:3000/work-items` → click the item → **Edit**

**What to do:**
1. Click on the work item `Review Wave 2A implementation completeness`
2. Click **Edit**
3. Change **Status** from `To Do` to `In Progress`
4. Click **Save**

**What should happen:**
- Status badge changes from grey `To Do` to blue `In Progress`
- `UpdatedAt` timestamp refreshes

**How to verify:**
- Status badge is now `In Progress`
- `GET /api/v1/work-management/work-items/{id}` returns `"status": 1`

---

### Feature 9.5 — Mark Work Item as Done (Terminal State)

**What to do:**
1. Edit the same work item
2. Change Status to `Done`
3. Save

**What should happen:**
- Status badge is green `Done`
- `CompletedAt` is automatically set to current UTC timestamp
- Item can still be viewed but cannot be moved back to an open state (terminal)

**How to verify:**
- `GET /api/v1/work-management/work-items/{id}` returns `"status": 3` and `"completedAt": "<timestamp>"`

---

### Feature 9.6 — Delete a Work Item (Soft Delete)

**What to do:**
1. Select a work item in the list
2. Click **Delete** → Confirm

**What should happen:**
- Item disappears from the main list (soft-deleted)
- Notification: "Work Item deleted successfully"
- The item is still in the database with `IsDeleted = true` and `DeletedAt` set

**How to verify:**
- Item no longer appears in the list
- The nightly `SoftDeleteCleanupJob` will permanently delete it after 30 days (configurable)

---

### Feature 9.7 — Filter Work Items by Status

**Where:** `http://localhost:3000/work-items`

**What to do:**
1. In the search/filter bar, select **Status = In Progress**
2. The list filters in real-time

**How to verify:**
- Only `In Progress` items appear
- Other status items are hidden

---

## Part 10 — Analytics Event Foundation (2A-11)

### Feature 10.1 — Navigate to Analytics Event Stream

**Where:** `http://localhost:3000/analytics/events`
**How to get there:** Monitoring workspace → **Analytics** → **Event Stream**

> **Note:** This is the INTERNAL KERNEL event stream — events are never user-authored.
> The stream will be empty until Wave 2B, 2C, or 2D modules emit events via `IAnalyticsRecorder`.
> The Wave 2A deliverable is the store, projection, recorder contract, and read API.

---

### Feature 10.2 — View the Event Stream (Empty State)

**What you see (fresh database):**
- Header: "Analytics Event Stream"
- Description explaining the internal kernel nature
- Stats bar: Total Events = 0, Status = "Awaiting producing modules (Wave 2B+)"
- Empty state card with 📊 icon and explanation

**This is expected and correct.** The empty state confirms:
- The page loads without errors
- The API call to `GET /api/v1/analytics/events` returns `200 OK` with `items: []`
- The `analytics-events.view` permission is correctly enforced (403 if missing)

**How to verify:**
- Open browser DevTools → Network tab → look for `analytics/events?page=1&pageSize=20`
- Response: `{ "items": [], "totalCount": 0, "page": 1, "pageSize": 20 }`

---

### Feature 10.3 — Verify Analytics API Directly

**Where:** Swagger → `GET /api/v1/analytics/events` and `GET /api/v1/analytics/daily-metrics`

**What to do (Event Stream):**
```
GET /api/v1/analytics/events?page=1&pageSize=20
Authorization: Bearer <your-jwt>
Permission required: analytics-events.view
```

**Expected response:**
```json
{
  "items": [],
  "totalCount": 0,
  "page": 1,
  "pageSize": 20
}
```

**What to do (Daily Metrics):**
```
GET /api/v1/analytics/daily-metrics?eventName=test.event&from=2026-01-01&to=2026-12-31
Authorization: Bearer <your-jwt>
```

**Expected response:**
```json
[]
```
(Empty array — no events recorded yet, but the API returns `200 OK`, not `404`)

**How to verify both pass:**
- Both return `200 OK` (not `404` or `500`)
- The event stream is correctly append-only: there is no `POST /api/v1/analytics/events` endpoint
- Attempting to POST returns `405 Method Not Allowed`

---

### Feature 10.4 — Verify Analytics Test Suite (Developer Verification)

**Command:**
```bash
scripe test backend --filter Analytics
```

**Expected output:**
- 9 passing tests in `Analytics.Application.Tests`
- Tests cover: event recording, duplicate idempotency, daily projection, retention window

**Test names (expected to pass):**
1. `RecordEvent_WithValidData_PersistsEvent`
2. `RecordEvent_DuplicateCorrelationId_IsIdempotent`
3. `RecordEvent_TenantScopedCorrectly`
4. `GetEvents_PaginatedCorrectly`
5. `GetEvents_FilteredByEventName`
6. `GetDailyMetrics_ReturnsBuckets`
7. `GetDailyMetrics_EmptyRange_ReturnsEmpty`
8. `AnalyticsEvent_AutoCleanup_AfterRetentionPeriod`
9. `IAnalyticsRecorder_InterfaceExistsAndIsRegistered`

---

## Part 11 — Cross-Cutting Verification (All Modules)

### 11.1 — Architecture: No Cross-Module Database FKs

**What to verify:**
Run the architecture checker:
```bash
scripe arch-check --json
```

**Expected result:**
- Zero violations of type `CrossModuleNavigationProperty`
- Zero violations of type `CrossModuleForeignKey`
- Zero violations of type `SharedDbContext`

---

### 11.2 — All 9 Wave 2A Modules Boot Successfully

**What to do:**
```bash
scripe dev backend
```

Watch the startup logs. Each module should log its registration:

```
[Identity] Module registered — controllers: X, permissions: Y
[Entitlements] Module registered — controllers: X, permissions: Y
[Compliance] Module registered — controllers: X, permissions: Y
[OrganizationCore] Module registered — controllers: X, permissions: Y
[PartyKernel] Module registered — controllers: X, permissions: Y
[Hrms] Module registered — controllers: X, permissions: Y
[CustomFields] Module registered — controllers: X, permissions: Y
[WorkManagement] Module registered — controllers: X, permissions: Y
[Analytics] Module registered — controllers: X, permissions: Y
```

**How to verify:**
- No `❌` or `ERROR` lines for any of the 9 modules
- Health check passes: `GET /health/ready` → `200 OK`

---

### 11.3 — Migrations Applied for All 3 Database Providers

**What to do:**
```bash
scripe db status --all
```

**Expected result:**
For each of the 9 modules and all 3 providers (SqlServer, PostgreSql, Oracle):
- All migrations: `Applied` ✅
- No migrations: `Pending` ❌

---

### 11.4 — Permissions Parity Check (Backend ↔ Frontend)

**Backend permissions (verified in `IModulePermissionProvider` implementations):**

| Module | Permissions |
|---|---|
| Identity Context | `identity_context.switch`, `identity_context.scopes_view`, `identity_context.scopes_manage`, `identity_context.devices_manage` |
| Entitlements | `editions.*`, `features.*`, `quotas.*`, `plans.*`, `subscriptions.*` |
| Compliance | `consent-purposes.*`, `consent-records.*`, `regulation-profiles.*`, `compliance-analytics.view` |
| OrganizationCore | `legal-entities.*`, `business-units.*`, `branches.*`, `sites.*`, `departments.*`, `teams.*` |
| PartyKernel | `parties.*`, `party-people.*`, `party-organizations.*`, `contact-points.*`, `party-roles.*`, `party-relationships.*` |
| Hrms | `staff-members.*`, `employment-records.*`, `staff-assignments.*`, `staff-competencies.*`, `qualifications.*`, `certifications.*`, `staff-availabilities.*` |
| CustomFields | `custom-fields.*` |
| WorkManagement | `work-items.*` |
| Analytics | `analytics-events.view` |

**Frontend permissions file:**
```bash
cat SCRIPE-Frontend/src/modules/*/permission-constants.ts
```

**Parity check:** Each backend permission must have a corresponding constant in the frontend. Missing constants result in `403` errors for users with valid permissions.

---

### 11.5 — RTL / Arabic Language Verification

**What to do:**
1. In the SCRIPE frontend, click the language switcher (flag/globe icon in the top bar)
2. Switch to **Arabic (عربي)**

**What should happen:**
- Page layout flips to RTL (right-to-left)
- All menus, labels, and button text appear in Arabic
- Staff Management workspace name shows "إدارة الموارد البشرية" (not "Hrms" — confirmed fixed)
- Form labels are right-aligned

**Known Arabic strings to check:**
- Workspace: `إدارة الموارد البشرية`
- Compliance Purpose: `التسجيل في الأكاديمية` (academy_enrollment)
- Custom field label: Check that `LabelAr` renders in the custom field form

---

### 11.6 — Seed Data Completeness

After running `scripe db seed`, confirm the following are present:

| Module | Seeded Data |
|---|---|
| Compliance | 1 GDPR regulation profile, 8 consent purposes (3 base + 5 sports operations) |
| Entitlements | 3+ editions (Starter, Growth, Enterprise or equivalent), system features, quotas |
| Identity | Super-admin user, platform tenant |
| WorkManagement | No seed data (created by operators at runtime) |
| Analytics | No seed data (events recorded by other modules at runtime) |

---

## Defect Register (Wave 2A Audit)

| ID | Module | Description | Status | Fix |
|---|---|---|---|---|
| DEF-001 | HRMS | CO-02: HrmsMenuProvider used placeholder labels ("Hrms"/"Hrms") for workspace name and all 7 menu items. User-visible in navigation sidebar. | ✅ Fixed | `HrmsMenuProvider.cs` updated with proper EN/AR labels. HRMS locale files updated. |
| DEF-002 | HRMS | CO-02: HRMS core locale files (EN + AR) had "Hrms" placeholder in title and generic phrases. | ✅ Fixed | `hrms.en.ts` and `hrms.ar.ts` updated with proper labels. |
| DEF-003 | Analytics | Dead navigation: AnalyticsMenuProvider declared `HomeRoute: "/analytics/events"` and `Route: "/analytics/events"` but no Next.js page existed at that path. Clicking the menu item would 404. | ✅ Fixed | Created `/analytics/events/page.tsx` + `AnalyticsEventStreamView` component + barrel `index.ts`. |

---

## Quick Reference — All Wave 2A URLs

| Module | URL | Permission |
|---|---|---|
| Identity Context | `/api/v1/identity-context/actor` | Authenticated |
| Entitlements | `http://localhost:3000/entitlements` | `editions.view` |
| Compliance | `http://localhost:3000/compliance` | `consent-purposes.view` |
| Organization Core | `http://localhost:3000/organization-core` | `legal-entities.view` |
| Party Kernel | `http://localhost:3000/party-kernel` | `parties.view` |
| HRMS | `http://localhost:3000/hrms` | `staff-members.view` |
| Custom Fields | `http://localhost:3000/custom-fields` | `custom-fields.view` |
| Work Management | `http://localhost:3000/work-items` | `work-items.view` |
| Analytics Events | `http://localhost:3000/analytics/events` | `analytics-events.view` |
| Entity Type Registry | `/api/v1/entity-type-registry` | `identity_context.scopes_view` |

---

*End of SCRIPE Wave 2A Complete User Operations, Hands-On & Manual Testing Guide*
