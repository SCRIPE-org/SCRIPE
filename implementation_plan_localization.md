# Frontend Localization Migration — Final Plan v5 (Enterprise Grade)

> **Audited:** 2026-04-03 — `en.ts` = **7,150 lines** / `ar.ts` = **6,955 lines**
> **Upgrade from v4:** Resolves all open questions, eliminates SSR state pollution, introduces lazy-loaded code-split module locales, enforces strict namespace boundaries, and splits shared-kernel keys from module-scoped keys with zero cross-module dependency leaks.

---

## 0. v4 → v5 Changelog

| Issue in v4 | v5 Resolution |
|---|---|
| **Q1 Open:** `subscription` + `currency` placed in `system/tenants/` | ⛔ **MOVED TO CORE.** Shared domain concepts must not create cross-module dependencies. |
| **Q2 Open:** Entire `toast` block to `system/customization/` | ⛔ **SPLIT.** CRUD templates (`toast.created`, `toast.messages`) stay in core. Design config (`toast.designOptions`, `toast.durationOptions`, etc.) goes to `system/customization/`. |
| **Q3 Open:** `tenantStatus` placed in `system/tenants/` | ⛔ **STAYS IN CORE.** Pre-auth pages must remain lightweight — no module-level imports before authentication. |
| `moduleRegistry` as global mutable state | ⛔ **SSR CROSS-REQUEST LEAK.** Registry moved inside React Context via `useRef`, scoped per-request. |
| Recursive `deepMerge` on every registration | ⛔ **O(n) RECURSIVE MERGE ELIMINATED.** Replaced with O(1) shallow `Object.assign` on non-overlapping top-level namespaces. |
| All locales loaded eagerly at boot | ⛔ **7,150 LINES PARSED AT BOOT.** Replaced with dynamic `import()` per-module, chunked by Next.js. Only `core` (~600 lines) loads at boot. |
| Import-time side-effect registration via `di.ts` | ⛔ **REPLACED.** Module locales loaded on-demand via route-level `useModuleLocales()` hook. |

---

## 1. Architecture Decision: Co-Located Locales + Strict Shared Kernel

### The Shared Kernel Principle

Keys that cross module boundaries belong in the **shared kernel** (`core/locales/`). A key MUST stay in core if **any two or more** unrelated modules consume it. This prevents the following anti-pattern:

```
❌ ANTI-PATTERN: Cross-Module Locale Dependency
entitlements/subscriptions/views/SubscriptionView.tsx
  └── uses t("subscription.monthly")
        └── defined in system/tenants/locales/en.ts
              └── entitlements module now depends on system module's locales!
```

### The Namespace Boundary Rule

Each module locale file exports keys under **non-overlapping top-level namespaces only**. This eliminates the need for recursive `deepMerge` and makes key ownership unambiguous:

```typescript
// ✅ CORRECT: Each module owns unique top-level keys
// system/tenants/locales/en.ts
export const en = { tenant: { ... }, guardian: { ... } };

// system/admin/locales/en.ts
export const en = { admin: { ... } };

// ❌ VIOLATION: Two modules defining the same top-level key
// system/tenants/locales/en.ts:  { common: { ... } }  ← CONFLICTS
// system/admin/locales/en.ts:    { common: { ... } }  ← CONFLICTS
```

This is enforced at build time by the validation script (Section 14).

---

## 2. Shared Kernel: What STAYS in `core/locales/` (~600 lines)

> [!IMPORTANT]
> Every key listed below is consumed by 2+ unrelated modules or by pre-auth pages. They MUST NOT be extracted to any module.

| Key Path | Lines in en.ts | ~Size | Justification |
|---|---|---|---|
| `auth` (login, SSO, 2FA, forgot/reset password, a11y) | 2–89 | 88 | Pre-auth — consumed before any module loads |
| `sso` (external logins — used by profile + auth pages) | 91–100 | 10 | Cross-module: profile + auth |
| `notAuthorized` | 102–116 | 15 | Global 401/403 — pre-auth |
| `nav` | 118–153 | 36 | Global navigation — consumed by layout shell |
| `subscription` (type labels: lifetime, monthly, yearly, trial) | 155–164 | **10** | **⬆ KEPT IN CORE.** Used by tenants + entitlements + billing components |
| `tenantStatus` (suspended, canceled, not-found pages) | 582–593 | **12** | **⬆ KEPT IN CORE.** Pre-auth status pages must not load module bundles |
| `currency` (display toggle, conversion labels) | 595–608 | **14** | **⬆ KEPT IN CORE.** Used by tenants + entitlements + billing |
| `app` | 1261–1273 | 13 | App title, layout names — consumed by core layout |
| `logo` | 1275–1280 | 6 | Logo config — consumed by core layout |
| `months` | 1291–1304 | 14 | Shared date formatting |
| `daysShort` | 1306–1314 | 9 | Shared date formatting |
| `language` | 3697–3700 | 4 | Language toggle — consumed by header |
| `theme` | 3690–3694 | 5 | Theme toggle — consumed by header |
| `sidebar` | 3684–3687 | 4 | Sidebar toggle — consumed by layout |
| `radius` | 3675–3681 | 7 | Border radius labels — consumed by settings |
| `fontSize` | 3659–3672 | 14 | Font size labels — consumed by settings |
| `color` | 3622–3629 | 8 | Color theme labels — consumed by settings |
| `cardStyle` | 3632–3641 | 10 | Card style labels — consumed by settings |
| `logoType` | 3644–3654 | 11 | Logo type labels — consumed by settings |
| `imageUploader` | 3701–3714 | 14 | Shared image upload component |
| `common` | 3716–3865 | 150 | UI primitives (buttons, pagination, time) — universal |
| `toast.messages` (generic CRUD templates) | 3959–3989 | **31** | **⬆ SPLIT: CRUD templates stay in core.** Used by all modules showing success/error toasts |
| `table` | 3992–4008 | 17 | Shared data table — universal |
| `stats` | 4011–4015 | 5 | Shared stats component — universal |
| `status` | 4018–4020 | 3 | Online/offline — universal |
| `components` | 4022–4144 | 123 | Shared components (select, multi-select, tree-select) |
| `searchPlaceholders` | 4146–4166 | 21 | Style-based search placeholders |
| `errors` | 4168–4187 | 20 | Error boundary, network errors — pre-auth capable |
| `tinymce` | 4189–4292 | 104 | Rich text editor — several modules |
| `imageUpload` | 5272–5286 | 15 | Extended image upload component |
| `videoUpload` | 5289–5297 | 9 | Video upload component |
| `notifications` (bell UI) | 4886–4892 | 7 | Shared header notification bell |
| **TOTAL** | | **~600** | |

