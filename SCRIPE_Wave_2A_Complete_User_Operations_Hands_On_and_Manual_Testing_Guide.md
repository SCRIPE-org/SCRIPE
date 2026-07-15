# SCRIPE Wave 2A — Complete User Operations, Hands-On & Manual Testing Guide

**Version:** 2.0 | **Wave:** 2A — Foundation Closure & Operating Model  
**Last verified:** 2026-07-15 (against live codebase)  
**Status:** Approved Definitive Release  

---

## 1. What Wave 2A Added — Plain Language

Wave 2A sets up the underlying **sports business and operational operating model** for the SCRIPE Sports Operations OS. It does not introduce facility bookings or academy operations (which belong to Wave 2B/2C), but establishes who uses the system, what entities represent the sports business, how individual fields are customized, how tasks are managed, and how security boundaries are maintained.

In plain language, Wave 2A added:
- **Identity Context Extensions**: Resolving who is logged in, which tenant context they are executing in, what roles and scopes they possess, and what devices they are running on.
- **Organization Core**: Representing the legal and operational structure of a sports enterprise (Legal Entities, Business Units, Branches, Sites, Departments, and Teams).
- **Party & Relationship Kernel**: Tracking natural people (athletes, coaches, guardians) and organizations (external clubs, suppliers) and defining how they relate to one another (e.g. Guardian of, Employee of).
- **HRMS Core**: Storing employment records, role assignments, competency trackers, certifications, and availability matrices for coaches and administrators.
- **Entitlements Packs**: Controlling what feature sets (Venue, Academy, Football Intelligence) and limits (quotas) each tenant is permitted to access.
- **Compliance Extensions**: Recording regulatory compliance purposes (GDPR) and user consent records to safeguard youth participant data.
- **Entity-Type Registry & Custom Fields**: Empowering administrators to dynamically add custom data fields (Text, Select, Boolean, Number, Date) to core system objects (such as Staff Members or Party People) without modifying database schemas.
- **Work Management**: Tracking generic, tenant-isolated tasks and assignments, optionally linked to other system entities.
- **Analytics Event Foundation**: Providing an internal append-only, tenant-scoped ledger to capture operational events and aggregate daily metric projections.

---

## 2. Before You Start

Make sure your local workstation meets the following pre-requisites:
- **.NET SDK**: version `10.0` or higher
- **Node.js**: version `v26` or higher
- **pnpm**: version `11.9.0` or higher
- **Docker**: running (required for Redis and other local compose services)
- **Local DB**: SqlServer (LocalDB), PostgreSQL, or Oracle instance available

---

## 3. Start SCRIPE From Zero

Follow these steps to clean, restore, build, migrate, seed, and run the SCRIPE application from a blank slate.

### Step 3.1 — Clean the Workspace
Remove old compile artifacts and package directories to avoid caching conflicts:
```bash
scripe clean --deep
```

### Step 3.2 — Restore Dependencies
Download and restore all NuGet and pnpm dependencies:
```bash
scripe restore
```

### Step 3.3 — Apply Database Migrations
Deploy the database migrations for all three supported engines across all modules:
```bash
scripe db update --all
```

### Step 3.4 — Seed the Development Database
Apply seed values (users, roles, compliance purposes, entitlements) to the database:
```bash
scripe db seed
```

### Step 3.5 — Start Development Servers
Launch both backend and frontend development environments concurrently:
```bash
scripe dev all
```
The backend starts at `http://localhost:5035` (with Swagger at `/swagger`) and the frontend launches at `http://localhost:3000`.

---

## 4. How the SCRIPE UI Is Organized

The SCRIPE user interface features a premium workspace layout designed for Sports Operations:
1. **Primary Workspace Rail (Left)**: Icons link to distinct modules—Identity, Organization, Compliance, Party Kernel, Staff Management (HRMS), Custom Fields, Work Management, and Analytics.
2. **Secondary Navigation Drawer (Slide-out)**: Selecting a primary workspace exposes its child entities (e.g., Staff Management exposes Staff Members, Employment Records, Availability).
3. **Workspace Context Switcher (Top Right)**: Clicking the user avatar displays active membership, tenant context, and triggers the tenant-switching flow.
4. **Language Toggle**: Switches between English (LTR) and Arabic (RTL) dynamically with absolute layout mirroring.

---

## 5. Wave 2A Feature Map

```mermaid
graph TD
    subgraph "Identity & Licensing"
        IC1["Identity Context"] --> IC2["Switch Active Tenant"]
        IC2 --> IC3["Device Registration"]
        EP1["Entitlements Packs"] --> EP2["Feature Gates"]
        EP2 --> EP3["Quotas"]
    end
    subgraph "Organization & Compliance"
        OC1["Organization Core"] --> OC2["Legal Entities & Branches"]
        OC2 --> OC3["Sites & Departments"]
        C1["Compliance Extensions"] --> C2["GDPR Profiles"]
        C2 --> C3["Consent Purposes & Records"]
    end
    subgraph "Party & Human Resources"
        PK1["Party & Relationship Kernel"] --> PK2["Party Person"]
        PK2 --> PK3["Party Organization"]
        PK3 --> PK4["Contact & Relationships"]
        HC1["HRMS Core"] --> HC2["Staff Profile & Jobs"]
        HC2 --> HC3["Competencies & Certifications"]
    end
    subgraph "Customization & Collaboration"
        CF1["Reference Registry"] --> CF2["CustomFields Definitions"]
        CF2 --> CF3["Dynamic Forms Binding"]
        WM1["WorkManagement"] --> WM2["Work Items"]
        WM2 --> WM3["Polymorphic Linkage"]
    end
    subgraph "Operational Ledger"
        A1["Analytics Event Foundation"] --> A2["Append-Only Store"]
        A2 --> A3["Daily Metric Projections"]
    end
```

---

## 6. Repository and Workspace Topology

The repository is divided into backend, frontend, and vertical submodules co-located in the main workspace:

```mermaid
graph TD
    Root["SCRIPE Root (feature/scale-up)"] --> BE["SCRIPE-Backend (git submodule)"]
    Root --> FE["SCRIPE-Frontend (git submodule)"]
    Root --> V["SCRIPE-Vertical (git submodule)"]
    BE --> B_Dom["Domain Layer (.Domain)"]
    BE --> B_App["Application Layer (.Application)"]
    BE --> B_Inf["Infrastructure Layer (.Infrastructure)"]
    FE --> F_Core["Core System (@core/locales, UI, providers)"]
    FE --> F_Mod["Modules Folder (src/modules/)"]
```

---

## 7. Identity Context Extensions (2A-02)

### 7.1 Identity/Tenant Context Flow
```mermaid
sequenceDiagram
    autonumber
    Client->>API: GET /api/v1/identity-context/actor (with JWT)
    API-->>Client: Returns Actor context (tenantId, roles, activeScopes)
    Client->>API: GET /api/v1/identity-context/memberships
    API-->>Client: Returns memberships list (tenantId, tenantName, role, isActive)
    Client->>API: POST /api/v1/identity-context/switch { targetTenantId }
    API-->>Client: Validates and returns new JWT with targetTenantId claims
```

### Feature Test Card 1 — Resolve Identity Actor Context
- **Feature**: Resolve Identity Actor Context
- **What it does**: Decodes the active JWT and returns the parsed user identity, active tenant scope, roles, and allowed permission scopes.
- **Why I would use it**: To verify that my login session matches the intended tenant and role configuration.
- **Who uses it**: All users (automatically consumed by client app on boot/refresh).
- **Owning module**: Identity
- **Workspace**: Identity Context
- **Navigation path**: User Avatar (top-right) -> Context
- **Exact route**: `/profile`
- **Exact page title**: User Profile & Context
- **Required permission**: `identity_context.switch` (Note: Gated by `[AdminOnly]` at controller level)
- **Required feature pack**: System Base
- **Required quota**: None
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/identity-context/actor`
- **Database/module impact**: Reads active session tokens.
- **Preconditions**: Dev server is booted, user has logged in.
- **What I click**:
  1. Open top-right profile avatar.
  2. Click "View Identity Context".
- **What I enter**: None.
- **Expected UI result**: Displays your User ID, Display Name, Tenant ID, Roles, and Scope Grants.
- **Expected API result**: `200 OK` with JSON object containing:
  ```json
  { "userId": "...", "tenantId": "...", "roles": ["SYSTEM_SUPER_ADMIN"], "activeScopes": ["*"] }
  ```
- **Expected database effect**: None (read-only).
- **Negative permission test**: Invalidate or omit the JWT token -> Expect `401 Unauthorized`.
- **Cross-tenant test**: Swapping JWT context changes the returned `tenantId` (see Test Card 3).
- **EN test**: Displays labels "Tenant ID" and "Roles" correctly.
- **AR test**: Displays Arabic labels "معرف المستأجر" and "الأدوار" in right-to-left layout.
- **RTL test**: Layout mirrors from right to left upon switching to Arabic.
- **Accessibility checks**: Clear text contrast (AA standards); tab-key accessible navigation.
- **Automated tests**: `Identity.Application.Tests` -> `GetActorContextQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetActorContext"`
- **Relevant commits**: `f0b7bc45`
- **Known limitations**: Context is cached for token duration; requires login to refresh.
- **Troubleshooting**: If values are empty, check if `Authorization` header is present in browser Network request.

### Feature Test Card 2 — View Tenant Memberships
- **Feature**: View Tenant Memberships
- **What it does**: Retrieves the list of all tenants this user has membership in, showing roles and status for each.
- **Why I would use it**: To find which branches or organizations I have access to manage.
- **Who uses it**: Operators, Multi-Tenant Admins.
- **Owning module**: Identity
- **Workspace**: Identity Context
- **Navigation path**: User Avatar -> Context -> Memberships
- **Exact route**: `/profile`
- **Exact page title**: User Profile & Context
- **Required permission**: `identity_context.switch` (Note: Gated by `[AdminOnly]` at controller level)
- **Required feature pack**: System Base
- **Required quota**: None
- **Required seed**: `DevSeeder.cs` (creates mock tenant memberships)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/identity-context/memberships`
- **Database/module impact**: Query from `TenantMemberships` table.
- **Preconditions**: Seeder has run, active session.
- **What I click**:
  1. Navigate to Profile page.
  2. Scroll to "My Tenant Memberships" section.
- **What I enter**: None.
- **Expected UI result**: Table of available tenants with name, role, and active status.
- **Expected API result**: `200 OK` with list of memberships.
- **Expected database effect**: None.
- **Negative permission test**: Remove the `identity_context.switch` permission -> memberships table hides.
- **Cross-tenant test**: Displays memberships across multiple tenants.
- **EN test**: Labels: "Tenant", "Role", "Active".
- **AR test**: Labels: "المستأجر", "الدور", "نشط".
- **RTL test**: Swapped table columns ordering for RTL.
- **Accessibility checks**: Semantic `<table>` tags with proper header declarations.
- **Automated tests**: `GetMembershipsQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetMemberships"`
- **Relevant commits**: `f0b7bc45`
- **Known limitations**: Only shows active, non-suspended tenant memberships.
- **Troubleshooting**: If table is empty, run `scripe db seed --dev` to regenerate memberships.

### Feature Test Card 3 — Switch Active Tenant Context
- **Feature**: Switch Active Tenant Context
- **What it does**: Exchanges current JWT for a new JWT containing claims and tenant boundary for another selected tenant.
- **Why I would use it**: To switch workspace scope from Venue A to Venue B.
- **Who uses it**: Sports Operations Managers, Franchise Administrators.
- **Owning module**: Identity
- **Workspace**: Identity Context
- **Navigation path**: Workspace Switcher dropdown (top right)
- **Exact route**: Any (trigger dropdown)
- **Exact page title**: Any
- **Required permission**: `identity_context.switch` (Note: Gated by `[AdminOnly]` at controller level)
- **Required feature pack**: System Base
- **Required quota**: None
- **Required seed**: `DevSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/identity-context/switch`
- **Database/module impact**: Verifies membership in DB; issues a new JWT.
- **Preconditions**: User has at least 2 tenant memberships.
- **What I click**:
  1. Open top-right tenant dropdown.
  2. Select target tenant (e.g. "Branch Alpha").
- **What I enter**: None.
- **Expected UI result**: The page refreshes, and the UI scopes active records and dashboard data to "Branch Alpha".
- **Expected API result**: `200 OK` returning `{ "token": "new-jwt-token" }`.
- **Expected database effect**: Writes a context audit log row.
- **Negative permission test**: Attempt to switch to an unauthorized `tenantId` -> `403 Forbidden`.
- **Cross-tenant test**: After switching, querying any module returns only the target tenant's records.
- **EN test**: Success toast: "Successfully switched to Branch Alpha".
- **AR test**: Success toast: "تم الانتقال بنجاح إلى الفرع أ".
- **RTL test**: Standard RTL toast animation.
- **Accessibility checks**: Aria-live announcers read out "Switched workspace to Branch Alpha".
- **Automated tests**: `SwitchTenantCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "SwitchTenant"`
- **Relevant commits**: `f0b7bc45`
- **Known limitations**: Requires browser page reload to reset state caches.
- **Troubleshooting**: If switch fails, check if the JWT signature key has expired or changed.

