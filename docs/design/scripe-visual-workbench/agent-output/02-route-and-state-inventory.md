# SCRIPE Route and State Inventory

> Snapshot: 2026-07-18  
> Evidence level: static route/component evidence plus limited runtime evidence  
> Runtime limitation: the existing `next start` instance returns page HTML but 500s every referenced chunk because its `.next` build was rewritten after process start and no longer has a production `BUILD_ID`. Current screenshots from that instance are blank-canvas failure evidence, not visual baselines.

## Inventory totals

- 145 `page.tsx` files produce 145 unique URLs; no duplicate paths were found.
- 120 pages are authenticated module routes under the shared `DashboardLayout`.
- Route groups: 120 module, 18 auth, 2 technical docs, 2 commercial docs, 2 hub, and 1 studio/customizer.
- Workspace route folders are organizational only. Runtime workspace names, locks, visibility, home route, and accessible routes come from the backend menu APIs.
- The dashboard router supports 50 explicit layout-template values; the login registry contains 23 templates.
- 114/145 route entries use `ModuleErrorBoundary`; 95/145 use `next/dynamic`; six use explicit `Suspense`; three redirect.
- Only one segment-level loading file exists, under `(modules)`. Root has `global-error.tsx` and `not-found.tsx`; no route-group `error.tsx` files were found.
- `GenericCrudView` is referenced by 45 module TSX files and is the highest-leverage shared state surface.

## Evidence and status legend

The compact profiles below carry the required per-route fields without repeating identical shell/state facts 145 times.

| Profile | Shell/layout | Main pattern | Density / session | Theme, locale, direction, responsive | Loading / empty / error / disabled | Permission / destructive / overlays |
|---|---|---|---|---|---|---|
| `AUTH` | pass-through auth shell + configurable login/auth layouts | focused authentication/recovery form | comfortable; occasional | code supports light/dark, EN/AR, LTR/RTL, narrow auth rules; runtime unverified | hydration/redirect, validation, submit loading, error and tenant-status variants depend on route | public or pre-auth; dialogs uncommon; security states route-specific |
| `DASH` | `DashboardLayout` (Nexus default; 50 selectable templates) | metrics, actions, charts, activity | medium-dense; long session | global code support exists; visual/runtime quality unverified | child-level loading/empty/error; permission-minimal variants vary | route-guarded; generally no destructive action; popovers/tooltips possible |
| `CRUD` | `DashboardLayout` | `GenericCrudView`/table or comparable list | dense; long session | global code support exists; visual/runtime quality unverified | shared initial loading, retryable error, no-data table/cards, form disabled/loading | route guard + action permissions; create/edit/view dialogs, confirmations, row/bulk destructive actions as configured |
| `FORM` | `DashboardLayout` unless otherwise noted | create/edit/wizard | medium; occasional but high-attention | global code support exists; visual/runtime quality unverified | field validation, submit/loading, disabled actions, API failure | route guard; destructive only where noted; dialog/stepper varies |
| `DETAIL` | `DashboardLayout` | detail/configuration tabs, accordions, forms | medium-dense; long or focused | global code support exists; visual/runtime quality unverified | loading/not-found/error, section save states | route guard; edit/destructive/confirm behavior varies by route |
| `PLACEHOLDER` | `DashboardLayout` | static welcome/coming-soon/empty surface | low; occasional | inherited code support; runtime unverified | usually no meaningful state model | route guard only; no destructive action |
| `DOCS` | `DocsLayout` | document connector | reading density; long session | separate visual system; EN/AR and RTL require independent audit | connector loading/not-found behavior | public/document permissions; no destructive action |
| `HUB` | standalone hub shell | workspace selection/activation | medium; occasional | code support exists; runtime unverified | activation/loading/error states | authenticated context; activation action, no routine destructive flow |
| `STUDIO` | full-screen customizer + tenant branding provider | live theme/layout customization | dense; long session | deliberately exercises theme/locale/layout settings | preview/loading/editor errors | elevated customization permissions; confirmation/reset flows possible |

Status notation used below: `S/U` means support is visible in code but the actual screen remains runtime-unverified. This distinction applies to light, dark, EN, AR, LTR, RTL, responsive, keyboard, loading, empty, error, disabled, and permission-denied visual quality unless a route note says otherwise.

## High-priority representative routes

