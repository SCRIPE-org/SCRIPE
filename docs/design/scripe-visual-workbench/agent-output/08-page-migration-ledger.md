# SCRIPE Page and State Migration Ledger

> Status: active post-approval execution ledger  
> Route truth checked: 2026-07-19  
> Frontend revision checked: `4286c7e362cdb9bc33137ab887f18822534dce95`  
> Inventory: **145 route files / 145 unique URLs / 0 missing from this ledger**  
> Design contract: `06-approved-design-language.md`  
> Token/component contract: `07-token-and-component-plan.md`

## Execution update — 2026-07-20

The baseline remains **145 product routes**: 120 immediately addressable static paths and 25 dynamic templates that require a concrete authorized path. The authenticated `/settings/ui-review` utility increases the physical App Router inventory to 146 `page.tsx` files, but it is deliberately excluded from its own catalog and from the migration denominator.

The workbench makes all 145 baseline routes searchable and reviewable from one page, with route grouping, dynamic-path substitution, 1440/390/320 preview frames, English/Arabic, light/dark, and a local-only component/state gallery. It is tooling, not a ninth migration wave, and it does not prove that all 145 routes are redesigned or visually verified.

Shared landmark normalization now reaches 115 existing module route wrappers: Nexus owns the single `<main>` and route wrappers use sections. This is shared-foundation evidence only; route rows remain `Planned` unless route-specific proof is recorded. `/login` is the first `In progress` route because its public foundation matrix passes, while its complete AUTH-state matrix remains open.

## Execution update — 2026-07-21

Wave 1 complete at the code level: all eight representative pilots (`/admins` + `/admins/[id]`, `/overview`, `/tenants/create`, `/integrations/apikeys`, `/entitlements/billing-hub`, `/entitlements/editions/[id]` + `[id]/overview`, `/login`) now carry route-specific code evidence and are `In progress` (real build/test/locale-verified fixes committed; each still awaits E2E + light/dark + EN/AR-RTL screenshot evidence before `Verified`). The consistent finding across every pilot: the merged pre-redesign WIP reached for decorative color the neutral-first language bans — gradient/rainbow KPI cards, decorative violet on non-action icons, emerald-vs-green drift, colored section eyebrows — plus scattered a11y gaps (non-focusable click targets, missing `aria-hidden`, hardcoded aria/English strings, color-only status) and occasional i18n gaps. Fixes are surgical corrections against the design language, not rewrites. Two genuine pre-existing bugs were also fixed (undefined `overview.noActivity` locale key; encoded-slash login-redirect false-reject) and one core cross-cutting a11y gap (tailwindcss-animate `.animate-in/.animate-out` ignoring OS reduced-motion).

Next action: execute Wave 2 (identity, security, tenant, integration control plane — 21 routes) using the same discipline, informed by parallel per-route design-compliance audits.

## 1. Purpose

This ledger prevents an app-wide redesign from becoming a collection of attractive default screenshots. Every route has an explicit migration wave, archetype, unique risk, and evidence disposition. A route is complete only after its relevant non-default states, themes, locales, directions, viewports, keyboard flow, and behavior-preservation checks are recorded here.

The earlier report called the standalone section “Non-dashboard routes (25)”; it contains 26 URLs when `/` is included. The production total of 145 was and remains correct.

## 2. Status vocabulary

| Status | Meaning |
|---|---|
| `Planned` | route is inventoried and assigned, but no production migration evidence exists |
| `Foundation inherited` | shared tokens/components improve the route; route-specific composition and states remain unverified |
| `In progress` | route tests or implementation have started; exit matrix is incomplete |
| `Implemented, unverified` | code is migrated but required automated/visual/manual proof is incomplete |
| `Verified` | relevant route matrix and behavior-preservation gates pass with linked evidence |
| `Verified with deviation` | acceptance passes except for an approved, documented deviation |
| `Blocked` | a concrete runtime, product, data, security, or ownership blocker prevents safe completion |
| `Deferred, preserved` | product capability remains business-deferred; surface truthfulness and shared-foundation safety are still governed |

No route starts above `Planned` merely because current source or a prototype exists.

## 3. Universal evidence matrix

Every changed route inherits the applicable parts of this matrix.

