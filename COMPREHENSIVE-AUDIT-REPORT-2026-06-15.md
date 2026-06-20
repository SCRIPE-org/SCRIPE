# Comprehensive SCRIPE Next-Phase Audit Report

> Remediation note (2026-06-18): This original audit is preserved as the baseline defect report. Current fix status and verification evidence now live in `docs/implementation/2026-06-15-next-phase-remediation.md`. Findings below that say direct checkout webhook fulfillment, Admin Content endpoint drift, Kanban drag/drop, lead note optimism, pricing currency drift, or signup-content live-mode backend guard are missing are superseded by that remediation ledger and current code.

Date: 2026-06-15  
Auditor: Codex (GPT-5 coding agent)  
Scope: 4 streams, 40+ target files, required implementation/status/spec/plan/signup/security docs, and targeted cross-stream architecture/security checks.  
Methodology: Droprompt attempted first, but returned `429 DAILY_LIMIT`; proceeded with local code/doc review using `rg`, file reads, endpoint/route comparisons, migration existence checks, and static architecture/security review. No runtime build, browser, auth-login test, or database migration execution was performed.

## Executive Summary

Overall quality: CONDITIONAL

The implementation has real depth: the Leads CRM is mostly usable, pricing has real multi-currency support, backend permission guards are generally strong, and the 3-provider migrations for the new billing/signup-content entities exist. But this is not go-live ready. There are contract mismatches in the Admin Content Hub that break user-visible CRUD paths, and the direct Stripe checkout stream is architecturally incomplete: it creates `PendingSignupSession` rows but the webhook does not provision them.

Critical gaps: 4

1. Direct checkout payment does not provision a tenant because the Stripe webhook only handles subscription metadata, not `pendingSessionId`.
2. Onboarding option reorder is broken: frontend sends `POST { orderedIds }`; backend expects `PUT { orderedOptionIds }`.
3. Signup Content mode/logos API contracts are broken: frontend sends `contentMode` and `/customer-logos`; backend expects `mode` and `/logos`.
4. `StripeEventLog` exists but is not used by `ProcessStripeWebhookCommandHandler`; idempotency relies on `PaymentTransaction` side effects and misses the design promise.

Recommendations: 13

Go-live readiness: Ready with fixes for Leads/Pricing; Not ready for Billing Checkout and Admin Content Hub until critical endpoint/webhook defects are fixed.

Quality grade: C+

## Document Deep-Dive

