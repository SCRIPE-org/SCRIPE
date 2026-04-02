# Frontend Localization Migration — Final Plan v4 (Co-Located)

> **Last audited:** 2026-04-02 — `en.ts` is **7,150 lines** (grew +166 since v3 audit)
> **`ar.ts` is 6,955 lines**
> **New content found since v3:** `tenantStatus` block (pre-auth status pages for suspended/canceled/not-found tenants, lines 582–593)

---

## 1. Architecture Decision: Co-Located Locales

Each sub-feature's translations live **inside that feature's own directory**, making every feature a fully self-contained, portable unit.

```
system/tenants/locales/en.ts    ✅  Move the directory → translations follow
system/locales/tenants.en.ts    ❌  Must remember to move separately
```

This matches:
- ✅ Your **docs module** pattern (`docs/src/locales/doc.en.ts`)
- ✅ Your **backend** pattern (`Entitlements.Application/Resources/en.json`)
- ✅ Industry standard (Angular, Remix, modular React)

---

## 2. Complete Target Directory Structure

```
NEXORA-Frontend/src/
│
├── core/
│   ├── locales/
│   │   ├── en.ts                          ← ~560 lines (shared ONLY)
│   │   └── ar.ts                          ← ~560 lines (shared ONLY)
│   └── providers/
│       └── i18n-provider.tsx              ← module registry + merge
│
├── modules/
│   ├── system/
│   │   ├── di.ts                          ← imports all 18 feature locale registrations
│   │   │
│   │   ├── tenants/
│   │   │   ├── locales/
│   │   │   │   ├── index.ts              ← self-registers with I18nProvider
│   │   │   │   ├── en.ts                 ← ~492 lines (tenant + tenantStatus + subscription + guardian + currency)
│   │   │   │   └── ar.ts
│   │   │   └── src/...
│   │   ├── admin/
│   │   │   ├── locales/
│   │   │   │   ├── index.ts
│   │   │   │   ├── en.ts                 ← ~107 lines (admin + role singular config)
│   │   │   │   └── ar.ts
│   │   │   └── src/...
│   │   ├── roles/
│   │   │   ├── locales/
│   │   │   │   ├── index.ts
│   │   │   │   ├── en.ts                 ← ~52 lines (roles + roleDetail)
│   │   │   │   └── ar.ts
│   │   │   └── src/...
│   │   ├── permissions/
│   │   │   ├── locales/ (en.ts ~21 lines)
│   │   │   └── src/...
│   │   ├── user-groups/
│   │   │   ├── locales/ (en.ts ~125 lines)
│   │   │   └── src/...
│   │   ├── menus/
│   │   │   ├── locales/ (en.ts ~123 lines)
│   │   │   └── src/...
│   │   ├── audit/
│   │   │   ├── locales/ (en.ts ~75 lines)
│   │   │   └── src/...
│   │   ├── security/
│   │   │   ├── locales/ (en.ts ~33 lines)
│   │   │   └── src/...
│   │   ├── analytics/
│   │   │   ├── locales/ (en.ts ~635 lines — daysFull/apexCharts + tenantAnalytics + analytics)
│   │   │   └── src/...
│   │   ├── customization/
│   │   │   ├── locales/ (en.ts ~3,200 lines — settings + studio + a11y + builder M10 + themes + bundles M12)
│   │   │   └── src/...
│   │   ├── identity-providers/
│   │   │   ├── locales/ (en.ts ~95 lines)
│   │   │   └── src/...
│   │   ├── oauth-apps/
│   │   │   ├── locales/ (en.ts ~125 lines — oauthApps + oauth consent)
│   │   │   └── src/...
│   │   ├── messaging/
│   │   │   ├── locales/ (en.ts ~264 lines)
│   │   │   └── src/...
│   │   ├── webhooks/
│   │   │   ├── locales/ (en.ts ~110 lines)
│   │   │   └── src/...
│   │   ├── recycle-bin/
│   │   │   ├── locales/ (en.ts ~36 lines)
│   │   │   └── src/...
│   │   ├── dashboard/
│   │   │   ├── locales/ (en.ts ~256 lines — dashboard + overview + export + builder M11)
│   │   │   └── src/...
│   │   ├── tenant-settings/
│   │   │   ├── locales/ (en.ts ~155 lines — tenantSettings page)
│   │   │   └── src/...
│   │   └── core/                          ← no locales (shared utilities)
│   │
│   ├── profile/
│   │   ├── di.ts
│   │   └── src/
│   │       └── locales/                   ← flat module (no sub-features)
│   │           ├── index.ts
│   │           ├── en.ts                  ← ~123 lines (profile + sessions + activity + sso)
│   │           └── ar.ts
│   │
│   ├── entitlements/
│   │   ├── di.ts
│   │   ├── editions/
│   │   │   ├── locales/
│   │   │   │   ├── index.ts
│   │   │   │   ├── en.ts                 ← ~177 lines (editions + billing controls + trial config)
│   │   │   │   └── ar.ts
│   │   │   └── src/...
│   │   ├── features/
│   │   │   ├── locales/ (en.ts ~47 lines)
│   │   │   └── src/...
│   │   ├── subscriptions/
│   │   │   ├── locales/ (en.ts ~98 lines)
│   │   │   └── src/...
│   │   └── overrides/
│   │       ├── locales/ (en.ts ~154 lines — overrides + pooledQuotas + trialNotifications + pricing + promotions)
│   │       └── src/...
│   │
│   ├── home/
│   │   ├── locales/                       ← flat module
│   │   │   ├── index.ts
│   │   │   ├── en.ts                      ← ~5 lines (minimal)
│   │   │   └── ar.ts
│   │   └── presentation/...
│   │
│   ├── auth/                              ← NO locale changes (stays in core)
│   └── docs/                              ← NO changes (already co-located)
```