| Axis | Required proof |
|---|---|
| Theme | canonical light and independently tuned dark |
| Locale/direction | English/LTR and Arabic/RTL; mixed-direction identifiers where present |
| Desktop | 1440×900 and 1366×768 |
| Constrained | 1024 and 768 px |
| Narrow/reflow | 390×844 plus 320 CSS px or 200% zoom |
| Motion/contrast | reduced motion; high/forced contrast where supported |
| Keyboard | skip/main, logical order, focus visible/not obscured, menus/overlays/forms/tables operable |
| Data states | realistic data plus applicable loading, empty, filtered empty, error/retry, stale/offline, disabled/read-only, permission, feature, quota, conflict/concurrency, destructive |
| Behavior | route, permissions, feature/quota enforcement, query/mutation, API, tenant context, state transition, and audit semantics unchanged |
| Quality | focused test, affected suite, lint/type/build as applicable, locale validation, accessibility scan, deterministic visual capture |

## 4. Archetype acceptance

| Profile | Required route evidence beyond the universal matrix |
|---|---|
| `CRUD` | search/filter/sort, initial and filtered empty, selection/bulk state, pagination, permission-limited actions, responsive data strategy, create/view/edit overlays, destructive confirmation |
| `DETAIL` | identity/status hierarchy, loading/not-found/error, deep-link tabs, history/evidence, read-only, unsaved/concurrency, secure/destructive transitions |
| `FORM` | labels/help/errors, first-error recovery, disabled/loading submission, grouping/progress, constrained-height actions, cancel/unsaved behavior |
| `DASH` | decision hierarchy, truthful zero/stale/error states, freshness, chart alternative, keyboard data access, responsive summary order |
| `AUTH` | hydration/tenant resolution, redirect, invalid/expired, loading, denial/recovery, secure secret/credential handling |
| `HUB` | available/hidden/locked/activating/error workspaces and backend-driven capability truth |
| `STUDIO` | editor/preview separation, reset/apply/undo where supported, keyboard alternative to drag/reorder, bounded experimental style |
| `DOCS` | readable measure, headings/landmarks, table/code overflow, navigation/search, Arabic/RTL content |
| `PLACEHOLDER` | honest availability language and useful next step; no claim of runtime completion without evidence |

## 5. Wave 0 — shared foundation (no route count)

Scope: canonical tokens and settings adapter; initial `lang`/`dir`; skip link/single main; shell/page header; dialog/modal/drawer focus; Button/Input/FormField/Card/Section/Status/loading/alert; GenericCrudView/Table/Form/confirmation; Storybook decorators; axe/keyboard/visual harness.

Exit: shared state matrix passes and every route below is reclassified to `Foundation inherited` or higher with no route-level claim yet.

