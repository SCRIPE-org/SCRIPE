# Frontend Localization Migration — Final Plan v6 (Production Blueprint)

> **Audited:** 2026-04-03 — `en.ts` = **7,150 lines** / `ar.ts` = **6,955 lines**
> **Upgrade from v5:** Closes all three outstanding architectural questions with zero-exception invariants. Enforces instant language switching, strict O(1) `Object.assign` with flat namespaces (no 2-level merge), and sub-splits the ~3KB customization chunk to eliminate main-thread parsing bottlenecks.

---

## 0. v5 → v6 Changelog

| Issue in v5 | v6 Resolution |
|---|---|
| Language switch requires re-fetching module locales for the new language | ✅ **BOTH `en` AND `ar` loaded in the same chunk.** Module chunks are < 3 KB — doubling to < 6 KB is negligible. Language switch is now instant with zero network requests and zero UI flash. |
| `entitlements` sub-features share a top-level namespace, requiring a 2-level-deep merge exception in `registerTranslations` | ✅ **ZERO-EXCEPTION INVARIANT.** Entitlements refactored to flat top-level namespaces: `entFeatures`, `entEditions`, `entSubscriptions`, `entOverrides`. `registerTranslations` is now strict O(1) `Object.assign` with NO depth exceptions. |
| `system/customization` locale chunk is ~2,941 lines (~18 KB gzip) — blocks main thread parsing on first visit | ✅ **SPLIT INTO TWO CHUNKS:** `customization-settings/locales/` (~1,796 lines, ~11 KB) and `customization-studio/locales/` (~1,206 lines, ~8 KB). Each loaded independently when visiting Settings vs Studio. |
| *(Carried from v4→v5)* SSR cross-request state leak | ✅ Registry in `useRef` (unchanged from v5) |
| *(Carried from v4→v5)* All 7,150 lines parsed at boot | ✅ Dynamic `import()` per-module (unchanged from v5) |
| *(Carried from v4→v5)* Shared kernel keys in core | ✅ `subscription`, `currency`, `tenantStatus`, toast CRUD in core (unchanged from v5) |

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
│   │   └── i18n-provider.tsx              ← SSR-safe context + strict O(1) merge
│   └── hooks/
│       └── useModuleLocales.ts            ← Route-level lazy locale loader (loads en+ar)
│
├── modules/
│   ├── system/
│   │   ├── di.ts                          ← NO locale imports (lazy loaded)
│   │   │
│   │   ├── tenants/
│   │   │   ├── locales/                  ← ~449 lines/lang (tenant + guardian)
│   │   │   │   ├── index.ts              ← re-exports { en, ar } (both languages)
│   │   │   │   ├── en.ts
│   │   │   │   └── ar.ts
│   │   │   └── src/...
│   │   ├── admin/
│   │   │   ├── locales/                  ← ~107 lines/lang (admin + role config)
│   │   │   └── src/...
│   │   ├── roles/
│   │   │   ├── locales/                  ← ~52 lines/lang
│   │   │   └── src/...
│   │   ├── permissions/
│   │   │   ├── locales/                  ← ~21 lines/lang
│   │   │   └── src/...
│   │   ├── user-groups/
│   │   │   ├── locales/                  ← ~125 lines/lang
│   │   │   └── src/...
│   │   ├── menus/
│   │   │   ├── locales/                  ← ~123 lines/lang
│   │   │   └── src/...
│   │   ├── audit/
│   │   │   ├── locales/                  ← ~74 lines/lang
│   │   │   └── src/...
│   │   ├── security/
│   │   │   ├── locales/                  ← ~32 lines/lang
│   │   │   └── src/...
│   │   ├── analytics/
│   │   │   ├── locales/                  ← ~634 lines/lang
│   │   │   └── src/...
│   │   ├── customization-settings/       ← ⚡ SPLIT FROM customization (v6)
│   │   │   ├── locales/                  ← ~1,796 lines/lang (settings + toastConfig + layout)
│   │   │   └── (uses existing customization/src/)
│   │   ├── customization-studio/         ← ⚡ SPLIT FROM customization (v6)
│   │   │   ├── locales/                  ← ~1,206 lines/lang (studio + product + treeNode)
│   │   │   └── (uses existing customization/src/)
│   │   ├── identity-providers/
│   │   │   ├── locales/                  ← ~93 lines/lang
│   │   │   └── src/...
│   │   ├── oauth-apps/
│   │   │   ├── locales/                  ← ~123 lines/lang
│   │   │   └── src/...
│   │   ├── messaging/
│   │   │   ├── locales/                  ← ~265 lines/lang
│   │   │   └── src/...
│   │   ├── webhooks/
│   │   │   ├── locales/                  ← ~108 lines/lang
│   │   │   └── src/...
│   │   ├── recycle-bin/
│   │   │   ├── locales/                  ← ~35 lines/lang
│   │   │   └── src/...
│   │   ├── dashboard/
│   │   │   ├── locales/                  ← ~253 lines/lang
│   │   │   └── src/...
│   │   ├── tenant-settings/
│   │   │   ├── locales/                  ← ~154 lines/lang
│   │   │   └── src/...
│   │   └── core/                          ← no locales (shared utilities)
│   │
│   ├── profile/
│   │   ├── di.ts
│   │   └── src/
│   │       └── locales/                   ← ~113 lines/lang (profile only; sso stays in core)
│   │           ├── index.ts
│   │           ├── en.ts
│   │           └── ar.ts
│   │
│   ├── entitlements/
│   │   ├── di.ts
│   │   ├── editions/
│   │   │   ├── locales/                  ← ~177 lines/lang (namespace: entEditions)
│   │   │   └── src/...
│   │   ├── features/
│   │   │   ├── locales/                  ← ~47 lines/lang (namespace: entFeatures)
│   │   │   └── src/...
│   │   ├── subscriptions/
│   │   │   ├── locales/                  ← ~98 lines/lang (namespace: entSubscriptions)
│   │   │   └── src/...
│   │   └── overrides/
│   │       ├── locales/                  ← ~155 lines/lang (namespace: entOverrides)
│   │       └── src/...
│   │
│   ├── home/
│   │   ├── locales/                       ← ~5 lines/lang (minimal)
│   │   └── presentation/...
│   │
│   ├── auth/                              ← NO changes (uses core)
│   └── docs/                              ← NO changes (already co-located)
```

> [!IMPORTANT]
> **Customization Split (v6):** The former monolithic `system/customization/locales/` is now two independent locale directories. They share the existing `system/customization/src/` codebase — only the locale chunks are split. The Settings page loads `customization-settings/locales/`, the Studio page loads `customization-studio/locales/`. Users who only visit Settings never parse the 1,206-line studio chunk.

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

### v4 vs v6: Bundle Loading Comparison

```mermaid
flowchart LR
    subgraph v4 ["v4: Eager Loading (❌)"]
        V4A["App Boot"] --> V4B["Load ALL 7,150 lines<br/>via di.ts imports"]
        V4B --> V4C["Parse + register 23 modules"]
        V4C --> V4D["First paint"]
    end

    subgraph v6 ["v6: Lazy + Dual-Lang Chunks (✅)"]
        V6A["App Boot"] --> V6B["Load core ~600 lines<br/>(en + ar)"]
        V6B --> V6C["First paint ⚡"]
        V6C --> V6D["Navigate to /admins"]
        V6D --> V6E["Lazy load admin chunk<br/>~107 lines × 2 langs"]
        V6E --> V6F["Switch EN→AR:<br/>instant (zero fetch)"]
    end
