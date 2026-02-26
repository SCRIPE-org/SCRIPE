# NEXORA — Feature → Permission Auto-Translation Reference

> **Last Updated**: Feb 2026
>
> When an **Edition** is assigned to a tenant, the system **automatically translates** the edition's features into the tenant's permission pool. This document is the authoritative reference for that translation.

---

## Architecture: How It Works

```
┌──────────────┐     ┌─────────────────────┐     ┌──────────────────────────┐
│   Edition    │────▸│  EditionFeatures     │────▸│  SubscriptionChanged     │
│  (e.g. Pro)  │     │  (61 features)       │     │  Event (MediatR)         │
└──────────────┘     └─────────────────────┘     └────────────┬─────────────┘
                                                               │
                     ┌─────────────────────┐                   │
                     │  SubscriptionChanged │◂──────────────────┘
                     │  EventHandler        │
                     │  (Identity Module)   │
                     └────────────┬─────────┘
                                  │
                     ┌────────────▾─────────────────────────────┐
                     │  TenantPermissionManager                  │
                     │  .SyncPermissionsForModulesAsync()         │
                     │                                            │
                     │  1. Extract enabled modules from features  │
                     │     (first segment: "Identity.X" → "Identity") │
                     │  2. Find permissions where                 │
                     │     RequiredModule == extracted module      │
                     │  3. ADD missing → TenantPermissions        │
                     │  4. REMOVE disabled module permissions     │
                     │  5. PRESERVE manually assigned permissions │
                     └────────────────────────────────────────────┘
```

### Key Files

| File | Purpose |
|---|---|
| `Entitlements/Commands/SubscriptionCommandHandlers.cs` | Fires `SubscriptionChangedEvent` on Assign/Change/Revoke |
| `Core/Domain/Events/SubscriptionChangedEvent.cs` | Carries `EffectiveFeatures` + `BundleExpansions` |
| `Identity/Events/SubscriptionChangedEventHandler.cs` | Receives event, calls `SyncPermissionsForModulesAsync` |
| `Identity/Services/TenantPermissionManager.cs` | Adds/removes permissions by `RequiredModule` |
| `Identity/Persistence/Seeding/PermissionSeeder.cs` | Tags each permission with its `RequiredModule` |
| `Entitlements/Persistence/Seeding/FeatureSeeder.cs` | Defines all 61 features with their `Module` field |

---

## Module Structure (5 Logical Modules)

| Module | Feature Prefix | Backend Location | # Features | # Permissions |
|---|---|---|---|---|
| **Identity** | `Identity.*` | `src/Modules/Identity/` | 34 | 54 |
| **Tenancy** | `Tenancy.*` | `src/Modules/Identity/` (shared) | 8 | 0 (uses Identity perms) |
| **Communication** | `Communication.*` | `src/Core/` | 9 | 14 |
| **Media** | `Media.*` | `src/Core/` | 5 | 0 (no perms yet) |
| **Entitlements** | `Entitlements.*` | `src/Modules/Entitlements/` | 5 | 16 |

---

## Scenario Flows

### 1. Assign Edition → Tenant

```
Admin assigns "Standard" edition to Tenant X
  │
  ├─ Entitlements: Creates TenantSubscription
  ├─ Entitlements: Reads edition features
  ├─ Entitlements: Fires SubscriptionChangedEvent
  │     EffectiveFeatures: {
  │       "Identity.Admins.Enabled": "true",      ← Module: Identity
  │       "Communication.Enabled": "true",         ← Module: Communication
  │       "Entitlements.Enabled": "true",           ← Module: Entitlements
  │       ...
  │     }
  │
  ├─ Identity Handler extracts modules: ["Identity", "Communication", "Entitlements"]
  ├─ SyncPermissions: Adds 54 Identity perms + 14 Communication perms + 16 Entitlements perms
  └─ Result: Tenant X has 84 permissions auto-assigned
```

### 2. Upgrade Free → Enterprise

```
Admin changes Tenant X from "Free" to "Enterprise"
  │
  ├─ Old "Free" sub → Canceled
  ├─ New "Enterprise" sub → Created  
  ├─ Event fired with new EffectiveFeatures
  ├─ SyncPermissions adds any NEW module permissions
  │   (e.g., if Free didn't have Entitlements, Enterprise adds 16 perms)
  └─ Result: Permissions automatically expanded
```

### 3. Downgrade Enterprise → Free

```
Admin changes Tenant X from "Enterprise" to "Free"
  │
  ├─ Old sub → Canceled
  ├─ New sub → Created
  ├─ Event fired with reduced EffectiveFeatures
  │   (e.g., Communication.Enabled = false)
  ├─ SyncPermissions:
  │   ├─ REMOVES 14 Communication permissions from TenantPermissions
  │   ├─ PRESERVES 54 Identity permissions (still enabled)
  │   └─ PRESERVES any manually-assigned permissions (no RequiredModule)
  └─ Result: Communication perms automatically removed
```

### 4. Revoke Subscription

```
Admin revokes Tenant X's subscription entirely
  │
  ├─ Sub → Canceled
  ├─ Event fired with EMPTY EffectiveFeatures {}
  ├─ SyncPermissions: REMOVES ALL module-tagged permissions
  │   (Identity + Communication + Entitlements = all gone)
  └─ Result: Only manually-assigned permissions survive
```

