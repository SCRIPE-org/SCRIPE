# Phase 11 — P4: Polish

> **Status**: ✅ Complete (7/7 assessed — 3 implemented, 4 deferred)  
> **Date**: 2026-02-18  
> **Build**: Backend ✅ 0 errors  

## Summary Table

| Item | Status | Layer | Description |
|------|--------|-------|-------------|
| P4.1 | ⏭️ Deferred | Frontend | Lazy theme CSS adds complexity |
| P4.2 | ⏭️ Deferred | Frontend | Dev tooling — use `npx` when needed |
| P4.3 | ✅ Implemented | Frontend | Manifest rebranded + dark theme |
| P4.4 | ✅ Implemented | Backend | JWT + Cache → NEXORA branding |
| P4.5 | ⏭️ Deferred | Frontend | `react-virtual` — per-module concern |
| P4.6 | ✅ Implemented | Frontend | `will-change` + `contain` on float |
| P4.7 | ⏭️ Deferred | Backend | No export queries exist yet |

---

## Implemented

### P4.3 — Manifest Branding *(Frontend)*

**File**: `public/manifest.json`

| Field | Before | After |
|-------|--------|-------|
| `short_name` | "CMS" | "NEXORA" |
| `description` | "Professional NEXORA with multi-language support" | "NEXORA — Enterprise Resource Platform" |
| `background_color` | `#ffffff` | `#09090b` (zinc-950) |
| `theme_color` | `#000000` | `#09090b` (zinc-950) |
| `lang` / `dir` | `"ar"` / `"rtl"` (hardcoded) | **Removed** (from HTML) |

---

### P4.4 — NEXORA Branding *(Backend)*

Rebranded all `TemplateCQRS` references to `NEXORA` across 4 config files:

| File | Field | Before | After |
|------|-------|--------|-------|
| `appsettings.json` | JWT Issuer/Audience | TemplateCQRS | NEXORA |
| `appsettings.json` | Cache InstanceName | TemplateCQRS: | NEXORA: |
| `appsettings.Development.json` | JWT Issuer/Audience | TemplateCQRS-Dev | NEXORA-Dev |
| `appsettings.Oracle.example.json` | JWT Issuer/Audience | TemplateCQRS | NEXORA |
| `appsettings.PostgreSQL.example.json` | JWT Issuer/Audience | TemplateCQRS | NEXORA |

> [!IMPORTANT]  
> After this change, existing JWT tokens issued with "TemplateCQRS" issuer will fail validation. Users must re-login after deployment.

---

### P4.6 — CSS Animation GPU Compositing *(Frontend)*

**File**: `globals.css` — `.animate-float` class

```css
.animate-float {
  animation: float 3s ease-in-out infinite;
  will-change: transform;   /* GPU compositing hint */
  contain: layout style;    /* Limit layout recalc scope */
}
```

`will-change: transform` promotes the element to its own compositing layer, enabling GPU-accelerated transforms. `contain: layout style` tells the browser this element's layout is self-contained — preventing cascade recalculation during animation.

---

## Deferred

| Item | Reason |
|------|--------|
| P4.1 | Theme CSS is already part of the CSS variables system. Dynamic import would add complexity for minimal gain. |
| P4.2 | `@next/bundle-analyzer` is a dev tool. Run `npx @next/bundle-analyzer` when investigation is needed. |
| P4.5 | `react-virtual` requires npm install and per-module integration. Implement when a table exceeds 100+ rows. |
| P4.7 | No export/download queries exist in the current codebase. Add `IAsyncEnumerable` when building export features. |

---

## Files Modified

| # | File | Change |
|---|------|--------|
| 1 | `manifest.json` | P4.3: NEXORA branding, dark theme, removed hardcoded lang |
| 2 | `appsettings.json` | P4.4: JWT + Cache → NEXORA |
| 3 | `appsettings.Development.json` | P4.4: JWT → NEXORA-Dev |
| 4 | `appsettings.Oracle.example.json` | P4.4: JWT → NEXORA |
| 5 | `appsettings.PostgreSQL.example.json` | P4.4: JWT → NEXORA |
| 6 | `globals.css` | P4.6: will-change + contain on .animate-float |
