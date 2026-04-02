# Admin Settings Sync — Frontend Developer Guide

> How to use, extend, and test the `useAdminSettingsSync` hook.

## Overview

`useAdminSettingsSync` is a core infrastructure hook that manages the lifecycle of per-admin dashboard preferences between the browser and the server. It lives at `src/core/providers/useAdminSettingsSync.ts`.

---

## How It Works

### Initialization
1. On mount, checks `localStorage` for cached `DASHBOARD_SETTINGS`
2. If cache exists → `isSettingsReady = true` immediately (optimistic render)
3. If cache is empty → `isSettingsReady = false` (shimmer shown)
4. Checks for `PENDING_SETTINGS_FLUSH` from a previous session → flushes if found
5. Fetches latest `AdminSettingsJson` from server
6. Reconciles silently if server data differs from cache

### Saving
1. `SettingsProvider` dispatches `CustomEvent('settings-changed', { detail: { changedField } })` on every setting change
2. Hook receives the event and tracks which field changed in `changedFieldsSinceLastSync`
3. Debounce timer starts (2 seconds)
4. After 2 seconds of inactivity, sends `PUT` to server
5. On success, clears `changedFieldsSinceLastSync`

---

## How to Add a NEW Setting

### Step 1: Add to `Settings` interface
In `settings-provider.tsx`, add the new property:
```typescript
export interface Settings {
  // ... existing settings ...
  myNewSetting: string;
}
```

### Step 2: Add default value
In `defaultSettings`:
```typescript
const defaultSettings: Settings = {
  // ... existing defaults ...
  myNewSetting: "default-value",
};
```

### Step 3: Add setter to context
In `SettingsContextType`:
```typescript
setMyNewSetting: (value: string) => void;
```

In the `contextValue` useMemo:
```typescript
setMyNewSetting: (value) => updateSetting("myNewSetting", value),
```

### Step 4: Apply DOM attribute (optional)
If the setting drives CSS, add in the DOM application effect:
```typescript
root.setAttribute("data-my-new-setting", settings.myNewSetting);
```

### Step 5: No sync hook changes needed!
The `updateSetting()` function automatically:
- Tracks the changed field via `lastChangedFieldRef`
- Saves to `localStorage` via the autoSave effect
- Dispatches `settings-changed` CustomEvent
- `useAdminSettingsSync` picks it up and syncs to server

---

## How to Gate a Setting by Edition

In the Dashboard Builder tab (Studio sidebar), wrap the control:

```tsx
<FeatureGate feature="ComponentStyles.Enabled" fallback={<UpgradeBadge />}>
  <StylePicker value={settings.myNewSetting} onChange={setMyNewSetting} />
</FeatureGate>
```

The setting can still be synced to the server regardless of edition — gating only controls UI visibility.

---

## How `changedFieldsSinceLastSync` Works

This `Set<string>` tracks which fields the current user has changed since the last successful server sync:

```
User changes colorTheme → changedFieldsSinceLastSync = {"colorTheme"}
User changes fontSize → changedFieldsSinceLastSync = {"colorTheme", "fontSize"}
  ... 2 second debounce ...
PUT to server succeeds → changedFieldsSinceLastSync = {} (cleared)
```

### Why It Matters (409 Conflict Resolution)

When another session (different browser/device) modifies the same admin's settings:
1. This session sends a PUT → server returns 409 (version conflict)
2. Hook re-fetches server data
3. For each field in `changedFieldsSinceLastSync`, LOCAL value wins over server
4. For all other fields, SERVER value wins
5. Merged result is sent back to server immediately

```
Local:  { colorTheme: "blue", fontSize: "large", cardStyle: "minimal" }
Server: { colorTheme: "red",  fontSize: "medium", cardStyle: "glass" }
Changed locally: {"colorTheme", "fontSize"}

Merged: { colorTheme: "blue", fontSize: "large", cardStyle: "glass" }
         ↑ local wins         ↑ local wins        ↑ server wins
```

---

## Storage Key Conventions

| Key | Purpose | Cleared on Logout? |
|---|---|---|
| `DASHBOARD_SETTINGS` | Admin override cache (Layer 4) | ✅ Yes |
| `PREF_DASHBOARD_SETTINGS` | Tenant defaults cache (Layer 3) | ✅ Yes |
| `PREF_THEME` / `PREF_LANG` / `PREF_SIDEBAR_COLLAPSED` | Basic preference cache | ✅ Yes |
| `PENDING_SETTINGS_FLUSH` | Deferred flush payload | ❌ **No** — survives logout |
| `"theme"` (raw key) | next-themes library key | ✅ Yes (manually) |

### Why `PENDING_SETTINGS_FLUSH` is Excluded from Logout Cleanup

If JWT expires before `beforeunload` fires:
1. Pending settings are stored in `PENDING_SETTINGS_FLUSH`
2. User is logged out (JWT expired)
3. `clearAllLocalStorage()` runs → most keys removed
4. `PENDING_SETTINGS_FLUSH` survives because it's NOT in `AUTH_STORAGE_KEYS_TO_CLEAR`
5. User logs in again → hook finds the pending flush → sends to server → clears key

If we cleared it on logout, the settings would be permanently lost.

---

## Testing the Deferred Flush

1. Open browser DevTools → Application → Local Storage
2. Change a setting in the dashboard
3. Before the 2-second debounce fires, run in console:
   ```javascript
   // Simulate JWT expiry
   secureTokenService.clearTokens();
   ```
4. Close the tab
5. Verify `nexora_pending_settings_flush` exists in localStorage
6. Log in again
7. Verify the pending flush was sent to the server (check Network tab)
8. Verify `nexora_pending_settings_flush` is now cleared

---

## Architecture Note

This hook uses `getModuleApiService("IDENTITY")` directly instead of going through the DI/Repository pattern. This is an accepted exception for core infrastructure hooks that are cross-cutting concerns (same pattern as `TenantBrandingProvider`, `NotificationProvider`, and `SignalRProvider`).

The comment `// ARCHITECTURE NOTE` at the top of the file documents this decision.