| Doc | Primary claim | Implementation approach promised | Risk / constraint notes | Delivered artifacts expected |
|---|---|---|---|---|
| `docs/IMPLEMENTATION-STATUS-2026-06-15.md` | Four Next-Phase streams are mostly complete; billing has known pending-session gap. | Seed leads, Kanban/detail CRM, onboarding option CRUD, signup content admin, pricing tab, direct Stripe checkout skeleton. | Direct checkout webhook branch explicitly incomplete; Admin hub depends on endpoint parity. | Target files listed in user prompt plus billing entities/migrations and auth checkout endpoint. |
| `docs/superpowers/specs/2026-06-15-leads-crm-design.md` | Leads CRM should be sales-operable, seeded, and Kanban-driven. | Dev lead seeder, add-note, delete, convert saga, drawer timeline, drag/drop Kanban, scoring/tags. | Soft delete, append-only activity, optimistic Kanban, saga compensation. | Seeder, startup seeder hook, Kanban card/view, LeadsView, VM, drawer, convert UI. |
| `docs/superpowers/specs/2026-06-15-admin-content-hub-design.md` | Admins should manage onboarding questions/options and public signup content. | Three-panel question editor, options/conditions/live preview; welcome/trust/logo admin with live-mode guard. | Admin-only, `isSystem` immutability, real-data gate before Live mode. | Onboarding option CRUD files, signup-content views/dialogs/repo/service, locale registry. |
| `docs/superpowers/specs/2026-06-15-pricing-trust-golive-design.md` | Pricing should support strategic EGP/SAR and admin-managed multi-currency values. | Edition price query/update, fixed USD/EUR/SAR/EGP values, UI for overrides and preview. | No hardcoded runtime prices; handle PPP/FX distinction. | `PricingTab.tsx`, `useEditionPricingViewModel.ts`, edition price endpoints/seed data. |
| `docs/superpowers/specs/2026-06-15-billing-checkout-design.md` | Direct Stripe checkout should create pending sessions and provision on webhook. | `PendingSignupSession`, `StripeEventLog`, checkout-status, direct complete page, webhook branch. | 24h expiry, cleanup job, HMAC before processing, idempotent event log. | Billing entities, checkout handler/service/controller, webhook handler, frontend endpoint/page. |
| `docs/plans/2026-06-15-leads-crm-implementation-plan.md` | Build complete lead CRM actions and UI. | Add note/delete/convert/assign/activity, Kanban with drag/drop, seeded sample data. | Conversion must compensate cross-module failure; activity should be audit-grade. | Lead commands, UI dialogs, VM mutations, Kanban and detail drawer. |
| `docs/plans/2026-06-15-admin-content-hub-implementation-plan.md` | Deliver B1 onboarding admin and B2 signup content admin. | Backend commands, question/option APIs, settings entity/migration, welcome/trust/logo CRUD. | Endpoint shape must align; Live mode requires production-safe content. | Onboarding admin module, signup-content module, 3-provider migrations. |
| `docs/plans/2026-06-15-pricing-trust-golive-implementation-plan.md` | Deliver multi-currency price editing. | `GetEditionPrices`, `SetEditionPrices`, seeder values, pricing tab. | Avoid frontend hardcoded prices; preserve grandfathered subscribers. | Pricing endpoints, viewmodel, UI tab. |
| `docs/plans/2026-06-15-billing-checkout-implementation-plan.md` | Build direct checkout end-to-end. | Create pending session, Stripe metadata, webhook provisioning, status polling, complete page. | Stripe timeout window, duplicate events, expired pending sessions. | Billing entities/repositories/migrations, checkout controller/service, webhook branch, frontend hook/page. |
| `docs/signup-FINAL-DESIGN-2026-06-13.md` | Signup must be server-truth, webhook-truth, localized, and honest. | Country-locked currency, register/checkout split, Enterprise contact sales, lead CRM. | Webhook is activation source of truth; no client price trust. | Signup wizard, pricing context, webhook, lead pipeline. |
| `docs/signup-flow-handoff-prompt.md` | Continue signup implementation under strict security rules. | Read design/spec, keep signupRef DB-backed/single-use, webhook activation. | Never send signupRef to Stripe; emails via outbox; env secrets only. | Register/checkout/finalize flow and security validation. |
| `docs/signup-flow-implementation-spec.md` | Define full self-service signup and recovery flows. | Status/complete-session endpoints, 3-provider migrations, reaper/reconciliation. | Webhook delays and abandoned sessions must be recoverable. | SignupSession, status, reaper/reconciliation, test matrix. |
| `docs/signup-flow-redesign.md` | Lock architectural decisions for signup. | Server-side checkoutMode, HMAC signupRef, webhook truth, country/currency validation. | 24h TTL, reconciliation, locale/RTL, lead fallback. | Signup state machine and backend validation. |
| `docs/signup-geo-currency-pricing-SETUP-2026-06-13.md` | Pricing currency should be derived server-side from country. | Cloudflare/IP geo, live FX, strategic seeded currencies, no client trust. | `CF-IPCountry` trust only behind edge; debug only in dev/QA. | GeoIp config, pricing-context, EGP/SAR seed/formatting. |
| `docs/signup-INTELLIGENCE-AND-L10N-DEEP-DIVE-2026-06-13.md` | Signup intelligence and i18n had visible correctness bugs. | Remove double-ask, thread real reasons, fix missing keys and stale app. | Missing keys render raw because `t()` returns the key. | Backend recommendation, frontend reasons, locale parity. |
| `docs/signup-MASTER-IMPLEMENTATION-PLAN-2026-06-13.md` | Fix security/correctness blockers first, then currency/recommendation/Enterprise. | Phase plan: XSS, comparison, currency, dynamic recommendation, Enterprise rails, CRM. | Build/validate after each phase. | Broad signup/lead CRM implementation list. |
| `docs/signup-RESEARCH-APPENDIX-2026-06-13.md` | Evidence favors country-locked currency and transparent recommendation. | Use strategic currency prices plus FX, backend scorer, capped priority selection. | Regional pricing arbitrage, FTC dark-pattern guardrails. | Pricing/recommendation design inputs. |
| `docs/signup-rework-AUDIT-2026-06-13.md` | Earlier work was incomplete and had blockers. | Audit found conversion, XSS, compare table, currency, frontend CRM gaps. | Some findings are stale now; current tree fixes several. | Fix list for later implementation. |
| `docs/signup-rework-CONTINUATION-BRAINSTORM-2026-06-13.md` | Corrected signup/Enterprise/CRM target design. | Country picker, custom enterprise price, backend scorer, comparison table. | Open business decisions around Enterprise payment rails. | Future implementation direction. |
| `docs/signup-VERIFICATION-AUDIT-2026-06-13.md` | Later verification credited real fixes but kept residual issues. | Verify conversion saga, comparison table, currency format, backend recommendation. | Warned about stale audit claims and unresolved gaps. | Fix list around XSS/tier keys/auth/saga/reasons/EGP. |
| `docs/PRODUCTION-edge-security-cloudflare-render-vercel-2026-06-13.md` | Production must be Cloudflare-verified and country/currency server-trusted. | Origin header middleware, CORS hardening, health bypass, Cloudflare geolocation. | Single active origin secret, proxy trust assumptions, DNS/email cutover risk. | Runtime env keys, deployment runbook, validation checklist. |