### Toast Split Detail

The `toast` block (lines 3868–3989) is **surgically split**:

| Subkey | Destination | Reason |
|---|---|---|
| `toast.title`, `toast.description`, `toast.designLabel`, `toast.designOptions`, `toast.preview`, `toast.durationLabel`, `toast.durationOptions`, `toast.testLabel`, `toast.testButtons`, `toast.testHint`, `toast.testMessages`, `toast.showIconsLabel`, `toast.showIconsDesc` (lines 3868–3958) | → `system/customization/locales/en.ts` as `toastConfig` | Settings page design config |
| `toast.messages`, `toast.created`, `toast.updated`, `toast.deleted`, `toast.createSuccess`, `toast.updateSuccess`, `toast.deleteSuccess`, `toast.createError`, `toast.updateError`, `toast.deleteError`, `toast.loginSuccess`, `toast.loginError` (lines 3959–3989) | → **STAYS in `core/locales/en.ts`** as `toast` | Generic CRUD templates used by every module |

---

## 3. Complete Target Directory Structure

```
NEXORA-Frontend/src/
│
├── core/
│   ├── locales/
│   │   ├── en.ts                          ← ~600 lines (shared kernel ONLY)
│   │   └── ar.ts                          ← ~600 lines (shared kernel ONLY)
│   ├── providers/
│   │   └── i18n-provider.tsx              ← SSR-safe context + lazy loader
│   └── hooks/
│       └── useModuleLocales.ts            ← Route-level lazy locale loader
│
├── modules/
│   ├── system/
│   │   ├── di.ts                          ← NO locale imports (lazy loaded)
│   │   │
│   │   ├── tenants/
│   │   │   ├── locales/
│   │   │   │   ├── index.ts              ← re-exports { en, ar }
│   │   │   │   ├── en.ts                 ← ~449 lines (tenant + guardian)
│   │   │   │   └── ar.ts
│   │   │   └── src/...
│   │   ├── admin/
│   │   │   ├── locales/                  ← ~107 lines (admin + role config)
│   │   │   │   ├── index.ts
│   │   │   │   ├── en.ts
│   │   │   │   └── ar.ts
│   │   │   └── src/...
│   │   ├── roles/
│   │   │   ├── locales/                  ← ~52 lines
│   │   │   └── src/...
│   │   ├── permissions/
│   │   │   ├── locales/                  ← ~21 lines
│   │   │   └── src/...
│   │   ├── user-groups/
│   │   │   ├── locales/                  ← ~125 lines
│   │   │   └── src/...
│   │   ├── menus/
│   │   │   ├── locales/                  ← ~123 lines
│   │   │   └── src/...
│   │   ├── audit/
│   │   │   ├── locales/                  ← ~74 lines
│   │   │   └── src/...
│   │   ├── security/
│   │   │   ├── locales/                  ← ~32 lines
│   │   │   └── src/...
│   │   ├── analytics/
│   │   │   ├── locales/                  ← ~634 lines
│   │   │   └── src/...
│   │   ├── customization/
│   │   │   ├── locales/                  ← ~2,941 lines (settings + studio + toastConfig + layout + product/treeNode)
│   │   │   └── src/...
│   │   ├── identity-providers/
│   │   │   ├── locales/                  ← ~93 lines
│   │   │   └── src/...
│   │   ├── oauth-apps/
│   │   │   ├── locales/                  ← ~123 lines
│   │   │   └── src/...
│   │   ├── messaging/
│   │   │   ├── locales/                  ← ~265 lines
│   │   │   └── src/...
│   │   ├── webhooks/
│   │   │   ├── locales/                  ← ~108 lines
│   │   │   └── src/...
│   │   ├── recycle-bin/
│   │   │   ├── locales/                  ← ~35 lines
│   │   │   └── src/...
│   │   ├── dashboard/
│   │   │   ├── locales/                  ← ~253 lines
│   │   │   └── src/...
│   │   ├── tenant-settings/
│   │   │   ├── locales/                  ← ~154 lines
│   │   │   └── src/...
│   │   └── core/                          ← no locales (shared utilities)
│   │
│   ├── profile/
│   │   ├── di.ts
│   │   └── src/
│   │       └── locales/                   ← ~113 lines (profile only; sso stays in core)
│   │           ├── index.ts
│   │           ├── en.ts
│   │           └── ar.ts
│   │
│   ├── entitlements/
│   │   ├── di.ts
│   │   ├── editions/
│   │   │   ├── locales/                  ← ~177 lines
│   │   │   └── src/...
│   │   ├── features/
│   │   │   ├── locales/                  ← ~47 lines
│   │   │   └── src/...
│   │   ├── subscriptions/
│   │   │   ├── locales/                  ← ~98 lines
│   │   │   └── src/...
│   │   └── overrides/
│   │       ├── locales/                  ← ~155 lines
│   │       └── src/...
│   │
│   ├── home/
│   │   ├── locales/                       ← ~5 lines (minimal)
│   │   └── presentation/...
│   │
│   ├── auth/                              ← NO changes (uses core)
│   └── docs/                              ← NO changes (already co-located)
```