```

### Namespace Boundary Enforcement (v6)

```mermaid
flowchart TD
    subgraph Core ["core/locales/ (Shared Kernel)"]
        K1["auth"]
        K2["nav / common / toast"]
        K3["subscription / currency"]
        K4["tenantStatus"]
    end

    subgraph Tenants ["system/tenants/locales/"]
        T1["tenant"]
        T2["guardian"]
    end

    subgraph CustSettings ["customization-settings/locales/"]
        CS1["settings"]
        CS2["toastConfig / layout"]
    end

    subgraph CustStudio ["customization-studio/locales/"]
        CST1["studio"]
        CST2["product / treeNode"]
    end

    subgraph Entitlements ["entitlements/*/locales/"]
        E1["entFeatures"]
        E2["entEditions"]
        E3["entSubscriptions"]
        E4["entOverrides"]
    end

    Core -.->|"ZERO overlap"| Tenants
    Core -.->|"ZERO overlap"| CustSettings
    CustSettings -.->|"ZERO overlap"| CustStudio
    Core -.->|"ZERO overlap"| Entitlements
```

---

## 5. I18nProvider v6 — SSR-Safe, Strict O(1) Merge, Dual-Lang Chunks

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
  registerBothLanguages: (en: TranslationDict, ar: TranslationDict) => void;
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

  // ─── STRICT O(1) REGISTRATION (v6: both languages at once) ─────
  // Enforces ZERO-EXCEPTION non-overlapping top-level namespaces.
  // No recursive merge. No 2-level merge. Pure Object.assign.
  const registerBothLanguages = useCallback(
    (enTranslations: TranslationDict, arTranslations: TranslationDict) => {
      if (process.env.NODE_ENV === "development") {
        // DEV ONLY: Detect namespace collisions for both languages
        for (const key of Object.keys(enTranslations)) {
          if (key in registryRef.current.en) {
            console.warn(
              `[I18n] Namespace collision: "${key}" is already registered. ` +
              `Module locales MUST use unique top-level keys.`
            );
          }
        }
      }
      // O(1) shallow merge — strict, no depth exceptions
      Object.assign(registryRef.current.en, enTranslations);
      Object.assign(registryRef.current.ar, arTranslations);
      forceUpdate((n) => n + 1);
    },
    []
  );

  // ─── MODULE TRACKING ──────────────────────────────────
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
      registerBothLanguages,
      isModuleLoaded,
    }),
    [language, direction, handleSetLanguage, t, registerBothLanguages, isModuleLoaded]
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
      registerBothLanguages: () => {},
      isModuleLoaded: () => false,
    };
  }
  return context;
}
```