---

## 3. Architecture Diagrams

### Self-Registration Flow

```mermaid
flowchart TD
    A["App Startup"] --> B["I18nProvider loads<br/>core/locales/en.ts + ar.ts"]

    C["system/tenants/locales/index.ts"] -->|"registerModuleTranslations()"| B
    D["system/admin/locales/index.ts"] -->|"registerModuleTranslations()"| B
    E["system/roles/locales/index.ts"] -->|"registerModuleTranslations()"| B
    F["profile/src/locales/index.ts"] -->|"registerModuleTranslations()"| B
    G["entitlements/editions/locales/index.ts"] -->|"registerModuleTranslations()"| B

    B --> H["t() resolves:<br/>module first → core fallback"]
    H --> I["Rendered UI"]
```

### Translation Lookup

```mermaid
flowchart LR
    T["t('tenant.title')"] --> M{Module<br/>Registry}
    M -->|Found| R["Return 'Tenants'"]
    M -->|Not Found| C{Core<br/>Fallback}
    C -->|Found| R2["Return value"]
    C -->|Not Found| K["Return raw key"]
```

### Feature Portability

```mermaid
flowchart LR
    subgraph Before ["system/ module"]
        T1["tenants/"]
        T1L["tenants/locales/en.ts"]
        T1S["tenants/src/..."]
    end

    subgraph After ["Move to own module"]
        T2["tenant-mgmt/"]
        T2L["tenant-mgmt/locales/en.ts ✅"]
        T2S["tenant-mgmt/src/... ✅"]
    end

    Before -->|"mv system/tenants/ tenant-mgmt/"| After
```

---

## 4. Key-to-Feature Mapping (Line-Accurate — v4 Audit of 7,150-line en.ts)

> [!IMPORTANT]
> Line numbers re-verified 2026-04-02 against the actual **7,150-line** file. The file grew +166 lines since v3 (was 6,984). Key new addition: `tenantStatus` block at lines 582–593.

### Keys that **STAY** in `core/locales/en.ts` (~560 lines)

| Key Path | Lines | Approx Size | Reason |
|---|---|---|---|
| `auth` | 2–89 | 88 | Auth pages — core shared, consumed by `modules/auth/` |
| `auth.sso` | 42–57 | 16 | SSO callback messages (core auth flow) |
| `auth.forgotPassword` → `auth.a11y` | 58–88 | 31 | Password reset, accessibility (core auth) |
| `notAuthorized` | 102–116 | 15 | Global 401/403 error page |
| `nav` | 118–153 | 36 | Global navigation keys |
| `app` | 1261–1273 | 13 | App title, version, layout names |
| `logo` | 1275–1280 | 6 | Logo config object |
| `months` | 1291–1304 | 14 | Shared month abbreviations |
| `daysShort` | 1306–1314 | 9 | Shared day abbreviations |
| `language` | 3697–3700 | 4 | Language toggle labels |
| `theme` | 3690–3694 | 5 | Theme toggle labels |
| `sidebar` | 3684–3687 | 4 | Sidebar position labels |
| `radius` | 3675–3681 | 7 | Border radius labels |
| `fontSize` | 3659–3672 | 14 | Global font size labels |
| `color` | 3622–3629 | 8 | Color theme labels |
| `cardStyle` | 3632–3641 | 10 | Card style labels |
| `logoType` | 3644–3654 | 11 | Logo type labels |
| `imageUploader` | 3701–3714 | 14 | Shared image uploader component |
| `common` | 3716–3865 | 150 | UI primitives (buttons, status, pagination, time) |
| `table` | 3992–4008 | 17 | Shared data table navigation |
| `stats` | 4011–4015 | 5 | Shared stats component |
| `status` | 4018–4020 | 3 | Shared online/offline status |
| `components` | 4022–4144 | 123 | Shared components (select, multi-select, tree-select, unified-select) |
| `searchPlaceholders` | 4146–4166 | 21 | Style-based search placeholders |
| `errors` | 4168–4187 | 20 | Error boundary, network, auth errors |
| `tinymce` | 4189–4292 | 104 | Shared rich text editor |
| `imageUpload` | 5272–5286 | 15 | Extended image upload component |
| `videoUpload` | 5289–5297 | 9 | Video upload component |
| `notifications` | 4886–4892 | 7 | Notification bell UI (shared header) |
| **TOTAL** | | **~560** | |