### Feature Test Card 4 — View Scope Grants
- **Feature**: View Scope Grants
- **What it does**: Lists permission scopes explicitly granted to this actor.
- **Why I would use it**: To see if a specific feature access (e.g. `reports.export`) has been provisioned.
- **Who uses it**: IT Administrators, Security Auditors.
- **Owning module**: Identity
- **Workspace**: Identity Context
- **Navigation path**: User Avatar -> Context -> Scopes
- **Exact route**: `/profile`
- **Exact page title**: User Profile & Context
- **Required permission**: `identity_context.scopes_view` (Note: Gated by `[AdminOnly]` at controller level)
- **Required feature pack**: System Base
- **Required quota**: None
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/identity-context/scope-grants`
- **Database/module impact**: Reads `ScopeGrants` table.
- **Preconditions**: At least one scope grant is assigned.
- **What I click**:
  1. Go to Profile page.
  2. Select "Scope Grants" tab.
- **What I enter**: None.
- **Expected UI result**: Lists active grants, who issued them, and their expiry dates.
- **Expected API result**: `200 OK` with JSON array of scope grants.
- **Expected database effect**: None.
- **Negative permission test**: Access `/profile` tab as user without `identity_context.scopes_view` -> Returns "Access Denied".
- **Cross-tenant test**: Scope grants can be globally-scoped (null tenant) or tenant-specific.
- **EN test**: Lists columns: "Scope Key", "Issued By", "Expires".
- **AR test**: Lists columns: "نطاق الصلاحية", "منح بواسطة", "تاريخ الانتهاء".
- **RTL test**: Table layout mirrors correctly.
- **Accessibility checks**: Screen reader reads table structure correctly.
- **Automated tests**: `GetScopeGrantsQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetScopeGrants"`
- **Relevant commits**: `f0b7bc45`
- **Known limitations**: Expired scope grants are automatically excluded from the query response.
- **Troubleshooting**: Check date-time offsets on DB host if valid scopes appear expired.

### Feature Test Card 5 — Grant Scope to User
- **Feature**: Grant Scope to User
- **What it does**: Authorizes a user to access a specific scope key until a given expiration date.
- **Why I would use it**: To provision temporary access (e.g., granting audit capabilities for a week).
- **Who uses it**: Super Admins.
- **Owning module**: Identity
- **Workspace**: Identity Context
- **Navigation path**: Swagger (Backend Infrastructure Command)
- **Exact route**: `/api/v1/identity-context/scope-grants`
- **Exact page title**: Swagger Specification
- **Required permission**: `identity_context.scopes_manage`
- **Required feature pack**: System Base
- **Required quota**: None
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/identity-context/scope-grants`
- **Database/module impact**: Adds record to `ScopeGrants` table.
- **Preconditions**: Target user ID is known.
- **What I click**: Call POST endpoint with raw payload.
- **What I enter**:
  - `actorId`: Target user GUID
  - `scope`: `"reports:read"`
  - `expiresAt`: `"2027-01-01T00:00:00Z"`
- **Expected UI result**: `201 Created` code returned on API interface.
- **Expected API result**: JSON representation of the created scope grant.
- **Expected database effect**: Record inserted in `ScopeGrants` table.
- **Negative permission test**: Post with a standard user JWT -> `403 Forbidden`.
- **Cross-tenant test**: Attempting to grant a scope to a user outside the tenant boundary -> `404 Not Found`.
- **EN test**: None (Backend only).
- **AR test**: None (Backend only).
- **RTL test**: None (Backend only).
- **Accessibility checks**: None.
- **Automated tests**: `CreateScopeGrantCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateScopeGrant"`
- **Relevant commits**: `f0b7bc45`
- **Known limitations**: Scope keys must match registered permissions regex.
- **Troubleshooting**: Ensure dates are formatted in ISO-8601 UTC format.

### Feature Test Card 6 — Device Registration
- **Feature**: Device Registration
- **What it does**: Registers a device hardware profile and push notifications token to the logged-in user profile.
- **Why I would use it**: To link a tablet or phone for offline coach app sync or notifications.
- **Who uses it**: Coaches, Administrators.
- **Owning module**: Identity
- **Workspace**: Identity Context
- **Navigation path**: Swagger (Backend API interface)
- **Exact route**: `/api/v1/identity-context/devices`
- **Exact page title**: Swagger Specification
- **Required permission**: `identity_context.devices_manage`
- **Required feature pack**: System Base
- **Required quota**: Max 5 devices per user (quota gated)
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/identity-context/devices`
- **Database/module impact**: Inserts into `DeviceRegistrations` table.
- **Preconditions**: Push token generated on device.
- **What I click**: Invoke POST endpoint.
- **What I enter**:
  - `deviceName`: `"Coach Tablet 1"`
  - `deviceType`: `"tablet"`
  - `pushToken`: `"apns-device-token-string"`
- **Expected UI result**: `201 Created` status code.
- **Expected API result**: Returns GUID of the registered device.
- **Expected database effect**: Writes to `DeviceRegistrations`.
- **Negative permission test**: Call POST without JWT -> `401 Unauthorized`.
- **Cross-tenant test**: Devices are strictly isolated to the user's tenant context.
- **EN test**: None (Backend only).
- **AR test**: None (Backend only).
- **RTL test**: None (Backend only).
- **Accessibility checks**: None.
- **Automated tests**: `RegisterDeviceCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "RegisterDevice"`
- **Relevant commits**: `f0b7bc45`
- **Known limitations**: Soft-deleted devices are permanently purged after 90 days.
- **Troubleshooting**: Ensure pushToken payload is not null.

---

## 8. Organization Core (2A-03)

### 8.1 Organization Hierarchy
```mermaid
graph TD
    LE["Legal Entity"] --> BU["Business Unit"]
    BU --> BR["Branch"]
    BR --> S["Site"]
    BU --> D["Department"]
    D --> T["Team"]
```

Organization Core represents the backend hierarchy of business units and departments. It does not have a user-facing CRUD UI in Wave 2A; operations are executed and audited via API and Database queries.

### Feature Test Card 7 — Create Legal Entity
- **Feature**: Create Legal Entity
- **What it does**: Registers a legal corporation structure inside the tenant.
- **Why I would use it**: To model parent franchise legal boundaries.
- **Who uses it**: System Operators.
- **Owning module**: OrganizationCore
- **Workspace**: Organization (Backend Only)
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/organization-core/legal-entities`
- **Exact page title**: Swagger Specification
- **Required permission**: `legal-entities.create`
- **Required feature pack**: Enterprise Pack
- **Required quota**: `MaxLegalEntities` (quota enforced)
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/organization-core/legal-entities`
- **Database/module impact**: Inserts into `LegalEntities` table.
- **Preconditions**: Active tenant context.
- **What I click**: Invoke POST endpoint in Swagger.
- **What I enter**:
  - `name`: `"SCRIPE Academy UK"`
  - `registrationNumber`: `"UK-LE-9988"`
  - `type`: `"Company"`
  - `country`: `"United Kingdom"`
- **Expected UI result**: `201 Created` status code.
- **Expected API result**: Returns legal entity JSON with auto-stamped TenantId.
- **Expected database effect**: Row added to `LegalEntities` with global TenantId stamp.
- **Negative permission test**: Call POST with user lacking `legal-entities.create` -> `403 Forbidden`.
- **Cross-tenant test**: Tenant B attempts to read Legal Entity of Tenant A -> `404 Not Found`.
- **EN test**: None.
- **AR test**: None.
- **RTL test**: None.
- **Accessibility checks**: None.
- **Automated tests**: `CreateLegalEntityCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateLegalEntity"`
- **Relevant commits**: `75a9b703`
- **Known limitations**: Registration number must be unique within a country boundary.
- **Troubleshooting**: Ensure `Database__Provider` is correctly configured in `appsettings.json`.

### Feature Test Card 8 — Create Business Unit
- **Feature**: Create Business Unit
- **What it does**: Registers an operating division linked to a Legal Entity.
- **Why I would use it**: To segment Sports Operations (e.g. Academy division vs Venue rentals division).
- **Who uses it**: Operator Admins.
- **Owning module**: OrganizationCore
- **Workspace**: Organization (Backend Only)
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/organization-core/business-units`
- **Required permission**: `business-units.create`
- **Required feature pack**: Enterprise Pack
- **Required quota**: None
- **Required seed**: Legal Entity created (Card 7)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/organization-core/business-units`
- **Database/module impact**: Inserts row to `BusinessUnits` table.
- **Preconditions**: Valid parent Legal Entity GUID.
- **What I click**: Invoke POST in Swagger.
- **What I enter**:
  - `name`: `"Sports Academy Division"`
  - `legalEntityId`: `"legal-entity-guid-here"`
  - `code`: `"BU-ACAD-01"`
- **Expected UI result**: `201 Created`.
- **Expected API result**: Returns business unit details.
- **Expected database effect**: Records business unit linked to the parent entity.
- **Negative permission test**: Call without authentication token -> `401 Unauthorized`.
- **Cross-tenant test**: Attempting to link to a Legal Entity owned by another tenant -> `400 Bad Request`.
- **EN test**: None.
- **AR test**: None.
- **RTL test**: None.
- **Accessibility checks**: None.
- **Automated tests**: `CreateBusinessUnitCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateBusinessUnit"`
- **Relevant commits**: `75a9b703`
- **Known limitations**: Code must be unique within the tenant context.
- **Troubleshooting**: Check if parent Legal Entity GUID actually exists.

### Feature Test Card 9 — Create Branch
- **Feature**: Create Branch
- **What it does**: Registers a geographic branch linked to a Business Unit.
- **Why I would use it**: To establish city-level operating branches (e.g. London HQ).
- **Who uses it**: Operator Admins.
- **Owning module**: OrganizationCore
- **Workspace**: Organization (Backend Only)
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/organization-core/branches`
- **Required permission**: `branches.create`
- **Required feature pack**: Enterprise Pack
- **Required quota**: None
- **Required seed**: Business Unit created (Card 8)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/organization-core/branches`
- **Database/module impact**: Inserts row to `Branches`.
- **Preconditions**: Valid Business Unit GUID.
- **What I enter**:
  - `name`: `"London HQ"`
  - `businessUnitId`: `"business-unit-guid"`
  - `addressLine1`: `"1 Sports Way"`
  - `city`: `"London"`
  - `country`: `"United Kingdom"`
- **Expected API result**: `201 Created` with branch payload.
- **Expected database effect**: Writes branch with coordinates and addresses.
- **Negative permission test**: User lacks `branches.create` -> `403 Forbidden`.
- **Cross-tenant test**: Stamped with active TenantId; other tenants cannot view or search.
- **Automated tests**: `CreateBranchCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateBranch"`
- **Relevant commits**: `75a9b703`
- **Known limitations**: Requires city and country fields.
- **Troubleshooting**: Verify that the Business Unit belongs to the same active tenant.

### Feature Test Card 10 — Create Site
- **Feature**: Create Site
- **What it does**: Registers physical facility site coordinates under a Branch.
- **Why I would use it**: To declare training venues (e.g., Pitch Alpha).
- **Who uses it**: Facility Operators.
- **Owning module**: OrganizationCore
- **Workspace**: Organization (Backend Only)
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/organization-core/sites`
- **Required permission**: `sites.create`
- **Required feature pack**: Enterprise Pack
- **Required quota**: None
- **Required seed**: Branch created (Card 9)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/organization-core/sites`
- **Database/module impact**: Writes site entity to `Sites` table.
- **Preconditions**: Valid branch GUID.
- **What I enter**:
  - `name`: `"Pitch Alpha"`
  - `branchId`: `"branch-guid"`
  - `latitude`: `51.5074`
  - `longitude`: `-0.1278`
- **Expected API result**: `201 Created`.
- **Expected database effect**: Row added to `Sites` with spatial index compatibility.
- **Negative permission test**: Omit site coordinate bounds -> Returns validation error.
- **Cross-tenant test**: Enforced query filters prevent cross-tenant coordinate leakage.
- **Automated tests**: `CreateSiteCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateSite"`
- **Relevant commits**: `75a9b703`
- **Known limitations**: Coordinates must sit in realistic geographic bounds.
- **Troubleshooting**: Check database logs if spatial indexing errors occur.