| Route | Product / primary user job | Shell and main components | Density / use | State and overlay evidence | Visual issues / audit priority |
|---|---|---|---|---|---|
| `/login` | Platform/tenant auth; authenticate securely | auth shell; `LoginView`, `LoginLayoutRouter`, `LoginFormRouter`; 23 templates | comfortable; frequent but brief | hydration/redirect/tenant-resolution loading; suspended/canceled; tenant-not-found; form/SSO/passkey states; no top-level destructive action | Runtime currently blank because stale server chunks 500. Existing source has expressive purple/gradient/glow auth tokens. High pilot; dark/light/AR/narrow required. |
| `/overview` | Platform; orient and choose next work | `DashboardLayout`; `HomeView`, welcome, quick actions, stats, activity | medium; long-session landing | summary/activity loading and retry; recent-activity empty; permission absence becomes `MinimalWelcome` | Repeated action/metric patterns and color semantics require evidence. High pilot. |
| `/admins` | Identity; search and manage administrators/access | `DashboardLayout`; `AdminsView` + `GenericCrudView` | dense; long session | loading/error/no-data; sort/filter/select/pagination; view/edit/roles/reset/transfer/group dialogs; individual/bulk delete and confirmations | Supplied screenshot proves purple-black hierarchy collapse, tiny controls, and wide unused canvas. High pilot. |
| `/tenants/create` | Identity; provision tenant/admin/edition | `DashboardLayout`; `CreateTenantView`; three-step wizard | medium; high-attention occasional | validation, no editions, permission loading, disabled back/next, submission, success; `?parentId=` | Vertical efficiency, help/error grouping, sticky actions, 1366×768 and narrow behavior. High pilot. |
| `/integrations/apikeys` | Integrations; create/revoke secure machine key | `DashboardLayout`; `ApiKeysView` + shared CRUD; generated-key dialog | medium-dense; security-focused | CRUD states; scopes popover; one-time secret display; irreversible revoke confirmation; detail companion route | Long dialog/drawer scroll, focus, one-time secret hierarchy and destructive clarity. High pilot/security. |
| `/entitlements/billing-hub` | Entitlements; monitor platform or tenant commercial state | `DashboardLayout`; `BillingHubView`; query-param tabs | dense dashboard; long session | page suspense; platform 3 tabs, tenant 5; children own loading/empty/error/chart states | Data hierarchy, zero/stale/error states and truthful charts. High pilot. |
| `/entitlements/editions/[id]` | Entitlements; configure edition features/pricing/promotions/version | `DashboardLayout`; `EditionDetailView`; tabs/accordions/switches/forms | dense; long focused session | loading/not-found; conditional free-edition tabs; sticky unsaved bar; save-version dialog; direct-apply confirmation; immediate discard | Strongest configuration pilot: hierarchy, sticky actions, destructive/direct-apply semantics, permission state. |
| `/entitlements/editions/[id]/overview` | Entitlements; inspect edition configuration | `DashboardLayout`; `EditionOverviewView` | medium-dense; focused | loading/not-found; KPI/info/pricing/free-tier; links to edit/features | Companion read-only hierarchy and status treatment. |

All eight require dark + light, EN/LTR + AR/RTL, 1440×900, 1366×768, 1024, narrow reference where supported, 200% zoom/reflow, keyboard-only, reduced motion, and at least one realistic non-default state.

## Complete authenticated route catalog

### Platform administration and control plane (46)