## Stream A - Leads CRM

Verification checklist:

| Item | Status | Evidence / notes |
|---|---|---|
| Required files exist | PASS | All requested stream files are present. |
| `DevLeadSeeder` follows existing seeder pattern | PASS with note | Static seeder with `SeedAsync(IServiceProvider)`, scoped repos, idempotent duplicate check. Differs from always-run system seeders because startup only calls it when `SeedDatabase:IncludeDevData=true` (`EntitlementsStartupSeeder.cs:63-67`). |
| All 12 leads realistic | PASS | Names, companies, domains, verticals, and statuses are credible (`DevLeadSeeder.cs:61-280`). |
| Seeder idempotent | PASS | Uses `FindDuplicateAsync(proto.Email, proto.CompanyName, withinHours: 24 * 365 * 10)` (`DevLeadSeeder.cs:32`). |
| Dev data cannot accidentally seed in prod | PARTIAL | Guard is config-only, not environment-gated. A bad production config could seed demo leads. |
| 5 Kanban columns | PASS | Kanban groups statuses across a 5-column grid (`LeadsKanbanView.tsx:29`, status grouping at `:64`). |
| Kanban filtering/sorting | PARTIAL | It consumes the VM-filtered list; no independent sorting or drag/drop status movement. |
| View toggle stateful and persisted | PARTIAL | Stateful in React (`LeadsView.tsx:57`), not persisted to localStorage/server. |
| `addNote` optimistic update | FAIL | Mutation only invalidates after success; no `onMutate` (`useLeadsViewModel.ts:176-181`). |
| Discovery tags render | PASS | Table and card render `lead.discoveryTagKeys` (`LeadsView.tsx:71-73`, `KanbanCard.tsx:35-38`). |
| No direct API calls from views | PASS | VM uses `entitlementsContainer.leadsRepository`; services own `IApiService`. |
| DDD/frontend layering | PASS | Service/repository/domain/presentation separation is observed. |
| Result pattern backend | PASS | Handlers/controllers use `Result` and mediator patterns. |
| Soft delete | PASS | Closed sample leads set `IsDeleted=true` (`DevLeadSeeder.cs:260`, `:280`); delete endpoint guarded. |
| Locale EN/AR present | PASS | Leads locales imported into module registry (`module-registry.ts:86`, `:207`, `:279`). |
| TanStack invalidation | PARTIAL | Query key family is consistent enough (`["leads"]` prefix), but `addNote` invalidates broad and no optimistic cache update. |
| Responsive design | PASS | No target-file `h-screen`; Kanban uses grid. |
| Accessibility | PARTIAL | Some controls have labels, but target module uses native `<button>` in several places despite UI mandate. |
| Performance | PASS with note | Simple grouping should handle ~100 leads; no virtualization for larger CRM datasets. |
| Security | PASS | Backend convert endpoint is dual-gated with `leads.convert` and `tenants.create` (`LeadsController.cs:216-218`). No hardcoded secrets found in stream. |

Code quality score: 8/10  
Architecture: 8/10  
Test coverage: 4/10 (not found/executed in this audit)  
Security: 8/10  
Performance: 7/10  
Completeness: 7/10

Findings:

[IMPORTANT] Persist the Leads view mode. `LeadsView.tsx:57` defaults to table every mount; the status doc implied a user-facing toggle, but not persistence. Persist to localStorage or user preferences.

[IMPORTANT] Add optimistic update for notes. `useLeadsViewModel.ts:176-181` invalidates after success. Add `onMutate` + rollback so a sales admin sees notes immediately.