### Feature Test Card 11 — Create Department
- **Feature**: Create Department
- **What it does**: Registers a cost or work department (e.g. Coaching staff) linked to a Business Unit.
- **Why I would use it**: To partition staff members inside HRMS.
- **Who uses it**: HR Directors.
- **Owning module**: OrganizationCore
- **Workspace**: Organization (Backend Only)
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/organization-core/departments`
- **Required permission**: `departments.create`
- **Required feature pack**: Enterprise Pack
- **Required quota**: None
- **Required seed**: Business Unit created (Card 8)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/organization-core/departments`
- **Database/module impact**: Writes to `Departments` table.
- **Preconditions**: Valid Business Unit GUID.
- **What I enter**:
  - `name`: `"Coaching Department"`
  - `businessUnitId`: `"business-unit-guid"`
- **Expected API result**: `201 Created`.
- **Expected database effect**: Row added.
- **Negative permission test**: User lacks `departments.create` -> `403 Forbidden`.
- **Cross-tenant test**: Search query does not leak departments between Tenant A and B.
- **Automated tests**: `CreateDepartmentCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateDepartment"`
- **Relevant commits**: `75a9b703`
- **Known limitations**: Department name must be unique within the business unit.
- **Troubleshooting**: Check if the Business Unit GUID is valid.

### Feature Test Card 12 — Create Team
- **Feature**: Create Team
- **What it does**: Registers working teams linked to a Department.
- **Why I would use it**: To group coaches (e.g., Youth Academy Team).
- **Who uses it**: Team Leads.
- **Owning module**: OrganizationCore
- **Workspace**: Organization (Backend Only)
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/organization-core/teams`
- **Required permission**: `teams.create`
- **Required feature pack**: Enterprise Pack
- **Required quota**: None
- **Required seed**: Department created (Card 11)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/organization-core/teams`
- **Database/module impact**: Writes to `Teams` table.
- **Preconditions**: Valid department GUID.
- **What I enter**:
  - `name`: `"Youth Academy Coaching Team"`
  - `departmentId`: `"department-guid"`
- **Expected API result**: `201 Created`.
- **Expected database effect**: Team record stored.
- **Negative permission test**: Call POST without permissions -> `403 Forbidden`.
- **Cross-tenant test**: Query filtering blocks cross-tenant access.
- **Automated tests**: `CreateTeamCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateTeam"`
- **Relevant commits**: `75a9b703`
- **Known limitations**: Teams cannot cross department boundaries.
- **Troubleshooting**: Check logs if duplicate key violation occurs.

---

## 9. Party & Relationship Kernel (2A-04)

### 9.1 Identity vs Party vs StaffMember Relation
```mermaid
graph LR
    IdUser["Identity User (login/auth)"] -- "links via Guid IdentityUserId" --> SM["StaffMember (HRMS profile)"]
    SM -- "extends" --> P["Party Person (Party Kernel)"]
    P -- "belongs to" --> Org["Party Organization (Party Kernel)"]
```

### 9.2 Party Relationship Model
```mermaid
graph TD
    P1["Party Person (From)"] --> PR["PartyRelationship"]
    Org["Party Organization (To)"] --> PR
    PR --> RT["RelationshipType (e.g. Member, Employee, Guardian)"]
```

### Feature Test Card 13 — Create Party Person
- **Feature**: Create Party Person
- **What it does**: Creates a natural person registry profile inside the tenant context.
- **Why I would use it**: To catalog an athlete or a guardian.
- **Who uses it**: Front Desk Operators, Registrars.
- **Owning module**: PartyKernel
- **Workspace**: Party & Relationships
- **Navigation path**: Sidebar -> Parties -> Party People
- **Exact route**: `/party-kernel/party-people`
- **Exact page title**: Party People
- **Required permission**: `party-people.create`
- **Required feature pack**: Platform Core
- **Required quota**: None
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/party-kernel/party-people`
- **Database/module impact**: Writes to `Parties` and `PartyPeople` tables.
- **Preconditions**: Active session.
- **What I click**:
  1. Navigate to Party People.
  2. Click "+ Add Person" button (top-right).
- **What I enter**:
  - **First Name**: `Ahmed`
  - **Last Name**: `Hassan`
  - **Display Name**: `Ahmed Hassan`
  - **Date of Birth**: `1990-03-15`
  - **Nationality**: `Egyptian`
  - **Gender**: `Male`
- **Expected UI result**: The new person appears as the top row in the table; success toast displays.
- **Expected API result**: `201 Created` with the JSON response containing the generated Secure GUID.
- **Expected database effect**: TenantId stamped automatically.
- **Negative permission test**: Fill out form as user without create permission -> "Save" button is hidden.
- **Cross-tenant test**: Verify Tenant B cannot view or edit Ahmed Hassan's details.
- **EN test**: Displays correct dates (15/03/1990).
- **AR test**: Displays Arabic labels like "الاسم الأول" correctly.
- **RTL test**: Swapped form columns for RTL layout.
- **Accessibility checks**: Form labels correctly linked to inputs via HTML `for` attributes.
- **Automated tests**: `CreatePartyPersonCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreatePartyPerson"`
- **Relevant commits**: `13a6965c`
- **Known limitations**: First Name and Last Name are required.
- **Troubleshooting**: Check date picker settings if birthdate fails constraints.

### Feature Test Card 14 — Create Party Organization
- **Feature**: Create Party Organization
- **What it does**: Registers an external business or partner entity.
- **Why I would use it**: To register external clubs or suppliers.
- **Who uses it**: Operations Directors.
- **Owning module**: PartyKernel
- **Workspace**: Party & Relationships
- **Navigation path**: Sidebar -> Parties -> Party Organizations
- **Exact route**: `/party-kernel/party-organizations`
- **Exact page title**: Party Organizations
- **Required permission**: `party-organizations.create`
- **Required feature pack**: Platform Core
- **Required quota**: None
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/party-kernel/party-organizations`
- **Database/module impact**: Writes to `Parties` and `PartyOrganizations` tables.
- **Preconditions**: Active session.
- **What I click**:
  1. Navigate to Party Organizations.
  2. Click "+ Add Organization".
- **What I enter**:
  - **Legal Name**: `Al-Ahly Sports Club`
  - **Trade Name**: `Al-Ahly SC`
  - **Organization Type**: `Sports Club`
  - **Country of Registration**: `Egypt`
- **Expected UI result**: Organization added to list.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Inserts organization record linked to base party ID.
- **Negative permission test**: Unauthorized users cannot see edit/create buttons.
- **Cross-tenant test**: Search results do not list Tenant B's organization profiles.
- **EN test**: English labels: "Legal Name", "Trade Name".
- **AR test**: Arabic labels: "الاسم القانوني", "الاسم التجاري".
- **RTL test**: Mirrors layout on RTL.
- **Accessibility checks**: Inputs carry placeholder guidelines for screen readers.
- **Automated tests**: `CreatePartyOrganizationCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreatePartyOrganization"`
- **Relevant commits**: `13a6965c`
- **Known limitations**: Legal name is a required field.
- **Troubleshooting**: Ensure organization type dropdown has valid seeded options.

### Feature Test Card 15 — Add Contact Point
- **Feature**: Add Contact Point
- **What it does**: Attaches email, phone, or physical address info to a Party.
- **Why I would use it**: To verify or store contact info for communication.
- **Who uses it**: Customer Service.
- **Owning module**: PartyKernel
- **Workspace**: Party & Relationships
- **Navigation path**: Sidebar -> Parties -> Contact Points
- **Exact route**: `/party-kernel/contact-points`
- **Exact page title**: Contact Points
- **Required permission**: `contact-points.create`
- **Required feature pack**: Platform Core
- **Required quota**: Max 10 contact points per party
- **Required seed**: Party created (Card 13)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/party-kernel/contact-points`
- **Database/module impact**: Writes to `ContactPoints` table.
- **Preconditions**: Valid party GUID.
- **What I click**:
  1. Open Contact Points page.
  2. Click "+ Add Contact Point".
- **What I enter**:
  - **Party**: Select `Ahmed Hassan`
  - **Contact Type**: `Email`
  - **Value**: `ahmed.hassan@test.scripe.com`
  - **Is Primary**: On
- **Expected UI result**: Success alert; email visible under the party details.
- **Expected API result**: `210 Created`.
- **Expected database effect**: Row added with `IsPrimary = true`.
- **Negative permission test**: Empty value causes validation error "Value is required".
- **Cross-tenant test**: Cannot associate a contact point with a Party owned by another tenant.
- **EN test**: Contact Type selects: "Email", "Phone", "Address".
- **AR test**: Contact Type selects: "البريد الإلكتروني", "الهاتف", "العنوان".
- **RTL test**: Right-aligned labels for input selectors.
- **Accessibility checks**: Color contrast of active type badges (contrast ratio > 4.5:1).
- **Automated tests**: `CreateContactPointCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateContactPoint"`
- **Relevant commits**: `13a6965c`
- **Known limitations**: Email formats must pass syntax check validation.
- **Troubleshooting**: Clear cache if primary contact badge doesn't immediately refresh.

### Feature Test Card 16 — Create Party Relationship
- **Feature**: Create Party Relationship
- **What it does**: Links two parties with a defined role relationship.
- **Why I would use it**: To link an Athlete to their Parent/Guardian.
- **Who uses it**: Academy Registrar.
- **Owning module**: PartyKernel
- **Workspace**: Party & Relationships
- **Navigation path**: Sidebar -> Parties -> Relationships
- **Exact route**: `/party-kernel/party-relationships`
- **Exact page title**: Party Relationships
- **Required permission**: `party-relationships.create`
- **Required feature pack**: Platform Core
- **Required quota**: None
- **Required seed**: 2 Parties created
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/party-kernel/party-relationships`
- **Database/module impact**: Writes to `PartyRelationships` table.
- **Preconditions**: From-Party and To-Party GUIDs are valid.
- **What I click**:
  1. Open Party Relationships page.
  2. Click "+ Add Relationship".
- **What I enter**:
  - **From Party**: `Ahmed Hassan` (Parent GUID)
  - **To Party**: `Ali Ahmed` (Athlete GUID)
  - **Relationship Type**: `Guardian`
  - **Effective From**: Today
- **Expected UI result**: Relationship displayed in table: "Ahmed Hassan is Guardian of Ali Ahmed".
- **Expected API result**: `201 Created`.
- **Expected database effect**: Inserts relationship row with correct tenant scoping.
- **Negative permission test**: Linking same parties with same active type -> "Duplicate relationship" error.
- **Cross-tenant test**: Attempting to link parties across different tenants -> `400 Bad Request`.
- **EN test**: Shows "Guardian" relationship role.
- **AR test**: Shows "ولي أمر" relationship role.
- **RTL test**: mirrors text order correctly.
- **Accessibility checks**: Tooltips describe relationship direction.
- **Automated tests**: `CreateRelationshipCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateRelationship"`
- **Relevant commits**: `13a6965c`
- **Known limitations**: Must not create circular relationship loop (e.g. A guardian of B, B guardian of A).
- **Troubleshooting**: Check dates if active status toggles off.

### Feature Test Card 17 — Assign Party Role
- **Feature**: Assign Party Role
- **What it does**: Assigns a semantic role badge (Athlete, Coach, Guardian) to a Party.
- **Why I would use it**: To filter people in downstream modules (e.g., Academy only lists Athletes).
- **Who uses it**: System Admins.
- **Owning module**: PartyKernel
- **Workspace**: Party & Relationships
- **Navigation path**: Sidebar -> Parties -> Party Roles
- **Exact route**: `/party-kernel/party-roles`
- **Exact page title**: Party Roles
- **Required permission**: `party-roles.create`
- **Required feature pack**: Platform Core
- **Required quota**: None
- **Required seed**: Party created
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/party-kernel/party-roles`
- **Database/module impact**: Writes to `PartyRoles` table.
- **Preconditions**: Valid party GUID.
- **What I click**:
  1. Open Party Roles.
  2. Click "+ Add Role".
- **What I enter**:
  - **Party**: `Ahmed Hassan`
  - **Role Type**: `Guardian`
- **Expected UI result**: Role added to table list.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Role assigned to the target party entity.
- **Negative permission test**: Attempt to assign role without permission -> API returns `403 Forbidden`.
- **Cross-tenant test**: Role assignments are strictly tenant scoped.
- **EN test**: Shows "Guardian" badge.
- **AR test**: Shows "وصي" badge.
- **Accessibility checks**: Badge text matches background contrast guidelines.
- **Automated tests**: `CreatePartyRoleCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreatePartyRole"`
- **Relevant commits**: `13a6965c`
- **Known limitations**: A party cannot carry duplicate active roles.
- **Troubleshooting**: If role type is missing from picker, confirm seeds were run.