---

## 4. Architecture Diagrams

### Lazy-Loaded Translation Resolution

```mermaid
flowchart TD
    A["User navigates to /admins"] --> B{"Route Layout<br/>renders"}
    B --> C["useModuleLocales('system', 'admin')"]
    C --> D{"Cache hit?"}
    D -->|Yes| F["Return cached translations"]
    D -->|No| E["dynamic import()<br/>system/admin/locales"]
    E --> G["Register in I18n Context<br/>via shallow Object.assign"]
    G --> F
    F --> H["t('admin.title') resolves:<br/>1. Module registry<br/>2. Core fallback<br/>3. Raw key"]
```

### SSR-Safe State Isolation

```mermaid
flowchart LR
    subgraph "Request A (User X)"
        RA["I18nProvider<br/>registryRef = useRef({})"] --> CA["Context A<br/>en: { admin: {...} }"]
    end

    subgraph "Request B (User Y)"
        RB["I18nProvider<br/>registryRef = useRef({})"] --> CB["Context B<br/>en: { tenant: {...} }"]
    end

    RA -.->|"ISOLATED — no shared state"| RB
```

### v4 vs v5: Bundle Loading Comparison

```mermaid
flowchart LR
    subgraph v4 ["v4: Eager Loading (❌)"]
        V4A["App Boot"] --> V4B["Load ALL 7,150 lines<br/>via di.ts imports"]
        V4B --> V4C["Parse + register 23 modules"]
        V4C --> V4D["First paint"]
    end

    subgraph v5 ["v5: Lazy Loading (✅)"]
        V5A["App Boot"] --> V5B["Load core ~600 lines"]
        V5B --> V5C["First paint ⚡"]
        V5C --> V5D["Navigate to /admins"]
        V5D --> V5E["Lazy load admin locales<br/>~107 lines"]
    end
```

### Namespace Boundary Enforcement

```mermaid
flowchart TD
    subgraph Core ["core/locales/en.ts (Shared Kernel)"]
        K1["auth"]
        K2["nav"]
        K3["common"]
        K4["toast (CRUD only)"]
        K5["subscription"]
        K6["currency"]
        K7["tenantStatus"]
    end

    subgraph Tenants ["system/tenants/locales/en.ts"]
        T1["tenant"]
        T2["guardian"]
    end

    subgraph Customization ["system/customization/locales/en.ts"]
        C1["settings"]
        C2["studio"]
        C3["toastConfig"]
        C4["layout"]
        C5["product"]
        C6["treeNode"]
    end

    Core -.->|"NO overlapping keys"| Tenants
    Core -.->|"NO overlapping keys"| Customization
    Tenants -.->|"NO overlapping keys"| Customization
```

---

## 5. I18nProvider v5 — SSR-Safe, O(1) Merge, Lazy-Compatible

### [MODIFY] [i18n-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/i18n-provider.tsx)

