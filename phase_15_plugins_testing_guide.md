# Phase 15 — Plugin Ecosystem: Frontend User Testing Guide

> **Audience**: QA, developers, and product stakeholders  
> **App URL**: http://localhost:3000  
> **Test User**: `superadmin` / `P@ssw0rd` (Super Admin)  
> **Prerequisite**: Backend running on https://localhost:5035, Redis running, DB migrated

---

## Pre-Test Checklist

Before starting, verify:
- [ ] Backend starts with `nexora dev backend` (no compilation errors)
- [ ] Frontend starts with `nexora dev frontend`
- [ ] Navigate to http://localhost:3000 and log in as `superadmin`
- [ ] Swagger is accessible at https://localhost:5035/swagger

---

## Test Suite 1: Plugin Catalog (Storefront)

### T1.1 — Browse Plugin Catalog

1. Navigate to **Ecosystem → Plugins** in the left sidebar
2. **Expected**: Plugin catalog page loads, showing a grid or list of available plugins
3. Observe: Each plugin card should display name, description, icon, tier badge (Tier 1 / Tier 2), and install status
4. ✅ **Pass**: At least one plugin is visible in the catalog

### T1.2 — Plugin Search & Filter

1. On the Plugins page, locate the search bar
2. Type a partial plugin name (e.g., "mock" or "HR")
3. **Expected**: Results filter in real-time, showing only matching plugins
4. Try filtering by **Tier** (dropdown: Tier 1 / Tier 2)
5. ✅ **Pass**: Filters work correctly; clearing search restores full list

### T1.3 — View Plugin Detail

1. Click on any plugin card to open its detail page
2. **Expected**:
   - Full description, screenshots (if any), version info
   - Tags/categories displayed
   - Install button (if not installed) or Manage button (if installed)
3. ✅ **Pass**: Detail page loads without errors; navigation breadcrumb shows Plugins > [Plugin Name]

---

## Test Suite 2: Plugin Installation

### T2.1 — Install a Tier 1 Plugin

1. From the Plugins catalog, find a **Tier 1** plugin (marked "Tier 1" badge)
2. Click **Install** on the plugin card or detail page
3. **Expected**: Installation confirmation dialog appears
4. Confirm the installation
5. **Expected**: 
   - Success toast: "Plugin installed successfully"
   - Plugin status changes to "Active" (green indicator)
   - Install button changes to "Manage" or "Uninstall"
6. ✅ **Pass**: Plugin appears in "Installed Plugins" section

### T2.2 — Duplicate Installation Prevention

1. Attempt to install the same plugin again
2. **Expected**: Error message: "Plugin is already installed" (or the Install button is disabled)
3. ✅ **Pass**: System prevents duplicate installations

### T2.3 — Install a Tier 2 Plugin

1. Find a **Tier 2** plugin in the catalog (external HTTP service plugin)
2. Click **Install**
3. **Expected**:
   - If a settings dialog appears, fill in any required fields (e.g., Base URL)
   - Confirm installation
   - Success toast appears
4. ✅ **Pass**: Tier 2 plugin installs and appears in installed list

---

## Test Suite 3: Plugin Lifecycle Management

### T3.1 — Deactivate a Plugin

1. Navigate to **Ecosystem → Plugins → Installed** tab
2. Find an installed, active plugin
3. Click **Deactivate** (or toggle the active switch to off)
4. **Expected**: 
   - Confirmation dialog: "Are you sure you want to deactivate this plugin?"
   - After confirming: status changes to "Disabled" (grey/red indicator)
   - Plugin remains in the list but is no longer active
5. ✅ **Pass**: Plugin status shows "Disabled"; no server errors

### T3.2 — Reactivate a Plugin

1. With a disabled plugin, click **Activate** (or toggle the active switch)
2. **Expected**:
   - Status changes back to "Active" (green indicator)
   - Success toast: "Plugin activated"
3. ✅ **Pass**: Plugin returns to active state

### T3.3 — Uninstall a Plugin

