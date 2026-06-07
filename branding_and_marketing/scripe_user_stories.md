# SCRIPE — The Complete User Story

> **The definitive, exhaustive guide for every user of the SCRIPE platform.**
> This document covers every scenario, every workflow, every button, every screen — from the moment a user first visits the platform to the most advanced enterprise operations.

---

## Table of Contents

1. [Platform Overview — What Users See](#1-platform-overview)
2. [User Roles & Access Levels](#2-user-roles--access-levels)
3. [Self-Service Signup — New Tenant Journey](#3-self-service-signup)
4. [Login & Authentication — Every Method](#4-login--authentication)
5. [Dashboard — Command Center](#5-dashboard)
6. [Admin Management](#6-admin-management)
7. [Role & Permission Management](#7-role--permission-management)
8. [User Group Management](#8-user-group-management)
9. [User Management (End Users)](#9-user-management)
10. [Tenant Management (Multi-Tenancy)](#10-tenant-management)
11. [Edition & Feature Management](#11-edition--feature-management)
12. [Subscription Management](#12-subscription-management)
13. [Billing, Invoicing & Payments](#13-billing-invoicing--payments)
14. [Payment Gateway Setup](#14-payment-gateway-setup)
15. [Tenant Plans — Reseller Subscriptions](#15-tenant-plans)
16. [User Subscriptions](#16-user-subscriptions)
17. [Commission & Revenue Sharing](#17-commission--revenue-sharing)
18. [Analytics & Reporting](#18-analytics--reporting)
19. [Promotions & Discounts](#19-promotions--discounts)
20. [Customization & Branding](#20-customization--branding)
21. [Theme Marketplace](#21-theme-marketplace)
22. [Menu Configuration](#22-menu-configuration)
23. [System Settings & Configuration](#23-system-settings)
24. [Identity Providers (SSO)](#24-identity-providers)
25. [OAuth Applications](#25-oauth-applications)
26. [Communication — Emails, Notifications, Webhooks](#26-communication)
27. [Compliance & Data Governance (GDPR)](#27-compliance--data-governance)
28. [Plugin System](#28-plugin-system)
29. [Marketplace — App Store](#29-marketplace)
30. [Audit Trail & Monitoring](#30-audit-trail--monitoring)
31. [Security Center](#31-security-center)
32. [Recycle Bin](#32-recycle-bin)
33. [Profile & Account Settings](#33-profile--account-settings)
34. [Documentation Portal](#34-documentation-portal)
35. [Workspaces](#35-workspaces)
36. [Media & File Management](#36-media--file-management)
37. [Mock Demo Modules](#37-mock-demo-modules)

---

## 1. Platform Overview

SCRIPE is a **multi-tenant SaaS management platform** that allows organizations to:
- Manage their team (admins, users, roles, permissions)
- Create and manage sub-organizations (tenants) in a hierarchy
- Sell subscriptions with flexible billing (editions, plans, trials, promotions)
- Customize their branding (login pages, dashboards, menus, themes)
- Extend functionality with plugins and a marketplace
- Stay compliant with data regulations (GDPR, CCPA, HIPAA)
- Monitor everything through dashboards, analytics, and audit trails

### Who Uses SCRIPE?

| User Type | Description | What They Do |
|---|---|---|
| **Platform Owner** | The organization that deploys SCRIPE | Manages the entire platform, all tenants, editions, billing |
| **Platform Admin (Super Admin)** | System-level administrator with no tenant | Full access to everything — creates tenants, manages system settings |
| **Tenant Admin** | Administrator of a specific tenant/organization | Manages their organization's admins, roles, users, branding, subscriptions |
| **Sub-Tenant Admin** | Administrator of a child tenant | Manages their sub-organization (permissions scoped by parent) |
| **End User** | Regular user of a tenant's application | Logs in, uses features, manages their profile |
| **Developer** | Plugin/app developer | Creates plugins, submits to marketplace, manages payouts |

---

## 2. User Roles & Access Levels

### Platform Hierarchy

```
Platform Owner (System Level)
├── Super Admin (no tenant — sees everything)
├── Tenant A (Organization)
│   ├── Tenant Admin A1 (Super Admin of Tenant A)
│   ├── Tenant Admin A2 (Custom role)
│   ├── Users of Tenant A
│   └── Sub-Tenant A-1 (Child Organization)
│       ├── Sub-Tenant Admin
│       └── Users of Sub-Tenant A-1
├── Tenant B (Organization)
│   ├── Tenant Admin B1
│   └── Users of Tenant B
└── ...
```

### Permission System

Permissions follow the pattern: `{category}.{action}`

**Identity Permissions:**
- `admins.view` — View admin list
- `admins.create` — Create new admins
- `admins.update` — Update admin details
- `admins.delete` — Delete admins (soft delete)
- `admins.assign_roles` — Assign/remove roles from admins
- `admins.reset_password` — Reset other admins' passwords
- `admins.impersonate` — Login as another admin
- `admins.transfer` — Transfer admin to another tenant
- `roles.view` — View roles
- `roles.create` / `roles.update` / `roles.delete` — Manage roles
- `roles.manage_permissions` — Assign permissions to roles
- `users.view` / `users.create` / `users.update` / `users.delete` — Manage end users
- `user_groups.view` / `user_groups.create` / `user_groups.update` / `user_groups.delete`
- `permissions.view` — View all permissions
- `identity_providers.view` / `identity_providers.create` / `identity_providers.update` / `identity_providers.delete`
- `oauth_apps.view` / `oauth_apps.create` / `oauth_apps.update` / `oauth_apps.delete`

**Tenant Permissions:**
- `tenants.view` — View tenant list
- `tenants.view_details` — View tenant detail page
- `tenants.view_subTenants` — View sub-tenants
- `tenants.view_admins` — View tenant's admins
- `tenants.view_roles` — View tenant's roles
- `tenants.create` — Create new tenants
- `tenants.update` — Update tenant details and settings
- `tenants.delete` — Delete tenants
- `tenants.cascade_delete` — Delete tenant with all children
- `tenants.drill_down` — Navigate into tenant context

**Dashboard & System Permissions:**
- `dashboard.view` — Access dashboard
- `security.view` — View security events
- `audit.view` — View audit logs
- `menus.view` / `menus.create` / `menus.update` / `menus.delete` — Menu management
- `workspaces.view` / `workspaces.create` / `workspaces.update` / `workspaces.delete`
- `recycle_bin.view` / `recycle_bin.restore` / `recycle_bin.purge`
- `settings.view` / `settings.update` — System settings

**Entitlement Permissions:**
- `editions.view` / `editions.create` / `editions.update` / `editions.delete`
- `features.view` / `features.create` / `features.update` / `features.delete`
- `subscriptions.view` / `subscriptions.create` / `subscriptions.update` / `subscriptions.cancel`
- `tenant_plans.view` / `tenant_plans.create` / `tenant_plans.update` / `tenant_plans.delete`
- `user_subscriptions.view` / `user_subscriptions.create` / `user_subscriptions.cancel`
- `billing.view` / `billing.manage`
- `payment_gateways.view` / `payment_gateways.configure`
- `analytics.view` / `analytics.export`
- `commissions.view` / `commissions.manage`
- `promotions.view` / `promotions.create` / `promotions.update` / `promotions.delete`
- `stripe_connect.view` / `stripe_connect.manage`
- `invoices.view` / `invoices.manage`

**Compliance Permissions:**
- `compliance_dashboard.view`
- `consent_purposes.view` / `consent_purposes.create` / `consent_purposes.update` / `consent_purposes.delete`
- `consent_records.view` / `consent_records.manage`
- `data_inventory.view` / `data_inventory.create` / `data_inventory.update` / `data_inventory.delete`
- `dsr.view` / `dsr.create` / `dsr.process` / `dsr.complete`
- `regulations.view` / `regulations.create` / `regulations.update` / `regulations.delete`
- `retention_policies.view` / `retention_policies.create` / `retention_policies.update` / `retention_policies.execute`
- `compliance_reports.view` / `compliance_reports.generate`

**Plugin Permissions:**
- `plugins.view` / `plugins.install` / `plugins.uninstall` / `plugins.configure`
- `plugin_catalog.view` / `plugin_catalog.manage`

**Marketplace Permissions:**
- `marketplace.view` / `marketplace.manage`
- `app_listings.view` / `app_listings.create` / `app_listings.update`
- `app_reviews.view` / `app_reviews.moderate`
- `app_submissions.view` / `app_submissions.review`
- `developers.view` / `developers.manage`

**Communication Permissions:**
- `emails.view` / `emails.send`
- `message_templates.view` / `message_templates.create` / `message_templates.update` / `message_templates.delete`
- `notifications.view` / `notifications.send` / `notifications.manage`
- `webhooks.view` / `webhooks.create` / `webhooks.update` / `webhooks.delete`

**Customization Permissions:**
- `branding.view` / `branding.update`
- `themes.view` / `themes.create` / `themes.purchase`
- `menus.view` / `menus.create` / `menus.update` / `menus.delete`

---

## 3. Self-Service Signup — New Tenant Journey

### Step 1: Visit the Platform
A prospective customer visits the SCRIPE-powered platform and sees the pricing/edition page.

### Step 2: Choose a Plan
The customer views available editions (plans) displayed with:
- Plan name and description
- Feature comparison table
- Monthly and annual pricing in multiple currencies
- Any active promotions or discounts
- Trial availability

### Step 3: Enter Email & Verify
- Customer enters their email address
- System sends a 6-digit OTP verification code
- Customer enters the code to verify ownership
- System issues a signed verification token (valid for 15 minutes)

### Step 4: Choose a Subdomain
- Customer picks their workspace subdomain (e.g., `mycompany.scripe.org`)
- Real-time availability check as they type
- System validates subdomain format (alphanumeric, 3-30 chars)

### Step 5: Complete Registration
Customer fills in:
- Full name
- Username
- Password (meets tenant password policy)
- Workspace name
- Region (for data residency)
- Default locale
- Timezone
- Accept terms of service
- Optional: marketing opt-in
- Optional: promo code

### Step 6: Account Created
- Tenant is created with auto-generated code
- Admin account is created
- Subscription is activated (trial or paid based on edition)
- JWT tokens are issued
- Customer is redirected to their dashboard
- Welcome email is sent with account details

---

## 4. Login & Authentication — Every Method

### 4.1 Password Login (Admins)

**Scenario: Admin logs into their workspace**

1. Admin visits the login page
2. Enters their email address
3. System discovers all workspaces associated with that email (multi-tenant)
4. If multiple workspaces: workspace picker appears showing names and codes
5. Admin selects their workspace
6. Enters password
7. System validates credentials against that tenant's admin table
8. If 2FA is enabled: redirected to 2FA verification
9. If successful: JWT access token + refresh token (httpOnly cookie) issued
10. Admin lands on their dashboard

**Login Edge Cases:**
- **Wrong password**: "Invalid credentials" (never reveals if email exists)
- **Account locked**: Shows lockout message with remaining minutes
- **Account inactive**: "Account is deactivated. Contact your administrator."
- **First login / Must change password**: Redirected to password change screen
- **Rate limited**: 10 attempts per 5 minutes — then blocked with retry timer

### 4.2 User Login (End Users)

**Scenario: End user logs into their tenant's application**

1. User visits the tenant's login page (custom-branded)
2. Enters username/email + password
3. System validates against that tenant's user table
4. If 2FA is enabled: 2FA verification step
5. JWT issued with user-scoped claims
6. User accesses tenant features

### 4.3 Two-Factor Authentication (2FA)

**Enabling 2FA:**
1. Admin/user goes to Profile → Security
2. Clicks "Enable 2FA"
3. System generates QR code for authenticator app (Google Authenticator, Authy, etc.)
4. System generates 10 backup codes (single-use, for recovery)
5. User scans QR code with authenticator app
6. Enters the 6-digit code from the app to confirm setup
7. 2FA is now active

**Using 2FA During Login:**
1. After entering correct password, a 2FA challenge appears
2. User enters 6-digit code from authenticator app
3. Or uses a backup code (consumed after use)
4. If valid: full JWT issued

**Disabling 2FA:**
1. User goes to Profile → Security
2. Clicks "Disable 2FA"
3. Enters current password for confirmation
4. 2FA is removed

**Regenerating Backup Codes:**
1. User requests backup code regeneration
2. Enters current 2FA code to verify identity
3. New set of 10 codes is generated (old codes invalidated)

### 4.4 WebAuthn/FIDO2 Passkey Login

**Registering a Passkey:**
1. Authenticated admin goes to Profile → Security → Passkeys
2. Clicks "Add Passkey"
3. Enters device name (e.g., "MacBook Pro Touch ID")
4. Browser prompts for biometric verification (fingerprint, face, or security key)
5. Attestation response is sent to backend
6. Passkey is stored and linked to admin account

**Logging in with Passkey:**
1. Admin visits login page
2. Enters email/username (optional — can be discoverable)
3. Clicks "Sign in with Passkey"
4. Browser prompts for biometric verification
5. Assertion response is verified by backend
6. JWT issued — no password, no 2FA needed (passkey is AAL2+)

**Managing Passkeys:**
- List all registered passkeys (device name, created date, last used)
- Rename a passkey
- Remove a passkey

### 4.5 QR Code Cross-Device Login

**Scenario: Admin wants to login on desktop using their phone**

1. Desktop: Admin clicks "Sign in with QR code" on login page
2. Desktop: System creates a QR session (5-minute expiry) and displays QR code
3. Desktop: Page auto-polls for session status every 2 seconds
4. Mobile: Admin opens already-authenticated app and scans QR code
5. Mobile: App sends approval request with session token
6. Backend: Issues JWT for the desktop session
7. Desktop: Polling detects "approved" status, receives tokens
8. Desktop: Admin is now logged in

**Alternative:** Admin can reject the QR session from mobile if they didn't initiate it.

### 4.6 Magic Link Login

**Scenario: Passwordless email-based sign-in**

1. Admin clicks "Sign in with Magic Link" on login page
2. Enters email address
3. System sends email with a unique, time-limited (10 min) link
4. Admin clicks the link in their email
5. System validates the token hash
6. JWT issued — admin is logged in
7. Refresh token set as httpOnly cookie

**Security:** Rate limited to 3 requests per 15 minutes per email. Always returns 200 (enumeration-safe — never reveals if email exists).

### 4.7 Phone OTP Login

**Scenario: SMS-based sign-in**

1. User enters their phone number
2. System sends SMS with 6-digit OTP code
3. User enters the code
4. System validates and issues JWT

### 4.8 OAuth/OIDC SSO Login

**Scenario: Login via external identity provider (Google, Microsoft, Okta, etc.)**

1. Admin clicks "Sign in with Google" (or configured provider)
2. Redirected to provider's consent screen
3. Grants permission
4. Provider redirects back with authorization code
5. Backend exchanges code for tokens
6. User info is matched to existing admin account (or auto-provisioned)
7. JWT issued

### 4.9 SAML 2.0 SSO Login

**Scenario: Enterprise SSO via ADFS, Okta, OneLogin, etc.**

1. Admin accesses the tenant's login page
2. Clicks "Sign in with SSO"
3. Redirected to enterprise IdP
4. Authenticates with corporate credentials
5. SAML assertion sent to SCRIPE SP
6. Assertion validated, user matched/provisioned
7. JWT issued

### 4.10 External Login Login (Google, Facebook, Apple, Microsoft)

**Scenario: End user logs in via social provider**

1. User clicks provider button on tenant's login page
2. Provider token is sent to backend
3. Backend validates token with provider
4. User matched to existing account or auto-registered
5. JWT issued

---

## 5. Dashboard — Command Center

### Overview Dashboard

When an admin logs in, they see a comprehensive dashboard with:

**KPI Summary Cards:**
- Total Admins (active count)
- Total Users (active count)
- Total Tenants (with hierarchy count)
- Total Roles (active count)
- Login success count (last 30 days)
- Login failed count (last 30 days)

**Login Activity Chart:**
- Line/bar chart showing successful vs failed logins per day
- Configurable time range (7, 30, 90, 365 days)

**Recent Changes Feed:**
- Real-time feed of entity changes (creates, updates, deletes)
- Shows who changed what, when
- Clickable to navigate to the entity

**Event Type Distribution:**
- Pie chart showing distribution of events (logins, creates, updates, deletes)
- Configurable time range

**Security Events Summary:**
- Failed login count
- Account lockout count
- Access denied count
- Rate limit exceeded count

**Top Blocked IPs:**
- Table of IPs with most failed login attempts
- IP address, fail count, last attempt time

**Subscription Analytics (if Entitlements module is active):**
- MRR (Monthly Recurring Revenue)
- ARR (Annual Recurring Revenue)
- Total active subscriptions
- Churn rate
- Revenue breakdown by edition
- Trial conversion rate

### Dashboard Exports

All dashboard data can be exported:
- **Format options:** CSV, Excel, PDF
- **Three export categories:**
  - Overview (KPIs + recent changes)
  - Analytics (tenant metrics, login trends, distributions)
  - Security (threats, failed logins, blocked IPs)
- Date range filtering available

---

## 6. Admin Management

### Viewing Admins

**Scenario: Super Admin views all admins across the platform**

1. Navigate to Identity → Admins
2. See paginated table with columns:
   - Row number
   - Avatar
   - Name (first + last)
   - Username
   - Email
   - Phone number
   - Roles (badges)
   - Tenant (if scoped)
   - Status (active/inactive toggle)
   - Created date
   - Actions (view, edit, delete, impersonate)
3. Search by name, email, or username
4. Filter by active/inactive status
5. Sort by any column

**Scenario: Tenant Admin views their own tenant's admins**

1. Same view but automatically scoped to their tenant
2. Can only see admins within their organization
3. Uses "My Tenant Admins" endpoint

**Scenario: Viewing admins of a specific tenant (drill-down)**

1. Navigate to Tenants → select a tenant → Admins tab
2. See all admins belonging to that specific tenant

### Creating an Admin

**Scenario: Tenant Admin creates a new admin for their organization**

1. Click "Add Admin" button
2. Fill in form:
   - First Name (required)
   - Last Name (required)
   - Username (required, unique per tenant)
   - Email (required, unique per tenant)
   - Phone Number (optional)
   - Password (must meet tenant's password policy) OR "Send setup email"
   - Notes (optional)
   - Assign roles (multi-select from available roles)
   - Assign user groups (multi-select)
   - "Must change password on first login" checkbox
3. Click Create
4. If "Send setup email" is checked: admin receives a secure account setup link
5. If password provided: admin can login immediately

**Feature gating:** Creating admins may be limited by the edition's `MaxAdminsPerTenant` quota.

### Updating an Admin

**Scenario: Change admin details**

1. Click admin row → Edit
2. Modify: first name, last name, phone, email, notes, active status
3. Save changes

### Activating/Deactivating an Admin

**Scenario: Temporarily disable an admin's access**

1. Click the active/inactive toggle on the admin row
2. Confirm the action
3. Admin immediately loses access (existing sessions still work until JWT expires)

### Changing an Admin's Password

**Scenario: Admin changes their own password**

1. Profile → Security → Change Password
2. Enter current password
3. Enter new password (meets policy)
4. If 2FA enabled: enter 2FA code
5. Password updated

**Scenario: Super Admin resets another admin's password**

1. Navigate to admin → Actions → Reset Password
2. Enter new password
3. Requires `admins.reset_password` permission

### Assigning Roles to Admins

**Single Role Assignment:**
1. Navigate to admin → Roles tab
2. Click "Assign Role"
3. Select role from dropdown
4. Optional: scope to specific tenant
5. Optional: inherit to child tenants
6. Optional: set expiry date
7. Click Assign

**Bulk Role Sync (Replace All):**
1. Navigate to admin → Roles tab
2. Click "Sync Roles"
3. Select all desired roles (replaces existing)
4. Save

### Bulk Operations

- **Bulk Activate:** Select multiple admins → Bulk Activate
- **Bulk Deactivate:** Select multiple admins → Bulk Deactivate
- **Bulk Delete:** Select multiple admins → Bulk Delete (soft delete)
- **Activate All / Deactivate All / Delete All:** Apply to ALL matching filter (not just visible page)

### Admin Impersonation

**Scenario: Super Admin needs to see what a tenant admin sees**

1. Navigate to admin → Actions → Impersonate
2. System generates a new JWT with the target admin's identity
3. Impersonation indicator appears in the UI (banner at top)
4. Super Admin sees exactly what the impersonated admin sees
5. Click "Stop Impersonation" to return to original session

**Requirements:** `admins.impersonate` permission

### Admin Transfer

**Scenario: Move an admin from one tenant to another**

1. Navigate to admin → Actions → Transfer
2. Select target tenant from hierarchy
3. Select target role in the new tenant
4. Confirm transfer
5. Admin is moved to the new tenant with new role assignment

### Admin Streaming

**Scenario: Export or view large admin datasets**

1. Navigate to Admins → Stream
2. System streams all matching admins as Server-Sent Events
3. Zero-buffer, connection-aware streaming for large datasets
4. Useful for real-time dashboards and exports

### Admin Protection

**Scenario: Prevent accidental deletion of a critical admin**

- One admin per tenant can be marked as "protected"
- Protected admins cannot be deleted or deactivated
- Protection can be transferred to another admin via "Transfer Protection"

---

## 7. Role & Permission Management

### Viewing Roles

1. Navigate to Identity → Roles
2. See paginated table with:
   - Role name
   - Description
   - Admin count (how many admins have this role)
   - Permission count
   - Created date
   - Actions

### Creating a Role

1. Click "Add Role"
2. Enter role name (e.g., "Content Manager")
3. Enter description
4. Assign permissions from the permission tree:
   - Permissions are organized by Module → Category → Action
   - Tree structure with checkboxes
   - "Select All" per category
   - Search within permissions
5. Save role

### Permission Tree Structure

The permission tree is grouped by module and category:

```
Identity
├── Admins
│   ├── admins.view
│   ├── admins.create
│   ├── admins.update
│   ├── admins.delete
│   ├── admins.assign_roles
│   ├── admins.reset_password
│   ├── admins.impersonate
│   └── admins.transfer
├── Roles
│   ├── roles.view
│   ├── roles.create
│   ├── roles.update
│   ├── roles.delete
│   └── roles.manage_permissions
├── Users
│   ├── users.view
│   ├── users.create
│   ├── users.update
│   └── users.delete
└── User Groups
    ├── user_groups.view
    ├── user_groups.create
    ├── user_groups.update
    └── user_groups.delete

Tenancy
├── Tenants
│   ├── tenants.view
│   ├── tenants.view_details
│   ├── tenants.view_subTenants
│   ├── tenants.view_admins
│   ├── tenants.view_roles
│   ├── tenants.create
│   ├── tenants.update
│   ├── tenants.delete
│   ├── tenants.cascade_delete
│   └── tenants.drill_down
...
```

### Editing a Role

1. Click role → Edit
2. Modify name, description
3. Add/remove permissions from the tree
4. Save — all admins with this role immediately gain/lose permissions

### Auto-Created Roles

When a tenant is created, two roles are auto-generated:
- `{CODE}_SUPER_ADMIN` — Full access to all permissions available to the tenant
- `{CODE}_DEFAULT` — Basic read-only access

---

## 8. User Group Management

### What Are User Groups?

User groups allow you to organize admins into logical groups and apply shared settings, restrictions, and roles.

### Creating a User Group

1. Navigate to Identity → User Groups
2. Click "Add Group"
3. Enter group name and description
4. Assign roles (inherited by all members)
5. Configure restrictions (optional):
   - **IP Restrictions:** Allow only specific IP addresses or ranges
   - **Time Restrictions:** Allow access only during specific hours
   - **Location Restrictions:** Geo-based access control
6. Add admin members
7. Save

### Managing Members

1. Open a user group
2. View current members with their roles
3. Add members from the admin list
4. Remove members
5. Members inherit the group's roles and restrictions

---

## 9. User Management (End Users)

### Viewing Users

1. Navigate to Identity → Users
2. See paginated list of end users within the current tenant scope
3. Search, filter, sort

### Creating a User

1. Click "Add User"
2. Enter: username, email, phone number, password
3. Assign to a tenant (via tenant code)
4. Save

### User Registration (Self-Service)

End users can self-register through the tenant's registration page:
1. Enter username, email, phone number, password
2. Provide tenant code
3. System creates user account
4. Verification emails/SMS sent
5. User must verify email (enter OTP code)
6. User must verify phone (enter OTP code)

### User Authentication Features

- Email verification (send OTP → verify)
- Phone verification (send OTP → verify)
- Password reset (request via email OTP → set new password)
- 2FA (enable/confirm/verify/disable — same flow as admin)
- External login linking (Google, Facebook, Apple, Microsoft)

---

## 10. Tenant Management (Multi-Tenancy)

### The Tenant Hierarchy

SCRIPE supports hierarchical multi-tenancy where tenants can have parent-child relationships:

```
Platform (Root)
├── Acme Corp (Parent Tenant)
│   ├── Acme East (Child)
│   ├── Acme West (Child)
│   │   └── Acme West-LA (Grandchild)
│   └── Acme Europe (Child)
├── Globex Inc (Parent Tenant)
│   └── Globex Asia (Child)
└── Wayne Enterprises (Standalone Tenant)
```

### Viewing Tenants

**For System Admins:**
1. Navigate to Identity → Tenants
2. See all root-level tenants
3. Click any tenant to drill down into its children

**For Tenant Admins:**
1. Navigate to Identity → Tenants
2. See only their direct children tenants
3. Can drill down into children they have access to

### Tenant Tree View

1. Navigate to Tenants → Tree
2. See the full hierarchy as an expandable tree
3. Each node shows: name, code, admin count, status
4. Click to navigate to tenant details

### Creating a Tenant

1. Click "Add Tenant"
2. Fill in form:
   - **Name** (e.g., "Acme Corporation")
   - **Code** (e.g., "ACME" — unique identifier)
   - **Parent Tenant** (optional — for sub-tenants)
   - **Description** (optional)
   - **Address** (optional)
   - **Available Permissions** — Select from your tenant's permissions (child gets subset)
   - **Admin Email** — For the tenant's first admin
   - **Admin Username** — For the first admin
   - **Edition** (optional) — Select from available editions
   - **Subscription Type** — Trial, Paid, etc.
   - **Currency** — USD, EUR, EGP, etc.
   - **Promo Code** (optional) — Apply a promotion
   - **Skip Payment** — For internal/partner tenants
3. Click Create
4. System creates:
   - The tenant record
   - `{CODE}_SUPER_ADMIN` role (with selected permissions)
   - `{CODE}_DEFAULT` role (with basic permissions)
   - First admin account
   - Subscription (if edition selected)
   - Account setup email sent to admin

### Tenant Detail View

Each tenant has a comprehensive detail page with tabs:

**Overview Tab:**
- Tenant name, code, description, address
- Status (active/inactive)
- Created date
- Parent tenant link
- Statistics card (admin count, role count, sub-tenant count)

**Settings Tab:**
- Security settings:
  - Password minimum length
  - Require uppercase
  - Require number
  - Require special character
  - Password expiry days
  - Login lockout threshold
  - Lockout duration minutes
  - Require 2FA
- Audit settings:
  - Audit retention days
  - Audit enabled/disabled
- Limits:
  - Max admins
  - Max roles
  - Max sub-tenants
- Branding:
  - Logo URL
  - Primary color
  - Secondary color
  - Company name
  - Favicon URL
  - Login headline
  - Login subtitle
  - Identity provider mode (password, SSO, mixed)
- Customization (JSON):
  - Login branding configuration
  - Dashboard theme configuration
  - Allowed layouts
  - Admin theme override permission
  - Slot configuration
  - Custom features
- Legal:
  - Terms of service URL
  - Privacy policy URL

**Admins Tab:**
- Paginated list of admins in this tenant
- Create new admin for this tenant
- View/edit/delete admins

**Roles Tab:**
- Paginated list of roles in this tenant
- Create new role for this tenant
- View/edit permissions

**Sub-Tenants Tab:**
- List of direct children
- Create child tenant
- Drill down into children

**Permissions Tab:**
- All permissions available to this tenant
- Grouped by module → category
- Update available permissions (scope what the tenant can access)

**Domains Tab:**
- List all domains for the tenant
- Add custom domain
- Verify domain DNS
- Set primary domain
- Remove custom domain (auto-generated domains cannot be removed)

### Deleting a Tenant

1. Click Delete on a tenant
2. System shows descendant count warning (how many children + grandchildren exist)
3. Two options:
   - **Delete this tenant only** — Orphans children (moves up to parent)
   - **Cascade delete** — Deletes tenant AND all descendants (requires `tenants.cascade_delete`)
4. Confirm deletion
5. Tenant and admins are soft-deleted (recoverable from recycle bin for 30 days)

### Tenant Logo Upload

1. Navigate to tenant → Settings → Logo
2. Upload image file (max 5MB)
3. Logo appears on tenant's login page and dashboard

### Tenant Domain Management

**Adding a Custom Domain:**
1. Navigate to tenant → Domains → Add Domain
2. Enter domain (e.g., `portal.acme.com`)
3. System shows DNS records to configure (CNAME/A record)
4. Click Verify to check DNS configuration
5. Once verified, domain is active
6. Set as primary domain if desired

---

## 11. Edition & Feature Management

### What Are Editions?

Editions are the product tiers you sell to tenants (e.g., Free, Starter, Professional, Enterprise). Each edition includes a set of features with specific values.

### Feature Types

| Type | Description | Example |
|---|---|---|
| **Boolean** | On/off toggle | "Custom Domain Enabled" = true/false |
| **Numeric** | Quantity limit (-1 = unlimited) | "Max Admins" = 10, "Storage GB" = 50 |
| **String** | Text value | "Support Level" = "Email" / "Phone" / "Dedicated" |

### Managing Features

1. Navigate to Entitlements → Features
2. Create features with:
   - Name (e.g., "Identity.MaxAdminsPerTenant")
   - Display name
   - Description
   - Value type (boolean/numeric/string)
   - Default value (used if no edition assigns a value)
   - Category grouping

### Managing Editions

1. Navigate to Entitlements → Editions
2. Create an edition:
   - Name (e.g., "Professional")
   - Display name, description
   - Is self-service enabled (appears on signup page)
   - Badge label, sort order
3. Assign features with values:
   - For each feature, set the value for this edition
   - E.g., "Max Admins" = 25 for Professional, unlimited for Enterprise
4. Set pricing:
   - Multiple currencies (USD, EUR, EGP, etc.)
   - Monthly and annual pricing
   - Setup fee (optional)
5. Versioning:
   - Each change creates a new version
   - Existing subscribers stay on their version until upgrade

### Feature Resolution Chain

When checking if a tenant has access to a feature, the system checks in order:
1. **TenantFeatureOverride** — Manual override for this specific tenant
2. **EditionFeature** — Value from their edition/subscription
3. **Feature.DefaultValue** — Global default

For tenants with multiple subscriptions:
- Boolean features: OR logic (if ANY subscription gives `true`, result is `true`)
- Numeric features: MAX logic (highest value wins, -1 = unlimited)
- String features: First subscription wins (ordered by type priority)

---

## 12. Subscription Management

### Platform → Tenant Subscriptions

**Scenario: Assign an edition to a tenant**

1. Navigate to Entitlements → Subscriptions
2. Click "New Subscription"
3. Select tenant
4. Select edition
5. Choose subscription type:
   - **Trial** — Time-limited free access
   - **Paid** — Recurring billing
   - **Free** — Permanent free tier
   - **Add-On** — Supplementary features
6. Set billing cycle (monthly/annual)
7. Choose currency
8. Apply promo code (optional)
9. Skip payment (for internal tenants)
10. Create subscription

**Subscription Lifecycle:**
```
Created → Active → [Trial Expiring] → [Dunning] → Expired/Cancelled
                  → Renewed
                  → Upgraded/Downgraded
```

### Viewing Subscriptions

Comprehensive list with:
- Tenant name
- Edition name
- Status (active, trial, expired, cancelled, past_due, dunning)
- Type (trial, paid, free, add-on)
- Start date / end date
- Billing cycle
- Price / currency
- Actions (view, cancel, upgrade, extend)

### Subscription Actions

- **Cancel:** Marks as cancelled (may have grace period)
- **Extend:** Extend the end date
- **Upgrade/Downgrade:** Change to different edition
- **Pause:** Temporarily suspend (preserves data)
- **Resume:** Reactivate paused subscription

---

## 13. Billing, Invoicing & Payments

### Invoice Management

1. Navigate to Entitlements → Billing → Invoices
2. View all invoices with:
   - Invoice number
   - Tenant name
   - Amount
   - Currency
   - Status (draft, sent, paid, overdue, cancelled)
   - Due date
   - Line items

### Payment Transactions

Track all payment transactions:
- Transaction ID
- Payment gateway used (Stripe, PayPal, Paymob)
- Amount, currency
- Status (pending, completed, failed, refunded)
- Gateway transaction reference

### Dunning Management

When a payment fails:
1. System creates dunning notification
2. Retries payment on configured schedule
3. Sends reminder emails to tenant admin
4. After max retries: subscription may be suspended or downgraded

---

## 14. Payment Gateway Setup

### Platform Stripe Configuration

1. Navigate to Entitlements → Payment Gateways → Platform Stripe
2. Enter Stripe API keys
3. Configure webhook endpoints
4. Stripe Connect settings (for marketplace/reseller model)

### Per-Tenant Payment Gateways

Tenants who resell subscriptions can configure their own payment gateways:

1. Navigate to Entitlements → Tenant Payment Gateways
2. Add gateway configuration:
   - Gateway type (Stripe, PayPal, Paymob)
   - API credentials
   - Webhook configuration
   - Test/live mode toggle
3. Map edition prices to gateway price IDs

### Stripe Connect (Reseller Model)

1. Tenant connects their Stripe account via OAuth
2. Platform creates a Stripe Connect account
3. Payments flow:
   - Customer pays → Platform Stripe → Commission deducted → Tenant Stripe
4. Dashboard shows: connection status, balance, payouts

---

## 15. Tenant Plans — Reseller Subscriptions

### What Are Tenant Plans?

Tenant Plans allow tenants to create their own subscription plans and sell them to their end users. This is the "reseller" model.

### Creating a Tenant Plan

1. Navigate to Entitlements → Tenant Plans
2. Click "Create Plan"
3. Fill in:
   - Plan name (e.g., "Basic User Plan")
   - Description
   - Status (draft, published, archived)
   - Features included (from tenant's available features)
   - Pricing per currency and billing cycle
   - Trial days (optional)
4. Publish when ready

### Tenant Plan Versioning

- Each change creates a new version
- Existing subscribers stay on their version
- New subscribers get the latest version

### Tenant Plan Promotions

Tenants can create promotions for their plans:
- Percentage or flat discount
- Time-limited validity
- Promo codes
- Usage limits

---

## 16. User Subscriptions

### Tenant → End User Subscriptions

1. Navigate to Entitlements → User Subscriptions
2. Assign plans to end users:
   - Select user
   - Select tenant plan
   - Choose billing cycle
   - Apply promo code
3. User gets access to plan features

### User Subscription Lifecycle

```
Created → Active → [Trial] → [Grace Period] → Expired/Cancelled/Renewed
```

### User-Facing Subscription View

End users can:
- View their current subscription
- See features included
- View billing history
- Upgrade/downgrade their plan

---

## 17. Commission & Revenue Sharing

### Platform Commission Rules

1. Navigate to Entitlements → Commissions
2. Define commission rules:
   - Per edition or per plan
   - Percentage-based (e.g., 15% of revenue)
   - Flat fee per transaction
   - Minimum commission
3. Commission is automatically calculated on each payment

### Commission Ledger

- Every transaction generates a ledger entry
- Shows: transaction, gross amount, commission amount, net to tenant
- Running balance tracking

### Commission Invoices

- System generates periodic commission invoices
- Tenant receives invoice for commission fees
- Status tracking (draft, sent, paid)

---

## 18. Analytics & Reporting

### Subscription Analytics Dashboard

1. Navigate to Entitlements → Analytics
2. View comprehensive metrics:
   - **MRR** (Monthly Recurring Revenue) — current and trend
   - **ARR** (Annual Recurring Revenue)
   - **Total Active Subscriptions** — by edition
   - **Revenue by Edition** — breakdown chart
   - **Churn Rate** — percentage of cancellations
   - **Trial Conversion Rate** — trials that became paid
   - **Revenue Growth** — month-over-month trend
   - **ARPU** (Average Revenue Per User)
   - **LTV** (Lifetime Value) — estimated customer value

### Analytics Report Preferences

- Save custom report configurations
- Schedule automated report delivery
- Export to CSV/Excel/PDF

### Dashboard Exports

Three export types:
1. **Overview Export** — KPIs + recent changes
2. **Analytics Export** — Tenant metrics, login trends, distributions
3. **Security Export** — Threats, failed logins, blocked IPs

Each supports: CSV, Excel, PDF format with date range filtering.

---

## 19. Promotions & Discounts

### Creating Promotions

1. Navigate to Entitlements → Promotions
2. Create promotion:
   - Name and description
   - Discount type: percentage or flat amount
   - Discount value
   - Start date and end date
   - Promo code (unique string for customers to enter)
   - Max redemptions (usage limit)
   - Applicable editions (which plans qualify)
3. Publish promotion

### How Promotions Work

- Customer enters promo code during signup or upgrade
- System validates: exists, active, within date range, not maxed out
- Discount applied to first billing cycle (or recurring — configurable)
- Promotion tracks redemption count

---

## 20. Customization & Branding

### Login Page Branding

1. Navigate to Customization → Branding
2. Configure:
   - Logo (upload image)
   - Company name
   - Primary color
   - Secondary color
   - Favicon
   - Login headline text
   - Login subtitle text
   - Background image
   - Custom CSS (advanced)
3. Preview in real-time
4. Publish (draft → live workflow)

### Dashboard Theming

1. Navigate to Customization → Settings
2. Configure dashboard theme:
   - Color scheme
   - Layout options (sidebar position, density)
   - Card styles
   - Font preferences
3. Choose allowed layouts (restrict what admins can customize)

### Customization Studio

The visual Customization Studio provides:
1. Real-time WYSIWYG editor for login pages
2. Drag-and-drop element positioning
3. Color picker with brand palette
4. Typography controls
5. Layout templates
6. Slot-based customization for advanced layouts
7. Live preview with different device sizes

### Per-Tenant Branding

Each tenant can customize their own branding:
- Separate logo, colors, and login text
- Custom domain pointing
- Inheritable to child tenants (optional)
- Admin override permission (allow/deny admin-level theme changes)

---

## 21. Theme Marketplace

### Browsing Themes

1. Navigate to Customization → Themes
2. Browse available login page themes
3. Preview each theme with live demonstration
4. Filter by category, color scheme, style

### Purchasing Themes

1. Select a theme
2. Click "Purchase"
3. Theme is added to tenant's theme library
4. Apply the theme to the login page

### Favoriting Themes

- Mark themes as favorites for easy access
- Theme application history tracked

---

## 22. Menu Configuration

### Custom Sidebar Menus

1. Navigate to Customization → Menus
2. View the current menu structure as a draggable tree
3. Add new menu items:
   - Label (multi-language: EN + AR)
   - Icon
   - Route/URL
   - Parent item (for nesting)
   - Sort order
   - Permission requirement
   - Module association
4. Reorder items via drag-and-drop
5. Configure visibility per role or per tenant

### Menu Override Scopes

- **System-level menus** — Default for all tenants
- **Tenant-level overrides** — Custom menus per tenant
- **Role-level overrides** — Different menus per role within a tenant

---

## 23. System Settings & Configuration

### Global Settings

1. Navigate to System → Settings
2. Configure platform-wide settings:
   - Platform name
   - Default language
   - Default timezone
   - Session timeout
   - Password policies (system defaults)
   - Email sender configuration
   - File upload limits
   - Rate limiting configuration
   - Maintenance mode
3. Settings changes are audited (who changed what, when)

---

## 24. Identity Providers (SSO)

### Managing Identity Providers

1. Navigate to Identity → Identity Providers
2. Add a new provider:
   - **Type:** OIDC or SAML
   - **Name:** Display name (e.g., "Google Workspace", "Okta")
   - **Client ID** / Client Secret (for OIDC)
   - **Authority URL** / Metadata URL
   - **Redirect URI** configuration
   - **Scope** (openid, profile, email)
   - **Enabled for Admins** — toggle
   - **Enabled for Users** — toggle
   - **Auto-provisioning** — automatically create accounts on first login
   - **Attribute mapping** — map provider claims to SCRIPE fields
3. Test connection
4. Save

### Supported Providers

- Google Workspace
- Microsoft Azure AD / Entra ID
- Okta
- Auth0
- OneLogin
- Keycloak
- Any OIDC-compliant provider
- Any SAML 2.0-compliant IdP (ADFS, etc.)

---

## 25. OAuth Applications

### Managing OAuth Apps

1. Navigate to Identity → OAuth Applications
2. Create an OAuth application:
   - Application name
   - Application type (confidential, public, SPA)
   - Redirect URIs
   - Grant types (authorization code, client credentials, refresh token)
   - Scopes
   - Token lifetimes
3. System generates Client ID and Client Secret
4. Use for: API integrations, third-party apps, mobile apps

---

## 26. Communication — Emails, Notifications, Webhooks

### Email Composer

1. Navigate to Communication → Emails
2. Compose and send emails:
   - To (individual or group)
   - Subject
   - Body (rich text editor)
   - Template selection (optional)
   - Attachments
   - Schedule sending (optional)
3. View sent email history
4. Track delivery status

### Message Templates

1. Navigate to Communication → Templates
2. Create reusable templates:
   - Template name
   - Category (welcome, notification, alert, etc.)
   - Subject line with variables (`{{userName}}`, `{{tenantName}}`)
   - Body with variable interpolation
   - Multi-language versions
3. Use templates in automated emails and notifications

### Notification System

1. Navigate to Communication → Notifications
2. Send notifications:
   - To specific admins or broadcast
   - Title and message
   - Priority level
   - Action URL (clickable notification)
3. View notification feed
4. Mark as read/unread
5. Bulk management

### Webhook Management

1. Navigate to Communication → Webhooks
2. Create webhook subscriptions:
   - Endpoint URL (HTTPS required)
   - Event types to subscribe (admin.created, tenant.updated, etc.)
   - Secret key for payload signing
   - Active/inactive toggle
3. View delivery logs:
   - Delivery status (success, failed, retrying)
   - Response code
   - Payload content
   - Retry count
4. Test webhooks with sample payloads

---

## 27. Compliance & Data Governance (GDPR)

### Compliance Dashboard

1. Navigate to Compliance → Dashboard
2. Overview of compliance posture:
   - Active regulations count
   - Consent coverage percentage
   - Open DSR requests
   - Pending retention executions
   - Compliance score

### Regulation Profiles

1. Navigate to Compliance → Regulations
2. Define regulation rules:
   - Regulation name (GDPR, CCPA, HIPAA, custom)
   - Description
   - Jurisdiction
   - Effective date
   - Requirements (data mapping, consent, retention, breach notification)
   - Active/inactive toggle

### Consent Management

**Defining Consent Purposes:**
1. Navigate to Compliance → Consent → Purposes
2. Create purposes:
   - Purpose name (e.g., "Marketing Communications")
   - Description
   - Legal basis (consent, legitimate interest, contract, legal obligation)
   - Category (essential, analytics, marketing, third-party)
   - Active/inactive toggle

**Tracking Consent Records:**
1. Navigate to Compliance → Consent → Records
2. View all consent interactions:
   - User/admin who gave/withdrew consent
   - Purpose
   - Action (given, withdrawn)
   - Timestamp
   - Source (registration form, settings page, etc.)
   - IP address

**Consent Snapshots:**
- Point-in-time snapshots of consent state for audit purposes
- Can be used for compliance reporting and dispute resolution

### Data Subject Requests (DSR)

**Creating a DSR:**
1. Navigate to Compliance → DSR → New Request
2. Fill in:
   - Requester identity (email, user ID)
   - Request type:
     - **Access** — Provide all personal data held
     - **Rectification** — Correct inaccurate personal data
     - **Erasure** — Delete personal data ("right to be forgotten")
     - **Portability** — Export data in machine-readable format
   - Description
   - Deadline (auto-calculated based on regulation, e.g., 30 days for GDPR)
3. Submit

**Processing a DSR:**
1. Navigate to Compliance → DSR → Open Requests
2. View request details
3. System tracks per-module execution:
   - Identity module: user data collected
   - Entitlements module: subscription data collected
   - Each module reports its progress
4. Review collected data
5. Execute the request (delete, export, correct)
6. Mark as complete
7. Full status history maintained as audit trail

### Data Inventory

1. Navigate to Compliance → Data Inventory
2. Document all personal data:
   - Data category (name, email, address, financial, etc.)
   - Location (which module, which table)
   - Purpose (why it's collected)
   - Legal basis
   - Retention period
   - Access controls
   - Third-party sharing
3. Generate data maps for auditors

### Retention Policies

1. Navigate to Compliance → Retention
2. Define retention rules:
   - Policy name
   - Data category
   - Retention period (days)
   - Action after expiry (delete, anonymize, archive)
   - Auto-execution enabled/disabled
3. View execution logs:
   - When policies were executed
   - How many records affected
   - Execution status (success, partial, failed)

### Compliance Reports

1. Navigate to Compliance → Reports
2. Generate reports:
   - Data protection impact assessment (DPIA)
   - Consent status report
   - DSR fulfillment report
   - Retention compliance report
   - Data inventory summary
3. Export for auditor review

---

## 28. Plugin System

### Browse Plugin Catalog

1. Navigate to Plugins → Catalog
2. Browse available plugins:
   - Plugin name and icon
   - Description
   - Version
   - Developer
   - Capabilities/permissions required
   - Install count

### Install a Plugin

1. Select a plugin from the catalog
2. Review required permissions (what the plugin needs access to)
3. Click "Install"
4. Grant permissions
5. Plugin is activated for the current tenant

### Plugin Management

1. Navigate to Plugins → Installed
2. View all installed plugins:
   - Status (active, inactive, error)
   - Version
   - Last execution
   - Data store usage
3. Configure plugin settings
4. View execution logs
5. Uninstall plugins

### Plugin Data Store

Each installed plugin has isolated key-value storage:
- View stored data
- Clear data
- Export data

### Plugin Webhooks

Plugins can subscribe to system events:
- List active webhook subscriptions
- View delivery logs
- Test webhook delivery

---

## 29. Marketplace — App Store

### Browse App Catalog

1. Navigate to Marketplace → Apps
2. Browse by:
   - Category (productivity, analytics, integrations, etc.)
   - Search by name or keyword
   - Filter by pricing model (free, paid, subscription, freemium)
   - Sort by rating, install count, newest

### App Detail Page

Each app listing shows:
- App name, icon, developer
- Description
- Screenshots gallery
- Pricing information
- Feature list
- Reviews and ratings (star average + count)
- Install count
- Version history
- System requirements

### Developer Portal

**Register as a Developer:**
1. Navigate to Marketplace → Developer Portal
2. Create developer profile:
   - Developer name / company
   - Description
   - Website
   - Contact email
3. Submit for verification

**Submit an App:**
1. Navigate to Developer Portal → My Apps
2. Click "Submit New App"
3. Fill in:
   - App name
   - Description (markdown supported)
   - Category selections
   - Screenshots (upload multiple)
   - Pricing model and price
   - Required permissions
   - App package/manifest
4. Submit for review

**App Review Process:**
1. Submission enters "Pending Review" status
2. Platform reviewers assess:
   - Security compliance
   - Functionality verification
   - Content policy compliance
3. Decision: Approved, Rejected (with feedback), or Changes Requested
4. Approved apps appear in the marketplace

### App Reviews & Ratings

**Leaving a Review:**
1. Navigate to installed app
2. Click "Write Review"
3. Star rating (1-5)
4. Written review
5. Submit

**Developer Replies:**
- Developers can reply to reviews
- Replies visible under the original review

**Review Moderation:**
- Platform admins can moderate reviews
- Remove inappropriate content
- Flag reviews for developer attention

### Developer Financials

1. Navigate to Developer Portal → Financials
2. View:
   - Total revenue
   - Revenue by app
   - Revenue by period
   - Purchase history
   - Payout schedule
   - Payout history
3. Request payout

---

## 30. Audit Trail & Monitoring

### Audit Logs

1. Navigate to Monitoring → Audit
2. View comprehensive audit trail:
   - Timestamp
   - Admin who performed the action
   - Entity type (Admin, Tenant, Role, etc.)
   - Entity ID
   - Action type (Create, Update, Delete)
   - Old values (before change)
   - New values (after change)
   - IP address
   - User agent
3. Filter by:
   - Date range
   - Entity type
   - Action type
   - Admin
4. Export audit logs

### Real-Time Monitoring

1. Navigate to Monitoring → Dashboard
2. Live metrics:
   - Active sessions
   - Request rate
   - Error rate
   - Response time
   - Background job status
3. Alerts and notifications for anomalies

### Security Monitoring

1. Navigate to Monitoring → Security
2. View:
   - Failed login attempts
   - Account lockout events
   - Access denied events
   - Rate limit violations
   - Suspicious IP addresses
   - Top blocked IPs

---

## 31. Security Center

### Session Management

1. Navigate to Profile → Security → Sessions
2. View all active sessions:
   - Device type
   - Browser
   - IP address
   - Location (approximate)
   - Last active
   - "Current session" indicator
3. Revoke individual sessions
4. "Revoke all except current" button

### Security Activity Log

1. Navigate to Profile → Security → Activity Log
2. View personal security events:
   - Login attempts (success/failed)
   - Password changes
   - 2FA changes
   - Session revocations
   - Impersonation events

### Passkey Management

1. Navigate to Profile → Security → Passkeys
2. List all registered passkeys
3. Add new passkey (biometric registration)
4. Rename passkeys
5. Remove passkeys

---

## 32. Recycle Bin

### How Recycle Bin Works

All deleted items go to the Recycle Bin for 30 days (configurable):

1. Navigate to Ecosystem → Recycle Bin
2. View deleted items:
   - Entity type (Admin, Tenant, Role, etc.)
   - Name
   - Deleted by
   - Deleted at
   - Days remaining before permanent deletion
3. **Restore:** Click to restore the item to its original state
4. **Purge:** Permanently delete (requires `recycle_bin.purge` permission)
5. Automatic cleanup: Background job permanently deletes items after 30 days

---

## 33. Profile & Account Settings

### My Profile

1. Click profile avatar → My Profile
2. View/edit:
   - First name, last name
   - Phone number
   - Avatar (upload/remove)
3. Changes take effect immediately

### Avatar Management

1. Upload avatar (max 3MB, image formats)
2. System crops/resizes automatically
3. Avatar appears throughout the platform
4. Remove avatar to revert to initials

### Password Change

1. Profile → Security → Change Password
2. Enter current password
3. Enter new password (must meet policy)
4. Enter 2FA code (if enabled)
5. Password changed — all other sessions remain active

---

## 34. Documentation Portal

### Built-in Docs Portal

SCRIPE includes a comprehensive documentation portal accessible to all users:

**Technical Documentation Categories:**
- Get Started
- Architecture
- Features
- Modules
- Security
- Frontend
- Infrastructure
- Tutorials
- API Reference

**Commercial Documentation:**
- Product overview
- Feature guides
- FAQ

**Multi-Language Support:**
- 7 languages: English, Arabic, French, Russian, Chinese, Spanish, German
- Per-section lazy-loading for performance

---

## 35. Workspaces

### What Are Workspaces?

Workspaces allow admins to organize their work and navigate between different tenant contexts.

### Managing Workspaces

1. Navigate to System → Workspaces
2. Create workspace:
   - Name
   - Description
   - Pinned tenants (quick access)
   - Default dashboard preset
3. Switch between workspaces from the workspace picker
4. Pin/unpin workspace items

### Dashboard Presets

- Save custom dashboard layouts per workspace
- Switch between presets
- Share presets with other admins

---

## 36. Media & File Management

### Image Upload

- Avatar uploads (admins and tenants)
- Logo uploads (tenants)
- App screenshots (marketplace)
- Theme images (customization)
- All images validated: extension whitelist, content-type, max size

### Chunked Upload

For large files:
1. System splits file into chunks
2. Each chunk uploaded with index tracking
3. Server reassembles on completion
4. Resumable — failed chunks can be retried

### Download Sessions

For secure file downloads:
1. Request a download session (authenticated)
2. Receive a session ID
3. Use session ID to download (no auth needed — session-based)
4. Sessions expire after use

---

## 37. Mock Demo Modules

SCRIPE includes 5 mock demo modules to showcase the platform's capabilities:

| Module | Purpose | Features Demonstrated |
|---|---|---|
| **Mock Accounting** | Financial management demo | Invoices, payments, accounts, reports |
| **Mock CRM** | Customer management demo | Contacts, deals, pipeline, activities |
| **Mock HRMS** | HR management demo | Employees, departments, attendance, leave |
| **Mock Inventory** | Inventory management demo | Products, warehouses, stock, orders |
| **Mock Payroll** | Payroll management demo | Salaries, deductions, payslips, tax |

These demo modules show how the platform's infrastructure (auth, tenancy, permissions, audit, localization) works with real business applications. They serve as templates for building custom modules.

---

## Platform Capabilities Summary

| Capability | Status |
|---|---|
| Multi-tenant hierarchical organizations | ✅ |
| 9 authentication methods | ✅ |
| Granular RBAC permissions (100+ permissions) | ✅ |
| Self-service tenant signup | ✅ |
| Edition-based feature gating | ✅ |
| Multi-currency billing | ✅ |
| Stripe, PayPal, Paymob integration | ✅ |
| Reseller subscription model (Tenant Plans) | ✅ |
| Commission & revenue sharing | ✅ |
| Subscription analytics (MRR, ARR, churn) | ✅ |
| GDPR/CCPA compliance suite | ✅ |
| Plugin extensibility system | ✅ |
| App marketplace with developer portal | ✅ |
| Custom login page branding | ✅ |
| Theme marketplace | ✅ |
| Configurable menu system | ✅ |
| Real-time audit trail | ✅ |
| Security monitoring & threat detection | ✅ |
| Recycle bin with auto-cleanup | ✅ |
| Multi-language (7 languages) | ✅ |
| RTL support (Arabic) | ✅ |
| Dashboard with KPIs & charts | ✅ |
| Data export (CSV, Excel, PDF) | ✅ |
| Email, notification & webhook system | ✅ |
| Custom domain support with DNS verification | ✅ |
| OAuth application management | ✅ |
| SSO (OIDC + SAML 2.0) | ✅ |
| WebAuthn/FIDO2 passkeys | ✅ |
| QR code cross-device login | ✅ |
| Magic link passwordless login | ✅ |
| 3 database providers (SQL Server, Oracle, PostgreSQL) | ✅ |
| Workspace management | ✅ |
| Chunked file upload | ✅ |
| Comprehensive documentation portal | ✅ |

---

*SCRIPE — Everything you need to build, launch, and scale a multi-tenant SaaS platform.*