### Feature Test Card 18 — Find Merge Candidates
- **Feature**: Find Merge Candidates
- **What it does**: Displays a registered list of potential duplicate user profiles (Merge Candidates). (Note: Dynamic duplicate detection logic and side-by-side comparison UI are deferred to downstream waves).
- **Why I would use it**: To view reported duplicate candidates for merge resolution.
- **Who uses it**: System Operators.
- **Owning module**: PartyKernel
- **Workspace**: Party & Relationships
- **Navigation path**: Sidebar -> Parties -> Merge Candidates
- **Exact route**: `/party-kernel/merge-candidates`
- **Exact page title**: Merge Candidates
- **Required permission**: `merge-candidates.view`
- **Required feature pack**: Platform Core
- **Required quota**: None
- **Required seed**: None (Manual input or seeded candidate records required)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/party-kernel/merge-candidates`
- **Database/module impact**: Queries `MergeCandidates` table.
- **Preconditions**: Merge candidate records exist in the database.
- **What I click**: Open Merge Candidates page.
- **Expected UI result**: Displays a standard CRUD table of merge candidates listing fields: `PrimaryPartyId`, `DuplicatePartyId`, `Status`, `Reason`.
- **Expected API result**: Returns candidate lists from the database.
- **Expected database effect**: None (read-only).
- **Negative permission test**: Without permission, the page returns a `403 Forbidden` error.
- **Cross-tenant test**: Candidates are filtered by TenantId; you cannot view other tenants' candidate records.
- **EN test**: Renders headers and labels in English.
- **AR test**: Renders headers and labels in Arabic.
- **RTL test**: Mirroring is supported upon language switch.
- **Accessibility checks**: Clear text contrast and tab navigation.
- **Automated tests**: `GetMergeCandidatesQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetMergeCandidates"`
- **Relevant commits**: `13a6965c`
- **Known limitations**: Only processes active (non-soft-deleted) parties.
- **Troubleshooting**: If no candidate shows, create one manually using API POST.

---

## 10. HRMS Core (2A-05)

The HRMS Core module manages coaching and support profiles. All entities are fully tenant-isolated.

### Feature Test Card 19 — Create Staff Member
- **Feature**: Create Staff Member
- **What it does**: Registers a business profile for a coach or employee.
- **Why I would use it**: To record profile data, linked optional identity login, and coaching rates.
- **Who uses it**: HR Directors, Club Managers.
- **Owning module**: Hrms
- **Workspace**: Staff Management
- **Navigation path**: Sidebar -> Staff Management -> Staff Members
- **Exact route**: `/hrms/staff-members`
- **Exact page title**: Staff Members
- **Required permission**: `staff-members.create`
- **Required feature pack**: Academy Pack
- **Required quota**: `MaxStaffMembers`
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/hrms/staff-members`
- **Database/module impact**: Writes to `StaffMembers` table.
- **Preconditions**: Active session.
- **What I click**:
  1. Navigate to Staff Members.
  2. Click "+ Add Staff Member".
- **What I enter**:
  - **First Name**: `Sarah`
  - **Last Name**: `Williams`
  - **Employee Number**: `EMP-2026-001`
  - **Job Title**: `Head Coach`
  - **Start Date**: `2026-01-01`
- **Expected UI result**: The new profile is listed.
- **Expected API result**: `201 Created` with Secure GUID returned.
- **Expected database effect**: Stamped with active TenantId; global query filter active.
- **Negative permission test**: User lacks `staff-members.create` -> "Add" button hidden.
- **Cross-tenant test**: Tenant B cannot see, edit, or delete Sarah Williams.
- **EN test**: Title: "Staff Members".
- **AR test**: Title: "الموظفون".
- **RTL test**:mirrors form columns.
- **Accessibility checks**: Form inputs focusable via tab keyboard navigation.
- **Automated tests**: `CreateStaffMemberCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateStaffMember"`
- **Relevant commits**: `26b63443`, `f12b7787`
- **Known limitations**: Start Date must be a valid date format.
- **Troubleshooting**: Check console log if mapping rules fail validation.

### Feature Test Card 20 — Add Employment Record
- **Feature**: Add Employment Record
- **What it does**: Defines contract metadata (Full-time/Part-time, permanent/fixed-term) for a Staff Member.
- **Why I would use it**: To keep track of contract dates and HR policies.
- **Who uses it**: HR Directors.
- **Owning module**: Hrms
- **Workspace**: Staff Management
- **Navigation path**: Sidebar -> Staff Management -> Employment Records
- **Exact route**: `/hrms/employment-records`
- **Exact page title**: Employment Records
- **Required permission**: `employment-records.create`
- **Required feature pack**: Academy Pack
- **Required quota**: None
- **Required seed**: Staff Member created (Card 19)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/hrms/employment-records`
- **Database/module impact**: Writes to `EmploymentRecords` table.
- **Preconditions**: Valid staff member GUID.
- **What I enter**:
  - **Staff Member**: `Sarah Williams`
  - **Employment Type**: `Full-Time`
  - **Contract Type**: `Permanent`
  - **Start Date**: `2026-01-01`
  - **Probation End Date**: `2026-04-01`
- **Expected UI result**: Contract visible in table; linked back to staff profile.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Row added to `EmploymentRecords` with active TenantId.
- **Negative permission test**: Empty start date -> "Start Date is required" validation.
- **Cross-tenant test**: Cannot associate with staff member from another tenant.
- **EN test**: Shows "Full-Time", "Permanent".
- **AR test**: Shows "دوام كامل", "دائم".
- **RTL test**: Mirrored table layout.
- **Automated tests**: `CreateEmploymentRecordCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateEmploymentRecord"`
- **Relevant commits**: `26b63443`
- **Known limitations**: Probation date must be on or after start date.
- **Troubleshooting**: Re-seed database if staff picker is empty.

### Feature Test Card 21 — Create Staff Assignment
- **Feature**: Create Staff Assignment
- **What it does**: Assigns a Staff Member to a specific department or branch workspace role.
- **Why I would use it**: To map coaches to specific training academies or venues.
- **Who uses it**: Operations Manager.
- **Owning module**: Hrms
- **Workspace**: Staff Management
- **Navigation path**: Sidebar -> Staff Management -> Staff Assignments
- **Exact route**: `/hrms/staff-assignments`
- **Exact page title**: Staff Assignments
- **Required permission**: `staff-assignments.create`
- **Required feature pack**: Academy Pack
- **Required quota**: None
- **Required seed**: Staff Member created (Card 19)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/hrms/staff-assignments`
- **Database/module impact**: Writes to `StaffAssignments` table.
- **Preconditions**: Valid staff member GUID.
- **What I enter**:
  - **Staff Member**: `Sarah Williams`
  - **Assignment Type**: `Primary Role`
  - **Position Title**: `Head Coach - Academy`
  - **Start Date**: `2026-01-01`
- **Expected API result**: `201 Created`.
- **Expected database effect**: Assignment saved in database.
- **Negative permission test**: Missing position title -> "Position Title is required" error.
- **Cross-tenant test**: Strictly isolated by TenantId; no cross-tenant exposure.
- **Automated tests**: `CreateStaffAssignmentCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateStaffAssignment"`
- **Relevant commits**: `26b63443`
- **Known limitations**: Staff members can only have one active primary assignment at a time.
- **Troubleshooting**: Check status badge if active toggle is off.

### Feature Test Card 22 — Record Staff Competency
- **Feature**: Record Staff Competency
- **What it does**: Tracks coaching badges or business skills (e.g. First Aid, UEFA Licence) for staff.
- **Why I would use it**: To verify qualifications for coaching safety requirements.
- **Who uses it**: Quality Officers, HR Managers.
- **Owning module**: Hrms
- **Workspace**: Staff Management
- **Navigation path**: Sidebar -> Staff Management -> Staff Competencies
- **Exact route**: `/hrms/staff-competencies`
- **Exact page title**: Staff Competencies
- **Required permission**: `staff-competencies.create`
- **Required feature pack**: Academy Pack
- **Required quota**: None
- **Required seed**: Staff Member created
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/hrms/staff-competencies`
- **Database/module impact**: Writes to `StaffCompetencies` table.
- **Preconditions**: Valid staff member GUID.
- **What I enter**:
  - **Staff Member**: `Sarah Williams`
  - **Competency Type**: `UEFA A Licence`
  - **Level**: `Competent`
  - **Is Verified**: True
- **Expected UI result**: Competency appears in list.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Stored with active verification stamps.
- **Negative permission test**: Toggle verification as non-admin -> `403 Forbidden` validation.
- **Cross-tenant test**: Search query is filtered by TenantId.
- **EN test**: Level options: "Competent", "Expert".
- **AR test**: Level options: "مؤهل", "خبير".
- **Automated tests**: `CreateStaffCompetencyCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateStaffCompetency"`
- **Relevant commits**: `26b63443`
- **Known limitations**: Requires verification approval.
- **Troubleshooting**: Confirm seeder loaded competency dictionaries.

### Feature Test Card 23 — Add Qualification
- **Feature**: Add Qualification
- **What it does**: Documents academic degrees or coaching diplomas.
- **Why I would use it**: For official compliance reports.
- **Who uses it**: HR Directors.
- **Owning module**: Hrms
- **Workspace**: Staff Management
- **Navigation path**: Sidebar -> Staff Management -> Qualifications
- **Exact route**: `/hrms/qualifications`
- **Exact page title**: Qualifications
- **Required permission**: `qualifications.create`
- **Required feature pack**: Academy Pack
- **Required quota**: None
- **Required seed**: Staff Member created
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/hrms/qualifications`
- **Database/module impact**: Writes to `Qualifications` table.
- **Preconditions**: Valid staff member GUID.
- **What I enter**:
  - **Staff Member**: `Sarah Williams`
  - **Title**: `BSc Sports Science`
  - **Institution**: `University of Birmingham`
  - **Year Obtained**: `2015`
- **Expected UI result**: Success toast, qualification added to table.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Row added to `Qualifications` with TenantId.
- **Negative permission test**: Missing Institution -> validation error.
- **Cross-tenant test**: Data cannot leak between different tenants.
- **Automated tests**: `CreateQualificationCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateQualification"`
- **Relevant commits**: `26b63443`
- **Known limitations**: Year must be in the past.
- **Troubleshooting**: Ensure year is entered as a valid four-digit integer.

### Feature Test Card 24 — Add Certification
- **Feature**: Add Certification
- **What it does**: Logs professional certificates with explicit expiration bounds.
- **Why I would use it**: To track expiring medical/first-aid qualifications.
- **Who uses it**: HR Managers.
- **Owning module**: Hrms
- **Workspace**: Staff Management
- **Navigation path**: Sidebar -> Staff Management -> Certifications
- **Exact route**: `/hrms/certifications`
- **Exact page title**: Certifications
- **Required permission**: `certifications.create`
- **Required feature pack**: Academy Pack
- **Required quota**: None
- **Required seed**: Staff Member created
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/hrms/certifications`
- **Database/module impact**: Writes to `Certifications` table.
- **Preconditions**: Valid staff member GUID.
- **What I enter**:
  - **Staff Member**: `Sarah Williams`
  - **Name**: `First Aid Level 2`
  - **Issuer**: `British Red Cross`
  - **Issue Date**: `2024-01-15`
  - **Expiry Date**: `2027-01-15`
- **Expected UI result**: Certification visible with expiration indicators.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Certification saved with valid date range constraint.
- **Negative permission test**: Post with expiry date earlier than issue date -> returns validation exception.
- **Cross-tenant test**: Fully tenant-isolated reads.
- **Automated tests**: `CreateCertificationCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateCertification"`
- **Relevant commits**: `26b63443`
- **Known limitations**: Requires issuer name.
- **Troubleshooting**: Expiration notifications rely on nightly sync jobs.

### Feature Test Card 25 — Set Staff Availability
- **Feature**: Set Staff Availability
- **What it does**: Registers standard weekly working hours for booking resolvers.
- **Why I would use it**: To prevent coaches from being booked outside work shifts.
- **Who uses it**: Coaches, Shift Managers.
- **Owning module**: Hrms
- **Workspace**: Staff Management
- **Navigation path**: Sidebar -> Staff Management -> Staff Availability
- **Exact route**: `/hrms/staff-availabilities`
- **Exact page title**: Staff Availability
- **Required permission**: `staff-availabilities.create`
- **Required feature pack**: Academy Pack
- **Required quota**: None
- **Required seed**: Staff Member created
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/hrms/staff-availabilities`
- **Database/module impact**: Writes to `StaffAvailabilities` table.
- **Preconditions**: Valid staff member GUID.
- **What I enter**:
  - **Staff Member**: `Sarah Williams`
  - **Day of Week**: `Monday`
  - **Start Time**: `09:00`
  - **End Time**: `17:00`
  - **Is Available**: True
- **Expected UI result**: Shift row renders in calendar/table.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Availability record added with TenantId.
- **Negative permission test**: End time earlier than start time -> returns validation error.
- **Cross-tenant test**: Shift records remain locked within the tenant scope.
- **EN test**: Shows "Monday".
- **AR test**: Shows "الإثنين".
- **Automated tests**: `CreateStaffAvailabilityCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateStaffAvailability"`
- **Relevant commits**: `26b63443`
- **Known limitations**: Time must follow 24h format (HH:MM).
- **Troubleshooting**: Check browser locale if calendar components render incorrectly.