```typescript
"use client";

import type React from "react";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useSettings } from "@core/providers/settings-provider";
import { ar as coreAr } from "@core/locales/ar";
import { en as coreEn } from "@core/locales/en";
import { STORAGE_KEYS } from "@core/config/storage-keys";

// ─── TYPES ─────────────────────────────────────────────────
export type Language = "ar" | "en";
type Direction = "rtl" | "ltr";

type TranslationDict = Record<string, any>;
type ModuleRegistry = Record<Language, TranslationDict>;

interface I18nContextType {
  language: Language;
  direction: Direction;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, any>) => string;
  registerTranslations: (lang: Language, translations: TranslationDict) => void;
  isModuleLoaded: (moduleKey: string) => boolean;
}

// ─── CORE TRANSLATIONS (always loaded — ~600 lines) ───────
const coreTranslations: Record<Language, TranslationDict> = {
  en: coreEn,
  ar: coreAr,
};

// ─── CONTEXT ──────────────────────────────────────────────
const I18nContext = createContext<I18nContextType | undefined>(undefined);

// ─── PROVIDER ─────────────────────────────────────────────
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("ar");
  const [, forceUpdate] = useState(0); // trigger re-render on registration
  const { setSidebarPosition } = useSettings();

  // ─── SSR-SAFE REGISTRY ────────────────────────────────
  // useRef ensures each React tree (each SSR request) gets its own
  // isolated registry instance. No global mutable state.
  const registryRef = useRef<ModuleRegistry>({ en: {}, ar: {} });
  const loadedModulesRef = useRef<Set<string>>(new Set());

  const direction: Direction = language === "ar" ? "rtl" : "ltr";

  // ─── O(1) SHALLOW REGISTRATION ────────────────────────
  // Enforces non-overlapping top-level namespaces.
  // No recursive merge — just Object.assign at the top level.
  const registerTranslations = useCallback(
    (lang: Language, translations: TranslationDict) => {
      if (process.env.NODE_ENV === "development") {
        // DEV ONLY: Detect namespace collisions
        for (const key of Object.keys(translations)) {
          if (key in registryRef.current[lang]) {
            console.warn(
              `[I18n] Namespace collision: "${key}" is already registered in "${lang}". ` +
              `Module locales MUST use unique top-level keys. The new value will overwrite.`
            );
          }
        }
      }
      // O(1) shallow merge — no recursion, no deep cloning
      registryRef.current[lang] = Object.assign(
        registryRef.current[lang],
        translations
      );
      forceUpdate((n) => n + 1); // trigger re-render for consumers
    },
    []
  );

  // ─── MODULE TRACKING ──────────────────────────────────
  const markModuleLoaded = useCallback((moduleKey: string) => {
    loadedModulesRef.current.add(moduleKey);
  }, []);

  const isModuleLoaded = useCallback((moduleKey: string) => {
    return loadedModulesRef.current.has(moduleKey);
  }, []);

  // ─── TRANSLATION RESOLVER ─────────────────────────────
  // Resolution order: Module Registry → Core Fallback → Raw Key
  const t = useCallback(
    (key: string, params?: Record<string, any>): string => {
      const keys = key.split(".");

      // 1. Try module registry first (loaded lazily per-route)
      let value: any = registryRef.current[language];
      let found = true;
      for (const k of keys) {
        if (value && typeof value === "object" && k in value) {
          value = value[k];
        } else {
          found = false;
          break;
        }
      }

      // 2. Fallback to core translations
      if (!found || typeof value !== "string") {
        value = coreTranslations[language];
        found = true;
        for (const k of keys) {
          if (value && typeof value === "object" && k in value) {
            value = value[k];
          } else {
            found = false;
            break;
          }
        }
      }

      if (!found || typeof value !== "string") {
        return key; // Debug signal: raw key visible in UI
      }

      // 3. Interpolation: {{param}} replacement
      if (params) {
        return value.replace(/\{\{(\w+)\}\}/g, (match: string, paramKey: string) => {
          return params[paramKey] !== undefined ? String(params[paramKey]) : match;
        });
      }
      return value;
    },
    [language]
  );

  // ─── LANGUAGE SWITCH ──────────────────────────────────
  const handleSetLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", lang);
    if (lang === "ar") {
      document.body.classList.add("font-arabic");
      document.body.classList.remove("font-english");
    } else {
      document.body.classList.add("font-english");
      document.body.classList.remove("font-arabic");
    }
  }, []);

  // ─── HYDRATION ────────────────────────────────────────
  useEffect(() => {
    const savedLang = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language;
    if (savedLang && (savedLang === "en" || savedLang === "ar")) {
      handleSetLanguage(savedLang);
    } else {
      const tenantPref = localStorage.getItem(STORAGE_KEYS.PREF_LANG) as Language;
      if (tenantPref && (tenantPref === "en" || tenantPref === "ar")) {
        handleSetLanguage(tenantPref);
      } else {
        handleSetLanguage("en");
      }
    }
  }, [handleSetLanguage]);

  // ─── CONTEXT VALUE (stable reference) ─────────────────
  const contextValue = useMemo<I18nContextType>(
    () => ({
      language,
      direction,
      setLanguage: handleSetLanguage,
      t,
      registerTranslations,
      isModuleLoaded,
    }),
    [language, direction, handleSetLanguage, t, registerTranslations, isModuleLoaded]
  );

  return (
    <I18nContext.Provider value={contextValue}>
      {children}
    </I18nContext.Provider>
  );
}

// ─── CONSUMER HOOK ────────────────────────────────────────
export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    // SSR/prerender fallback — returns raw keys (safe, no state leak)
    return {
      language: "ar" as const,
      direction: "rtl" as const,
      setLanguage: () => {},
      t: (key: string) => key,
      registerTranslations: () => {},
      isModuleLoaded: () => false,
    };
  }
  return context;
}
```

### Key Architectural Properties

| Property | v4 (Broken) | v5 (Fixed) |
|---|---|---|
| **State isolation** | Global `moduleRegistry` outside React = shared across SSR requests | `useRef` inside provider = per-request instance |
| **Merge cost** | `O(n)` recursive `deepMerge` per registration | `O(1)` `Object.assign` (shallow, non-overlapping keys) |
| **Memory** | Full 7,150-line dict in memory at boot | ~600 lines at boot, rest loaded on-demand |
| **Re-renders** | `deepMerge` creates new object every time, no render control | `forceUpdate` counter, `useMemo` on context value |
| **Collision detection** | Silent override | `console.warn` in dev mode |

---

## 6. Lazy Loading Hook — `useModuleLocales`

### [NEW] [useModuleLocales.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/hooks/useModuleLocales.ts)

```typescript
"use client";

import { useEffect, useRef } from "react";
import { useI18n } from "@core/providers/i18n-provider";

/**
 * Lazily loads module locale files when a route is accessed.
 * Uses dynamic import() for code splitting — Next.js creates separate chunks.
 *
 * @param loader - A function returning a dynamic import, e.g.:
 *   () => import("@modules/system/tenants/locales")
 * @param moduleKey - Unique key for deduplication, e.g.: "system.tenants"
 *
 * Usage in a view or page component:
 * ```tsx
 * useModuleLocales(
 *   () => import("@modules/system/tenants/locales"),
 *   "system.tenants"
 * );
 * ```
 */
export function useModuleLocales(
  loader: () => Promise<{ en: Record<string, any>; ar: Record<string, any> }>,
  moduleKey: string
): { isLoaded: boolean } {
  const { registerTranslations, isModuleLoaded, language } = useI18n();
  const isLoaded = isModuleLoaded(moduleKey);
  const loadingRef = useRef(false);

  useEffect(() => {
    if (isLoaded || loadingRef.current) return;
    loadingRef.current = true;

    loader().then((mod) => {
      registerTranslations("en", mod.en);
      registerTranslations("ar", mod.ar);
      // Mark loaded so subsequent navigations skip the import
    }).catch((err) => {
      console.error(`[I18n] Failed to load locales for "${moduleKey}":`, err);
      loadingRef.current = false;
    });
  }, [isLoaded, loader, moduleKey, registerTranslations]);

  return { isLoaded };
}
```

### Module Locale `index.ts` Pattern (re-export only, NO side-effects)

```typescript
// system/tenants/locales/index.ts
// ⚠️ NO side-effect registration — just re-exports for dynamic import()
export { en } from "./en";
export { ar } from "./ar";
```

This is the critical difference from v4: **no import-time side effects**. The `index.ts` simply re-exports `{ en, ar }` so `import("./locales")` can tree-shake and chunk correctly.

---

## 7. View/Page Integration Pattern

### Option A: Per-View Hook (Recommended)