## 6. Wave 1 — approved representative pilots (8)

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/login` | AUTH | tenant resolution, SSO/passkey/recovery, suspended/canceled/not-found, branded-but-neutral form, narrow auth | In progress | Public EN/light and AR/dark foundation passed at 1440, 390, and 320. 2026-07-21: full code audit of the auth flow — it is already well-built and clean. The default form components (credentials/2FA/SSO/magic-link/passkey/phone-otp/QR) use no decorative color; every AUTH-state gate (loading, tenant suspended/canceled → TenantSuspendedView, tenant not-found → TenantNotFoundView, platform vs tenant mode, studio preview, safe-mode notice) is implemented; tenant-status views use only meaningful semantic color (destructive=canceled, amber=suspended, muted=not-found). Deliberately made no functional edits to this security-sensitive flow. Only fix: added aria-hidden to three decorative tenant-status icons that duplicated their text titles. The tenant-configurable branding blocks (incl. GradientTextBlockView) are opt-in white-label customization, not default SCRIPE grammar — out of scope for the neutral-first default audit. Remaining before `Verified`: this is now genuinely a VERIFICATION task, not a code task — E2E/Playwright across the state matrix, and light/dark + EN/AR-RTL screenshots of each state (credentials, 2FA, SSO error, magic-link sent, suspended, canceled, not-found, safe-mode). |
| `/overview` | DASH | exception/work queue hierarchy, quick actions, summary/activity loading/retry/empty, permission-minimal variant | In progress | 2026-07-21: removed decorative per-item rainbow icon colors from QuickActionsGrid/QuickStatsStrip (no stable meaning, banned by contract); fixed color-only success/failure indicator in RecentActivityFeed (real WCAG color-independence gap) with CheckCircle2/XCircle icons; fixed a real pre-existing bug (`overview.noActivity` referenced in code, undefined in both locales — users saw the raw key). CORRECTION (2026-07-21, on closer inspection): `src/modules/shared/home/hub/` is NOT fully orphaned — an earlier note was wrong. Precise reference analysis: the barrel (`hub/index.ts`) and the ENTIRE `hub/src/presentation/*` subtree (duplicate HomeView/WorkspaceHubView/Hub* components/viewmodels) have 0 external references and ARE dead duplicates; BUT `hub/src/data/*` and `hub/src/domain/*` are LIVE — `src/modules/shared/home/di.ts` imports `HubActivityRepository` + `IHubActivityRepository` from them (4 refs). So a wholesale `rm -rf hub/` would BREAK the DI container/build. Safe cleanup is a partial deletion (barrel + presentation subtree only, keep data/domain) or a small refactor moving the live data/domain up into `home/` proper — deferred to a dedicated, build-verified pass, not done as a redesign side-task. Evidence: build clean, 229/229 tests, 0 missing locale keys. Remaining: hierarchy still needs review against "exception/work-queue over equal-weight metrics" requirement; E2E/RTL/dark/light screenshot evidence pending. |
| `/admins` | CRUD+DETAIL | dense table, selection/bulk actions, row-action names, impersonate/transfer/protect/roles/reset/delete overlays, narrow strategy | In progress | Foundation merged 2026-07-20 (generic-table/crud-view/modal/form a11y, workbench tokens, i18n fixes). `/admins/[id]` DETAIL route added same day: View/Edit now navigate instead of opening in-place modals (contract violation closed); Manage Roles/Assign to Group/Reset Password reused as dialogs (quick actions, per contract); Activate/Deactivate/Delete are explicit confirmed transitions. Evidence: `scripe build frontend` clean (146 routes), `scripe test frontend` 39/39 files, 229/229 tests (5 new). Remaining before `Verified`: E2E/Playwright pass, light/dark + EN/AR RTL manual screenshot evidence, 320px/1024px reflow check, keyboard-only pass. |
| `/tenants/create` | FORM | three-step progress, edition/permission loading, validation, parent context, success, constrained-height sticky actions | In progress | 2026-07-21: removed decorative per-step icon-tile colors (primary/blue/amber, no status meaning) from the three step headers, normalized to neutral; aligned the free-edition banner from emerald to the codebase's actual green success convention; fixed a silent-copy bug on the success screen's one-time setup-link (no feedback at all, now matches the established copy/Check icon-swap pattern) plus its missing `common.copied` locale key. Also fixed a core cross-cutting bug found while here: tailwindcss-animate's `.animate-in`/`.animate-out` utilities (used ad-hoc in ~54 files) were not honoring OS `prefers-reduced-motion` at all; added a global override. Removed a `!important` global width-transition rule that was silently defeating the signup ProvisioningStep's own correct reduced-motion handling. Fixed two bounce/elastic-easing keyframes (`.sx-pop`) to standard ease-out-expo. Evidence: build clean (146 routes), 229/229 tests, 0 new locale gaps (pre-existing 30-key gap in billing/entitlements/editions noted, unrelated, to be fixed on that route's pass). Remaining before `Verified`: three-step validation/loading/parent-context states not yet re-checked against archetype matrix; E2E/RTL/dark/light screenshot evidence pending. |
| `/integrations/apikeys` | CRUD | scopes, one-time secret display, copy feedback, irreversible revoke, secure overlay focus/scroll | In progress | 2026-07-21: removed decorative violet (static Key row-icon + scope chips) — brand doc reserves violet for action/selection only; scope chips now neutral `secondary` Badge. Converted the clickable key-name `<span onClick>` (not keyboard-focusable) and the "+N more" `<Badge onClick>` to real focusable `<button>`s with visible focus rings; name accent now uses semantic `text-primary` not hardcoded violet. Status column's hand-rolled emerald/amber/red classes replaced with the Badge component's own success/warning/error variants (fixes emerald-vs-green drift, restores cross-module color-meaning). Never-Expires text + GeneratedKeyDialog success tile/check: emerald→green. One-time-secret reveal flow (show-once, explicit non-recoverable warning, copy feedback, secure select-all input) preserved — already satisfies the archetype's secret-display/copy/irreversible-revoke risk points. Evidence: build clean (146 routes), 229/229 tests, 0 locale gaps. Remaining before `Verified`: filtered-empty/permission-limited states, narrow reflow, E2E/RTL/dark/light screenshot evidence. |
| `/entitlements/billing-hub` | DASH | platform/tenant query tabs, zero/stale/error, financial status and chart truth, responsive hierarchy | In progress | 2026-07-21: the hub shell (query-tab switcher) was already neutral/semantic. Fixed the DASH content (BillingDashboardView): KPI cards were the banned hero-metric template — decorative gradient wash + rainbow icon tiles + color-by-decoration (MRR green just for being revenue, trials amber for no reason). Reworked StatCard to neutral cards with quiet bg-muted icon tiles; status color retained ONLY for genuine financial health (churn rate, churn Healthy/At-Risk, cancelled>0), applied to value text and always paired with words/magnitude (color-independent). Neutralized decorative chart-title icons (blue/purple→muted). StripeTestModeBanner amber kept (real financial warning) but its hardcoded English aria-label wired to common.dismiss. Preserved: truthful loading/error/empty states, centralized semantic chart palette, and the edition-breakdown table as the bar-chart's keyboard/SR alternative. Evidence: build clean (146 routes), 229/229 tests, 0 locale gaps. Remaining before `Verified`: platform-vs-tenant context variants, stale/freshness indicator, revenue-trend chart still lacks a table alternative, E2E/RTL/dark/light + responsive-hierarchy screenshot evidence. |
| `/entitlements/editions/[id]` | DETAIL | tabs/accordions/switches, free-edition branches, sticky unsaved bar, save-version/direct-apply/discard confirmations | In progress | 2026-07-21: orchestrator was already correct (active-tab violet = legitimate current-selection). Fixed a hardcoded English "Edit Settings" → existing locale key. ChangeActionBar (sticky unsaved bar): removed `gradient-primary` from both primary save buttons (a same-color no-op gradient that overrode hover + reads as a banned gradient; default primary variant already renders correct solid violet), neutralized a decorative violet dialog-title icon; preserved the meaningful amber pending-changes indicator, destructive direct-apply confirmation, and amber-titled warning dialog. FeaturesTab: neutralized decorative violet header icon + a blue-themed marketing-label sub-panel + amber highlight-section labels. Evidence: build clean (146 routes), 229/229 tests, 0 locale gaps. KNOWN REMAINING (flagged): FeaturesTab marketing-label editor has ~10 hardcoded English strings + emoji-flag language indicators (real Arabic i18n gap); free-edition tab-hiding branches, sticky-bar unsaved/discard/version/direct-apply full state matrix, and E2E/RTL/dark/light screenshots pending. |
| `/entitlements/editions/[id]/overview` | DETAIL | read-only KPI/pricing/free-tier hierarchy, loading/not-found, links to edit/features | In progress | 2026-07-21: removed rainbow per-card accent tiles (violet/blue/emerald/zinc) from the KPI stats → neutral; neutralized all six decorative violet section-header icons; BoolIndicator ENABLED state switched from violet (variant="default") to green (variant="success") with its existing Check+label so it stays color-independent; pricing-matrix values de-emeralded to neutral foreground; free-tier icon emerald→muted; SYSTEM marker amber→plain outline. Loading (spinner) / not-found (destructive text + back) states already truthful and preserved; pricing matrix already serves as the tabular price view. Evidence: build clean, 229/229 tests, 0 locale gaps. Remaining before `Verified`: free-edition vs paid branches, deep-link from edit/features, E2E/RTL/dark/light + 320/1024 reflow screenshots. |

Wave exit: all eight routes are `Verified` or `Verified with deviation`; shared regressions are fixed before expanding.

## 7. Wave 2 — identity, security, tenant, and integration control plane (21)

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/security` | DASH | alert severity, posture summary, recovery guidance, no fear-by-color | Planned | — |
| `/audit` | CRUD | immutable read density, actor/time/event filters, export, bidi identifiers | Planned | — |
| `/integrations/webhooks` | CRUD | enabled/disabled, test/delete actions, delivery status vocabulary | Planned | — |
| `/recycle-bin` | CRUD | restore versus permanent delete consequence and permission clarity | Planned | — |
| `/roles` | CRUD | role lifecycle, assignment context, delete eligibility | Planned | — |
| `/settings/identity-providers` | CRUD | provider status, test/enable/disable/delete, secret-safe rows | Planned | — |
| `/settings/oauth-apps` | CRUD | app status, scope summary, revoke/delete hierarchy | Planned | — |
| `/settings/permissions` | CRUD | dense grouped catalog, search, keyboard scan, no color-only grants | Planned | — |
| `/tenants` | CRUD | tenant state, parent context, suspend/delete, cross-tenant safety wording | Planned | — |
| `/user-groups` | CRUD | group membership/assignment and delete consequence | Planned | — |
| `/users` | CRUD | identity status, membership context, create/edit/status/delete | Planned | — |
| `/settings/identity-providers/create` | FORM | secure long configuration, provider-specific validation/test | Planned | — |
| `/settings/oauth-apps/create` | FORM | redirect URI/scope validation and safe secret lifecycle | Planned | — |
| `/integrations/apikeys/[id]` | DETAIL | masked secret metadata, rotate/revoke transitions, missing/error boundary behavior | Planned | — |
| `/integrations/webhooks/[id]` | DETAIL | delivery history, replay/test, signing-secret and failure states | Planned | — |
| `/roles/[id]` | DETAIL | dense permission matrix, save/delete, keyboard and RTL grouping | Planned | — |
| `/settings` | DETAIL | settings tabs, theme/density/accessibility mapping, persistence feedback | Planned | — |
| `/settings/identity-providers/[id]` | DETAIL | secure edit/test/disable/delete and secret masking | Planned | — |
| `/settings/oauth-apps/[id]` | DETAIL | client/redirect/scope hierarchy, secret rotation/revoke/delete | Planned | — |
| `/tenants/[id]` | DETAIL | tenant identity/status, admin context, tabs, suspension/destructive actions | Planned | — |
| `/user-groups/[id]` | DETAIL | membership assignment/removal, search, unsaved/concurrency | Planned | — |

Wave representatives: `/roles/[id]`, `/integrations/webhooks/[id]`, `/settings/identity-providers/[id]`, `/tenants/[id]`, and `/recycle-bin`.

## 8. Wave 3 — entitlements, billing, and commercial administration (33)

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/entitlements/analytics` | DASH | zero/stale/error, freshness, chart summaries and keyboard access | Planned | — |
| `/entitlements/commission-invoices` | CRUD | invoice lifecycle, currency/amount alignment, export/action eligibility | Planned | — |
| `/entitlements/commission-ledger` | CRUD | immutable financial ledger density, reconciliation/status semantics | Planned | — |
| `/entitlements/commissions` | CRUD | commission create/edit/activate and rate formatting | Planned | — |
| `/entitlements/edition-categories` | CRUD | classification CRUD, empty/filter/delete states | Planned | — |
| `/entitlements/editions` | CRUD | create/compare/archive/delete, version/status hierarchy | Planned | — |
| `/entitlements/features` | CRUD | feature catalog and current owner work preserved; permission/gate clarity | Planned | — |
| `/entitlements/invoices` | CRUD | financial status, amount/date/currency, export | Planned | — |
| `/entitlements/leads` | CRUD | commercial lifecycle actions and status ownership | Planned | — |
| `/entitlements/onboarding/questions` | CRUD | reorder/create/edit/delete, keyboard reorder alternative | Planned | — |
| `/entitlements/onboarding/rules` | CRUD | conditional rule hierarchy/editor and invalid-rule recovery | Planned | — |
| `/entitlements/payouts` | CRUD | payout lifecycle, missing/error boundary behavior, financial caution | Planned | — |
| `/entitlements/tenant-feature-definitions` | CRUD | feature definition lifecycle and technical identifiers | Planned | — |
| `/entitlements/tenant-plans` | CRUD | create/compare/archive, plan status and price summary | Planned | — |
| `/entitlements/user-subscriptions` | CRUD | subscription lifecycle, user/tenant distinction, cancel/change actions | Planned | — |
| `/payment-gateways` | CRUD | provider status, secure configuration, test/disable/delete | Planned | — |
| `/entitlements/editions/create` | FORM | multi-section validation, price/free state, safe cancel | Planned | — |
| `/entitlements/editions/[id]/edit` | FORM | metadata validation, unsaved/cancel/save | Planned | — |
| `/entitlements/tenant-feature-definitions/create` | FORM | technical key validation, help, duplicate/error | Planned | — |
| `/entitlements/tenant-feature-definitions/[id]/edit` | FORM | compatibility-aware editing, validation/save | Planned | — |
| `/entitlements/tenant-plans/create` | FORM | plan/pricing/feature grouping and missing boundary behavior | Planned | — |
| `/entitlements/tenant-plans/[id]/edit` | FORM | validation, unsaved/cancel, missing boundary behavior | Planned | — |
| `/entitlements/editions/compare` | DETAIL | wide comparison matrix, explicit data scroller/narrow alternative | Planned | — |
| `/entitlements/overrides/[tenantId]` | DETAIL | high-risk direct override warning, before/after, audit consequence | Planned | — |
| `/entitlements/platform-stripe` | DETAIL | provider connection, secret/verification/error states | Planned | — |
| `/entitlements/signup-content` | DETAIL | editor/preview separation, save/error, locale content | Planned | — |
| `/entitlements/subscriptions/[tenantId]` | DETAIL | plan/lifecycle history, change/cancel, financial consequence | Planned | — |
| `/entitlements/tenant-feature-definitions/[id]` | DETAIL | read/configure hierarchy, technical metadata and usage | Planned | — |
| `/entitlements/tenant-plans/compare` | DETAIL | wide plan matrix, price/feature comparison, responsive access | Planned | — |
| `/entitlements/tenant-plans/[id]` | DETAIL | configuration tabs, status/actions, read-only branches | Planned | — |
| `/my-payment-methods` | DETAIL | add/remove/set-primary, masked data, confirmation/failure | Planned | — |
| `/my-stripe-account` | DETAIL | connection/verification/loading/error and external-provider clarity | Planned | — |
| `/my-subscription` | DETAIL | current plan/status/limits and change/cancel eligibility | Planned | — |

Wave representatives: `/entitlements/editions/compare`, `/entitlements/commission-ledger`, `/entitlements/overrides/[tenantId]`, `/entitlements/platform-stripe`, `/entitlements/onboarding/rules`, and `/my-payment-methods`.

## 9. Wave 4 — active operational foundation workspaces (19)

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/dashboard` | DASH | operational event/metric hierarchy, freshness, zero/error | Planned | — |
| `/hrms` | DASH | staff operations summary, attention queues, permissions | Planned | — |
| `/party-kernel` | DASH | party/relationship overview and merge attention | Planned | — |
| `/custom-fields` | CRUD | field definition/schema configuration, type/status, delete impact | Planned | — |
| `/hrms/certifications` | CRUD | expiry/status, dates, staff linkage references | Planned | — |
| `/hrms/employment-records` | CRUD | employment lifecycle, date/status readability | Planned | — |
| `/hrms/qualifications` | CRUD | qualification/evidence status and expiry | Planned | — |
| `/hrms/staff-assignments` | CRUD | assignment scope, dates, organization references | Planned | — |
| `/hrms/staff-availabilities` | CRUD | time/availability ranges, locale/RTL chronology | Planned | — |
| `/hrms/staff-competencies` | CRUD | competency levels/evidence and scan density | Planned | — |
| `/hrms/staff-members` | CRUD | canonical staff CRUD, identity link distinction, status/actions | Planned | — |
| `/party-kernel/contact-points` | CRUD | contact type/preference/verification and bidi values | Planned | — |
| `/party-kernel/merge-candidates` | CRUD | comparison, irreversible merge consequence, provenance | Planned | — |
| `/party-kernel/parties` | CRUD | person/organization distinction and stable references | Planned | — |
| `/party-kernel/party-organizations` | CRUD | organization identity/contact/status | Planned | — |
| `/party-kernel/party-people` | CRUD | person identity/contact, privacy-aware fields | Planned | — |
| `/party-kernel/party-relationships` | CRUD | relationship direction/type/status without visual ambiguity | Planned | — |
| `/party-kernel/party-roles` | CRUD | role ownership/scope and lifecycle | Planned | — |
| `/work-items` | CRUD | status/assignee/due date, comments/actions, empty/filter states | Planned | — |

Wave representatives: `/hrms/staff-members`, `/hrms/staff-availabilities`, `/party-kernel/merge-candidates`, `/party-kernel/party-relationships`, `/custom-fields`, and `/dashboard`.

## 10. Wave 5 — governance, communication, analytics, and customization (21)

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/analytics` | DASH | platform analytics freshness, zero/stale/error, chart alternatives | Planned | — |
| `/compliance` | DASH | compliance attention/risk hierarchy without alarmist decoration | Planned | — |
| `/analytics/events` | CRUD | event stream density, time/filter/bidi payload references | Planned | — |
| `/communication/notifications` | CRUD | read/delivery/status filters and action feedback | Planned | — |
| `/communication/templates` | CRUD | template status/channel/locale, create/edit/archive/delete | Planned | — |
| `/compliance/consent` | CRUD | consent purpose/status/evidence and sensitive actions | Planned | — |
| `/compliance/data-inventory` | CRUD | classification, owner, retention, dense governance scan | Planned | — |
| `/compliance/dsr` | CRUD | request lifecycle, due dates, sensitive-data masking | Planned | — |
| `/compliance/regulations` | CRUD | reference lifecycle, jurisdiction/status | Planned | — |
| `/compliance/reports` | CRUD | generate/loading/export/failure and report status | Planned | — |
| `/customization/menus` | CRUD | definition lifecycle, scope, create/edit/delete | Planned | — |
| `/communication/message-composer` | FORM | recipients, content/channel validation, send/partial failure | Planned | — |
| `/communication/templates/new` | FORM | rich editor, variables, preview, locale/channel validation | Planned | — |
| `/communication/templates/[id]/edit` | FORM | save/error/preview, version/unsaved state | Planned | — |
| `/compliance/dsr/[id]` | DETAIL | sensitive lifecycle transitions, evidence, masking, audit | Planned | — |
| `/compliance/reports/[id]` | DETAIL | readable report, status, export/error | Planned | — |
| `/compliance/retention` | DETAIL | legally consequential settings, confirmation and version context | Planned | — |
| `/customization/branding` | DETAIL | bounded tenant brand preview, contrast invariants, save/reset | Planned | — |
| `/customization/gallery` | DETAIL | theme selection/preview and canonical/deprecated labeling | Planned | — |
| `/customization/menus/customize` | STUDIO | reorder/editor preview, keyboard alternative, reset/apply | Planned | — |
| `/customization/themes` | STUDIO | canonical vs preview-only styles, live preview isolation, reset/apply | Planned | — |

Wave representatives: `/communication/message-composer`, `/communication/templates/[id]/edit`, `/compliance/dsr/[id]`, `/compliance/retention`, `/customization/menus/customize`, and `/customization/themes`.

## 11. Wave 6 — authentication, workspace entry, and standalone studio (21)

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/authorize` | AUTH | consent/deny scopes, requesting app identity, security language | Planned | — |
| `/change-password` | AUTH | current/new validation, loading/error/success, session consequence | Planned | — |
| `/dashboard-preview` | AUTH | preview shell isolation and no confusion with production state | Planned | — |
| `/forgot-password` | AUTH | request validation, neutral account-disclosure behavior, success/error | Planned | — |
| `/magic-link` | AUTH | request/sent/invalid/expired/retry states | Planned | — |
| `/not-authorized` | AUTH | reason-safe denial, recovery/navigation, no fake empty | Planned | — |
| `/privacy` | AUTH | readable legal content, headings, narrow/RTL | Planned | — |
| `/qr-approve` | AUTH | scan/pending/approved/rejected/expired and explicit device identity | Planned | — |
| `/reset-password` | AUTH | token invalid/expired, validation/loading/success | Planned | — |
| `/setup-account` | AUTH | invitation/setup validation, expired/error/success | Planned | — |
| `/signup` | AUTH | multi-step workspace/account/plan flow, validation and back/forward | Planned | — |
| `/signup/complete` | AUTH | shared finalize screen verified at this URL, redirect/error | Planned | — |
| `/signup/finalize` | AUTH | shared finalize screen verified independently at this URL | Planned | — |
| `/sso/callback` | AUTH | loading/error/redirect and assistive status announcement | Planned | — |
| `/sso/saml/callback` | AUTH | loading/error/redirect and SAML-safe error language | Planned | — |
| `/studio-preview` | AUTH | branded auth preview isolation and close/return path | Planned | — |
| `/terms` | AUTH | readable legal content, headings, narrow/RTL | Planned | — |
| `/` | HUB | deterministic redirect to `/overview`, loading/error-free | Planned | — |
| `/hub` | HUB | workspace available/hidden/locked and selection keyboard flow | Planned | — |
| `/activate-workspace` | HUB | activation/loading/error, capability truth and recovery | Planned | — |
| `/customizer` | STUDIO | full editor/preview, reset/apply, keyboard controls, bounded legacy styles | Planned | — |

Wave representatives: `/signup`, `/authorize`, `/qr-approve`, `/sso/saml/callback`, `/hub`, `/activate-workspace`, `/customizer`, and `/terms`.

## 12. Wave 7 — technical and commercial documentation (4)

These routes share the semantic foundation but are a separate readable-content visual workstream; operational dashboard density must not be applied blindly.

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/docs` | DOCS | correct redirect to technical overview | Planned | — |
| `/docs/[...slug]` | DOCS | TOC, headings, code/table overflow, search/navigation, RTL | Planned | — |
| `/commercial` | DOCS | correct redirect to commercial overview | Planned | — |
| `/commercial/[...slug]` | DOCS | readable commercial content, media, navigation, RTL and brand restraint | Planned | — |

## 13. Wave 8 — business-deferred Marketplace, Plugins, and Media (18)

These routes remain in the whole-app ledger. Until their product capabilities are reactivated, the UX goal is honest deferral and safe inheritance—not inventing product completeness.

| Route | Profile | Route-specific proof | Status | Evidence |
|---|---|---|---|---|
| `/marketplace` | CRUD / deferred | catalog loading/empty/error and truthful availability | Deferred, preserved | — |
| `/marketplace/categories` | CRUD / deferred | category management truth and lifecycle | Deferred, preserved | — |
| `/marketplace/developers` | CRUD / deferred | developer state and “coming soon” honesty | Deferred, preserved | — |
| `/marketplace/reviews` | CRUD / deferred | review moderation/status and permission states | Deferred, preserved | — |
| `/marketplace/submissions` | CRUD / deferred | submission lifecycle and moderation actions | Deferred, preserved | — |
| `/plugins/catalog` | CRUD / deferred | catalog availability/install eligibility and loading | Deferred, preserved | — |
| `/plugins/definitions` | CRUD / deferred | definition lifecycle and technical metadata | Deferred, preserved | — |
| `/plugins/installed` | CRUD / deferred | activation/status/update/error and truthful capability | Deferred, preserved | — |
| `/plugins/logs` | CRUD / deferred | log density, severity, time and bidi references | Deferred, preserved | — |
| `/plugins/[installationId]/logs` | CRUD / deferred | installation-scoped logs, filter/error | Deferred, preserved | — |
| `/marketplace/financials` | DASH / deferred | revenue/payout truth, zero/stale/error | Deferred, preserved | — |
| `/marketplace/[id]` | DETAIL / deferred | screenshots/pricing/reviews without implying purchasable readiness | Deferred, preserved | — |
| `/plugins/[installationId]` | DETAIL / deferred | embedded frame/postMessage focus and security isolation | Deferred, preserved | — |
| `/plugins/[installationId]/settings` | DETAIL / deferred | extension-owned settings, save/error and isolation | Deferred, preserved | — |
| `/marketplace/my-earnings` | PLACEHOLDER | honest unavailable state and next step | Deferred, preserved | — |
| `/marketplace/my-profile` | PLACEHOLDER | honest unavailable state and next step | Deferred, preserved | — |
| `/marketplace/my-submissions` | PLACEHOLDER | honest unavailable state and next step | Deferred, preserved | — |
| `/media` | PLACEHOLDER | remove mojibake; do not claim backend is fully configured without runtime evidence | Deferred, preserved | — |

## 14. Coverage totals

| Wave | Scope | Count |
|---|---|---:|
| 1 | approved representative pilots | 8 |
| 2 | identity/security/tenant/integrations | 21 |
| 3 | entitlements/billing/commercial administration | 33 |
| 4 | active operational foundation workspaces | 19 |
| 5 | governance/communication/analytics/customization | 21 |
| 6 | auth/workspace entry/standalone studio | 21 |
| 7 | technical/commercial docs | 4 |
| 8 | business-deferred Marketplace/Plugins/Media | 18 |
| **Total** | **all routes** | **145** |

Profile totals at inventory time: 62 CRUD, 29 DETAIL, 18 AUTH, 12 FORM, 10 DASH, 4 DOCS, 4 PLACEHOLDER/deferred, 3 HUB, and 3 STUDIO.

## 15. Evidence update protocol

When a route changes status, replace `—` with links to:

- focused test output or named test files;
- visual captures indexed by route/theme/locale/viewport/state;
- accessibility/keyboard results;
- locale/RTL checks;
- affected build/lint/type verification;
- an approved deviation or blocker when applicable.

Do not bulk-mark a wave `Verified` because shared components pass. Each route needs at least route-level composition/state evidence, and each representative needs the full wave matrix.

## 16. Next safe action

Write the executable TDD plan, establish the clean baseline and valid visual runtime strategy, then begin Wave 0 with the smallest behavior-backed fixes: authoritative direction/landmarks and dialog/modal focus before visual token changes fan out across the route surface.