| Route | Job / surface | Profile | Route-specific overlays, destructive states, or notes |
|---|---|---|---|
| `/admins` | manage administrators | `CRUD` | detailed pilot above; many dialogs, bulk actions, delete |
| `/analytics` | inspect platform analytics | `DASH` | charts/data states |
| `/analytics/events` | inspect analytics event stream | `CRUD` | read-oriented stream |
| `/audit` | inspect audit records | `CRUD` | dense read/filter/export surface |
| `/communication/message-composer` | compose human message | `FORM` | recipient/content validation, send state |
| `/communication/notifications` | manage notifications | `CRUD` | status/filter/read actions |
| `/communication/templates` | manage message templates | `CRUD` | create/edit/archive/delete as configured |
| `/communication/templates/new` | create message template | `FORM` | editor validation/preview |
| `/communication/templates/[id]/edit` | edit message template | `FORM` | editor save/error/preview |
| `/compliance` | compliance overview | `DASH` | policy/attention states |
| `/compliance/consent` | manage consent records | `CRUD` | sensitive-state actions |
| `/compliance/data-inventory` | inspect classified data inventory | `CRUD` | dense governance table |
| `/compliance/dsr` | manage data-subject requests | `CRUD` | explicit lifecycle actions |
| `/compliance/dsr/[id]` | review DSR lifecycle | `DETAIL` | state transitions and sensitive actions |
| `/compliance/regulations` | manage regulation references | `CRUD` | create/edit/archive |
| `/compliance/reports` | list compliance reports | `CRUD` | generate/export actions |
| `/compliance/reports/[id]` | inspect compliance report | `DETAIL` | read/export |
| `/compliance/retention` | configure retention | `DETAIL` | high-risk configuration/confirmations |
| `/customization/branding` | edit tenant branding | `DETAIL` | previews and saves |
| `/customization/gallery` | browse theme/gallery choices | `DETAIL` | selection/preview |
| `/customization/menus` | manage menu definitions | `CRUD` | create/edit/delete |
| `/customization/menus/customize` | customize navigation | `STUDIO` | editor/preview/reorder |
| `/customization/themes` | manage visual themes | `STUDIO` | token/layout preview and apply/reset |
| `/integrations/apikeys` | manage API keys | `CRUD` | detailed pilot above |
| `/integrations/apikeys/[id]` | inspect API key | `DETAIL` | no `ModuleErrorBoundary`; revoke/rotate security actions |
| `/integrations/webhooks` | manage webhooks | `CRUD` | enable/disable/delete/test |
| `/integrations/webhooks/[id]` | inspect webhook/deliveries | `DETAIL` | replay/test/secret-sensitive actions |
| `/overview` | orient and act | `DASH` | detailed pilot above |
| `/recycle-bin` | restore or permanently remove records | `CRUD` | destructive permanent-delete semantics |
| `/roles` | manage roles | `CRUD` | create/edit/delete |
| `/roles/[id]` | configure role permissions | `DETAIL` | dense permission matrix, save/delete |
| `/security` | monitor security posture | `DASH` | alerts/status/action guidance |
| `/settings` | platform preferences | `DETAIL` | tabs/theme/layout/accessibility settings |
| `/settings/identity-providers` | manage identity providers | `CRUD` | enable/disable/delete/test |
| `/settings/identity-providers/create` | create identity provider | `FORM` | long secure configuration |
| `/settings/identity-providers/[id]` | configure identity provider | `DETAIL` | secret/testing/destructive states |
| `/settings/oauth-apps` | manage OAuth apps | `CRUD` | enable/revoke/delete |
| `/settings/oauth-apps/create` | create OAuth app | `FORM` | redirect/scope validation |
| `/settings/oauth-apps/[id]` | configure OAuth app | `DETAIL` | secret rotation/revoke/delete |
| `/settings/permissions` | inspect permissions | `CRUD` | dense grouped permission catalog |
| `/tenants` | manage tenants | `CRUD` | create/edit/suspend/delete as authorized |
| `/tenants/create` | create tenant | `FORM` | detailed pilot above |
| `/tenants/[id]` | inspect/configure tenant | `DETAIL` | tabs, admin context, suspension/destructive actions |
| `/user-groups` | manage user groups | `CRUD` | create/edit/delete/assignment |
| `/user-groups/[id]` | configure group membership | `DETAIL` | member assignment/remove |
| `/users` | manage identity users | `CRUD` | create/edit/status/delete |

### Billing and entitlements (36)