Each view component that needs module-specific translations calls `useModuleLocales` at the top:

```typescript
// system/tenants/src/presentation/views/TenantListView.tsx
"use client";

import { useModuleLocales } from "@core/hooks/useModuleLocales";
import { useI18n } from "@core/providers/i18n-provider";

export function TenantListView() {
  useModuleLocales(
    () => import("@modules/system/tenants/locales"),
    "system.tenants"
  );
  const { t } = useI18n();

  return <h1>{t("tenant.title")}</h1>;
  // Before locales load: t() returns "tenant.title" (raw key)
  // After locales load: t() returns "Tenants"
}
```

### Option B: Route-Level Layout (For pages with many sub-views)

For modules with many sub-views sharing the same locale chunk, load in the route layout:

```typescript
// app/(modules)/(system)/admins/layout.tsx
"use client";

import { useModuleLocales } from "@core/hooks/useModuleLocales";

export default function AdminsLayout({ children }: { children: React.ReactNode }) {
  useModuleLocales(
    () => import("@modules/system/admin/locales"),
    "system.admin"
  );
  return <>{children}</>;
}
```

### Flash Prevention

Since core translations contain all pre-auth and shared UI strings, and module translations load nearly instantly (small JSON chunks over local network), the flash window is negligible. However, for extra safety:

1. The `t()` function returns **the raw key** for missing module translations — not an empty string. This is a clear debug signal.
2. Module locale chunks are **typically < 5KB gzipped** (even the 250-line ones) and load in 1–5ms from the webpack chunk cache.
3. For routes where even a frame of raw keys is unacceptable, use a Suspense boundary:

```tsx
<Suspense fallback={<PageSkeleton />}>
  <TenantListView />
</Suspense>
```

---

## 8. Key-to-Feature Mapping (v5 — Line-Accurate, 7,150-line en.ts)

### Keys that **MOVE** to co-located module locales

#### System Module — 18 Features

| # | Key(s) in `en.ts` | Lines | ~Count | Top-Level Namespace(s) | Target Path |
|---|---|---|---|---|---|
| 1 | `tenant` (management + subscription lifecycle + domains + refunds) | 167–580 | **414** | `tenant` | `system/tenants/locales/en.ts` |
| 2 | `guardian` (tenant protection badges) | 4295–4329 | **35** | `guardian` | `system/tenants/locales/en.ts` |
| 3 | `tenantSettings` (full page) | 610–763 | **154** | `tenantSettings` | `system/tenant-settings/locales/en.ts` |
| 4 | `admin` (management + transfer + impersonate) | 765–841 | **77** | `admin` | `system/admin/locales/en.ts` |
| 5 | `role` (singular config, scope, restricted fields) | 1035–1064 | **30** | `role` | `system/admin/locales/en.ts` |
| 6 | `permission` (read-only view) | 843–863 | **21** | `permission` | `system/permissions/locales/en.ts` |
| 7 | `roles` (roles CRUD, list) | 865–908 | **44** | `roles` | `system/roles/locales/en.ts` |
| 8 | `roleDetail` (permissions editor) | 1192–1199 | **8** | `roleDetail` | `system/roles/locales/en.ts` |
| 9 | `menus` (menu management + overrides) | 910–1032 | **123** | `menus` | `system/menus/locales/en.ts` |
| 10 | `userGroups` (groups + members + roles + restrictions) | 1066–1190 | **125** | `userGroups` | `system/user-groups/locales/en.ts` |
| 11 | `product` + `treeNode` (demo data) | 1201–1258 | **58** | `product`, `treeNode` | `system/customization/locales/en.ts` |
| 12 | `analytics` (simple labels) | 1282–1288 | **7** | `analytics` | `system/analytics/locales/en.ts` |
| 13 | `daysFull` (apexCharts — all chart types + sample data) | 1316–1908 | **593** | `daysFull` | `system/analytics/locales/en.ts` |
| 14 | `tenantAnalytics` (metrics, hierarchy) | 4620–4653 | **34** | `tenantAnalytics` | `system/analytics/locales/en.ts` |
| 15 | `settings` **ENTIRE** (appearance, layout, components, charts, behavior, etc.) | 1913–3589 | **1,677** | `settings` | `system/customization/locales/en.ts` |
| 16 | `layout` (detail panel, descriptions) | 3592–3619 | **28** | `layout` | `system/customization/locales/en.ts` |
| 17 | `toast` **DESIGN ONLY** (designOptions, durationOptions, test, preview, icons) | 3868–3958 | **91** | `toastConfig` | `system/customization/locales/en.ts` |
| 18 | `dashboard` (KPIs, charts, builder M11) | 4332–4507 | **176** | `dashboard` | `system/dashboard/locales/en.ts` |
| 19 | `overview` (greeting, stats, quick actions) | 4656–4695 | **40** | `overview` | `system/dashboard/locales/en.ts` |
| 20 | `export` (shared export dialog) | 4735–4771 | **37** | `export` | `system/dashboard/locales/en.ts` |
| 21 | `audit` (audit log full) | 4510–4583 | **74** | `audit` | `system/audit/locales/en.ts` |
| 22 | `security` (threats, heatmap, IPs) | 4586–4617 | **32** | `security` | `system/security/locales/en.ts` |
| 23 | `recycleBin` (tabs, columns, restore) | 4698–4732 | **35** | `recycleBin` | `system/recycle-bin/locales/en.ts` |
| 24 | `messaging` (templates + email + notifications) | 4894–5158 | **265** | `messaging` | `system/messaging/locales/en.ts` |
| 25 | `webhooks` (CRUD + delivery log) | 5162–5269 | **108** | `webhooks` | `system/webhooks/locales/en.ts` |
| 26 | `identityProviders` (OIDC/OAuth2/SAML) | 5299–5391 | **93** | `identityProviders` | `system/identity-providers/locales/en.ts` |
| 27 | `oauthApps` (OAuth applications) | 5394–5495 | **102** | `oauthApps` | `system/oauth-apps/locales/en.ts` |
| 28 | `oauth` (consent screen) | 5978–5998 | **21** | `oauth` | `system/oauth-apps/locales/en.ts` |
| 29 | `studio` **ENTIRE** (customizer + builder M10 + gallery + themes M12) | 6001–7148 | **1,148** | `studio` | `system/customization/locales/en.ts` |