---

## 11. Entitlements Packs & Feature Gates (2A-06)

### 11.1 Entitlement Pack Feature Resolver Flow
```mermaid
graph TD
    subgraph Gating System
        TO["Tenant Override"] --> R["Resolver Chain"]
        Ed["Edition Feature Limit"] --> R
        DF["Default Feature Value"] --> R
        R --> Gate["Is Feature Active / Quota Under Limit?"]
        Gate -- "Yes" --> Exec["Proceed with Action"]
        Gate -- "No" --> Err["403 Forbidden / Quota Exceeded"]
    end
```

### Feature Test Card 26 — View Active Feature Plan
- **Feature**: View Active Feature Plan
- **What it does**: Displays the tenant's current edition, billing cycle, and active capabilities.
- **Why I would use it**: To confirm that your subscription allows advanced features like Football Intelligence.
- **Who uses it**: Tenant Owners.
- **Owning module**: Entitlements
- **Workspace**: Entitlements
- **Navigation path**: Sidebar -> Entitlements -> Dashboard
- **Exact route**: `/entitlements`
- **Exact page title**: Entitlements Dashboard
- **Required permission**: `subscriptions.view`
- **Required feature pack**: Platform Base
- **Required quota**: None
- **Required seed**: `EditionSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/entitlements/my-subscription`
- **Database/module impact**: Reads subscription status from database.
- **Preconditions**: Seeder has run.
- **What I click**: Click "Entitlements" workspace in the left navigation.
- **Expected UI result**: Displays your active plan name (e.g. "Enterprise Edition") and license counts.
- **Expected API result**: `200 OK` returning subscription metadata.
- **Expected database effect**: None.
- **Negative permission test**: Call API as unauthorized guest -> `401 Unauthorized`.
- **Cross-tenant test**: Subscription details are strictly scoped to the user's active tenant.
- **EN test**: Displays "Enterprise Plan".
- **AR test**: Displays "خطة المؤسسة".
- **Automated tests**: `GetActiveSubscriptionQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetActiveSubscription"`
- **Relevant commits**: `2e4c28be`
- **Known limitations**: Plans are synced at login/token issuance.
- **Troubleshooting**: Run `scripe db seed` if no plans load.

### Feature Test Card 27 — Feature Flag Verification
- **Feature**: Feature Flag Verification
- **What it does**: Checks if a specific feature gate is active for the tenant context.
- **Why I would use it**: To programmatically lock or hide premium modules (e.g., Academy).
- **Who uses it**: System Admins, Client App Router.
- **Owning module**: Entitlements
- **Workspace**: Entitlements
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/entitlements/feature-check`
- **Required permission**: None (authenticated check)
- **Required feature pack**: Platform Base
- **Required quota**: None
- **Required seed**: `EditionSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/entitlements/feature-check`
- **Database/module impact**: Resolves flags against DB Edition tables and in-memory caches.
- **Preconditions**: Valid token.
- **What I enter**:
  - `featureName`: `"Hrms.Access"`
  - `tenantId`: Tenant GUID
- **Expected API result**: Returns `200 OK` with JSON:
  ```json
  { "isEnabled": true, "featureName": "Hrms.Access", "source": "Edition" }
  ```
- **Negative permission test**: Call with non-existent feature key -> Returns `{ "isEnabled": false }`.
- **Cross-tenant test**: Tenant context limits prevent reading other tenants' custom flags.
- **Automated tests**: `CheckFeatureGateQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CheckFeatureGate"`
- **Relevant commits**: `2e4c28be`
- **Known limitations**: Features are cached in-memory via Redis for performance.
- **Troubleshooting**: Clear Redis cache via `scripe docker down -v` then `up` if changes don't take effect immediately.

### Feature Test Card 28 — Check Quota Limits
- **Feature**: Check Quota Limits
- **What it does**: Evaluates current tenant usage against hard limits (e.g. max user count).
- **Why I would use it**: To prevent a tenant from exceeding contract resource limits.
- **Who uses it**: System Controllers.
- **Owning module**: Entitlements
- **Workspace**: Entitlements
- **Navigation path**: Sidebar -> Entitlements -> Quotas
- **Exact route**: `/entitlements/quotas`
- **Required permission**: `quotas.view`
- **Required feature pack**: Platform Base
- **Required seed**: `EditionSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/entitlements/quotas/check`
- **Database/module impact**: Reads resource table sizes and compares against thresholds.
- **Preconditions**: Valid quota setup.
- **What I click**:
  1. Open Quotas page.
  2. Select resource type.
- **Expected UI result**: Usage bar showing e.g., "3 / 10 Administrators used".
- **Expected API result**: `200 OK` with `{ "quotaKey": "MaxAdmins", "limit": 10, "current": 3, "isExceeded": false }`.
- **Negative permission test**: Attempting to add an admin when quota is exceeded -> Returns `400 Bad Request` with "Quota Exceeded".
- **Cross-tenant test**: Quota limits are isolated per tenant boundary.
- **Automated tests**: `CheckQuotaQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CheckQuota"`
- **Relevant commits**: `2e4c28be`
- **Known limitations**: Requires real-time count queries.
- **Troubleshooting**: Re-evaluate quotas in admin pane if counts drift.

### Feature Test Card 29 — Revenue Analytics Dashboard
- **Feature**: Revenue Analytics Dashboard
- **What it does**: Renders charted subscription revenue projections, active MRR, and churn rates.
- **Why I would use it**: To monitor platform health and subscription growth.
- **Who uses it**: Platform Founders, SaaS Admins.
- **Owning module**: Entitlements
- **Workspace**: Entitlements
- **Navigation path**: Sidebar -> Entitlements -> Analytics
- **Exact route**: `/entitlements/analytics`
- **Exact page title**: Revenue Analytics
- **Required permission**: `editions.view` (restricted to system super-admins)
- **Required feature pack**: Platform Base
- **Required quota**: None
- **Required seed**: `DevSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/entitlements/analytics/revenue-actuals`
- **Database/module impact**: QueriesMRR and active subscriptions.
- **Preconditions**: Seeder has run.
- **What I click**: Open "Analytics" page.
- **Expected UI result**: Premium MRR line charts, health index dials, and average lifetime value counters render correctly.
- **Expected API result**: `200 OK` with aggregated billing totals.
- **Expected database effect**: None (read-only).
- **Negative permission test**: Attempt to load page as a standard tenant admin -> `403 Forbidden` ("Access Denied").
- **Cross-tenant test**: Dashboard lists global aggregates across all tenants (system-level access).
- **EN test**: Charts show currency in USD.
- **AR test**: Charts render RTL correctly.
- **Accessibility checks**: Color-blind friendly color schemes for chart segments.
- **Automated tests**: `GetRevenueAnalyticsQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetRevenueAnalytics"`
- **Relevant commits**: `2e4c28be`
- **Known limitations**: Historical data resolution is calculated in UTC day blocks.
- **Troubleshooting**: Ensure browser supports SVG rendering for charts.

---

## 12. Compliance Extensions (2A-07)

### 12.1 Compliance Governance Flow
```mermaid
graph TD
    RP["Regulation Profile (e.g. GDPR)"] --> CP["Consent Purpose (e.g. academy_enrollment)"]
    CP --> CR["Consent Record (subjectId, purposeId, granted, ipAddress)"]
    CR --> CS["Consent Snapshot (immutable evidence)"]
```

Compliance Extensions manage regulations, consent definitions, and participant consent records.

### Feature Test Card 30 — View GDPR Regulation Profile
- **Feature**: View GDPR Regulation Profile
- **What it does**: Displays jurisdiction details for active data laws (e.g. GDPR).
- **Why I would use it**: To verify that the platform runs under valid regulatory guidelines.
- **Who uses it**: Compliance Officers.
- **Owning module**: Compliance
- **Workspace**: Compliance
- **Navigation path**: Sidebar -> Compliance -> Regulation Profiles
- **Exact route**: `/compliance/regulations`
- **Exact page title**: Regulation Profiles
- **Required permission**: `regulation-profiles.view`
- **Required feature pack**: Compliance Pack
- **Required quota**: None
- **Required seed**: `ComplianceSeeder`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/compliance/regulation-profiles`
- **Database/module impact**: Reads `RegulationProfiles`.
- **Preconditions**: Seeder completed.
- **What I click**:
  1. Open Compliance.
  2. Click "Regulation Profiles".
- **Expected UI result**: GDPR profile row visible in table.
- **Expected API result**: `200 OK` with GDPR profile JSON.
- **Expected database effect**: None.
- **Negative permission test**: Call endpoint without JWT -> `401 Unauthorized`.
- **Cross-tenant test**: Compliance regulations are system-wide policies (read-only for tenants).
- **EN test**: Name: "General Data Protection Regulation".
- **AR test**: Name: "اللائحة العامة لحماية البيانات".
- **RTL test**: Swapped description layouts on Arabic page.
- **Automated tests**: `GetRegulationsQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetRegulations"`
- **Relevant commits**: `d1bd5cf6`
- **Known limitations**: Regulation profiles are managed by system administrators.
- **Troubleshooting**: Check if database has been seeded.

### Feature Test Card 31 — Add Consent Purpose
- **Feature**: Add Consent Purpose
- **What it does**: Registers a legal consent declaration (e.g. youth data processing) for youth sports.
- **Why I would use it**: To fulfill safeguarding legal compliance before enrolling youth athletes.
- **Who uses it**: Compliance Officers.
- **Owning module**: Compliance
- **Workspace**: Compliance
- **Navigation path**: Sidebar -> Compliance -> Consent Purposes
- **Exact route**: `/compliance/consent`
- **Exact page title**: Consent Purposes
- **Required permission**: `consent-purposes.create`
- **Required feature pack**: Compliance Pack
- **Required quota**: None
- **Required seed**: GDPR regulation profile seeded
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/compliance/consent-purposes`
- **Database/module impact**: Writes to `ConsentPurposes` table.
- **Preconditions**: Active GDPR regulation ID.
- **What I click**:
  1. Open Consent Purposes page.
  2. Click "+ Add Purpose".
- **What I enter**:
  - **Key**: `test_safeguarding`
  - **Name (EN)**: `Youth Safeguarding Consent`
  - **Name (AR)**: `الموافقة على حماية الشباب`
  - **Legal Basis**: `Consent`
  - **Required**: On
- **Expected UI result**: New purpose appears in list with red "Required" badge.
- **Expected API result**: `201 Created`.
- **Expected database effect**: Stored with correct key constraints.
- **Negative permission test**: Save duplicate key `test_safeguarding` -> returns validation error "Key must be unique".
- **Cross-tenant test**: Consent purposes are defined globally (system-level) and apply to all tenants.
- **EN test**: Shows "Youth Safeguarding Consent".
- **AR test**: Shows "الموافقة على حماية الشباب".
- **RTL test**: Swapped toggle alignments for RTL form layouts.
- **Accessibility checks**: Form controls have explicit ARIA labels.
- **Automated tests**: `CreateConsentPurposeCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateConsentPurpose"`
- **Relevant commits**: `d1bd5cf6`
- **Known limitations**: Key cannot contain spaces.
- **Troubleshooting**: Check if regulation ID link matches the seeded GDPR GUID.

### Feature Test Card 32 — Record User Consent
- **Feature**: Record User Consent
- **What it does**: Stores an immutable record showing that a user accepted a Consent Purpose.
- **Why I would use it**: To document consent for audit trails.
- **Who uses it**: Athletes, Parents, Registrars.
- **Owning module**: Compliance
- **Workspace**: Compliance
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/compliance/consents`
- **Required permission**: `consent-records.create`
- **Required feature pack**: Compliance Pack
- **Required quota**: None
- **Required seed**: Consent Purpose created (Card 31)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/compliance/consents`
- **Database/module impact**: Writes to `ConsentRecords` (immutable).
- **Preconditions**: Target subject GUID is known.
- **What I enter**:
  - `subjectId`: User/Athlete GUID
  - `purposeId`: Consent Purpose GUID
  - `granted`: True
  - `ipAddress`: `"127.0.0.1"`
