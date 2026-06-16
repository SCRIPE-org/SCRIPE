# Workspace Switching & Navigation Sync Design Spec

## Overview
This design specification details the technical solutions to resolve race conditions, empty state flickers, and rendering stalls in the workspace switching and page navigation flows of the Next.js frontend, particularly when using the Nexus layout and running under server latency.

---

## Proposed Changes & Architecture

### 1. Unified Navigation Transition synchronization
#### Problem
`setActiveWorkspace` instantly changes the active workspace key in the store, causing the sidebar and menus to re-render using the target workspace's key before the JIT fetch resolves. This leads to empty sidebar states. Additionally, the transition loader overlay fades out immediately after the JIT fetch returns, but before Next.js performs the asynchronous page navigation to the target home page.

#### Solution
1. **Defer Active Workspace Key Update:** In `useWorkspaceActions.ts`, perform the JIT fetch *first* if the menu data isn't loaded yet. Only set `activeWorkspaceKey` in the navigation store *after* the JIT fetch completes successfully.
2. **Transition Target Route Tracking:** Introduce `transitionTargetRoute` in `UiSlice` of `useNavigationStore.ts`. When navigating to a workspace home or page, save the target URL to `transitionTargetRoute`.
3. **Synchronized Loader Dismissal:** In `useWorkspaceTransition.ts`, keep the transition loader visible until the browser's current `pathname` matches or starts with `transitionTargetRoute`. Once it matches, set `transitionTargetRoute` back to `null` and allow the loader's fading animation to begin.

---

### 2. Silent Refresh Token Gates for Eager Feeds
#### Problem
On page reload/browser reopen, the Zustand stores hydrate immediately with `isAuthenticated = true`, but the in-memory access token is lost. The core providers (`NavigationProvider`, `TenantBrandingProvider`, `useAdminSettingsSync`) immediately fire API requests on mount, resulting in `401 Unauthorized` errors. The silent token refresh completes afterward, but the queries have already failed.

#### Solution
1. **Subscribe to Token Service:** Expose a token availability state in `NavigationProvider`, `TenantBrandingProvider`, and `useAdminSettingsSync` by subscribing to the `secureTokenService` listener.
2. **Gate API Fetches:** Do not trigger any backend menu, settings, or branding fetches until *both* `isAuthenticated` is true AND `secureTokenService.hasToken()` is true.
3. **Reactive Re-fetch:** When `secureTokenService.subscribe` triggers and the token becomes available, execute the initial fetches immediately.

---

### 3. Client Page Transition Skeleton loaders
#### Problem
Moving between pages (e.g. `/` to `/admin`) causes a browser freeze (app feels stuck for 2+ seconds) because Next.js holds the client-side router transition in flight until the Server Component's RSC payload is fully fetched.

#### Solution
1. **Suspense Page Fallback:** Add a new `loading.tsx` file in `src/app/(modules)/loading.tsx` to wrap modules pages in a React Suspense boundary.
2. **Visual Feedback:** Render a premium, styled page skeleton template with animated pulsing elements matching the shadcn/ui and Nexus aesthetic. This gives the user instant visual confirmation that the page is loading.

---

## Component Details & File Modifications

### A. Navigation Store (`src/core/navigation/store`)
* **Modify `types.ts` & `slices/uiSlice.ts`**:
  - Add `transitionTargetRoute: string | null` state.
  - Add `setTransitionTargetRoute: (route: string | null) => void` action.
  - Clear `transitionTargetRoute` on store `reset()`.

### B. Workspace Transition Hook (`src/core/ui/layout/nexus/use-workspace-transition.ts`)
* **Modify `use-workspace-transition.ts`**:
  - In `useEffect` (loader dismissal timer), check if `transitionTargetRoute` is set in the navigation store.
  - If set, compare the normalized current `pathname` with the normalized `transitionTargetRoute`. If they do not match, return early (keep loader visible).
  - If they match, reset `transitionTargetRoute` in the store and proceed with the fade-out timer.

### C. Workspace Navigation Actions (`src/core/providers/hooks/useWorkspaceActions.ts`)
* **Modify `useWorkspaceActions.ts`**:
  - Move `useNavigationStore.getState().setActiveWorkspace(workspaceKey)` and `setActiveRootItem(null)` to run *after* the JIT menu fetch completes successfully.
  - Save the calculated navigation destination to `transitionTargetRoute` right before invoking `router.replace(targetRoute)`.

### D. Provider Token Synchronization (`src/core/providers`)
* **Modify `navigation-provider.tsx`**:
  - Subscribe to `secureTokenService` changes. Introduce a React state variable `hasToken`.
  - Set `isReady = hasHydrated && isAuthenticated && hasToken`.
* **Modify `tenant-branding-provider.tsx`**:
  - Subscribe to `secureTokenService` changes. Introduce a React state variable `hasToken`.
  - Only execute `fetchBranding()` when `isAuthenticated && hasToken` is true.
* **Modify `useAdminSettingsSync.ts`**:
  - Subscribe to `secureTokenService` changes. Introduce a React state variable `hasToken`.
  - Only call `loadAdminSettings()` when `isAuthenticated && hasToken` is true.

### E. Loading Page (`src/app/(modules)/loading.tsx`)
* **Create `loading.tsx`**:
  - Implement a premium page-level dashboard skeleton with title, stats cards, and table row skeletons using tailwind `animate-pulse` class.

---

## Testing & Verification Plan

### Automated Checks
- Run `pnpm tsc` or `scripe build frontend` to ensure typescript compilation succeeds.
- Run `pnpm prettier` or `scripe format` to confirm formatting guidelines.

### Manual Verification
1. **Workspace Switching:** Switch from Admin workspace to Billing or Plugins. Verify the transition loader stays up until the page actually changes, and no empty/blank sidebar menu is visible during the switch.
2. **Browser Restore:** Close the browser tab, reopen it, and visit a direct workspace route (e.g. `/overview` or `/admin`). Check the network console to ensure no `401` errors occur on `/Menus/my`, `/tenants/my/branding`, or `/tenants/admin/preferences`. Verify the correct sidebar menu and branding load successfully.
3. **Router Transition:** Navigate between `/` and `/admin`. Verify the sidebar remains fully interactive, and a beautiful skeleton instantly loads in the main content area with no layout freeze.