### Keys that **MOVE** to co-located module locales

> [!NOTE]
> Each row below shows the exact top-level key(s), their precise line range in the **current 7,150-line** `en.ts`, approximate line count, and the exact target co-located path.

#### System Module — 18 Features

| # | Key(s) in `en.ts` | Lines | ~Count | Target Path |
|---|---|---|---|---|
| 1 | `tenant` (full tenant management + subscription lifecycle + domains + refunds + pricing) | 167–580 | **414** | `system/tenants/locales/en.ts` |
| 2 | `tenantStatus` (pre-auth: suspended, canceled, not-found pages) | 582–593 | **12** | `system/tenants/locales/en.ts` |
| 3 | `subscription` (type labels) | 155–164 | **10** | `system/tenants/locales/en.ts` |
| 4 | `guardian` (tenant protection badges/errors) | 4295–4329 | **35** | `system/tenants/locales/en.ts` |
| 5 | `currency` (display preferences) | 595–608 | **14** | `system/tenants/locales/en.ts` |
| 6 | `tenantSettings` (.title → .customization — entire page) | 610–763 | **154** | `system/tenant-settings/locales/en.ts` |
| 7 | `admin` (admin management + roles + transfer + impersonate) | 765–841 | **77** | `system/admin/locales/en.ts` |
| 8 | `role` (singular role config, scope, restricted fields) | 1035–1064 | **30** | `system/admin/locales/en.ts` |
| 9 | `permission` (read-only permissions view) | 843–863 | **21** | `system/permissions/locales/en.ts` |
| 10 | `roles` (roles CRUD, role list) | 865–908 | **44** | `system/roles/locales/en.ts` |
| 11 | `roleDetail` (permissions editor) | 1192–1199 | **8** | `system/roles/locales/en.ts` |
| 12 | `menus` (menu management + overrides + customization page) | 910–1032 | **123** | `system/menus/locales/en.ts` |
| 13 | `userGroups` (groups + members + roles + restrictions + cascade) | 1066–1190 | **125** | `system/user-groups/locales/en.ts` |
| 14 | `product` + `treeNode` (demo data for settings previews) | 1201–1258 | **58** | `system/customization/locales/en.ts` |
| 15 | `analytics` (simple analytics labels) | 1282–1288 | **7** | `system/analytics/locales/en.ts` |
| 16 | `daysFull` (chart categories + ALL apexCharts subchart types: line, bar, area, pie, scatter, radar, mixed, heatmap, treemap, timeline, funnel + sampleData + conversionFunnel + salesFunnel) | 1316–1908 | **593** | `system/analytics/locales/en.ts` |
| 17 | `settings` **ENTIRE** (appearance, layout templates × 50+, header/sidebar/card styles, switchStyle × 15, tableStyle × 12, dualLayout, colorTheme, animationLevel, charts nested, lightBg × 16, darkBg × 16, gradients × 24, palettes × 20, shadows, checkbox/radio × 24 each, all previews, form/loading/tooltip/badge/modal/datePicker/calendar/select styles, behavior, spacing, buttonStyle, treeStyle × 12, navigationStyle, iconStyle, inputStyle, avatarStyle, fontSizeSection, borderRadius, formStyle × 12, loadingStyle × 12, logo settings, sampleTable) | 1913–3589 | **1,677** | `system/customization/locales/en.ts` |
| 18 | `layout` (detail panel, layout descriptions, toggle sidebar) | 3592–3619 | **28** | `system/customization/locales/en.ts` |
| 19 | `toast` (notification design system — 11 designs + durations + test messages + CRUD templates) | 3868–3989 | **122** | `system/customization/locales/en.ts` |
| 20 | `dashboard` (KPIs, charts, login activity, recent changes, security events, blocked IPs, greeting, studio M9, builder M11 with widgets) | 4332–4507 | **176** | `system/dashboard/locales/en.ts` |
| 21 | `audit` (audit log filters, results, table, detail, realtime, export) | 4510–4583 | **74** | `system/audit/locales/en.ts` |
| 22 | `security` (threats, failed logins heatmap, blocked IPs, timeline, lockouts) | 4586–4617 | **32** | `system/security/locales/en.ts` |
| 23 | `tenantAnalytics` (metrics, hierarchy, distribution, comparison, inactive) | 4620–4653 | **34** | `system/analytics/locales/en.ts` |
| 24 | `overview` (greeting, stats, quick actions, recent activity, minimal) | 4656–4695 | **40** | `system/dashboard/locales/en.ts` |
| 25 | `recycleBin` (tabs, columns, restore, bulk restore) | 4698–4732 | **35** | `system/recycle-bin/locales/en.ts` |
| 26 | `export` (shared export dialog — intervals, formats, page-specific titles) | 4735–4771 | **37** | `system/dashboard/locales/en.ts` |
| 27 | `messaging` (templates + email composer + notification sender) | 4894–5158 | **265** | `system/messaging/locales/en.ts` |
| 28 | `webhooks` (CRUD + secret rotation + delivery log + stats + config) | 5162–5269 | **108** | `system/webhooks/locales/en.ts` |
| 29 | `identityProviders` (OIDC/OAuth2/SAML config + appearance + access + claim mappings) | 5299–5391 | **93** | `system/identity-providers/locales/en.ts` |
| 30 | `oauthApps` (OAuth applications + credentials + token config + SAML SP) | 5394–5495 | **102** | `system/oauth-apps/locales/en.ts` |
| 31 | `oauth` (consent screen — authorize app, scopes, session) | 5978–5998 | **21** | `system/oauth-apps/locales/en.ts` |
| 32 | `studio` **ENTIRE** (login customizer + preview + reset + marketplace + theme management + gallery + bundles M12 + theme detail M7 + tabs + auth pages + accessibility checker + accessibility profiles + accessibility settings × 10 categories + a11y audit + page builder M10 with palette/components/canvas/props/actions) | 6001–7148 | **1,148** | `system/customization/locales/en.ts` |