[IMPORTANT] Add drag/drop or document non-goal. The design/plan promised Kanban drag/drop; current Kanban is a read-only grouping. If drag/drop is out of scope, document the rationale.

[MINOR] Environment-gate dev sample leads. `IncludeDevData` should also require development/QA environment to prevent accidental demo records in production.

Direct answers:

- DevLeadSeeder same pattern as `SignupWelcomeContentSeeder`: mostly yes, with dev-only config guard.
- All 12 sample leads realistic: yes.
- Kanban filtering/sorting: filtering yes via VM inputs; sorting/drag movement no.
- View toggle stateful/persisted: stateful only; not persisted.
- `addNote` optimistic: no.
- Discovery tags: yes, rendered in table and cards.

## Stream B - Admin Content Hub

### Onboarding Questions Options CRUD

Verification checklist:

| Item | Status | Evidence / notes |
|---|---|---|
| 5 repo methods exist | PASS | `listOptions`, `createOption`, `updateOption`, `deleteOption`, `reorderOptions` exist in repo/service interfaces. |
| Service uses API endpoint constants | PASS | `OnboardingQuestionService.ts` uses `API_ENDPOINTS`. |
| Service endpoint contract correct | FAIL | Reorder uses `api.post(..., { orderedIds })` (`OnboardingQuestionService.ts:82-84`); backend route is `PUT` and body is `OrderedOptionIds` (`OnboardingQuestionsController.cs:198-206`, `:260`). |
| VM isolates option state | PASS | Separate `useOptionsEditorViewModel` query/mutations. |
| Dialog CRUD states | PASS | Idle/add/edit/delete-confirm states exist. |
| Delete confirmation 2-stage | PASS | Delete confirm buttons at `OptionsEditorDialog.tsx:199-210`. |
| Reorder swaps adjacent then API atomically | PARTIAL | UI computes adjacent order then sends API; backend applies all sort orders before `SaveChanges`. Current endpoint mismatch prevents it working. |
| Race conditions handled | FAIL | No version/rowversion conflict handling; no user toast for option failures. |
| Form fields typed/validated | PARTIAL | Types exist; `signalWeight` has no min/max; no form schema validation. |
| Error toast on failure | FAIL | `useOptionsEditorViewModel.ts` exposes mutations but has no `onError` toast. |
| Loading blocks actions | PARTIAL | Some buttons disabled by pending state; not all concurrent add/edit/delete/reorder actions are blocked. |
| UI component mandate | FAIL | Native `<button>` used in `OptionsEditorDialog` and catalog view. |
| Zod contract coverage | PARTIAL | Response mapper has Zod; mutation request schemas absent. |

Code quality score: 6/10  
Architecture: 7/10  
Test coverage: 3/10  
Security: 7/10  
Performance: 7/10  
Completeness: 5/10

Findings:

[CRITICAL] Fix option reorder endpoint contract. Frontend `POST { orderedIds }` cannot satisfy backend `PUT { orderedOptionIds }`. This breaks the promised reorder feature.

[IMPORTANT] Add mutation error handling. Option create/update/delete/reorder failures currently bubble as rejected promises with no toast path in `useOptionsEditorViewModel.ts`.

[IMPORTANT] Validate `signalWeight`. Backend stores it as `int` (`OnboardingAnswerOption.cs:68`) and frontend offers a free numeric field (`OptionsEditorDialog.tsx:305`) with no min/max. The spec mentioned signal weighting, but implementation does not define bounds.

[MINOR] Replace native buttons with `@core/ui/button` and localize hardcoded aria labels in `OptionsEditorDialog`.

Direct answers:

- Edit while another user deletes same option: backend should return not found; frontend does not provide a conflict-specific UX.
- Reorder fails mid-swap: current reorder fails before backend due contract mismatch. After fixing endpoint, backend save is atomic enough for one request.
- `sublabel`/`iconKey` optional: yes.
- `signalWeight` min/max: no explicit min/max.
- Newly added options: appended by backend with `Max(SortOrder)+10` (`CreateAnswerOptionCommandHandler.cs:46-59`).

### Signup Content Admin

Verification checklist:

| Item | Status | Evidence / notes |
|---|---|---|
| Required files exist | PASS | All requested signup-content files exist. |
| Module locales registered | PASS | `signupContentEn/Ar` imported and merged (`module-registry.ts:88-89`, `:208`, `:280`). |
| DI container has repository in key locations | PASS | Import, interface property, construction, getter (`entitlements/di.ts:49`, `:108`, `:148`, `:223-224`). |
| API endpoints match backend | FAIL | Frontend logos paths use `/customer-logos`; backend routes are `/logos` (`SignupContentController.cs:179-238`, endpoints at `entitlements.endpoints.ts:287-291`). |
| Mode payload matches backend | FAIL | Frontend sends `{ contentMode: mode }` (`SignupContentService.ts:59-60`); backend record expects `Mode` (`SignupContentController.cs:251`). |
| EN/AR supported | PASS | Locales exist and registered. |
| Labels/help text | PARTIAL | Labels exist, but native `<label>` used; help text is not comprehensive. |
| Image upload preview | PARTIAL | URL preview exists; no upload flow. |
| Reorder UI intuitive | PARTIAL | Up/down icon buttons, not drag handles. |
| `isRealData` toggle clear | PASS | Exposed in dialogs/forms. |
| Live warning prominent | PASS | Live warning renders amber text (`SignupContentView.tsx:61`). |
| Error toasts | PASS | ViewModel has `onError` destructive toasts. |
| Loading states | PARTIAL | Some deletes/mode/save disabled; reorder buttons not globally blocked during reorder. |

Code quality score: 5/10  
Architecture: 7/10  
Test coverage: 3/10  
Security: 7/10  
Performance: 7/10  
Completeness: 5/10

Findings:

[CRITICAL] Fix signup-content customer logo routes. Frontend `CUSTOMER_LOGOS` constants point to `/signup/content/customer-logos`, while backend exposes `/signup/content/logos`. Customer logo create/update/delete/reorder will 404.

[CRITICAL] Fix content mode payload. Frontend sends `contentMode`; backend model binder expects `mode`. Live/Seeded mode switching will fail or bind empty.

[IMPORTANT] Implement real upload or rename the feature. Docs asked for image upload preview; current UI is image URL preview only.

[IMPORTANT] Add frontend page permissions. `/entitlements/signup-content` exists, but `PAGE_PERMISSIONS` does not map it. Backend is secure; frontend navigation/route UX is not permission-aligned.

## Stream C - Pricing

Verification checklist:

| Item | Status | Evidence / notes |
|---|---|---|
| Required files exist | PASS | `PricingTab.tsx` and `useEditionPricingViewModel.ts` exist. |
| EGP/SAR appear in UI | PASS | Central supported currencies include SAR and EGP (`currencies.ts:14`, `:16`). |
| EGP/SAR seeded | PASS | Edition seeder writes USD/EUR/SAR/EGP rows (`EditionSeeder.cs:220-243`). |
| Currency selector works | PASS | Add-override currency flow in `PricingTab.tsx` and VM. |
| Admin can set pricing | PASS | `GET/PUT /editions/{editionId}/prices` exist (`EditionsController.cs:321-341`), frontend calls repo/service. |
| Per-vertical pricing | PARTIAL | Pricing is per edition; because editions belong to categories/verticals, admin can set vertical-specific prices indirectly. No single vertical matrix UI. |
| No hardcoded runtime prices in UI | PASS | UI uses API price data; seeder holds initial values. |
| All strings localized | PARTIAL | Many `t(...) || "fallback"` strings remain. If a key is missing, fallback may be dead depending on i18n behavior. |
| Component size | PARTIAL | `PricingTab.tsx` is large (~700 lines), but logic is moved into VM. |

Code quality score: 7/10  
Architecture: 8/10  
Test coverage: 4/10  
Security: 8/10  
Performance: 7/10  
Completeness: 8/10

Findings:

[IMPORTANT] Decide whether "per-vertical pricing" means current per-edition editing or a true vertical matrix. Current implementation is sound but not the fixed 4-currency matrix described in the spec.

[MINOR] Reduce `PricingTab.tsx` size over time. Extract override row, preview row, and dialogs for maintainability.

[MINOR] Replace fallback literals with guaranteed locale keys. The visible pricing admin has many string fallbacks; enforce EN/AR keys so raw keys do not leak.

## Stream D - Billing Checkout

Verification checklist:

| Item | Status | Evidence / notes |
|---|---|---|
| Backend files exist | PASS | All requested backend files exist. |
| Frontend endpoint `CHECKOUT` exists | PASS | `AUTH_ENDPOINTS.AUTH.SIGNUP.CHECKOUT` exists (`auth.endpoints.ts:76`). |
| Frontend uses checkout endpoint | FAIL | Signup flow still uses register/`signupRef`; no direct checkout call found. |
| `PendingSignupSession` exists | PASS | Entity/config/repository/migrations exist. |
| `PendingSignupSession.ExpiresAt` exists | PASS | Set to 24h in command (`CreateSignupCheckoutSessionCommandHandler.cs:86`). |
| Reaper job exists | FAIL | Repository has `GetExpiredAsync`; no pending-session cleanup job found. |
| `StripeEventLog` exists | PASS | Entity, repository, DbSet, and migrations exist. |
| `StripeEventLog` used by webhook handler | FAIL | `ProcessStripeWebhookCommandHandler` does not reference `IStripeEventLogRepository`; idempotency is via payment transaction checks. |
| Metadata includes required keys | PARTIAL | Metadata includes `pendingSessionId`, `editionId`, `billingCycle` (`StripeCheckoutService.cs:74-78`). It omits `currency` and `contactEmail`. |
| Metadata collision resistance | FAIL | Direct checkout uses unprefixed generic keys; existing subscription checkout uses `StripeMetadataKeys` prefix. |
| `IEntitlementsUnitOfWork` for mutations | PASS | Create checkout handler uses UoW; webhook uses repos/UoW in handlers. |
| Secrets from config | PASS | Stripe key read from `Stripe:SecretKey` (`StripeCheckoutService.cs:38`). |
| HMAC before processing | PASS | Controller reads raw body; handler verifies before switch (`StripeWebhooksController.cs:44-56`, handler `:92-102`). |
| Missing signature rejected | PASS | Controller rejects missing `Stripe-Signature` (`StripeWebhooksController.cs:48-51`). |
| 200 immediately / async processing | FAIL | Controller awaits full mediator processing before returning OK (`StripeWebhooksController.cs:56-62`). |
| Direct checkout provisions tenant | FAIL | Webhook `checkout.session.completed` requires subscription metadata and logs missing metadata when absent (`ProcessStripeWebhookCommandHandler.cs:162-168`). No `pendingSessionId` branch exists. |
| `/signup/complete` clean route | PARTIAL | Route exists; page comment mentions `?session_id`, but VM uses `sessionStorage`/`?ref`, not `session_id` (`useFinalizeViewModel.ts:168-175`). |
| Register + direct-checkout finalize | FAIL | Register flow supported; direct-checkout pending-session flow not finalized/provisioned. |

Code quality score: 5/10  
Architecture: 4/10  
Test coverage: 2/10  
Security: 6/10  
Performance: 5/10  
Completeness: 4/10

Findings:

[CRITICAL] Add the `pendingSessionId` webhook branch. `StripeCheckoutService` writes `pendingSessionId`; `ProcessStripeWebhookCommandHandler` never reads it. Paid direct-checkout users stay pending and get no tenant.

[CRITICAL] Wire `StripeEventLog` into webhook idempotency. The entity/repo/migration exist, but handler dedup is event-by-transaction only. Use event-log insert/unique index before side effects.

[IMPORTANT] Add expired pending-session cleanup. `PendingSignupSessionRepository.GetExpiredAsync` exists, but no `IAutoRegisteredJob` consumes it.

[IMPORTANT] Prefix Stripe metadata keys. Direct checkout metadata keys are generic; use `StripeMetadataKeys` or a `scripePending*` namespace and include `currency`/`contactEmail`.

[IMPORTANT] Do not trust client-provided success/cancel URLs. `SignupCheckoutController` forwards request URLs into Stripe. Validate against configured app origin or construct server-side.

[IMPORTANT] Return 200 quickly from webhooks. Current synchronous processing risks Stripe retry/timeouts on slow provisioning.

Critical architecture answers:

- If user pays via direct checkout: no tenant is provisioned; webhook skips because subscription metadata is missing.
- Reaper job: not found.
- Metadata keys collision-resistant: no, direct checkout keys are unprefixed.
- Switch direct-checkout back to register mid-session: no coherent state bridge found.
- Stripe timeout but charge succeeds: register flow may recover via status polling/reconciliation; direct-checkout user likely remains stuck pending/manual support.

## Cross-Stream Integration Findings

### Locale Coverage

Modules with translations registered:

- `leads`: registered EN/AR.
- `onboarding-questions`: registered EN/AR.
- `signup-content`: registered EN/AR.
- `editions`: registered EN/AR.

Missing or weak locale coverage:

- `OptionsEditorDialog` hardcodes button aria labels and form labels.
- `PricingTab` has many literal fallbacks.
- Signup content uses native labels but translation keys exist for most labels.

Module registry completeness: 4/4 target modules registered.

### DI / Container Injection