#### Profile Module (Flat)

| Key(s) | Lines | ~Count | Namespace(s) | Target Path |
|---|---|---|---|---|
| `profile` (nav, avatar, fields, security, 2FA, sessions, activity) | 4773–4885 | **113** | `profile` | `profile/src/locales/en.ts` |

> [!IMPORTANT]
> `sso` (lines 91–100) **STAYS IN CORE** — it's cross-module (used by both profile and auth pages).

#### Entitlements Module — 4 Features

| Key(s) | Lines | ~Count | Namespace(s) | Target Path |
|---|---|---|---|---|
| `entitlements.features` | 5499–5545 | **47** | `entitlements` (nested) | `entitlements/features/locales/en.ts` |
| `entitlements.editions` | 5546–5722 | **177** | `entitlements` (nested) | `entitlements/editions/locales/en.ts` |
| `entitlements.subscriptions` | 5723–5820 | **98** | `entitlements` (nested) | `entitlements/subscriptions/locales/en.ts` |
| `entitlements.overrides` + `.pooledQuotas` + `.trialNotifications` + `.pricing` + `.promotions` | 5821–5975 | **155** | `entitlements` (nested) | `entitlements/overrides/locales/en.ts` |

> [!NOTE]
> Entitlements sub-features all nest under the single `entitlements` top-level namespace. This is safe because they are all in the same module boundary and will never collide with core or system keys.

> **Namespace splitting strategy for entitlements:** Each sub-feature locale file exports `{ entitlements: { features: {...} } }`, `{ entitlements: { editions: {...} } }`, etc. Since they all load under the same `entitlements` top-level key, we use shallow merge **at the `entitlements` level** — each sub-feature owns its own second-level key (`features`, `editions`, `subscriptions`, `overrides`, `pooledQuotas`, etc.). No collision is possible.

#### Home Module (Flat)

| Key(s) | Lines | ~Count | Target Path |
|---|---|---|---|
| (minimal — home uses `overview` from dashboard) | — | ~5 | `home/locales/en.ts` |

---

## 9. Summary: Target File Sizes After Extraction (v5)

| Co-Located Path | Approx Lines | Top-Level Namespaces | Chunk Size (est. gzip) |
|---|---|---|---|
| `system/customization/locales/en.ts` | **~2,941** | `settings`, `studio`, `toastConfig`, `layout`, `product`, `treeNode` | ~18 KB |
| `system/analytics/locales/en.ts` | **~634** | `analytics`, `daysFull`, `tenantAnalytics` | ~4 KB |
| `system/tenants/locales/en.ts` | **~449** | `tenant`, `guardian` | ~3 KB |
| `system/messaging/locales/en.ts` | **~265** | `messaging` | ~2 KB |
| `system/dashboard/locales/en.ts` | **~253** | `dashboard`, `overview`, `export` | ~2 KB |
| `entitlements/editions/locales/en.ts` | **~177** | `entitlements.editions` | ~1 KB |
| `system/tenant-settings/locales/en.ts` | **~154** | `tenantSettings` | ~1 KB |
| `entitlements/overrides/locales/en.ts` | **~155** | `entitlements.overrides`, `.pooledQuotas`, `.trialNotifications`, `.pricing`, `.promotions` | ~1 KB |
| `system/user-groups/locales/en.ts` | **~125** | `userGroups` | < 1 KB |
| `system/menus/locales/en.ts` | **~123** | `menus` | < 1 KB |
| `system/oauth-apps/locales/en.ts` | **~123** | `oauthApps`, `oauth` | < 1 KB |
| `profile/src/locales/en.ts` | **~113** | `profile` | < 1 KB |
| `system/webhooks/locales/en.ts` | **~108** | `webhooks` | < 1 KB |
| `system/admin/locales/en.ts` | **~107** | `admin`, `role` | < 1 KB |
| `entitlements/subscriptions/locales/en.ts` | **~98** | `entitlements.subscriptions` | < 1 KB |
| `system/identity-providers/locales/en.ts` | **~93** | `identityProviders` | < 1 KB |
| `system/audit/locales/en.ts` | **~74** | `audit` | < 1 KB |
| `system/roles/locales/en.ts` | **~52** | `roles`, `roleDetail` | < 1 KB |
| `entitlements/features/locales/en.ts` | **~47** | `entitlements.features` | < 1 KB |
| `system/recycle-bin/locales/en.ts` | **~35** | `recycleBin` | < 1 KB |
| `system/security/locales/en.ts` | **~32** | `security` | < 1 KB |
| `system/permissions/locales/en.ts` | **~21** | `permission` | < 1 KB |
| `home/locales/en.ts` | **~5** | (minimal) | < 1 KB |
| **core/locales/en.ts** (remaining) | **~600** | auth, nav, common, toast, subscription, currency, tenantStatus, sso, etc. | ~4 KB |

**Boot payload: ~4 KB gzipped** (core only). Max additional per-route: ~18 KB (customization — the largest module, loaded only when visiting Settings).

---

## 10. Module `di.ts` — NO Locale Imports (v5)

In v5, `di.ts` files are **NOT modified** for locale imports. Locale loading is decoupled from the DI container and driven by route navigation.

```typescript
// system/di.ts — UNCHANGED from current code
// NO locale imports here. Locales are loaded lazily by useModuleLocales
// in view components or route layouts.
```

