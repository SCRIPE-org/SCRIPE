# Visual Verification Index

**Generated:** 2026-07-18  
**Prototype source:** [`prototypes/index.html`](./prototypes/index.html)  
**Automated structural report:** [`evidence/directions/prototype-verification.json`](./evidence/directions/prototype-verification.json)  
**Workflow contract report:** [`evidence/directions/prototype-contract-verification.json`](./evidence/directions/prototype-contract-verification.json)
**Result:** 42/42 visual-matrix scenarios and 21/21 seed-workflow contract scenarios passed browser verification

## Isolated production-worktree evidence — 2026-07-20

The authenticated `/settings/ui-review` workbench now provides one in-app review surface for the 145 baseline product routes. It includes:

- a searchable/grouped catalog of 120 static paths and 25 dynamic templates;
- root `/` selected by default;
- explicit concrete-path substitution before dynamic previews load;
- 1440, 390, and 320 preview controls;
- English/Arabic and light/dark controls;
- a local-only gallery for shared controls, status, GenericForm, GenericTable, Dialog, logical Sheet, density, and reflow.

Fresh evidence: 14/14 focused Workbench/gallery tests, 13/13 focused Nexus/workbench regression tests, 209/209 full frontend tests, clean TypeScript and formatting, scoped lint with zero errors, 12/12 Playwright cases, and a successful Next 16.2.9 production build that includes `/settings/ui-review`.

The 12-case Playwright matrix covers two specs—the public login foundation and authenticated review workbench—across 1440, 390, and 320. It does **not** render or verify all 145 product routes. The iframe root is deterministically stubbed, embedded routes retain their actual guards outside the stub, and passing screenshots are not persisted because the configuration uses failure-only screenshots. This is E3 structural/interaction evidence, not route-by-route visual sign-off.

The matrix caught and then regression-locked a real Nexus 320px reflow defect: an inline `display:flex` kept the desktop secondary rail visible over its responsive `hidden` class and collapsed the page content. The focused fix removed that override and added a shrinkable content-column contract.

Access note: the utility is unlinked and `noindex,nofollow`, but current `/settings` `SYSTEM_PAGES` behavior makes it available to any authenticated admin; there is no dedicated review permission.

## Current application evidence

**Historical runtime update (2026-07-19):** no frontend was listening on ports 3000, 3100, 6006, or 6100. The table below is retained as historical negative evidence from the earlier stale-build process; the current isolated-worktree evidence is recorded above.

The running application was inspected at `/login`, but its Next.js chunks returned errors because the existing server process and `.next` output did not match. These images are intentionally retained as negative evidence rather than presented as a valid design baseline.

| Evidence | Viewport | Result |
|---|---:|---|
| [`login-dark-1440x900.png`](./evidence/current-ui/login-dark-1440x900.png) | 1440 × 900 | Blank canvas; shell HTML existed, client assets failed |
| [`login-light-1440x900.png`](./evidence/current-ui/login-light-1440x900.png) | 1440 × 900 | Blank canvas; shell HTML existed, client assets failed |
| [`login-dark-390x844.png`](./evidence/current-ui/login-dark-390x844.png) | 390 × 844 | Blank canvas; shell HTML existed, client assets failed |
| [`login-debug-dark-1440x900.png`](./evidence/current-ui/login-debug-dark-1440x900.png) | 1440 × 900 | Diagnostic capture; DOM/network findings are recorded in the runtime investigation and current-state audit |

Runtime investigation: [`tools/runtime-audit.mjs`](./tools/runtime-audit.mjs).

## Fixed direction matrix

Each direction contains the same 14 reference scenarios:

1. login · dark · desktop;
2. login · light · desktop;
3. overview · dark · desktop;
4. overview · light · desktop;
5. administrators table · dark · desktop;
6. tenant wizard · light · desktop;
7. API-key creation · dark · desktop;
8. billing dashboard · light · desktop;
9. edition configuration · dark · desktop;
10. overview · Arabic RTL · light · desktop;
11. administrators · dark · 390 × 844;
12. administrators · loading;
13. administrators · empty;
14. administrators · error.

### Direction A — Operational Ledger

| # | Screenshot |
|---:|---|
| 1 | [`01-login-dark.png`](./evidence/directions/a/01-login-dark.png) |
| 2 | [`02-login-light.png`](./evidence/directions/a/02-login-light.png) |
| 3 | [`03-overview-dark.png`](./evidence/directions/a/03-overview-dark.png) |
| 4 | [`04-overview-light.png`](./evidence/directions/a/04-overview-light.png) |
| 5 | [`05-admins-dark.png`](./evidence/directions/a/05-admins-dark.png) |
| 6 | [`06-tenant-wizard-light.png`](./evidence/directions/a/06-tenant-wizard-light.png) |
| 7 | [`07-api-key-dark.png`](./evidence/directions/a/07-api-key-dark.png) |
| 8 | [`08-billing-light.png`](./evidence/directions/a/08-billing-light.png) |
| 9 | [`09-edition-dark.png`](./evidence/directions/a/09-edition-dark.png) |
| 10 | [`10-overview-ar-rtl.png`](./evidence/directions/a/10-overview-ar-rtl.png) |
| 11 | [`11-admins-narrow.png`](./evidence/directions/a/11-admins-narrow.png) |
| 12 | [`12-admins-loading.png`](./evidence/directions/a/12-admins-loading.png) |
| 13 | [`13-admins-empty.png`](./evidence/directions/a/13-admins-empty.png) |
| 14 | [`14-admins-error.png`](./evidence/directions/a/14-admins-error.png) |