Status: PASS with minor debt.

- No direct API calls from views in target modules.
- Services receive `IApiService`; repositories are constructed in DI container.
- `signupContentRepository` is wired in the entitlements container.
- One type-safety leak exists: `OnboardingQuestionsCatalogView.tsx:18` uses `Record<string, any>` for its VM.

### API Endpoint Coverage

Total target endpoint groups reviewed: 6

Documented in endpoint constants: 5/6

Correctly aligned: 3/6

Broken/misaligned:

- Onboarding option reorder: frontend verb/body mismatch.
- Signup content logos: frontend path mismatch.
- Signup content mode: payload mismatch.
- Direct signup checkout: endpoint constant exists but frontend flow does not use it.

Rate-limited:

- Admin controllers use `per-user`.
- Stripe webhook uses `webhook`.
- Direct signup checkout uses `auth`, whose configured policy allows 60/min (`RateLimitingConfiguration.cs:292-298`).

Rate limiting config note:

- Required user prompt said verify per-user 100/min and login 10/5min.
- Actual config: login is 10 per 5 minutes (`RateLimitingConfiguration.cs:150-151`); per-user is 300/min in defaults and appsettings (`RateLimitingConfiguration.cs:50`, `appsettings.json:85`, `appsettings.Production.json:79`).

### Database

Migration existence:

- Billing checkout entities: PASS for SqlServer, Oracle, PostgreSql (`20260615173302`, `20260615173324`, `20260615173345`).
- Signup content settings: PASS for SqlServer, Oracle, PostgreSql.
- Lead and onboarding migrations: present from prior phases.

Migration execution:

- NOT VERIFIED. I did not run `scripe db update` for all providers.

Soft-delete/index consistency:

- New entities inherit auditable base and have IsDeleted indexes.
- `StripeEventLog.StripeEventId` has unique index in migrations.

### Permission Coverage

Backend guards: strong.

- Leads: `[Authorize]`, `[AdminOnly]`, `per-user`, module gate, permission gates; convert dual-gated.
- Onboarding questions: `[Authorize]`, `[AdminOnly]`, `per-user`, module gate, permission gates.
- Signup content: `[Authorize]`, `[AdminOnly]`, `per-user`, module gate, permission gates.
- Editions pricing: `[Authorize]`, `[AdminOnly]`, `per-user`, permission gates.
- Stripe webhook intentionally anonymous with HMAC.

Frontend route permissions:

- `/entitlements/leads`: mapped.
- `/entitlements/onboarding/questions`: missing from `PAGE_PERMISSIONS`.
- `/entitlements/signup-content`: missing from `PAGE_PERMISSIONS`.

Frontend permission coverage estimate: 33% for new admin routes.

### Type Safety

Status: PARTIAL

- Zod response schemas exist for onboarding questions and editions.
- Signup-content and leads API contracts lack comparable Zod coverage in the audited paths.
- `any` leak found in onboarding catalog presentation.

## Security Audit Summary

| Category | Status | Notes |
|---|---|---|
| Secret management | PASS | No hardcoded Stripe/JWT/encryption secrets found in target implementation. Stripe checkout reads config. |
| Input validation | PARTIAL | Billing cycle/currency parse and edition ID decrypt exist; direct checkout URLs are client-supplied; direct checkout command lacks a visible validator. |
| Webhook HMAC | PASS | Raw body read and signature checked before event dispatch. |
| Idempotency | PARTIAL | Transaction-level event dedup exists, but promised `StripeEventLog` guard is not used. |
| SQL injection | PASS | EF/repositories used; no raw SQL found in target implementation. |
| XSS | PASS | No `dangerouslySetInnerHTML` in target frontend; lead email XSS from older audits is now mitigated with `WebUtility.HtmlEncode`. |
| CSRF | PASS with note | Public signup/Stripe endpoints are not session-authenticated; authenticated backend CSRF middleware exists. |
| Rate limiting | PARTIAL | Login matches 10/5min; per-user is 300/min, not the requested 100/min. |
| Authorization | PARTIAL | Backend strong; frontend page permission maps missing for two admin pages. |

## Performance Audit

Frontend queries:

- Leads use atomic-ish query keys and broad invalidation. No optimistic add-note.
- Pricing query key is resource-specific (`["entitlements","editions",editionId,"prices"]`).
- Signup content uses one module query key; acceptable.

Rendering:

- Kanban is simple and likely fine for ~100 leads, but no virtualization.
- `PricingTab` is large but most computation is in VM with memoization.
- No expensive render loops beyond list/card mapping found.