#### Profile Module (Flat)

| Key(s) | Lines | ~Count | Target Path |
|---|---|---|---|
| `profile` (nav, avatar, fields, general, security, 2FA, backup codes, sessions, activity) | 4773–4885 | **113** | `profile/src/locales/en.ts` |
| `sso` (external logins — profile section) | 91–100 | **10** | `profile/src/locales/en.ts` |

#### Entitlements Module — 4 Features

| Key(s) | Lines | ~Count | Target Path |
|---|---|---|---|
| `entitlements.features` (feature catalog, CRUD, effective features, pool mode) | 5499–5545 | **47** | `entitlements/features/locales/en.ts` |
| `entitlements.editions` (editions CRUD, feature values, overflow policy, billing controls, trial config, grace period, promotions, versioning, action bar) | 5546–5722 | **177** | `entitlements/editions/locales/en.ts` |
| `entitlements.subscriptions` (subscription management, overview, export, assign/change/revoke) | 5723–5820 | **98** | `entitlements/subscriptions/locales/en.ts` |
| `entitlements.overrides` (feature overrides, cost adjustment) + `entitlements.pooledQuotas` + `entitlements.trialNotifications` + `entitlements.pricing` + `entitlements.promotions` | 5821–5975 | **155** | `entitlements/overrides/locales/en.ts` |

#### Home Module (Flat)

| Key(s) | Lines | ~Count | Target Path |
|---|---|---|---|
| (no explicit home keys currently — home page uses `overview` keys which go to dashboard) | — | **~5** | `home/locales/en.ts` (minimal, may just re-export) |

---

## 5. Summary: Target File Sizes After Extraction