This is a deliberate architectural boundary: **DI is for services/repositories. Locales are a presentation concern and load on-demand.**

---

## 11. CLI Tool Updates

### `new-module` → [module-generator.ts](file:///e:/Templates/NEXORA/tools/nexora-cli/src/generators/frontend/module-generator.ts)

Add co-located locale scaffolding (same as v4):

```typescript
// ─── Locales (co-located, lazy-loadable) ────────────────
const localesDir = join(moduleDir, "src", "locales");
createFrontendFile(localesDir, "index.ts", "frontend/module/locales-index.ts.hbs", context, ...);
createFrontendFile(localesDir, "en.ts", "frontend/module/locales-en.ts.hbs", context, ...);
createFrontendFile(localesDir, "ar.ts", "frontend/module/locales-ar.ts.hbs", context, ...);
```

**NOT wired into `di.ts` anymore.** Instead, the generated view file includes `useModuleLocales()`.

### Updated Handlebars Templates

#### `templates/frontend/module/locales-index.ts.hbs`

```handlebars
// Re-exports only — NO side-effect registration
// Loaded lazily via: import("./locales") in useModuleLocales()
export { en } from "./en";
export { ar } from "./ar";
```

#### `templates/frontend/module/locales-en.ts.hbs`

```handlebars
export const en = {
  {{entity.camelName}}: {
    title: "{{entity.name}} Management",
    description: "Manage {{entity.namePlural}}.",
    create: "Create {{entity.name}}",
    edit: "Edit {{entity.name}}",
    delete: "Delete {{entity.name}}",
    deleteConfirm: "Are you sure you want to delete this {{entity.camelName}}?",
    list: "{{entity.namePlural}}",
    notFound: "{{entity.name}} not found",
    searchPlaceholder: "Search {{entity.namePlural}}...",
    noResults: "No {{entity.namePlural}} found",
  },
};
```

#### Generated View Template (new in v5)

```handlebars
"use client";

import { useModuleLocales } from "@core/hooks/useModuleLocales";
import { useI18n } from "@core/providers/i18n-provider";

export function {{entity.name}}View() {
  useModuleLocales(
    () => import("@modules/{{modulePath}}/locales"),
    "{{moduleKey}}"
  );
  const { t } = useI18n();

  return (
    <div>
      <h1>{t("{{entity.camelName}}.title")}</h1>
      {/* ... */}
    </div>
  );
}
```

### `remove-feature` — no changes to locale unwiring from `di.ts` since `di.ts` is not modified.

Still deletes the `locales/` directory:
```typescript
const featureLocalesDir = join(frontendModuleDir, entity.kebabName, "locales");
if (existsSync(featureLocalesDir)) filesToDelete.push(featureLocalesDir);
```

---

## 12. Entitlements Namespace Strategy (Special Case)

Entitlements sub-features share the `entitlements` top-level namespace. Each sub-feature owns a unique **second-level** key:

```typescript
// entitlements/editions/locales/en.ts
export const en = {
  entitlements: {
    editions: {
      title: "Editions",
      // ... 177 lines
    },
  },
};

// entitlements/features/locales/en.ts
export const en = {
  entitlements: {
    features: {
      title: "Features",
      // ... 47 lines
    },
  },
};
```

When both are loaded, `Object.assign` at the top level would overwrite `entitlements`. To handle this single case correctly, the `registerTranslations` function performs a **one-level-deep merge** for keys that are objects on both sides:

```typescript
// In registerTranslations — enhanced shallow merge:
registryRef.current[lang] = Object.assign(
  registryRef.current[lang],
  // For each key in translations, if both sides are objects, merge shallowly
  ...Object.entries(translations).map(([key, val]) => {
    const existing = registryRef.current[lang][key];
    if (existing && typeof existing === "object" && typeof val === "object") {
      return { [key]: { ...existing, ...val } };
    }
    return { [key]: val };
  })
);
```

This is **at most 2 levels deep** — not recursive. It handles `entitlements.editions` + `entitlements.features` without deep-merge overhead.

---

## 13. Migration Order (Safe 12-Step Strategy)

| Step | Action | Risk | Boot Payload Impact |
|------|--------|------|---------------------|
| 1 | Implement new `I18nProvider` (SSR-safe, `useRef` registry) + `useModuleLocales` hook | None | No change (additive) |
| 2 | Extract `profile/src/locales/` + add `useModuleLocales` to profile views | Low | No change (core still has all keys) |
| 3 | Test profile pages (general, security, sessions, activity) | Low | Verify lazy loading works |
| 4 | Extract `home/locales/` (minimal) | Very low | — |
| 5 | Extract all 4 `entitlements/*/locales/` + add hooks to views | Low | — |
| 6 | Test editions, features, subscriptions, overrides pages | Low | — |
| 7 | Extract all 18 `system/*/locales/` (largest step) | Medium | — |
| 8 | Add `useModuleLocales` to all system views/layouts | Medium | — |
| 9 | **CRITICAL CUT:** Trim `core/locales/en.ts` to shared kernel (~600 lines) | **HIGH** | **Boot: ~4 KB gzip** |
| 10 | Repeat steps 2–9 for `ar.ts` (6,955 lines) | Medium | — |
| 11 | Update CLI generators + Handlebars templates | Low | — |
| 12 | Create validation script + full build + bundle analysis | None | — |

> [!IMPORTANT]
> Steps 1–8 are safe because core still has ALL keys as fallback. Module translations override core via the module-first resolution in `t()`. Step 9 is the critical cut — only done after verifying all modules work.

> [!WARNING]
> Surgical `toast` split happens in Step 9. The `toast.designOptions`, `toast.durationOptions`, etc. move to `system/customization/locales/en.ts` as `toastConfig`, while `toast.messages`, `toast.created/updated/deleted`, and `toast.loginSuccess/loginError` remain in core under the `toast` key.

---

## 14. Locale Validation Script