1. Find an installed plugin
2. Click **Uninstall** (usually in the plugin's action menu ⋮)
3. **Expected**: Warning dialog: "This will remove all plugin data. Continue?"
4. Confirm uninstallation
5. **Expected**:
   - Plugin disappears from "Installed" list
   - Plugin reappears in catalog with "Install" button
   - Success toast: "Plugin uninstalled"
6. ✅ **Pass**: Plugin is fully removed; no orphan records

---

## Test Suite 4: Plugin Settings & Configuration

### T4.1 — Configure Plugin Settings

1. Go to an installed plugin → click **Settings** or the gear icon
2. **Expected**: Settings form appears with plugin-specific configuration fields
3. Modify a setting value and click **Save**
4. **Expected**: 
   - Success toast: "Settings saved"
   - Settings persist after page refresh (Ctrl+R)
5. ✅ **Pass**: Configuration is saved and retrieved correctly

### T4.2 — Settings Validation

1. In the plugin settings form, clear a required field
2. Attempt to save
3. **Expected**: Validation error displayed inline (e.g., "This field is required")
4. ✅ **Pass**: Form validates before submission; server errors are also shown if applicable

---

## Test Suite 5: Plugin Data Store

### T5.1 — View Plugin Data Entries

1. Navigate to an installed plugin → click **Data Store** tab (if available)
2. **Expected**: Table showing stored key-value pairs for this plugin
3. ✅ **Pass**: Data entries load or empty state message shown

### T5.2 — Create a Data Entry

1. Click **Add Entry** in the Data Store section
2. Fill in: Key = `test-key`, Value = `{"foo": "bar"}`, Scope = Tenant
3. Click **Save**
4. **Expected**: Entry appears in the table with correct key and value
5. ✅ **Pass**: Data entry created successfully

### T5.3 — Update a Data Entry

1. Click the edit icon on an existing data entry
2. Change the value to `{"foo": "updated"}`
3. Click **Save**
4. **Expected**: Entry shows updated value; success toast
5. ✅ **Pass**: Data entry updated correctly

### T5.4 — Delete a Data Entry

1. Click the delete icon on an existing data entry
2. Confirm deletion
3. **Expected**: Entry removed from the table; success toast
4. ✅ **Pass**: Data entry deleted correctly

---

## Test Suite 6: Plugin Webhook Subscriptions

### T6.1 — Register a Webhook Subscription

1. Navigate to an installed plugin → click **Webhooks** tab
2. Click **Add Webhook**
3. Fill in:
   - Event Type: `plugin.installed`
   - Callback URL: `https://webhook.site/your-unique-id` (or any valid HTTPS URL)
4. Click **Register**
5. **Expected**: Webhook subscription appears in the list as "Active"
6. ✅ **Pass**: Webhook created; displayed in the table

### T6.2 — Disable a Webhook

1. Find an active webhook subscription
2. Toggle it to "Inactive" or click **Disable**
3. **Expected**: Status changes to "Inactive"; no events dispatched to this URL
4. ✅ **Pass**: Webhook can be disabled without deletion

### T6.3 — Delete a Webhook

1. Click the delete icon on a webhook subscription
2. Confirm
3. **Expected**: Webhook removed from list; success toast
4. ✅ **Pass**: Webhook deleted

---

## Test Suite 7: Plugin Version Upgrade

### T7.1 — View Current Plugin Version

1. Open an installed plugin's detail or settings page
2. **Expected**: Current version number visible (e.g., "v1.0.0")
3. ✅ **Pass**: Version info is displayed

### T7.2 — Upgrade Plugin (if multiple versions available)

1. If an update is available, look for an **Update Available** banner or button
2. Click **Upgrade to v2.0.0**
3. **Expected**:
   - Confirmation dialog shows old vs new version
   - After confirming: version updates to new value; success toast
4. ✅ **Pass**: Version upgrade completed; installation record updated

### T7.3 — Rollback Plugin Version (if available)

1. After upgrading, look for a **Rollback** option (version history dropdown)
2. Select the previous version and confirm
3. **Expected**: Version reverts to previous; success toast "Plugin rolled back"
4. ✅ **Pass**: Rollback completes without error

---

## Test Suite 8: Feature Gating & Quotas

### T8.1 — Verify Edition Feature Gate (Install Limit)

1. Log in as a tenant on a **Basic** edition (limited plugin count)
2. Attempt to install plugins beyond the plan limit
3. **Expected**: Error response: "You have reached your plan limit for installed plugins"
4. ✅ **Pass**: Feature gate prevents over-installation; upgrade prompt shown

### T8.2 — Marketplace Install Feature Gate

1. As a Basic tenant, attempt to install a Marketplace plugin
2. **Expected**: Error: "Marketplace installations require a higher subscription tier"
3. ✅ **Pass**: `Plugins.MarketplaceInstall` feature gate is enforced

---

## Test Suite 9: Plugin Gateway (Tier 2 Proxy)

### T9.1 — Access a Tier 2 Plugin via Gateway

1. With a Tier 2 plugin installed, navigate to its embedded UI (if it has one)
2. Or use Swagger to call: `POST /api/v1/plugin-gateway/{installationId}/ping`
3. **Expected**: Request is forwarded to the plugin server; response returned through NEXORA gateway
4. ✅ **Pass**: Gateway proxies request correctly; 200 response with plugin data

### T9.2 — Rate Limiting on Plugin Gateway

1. Rapidly fire 100+ requests to the plugin gateway endpoint within 1 minute
2. **Expected**: After hitting the rate limit: HTTP 429 with `{"error": "Rate limit exceeded"}`
3. ✅ **Pass**: Rate limiting is enforced at the gateway level

---

## Test Suite 10: Permission Gates

### T10.1 — Admin Can Manage Plugins

1. Log in as `superadmin`
2. Verify you can Install, Uninstall, Activate, Deactivate plugins
3. ✅ **Pass**: All operations succeed without "Forbidden" errors

### T10.2 — Standard User Cannot Manage Plugins

1. Log in as a regular tenant user (no admin role)
2. Navigate to Plugins section
3. **Expected**: Install/Uninstall buttons are hidden or disabled; read-only view
4. ✅ **Pass**: `plugins.install` permission gate is enforced in UI

---

## Test Summary Checklist

| Test | Description | Status |
|------|-------------|--------|
| T1.1 | Browse Plugin Catalog | ☐ |
| T1.2 | Search & Filter | ☐ |
| T1.3 | View Plugin Detail | ☐ |
| T2.1 | Install Tier 1 Plugin | ☐ |
| T2.2 | Duplicate Prevention | ☐ |
| T2.3 | Install Tier 2 Plugin | ☐ |
| T3.1 | Deactivate Plugin | ☐ |
| T3.2 | Reactivate Plugin | ☐ |
| T3.3 | Uninstall Plugin | ☐ |
| T4.1 | Configure Settings | ☐ |
| T4.2 | Settings Validation | ☐ |
| T5.1 | View Data Store | ☐ |
| T5.2 | Create Data Entry | ☐ |
| T5.3 | Update Data Entry | ☐ |
| T5.4 | Delete Data Entry | ☐ |
| T6.1 | Register Webhook | ☐ |
| T6.2 | Disable Webhook | ☐ |
| T6.3 | Delete Webhook | ☐ |
| T7.1 | View Version | ☐ |
| T7.2 | Upgrade Plugin | ☐ |
| T7.3 | Rollback Version | ☐ |
| T8.1 | Install Quota Gate | ☐ |
| T8.2 | Marketplace Install Gate | ☐ |
| T9.1 | Gateway Proxy | ☐ |
| T9.2 | Gateway Rate Limiting | ☐ |
| T10.1 | Admin Permissions | ☐ |
| T10.2 | User Permission Gate | ☐ |

---

## Known Limitations (Non-Blocking)

- **Tier 2 plugin UI embedding**: Dynamic iFrame rendering requires a live external plugin server. For local testing, use the mock plugins in the `mock-*` modules.
- **Webhook dispatch**: Actual HTTP callbacks require a publicly accessible URL. Use [webhook.site](https://webhook.site) for local testing.
- **Feature gates for lower-tier tenants**: Requires seeded edition data in the Entitlements module.