- **Expected API result**: `201 Created` returning the signed record.
- **Expected database effect**: Appends to `ConsentRecords` with audit hash.
- **Negative permission test**: Attempt to edit or delete consent record -> Endpoint unavailable (immutable record).
- **Cross-tenant test**: Tenant B cannot query consent records belonging to Tenant A's subjects.
- **Automated tests**: `RecordConsentCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "RecordConsent"`
- **Relevant commits**: `d1bd5cf6`
- **Known limitations**: Consent records are append-only. To revoke, submit a new record with `granted: false`.
- **Troubleshooting**: Ensure IP address matches standard formats.

---

## 13. Reference & Entity-Type Registry (2A-08)

### 13.1 Entity-Type Registry Validation Flow
```mermaid
graph LR
    EntityTypeRegistry["IEntityTypeRegistry"] --> CF["CustomFields Validation"]
    EntityTypeRegistry --> WM["WorkManagement Validation"]
    CF -- "entityTypeKey must exist" --> SaveCF["Save CustomField"]
    WM -- "ownerEntityTypeKey must exist" --> SaveWM["Save WorkItem"]
```

The registry catalogs valid entity type keys (e.g. `party.person`, `hrms.staff-member`) to validate cross-module links.

### Feature Test Card 33 — View Registered Entity Types
- **Feature**: View Registered Entity Types
- **What it does**: Lists all modular entities registered in the system framework.
- **Why I would use it**: To verify that modules are successfully registered at runtime.
- **Who uses it**: Developers, Administrators.
- **Owning module**: Core (Infrastructure)
- **Workspace**: System Registry (Backend Only)
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/entity-type-registry`
- **Required permission**: None (authenticated)
- **Required feature pack**: System Base
- **Required quota**: None
- **Required seed**: Startup registration hooks completed.
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/entity-type-registry`
- **Database/module impact**: Reads from runtime assembly metadata cache.
- **Preconditions**: Host is booted.
- **What I enter**: Invoke GET endpoint.
- **Expected API result**: `200 OK` returning registered types list:
  ```json
  [ { "key": "party.person", "owningModule": "PartyKernel", "displayNameEn": "Party Person" } ]
  ```
- **Expected database effect**: None.
- **Negative permission test**: Without authenticating -> `401 Unauthorized`.
- **Cross-tenant test**: Returns identical configuration registry across all tenants.
- **Automated tests**: `EntityTypeRegistryTests`
- **Exact verification command**: `scripe test backend --filter "EntityTypeRegistry"`
- **Relevant commits**: `afc15103`
- **Known limitations**: Registry is read-only at runtime; changes require rebuilding the modules.
- **Troubleshooting**: Verify that the targeted module DLL resides in the host project execution directory.

### Feature Test Card 34 — Validate Entity Key
- **Feature**: Validate Entity Key
- **What it does**: Validates if a string key matches a registered entity class.
- **Why I would use it**: Used internally by Custom Fields and Work Items to check targets.
- **Who uses it**: Custom Fields, Work Management.
- **Owning module**: Core (Infrastructure)
- **Workspace**: System Registry (Backend Only)
- **Navigation path**: Swagger API (Internal logic validation)
- **Exact route**: `/api/v1/entity-type-registry/validate`
- **Required permission**: None (authenticated)
- **Required feature pack**: System Base
- **Backend endpoint**: `GET /api/v1/entity-type-registry/validate?key=party.person`
- **Preconditions**: Valid token.
- **What I enter**: `key`: `"party.person"`
- **Expected API result**: `200 OK` returning `{ "isValid": true }`.
- **Negative permission test**: Call with `key: "invalid.key"` -> Returns `{ "isValid": false }`.
- **Automated tests**: `ValidateEntityTypeKeyQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "ValidateEntityTypeKey"`
- **Relevant commits**: `afc15103`
- **Known limitations**: Case sensitive check (kebab-case).
- **Troubleshooting**: Check spelling against registry list (Feature 7.1).

---

## 14. Custom Fields (2A-09)

### 14.1 CustomFields Data Flow
```mermaid
graph TD
    CFD["CustomField Definition (Tenant-scoped, EntityTypeKey, Key, ValueType)"] --> E["Entity (e.g. party.person)"]
    E -- "queries active fields" --> CFV["CustomFieldValue Form"]
    CFV --> Val["Validate by Type (Text/Number/Date/Select/Boolean)"]
```

Custom Fields allow tenants to add custom properties (metadata definitions) to core system records dynamically. Note: Managing definitions is fully implemented on the frontend in Wave 2A, but dynamic rendering and value binding within HRMS/Party entry forms is deferred/planned for downstream waves. Custom Field values are validated dynamically on the backend, but the frontend views do not bind them dynamically in Wave 2A.

### Feature Test Card 35 — Create Text Custom Field
- **Feature**: Create Text Custom Field
- **What it does**: Adds a custom text property definition to a specific entity type.
- **Why I would use it**: To add custom identifiers (e.g. Shirt Size) to Athlete profiles.
- **Who uses it**: Tenant Admins.
- **Owning module**: CustomFields
- **Workspace**: Custom Fields
- **Navigation path**: Sidebar -> Admin -> Custom Fields
- **Exact route**: `/custom-fields`
- **Exact page title**: Custom Fields
- **Required permission**: `custom-fields.create`
- **Required feature pack**: Customization Pack
- **Required quota**: Max 20 custom fields per tenant
- **Required seed**: `RoleAndAdminSeeder.cs`, Entity-Type registry seeded
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/custom-fields`
- **Database/module impact**: Writes to `CustomFieldDefinitions` table.
- **Preconditions**: Active session.
- **What I click**:
  1. Open Custom Fields page.
  2. Click "+ Add Custom Field" (top-right).
- **What I enter**:
  - **Entity Type Key**: `party.person` (Select from dropdown)
  - **Key**: `shirt_size`
  - **Label (EN)**: `Shirt Size`
  - **Label (AR)**: `مقاس القميص`
  - **Value Type**: `Text`
  - **Required**: Off
  - **Sort Order**: `10`
- **Expected UI result**: The new custom field is listed in the definitions table.
- **Expected API result**: `210 Created`.
- **Expected database effect**: Row added with TenantId scope.
- **Negative permission test**: Attempt to add duplicate key `shirt_size` for same entity type -> returns validation error "Key must be unique".
- **Cross-tenant test**: Fields added by Tenant A do not show up for Tenant B.
- **EN test**: Shows label "Shirt Size".
- **AR test**: Shows label "مقاس القميص".
- **RTL test**: Right-aligned input form layout.
- **Accessibility checks**: Form controls comply with keyboard tab targets.
- **Automated tests**: `CreateCustomFieldCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateCustomField"`
- **Relevant commits**: `bd6b858d`
- **Known limitations**: Key cannot contain special characters or spaces.
- **Troubleshooting**: If save fails, check if the entity type key is registered in registry.

### Feature Test Card 36 — Create Select Custom Field
- **Feature**: Create Select Custom Field
- **What it does**: Declares a custom field with pre-defined selection options.
- **Why I would use it**: To add custom options (e.g. Clearance Level) on staff profiles.
- **Who uses it**: HR Directors.
- **Owning module**: CustomFields
- **Workspace**: Custom Fields
- **Navigation path**: Sidebar -> Admin -> Custom Fields
- **Exact route**: `/custom-fields`
- **Exact page title**: Custom Fields
- **Required permission**: `custom-fields.create`
- **Required feature pack**: Customization Pack
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/custom-fields`
- **What I click**: Click "+ Add Custom Field".
- **What I enter**:
  - **Entity Type Key**: `hrms.staff-member`
  - **Key**: `clearance_level`
  - **Label (EN)**: `Security Clearance Level`
  - **Label (AR)**: `مستوى التصريح الأمني`
  - **Value Type**: `Select`
  - **Options (newline-separated)**:
    ```
    None
    Basic
    Enhanced
    Privileged
    ```
- **Expected UI result**: Select field added; options box visible in details view.
- **Expected API result**: `201 Created` with options serialized to JSON array.
- **Expected database effect**: Options stored in database column.
- **Negative permission test**: Call POST with empty options list -> "Options cannot be empty for Select type" validation.
- **Cross-tenant test**: Selected options are isolated within the tenant's data boundary.
- **EN test**: Dropdown renders "Basic", "Enhanced" correctly.
- **AR test**: Arabic labels render correctly.
- **RTL test**: Mirrored dropdown alignments.
- **Automated tests**: `CreateSelectCustomFieldTests`
- **Exact verification command**: `scripe test backend --filter "CreateCustomField"`
- **Relevant commits**: `bd6b858d`
- **Known limitations**: Max 20 options per dropdown field.
- **Troubleshooting**: Clear browser layout cache if options fail to render in picker.

### Feature Test Card 37 — Create Boolean Custom Field
- **Feature**: Create Boolean Custom Field
- **What it does**: Adds a custom toggle property.
- **Why I would use it**: To flag VIP status on customer profiles.
- **Who uses it**: Front Desk.
- **Owning module**: CustomFields
- **Workspace**: Custom Fields
- **Navigation path**: Sidebar -> Admin -> Custom Fields
- **Exact route**: `/custom-fields`
- **Required permission**: `custom-fields.create`
- **Required feature pack**: Customization Pack
- **What I enter**:
  - **Entity Type Key**: `party.person`
  - **Key**: `is_vip`
  - **Label (EN)**: `VIP Status`
  - **Label (AR)**: `حالة كبار الشخصيات`
  - **Value Type**: `Boolean`
- **Expected API result**: `201 Created`.
- **Expected database effect**: Row created.
- **Negative permission test**: User lacks `custom-fields.create` -> returns `403 Forbidden`.
- **Automated tests**: `CreateBooleanCustomFieldTests`
- **Exact verification command**: `scripe test backend --filter "CreateCustomField"`
- **Relevant commits**: `bd6b858d`

### Feature Test Card 38 — Create Number Custom Field
- **Feature**: Create Number Custom Field
- **What it does**: Adds a custom numeric field.
- **Why I would use it**: To track contracted hours on staff members.
- **Who uses it**: HR Directors.
- **Owning module**: CustomFields
- **Workspace**: Custom Fields
- **Navigation path**: Sidebar -> Admin -> Custom Fields
- **Exact route**: `/custom-fields`
- **Required permission**: `custom-fields.create`
- **Required feature pack**: Customization Pack
- **What I enter**:
  - **Entity Type Key**: `hrms.staff-member`
  - **Key**: `weekly_hours`
  - **Label (EN)**: `Weekly Hours`
  - **Label (AR)**: `ساعات العمل الأسبوعية`
  - **Value Type**: `Number`
- **Expected API result**: `201 Created`.
- **Negative permission test**: Entering non-numeric text in UI input -> validation blocks submission.
- **Automated tests**: `CreateNumberCustomFieldTests`
- **Exact verification command**: `scripe test backend --filter "CreateCustomField"`
- **Relevant commits**: `bd6b858d`

### Feature Test Card 39 — Create Date Custom Field
- **Feature**: Create Date Custom Field
- **What it does**: Adds a custom date property.
- **Why I would use it**: To capture last exam dates on athlete profiles.
- **Who uses it**: Academy Doctors.
- **Owning module**: CustomFields
- **Workspace**: Custom Fields
- **Navigation path**: Sidebar -> Admin -> Custom Fields
- **Exact route**: `/custom-fields`
- **Required permission**: `custom-fields.create`
- **Required feature pack**: Customization Pack
- **What I enter**:
  - **Entity Type Key**: `party.person`
  - **Key**: `medical_exam_date`
  - **Label (EN)**: `Last Medical Exam Date`
  - **Label (AR)**: `تاريخ آخر فحص طبي`
  - **Value Type**: `Date`
- **Expected API result**: `201 Created`.
- **Automated tests**: `CreateDateCustomFieldTests`
- **Exact verification command**: `scripe test backend --filter "CreateCustomField"`
- **Relevant commits**: `bd6b858d`

### Feature Test Card 40 — Deactivate Custom Field
- **Feature**: Deactivate Custom Field
- **What it does**: Deactivates a custom field, preventing it from rendering on future entity forms while preserving existing database values.
- **Why I would use it**: To deprecate fields that are no longer required without losing historical logs.
- **Who uses it**: Tenant Admins.
- **Owning module**: CustomFields
- **Workspace**: Custom Fields
- **Navigation path**: Sidebar -> Admin -> Custom Fields
- **Exact route**: `/custom-fields`
- **Exact page title**: Custom Fields
- **Required permission**: `custom-fields.update`
- **Required feature pack**: Customization Pack
- **Required seed**: Custom field definition created (Card 35)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `PUT /api/v1/custom-fields/{id}/deactivate`
- **Database/module impact**: Updates `IsActive` column in database.
- **Preconditions**: Field exists.
- **What I click**:
  1. Find target custom field (`shirt_size`) in list.
  2. Toggle "Is Active" switch to Off.
  3. Click "Save".
- **Expected UI result**: Active status changes to "Inactive" in table list.
- **Expected API result**: `200 OK` with updated status.
- **Expected database effect**: Row update completed.
- **Negative permission test**: Attempt to update another tenant's custom field definition -> `404 Not Found`.
- **Cross-tenant test**: Deactivation has zero effect on other tenants' schemas.
- **Automated tests**: `DeactivateCustomFieldCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "DeactivateCustomField"`
- **Relevant commits**: `bd6b858d`
- **Known limitations**: Cannot reactivate immediately if a duplicate key has been created.
- **Troubleshooting**: Clear workspace browser storage to verify changes.

---

## 15. Work Management (2A-10)

### 15.1 WorkItem Lifecycle State Machine
```mermaid
stateDiagram-v2
    [*] --> Todo: Create (Default status)
    Todo --> InProgress: Update status to In Progress
    InProgress --> Todo: Move back to Todo
    InProgress --> Blocked: Block task
    Blocked --> InProgress: Unblock task
    InProgress --> Done: Complete task (stamps CompletedAt)
    Todo --> Done: Complete task (stamps CompletedAt)
    Todo --> Cancelled: Cancel task
    InProgress --> Cancelled: Cancel task
    Done --> [*]: Terminal state
    Cancelled --> [*]: Terminal state
