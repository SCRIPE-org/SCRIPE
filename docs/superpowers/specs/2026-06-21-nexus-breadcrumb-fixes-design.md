# Design Spec: Nexus Header Breadcrumbs and Navigation Improvements

## Goal
Resolve a UI/UX bug in the Nexus layout topbar breadcrumbs where raw database/encrypted IDs (e.g. `Cgzyjrb...`) are displayed instead of meaningful labels on detail pages (like "Manage Subscription"). Review and harden navigation context logic across the frontend.

## Proposed Architecture

### 1. Store Updates (Zustand `useNavigationStore`)
We will add a dynamic `breadcrumbOverride` state to `UiSlice`. This allows individual views to override the last segment of the breadcrumb.
- **State**: `breadcrumbOverride: string | null`
- **Action**: `setBreadcrumbOverride: (title: string | null) => void`
- **Reset**: clear `breadcrumbOverride` in `reset()`.

### 2. Automatic ID Helper & Path Fallback
In `nexus-topbar.tsx`, we will implement `isIdString` helper:
```typescript
function isIdString(str: string): boolean {
  if (!str) return false;
  // Check if GUID
  const isGuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(str);
  if (isGuid) return true;
  // Check if encrypted ID (typically starts with "Cg", length >= 20, alphanumeric plus _ or -)
  const isEncrypted = str.length >= 20 && /^[a-zA-Z0-9_\-+ /=]+$/.test(str);
  return isEncrypted;
}
```
If `isIdString(pageName)` is true and there is no `breadcrumbOverride`, we automatically fallback to a singularized representation of the parent segment plus "Details".
For example:
- `/entitlements/subscriptions/[id]` -> `subscriptions` singularized to `Subscription` + `Details` = `Subscription Details`.
- `/identity/tenants/[id]` -> `Tenant Details`.

### 3. Core React Hook `useBreadcrumbOverride`
Create a clean hook `src/core/hooks/use-breadcrumb-override.ts` to easily update this state in a component's lifecycle:
```typescript
import { useEffect } from "react";
import { useNavigationStore } from "@core/navigation/store/useNavigationStore";

export function useBreadcrumbOverride(title: string | null | undefined) {
  const setOverride = useNavigationStore((s) => s.setBreadcrumbOverride);
  useEffect(() => {
    if (title) {
      setOverride(title);
    }
    return () => setOverride(null);
  }, [title, setOverride]);
}
```

### 4. Apply Override to Views
We will call `useBreadcrumbOverride` in:
- `SubscriptionsView.tsx`: passes the active plan/edition name (e.g. `healthcare-enterprise`) or `"Subscription Details"`.
- `TenantDetailPage.tsx`: passes `tenant.name` once loaded.

---

## Verification Plan
1. **Header Checks**: Navigate to dynamic URLs and verify that they display the name or clean generic fallbacks rather than raw IDs.
2. **Linting and compilation**: Run `scripe check` (or build frontend) to ensure no typescript compiler or style violations.