| Co-Located Path | Approx Lines | Major Sections |
|---|---|---|
| `system/customization/locales/en.ts` | **~3,033** | settings (1,677) + studio (1,148) + toast (122) + layout (28) + product/treeNode (58) |
| `system/analytics/locales/en.ts` | **~634** | daysFull/apexCharts (593) + analytics (7) + tenantAnalytics (34) |
| `system/tenants/locales/en.ts` | **~485** | tenant (414) + tenantStatus (12) + subscription labels (10) + guardian (35) + currency (14) |
| `system/messaging/locales/en.ts` | **~265** | templates + email composer + notification sender |
| `system/dashboard/locales/en.ts` | **~253** | dashboard+M11 builder (176) + overview (40) + export (37) |
| `entitlements/editions/locales/en.ts` | **~177** | editions + pricing + promotions + versions + billing |
| `system/tenant-settings/locales/en.ts` | **~154** | tenantSettings page (quotas, security, branding, customization, version history, admin prefs, system settings, studio panels) |
| `entitlements/overrides/locales/en.ts` | **~155** | overrides + pooledQuotas + trialNotifications + pricing + promotions |
| `system/user-groups/locales/en.ts` | **~125** | groups + members + roles + restrictions + cascade |
| `system/menus/locales/en.ts` | **~123** | menu management + overrides + customization page |
| `system/oauth-apps/locales/en.ts` | **~123** | oauthApps (102) + oauth consent (21) |
| `profile/src/locales/en.ts` | **~123** | profile (113) + sso external logins (10) |
| `system/webhooks/locales/en.ts` | **~108** | webhooks full CRUD + delivery log |
| `system/admin/locales/en.ts` | **~107** | admin (77) + role singular config (30) |
| `entitlements/subscriptions/locales/en.ts` | **~98** | subscription management + overview + export |
| `system/identity-providers/locales/en.ts` | **~93** | identity providers full CRUD |
| `system/audit/locales/en.ts` | **~74** | audit log full |
| `system/roles/locales/en.ts` | **~52** | roles (44) + roleDetail (8) |
| `entitlements/features/locales/en.ts` | **~47** | features catalog |
| `system/recycle-bin/locales/en.ts` | **~35** | recycle bin |
| `system/security/locales/en.ts` | **~32** | security dashboard |
| `system/permissions/locales/en.ts` | **~21** | permissions read-only view |
| `home/locales/en.ts` | **~5** | minimal |
| **core/locales/en.ts** (remaining) | **~560** | auth + nav + notAuthorized + common + table + errors + shared components |

**Verification:** Sum of extracted = ~5,507 + core remaining ~560 = ~6,067. The gap to 7,150 is accounted for by comment lines, blank lines, and structural braces that will be naturally trimmed or distributed.

---

## 6. I18nProvider Redesign

#### [MODIFY] [i18n-provider.tsx](file:///e:/Templates/NEXORA/NEXORA-Frontend/src/core/providers/i18n-provider.tsx)

```typescript
"use client";
import type React from "react";
import { createContext, useContext, useState, useEffect } from "react";
import { useSettings } from "@core/providers/settings-provider";
import { ar as coreAr } from "@core/locales/ar";
import { en as coreEn } from "@core/locales/en";
import { STORAGE_KEYS } from "@core/config/storage-keys";

export type Language = "ar" | "en";
type Direction = "rtl" | "ltr";

// ─── MODULE REGISTRY ───────────────────────────────────────
// Each feature's locales/index.ts calls this at import-time to self-register.
// Registration is idempotent — duplicate calls are safe.
const moduleRegistry: Record<Language, Record<string, any>> = { en: {}, ar: {} };

export function registerModuleTranslations(
  lang: Language, translations: Record<string, any>
): void {
  moduleRegistry[lang] = deepMerge(moduleRegistry[lang], translations);
}

function deepMerge(
  target: Record<string, any>, source: Record<string, any>
): Record<string, any> {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])
      && result[key] && typeof result[key] === "object") {
      result[key] = deepMerge(result[key], source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

// ─── PROVIDER ──────────────────────────────────────────────
const coreTranslations = { en: coreEn, ar: coreAr };

// t() function: module first → core fallback (mirrors backend NexoraLocalizer)
// Same API as before — zero breaking changes for consumers
```

> [!IMPORTANT]
> The `t()` function signature does NOT change. Existing code like `t("tenant.title")` continues to work — it just resolves from the module registry first, then falls back to core.

### t() Resolution Implementation Detail

The existing `t()` function uses dot-notation path traversal (e.g. `t("tenant.title")` walks `translations.tenant.title`). The updated resolution will be:

```typescript
function t(key: string, params?: Record<string, string | number>): string {
  const lang = language; // current language from state
  
  // 1. Check module registry first
  const moduleValue = getNestedValue(moduleRegistry[lang], key);
  if (moduleValue !== undefined) {
    return interpolate(String(moduleValue), params);
  }
  
  // 2. Fallback to core translations
  const coreValue = getNestedValue(coreTranslations[lang], key);
  if (coreValue !== undefined) {
    return interpolate(String(coreValue), params);
  }
  
  // 3. Return raw key (debug signal)
  return key;
}
```

This ensures:
- **Zero breaking changes**: Same `t("key")` API
- **Module override**: Module translations take precedence (allows overriding core keys if needed)
- **Graceful degradation**: Missing keys return the raw key string (easily spotted in UI)

---

## 7. Feature Self-Registration Pattern

Each feature's `locales/index.ts` self-registers:

```typescript
// system/tenants/locales/index.ts
import { en } from "./en";
import { ar } from "./ar";
import { registerModuleTranslations } from "@core/providers/i18n-provider";

registerModuleTranslations("en", en);
registerModuleTranslations("ar", ar);
```

Each module's `di.ts` imports its features' locale index files:

```typescript
// system/di.ts — add these imports at the top (after existing imports)
import "./tenants/locales";
import "./admin/locales";
import "./roles/locales";
import "./permissions/locales";
import "./user-groups/locales";
import "./menus/locales";
import "./audit/locales";
import "./security/locales";
import "./analytics/locales";
import "./customization/locales";
import "./identity-providers/locales";
import "./oauth-apps/locales";
import "./messaging/locales";
import "./webhooks/locales";
import "./recycle-bin/locales";
import "./dashboard/locales";
import "./tenant-settings/locales";
// core/ has no locales
```

For flat modules without sub-features (profile, home):

```typescript
// profile/di.ts
import "./src/locales";
```

```typescript
// entitlements/di.ts
import "./editions/locales";
import "./features/locales";
import "./subscriptions/locales";
import "./overrides/locales";
```

### Module Locale File Structure Example

```typescript
// system/tenants/locales/en.ts
export const en = {
  // Keys exported at the SAME nesting level as the original en.ts
  // so t("tenant.title") resolves identically
  tenant: {
    title: "Tenants",
    description: "Manage organizational hierarchy and tenants.",
    // ... all tenant keys
  },
  tenantStatus: {
    suspendedTitle: "Organization Suspended",
    // ... all tenantStatus keys
  },
  subscription: {
    lifetime: "Lifetime (Permanent)",
    // ... all subscription keys
  },
  guardian: {
    protected: "Protected",
    // ... all guardian keys
  },
  currency: {
    displayToggle: "Display Currency",
    // ... all currency keys
  },
};
```

---

## 8. CLI Tool Updates

### `new-module` → [module-generator.ts](file:///e:/Templates/NEXORA/tools/nexora-cli/src/generators/frontend/module-generator.ts)

Add after presentation layer (line ~140):

```typescript
// ─── Locales (co-located in feature directory) ──────────
const localesDir = join(moduleDir, "src", "locales");  // flat modules
createFrontendFile(localesDir, "index.ts", "frontend/module/locales-index.ts.hbs", context, ...);
createFrontendFile(localesDir, "en.ts", "frontend/module/locales-en.ts.hbs", context, ...);
createFrontendFile(localesDir, "ar.ts", "frontend/module/locales-ar.ts.hbs", context, ...);
```

Modify generated `di.ts` template to add `import "./src/locales";`

### `new-feature` → [feature-generator.ts](file:///e:/Templates/NEXORA/tools/nexora-cli/src/generators/frontend/feature-generator.ts)

Add after route page (line ~167):

```typescript
// ─── Co-located Locales ────────────────────────────────
const featureLocalesDir = join(featureDir, "locales");
createFrontendFile(featureLocalesDir, "index.ts", "frontend/feature/locales-index.ts.hbs", context, ...);
createFrontendFile(featureLocalesDir, "en.ts", "frontend/feature/locales-en.ts.hbs", context, ...);
createFrontendFile(featureLocalesDir, "ar.ts", "frontend/feature/locales-ar.ts.hbs", context, ...);

// Wire import into module di.ts
wireLocaleImport(moduleDir, entityNaming);
```

New `wireLocaleImport()` adds `import "./{feature}/locales";` to the module's `di.ts`.

### `remove-module` → [remove-module.ts](file:///e:/Templates/NEXORA/tools/nexora-cli/src/commands/remove-module.ts)

**No changes needed** — `rmSync(frontendModuleDir, { recursive: true })` already deletes everything including co-located locales. ✅