| Route | Job / surface | Profile | Route-specific notes |
|---|---|---|---|
| `/entitlements/analytics` | commercial analytics | `DASH` | charts/zero/stale/error |
| `/entitlements/billing-hub` | unified billing console | `DASH` | detailed pilot above |
| `/entitlements/commission-invoices` | commission invoice list | `CRUD` | finance-state actions |
| `/entitlements/commission-ledger` | inspect commission ledger | `CRUD` | dense read-only financial rows |
| `/entitlements/commissions` | configure commissions | `CRUD` | create/edit/activate |
| `/entitlements/edition-categories` | manage edition categories | `CRUD` | classification CRUD |
| `/entitlements/editions` | manage editions | `CRUD` | create/compare/archive/delete |
| `/entitlements/editions/compare` | compare editions | `DETAIL` | wide matrix/responsive overflow |
| `/entitlements/editions/create` | create edition | `FORM` | multi-section validation |
| `/entitlements/editions/[id]` | configure edition | `DETAIL` | detailed pilot above |
| `/entitlements/editions/[id]/edit` | edit edition metadata | `FORM` | save/cancel/validation |
| `/entitlements/editions/[id]/overview` | inspect edition | `DETAIL` | detailed companion above |
| `/entitlements/features` | manage feature catalog | `CRUD` | current dirty user work; do not modify |
| `/entitlements/invoices` | inspect invoices | `CRUD` | financial status/export |
| `/entitlements/leads` | manage commercial leads | `CRUD` | lifecycle actions |
| `/entitlements/onboarding/questions` | configure onboarding questions | `CRUD` | reorder/create/edit/delete |
| `/entitlements/onboarding/rules` | configure onboarding rules | `CRUD` | conditional logic/editor |
| `/entitlements/overrides/[tenantId]` | configure tenant overrides | `DETAIL` | high-risk direct entitlement changes |
| `/entitlements/payouts` | manage payouts | `CRUD` | no `ModuleErrorBoundary`; finance lifecycle |
| `/entitlements/platform-stripe` | configure platform payment provider | `DETAIL` | provider/secret/connection states |
| `/entitlements/signup-content` | configure signup content | `DETAIL` | editor/preview/save |
| `/entitlements/subscriptions/[tenantId]` | inspect tenant subscription | `DETAIL` | lifecycle/plan changes |
| `/entitlements/tenant-feature-definitions` | manage tenant feature definitions | `CRUD` | create/edit/delete |
| `/entitlements/tenant-feature-definitions/create` | create feature definition | `FORM` | validation |
| `/entitlements/tenant-feature-definitions/[id]` | inspect feature definition | `DETAIL` | read/configure |
| `/entitlements/tenant-feature-definitions/[id]/edit` | edit feature definition | `FORM` | validation/save |
| `/entitlements/tenant-plans` | manage tenant plans | `CRUD` | create/compare/archive |
| `/entitlements/tenant-plans/compare` | compare tenant plans | `DETAIL` | wide matrix/overflow |
| `/entitlements/tenant-plans/create` | create tenant plan | `FORM` | no `ModuleErrorBoundary` |
| `/entitlements/tenant-plans/[id]` | inspect tenant plan | `DETAIL` | config/action tabs |
| `/entitlements/tenant-plans/[id]/edit` | edit tenant plan | `FORM` | no `ModuleErrorBoundary` |
| `/entitlements/user-subscriptions` | manage user subscriptions | `CRUD` | lifecycle actions |
| `/my-payment-methods` | manage own payment methods | `DETAIL` | add/remove/primary confirmations |
| `/my-stripe-account` | inspect own provider account | `DETAIL` | connection/verification states |
| `/my-subscription` | inspect own subscription | `DETAIL` | plan/status/action states |
| `/payment-gateways` | manage payment gateways | `CRUD` | secure provider/configuration actions |

### Foundation workspaces (27)

| Route group | Routes and jobs | Profile / notes |
|---|---|---|
| Analytics | `/dashboard` — operational metrics/event monitoring | `DASH`; distinct from `/overview` |
| Custom Fields | `/custom-fields` — manage custom field definitions | `CRUD` |
| HRMS | `/hrms` overview; `/hrms/certifications`, `/hrms/employment-records`, `/hrms/qualifications`, `/hrms/staff-assignments`, `/hrms/staff-availabilities`, `/hrms/staff-competencies`, `/hrms/staff-members` | overview `DASH`; remaining routes `CRUD`; dense long-session staff operations |
| Party Kernel | `/party-kernel` overview; `/party-kernel/contact-points`, `/party-kernel/merge-candidates`, `/party-kernel/parties`, `/party-kernel/party-organizations`, `/party-kernel/party-people`, `/party-kernel/party-relationships`, `/party-kernel/party-roles` | overview `DASH`; remaining routes `CRUD`; relationship/merge actions need explicit state semantics |
| Plugins | `/plugins/catalog`, `/plugins/definitions`, `/plugins/installed`, `/plugins/logs`, `/plugins/[installationId]`, `/plugins/[installationId]/logs`, `/plugins/[installationId]/settings` | catalog/log lists `CRUD`; instance/settings `DETAIL`; lower migration priority because business-deferred |
| Work Management | `/work-items` — manage generic work items | `CRUD` |
| Media | `/media` — media welcome/empty surface | `PLACEHOLDER`; static rather than connected module view |