---

## Complete Feature → Permission Map

### Module: Identity (RequiredModule = "Identity")

| Feature | Type | Controlled Permissions |
|---|---|---|
| `Identity.Admins.Enabled` | Boolean | `admins.view`, `admins.view_details`, `admins.create`, `admins.update`, `admins.delete`, `admins.assign_roles`, `admins.reset_password`, `admins.bulk_activate`, `admins.bulk_deactivate`, `admins.bulk_delete`, `admins.impersonate`, `admins.transfer` |
| `Identity.Roles.Enabled` | Boolean | `roles.view`, `roles.create`, `roles.update`, `roles.delete`, `roles.manage_permissions`, `roles.clone` |
| `Identity.UserGroups.Enabled` | Boolean | `user_groups.view`, `user_groups.create`, `user_groups.update`, `user_groups.delete` |
| `Identity.Audit.Enabled` | Boolean | `audit.view`, `audit.export`, `audit.view_children`, `audit.export_pdf` |
| `Identity.Dashboard.Enabled` | Boolean | `dashboard.view`, `dashboard.view_system` |
| `Identity.SecurityPage.Enabled` | Boolean | `security.view`, `security.manage_settings` |
| `Identity.MenuCustomization.Enabled` | Boolean | `menus.view`, `menus.create`, `menus.update`, `menus.delete`, `menus.manage_links`, `menus.customize`, `menus.customize_tenant` |
| `Identity.RecycleBin.Enabled` | Boolean | `recycle_bin.view`, `recycle_bin.restore` |
| _Always included_ | — | `permissions.view`, `tenants.*` (12), `tenant_settings.*` (2), `system.*` (2), `analytics.*` (3) |
| `Identity.Admins.MaxPerTenant` | Numeric | Quota for `admins.create` (blocked at limit) |
| `Identity.Roles.MaxPerTenant` | Numeric | Quota for `roles.create` (blocked at limit) |
| `Identity.UserGroups.MaxPerTenant` | Numeric | Quota for `user_groups.create` (blocked at limit) |
| `Tenancy.MaxDirectChildren` | Numeric | Quota for `tenants.create` (blocked at limit) |

**Total: 54 permissions** in the Identity module.

---

### Module: Communication (RequiredModule = "Communication")

| Feature | Type | Controlled Permissions |
|---|---|---|
| `Communication.Notifications.Enabled` | Boolean | `notifications.view`, `notifications.create`, `notifications.update`, `notifications.delete` |
| `Communication.EmailTemplates.Enabled` | Boolean | `message-templates.view`, `message-templates.create`, `message-templates.update`, `message-templates.delete` |
| `Communication.ManualEmails.Enabled` | Boolean | `emails.view`, `emails.create` |
| `Communication.Webhooks.Enabled` | Boolean | `webhooks.view`, `webhooks.create`, `webhooks.update`, `webhooks.delete` |

**Total: 14 permissions** in the Communication module.

---

### Module: Entitlements (RequiredModule = "Entitlements")

| Feature | Type | Controlled Permissions |
|---|---|---|
| `Entitlements.Features.Enabled` | Boolean | `features.view`, `features.create`, `features.update`, `features.delete`, `features.override`, `features.resolve` |
| `Entitlements.Editions.Enabled` | Boolean | `editions.view`, `editions.create`, `editions.update`, `editions.delete`, `editions.assign` |
| _Bundles (roadmap)_ | — | `bundles.view`, `bundles.view_details`, `bundles.create`, `bundles.update`, `bundles.delete` |

**Total: 16 permissions** in the Entitlements module.

---

## Dual-Gate Security Model

Every API call must pass **TWO independent gates**:

```
Request: POST /api/admins
  │
  ├─ GATE 1: Permission Check (Identity Module)
  │   Does admin's role have "admins.create" permission?
  │   If NO → 403 "You don't have permission"
  │
  ├─ GATE 2: Feature Check (Entitlements Module)  
  │   Is "Identity.Admins.Enabled" = true for this tenant?
  │   If NO → 403 "This feature is not available on your plan"
  │
  ├─ GATE 3: Quota Check (if applicable)
  │   Is admin count < Identity.Admins.MaxPerTenant?
  │   If NO → 403 "Admin limit reached"
  │
  └─ ✅ All gates pass → Business logic executes
```

> **Security guarantee**: Even if a permission exists in `TenantPermissions` but the corresponding feature is disabled, the API still blocks the request at Gate 2. The auto-translation ensures data consistency, but security is never compromised by stale permission data.

---

## Roadmap Items (Not Yet Implemented)

| Item | Description |
|---|---|
| **Role cascade on downgrade** | When permissions removed from TenantPermissions, cascade-remove from all Roles |
| **Child tenant cascade** | When parent downgrades, re-sync children's permissions |
| **Grace period** | 30-day window before reconciliation on downgrade |
| **Downgrade impact report** | Pre-validation showing what breaks before applying |
| **Permission Bundles** | Named permission packages (grant/deny codes) attached to editions |
| **Frontend permission filter** | Filter visible permissions in role creation by enabled features |