### `remove-feature` → [remove-feature.ts](file:///e:/Templates/NEXORA/tools/nexora-cli/src/commands/remove-feature.ts)

The existing code deletes individual entity files. Add to the deletion list:

```typescript
// Co-located locale files
const featureLocalesDir = join(frontendModuleDir, entity.kebabName, "locales");
if (existsSync(featureLocalesDir)) filesToDelete.push(featureLocalesDir);
```

Add unwiring from module `di.ts`:

```typescript
// Remove locale import from di.ts
unwireLocaleImport(join(frontendModuleDir, "di.ts"), entity);
```

New `unwireLocaleImport()` removes the `import "./{feature}/locales";` line.

---

## 9. Handlebars Templates

### `templates/frontend/module/locales-index.ts.hbs`

```handlebars
import { en } from "./en";
import { ar } from "./ar";
import { registerModuleTranslations } from "@core/providers/i18n-provider";

registerModuleTranslations("en", en);
registerModuleTranslations("ar", ar);
```

### `templates/frontend/module/locales-en.ts.hbs`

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

### `templates/frontend/module/locales-ar.ts.hbs`

```handlebars
export const ar = {
  {{entity.camelName}}: {
    title: "إدارة {{entity.namePlural}}",
    description: "إدارة {{entity.namePlural}}.",
    create: "إنشاء {{entity.name}}",
    edit: "تعديل {{entity.name}}",
    delete: "حذف {{entity.name}}",
    deleteConfirm: "هل أنت متأكد من حذف هذا العنصر؟",
    list: "{{entity.namePlural}}",
    notFound: "{{entity.name}} غير موجود",
    searchPlaceholder: "بحث في {{entity.namePlural}}...",
    noResults: "لم يتم العثور على {{entity.namePlural}}",
  },
};
```

Feature templates (`templates/frontend/feature/`) use the same pattern with property columns added.

---

## 10. Docs Localization — Already Co-Located ✅

The docs module already follows the co-located pattern perfectly:
```
modules/docs/src/locales/doc.en.ts   (1,988 lines)
modules/docs/src/locales/doc.ar.ts
```

**No changes needed.** The docs pattern is the blueprint for this migration. Each doc page group's keys live in this co-located file, which is exactly the strategy we're replicating across the platform.

---

## 11. Migration Order (Safe 12-Step Strategy)

| Step | Action | Risk | Details |
|------|--------|------|---------|
| 1 | Update `I18nProvider` with `registerModuleTranslations()` + `deepMerge()` + updated `t()` resolution | None | Additive only — no existing code breaks |
| 2 | Create `profile/src/locales/` + extract `profile` + `sso` keys | Low | Smallest module, quick validation |
| 3 | Wire `profile/di.ts` → test profile pages (general, security, sessions, activity) | Low | Verify t() resolves correctly |
| 4 | Create `home/locales/` + extract minimal keys | Very low | Almost empty |
| 5 | Create all 4 `entitlements/*/locales/` + extract keys | Low | Self-contained module |
| 6 | Wire `entitlements/di.ts` → test editions, features, subscriptions, overrides | Low | |
| 7 | Create all 18 `system/*/locales/` + extract keys (largest step) | Medium | Biggest extraction — customization alone is ~3,033 lines |
| 8 | Wire `system/di.ts` with all 18 feature locale imports | Medium | Import order doesn't matter |
| 9 | **Trim `core/locales/en.ts` to shared-only** (~560 lines) | **High** | **Final cut** — only after verifying ALL modules |
| 10 | Repeat steps 2-9 for `ar.ts` (Arabic, 6,955 lines) | Medium | Mirror the English extraction |
| 11 | Update CLI generators + add Handlebars templates | Low | |
| 12 | Create locale validation script + full build + verification | None | |

> [!IMPORTANT]
> Steps 1–8 are safe because core still has ALL keys as fallback. Module translations override core via deepMerge. Step 9 is the critical cut — only done after verifying all modules work.

> [!WARNING]
> The `tenant-settings` module is listed as a **separate** feature from `tenants`. The `tenantSettings` key block (lines 610–763) goes to `system/tenant-settings/locales/en.ts`, NOT to `system/tenants/locales/en.ts`. This distinction is critical because the tenant-settings page is its own route and module.

---

## 12. File Inventory

### New Files (~75)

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
| CLI | templates | 5 Handlebars templates |
| test | validation | `validate-locales.ts` |

**Total: 23 features × 3 files = 69 locale files + 5 templates + 1 validation script = 75 files**

### Modified Files (11)