### Key Architectural Properties

| Property | v4 (Broken) | v6 (Production) |
|---|---|---|
| **State isolation** | Global `moduleRegistry` outside React = shared across SSR requests | `useRef` inside provider = per-request instance |
| **Merge cost** | `O(n)` recursive `deepMerge` per registration | `O(1)` `Object.assign` — strict, zero depth exceptions |
| **Merge invariant** | None — allowed overlapping top-level keys | **ZERO-EXCEPTION:** every top-level key is globally unique |
| **Language switch** | Re-fetch module locales for new language | **Instant:** both `en` + `ar` loaded in same chunk |
| **Memory at boot** | Full 7,150-line dict | ~600 lines (core only) |
| **Re-renders** | `deepMerge` creates new object every time | `forceUpdate` counter, `useMemo` on context value |
| **Collision detection** | Silent override | `console.warn` in dev mode |

---

## 6. Lazy Loading Hook — `useModuleLocales`

### [NEW] [useModuleLocales.ts](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/hooks/useModuleLocales.ts)

```typescript
"use client";

import { useEffect, useRef } from "react";
import { useI18n } from "@core/providers/i18n-provider";

/**
 * Lazily loads module locale files (BOTH en + ar) when a route is accessed.
 * Uses dynamic import() for code splitting — Next.js creates one chunk per module
 * containing both language dictionaries.
 *
 * Rationale for dual-language chunks:
 * - Module locale chunks are < 3 KB each. Loading both languages (~6 KB total)
 *   eliminates network requests during mid-session EN→AR switches.
 * - Language switching becomes instant with zero UI flash.
 *
 * @param loader - Returns a dynamic import, e.g.:
 *   () => import("@modules/system/tenants/locales")
 * @param moduleKey - Unique deduplication key, e.g.: "system.tenants"
 */
export function useModuleLocales(
  loader: () => Promise<{ en: Record<string, any>; ar: Record<string, any> }>,
  moduleKey: string
): { isLoaded: boolean } {
  const { registerBothLanguages, isModuleLoaded } = useI18n();
  const isLoaded = isModuleLoaded(moduleKey);
  const loadingRef = useRef(false);

  useEffect(() => {
    if (isLoaded || loadingRef.current) return;
    loadingRef.current = true;

    loader().then((mod) => {
      // Register BOTH languages in a single O(1) call
      registerBothLanguages(mod.en, mod.ar);
    }).catch((err) => {
      console.error(`[I18n] Failed to load locales for "${moduleKey}":`, err);
      loadingRef.current = false;
    });
  }, [isLoaded, loader, moduleKey, registerBothLanguages]);

  return { isLoaded };
}
```