```

The Work Management module provides generic task scheduling capabilities, isolated by tenant boundaries.

### Feature Test Card 41 — Create Standalone Work Item
- **Feature**: Create Standalone Work Item
- **What it does**: Registers a generic task in the workspace.
- **Why I would use it**: To coordinate administrative tasks within the sports club.
- **Who uses it**: Team Leads, Operators.
- **Owning module**: WorkManagement
- **Workspace**: Work Management
- **Navigation path**: Sidebar -> Work Items
- **Exact route**: `/work-items`
- **Exact page title**: Work Items
- **Required permission**: `work-items.create`
- **Required feature pack**: Platform Core
- **Required quota**: None
- **Required seed**: `RoleAndAdminSeeder.cs`
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/work-management/work-items`
- **Database/module impact**: Writes to `WorkItems` table.
- **Preconditions**: Active session.
- **What I click**:
  1. Open Work Items workspace.
  2. Click "+ Add Work Item" button (top-right).
- **What I enter**:
  - **Title**: `Review Wave 2A implementation completeness`
  - **Description**: `Go through the Wave 2A ledger and verify exit gates`
  - **Status**: `To Do` (Select from dropdown)
  - **Priority**: `High` (Select from dropdown)
  - **Due Date**: (Select any future date)
  - **Owner Entity Type Key**: (leave blank for standalone)
- **Expected UI result**: Renders in the table with correct status and priority badges.
- **Expected API result**: `201 Created` with payload.
- **Expected database effect**: TenantId stamped automatically.
- **Negative permission test**: Missing title -> "Title is required" validation blocks submit.
- **Cross-tenant test**: Isolated per tenant context; Tenant B cannot see.
- **EN test**: Status badge: "To Do", Priority badge: "High".
- **AR test**: Status badge: "قيد الانتظار", Priority badge: "عالي".
- **RTL test**: Right-aligned table elements.
- **Accessibility checks**: Form keyboard focus indicators visible.
- **Automated tests**: `CreateWorkItemCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "CreateWorkItem"`
- **Relevant commits**: `05813c7e`, `38470c10`
- **Known limitations**: Due date must not be in the past.
- **Troubleshooting**: Check browser console for network connection logs.

