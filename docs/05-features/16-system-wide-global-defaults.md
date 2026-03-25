# System-Wide Global Defaults

> **Source**: `SystemSettings.cs`, `UpdateMyTenantSettingsCommandHandler.cs`, `GetMyTenantSettingsQueryHandler.cs`, `CustomizationCommandHandlers.cs`
> **Depth**: Platform-wide branding defaults that all tenants inherit unless they override. Managed by system admins.

---

## Overview

System-Wide Global Defaults is a **"Layer 0.5"** in the customization hierarchy. It lets SuperAdmins set platform-wide branding defaults (login design, colors, logo, dashboard theme) that all tenants automatically inherit. Tenants without their own branding see the system defaults instead of hardcoded code defaults.

### Why It Matters

| Problem Before | Solution After |
|---|---|
| New tenants see generic hardcoded template | New tenants inherit curated system branding |
| Platform rebrand requires code deploy | SuperAdmin updates system defaults in Studio |
| White-label regions impossible without per-tenant setup | System defaults serve as regional baseline |

---

## Architecture

### Fallback Chain

```
Tenant Settings → System Settings → Hardcoded Defaults
```

```mermaid
flowchart LR
    REQ["Login Page Request"] --> CHECK{"Tenant has own\nLoginBrandingJson?"}
    CHECK -- Yes --> TENANT["Use Tenant Branding"]
    CHECK -- No --> SYS{"System Settings\nexist?"}
    SYS -- Yes --> SYSTEM["Use System Defaults"]
    SYS -- No --> CODE["Use Hardcoded Defaults"]
```

### Backend Routing (Transparent)

The backend **transparently routes** all "my tenant" operations to system settings when the authenticated user has no `tenantId` (system admin):

| Endpoint | Tenant Admin | System Admin |
|---|---|---|
| `GET /tenants/my/branding` | Returns tenant settings | Returns system settings with `mode: "system"` |
| `PUT /tenants/my/settings` | Updates `TenantSettings` | Updates `SystemSettings` (via `HandleSystemSettingsUpdate`) |
| `POST /tenants/branding/publish` | Publishes tenant draft | Publishes system draft (via `HandleSystemPublish`) |
| `DELETE /tenants/branding/draft` | Discards tenant draft | Discards system draft |

> [!IMPORTANT]
> **No separate system-specific endpoints are needed.** The backend checks `_currentUser.TenantId` — if null, it routes to `SystemSettings` automatically. The frontend uses the same API calls regardless of context.

---

## System Settings Entity

The `SystemSettings` entity (singleton row) contains all platform-level branding defaults:

### Login Branding Fields

| Field | Type | Purpose |
|---|---|---|
| `LoginBrandingJson` | `string?` | Full login design (layout, tokens, blocks) |
| `DraftBrandingJson` | `string?` | Unpublished draft of system branding |
| `SlotConfigJson` | `string?` | Default slot/block configuration |
| `SettingsVersion` | `int` | Optimistic concurrency counter |

### Scalar Default Fields

| Field | Type | Purpose |
|---|---|---|
| `DefaultCompanyName` | `string?` | Platform company name |
| `DefaultLogoUrl` | `string?` | Platform logo URL |
| `DefaultFaviconUrl` | `string?` | Platform favicon URL |
| `DefaultLoginHeadline` | `string?` | Login page headline |
| `DefaultLoginSubtitle` | `string?` | Login page subtitle |
| `DefaultPrimaryColor` | `string?` | Primary brand color (hex) |
| `DefaultSecondaryColor` | `string?` | Secondary brand color (hex) |
| `DefaultTermsOfServiceUrl` | `string?` | Terms of Service URL |
| `DefaultPrivacyPolicyUrl` | `string?` | Privacy Policy URL |
| `DashboardThemeJson` | `string?` | Dashboard theme defaults |

---

## Frontend Integration

### Mode Detection

The backend returns `mode: "system"` in the tenant settings response when the user is a system admin:

```typescript
// In useStudioViewModel.ts
const mode: 'my' | 'system' | 'tenant' = targetTenantId
  ? 'tenant'
  : (branding as any)?.mode === 'system'
    ? 'system'
    : 'my';
```

### Studio UI Behavior

| Mode | Banner | Data Source |
|---|---|---|
| `my` | None | Current tenant settings |
| `system` | Purple banner: "Editing System Defaults" | System settings |
| `tenant` | Cyan banner: "Customizing: {name}" | Target tenant settings (drilldown) |

The Customizer Studio component is **fully reused** — no separate system-level UI is needed. The banner clarifies context.

---

## Draft / Publish / Rollback

System-level branding uses the **same workflow** as tenant branding:

1. **Auto-save**: Draft saves to `SystemSettings.DraftBrandingJson` every 5 seconds
2. **Publish**: `DraftBrandingJson → LoginBrandingJson`, version incremented, audit log created
3. **Discard**: `DraftBrandingJson` cleared, live settings preserved
4. **Audit trail**: All system-level changes logged with `ChangeType = "system_publish"` and `TenantId = null`

### Optimistic Concurrency

Publish requests include `expectedVersion`. If another admin published in the meantime, the server returns `409 Conflict`.

---

## Access Control

| Action | System Admin | Tenant Admin |
|---|---|---|
| View system defaults | ✅ | ❌ |
| Edit system defaults | ✅ | ❌ |
| Publish system defaults | ✅ | ❌ |
| Inherit system defaults | N/A | ✅ (automatic) |
| Override with own branding | N/A | ✅ |

---

## Key Source Files

| File | Purpose |
|---|---|
| `SystemSettings.cs` | Entity with all platform default fields |
| `GetMyTenantSettingsQueryHandler.cs` | Returns system settings when `tenantId` is null; implements fallback chain |
| `UpdateMyTenantSettingsCommandHandler.cs` | Routes saves to `SystemSettings` for system admins |
| `CustomizationCommandHandlers.cs` | System-level publish, discard, and audit logging |
| `useStudioViewModel.ts` | Detects `mode === 'system'` from backend response |
| `CustomizerStudioView.tsx` | Shows "System Defaults" banner in system mode |
