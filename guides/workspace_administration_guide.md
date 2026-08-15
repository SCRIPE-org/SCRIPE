# Administration Workspace

## What this is

The Administration workspace (backend key `"admin"`) is the control room for SCRIPE itself. It's where platform super admins manage every tenant on the system, and where each tenant's own admins manage their staff, permissions, and account settings. It is the largest workspace in the app by a wide margin: six different backend modules (Identity, Communication, Integrations, Media, Analytics, CustomFields) each contribute their own menu groups into it, so day-to-day it reads as one coherent "Administration" area even though the features behind it are built and owned by different teams/modules. If you are a platform operator, a tenant's IT/ops person, or a support engineer impersonating a customer, this is the workspace you live in.

## Sections at a glance

One row per top-level menu group, in the order they're declared (source: `IdentityMenuProvider.cs`, `AnalyticsMenuProvider.cs`, `CommunicationMenuProvider.cs`, `IntegrationsMenuProvider.cs`, `CustomFieldsMenuProvider.cs` — see [Module boundaries](#module-boundaries-not-a-bug) below for why six files define one menu).

| Section | What it's for | Who typically uses it |
|---|---|---|
| **Dashboard** | Landing overview, a system-health dashboard, tenant-comparison analytics, the audit log, and a security-monitoring dashboard (failed logins, blocked IPs, threat timeline) | Every admin lands on Overview; ops-minded super admins live in System Dashboard/Security; anyone comparing tenants uses Analytics |
| **Management** | The core identity control panel: admin accounts, tenant end-users, roles, user groups, the permission catalog, and tenants | Super admins, and any tenant admin with delegated user/role management rights |
| **Analytics** | Read-only Event Stream over the platform's internal analytics/metric pipeline | Technical/ops admins verifying analytics data is being captured |
| **Communication** | Compose/send one-off emails and in-app notifications; manage reusable message templates | Support and tenant admins notifying their users; marketing-style broadcasts |
| **Integrations** | Outbound webhook subscriptions and API keys for external systems | Developers and technical admins wiring up integrations |
| **System Settings** | Recycle bin, SSO identity providers, OAuth apps, and the login-page Customizer Studio | Super admins configuring platform- or tenant-level system behavior |
| **My Account** | Self-service profile/security/sessions, plus (for tenant admins) subscription, billing, entitlements, and branding | Every logged-in admin |
| **CustomFields** | Define extra data fields on other modules' entities (org units, HRMS staff, party records, etc.) | Super admins/implementers extending the data model |
| **Media Library** | Placeholder landing page for a future asset browser | Nobody yet — see [Known gaps](#known-gaps--things-that-dont-fully-work-yet) |

## How to use it (user guide)

### Admins (and Users)

This is where you create and manage the people who *operate* SCRIPE — your own staff, not your customers. Creating an admin needs a username plus at least one role or user group (that's what determines what they can do); everything else — first/last name, phone, email, notes — is optional. You choose one of two onboarding modes: send an email invite (they set their own password through a link that expires in 24 hours) or set a temporary password yourself, optionally forcing a change on first login. From the admin list you can also deactivate/reactivate someone, reset their password, resend a stuck setup email, manually finish setup for someone who never clicked the invite link, temporarily impersonate them (log in as them — useful for support), transfer them to a different tenant, and, for the handful of specially protected/super-admin accounts, hand off that protection flag to someone else first.

Users (`/users`, a separate page) are your tenants' own end-customers, not staff — there's deliberately no "Add User" button because users self-register, but admins can still edit, activate/deactivate, unlock, and bulk-manage them.

### Roles

Roles are reusable permission bundles. The Roles list is for naming a role (English/Arabic), giving it a short code and a priority number, and cloning an existing role as a starting point. The actual permission-granting happens on a role's own detail page ("Manage Permissions"): a full tree of every permission in the system grouped by module and category, with a checkbox per permission plus an optional scope override and field-level restriction list. You tick what the role should be allowed to do and hit Save — this **replaces the role's entire permission set in one shot**, it doesn't merge. Deleting a role that still has admins on it forces you to pick a fallback role first, so nobody ends up with zero permissions.

### User Groups

A second way to grant roles: instead of assigning a role to one admin at a time, put several admins in a group and attach roles to the group — every member inherits them. Group management covers adding/removing members, setting which roles the group carries, setting group-level field restrictions, and deactivating/deleting a group (deletion walks you through what happens to its members). Admins and roles can also be "assigned to a group" directly from their own list actions.

### Permissions

`/settings/permissions` is a **read-only catalog browser** — a searchable, filterable list of every permission in the system, grouped Module → Category → Permission, so you can look up what a permission code means. It is *not* where you grant permissions to anyone; that only happens from a role's detail page (see Roles above). For a tenant admin rather than a platform super admin, the catalog automatically narrows to only the permissions available to that tenant.

### Tenants

Tenants are the organizations using SCRIPE — your customers. The Tenants page shows them as an expandable parent/child tree with search and per-tenant stats. Creating one is a 3-step wizard: organization details (name, code, optional parent tenant), an administrator (an email address that becomes the tenant's first invited admin), and a plan/billing step (edition, billing cycle, currency, optional promo code, or skip payment entirely). From the tree you can edit a tenant's basic settings, delete it (soft delete — recoverable from the Recycle Bin), or drill into a tenant for tabs covering its own admins, roles, user groups, entitlements, domains, and settings.

### Communication

Two independent, fully real send flows plus a shared template library. **Email Composer** writes a one-off email — To/CC/BCC, subject, body, attachments, live template variables, a preview dialog, and send-now / schedule-for-later / recurring — with a History tab showing what went out and letting you cancel anything still pending. **Notification Sender** sends in-app notifications: search and pick one or more targets, write a title/message, set category/type/priority, and optionally attach an action URL. **Message Templates** is the reusable subject/body library both flows can draw from.

### Integrations

**Webhooks** register outbound HTTP subscriptions: a URL, which events trigger it (e.g. `admin.created`), and a scope (platform-only, all tenants, a tenant + its children, or one tenant) — then a per-subscription success rate and last-delivery time, plus a system-wide health dashboard on top. **API Keys** mints scoped keys for external callers; you see prefix/status/scopes/expiry and can revoke a key, and a freshly generated key's full secret is shown exactly once in a dedicated dialog — it cannot be retrieved again afterward.

### System Settings

Four distinct tools. **Recycle Bin** lists everything soft-deleted (tenants, admins, users, roles, user groups) and genuinely restores it via a real backend call — user-group restores get an extra dialog because restoring a group can also mean restoring its members. **Identity Providers** configures SSO connections (OIDC, OAuth2, or SAML) with a per-provider connection-test button. **OAuth Apps** manages OAuth client applications that authenticate against SCRIPE. **Customizer Studio** (`/customizer`) is a live visual editor for a tenant's login page and dashboard branding — drag/drop blocks, style them, preview at different device sizes — with a real Save Draft / Publish / Discard / Reset workflow: Publish pushes your draft live immediately, and Reset can roll back to the last published version, the platform global default, or the factory default.

### Media

Deliberately incomplete today — see [Known gaps](#known-gaps--things-that-dont-fully-work-yet).

### Analytics

**Event Stream** (`/analytics/events`) is a genuine read-only operator view over the platform's internal analytics pipeline — every metric event recorded in-process by other modules shows up here as an append-only stream, plus a daily rollup. It's for confirming the analytics pipeline itself is capturing data correctly, not a business dashboard. The separate **Analytics** item under the Dashboard group (`/analytics`) is a different page entirely — tenant-comparison KPIs, an admin-distribution chart, a login-comparison chart, and report export.

### Custom Fields

Lets a super admin/implementer extend other modules' records with extra data points without a code change. You pick a registered entity type (examples found in source: HRMS staff members, organization departments/branches/teams, party/person records), give the field a key and label, a value type (text, number, boolean, date, or a select list with your own options), whether it's required, and its sort order. The entity type and key are locked forever once created (the edit form omits them); labels, options, required flag, sort order, and active state stay editable.

### My Account

The self-service corner: your own Profile (details, avatar, password/2FA/passkeys, active sessions, and account activity, all as tabs on one page), plus, if you manage a tenant, that tenant's subscription, payment methods, entitlement plans, payouts, and branding settings. Most of the billing-related pages here (My Subscription, Payment Methods, Tenant Plans, User Subscriptions, Payouts) are actually implemented by the separate Entitlements/Billing module's own frontend, not Identity's — see [Module boundaries](#module-boundaries-not-a-bug) for why that's expected rather than a bug.

## How it actually works (technical)

### Creating an admin, end to end

1. **Form** — `AdminsView.tsx` (`SCRIPE-Frontend/src/modules/admin/identity/admin/src/presentation/views/AdminsView.tsx`) renders a `GenericCrudView` whose create/edit fields come from `useAdminFieldsConfig.ts` (`.../admin/src/presentation/viewmodels/useAdminFieldsConfig.ts:24-109`) — `roleIds`/`userGroupIds` multi-selects, `username`, a `sendSetupEmail` switch (default `true`), a `password` field that only appears when `sendSetupEmail` is off, `mustChangePassword`, and the optional name/phone/email/notes fields.
2. **Submit** — `useAdminsViewModel.ts`'s `create` callback (`.../presentation/viewmodels/useAdminsViewModel.ts:98-111`) calls `adminRepository.create(data)`.
3. **Repository → HTTP** — `AdminRepository.create()` (`.../data/repositories/AdminRepository.ts:80-84`) maps the request through `AdminMapper` and POSTs to `ADMIN_ENDPOINTS.CREATE` = `{V1}/Admins` (`.../data/services/admin.endpoints.ts:8`).
4. **Controller** — `AdminsController.CreateAdmin` (`SCRIPE-Backend/src/Host/API/Controllers/Identity/AdminsController.cs:228-271`), gated by `[PermissionRequired("admins.create")]`, decrypts the optional `TenantId` and sends a `CreateAdminCommand` (`Identity.Application/Commands/Admin/CreateAdminCommand.cs:12-25`) through the mediator.
5. **Handler** — `CreateAdminCommandHandler.Handle` (`Identity.Application/Commands/Admin/CreateAdminCommandHandler.cs:80-414`) does, in order:
   - requires at least one role or group (line 84-90);
   - for manual-password mode, validates the password against tenant policy (line 95-106);
   - enforces data-scope + tenant-suspension + (for global/system admins) an explicit "can this caller create a global admin" check (line 108-153) — this second branch was added specifically to close a hole where omitting `TenantId` bypassed scope checks entirely;
   - validates every requested role/group through `RoleAssignabilityGuard` (line 155-210), which checks existence, blocks a tenant-scoped caller from attaching `SYSTEM_SUPER_ADMIN`, and — critically — refuses to attach any role/group whose permissions the *caller* doesn't already hold (privilege-escalation guard);
   - checks username uniqueness after prefixing with the tenant code (`{tenantCode}_{username}`, line 212-231) and email uniqueness scoped to the tenant (line 233-245);
   - inside a DB transaction (line 251-355): re-checks the tenant's admin quota, builds either an email-invite token (SHA-256 hash stored, 24h expiry, random unguessable password) or a manual password hash, constructs the `Admin` entity plus one `AdminRole` row per role and one `AdminUserGroup` row per group (line 297-349), and saves via `IIdentityUnitOfWork`;
   - after commit, fires the quota counter and (fire-and-forget, outside the transaction) the account-setup email (line 360-411).
6. **What's written** — one row in `Admins`, one row in `AdminRoles` per assigned role, one row in `AdminUserGroups` per assigned group. No permissions are computed or stored at creation time.

### How permissions get resolved for that admin afterward

SCRIPE does **not** put permissions/roles in the JWT. The token stays lean (~400 bytes: identity claims only — id, username, `admin`, `tenantId`, `hierarchy_path`); authorization data is resolved server-side through `IAdminPermissionCache`.

- `CurrentUserService` (`Core.Infrastructure/Services/CurrentUserService.cs`) is the `ICurrentUser` implementation every handler and controller reads. Its `Permissions`, `Roles`, `HasPermission(...)`, `RestrictedFields`, and `IsSystemProtectedAdmin` members (lines 112-338) are all per-request-lazy: on first access they call into `IAdminPermissionCache` and cache the result for the rest of that request.
- `AdminPermissionCache` (`Identity.Infrastructure/Services/AdminPermissionCache.cs`) is the concrete cache: an `IMemoryCache` keyed per admin (`admin:{id}:permissions`, `:roles`, `:restricted_fields`, `:permission_scopes`, `:is_system_protected`), sliding 10 minutes / absolute 30 minutes (lines 16-21, 46-61). On a cache miss, `LoadAndCacheAsync` (lines 290-344) loads the admin with roles from the DB and calls `IAdminSecurityService.ExtractTokenData`.
- `AdminSecurityService.ExtractTokenData` (`Identity.Infrastructure/Services/AdminSecurityService.cs:13-73`) is the actual resolution algorithm: it takes the admin's active, non-expired roles (direct **and** group-inherited, already merged by the repository's `GetWithRolesAsync` projection), unions every `RolePermission` across those roles into `"{Resource}.{Action}"` codes, picks a primary tenant from the highest-priority tenant-scoped role, derives a hierarchy path from the highest-priority role with `InheritToChildren = true`, and unions role-level and group-level field restrictions (never subtracts).
- `PrimeCache` is called at login, token refresh, and impersonation so the cache is usually warm; `InvalidateAdmin(id)` clears one admin (e.g. after editing their roles); `InvalidateByRole(roleId)` — used whenever a role's permission set changes — nukes the **entire** cache, since the cache can't cheaply know which admins hold that role; the next request per admin just reloads from DB.
- Endpoint-level enforcement: `[PermissionRequired("admins.create")]`-style attributes are checked by `PermissionAuthorizationHandler` (`Core.Application/Authorization/PermissionAuthorizationHandler.cs`), which reads the same `IAdminPermissionCache.GetPermissionsAsync` and additionally re-checks a `PlatformOnly` permission list as defense-in-depth against a tenant-scoped admin holding a stale platform-only grant (lines 62-77).

So: creating an admin writes rows; **the next request that admin (or anyone assigning them a role) makes** is what actually populates their live permission set, and it's always resolved from the DB through this cache rather than trusted from anything the client sends.

### Saving a role's permissions (the other half of the loop)

`useRoleDetailViewModel`'s save mutation (`.../roles/src/presentation/viewmodels/useRoleDetailViewModel.ts:196-223`) posts the full desired permission set to `roleRepository.assignPermissions`, which reaches `AssignPermissionsToRoleCommandHandler` (`Identity.Application/Commands/Role/AssignPermissionsToRoleCommandHandler.cs`). That handler:

- blocks changes to Guardian-locked roles (line 78-82);
- rejects any permission the *caller* doesn't themselves hold — the same escalation guard shape as admin creation (line 111-137);
- "nuke and pave"s the role's permissions: hard-deletes all existing `RolePermission` rows for the role, then bulk-inserts the new set (line 144-173) — this is a full replace, not a diff/merge;
- writes an audit event of exactly what was added/removed (line 178-195);
- calls `_permissionCache.InvalidateByRole(roleId)` (line 199) so every admin holding that role picks up the change on their next request, and clears the `Roles:`/`Permissions:` HTTP response-cache prefixes (line 201-204).

### Module boundaries (not a bug)

`IdentityMenuProvider.cs` (`Identity.Infrastructure/Providers/IdentityMenuProvider.cs`) declares the `"admin"` workspace itself (key, name, icon, color — lines 29-39) plus five of its menu groups: Dashboard, Management, System Settings, My Account, and Media Library. Five other modules' menu providers declare `Workspace.Key = "admin"` too and each contribute one additional group: `AnalyticsMenuProvider` → Analytics, `CommunicationMenuProvider` → Communication, `IntegrationsMenuProvider` → Integrations, `CustomFieldsMenuProvider` → CustomFields, and `MediaMenuProvider` → (deliberately empty; Identity already owns the "Media Library" group and slug, so Media's provider ships zero items to avoid a duplicate nav entry and a Slug collision — see the extensive comment at `Media.Infrastructure/Providers/MediaMenuProvider.cs:6-34`).

This resolves at seed time, not at random: modules register in a fixed order in `SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs` (Identity at line 68, before Communication at 99, Integrations at 105, Media at 111, CustomFields at 135, Analytics at 147). `WorkspaceSeeder.SyncAsync` groups all providers' workspace definitions by `Key` and keeps only the first-registered one's metadata (`Identity.Infrastructure/Persistence/Seeding/WorkspaceSeeder.cs:33-37`), so Identity's `"admin"` definition always wins regardless of which order modules happen to load in. `MenuItemSeeder.SyncFromProvidersAsync` (`.../Seeding/MenuItemSeeder.cs:31-`) then upserts each provider's menu items independently by `Slug` against that one resolved workspace. At request time, `GetMyMenuQueryHandler` (`Identity.Application/Queries/Menu/GetMyMenuQueryHandler.cs:60-70`) filters the merged tree per admin by their actual permission set, tenant, super-admin status, and each item's feature flag — so what looks like one fixed menu in this document is really a different, permission-shaped subset for every admin who logs in.

One inconsistency worth flagging: `ComplianceMenuProvider.cs` and `EntitlementsMenuProvider.cs` both carry doc comments claiming to share the `"admin"` workspace with Identity — but their actual `Workspace.Key` values are `"compliance"` and `"billing"` respectively, i.e. they are genuinely separate workspaces today. That's a stale comment, not stale code; Compliance and Entitlements are **not** part of the Administration workspace despite what their own file headers say.

## How to test it

- [ ] Log in as a super admin (no tenant) and land on `/overview`; confirm the secondary rail shows Dashboard, Management, Analytics, Communication, Integrations, System Settings, My Account, and CustomFields groups.
- [ ] Go to `/admins` → Create → set a username, turn **off** "Send setup email", set a password, assign a role → Create. Confirm the new admin appears with that role's badge.
- [ ] Log in as (or impersonate, via the Admins list action) that new admin and confirm they only see what their assigned role permits.
- [ ] Go to `/roles`, open a role, toggle a permission that admin doesn't currently have, Save. Confirm the "unsaved changes" indicator clears and a success toast appears.
- [ ] Refresh the impersonated/logged-in session from the previous step and confirm the newly granted permission has taken effect (proves the permission cache invalidated correctly).
- [ ] Go to `/settings/permissions` and confirm it is read-only — searchable/filterable, but no way to grant anything from this page.
- [ ] Go to `/tenants` → Create → complete all 3 wizard steps → submit. Confirm the new tenant appears in the tree.
- [ ] Delete a test admin or role, then go to `/recycle-bin`, switch to its tab, and Restore it. Confirm it reappears in its live list.
- [ ] Go to `/customizer`, change a branding color, Save Draft, then Publish. Confirm the change is visible on the tenant's actual login page; then use Reset → Published to confirm rollback.
- [ ] Go to `/communication/message-composer`, send a test email to yourself, and confirm it shows as sent in the History tab.
- [ ] Go to `/integrations/webhooks`, create a subscription pointing at a test endpoint, trigger a matching event (e.g. create an admin), and confirm a delivery attempt with a success rate shows up.
- [ ] Go to `/media` and confirm you see the "coming soon" empty state rather than a broken page — that is expected, not a bug.

## Known gaps / things that don't fully work yet

- **Media Library has no browse UI.** `/media` renders an explicit "coming soon" empty state (`MediaLibraryView.tsx:1-13` states this outright in its own header comment). The underlying media backend — chunked upload, full CRUD via `MediasController`, secure download/access-checking — is real and already used elsewhere (branding assets, admin avatars, identity-provider logos), but nothing in this workspace lets you browse, organize, or upload into a library yet. The frontend DI container for it (`getMediaContainer()`) intentionally returns an empty container rather than faking one.
- **Three System Settings pages exist but aren't linked from navigation.** Menus (`/customization/menus`), Themes (`/customization/themes`), and Theme Gallery (`/customization/gallery`) all have real `page.tsx` files and backing views, but their menu entries are commented out in `IdentityMenuProvider.cs` (lines 203-213 and 252-271). They're reachable by direct URL but won't appear anywhere in the UI for an admin to click into.
- **`ComplianceMenuProvider.cs` and `EntitlementsMenuProvider.cs` doc comments are stale.** Both claim to share the `"admin"` workspace with Identity; their actual `Workspace.Key` values (`"compliance"`, `"billing"`) put them in separate workspaces. Not a functional bug — Compliance and Entitlements work fine on their own workspaces — but don't trust those two files' header comments about workspace membership.
- **Everything else checked in this pass was real and working, not a stub**: Admins, Roles/permission assignment, User Groups, Tenants (including the full create wizard), Permissions catalog, Communication (Email Composer + Notification Sender + Templates), Integrations (Webhooks + API Keys), Recycle Bin restore, Customizer Studio publish/draft/rollback, Identity Providers/OAuth Apps, Analytics Event Stream, the `/analytics` tenant-comparison dashboard, and Custom Fields all call real backend endpoints backed by real command/query handlers — none of them are mocked or placeholder UI.