### Direction B — Command Canvas

| # | Screenshot |
|---:|---|
| 1 | [`01-login-dark.png`](./evidence/directions/b/01-login-dark.png) |
| 2 | [`02-login-light.png`](./evidence/directions/b/02-login-light.png) |
| 3 | [`03-overview-dark.png`](./evidence/directions/b/03-overview-dark.png) |
| 4 | [`04-overview-light.png`](./evidence/directions/b/04-overview-light.png) |
| 5 | [`05-admins-dark.png`](./evidence/directions/b/05-admins-dark.png) |
| 6 | [`06-tenant-wizard-light.png`](./evidence/directions/b/06-tenant-wizard-light.png) |
| 7 | [`07-api-key-dark.png`](./evidence/directions/b/07-api-key-dark.png) |
| 8 | [`08-billing-light.png`](./evidence/directions/b/08-billing-light.png) |
| 9 | [`09-edition-dark.png`](./evidence/directions/b/09-edition-dark.png) |
| 10 | [`10-overview-ar-rtl.png`](./evidence/directions/b/10-overview-ar-rtl.png) |
| 11 | [`11-admins-narrow.png`](./evidence/directions/b/11-admins-narrow.png) |
| 12 | [`12-admins-loading.png`](./evidence/directions/b/12-admins-loading.png) |
| 13 | [`13-admins-empty.png`](./evidence/directions/b/13-admins-empty.png) |
| 14 | [`14-admins-error.png`](./evidence/directions/b/14-admins-error.png) |

### Direction C — Structured Atlas

| # | Screenshot |
|---:|---|
| 1 | [`01-login-dark.png`](./evidence/directions/c/01-login-dark.png) |
| 2 | [`02-login-light.png`](./evidence/directions/c/02-login-light.png) |
| 3 | [`03-overview-dark.png`](./evidence/directions/c/03-overview-dark.png) |
| 4 | [`04-overview-light.png`](./evidence/directions/c/04-overview-light.png) |
| 5 | [`05-admins-dark.png`](./evidence/directions/c/05-admins-dark.png) |
| 6 | [`06-tenant-wizard-light.png`](./evidence/directions/c/06-tenant-wizard-light.png) |
| 7 | [`07-api-key-dark.png`](./evidence/directions/c/07-api-key-dark.png) |
| 8 | [`08-billing-light.png`](./evidence/directions/c/08-billing-light.png) |
| 9 | [`09-edition-dark.png`](./evidence/directions/c/09-edition-dark.png) |
| 10 | [`10-overview-ar-rtl.png`](./evidence/directions/c/10-overview-ar-rtl.png) |
| 11 | [`11-admins-narrow.png`](./evidence/directions/c/11-admins-narrow.png) |
| 12 | [`12-admins-loading.png`](./evidence/directions/c/12-admins-loading.png) |
| 13 | [`13-admins-empty.png`](./evidence/directions/c/13-admins-empty.png) |
| 14 | [`14-admins-error.png`](./evidence/directions/c/14-admins-error.png) |

## Automated checks applied to every screenshot

- page and console runtime error collection;
- authoritative `html lang` and `dir` check;
- exactly one `<main>` landmark;
- duplicate ID detection;
- button accessible-name check;
- input/select/textarea label check;
- broken-image check;
- page-level horizontal-overflow check;
- non-empty rendered text check.

## Workflow contract assertions

The separate contract verifier renders all seven seed workflows in all three directions and asserts:

- login form, email, and password controls;
- overview metrics, activity, exceptions, and utilization;
- dense administrator table, filters, five rows, and uniquely named row actions;
- four-step tenant wizard, capability choices, and long-form note;
- API-key dialog/drawer, four scopes, and expiry control;
- billing chart, 12 bars, and receivables table;
- edition tablist, three tabs, open accordion, three switches, and the named destructive action.

The generated report is evidence of prototype structure, not a substitute for axe, contrast analysis, keyboard interaction testing, screen-reader review, visual-regression approval, zoom/reflow testing, or production runtime evidence.

## Reproduction

From the repository root:

```powershell
node docs\design\scripe-visual-workbench\agent-output\tools\capture-matrix.mjs
node docs\design\scripe-visual-workbench\agent-output\tools\verify-prototype-contract.mjs
```

The script uses the frontend's installed `@playwright/test` package and the system Chrome channel. It does not require or mutate the running SCRIPE application.