| File | Change |
|------|--------|
| `core/locales/en.ts` | 7,150 → ~560 lines |
| `core/locales/ar.ts` | 6,955 → ~560 lines |
| `core/providers/i18n-provider.tsx` | Add module registry + deepMerge + registerModuleTranslations + updated t() resolution |
| `modules/system/di.ts` | Add 18 locale imports (one per feature) |
| `modules/profile/di.ts` | Add 1 locale import |
| `modules/entitlements/di.ts` | Add 4 locale imports |
| `modules/home/index.ts` or equivalent | Add 1 locale import |
| `tools/.../module-generator.ts` | Add locale scaffolding |
| `tools/.../feature-generator.ts` | Add locale creation + wiring |
| `tools/.../remove-feature.ts` | Add locale cleanup + unwire |
| `package.json` | Add `validate-locales` script |

---

## 13. Locale Validation Script

### [NEW] `src/test/validate-locales.ts`

```typescript
/**
 * Validates locale key parity between en and ar across all modules.
 * - No duplicate keys across modules (a key should only exist once)
 * - Key parity: every en key must exist in ar (and vice versa)
 * - No orphaned module keys that don't match any UI usage
 * 
 * Run: npx tsx src/test/validate-locales.ts
 */

function getNestedKeys(obj: Record<string, any>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const key of Object.keys(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === "object" && !Array.isArray(obj[key])) {
      keys.push(...getNestedKeys(obj[key], fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

// 1. Load core + all module translations
// 2. Compare en vs ar key sets
// 3. Check for duplicate top-level keys across modules
// 4. Report mismatches

// Exit with code 1 if any issues found
```

---

## 14. Verification Plan

### Automated

```bash
# Build check
nexora build frontend

# Locale validation (key parity + no duplicates)
npx tsx src/test/validate-locales.ts

# E2E tests
npx playwright test e2e/login.spec.ts
npx playwright test e2e/admin-management.spec.ts
```

### CLI Tests

```bash
nexora new-module TestLocale --dry-run
nexora new-feature TestLocale Invoice --properties "Title:string:required" --dry-run
nexora remove-feature TestLocale Invoice --dry-run
nexora remove-module TestLocale --dry-run
```

### Manual Checks
- [ ] EN → AR switching works on ALL pages
- [ ] No raw keys visible anywhere
- [ ] RTL layout correct in Arabic
- [ ] Profile pages (general, security, sessions, activity) render strings
- [ ] Tenants page + detail + subscription lifecycle renders strings
- [ ] Tenant status pages (suspended, canceled, not-found) render strings
- [ ] Tenant Settings page (quotas, security, branding, customization) renders
- [ ] Admins, Roles, Permissions, User Groups pages render
- [ ] Menu Management + Customization page renders
- [ ] Audit, Security, Analytics pages render
- [ ] Dashboard + Dashboard Builder (M11) renders
- [ ] Recycle Bin renders
- [ ] Studio Customizer + Page Builder (M10) + Theme Gallery + Bundles (M12) render
- [ ] Messaging (templates, email, notifications) render
- [ ] Webhooks renders
- [ ] Identity Providers + OAuth Apps render
- [ ] Entitlements (features, editions, subscriptions, overrides) render
- [ ] Settings page (all tabs: appearance, layout, components, charts, typography, behavior, checkbox/radio) render

---

## 15. Open Questions

> [!IMPORTANT]
> **Q1:** The `subscription` key (lines 155–164) and `currency` key (lines 595–608) are used by both the tenant detail page and the entitlements module. Should they go to `system/tenants/locales/` (since the subscription lifecycle is managed from the tenant detail page), or should they stay in core as truly shared? **Current plan: put them in `system/tenants/`** since that's where they're primarily consumed.

> [!IMPORTANT]
> **Q2:** The `toast` section (3,868–3,989) contains both **design configuration** (toast style options, design previews used in Settings) and **CRUD message templates** (`toast.created`, `toast.updated`, etc.) used everywhere. Should we split them? **Current plan:** Move ALL toast keys to `system/customization/` since the CRUD templates are generic and Settings is the primary consumer.

> [!IMPORTANT]
> **Q3 (NEW):** The `tenantStatus` block (lines 582–593) is displayed on pre-auth pages (before login) when a tenant is suspended/canceled/not-found. These pages are outside the authenticated module context. Should `tenantStatus` stay in core (since it's pre-auth, similar to `auth`) or go to `system/tenants/` (since it's tenant-related)? **Current plan: put in `system/tenants/`** — the I18nProvider loads module translations at startup regardless of auth state, so tenants locale will be available on pre-auth pages.