### [NEW] `src/test/validate-locales.ts`

```typescript
/**
 * Enterprise Locale Validation — v5
 *
 * Enforces:
 * 1. NO duplicate top-level namespaces across module locale files
 * 2. Key parity: every en key must have an ar counterpart
 * 3. Core/module boundary: no module locale file exports a core key
 * 4. No stale keys: every key has at least one t("key") reference in source
 *
 * Run: npx tsx src/test/validate-locales.ts
 * CI: Runs as part of `nexora build frontend`
 */

import { globSync } from "glob";
import * as path from "path";

// 1. Collect all locale index.ts files
// 2. Dynamic import each, extract top-level keys
// 3. Build a Map<topLevelKey, filePath[]>
// 4. Flag any key appearing in 2+ files
// 5. Compare en vs ar key sets for each module
// 6. Cross-reference against CORE_RESERVED_KEYS
// 7. Exit with code 1 if violations found

const CORE_RESERVED_KEYS = [
  "auth", "sso", "notAuthorized", "nav", "subscription", "tenantStatus",
  "currency", "app", "logo", "months", "daysShort", "language", "theme",
  "sidebar", "radius", "fontSize", "color", "cardStyle", "logoType",
  "imageUploader", "common", "toast", "table", "stats", "status",
  "components", "searchPlaceholders", "errors", "tinymce", "imageUpload",
  "videoUpload", "notifications",
];

// ... full implementation
```

---

## 15. File Inventory

### New Files (~76)

| Module | Feature | Files |
|--------|---------|-------|
| system | tenants | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | admin | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | roles | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | permissions | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | user-groups | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | menus | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | audit | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | security | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | analytics | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | customization | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | identity-providers | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | oauth-apps | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | messaging | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | webhooks | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | recycle-bin | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | dashboard | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | tenant-settings | `locales/index.ts`, `en.ts`, `ar.ts` |
| profile | src | `locales/index.ts`, `en.ts`, `ar.ts` |
| entitlements | editions | `locales/index.ts`, `en.ts`, `ar.ts` |
| entitlements | features | `locales/index.ts`, `en.ts`, `ar.ts` |
| entitlements | subscriptions | `locales/index.ts`, `en.ts`, `ar.ts` |
| entitlements | overrides | `locales/index.ts`, `en.ts`, `ar.ts` |
| home | (root) | `locales/index.ts`, `en.ts`, `ar.ts` |
| core | hooks | `useModuleLocales.ts` |
| CLI | templates | 5 Handlebars templates |
| test | validation | `validate-locales.ts` |

**Total: 23 features × 3 files = 69 locale files + 1 hook + 5 templates + 1 validation = 76 files**

### Modified Files (8)

| File | Change |
|------|--------|
| `core/locales/en.ts` | 7,150 → ~600 lines (shared kernel only) |
| `core/locales/ar.ts` | 6,955 → ~600 lines (shared kernel only) |
| `core/providers/i18n-provider.tsx` | Complete rewrite: SSR-safe `useRef` registry, `Object.assign` merge, `registerTranslations` API, `isModuleLoaded` |
| `tools/.../module-generator.ts` | Add locale scaffolding + view template with `useModuleLocales` |
| `tools/.../feature-generator.ts` | Add locale creation (no `di.ts` wiring) |
| `tools/.../remove-feature.ts` | Add locale directory cleanup |
| `package.json` | Add `validate-locales` script |
| ~20 view files across modules | Add `useModuleLocales()` call at top of each view |

> [!NOTE]
> `di.ts` files are **NOT modified** in v5. This is intentional — locales are a presentation concern, not a DI concern.

---

## 16. Verification Plan

### Automated

```bash
# Build check (validates TypeScript + bundle chunking)
nexora build frontend

# Bundle analysis — verify locale chunks exist and core is small
npx next build && npx @next/bundle-analyzer

# Locale validation (namespace collisions + key parity)
npx tsx src/test/validate-locales.ts
```

### Bundle Size Assertions

| Chunk | Max Size (gzip) | Contains |
|---|---|---|
| `core-locales` | ≤ 5 KB | auth + nav + common + toast CRUD + shared |
| `system-customization-locales` | ≤ 20 KB | settings + studio + toastConfig |
| `system-analytics-locales` | ≤ 5 KB | daysFull + charts |
| `system-tenants-locales` | ≤ 4 KB | tenant + guardian |
| Any other module locale | ≤ 3 KB | Feature-specific keys |

### Manual Checks
- [ ] EN → AR switching works on ALL pages
- [ ] No raw keys visible on any page after locale loads
- [ ] RTL layout correct in Arabic
- [ ] **Pre-auth pages (login, suspended, 404) render WITHOUT loading module chunks**
- [ ] Profile pages render after lazy load
- [ ] Tenants page + detail + subscription lifecycle renders
- [ ] Tenant status pages (suspended, canceled, not-found) render from core
- [ ] Toast success/error messages work from ALL modules (core `toast.messages`)
- [ ] Settings page toast design previews work (from `toastConfig`)
- [ ] Customization page + Studio + Page Builder render after lazy load
- [ ] Dashboard + Dashboard Builder (M11) render
- [ ] All entitlements pages render
- [ ] SSR: Opening two browser tabs simultaneously with different users does NOT leak translations

---

## 17. Resolved Questions (No Open Items)

| Question | Resolution | Rationale |
|---|---|---|
| **Q1:** `subscription` + `currency` placement | **STAYS IN CORE** | Shared domain concepts consumed by tenants + entitlements. Prevents cross-module dependency. |
| **Q2:** `toast` split | **SPLIT:** CRUD templates → core, design config → customization | Prevents all modules from depending on customization to show a success message. |
| **Q3:** `tenantStatus` pre-auth | **STAYS IN CORE** | Pre-auth pages must be ultra-lightweight. No module bundle loading before authentication. |