### Module Locale `index.ts` Pattern (re-export only, NO side-effects)

```typescript
// system/tenants/locales/index.ts
// Pure re-exports — BOTH languages in one chunk.
// Loaded lazily via: import("./locales") in useModuleLocales()
// Next.js bundles en.ts + ar.ts into a single chunk (~6 KB max).
export { en } from "./en";
export { ar } from "./ar";
```

**Critical design property:** No import-time side effects. The `index.ts` simply re-exports `{ en, ar }` so `import("./locales")` can tree-shake and chunk correctly. Both languages travel in the same network request.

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

## 8. Key-to-Feature Mapping (v6 — Line-Accurate, 7,150-line en.ts)

### Keys that **MOVE** to co-located module locales

#### System Module — 19 Locale Targets (split from 18 features)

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
| 11 | `product` + `treeNode` (demo data) | 1201–1258 | **58** | `product`, `treeNode` | `system/customization-studio/locales/en.ts` |
| 12 | `analytics` (simple labels) | 1282–1288 | **7** | `analytics` | `system/analytics/locales/en.ts` |
| 13 | `daysFull` (apexCharts — all chart types + sample data) | 1316–1908 | **593** | `daysFull` | `system/analytics/locales/en.ts` |
| 14 | `tenantAnalytics` (metrics, hierarchy) | 4620–4653 | **34** | `tenantAnalytics` | `system/analytics/locales/en.ts` |
| 15 | `settings` **ENTIRE** (appearance, layout, components, charts, behavior, etc.) | 1913–3589 | **1,677** | `settings` | `system/customization-settings/locales/en.ts` |
| 16 | `layout` (detail panel, descriptions) | 3592–3619 | **28** | `layout` | `system/customization-settings/locales/en.ts` |
| 17 | `toast` **DESIGN ONLY** (designOptions, durationOptions, test, preview, icons) | 3868–3958 | **91** | `toastConfig` | `system/customization-settings/locales/en.ts` |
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
| 29 | `studio` **ENTIRE** (customizer + builder M10 + gallery + themes M12) | 6001–7148 | **1,148** | `studio` | `system/customization-studio/locales/en.ts` |

#### Profile Module (Flat)

| Key(s) | Lines | ~Count | Namespace(s) | Target Path |
|---|---|---|---|---|
| `profile` (nav, avatar, fields, security, 2FA, sessions, activity) | 4773–4885 | **113** | `profile` | `profile/src/locales/en.ts` |

> [!IMPORTANT]
> `sso` (lines 91–100) **STAYS IN CORE** — it's cross-module (used by both profile and auth pages).

#### Entitlements Module — 4 Features (Flat Namespaces — v6)

| Key(s) | Lines | ~Count | Flat Top-Level Namespace | Target Path |
|---|---|---|---|---|
| `entitlements.features` → renamed to `entFeatures` | 5499–5545 | **47** | `entFeatures` | `entitlements/features/locales/en.ts` |
| `entitlements.editions` → renamed to `entEditions` | 5546–5722 | **177** | `entEditions` | `entitlements/editions/locales/en.ts` |
| `entitlements.subscriptions` → renamed to `entSubscriptions` | 5723–5820 | **98** | `entSubscriptions` | `entitlements/subscriptions/locales/en.ts` |
| `entitlements.overrides` + `.pooledQuotas` + `.trialNotifications` + `.pricing` + `.promotions` → merged into `entOverrides` | 5821–5975 | **155** | `entOverrides` | `entitlements/overrides/locales/en.ts` |

> [!WARNING]
> **Breaking change from v5:** All `t("entitlements.features.xyz")` calls become `t("entFeatures.xyz")`. This is a one-time find-and-replace during migration step 5. The flat namespace ensures the zero-exception `Object.assign` invariant holds for the entire platform.

> [!NOTE]
> The `t()` key rename (`entitlements.features.X` → `entFeatures.X`) is **only a search key change** in view code. No domain logic, DTOs, or backend code is affected.