### Marketplace (10; lower/deferred migration priority)

`/marketplace`, `/marketplace/[id]`, `/marketplace/categories`, `/marketplace/developers`, `/marketplace/financials`, `/marketplace/reviews`, `/marketplace/submissions`, `/marketplace/my-earnings`, `/marketplace/my-profile`, and `/marketplace/my-submissions`.

Profile: catalog/detail/list mix (`CRUD`/`DETAIL`), but vendor routes are literal “coming soon” placeholders. Current governance keeps Marketplace business-deferred; do not spend pilot design effort here before active Release 1 operator surfaces.

## Non-dashboard routes (25)

| Route(s) | Job | Profile / notes |
|---|---|---|
| `/authorize` | OAuth/authorization decision | `AUTH`; consent/deny/security states |
| `/change-password` | change credential | `AUTH`; validation/loading/error |
| `/dashboard-preview` | preview dashboard theme/layout | `AUTH`-group route with preview shell; visual-tooling surface |
| `/forgot-password` | request recovery | `AUTH`; validation/success/error |
| `/login` | authenticate | `AUTH`; detailed pilot above |
| `/magic-link` | magic-link authentication | `AUTH`; request/sent/invalid/expired |
| `/not-authorized` | permission-denied explanation | `AUTH`; denial/recovery navigation |
| `/privacy` | privacy content | `AUTH`; reading surface |
| `/qr-approve` | approve QR/device flow | `AUTH`; scan/pending/approved/rejected/expired |
| `/reset-password` | reset credential | `AUTH`; validation/expired/loading/success |
| `/setup-account` | complete account setup | `AUTH`; validation/loading/error |
| `/signup` | create workspace/account | `AUTH`; multi-step validation/plan states |
| `/signup/complete`, `/signup/finalize` | finalize signup | `AUTH`; both render `SignupFinalizeScreen` |
| `/sso/callback`, `/sso/saml/callback` | complete SSO callback | `AUTH`; loading/error/redirect |
| `/studio-preview` | preview login/studio configuration | `AUTH`-group preview surface |
| `/terms` | terms content | `AUTH`; reading surface |
| `/docs` | redirect to technical overview | `DOCS`; redirects to `/docs/get-started/overview` |
| `/docs/[...slug]` | read technical docs | `DOCS`; `TechnicalPageConnector` |
| `/commercial` | redirect to commercial overview | `DOCS`; redirects to `/commercial/why-scripe-overview` |
| `/commercial/[...slug]` | read commercial docs | `DOCS`; `CommercialPageConnector`; separate marketing posture |
| `/hub` | select workspace | `HUB` |
| `/activate-workspace` | activate workspace/capability context | `HUB`; activation/loading/error |
| `/customizer` | full visual customizer | `STUDIO` |
| `/` | default module redirect | redirects to `/overview` |

## Cross-cutting state findings

- Every route is wrapped by `AppProvider`, which supplies theme, i18n, permissions, tenant context, dynamic navigation, workspace state, root error handling, and route guards.
- `GenericCrudView` centralizes useful loading/error/no-data/responsive/dialog behaviors, but static code computes `canView`, `canUpdate`, and `canDelete` without using them directly in shared rendering. Route-level denial still comes from `RouteGuard`; action-level behavior needs focused verification.
- The page registry used by menu customization is not route truth: it contains 12 active entries, one points to missing `/profile`, and 134 App Router routes are absent.
- Default Nexus and some route pages both render `<main>`, creating a static nested-main risk.
- Theme/locale/RTL/responsive support exists centrally, but no live matrix has yet proved 145-route quality.

## Implementation priority inferred from dependency impact

1. `AppProvider`, `DashboardLayout`/Nexus, loading/error/permission states, `GenericCrudView`, table, dialog, confirmation, form, and navigation foundations.
2. The seven seed routes plus edition overview.
3. Identity, Entitlements, Integrations, HRMS, Party, Custom Fields, Work Management, and Analytics families.
4. Compliance, Communication, Customization/settings, and remaining auth/recovery routes.
5. Marketplace and Plugins after current business deferral changes.
6. Technical/commercial docs as a separate visual-system workstream rather than a blind app-theme migration.