API calls:

- Pricing set is batched.
- Onboarding reorder would be batched if endpoint matched.
- Billing webhook processing is synchronous and may exceed ideal Stripe response pattern under load.

Bundle size:

- Uses lucide icons and existing UI stack; no duplicate dependencies detected in target scan.

## Architecture Patterns Compliance

| Pattern | Usage | Correct | Notes |
|---|---|---|---|
| Result<T> | Handlers/controllers | PARTIAL | Business handlers use Result; Stripe service throws for missing config, acceptable as config failure. |
| Soft delete | Entities | PASS | Auditable entities and IsDeleted indexes present. |
| Repository | Data access | PASS | Frontend/backend mostly route through repos/services. |
| DI container | Frontend services | PASS | Entitlements container wires repos/services. |
| Locale keys | UI text | PARTIAL | Modules registered; hardcoded strings/fallbacks remain. |
| TanStack Query | Lists/admin data | PASS | Used in target frontend VMs. |
| Endpoint constants | Services | PARTIAL | Constants used, but some constants are wrong. |
| Permission gates | Backend/frontend | PARTIAL | Backend strong; frontend route map incomplete. |
| Webhook idempotency | Billing | FAIL | `StripeEventLog` not used by Stripe handler. |

## Known Gaps & Future Work

Architectural gaps:

1. PendingSignupSession provisioning path missing  
Impact: Direct checkout users can pay and never receive a tenant.  
Resolution: Add `pendingSessionId` metadata branch in `checkout.session.completed`, create/register/provision tenant, mark pending session complete.  
Priority: Critical.  
Timeline: Next sprint before go-live.

2. StripeEventLog not enforced  
Impact: Duplicate Stripe events are only partially guarded by transaction creation paths; unhandled/failed events are not centrally tracked.  
Resolution: Insert event log before processing, use unique `StripeEventId`, update status/error after processing.  
Priority: Critical.

3. Admin Content Hub endpoint drift  
Impact: Reorder, live mode, and logo CRUD break despite complete-looking UI.  
Resolution: Align frontend constants/payloads with backend or change backend routes/body names. Add contract tests.  
Priority: Critical.

4. Frontend page permission gaps  
Impact: Users may navigate to admin pages and rely on backend failure instead of clean UX gate.  
Resolution: Add `PAGE_PERMISSIONS` entries for onboarding questions and signup content.  
Priority: High.

Minor issues:

- Native controls appear in target modules despite UI component mandate.
- Several fallback literals remain in TSX.
- View mode not persisted.
- No runtime auth refresh test was performed.

## Recommended Actions

1. Critical: Implement direct checkout webhook provisioning for `pendingSessionId`.
2. Critical: Wire `StripeEventLog` into webhook idempotency before side effects.
3. Critical: Fix onboarding option reorder verb/body contract.
4. Critical: Fix signup content `mode` payload and logo endpoint paths.
5. High: Add expired `PendingSignupSession` cleanup job.
6. High: Validate or server-construct Stripe success/cancel URLs.
7. High: Add frontend route permission mappings for signup-content and onboarding questions.
8. High: Add mutation error toasts to onboarding option editor.
9. Medium: Persist Leads table/Kanban view preference.
10. Medium: Add optimistic update for lead notes.
11. Medium: Replace native controls in audited modules with `@core/ui/*`.
12. Medium: Add Zod schemas for leads and signup-content API contracts.
13. Medium: Decide whether per-user rate limit should be changed from 300/min to the documented 100/min.

## Overall Assessment

Quality grade: C+

Leads CRM and Pricing are credible and close. Admin Content Hub has good structure but broken contracts. Billing Checkout has the right entity skeleton but misses the core direct-payment fulfillment path. This is a strong implementation draft, not a definitive production-ready increment.

Go-live readiness: Not ready for direct checkout. Ready with fixes for internal admin pilots only.

## Audit Sign-off

Auditor: Codex (GPT-5 coding agent)  
Date: 2026-06-15  
Scope: 4 streams, required docs, requested files, cross-stream locales/DI/endpoints/permissions/security/performance.  
Verification performed: static code review, doc-to-code trace, endpoint contract comparison, migration existence check, rate limit config check, permission guard scan, auth refresh static inspection.  
Verification not performed: `scripe check`, frontend build, backend build, browser E2E, real auth refresh flow, Stripe webhook replay, or database migration execution on SqlServer/Oracle/PostgreSql.