### Feature Test Card 42 — Create Linked Work Item
- **Feature**: Create Linked Work Item
- **What it does**: Registers a task linked polymorphically to another entity (e.g. Party Person).
- **Why I would use it**: To schedule specific tasks related to an athlete profile (e.g., medical followup).
- **Who uses it**: Coaches, Registrars.
- **Owning module**: WorkManagement
- **Workspace**: Work Items
- **Navigation path**: Sidebar -> Work Items
- **Exact route**: `/work-items`
- **Exact page title**: Work Items
- **Required permission**: `work-items.create`
- **Required feature pack**: Platform Core
- **Required seed**: Target entity created (Card 13)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `POST /api/v1/work-management/work-items`
- **Database/module impact**: Writes to `WorkItems` table.
- **Preconditions**: Target entity GUID is known.
- **What I click**: Click "+ Add Work Item".
- **What I enter**:
  - **Title**: `Follow up on Ahmed Hassan's medical renewal`
  - **Description**: `Ensure new medical exam date is registered`
  - **Status**: `To Do`
  - **Priority**: `Normal`
  - **Owner Entity Type Key**: `party.person` (Select from dropdown, validated against registry)
  - **Owner Entity ID**: (Paste Ahmed Hassan's GUID)
- **Expected UI result**: The new item shows in the table and indicates the linked owner type.
- **Expected API result**: `201 Created` (returns the GUID).
- **Expected database effect**: Row added with `OwnerEntityTypeKey` and `OwnerEntityId` fields filled.
- **Negative permission test**: Put invalid `OwnerEntityTypeKey` like "made.up.key" -> Returns `400 Bad Request` with "Invalid entity type key".
- **Cross-tenant test**: Attempt to link to an entity owned by another tenant -> `400 Bad Request`.
- **EN test**: Shows entity name "Party Person".
- **AR test**: Shows entity name "أطراف الأفراد".
- **Automated tests**: `CreateLinkedWorkItemTests`
- **Exact verification command**: `scripe test backend --filter "CreateWorkItem"`
- **Relevant commits**: `05813c7e`
- **Known limitations**: Linked entity must exist.
- **Troubleshooting**: Ensure the target GUID is entered correctly.

### Feature Test Card 43 — Update Work Item Status
- **Feature**: Update Work Item Status
- **What it does**: Modifies the workflow state of a task.
- **Why I would use it**: To track task progression.
- **Who uses it**: Team Members, Coordinators.
- **Owning module**: WorkManagement
- **Workspace**: Work Items
- **Navigation path**: Sidebar -> Work Items -> Select Item -> Edit
- **Exact route**: `/work-items`
- **Exact page title**: Work Items
- **Required permission**: `work-items.update`
- **Required feature pack**: Platform Core
- **Required seed**: Work Item created (Card 41)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `PUT /api/v1/work-management/work-items/{id}`
- **Database/module impact**: Updates `WorkItems` row.
- **Preconditions**: Target item exists.
- **What I click**:
  1. Click target item in list.
  2. Click "Edit".
  3. Select Status = `In Progress`.
  4. Click "Save".
- **Expected UI result**: Status badge changes to blue `In Progress`.
- **Expected API result**: `200 OK` with updated JSON object.
- **Expected database effect**: Row updated with new status code.
- **Negative permission test**: Attempt to update another tenant's task -> `404 Not Found` or `403 Forbidden`.
- **Cross-tenant test**: Swapping tenant context denies write actions.
- **EN test**: Status badge: "In Progress".
- **AR test**: Status badge: "قيد التنفيذ".
- **RTL test**: Renders correctly on LTR/RTL page transition.
- **Automated tests**: `UpdateWorkItemStatusTests`
- **Exact verification command**: `scripe test backend --filter "UpdateWorkItem"`
- **Relevant commits**: `05813c7e`
- **Known limitations**: Cannot change status of deleted items.
- **Troubleshooting**: Confirm if user role possesses `work-items.update` permission.

### Feature Test Card 44 — Mark Work Item as Done
- **Feature**: Mark Work Item as Done
- **What it does**: Moves a task to a terminal Done state and stamps the `CompletedAt` timestamp automatically.
- **Why I would use it**: To archive completed tasks.
- **Who uses it**: All Staff.
- **Owning module**: WorkManagement
- **Workspace**: Work Items
- **Navigation path**: Sidebar -> Work Items -> Edit
- **Exact route**: `/work-items`
- **Required permission**: `work-items.update`
- **Required feature pack**: Platform Core
- **Backend endpoint**: `PUT /api/v1/work-management/work-items/{id}`
- **What I enter**: Update Status to `Done` and Save.
- **Expected UI result**: Status badge turns green `Done`.
- **Expected API result**: Returns updated record containing `"completedAt": "2026-07-15T..."`.
- **Expected database effect**: Row updated with current UTC timestamp in `CompletedAt` column.
- **Automated tests**: `MarkWorkItemAsDoneTests`
- **Exact verification command**: `scripe test backend --filter "UpdateWorkItem"`
- **Relevant commits**: `05813c7e`

### Feature Test Card 45 — Delete Work Item
- **Feature**: Delete Work Item
- **What it does**: Performs a soft-delete on the work item.
- **Why I would use it**: To clean up incorrect or obsolete tasks.
- **Who uses it**: Team Leads.
- **Owning module**: WorkManagement
- **Workspace**: Work Items
- **Navigation path**: Sidebar -> Work Items -> Delete
- **Exact route**: `/work-items`
- **Required permission**: `work-items.delete`
- **Required feature pack**: Platform Core
- **Backend endpoint**: `DELETE /api/v1/work-management/work-items/{id}`
- **Database/module impact**: Sets `IsDeleted = true` and updates `DeletedAt`.
- **What I click**: Click "Delete" -> Confirm.
- **Expected UI result**: Item disappears from list.
- **Expected database effect**: Soft-deleted row (global query filter active).
- **Negative permission test**: Non-admin attempts deletion -> `403 Forbidden`.
- **Cross-tenant test**: Cannot target another tenant's task for deletion.
- **Automated tests**: `DeleteWorkItemCommandHandlerTests`
- **Exact verification command**: `scripe test backend --filter "DeleteWorkItem"`
- **Relevant commits**: `05813c7e`

### Feature Test Card 46 — Search & Filter Work Items
- **Feature**: Search & Filter Work Items
- **What it does**: Filters task lists based on search query, priority, or status in real-time.
- **Why I would use it**: To locate high-priority tasks.
- **Who uses it**: All Staff.
- **Owning module**: WorkManagement
- **Workspace**: Work Items
- **Navigation path**: Sidebar -> Work Items -> Search bar
- **Exact route**: `/work-items`
- **Required permission**: `work-items.view`
- **Required feature pack**: Platform Core
- **Backend endpoint**: `GET /api/v1/work-management/work-items?status=Todo&priority=High`
- **What I enter**: Input search term or toggle status filters in the UI.
- **Expected UI result**: Table list filters instantly.
- **Expected database effect**: Queries the DB with active indices.
- **Automated tests**: `GetWorkItemsQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetWorkItems"`
- **Relevant commits**: `05813c7e`

---

## 16. Analytics Event Foundation (2A-11)

### 16.1 Analytics Event Stream Flow
```mermaid
flowchart TD
    Client["Producing Modules (2B+)"] -- "call IAnalyticsRecorder.RecordEventAsync" --> Rec["Analytics Recorder"]
    Rec -- "1. Validate Event" --> Val["EntityType Registry"]
    Rec -- "2. Check Idempotency" --> Idemp["Idempotency Key Check"]
    Rec -- "3. Append Event" --> AE["Store AnalyticsEvent"]
    Rec -- "4. Fold Daily Metric" --> ADM["Update AnalyticsDailyMetric"]
    AE & ADM --> Db["UnitOfWork Commit (Single Transaction)"]
```

The Analytics Event Foundation acts as a read-only logging engine. Events are recorded internally in-process by other modules and projected into daily aggregates.

### Feature Test Card 47 — View Analytics Event Stream
- **Feature**: View Analytics Event Stream
- **What it does**: Displays the raw timeline of metrics events recorded across all tenant subsystems.
- **Why I would use it**: To inspect operational activity logs and system events.
- **Who uses it**: System Operators.
- **Owning module**: Analytics
- **Workspace**: Monitoring -> Analytics -> Event Stream
- **Navigation path**: Sidebar -> Monitoring -> Analytics -> Event Stream
- **Exact route**: `/analytics/events`
- **Exact page title**: Analytics Event Stream
- **Required permission**: `analytics-events.view` (Single read-only permission)
- **Required feature pack**: Analytics Pack
- **Required quota**: None
- **Required seed**: None (Events are recorded dynamically at runtime)
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/analytics/events`
- **Database/module impact**: Reads `AnalyticsEvents` table.
- **Preconditions**: Active session.
- **What I click**:
  1. Click "Monitoring" workspace.
  2. Select "Analytics" -> "Event Stream".
- **Expected UI result**: Under a fresh database, shows a clean empty state card with explanation details. After events are recorded, renders a table of events with columns: Name, Module, Occurred At, Subject, and Value.
- **Expected API result**: `200 OK` returning `{ "items": [], "totalCount": 0 }` (when empty).
- **Expected database effect**: None.
- **Negative permission test**: Access without `analytics-events.view` -> Renders "Access Denied" page.
- **Cross-tenant test**: Event streams are partitioned; users can never view other tenants' events.
- **EN test**: Explanatory text and tables rendered in English.
- **AR test**: Arabic labels render correctly in RTL direction.
- **RTL test**: mirrors comparison logs.
- **Accessibility checks**: Renders clean tables with focusable controls.
- **Automated tests**: `GetAnalyticsEventsQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetAnalyticsEvents"`
- **Relevant commits**: `2b178998`, `51bc267`
- **Known limitations**: Events are append-only; no creation or deletion endpoints exist.
- **Troubleshooting**: If page returns 404, check host module wiring logs.

### Feature Test Card 48 — Verify Daily Metrics Aggregates
- **Feature**: Verify Daily Metrics Aggregates
- **What it does**: Renders daily aggregates (count and sums) of metrics events.
- **Why I would use it**: To calculate daily counts (e.g. check-in totals) without querying raw tables.
- **Who uses it**: Management.
- **Owning module**: Analytics
- **Workspace**: Monitoring -> Analytics
- **Navigation path**: Swagger API
- **Exact route**: `/api/v1/analytics/daily-metrics`
- **Required permission**: `analytics-events.view`
- **Required feature pack**: Analytics Pack
- **Development account**: `superadmin` / `P@ssw0rd`
- **Backend endpoint**: `GET /api/v1/analytics/daily-metrics`
- **Database/module impact**: Queries `AnalyticsDailyMetrics` table.
- **Preconditions**: Ranged queries (from/to dates provided).
- **What I enter**:
  - `eventName`: `"test.event"`
  - `from`: `"2026-01-01"`
  - `to`: `"2026-12-31"`
- **Expected API result**: `200 OK` returning ranged metrics list.
- **Negative permission test**: Query with invalid dates -> Returns validation error `400 Bad Request`.
- **Automated tests**: `GetDailyMetricsQueryHandlerTests`
- **Exact verification command**: `scripe test backend --filter "GetDailyMetrics"`
- **Relevant commits**: `a4b3e19c`

### Feature Test Card 49 — Run Analytics Backend Test Suite
- **Feature**: Run Analytics Backend Test Suite
- **What it does**: Executes unit tests checking idempotency, projections, and cleanup routines.
- **Why I would use it**: To verify the event recorder logic without running UI.
- **Who uses it**: Developers.
- **Owning module**: Analytics
- **Workspace**: Developer Terminal
- **Required seed**: None
- **Backend endpoint**: None
- **Preconditions**: Developer terminal open.
- **What I enter**:
  ```bash
  scripe test backend --filter Analytics
  ```
- **Expected UI result**: Console logs 9 passing tests.
- **Expected database effect**: Temporary test execution database created and dropped.
- **Automated tests**: `Analytics.Application.Tests`
- **Exact verification command**: `scripe test backend --filter Analytics`
- **Relevant commits**: `a4b3e19c`

---

## 17. Permission Testing

All endpoints are locked down with server-side authorization guards.

### 17.1 Permission Verification Pipeline
```mermaid
graph TD
    PS["Permission Seeder (syncs all definitions to DB)"] --> EP["Endpoint Authorization (Controller guards)"]
    EP --> MC["Menu/Navigation Generator"]
    MC --> FE["Frontend Constant Routing Check"]
    FE --> UI["User Interface Render Control (PermissionGate)"]
```

### Reproducible Step-by-Step Permission Test
1. Log in to the application as a `superadmin`.
2. Navigate to Roles page (`/roles`) and select the Role assigned to a test user.
3. Locate the permission check box for the HRMS Staff Members resource: `staff-members.create` and uncheck it. Click "Save".
4. Log out and log back in as that test user.
5. Navigate to the Staff Management workspace (`/hrms/staff-members`).
6. **Verify the UI result**: The "+ Add Staff Member" button is no longer visible.
7. Open browser console and execute a POST request manually:
   ```javascript
   fetch('/api/v1/hrms/staff-members', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } })
   ```
8. **Verify the API result**: The endpoint returns `403 Forbidden` with a structured error payload.

---

## 18. Cross-Tenant Isolation Testing

All queries and commands run under strict database context isolation.

### 18.1 Tenant Isolation Boundary Check
```mermaid
graph TD
    Req["HTTP Request (with JWT)"] --> Auth["Parse CurrentUser Claims"]
    Auth --> Scope["TenantId Scope Context Filter"]
    Scope --> EF["EF Core Global Query Filter (Where e.TenantId == CurrentUser.TenantId)"]
    EF --> DB["Only Tenant Data Retrieved"]
```

### Reproducible Tenant-Isolation Test
1. Identify two development tenants:
   - Tenant A: `tenant-a-guid` (Client: Admin A)
   - Tenant B: `tenant-b-guid` (Client: Admin B)
2. Log in as **Admin A**.
3. Create a new Work Item with the title: `Secret Task for Tenant A`.
4. Capture the generated GUID of the created task (e.g. `task-guid-999`).
5. Log out and log back in as **Admin B**.
6. Navigate to `/work-items`. Confirm that the task `Secret Task for Tenant A` is NOT visible in the table.
7. In browser DevTools Network console or Postman, execute a GET request:
   ```
   GET /api/v1/work-management/work-items/task-guid-999
   Authorization: Bearer <Admin-B-JWT>
   ```
8. **Verify the result**: The system returns `404 Not Found` or `403 Forbidden`. The query filter blocks cross-tenant GUID lookup.

---

## 19. EN / AR / RTL Testing

Switching interface language performs complete semantic UI mirroring:

```mermaid
graph TD
    Start["Boot App & Seed"] --> Login["Log in (superadmin)"]
    Login --> Nav["Verify Side Nav & Workspace"]
    Nav --> CustomFields["Add & Test CustomField"]
    CustomFields --> WorkItems["Add & Test WorkItem"]
    WorkItems --> Analytics["Check Analytics Stream"]
    Analytics --> SwitchTenant["Switch Tenant & Test Isolation"]
    SwitchTenant --> LangSwitch["Switch Arabic & RTL"]
    LangSwitch --> Finish["Pass Smoke Test"]
```

### Step-by-Step RTL mirror test
1. Log in to the application dashboard.
2. Select the Language flag in the top right navbar. Choose "العربية".
3. **Verify UI Direction**: The navigation sidebar slides to the right side of the screen; the main dashboard area mirrors to the left.
4. Open the Staff Management workspace. Verify that the title shows "إدارة الموارد البشرية".
5. Open the custom field creation form.
6. Verify that input fields are aligned to the right, and the labels are positioned above them on the right side.
7. Renders Arabic characters natively in UTF-8.

---

## 20. Seeder and Development Data

Seeding provides a reliable developer environment:
- **Default Account**: `superadmin` / `P@ssw0rd`
- **Eager Loaded Seeds**: Regulations (GDPR profile), 8 core Consent Purposes, Edition categories, Subscription Plans.
- To re-run database seeders:
  ```bash
  scripe db seed
  ```

---

## 21. Database Provider Verification

SCRIPE features migration compatibility for SqlServer, PostgreSql, and Oracle.

```mermaid
graph LR
    CLI["scripe db add-migration"] --> Sql["SqlServer Migration"]
    CLI --> Pg["PostgreSql Migration"]
    CLI --> Ora["Oracle Migration"]
    Sql --> SqlDB["SqlServer DB"]
    Pg --> PgDB["PostgreSql DB"]
    Ora --> OraDB["Oracle DB"]
```

Verify migration status via CLI:
```bash
scripe db status --all
```
All entries must display `Applied` for all three database engines.

---

## 22. API and Browser Network Verification

Use browser Developer Tools to audit API network traffic:
1. Open DevTools (F12) -> Network tab.
2. Filter by `Fetch/XHR`.
3. Perform a Save action in Work Items.
4. Locate the `POST /api/v1/work-management/work-items` request.
5. Verify response payload contains:
   - status code `201 Created`
   - valid `id` payload (GUID)
   - `tenantId` is NOT exposed or writable (stamped server-side).

---

## 23. Troubleshooting

### 1. Endpoint returns 401 Unauthorized
- **Cause**: JWT token has expired or `Authorization` header is missing.
- **Fix**: Log out and log back in to renew session cookie.

### 2. DB Seed command crashes on boot (Duplicate Mapping Rule)
- **Cause**: Manual `IObjectMappingRule` registrations in DI layers.
- **Fix**: Ensure mapping rules are auto-discovered. Checked and fixed in f817e7a6.

### 3. Analytics Event Stream returns 404
- **Cause**: Module not wired in `ModuleRegistration.cs`.
- **Fix**: Check startup log to confirm `Module registered: Analytics` is present.

---

## 24. 30–60 Minute Founder Smoke Test

Run this smoke test sequence to verify deployment stability:
1. **Boot**: Run `scripe dev all`. Ensure both servers load without errors.
2. **Login**: Go to `http://localhost:3000/login`. Login with `superadmin` / `P@ssw0rd`.
3. **Workspace Check**: Select "Staff Management" in sidebar. Verify lists load.
4. **Create Custom Field**:
   - Navigate to `/custom-fields` -> Add Custom Field.
   - Key: `shirt_size`, Label: `Shirt Size`, Type: `Text`, Entity: `party.person`.
   - Save. Verify field appears in list.
5. **Create Party Person**:
   - Go to `/party-kernel/party-people` -> Add Person.
   - Name: `Ahmed Hassan`.
   - Save. Verify person appears.
6. **Task Creation**:
   - Go to `/work-items` -> Add Work Item.
   - Title: `Verify onboarding forms`.
   - Link: `party.person` -> select Ahmed Hassan's ID.
   - Save. Move status to "In Progress", then "Done".
7. **Analytics**:
   - Go to `/analytics/events`. Verify stream view renders without throwing errors.
8. **Tenant Switch**:
   - Open top right switcher. Swap tenant context.
   - Navigate back to `/work-items`. Verify the task created in step 6 is NOT visible (Isolation Pass).
9. **RTL**:
   - Toggle language switcher to Arabic.
   - Verify layout mirrors right-to-left.

---

## 25. Complete Deep Manual Test Plan

To test the entire suite, execute checks in this logical dependency order:

```mermaid
graph LR
    T1["Identity Context"] --> T2["Entitlements Dashboard"]
    T2 --> T3["Compliance Purposes"]
    T3 --> T4["Organization Structure"]
    T4 --> T5["Party Kernel Entities"]
    T5 --> T6["HRMS Staff Setup"]
    T6 --> T7["CustomFields Def"]
    T7 --> T8["WorkItems Creation"]
    T8 --> T9["Analytics Streams"]
```

Run test cards 1 to 49 sequentially, validating:
1. Auth and memberships.
2. Quota gates.
3. Safeguarding purposes.
4. Legal structure.
5. Person records.
6. Availability grids.
7. Custom fields schemas.
8. Task state machine transitions.
9. Append-only metrics logs.

---

## 26. Capability / Route / Permission / Seeder Matrix

| Feature | Backend Permission | Route | Menu Label (EN/AR) | Seeder Source | Quota Guard |
|---|---|---|---|---|---|
| Identity Actor | None | `/profile` | Profile / الملف الشخصي | System default | None |
| Memberships | `identity_context.switch` | `/profile` | Memberships | System default | None |
| Tenant Switch | `identity_context.switch` | `/profile` | Switch | System default | None |
| Scope Grants | `identity_context.scopes_view` | `/profile` | Scopes | System default | None |
| Device Reg | `identity_context.devices_manage` | `/profile` | Devices | System default | MaxDevices |
| Org Units | `legal-entities.view` | `/organization-core` | Organization | System default | MaxLegalEntities |
| Party People | `party-people.view` | `/party-kernel/party-people` | Party People / الأفراد | `DevSeeder.cs` | None |
| Staff Profile | `staff-members.view` | `/hrms/staff-members` | Staff Members / الموظفون | `DevSeeder.cs` | MaxStaffMembers |
| Custom Fields | `custom-fields.view` | `/custom-fields` | Custom Fields / الحقول المخصصة | System default | MaxCustomFields |
| Work Items | `work-items.view` | `/work-items` | Work Items / مهام العمل | Operational | None |
| Event Stream | `analytics-events.view` | `/analytics/events` | Event Stream / تدفق الأحداث | Operational | None |

---

## 27. Known Limitations and Deferred Scope

1. **Flutter Coach App**: Excluded from Wave 2A scope. No workspace files or packages exist. Deferred to Wave 2D.
2. **Organization Core UI**: Backend entities are fully complete and migrated; frontend management pages are deferred to Wave 2B.
3. **Analytics Events CRUD**: Handled as an internal log registry. Mutation APIs are purposefully omitted for audit consistency.

---
*End of Wave 2A Manual Testing Guide*