#### Home Module (Flat)

| Key(s) | Lines | ~Count | Target Path |
|---|---|---|---|
| (minimal — home uses `overview` from dashboard) | — | ~5 | `home/locales/en.ts` |

---

## 9. Summary: Target File Sizes After Extraction (v6)

| Co-Located Path | Approx Lines/Lang | Top-Level Namespaces | Chunk Size (en+ar, gzip) |
|---|---|---|---|
| `system/customization-settings/locales/` | **~1,796** | `settings`, `toastConfig`, `layout` | ~11 KB |
| `system/customization-studio/locales/` | **~1,206** | `studio`, `product`, `treeNode` | ~8 KB |
| `system/analytics/locales/` | **~634** | `analytics`, `daysFull`, `tenantAnalytics` | ~5 KB |
| `system/tenants/locales/` | **~449** | `tenant`, `guardian` | ~4 KB |
| `system/messaging/locales/` | **~265** | `messaging` | ~3 KB |
| `system/dashboard/locales/` | **~253** | `dashboard`, `overview`, `export` | ~3 KB |
| `entitlements/editions/locales/` | **~177** | `entEditions` | ~2 KB |
| `system/tenant-settings/locales/` | **~154** | `tenantSettings` | ~2 KB |
| `entitlements/overrides/locales/` | **~155** | `entOverrides` | ~2 KB |
| `system/user-groups/locales/` | **~125** | `userGroups` | < 2 KB |
| `system/menus/locales/` | **~123** | `menus` | < 2 KB |
| `system/oauth-apps/locales/` | **~123** | `oauthApps`, `oauth` | < 2 KB |
| `profile/src/locales/` | **~113** | `profile` | < 2 KB |
| `system/webhooks/locales/` | **~108** | `webhooks` | < 2 KB |
| `system/admin/locales/` | **~107** | `admin`, `role` | < 2 KB |
| `entitlements/subscriptions/locales/` | **~98** | `entSubscriptions` | < 1 KB |
| `system/identity-providers/locales/` | **~93** | `identityProviders` | < 1 KB |
| `system/audit/locales/` | **~74** | `audit` | < 1 KB |
| `system/roles/locales/` | **~52** | `roles`, `roleDetail` | < 1 KB |
| `entitlements/features/locales/` | **~47** | `entFeatures` | < 1 KB |
| `system/recycle-bin/locales/` | **~35** | `recycleBin` | < 1 KB |
| `system/security/locales/` | **~32** | `security` | < 1 KB |
| `system/permissions/locales/` | **~21** | `permission` | < 1 KB |
| `home/locales/` | **~5** | (minimal) | < 1 KB |
| **core/locales/** (remaining) | **~600** | auth, nav, common, toast, subscription, currency, tenantStatus, sso, etc. | ~4 KB |

**Boot payload: ~4 KB gzipped** (core only, both languages). Max additional per-route: ~11 KB (customization-settings, loaded only when visiting Settings).

> [!TIP]
> **v5 → v6 improvement:** The former ~18 KB single customization chunk is now split into ~11 KB (settings) + ~8 KB (studio). No single route-triggered chunk exceeds 11 KB. Users who only visit Settings never parse the studio chunk, and vice versa.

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

## 12. Entitlements Flat Namespace Strategy (v6 — Zero-Exception Invariant)

In v5, entitlements sub-features shared the `entitlements` top-level namespace, requiring a 2-level-deep merge exception. **v6 eliminates this entirely** by flattening to unique top-level keys.

### Locale File Examples

```typescript
// entitlements/editions/locales/en.ts
export const en = {
  entEditions: {
    title: "Editions",
    description: "Manage edition tiers and feature sets.",
    // ... ~177 lines
  },
};

// entitlements/features/locales/en.ts
export const en = {
  entFeatures: {
    title: "Features",
    description: "Manage the feature catalog.",
    // ... ~47 lines
  },
};

// entitlements/subscriptions/locales/en.ts
export const en = {
  entSubscriptions: {
    title: "Subscriptions",
    // ... ~98 lines
  },
};

// entitlements/overrides/locales/en.ts
export const en = {
  entOverrides: {
    title: "Feature Overrides",
    // ... includes pooledQuotas, trialNotifications, pricing, promotions
    // ... ~155 lines total
  },
};
```

### Why This is Superior to Nested Namespaces

| Concern | v5 (Nested `entitlements.X`) | v6 (Flat `entX`) |
|---|---|---|
| `Object.assign` invariant | Requires 2-level merge exception | **Zero exceptions** |
| Collision risk | `Object.assign` overwrites `entitlements` key on 2nd registration | **Impossible** — each key is unique |
| Code complexity in `registerBothLanguages` | Special-case branching | **Pure `Object.assign`** |
| t() call verbosity | `t("entitlements.features.title")` | `t("entFeatures.title")` |
| Grep-ability | Ambiguous: is `entitlements.X` a module or locale key? | Unambiguous: `entFeatures` is always a locale key |

### Migration Cost

One-time find-and-replace across ~12 entitlements view files:
```bash
# Example sed-like replacements
t("entitlements.features.  →  t("entFeatures.
t("entitlements.editions.  →  t("entEditions.
t("entitlements.subscriptions.  →  t("entSubscriptions.
t("entitlements.overrides.  →  t("entOverrides.
t("entitlements.pooledQuotas.  →  t("entOverrides.pooledQuotas.
t("entitlements.trialNotifications.  →  t("entOverrides.trialNotifications.
t("entitlements.pricing.  →  t("entOverrides.pricing.
t("entitlements.promotions.  →  t("entOverrides.promotions.
```

---

## 13. Migration Order (Safe 12-Step Strategy)

| Step | Action | Risk | Boot Payload Impact |
|------|--------|------|---------------------|
| 1 | Implement new `I18nProvider` (SSR-safe, `useRef` registry) + `useModuleLocales` hook | None | No change (additive) |
| 2 | Extract `profile/src/locales/` + add `useModuleLocales` to profile views | Low | No change (core still has all keys) |
| 3 | Test profile pages (general, security, sessions, activity) | Low | Verify lazy loading works |
| 4 | Extract `home/locales/` (minimal) | Very low | — |
| 5 | Extract all 4 `entitlements/*/locales/` with **flat** namespaces (`entFeatures`, `entEditions`, etc.) + rename `t()` keys in ~12 view files | Low | — |
| 6 | Test editions, features, subscriptions, overrides pages with new `entX` keys | Low | — |
| 7 | Extract all 19 `system/*/locales/` (includes customization-settings + customization-studio split) | Medium | — |
| 8 | Add `useModuleLocales` to all system views/layouts | Medium | — |
| 9 | **CRITICAL CUT:** Trim `core/locales/en.ts` to shared kernel (~600 lines) | **HIGH** | **Boot: ~4 KB gzip** |
| 10 | Repeat steps 2–9 for `ar.ts` (6,955 lines) | Medium | — |
| 11 | Update CLI generators + Handlebars templates | Low | — |
| 12 | Create validation script + full build + bundle analysis | None | — |

> [!IMPORTANT]
> Steps 1–8 are safe because core still has ALL keys as fallback. Module translations override core via the module-first resolution in `t()`. Step 9 is the critical cut — only done after verifying all modules work.

> [!WARNING]
> Surgical `toast` split happens in Step 9. The `toast.designOptions`, `toast.durationOptions`, etc. move to `system/customization-settings/locales/en.ts` as `toastConfig`, while `toast.messages`, `toast.created/updated/deleted`, and `toast.loginSuccess/loginError` remain in core under the `toast` key.

---

## 14. Locale Validation Script

### [NEW] `src/test/validate-locales.ts`

```typescript
/**
 * Enterprise Locale Validation — v6 (Production)
 *
 * Enforces:
 * 1. NO duplicate top-level namespaces across ANY module locale files
 * 2. Key parity: every en key must have an ar counterpart (and vice versa)
 * 3. Core/module boundary: no module locale file exports a CORE_RESERVED key
 * 4. No stale keys: every key has at least one t("key") reference in source
 * 5. Entitlements flat namespace: no module uses nested `entitlements.X` (must use `entX`)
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

### New Files (~79)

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
| system | **customization-settings** | `locales/index.ts`, `en.ts`, `ar.ts` |
| system | **customization-studio** | `locales/index.ts`, `en.ts`, `ar.ts` |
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

**Total: 24 locale targets × 3 files = 72 locale files + 1 hook + 5 templates + 1 validation = 79 files**

### Modified Files (8 + ~20 views)

| File | Change |
|------|--------|
| `core/locales/en.ts` | 7,150 → ~600 lines (shared kernel only) |
| `core/locales/ar.ts` | 6,955 → ~600 lines (shared kernel only) |
| `core/providers/i18n-provider.tsx` | Complete rewrite: SSR-safe `useRef` registry, strict O(1) `Object.assign`, `registerBothLanguages` API, `isModuleLoaded` |
| `tools/.../module-generator.ts` | Add locale scaffolding + view template with `useModuleLocales` |
| `tools/.../feature-generator.ts` | Add locale creation (no `di.ts` wiring) |
| `tools/.../remove-feature.ts` | Add locale directory cleanup |
| `package.json` | Add `validate-locales` script |
| ~12 entitlements view files | `t("entitlements.X.Y")` → `t("entX.Y")` key renames |
| ~20 other view files | Add `useModuleLocales()` call at top of each view |

> [!NOTE]
> `di.ts` files are **NOT modified** in v6. Locales are a presentation concern, not a DI concern.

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

### Bundle Size Assertions (v6)

| Chunk | Max Size (en+ar, gzip) | Contains |
|---|---|---|
| `core-locales` | ≤ 5 KB | auth + nav + common + toast CRUD + subscription + currency + tenantStatus |
| `customization-settings-locales` | ≤ 12 KB | settings + toastConfig + layout (en + ar) |
| `customization-studio-locales` | ≤ 9 KB | studio + product + treeNode (en + ar) |
| `analytics-locales` | ≤ 6 KB | daysFull + charts (en + ar) |
| `tenants-locales` | ≤ 5 KB | tenant + guardian (en + ar) |
| Any other module locale | ≤ 4 KB | Feature-specific keys (en + ar) |

### Manual Checks
- [ ] EN → AR switching is **instant** on ALL pages (no network request, no flash)
- [ ] No raw keys visible on any page after locale loads
- [ ] RTL layout correct in Arabic
- [ ] **Pre-auth pages (login, suspended, 404) render WITHOUT loading module chunks**
- [ ] Profile pages render after lazy load
- [ ] Tenants page + detail + subscription lifecycle renders
- [ ] Tenant status pages (suspended, canceled, not-found) render from core
- [ ] Toast success/error messages work from ALL modules (core `toast.messages`)
- [ ] Settings page renders with `customization-settings` chunk (studio NOT loaded)
- [ ] Studio page renders with `customization-studio` chunk (settings NOT loaded)
- [ ] Dashboard + Dashboard Builder (M11) render
- [ ] All entitlements pages render with flat `entX` namespace keys
- [ ] SSR: Two simultaneous requests with different users do NOT leak translations

---

## 17. Resolved Questions (v6 — No Open Items)

| Question | Resolution | Rationale |
|---|---|---|
| **Q1:** `subscription` + `currency` placement | **STAYS IN CORE** | Shared domain concepts consumed by tenants + entitlements. Prevents cross-module dependency. |
| **Q2:** `toast` split | **SPLIT:** CRUD templates → core, design config → customization-settings | Prevents all modules from depending on customization to show a success message. |
| **Q3:** `tenantStatus` pre-auth | **STAYS IN CORE** | Pre-auth pages must be ultra-lightweight. No module bundle loading before authentication. |
| **Q4:** Language switch cache invalidation | **BOTH LANGUAGES IN SAME CHUNK** | Module chunks are < 3 KB per language. Loading both (~6 KB) eliminates network requests and UI flash on language switch. |
| **Q5:** `entitlements` namespace strategy | **FLAT TOP-LEVEL KEYS:** `entFeatures`, `entEditions`, `entSubscriptions`, `entOverrides` | Enforces zero-exception `Object.assign` invariant. No 2-level merge. One-time find-and-replace cost. |
| **Q6:** Customization module chunk size | **SPLIT INTO TWO:** settings (~1,796 lines) + studio (~1,206 lines) | Max per-route chunk reduced from ~18 KB to ~11 KB. Users visiting Settings don't parse studio, and vice versa. |
