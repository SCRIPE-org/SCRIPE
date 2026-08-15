# Stage 5 — Journey Verification: Billing & Entitlements Lifecycle

> **Scope**: independent re-verification of Stage 4's 13 claimed-fixed P0s in the Entitlements/Analytics
> area, plus a full hop-by-hop trace of the billing & entitlements journey (frontend → backend →
> Stripe). Read-only. No source files modified. Every file cited below was opened and read directly;
> nothing here is inferred from a filename or from the ledger's own claims.
>
> **Repos**: `SCRIPE-Backend` (`.NET`, modular monolith) and `SCRIPE-Frontend` (Next.js App Router) — two
> separate git repos, both on branch `scaling/wave2`, both clean at audit time. Backend HEAD at audit
> start: `c1db0972`. The Stage-4 Entitlements/Core fix commit under re-verification is `68b3a336`.

---

## Headline result

Stage 4's specific claim — **"NEW-P0-1 through NEW-P0-3 fixed, 13/13 P0s fixed"** — is **partially
inaccurate**. The `PermissionAuthorizationHandler` bypass removal and the 8-handler Analytics ownership-gate
fix are both real, correct, and independently verified below. But the fix's own stated reasoning — *"neither
[`billing.manage` nor `subscriptions.assign`] is wired to any default role's seed data... [the bypass] was
the sole path granting either permission at all"* — is **false**. There is a second, entirely legitimate,
always-on mechanism that grants these exact permissions to an ordinary tenant's own Super Admin role: the
edition-feature-to-permission bridge (`SubscriptionChangedEventHandler` → `TenantPermissionManager`). Real,
seeded, self-service editions turn this mechanism on. This reopens the cross-tenant billing-dashboard leak
and the cross-tenant subscription-mutation capability that NEW-P0-1 was supposed to have closed —
**not via the removed bypass, but via ordinary product usage.** Full mechanism and evidence in Finding
NEW-FINDING-1 below.

---

## Part A — Hop-by-hop journey trace

### A.1 Frontend (traced by a dedicated sub-agent; all 15 named files confirmed to exist and were read directly)

| Hop | File:Line | What it does | Tenant/auth check |
|---|---|---|---|
| Shared API client | `SCRIPE-Frontend/src/core/services/api.service.ts:134` | Base URL = `NEXT_PUBLIC_API_URL` env var, falls back to `/api` | env-driven, not hardcoded |
| Auth attach | `api.service.ts:172-177` | Interceptor sets `Authorization: Bearer <token>` from in-memory-only `secureTokenService` | token never touches localStorage/sessionStorage |
| Tenant drill-down | `api.service.ts:181-184`, `src/core/providers/tenant-context-provider.tsx:100-149` | Platform admins drilling into one tenant send `X-Tenant-Context: <tenantId>`, gated behind `tenants.drill_down` permission, banner-visible | legitimate, permission-gated, header-based — **not** the mechanism the backend findings below exploit |
| Route permission gate | `src/core/common/types/permissions.ts` (`PAGE_PERMISSIONS`), `route-guard.tsx:236-258` | Confirms caller holds the named permission code for a route *pattern* | **does not** check that the specific `[tenantId]` value in the URL is one the caller owns |
| **Subscriptions page** | `src/app/(modules)/(workspace-billing)/entitlements/subscriptions/[tenantId]/page.tsx:19-23` | Raw URL segment `tenantId` flows unmodified into every subscription mutation/query path (`subscription.endpoints.ts:5-18`: assign/change/renew/convert/suspend/resume/cancel/resync/change-currency/downgrade-impact/receipt) and into `billingRepository`'s checkout/portal/cancel-gateway calls | **Nothing stops hand-editing the address bar** once on the page — confirmed by the sub-agent as the one page where a bare, client-editable value becomes the cross-tenant-sensitive parameter |
| Subscriptions export | `SubscriptionsExportDialog.tsx` → `useExportSubscriptions.ts:65` → `GET /v1/subscriptions/export` | Sends `format,status,type,currency,dateFrom,dateTo,expiringInDays,edition` — **no tenantId at all** (global-scope by construction) | matches backend finding below exactly |
| Analytics export | `ExportButton.tsx` → `useAnalyticsViewModel.ts:114-122` → `POST /v1/analytics/export` | Sends format + include-flags only; UI never populates `tenantId` even though the type supports it | UI doesn't reach the cross-tenant path; a hand-crafted request still can (backend enforces it now, see Part B) |
| commissions / commission-invoices / commission-ledger / tenant-plans / editions | various | Confirmed: **no** page in this set ever sends a client-editable `tenantId` to the backend (tenant is resolved server-side or the data is pre-aggregated) | consistent with backend findings that these paths are safe |

Full per-page hop tables and file:line citations are in the sub-agent's transcript; the table above is the
condensed, security-relevant subset.

### A.2 Backend — plan upgrade/downgrade + feature gating

| Hop | File:Line | What it does | Check |
|---|---|---|---|
| 1 | `Host/API/Controllers/Entitlements/SubscriptionsController.cs:108-145` | `PUT tenants/{tenantId}/subscription` → `ChangeEditionCommand`, gated `[PermissionRequired("subscriptions.assign")]` | permission-gate only, no route-tenant ownership check (see Finding NEW-FINDING-1) |
| 2 | `Entitlements.Application/Commands/Subscriptions/ChangeEdition/ChangeEditionCommandHandler.cs:89-248` | Validates new edition, runs `IDowngradeImpactValidator`, cancels old subscription (`Status=Canceled`), selectively cleans overrides for features not carried over, creates the new `TenantSubscription` row | correct downgrade/overflow logic (`OverflowPolicy.Block` vs auto-execute), verified by direct read |
| 3 | `ChangeEditionCommandHandler.cs:462-465` | `await _unitOfWork.SaveChangesAsync(ct); _featureCache.InvalidateTenant(tenantId);` | **cache invalidation is synchronous, in the same handler, before success is returned** |
| 4 | `Core.Application/Behaviors/FeatureCheckBehavior.cs:38-111` | Pipeline behavior runs for every `IRequireFeature` command/query; calls `_featureChecker.IsEnabledAsync(tenantId, featureName, ct)` on **every request** | not cached client-side; system-protected-admin and platform-super-admin bypass by design, both narrow and intentional |
| 5 | `Entitlements.Infrastructure/Services/FeatureChecker.cs:89-103`, `FeatureCache.cs:58-67` | On cache hit (10 min sliding / 30 min absolute) returns the cached resolved value; on miss, re-resolves from `IFeatureRepository`/`IFeatureOverrideRepository`/`ISubscriptionRepository.GetActiveForTenantAsync` (which correctly excludes the just-cancelled old subscription — `Status != Active`) | **Confirmed: a downgraded tenant is denied the removed feature on the very next request** — the same `SaveChangesAsync`+`InvalidateTenant` pair that commits the downgrade also evicts the cache entry the very next `FeatureCheckBehavior` call would otherwise have served stale |

**Conclusion for Part A.2**: the plan-downgrade → feature-denial path is real and correctly wired, not just
UI-side hiding. **PASS.**

### A.3 Stripe integration and webhook signature verification

| Hop | File:Line | What it does | Check |
|---|---|---|---|
| 1 | `Host/API/Controllers/Entitlements/StripeWebhooksController.cs:40-74` | `POST api/stripe-webhooks`, no `[Authorize]` (Stripe posts anonymously by design), reads **raw** body (no model binding), extracts `Stripe-Signature` header, 400s if missing | correct — raw-body reading is required for HMAC to work at all |
| 2 | `Entitlements.Application/Commands/Billing/ProcessStripeWebhook/ProcessStripeWebhookCommandHandler.cs:41-53` | Calls `stripeGateway.VerifyWebhookAsync(payload, signatureHeader, ct)`; on `!verification.IsValid` returns `Webhook.InvalidSignature` → controller maps to HTTP 400 | fail-closed on bad signature |
| 3 | `Entitlements.Infrastructure/Payment/StripePaymentGateway.cs:320-337` | `EventUtility.ConstructEvent(payload, signatureHeader, _settings.WebhookSecret)` — **real Stripe.net SDK HMAC-SHA256 verification against the configured secret**, throws `StripeException` on mismatch (caught, mapped to `IsValid=false`) | **`Stripe:WebhookSecret` is genuinely used to validate the payload — not logged/ignored.** Confirmed by direct read, not by trusting the doc comment. |
| 4 | same, implicit | `EventUtility.ConstructEvent`'s 3-arg overload uses the Stripe SDK's own default 300s timestamp-tolerance replay check | real replay protection, but see Finding P3-1 (config drift) |
| 5 | `ProcessStripeWebhookCommandHandler.cs:73-162` (`TryRegisterStripeEventAsync`) | Deduplicates by Stripe's own `EventId` via `IStripeEventLogRepository`; `Processing`/stale-`Processing`(>5 min)/`Failed`/`RecoveryPending` are retriable, everything else is a terminal duplicate that's skipped | real, durable, DB-backed idempotency — not a naive in-memory set |
| 6 | Paymob / PayPal siblings | `ProcessPaymobWebhookCommandHandler.cs:127-141`, `ProcessPayPalWebhookCommandHandler.cs:99` | Both also route through `gateway.VerifyWebhookAsync(...)` with explicit `Webhook.InvalidSignature` handling | spot-checked, consistent, not a bypass |

**Conclusion for Part A.3**: webhook signature verification is real and correctly enforced. **PASS**
(with one P3 config-hygiene note, see below).

---

## Part B — Regression-check: the 10 named handlers (re-read directly, not diffed)

| # | Handler | File | Verdict | Evidence |
|---|---|---|---|---|
| 1 | `GetBillingDashboardQueryHandler` | `Entitlements.Application/Queries/Billing/GetBillingDashboard/GetBillingDashboardQueryHandler.cs` | **FAIL (new gap, see NEW-FINDING-1)** | Handler itself untouched in intent by the fix — commit `68b3a336` only updated call sites to match the new `SubscriptionRepository` method signatures, explicitly passing `tenantId: null` to *preserve* platform-wide behavior (commit's own comment: *"This dashboard is deliberately platform-wide"*). No `IPermissionChecker`/ownership gate exists. `billing.manage` is reachable by ordinary self-service tenants (see below) — the dashboard leaks platform-wide MRR/ARR/active/trial/cancelled counts and per-edition revenue to them. |
| 2 | `GetRevenueAnalyticsQueryHandler` | `.../Queries/Analytics/GetRevenueAnalytics/GetRevenueAnalyticsQueryHandler.cs` | **PASS** | Lines 34-46: ownership gate — `request.TenantId.HasValue` → `CanAccessTenantAsync` → `NotFound` on failure; else → `Forbidden` if caller has any tenant. Lines 60-63: `ComputeMrrAsync`/`CountActiveAsync`/`CountTrialingAsync`/`CountCancelledSinceAsync` now take `request.TenantId` (verified tenant-aware in the repo, see below). |
| 3 | `GetMrrMovementQueryHandler` | `.../Queries/Analytics/GetMrrMovement/GetMrrMovementQueryHandler.cs` | **PASS** | Identical gate pattern, lines 28-38; data source `GetByTenantAsync(tenantId, ...)` is inherently tenant-scoped. |
| 4 | `GetRevenueForecastQueryHandler` | `.../Queries/Analytics/GetRevenueForecast/GetRevenueForecastQueryHandler.cs` | **PASS** | Identical gate pattern, lines 36-46. |
| 5 | `GetTenantHealthByIdQueryHandler` | `.../Queries/Analytics/GetTenantHealthById/GetTenantHealthByIdQueryHandler.cs` | **PASS** | Line 38: `CanAccessTenantAsync(request.TenantId, ct)` (mandatory here — no platform-wide option for a by-id query) → `NotFound` on failure. |
| 6 | `ExportAnalyticsCommandHandler` | `.../Queries/Analytics/ExportAnalytics/ExportAnalyticsCommandHandler.cs` | **PASS — no 3rd leak found** | Ownership gate lines 44-53. `IncludeMrrMovement` section (96-105) uses the already-scoped `snapshots` variable. `IncludeHealth` section (107-131), the originally-reported 2nd leak, now correctly branches: `request.TenantId.HasValue ? GetByTenantAsync(...) : GetPlatformAggregatesAsync(...)` (113-115) — scoped when a specific tenant was requested and already-authorized when it's platform-wide. Read the full 144-line file; no further unscoped data source exists. One functional (non-security) note: `IncludeCohort` and `IncludeForecast` command flags exist (`ExportAnalyticsCommand.cs:18,20`) but are never read anywhere in the handler — dead flags, not a leak (less data returned than requested, not more). |
| 7 | `GenerateAnalyticsReportCommandHandler` | `.../Queries/Analytics/GenerateAnalyticsReport/GenerateAnalyticsReportCommandHandler.cs` | **PASS** | Ownership gate lines 39-49; all export data derives from the already-scoped `snapshots` variable; no health-summary section exists here to leak. |
| 8 | `GetCohortAnalysisQueryHandler` | `.../Queries/Analytics/GetCohortAnalysis/GetCohortAnalysisQueryHandler.cs` | **PASS** | Lines 30-37: no per-tenant option exists for a cohort matrix by construction, so it's now unconditionally restricted to callers with no tenant of their own (`GetCurrentTenantId().HasValue` → `Forbidden`) — matches the ledger's claim exactly. |
| 9 | `GetTenantHealthScoresQueryHandler` | `.../Queries/Analytics/GetTenantHealthScores/GetTenantHealthScoresQueryHandler.cs` | **PASS** | Lines 37-44: identical platform-admin-only restriction, same reasoning (ranked list across all tenants has no meaningful per-tenant scope). |
| 10 | `RetryCommissionInvoiceChargeCommandHandler` | `Entitlements.Application/Commands/Commissions/RetryCommissionInvoiceCharge/RetryCommissionInvoiceChargeCommandHandler.cs` | **PASS** | Line 16: `ICurrentUser currentUser` now injected. Line 34: `if (invoice is null || (currentUser.TenantId.HasValue && invoice.TenantId != currentUser.TenantId)) return NotFound` — correctly blocks a tenant-scoped caller from reaching another tenant's invoice while still allowing a platform admin (no `TenantId`) through, consistent with the codebase's established pattern elsewhere (e.g. `TransferAdminCommandHandler`). Still uses the system-only `GetForSystemChargeAsync` fetch internally, but the check now runs before any mutation. `attempts.GetLatestAsync(invoice.Id, ...)` inherits the same trust boundary — not a separate leak. |

**Supporting repository check** (why #2-#9 are trustworthy): `SubscriptionRepository.cs:280-330` —
`CountActiveAsync`, `CountTrialingAsync`, `CountCancelledSinceAsync`, `ComputeMrrAsync` all now take an
optional `Guid? tenantId` and apply `(!tenantId.HasValue || s.TenantId == tenantId.Value)` inside the
`AsNoTrackingIgnoreFilters()` query — genuinely tenant-aware, not cosmetic. `GetEditionBreakdownAsync`
(333-353) and `GetMonthlyNewSubscriptionCountsAsync` (356-376) were **not** given a `tenantId` parameter —
they remain unconditionally platform-wide, but their only caller is `GetBillingDashboardQueryHandler`
(intentionally platform-wide) — no leak introduced there beyond the one already covered by NEW-FINDING-1.

`IPermissionChecker.CanAccessTenantAsync` (`Core.Application/Authorization/PermissionChecker.cs:63-89`)
itself is sound: system-protected admin → always true; no ambient tenant → false (must drill down first,
"industry-standard" fail-closed design per `BaseDbContext.cs:268-275`'s own doc comment); same tenant →
true; otherwise defers to `ITenantHierarchyService.IsDescendantOrSameAsync` for parent/child tenant
hierarchies. No bypass found.

---

## Part C — Findings

### NEW-FINDING-1 — P0 — Cross-tenant financial read + cross-tenant subscription mutation, reachable by any ordinary self-service paying tenant, NOT just by the removed bypass

**Root cause**: Stage 4's fix for NEW-P0-1 reasoned that `billing.manage`/`subscriptions.assign` (and
`subscriptions.view`) were unreachable by anyone except the platform System Super Admin, because *"neither
permission is wired to any default role's seed data."* That check only covered the static role-seeder path
(`Identity.Infrastructure/Persistence/Seeding/RoleAndAdminSeeder.cs`). It missed a second, dynamic,
always-active mechanism:

1. `Entitlements.Infrastructure/Providers/EntitlementsPermissionProvider.cs:115-124,147-151` — the
   permission definitions for `subscriptions.view`, `subscriptions.assign`, and `billing.manage` (plus
   `invoices.view/manage`, `transactions.view`, `payment_gateways.manage`) each carry a `RequiredFeature`
   tag: `"Entitlements.Subscriptions.Enabled"` / `"Entitlements.Billing.Enabled"`.
2. `Identity.Application/Events/SubscriptionChangedEventHandler.cs:46-160` handles the domain event fired
   on every subscription create/change (`ChangeEditionCommandHandler.cs:480-493` and siblings). It computes
   `enabledModules` from whichever of the tenant's edition features are `"true"` (line 104-108), calls
   `ITenantPermissionManager.SyncPermissionsForModulesAsync` (`Identity.Infrastructure/Services/TenantPermissionManager.cs:36-146`), which grants every permission whose `RequiredFeature` tag matches a `"true"`
   entry in the edition's own feature set, then `SyncSuperAdminRolePermissionsAsync`
   (`SubscriptionChangedEventHandler.cs:178-234`) copies that **entire** resulting permission pool onto the
   tenant's own Super Admin role.
3. `Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs` — confirmed by direct read of the
   real seed data:
   - **`general-pro`/`erp-pro`/`healthcare-pro`** ("Pro" tier, `tierLevel: 1`, `isSelfService: true`,
     `EditionSeeder.cs:120-138`, features from `GetStandardFeatureValues()`) sets
     `["Entitlements.Billing.Enabled"] = "true"` (`EditionSeeder.cs:1148`) — **any customer who
     self-signs-up for Pro gets `billing.manage` on their own tenant's Super Admin role**, with
     `Entitlements.Subscriptions.Enabled` left `false` for this tier.
   - **`general-ultra`/`erp-ultra`/`healthcare-ultra`** ("Ultra" tier, `tierLevel: 2`, `isSelfService: true`,
     `allowTrial: false` — i.e. requires a real payment, but **zero sales assistance needed**,
     `EditionSeeder.cs:144-161`, features from `GetEnterpriseFeatureValues()`) sets **every**
     `Entitlements.*.Enabled` flag to `"true"`, including `Entitlements.Subscriptions.Enabled` (line 1341)
     and `Entitlements.Billing.Enabled` (line 1346) — **any customer who pays for Ultra gets both
     `subscriptions.assign`, `subscriptions.view`, AND `billing.manage`.**
   - The sales-assisted `general-enterprise` tier (`isSelfService: false`) uses the identical
     `GetEnterpriseFeatureValues()` set — same exposure, smaller population.

**Confirmed-exploitable handlers** (all re-read directly, all reachable via ordinary product usage by a
Pro/Ultra tenant's own admin, all lacking any `ICurrentUser`/`IPermissionChecker`/`IDataScopeService`
ownership check — in contrast to their properly-fixed Analytics siblings in Part B):

| Handler | Route | Permission | What leaks/breaks |
|---|---|---|---|
| `GetBillingDashboardQueryHandler` | `GET /api/v1/billing/dashboard` (`Host/API/Controllers/Entitlements/BillingController.cs:194-207`) | `billing.manage` | Platform-wide MRR, ARR, active/trial/cancelled-last-30-days counts, per-edition revenue breakdown — every other tenant's numbers mixed in unconditionally (`SubscriptionRepository.CountActiveAsync/CountTrialingAsync/CountCancelledSinceAsync/ComputeMrrAsync` called with no `tenantId` arg; `GetEditionBreakdownAsync` has no `tenantId` parameter at all) |
| `CancelSubscriptionCommandHandler` (+ confirmed-identical `ChangeEditionCommandHandler`, and by the controller's own uniform shape, the ~9 further siblings: Assign/Renew/Convert/Suspend/Resume/Resync/Revoke/ChangeCurrency/override-cost) | `POST /api/v1/tenants/{tenantId}/subscription/cancel` etc. (`SubscriptionsController.cs`, `[PermissionRequired("subscriptions.assign")]` throughout) | `subscriptions.assign` | `CancelSubscriptionCommandHandler.cs:19-172` never injects `ICurrentUser`; fetches via `GetActiveBaseAsync(tenantId, ct)` (`SubscriptionRepository.cs:25`, `AsNoTrackingIgnoreFilters()`) and unconditionally cancels whatever it finds for the URL's `{tenantId}` — **cross-tenant service disruption**, not just a read leak |
| `GetAllSubscriptionsQueryHandler` | `GET /api/v1/subscriptions` | `subscriptions.view` | `GetAllSubscriptionsQueryHandler.cs:36` → `GetAllSubscriptionsAsync(ct)` (`SubscriptionRepository.cs:251-260`, `AsNoTrackingIgnoreFilters()`, zero predicate) — full list of **every tenant's** subscriptions with tenant name, amounts, promo, refund data |
| `ExportSubscriptionsQueryHandler` | `GET /api/v1/subscriptions/export` | `subscriptions.view` | Same `GetAllSubscriptionsAsync(ct)` call (`ExportSubscriptionsQueryHandler.cs:54`), exportable as CSV/Excel/PDF — frontend-confirmed to send **zero** tenant filter today |
| `GetTenantSubscriptionsQueryHandler` | `GET /api/v1/tenants/{tenantId}/subscriptions` | `subscriptions.view` | `GetAllForTenantAsync(tenantId, ct)` (`SubscriptionRepository.cs:99-108`, also `AsNoTrackingIgnoreFilters()`) — full subscription history of whatever tenant is named in the URL, no ownership check |
| `GetLtvByEditionQueryHandler` | `GET /api/v1/analytics/ltv` | `revenue_analytics.view` | See NEW-FINDING-2 below (same shape, different permission) |

**Concrete failure scenario**: an ordinary competitor signs up self-service for the "Ultra" plan (a real,
purchasable, no-sales-assistance product tier), pays for one billing cycle, and from their own tenant's
dashboard can (a) view the platform's total MRR/ARR and every edition's revenue breakdown, (b) list and
export every other tenant's subscription record including exact billing amounts, and (c) cancel any other
named tenant's subscription outright by editing the URL from `/entitlements/subscriptions/<their-own-id>`
to `/entitlements/subscriptions/<a-competitor's-id>` and clicking Cancel — confirmed reachable end-to-end:
the frontend sub-agent independently found this exact page sends the raw, hand-editable URL segment
straight through with no additional client-side gate.

**Severity**: P0 — cross-tenant access (confidentiality) **and** cross-tenant integrity (subscription
mutation), per the audit's own bar. This is not a residual/edge-case gap in the Stage 4 fix; it is the same
underlying bug the fix was meant to close, reachable through a path the fix's own stated reasoning didn't
consider.

### NEW-FINDING-2 — P0 — `GetLtvByEditionQueryHandler`: a 9th Analytics handler outside the 8 that were fixed

`Entitlements.Application/Queries/Analytics/GetLtvByEdition/GetLtvByEditionQueryHandler.cs:36-41` — no
`IPermissionChecker`, no `ICurrentUser`-based check anywhere in the file. `allSubs = await
_subscriptionRepo.GetAllSubscriptionsAsync(ct)` (the same unconditional, filter-bypassing method as
NEW-FINDING-1) is fetched **unconditionally platform-wide**, then optionally filtered to
`request.TenantId` in memory (line 39-41) with no ownership check on that value either. Reachable at
`GET /api/v1/analytics/ltv` (`Host/API/Controllers/Entitlements/AnalyticsController.cs:120-135`), gated
only by `revenue_analytics.view` — the exact permission the other 8 Analytics handlers correctly gate in
Part B, but this one was missed by that fix wave. `revenue_analytics.view` reaches ordinary tenants the
same way as Finding 1 (`RequiredFeature = "Entitlements.Analytics.Enabled"`, `true` on both Pro and Ultra
tiers, `EntitlementsPermissionProvider.cs:303-307`). Impact: with no `tenantId`, returns LTV/avg-revenue/
avg-lifetime/subscription-count aggregated across **every tenant's** subscriptions per edition; with an
explicit `tenantId`, returns that exact other tenant's own LTV breakdown, no ownership check.

### F-1 — P2 — `GetDowngradeImpactQueryHandler` — minor cross-tenant resource-count disclosure, same family

`Entitlements.Application/Queries/Subscriptions/GetDowngradeImpact/GetDowngradeImpactQueryHandler.cs:26-45`
takes `tenantId` from the URL with no ownership check, delegating straight to
`IDowngradeImpactValidator.ValidateAsync(tenantId, editionId, ct)`. Lower severity than NEW-FINDING-1/2 —
discloses only resource counts (admins/roles/sub-tenants/user-groups) that would overflow on a hypothetical
downgrade, not financial data — but same missing-ownership-check shape. Not independently traced into the
validator's own repository calls; flagged for the same fix pass as NEW-FINDING-1.

### P3-1 — Stripe webhook tolerance setting is dead config, not a security bug

`StripeSettings.cs:66` defines `WebhookToleranceSeconds` (default 300) with a PCI-flavored doc comment, but
`StripePaymentGateway.cs:334-337` calls the Stripe.net SDK's 3-argument `EventUtility.ConstructEvent(...)`
overload, which always uses the **SDK's own hardcoded 300s default** — the configured value is never read
anywhere (`grep` for `WebhookToleranceSeconds` outside its own declaration: zero hits). Currently harmless
because the configured default matches the SDK default, but changing `WebhookToleranceSeconds` in config
would silently do nothing. Not P0 — the actual replay window is still real and enforced, just via the SDK
default rather than the configured value.

### P3-2 — Stripe/Paymob/PayPal secrets excluded from fail-fast production secret validation

`Host/API/Extensions/SecretValidationExtensions.cs:40-167` (`ValidateProductionSecrets`, crashes at startup
in non-Development if a secret is missing/placeholder) covers `Jwt:Secret`, `IdEncryption:Key`,
`Database:ConnectionString`, `Csrf:Secret`, `SignupSecurity:HmacKey`, `Email:Pass` — **not**
`Stripe:SecretKey`/`Stripe:WebhookSecret`, nor the Paymob/PayPal equivalents. `StripeSettings.HasSecrets`/
`HasProductionUrls` (`StripeSettings.cs:75-89`) and the identical properties on `PaymobSettings.cs`/
`PayPalSettings.cs` are defined for exactly this purpose but are dead code (zero callers found repo-wide).
Not P0 — a missing Stripe secret fails closed (every webhook rejected, checkout throws
`InvalidOperationException` per `StripePaymentGateway.cs:651-664`), it does not create a bypass — but
production could silently run with billing entirely broken with no startup signal, unlike the six secrets
that are checked. Recommend extending `ValidateProductionSecrets` to cover payment-gateway secrets when
`Stripe:Enabled`/`Paymob:Enabled`/`PayPal:Enabled` is true.

### Confirmed-safe (checked directly, not assumed)

- `WaiveCommissionInvoiceCommandHandler` — uses plain `GetByIdAsync` (ambient-filtered, no
  `IgnoreQueryFilters()`); safe by construction.
- `GetCommissionInvoicesQueryHandler` / `CommissionInvoiceRepository.GetPagedAsync` — ambient-filtered, not
  bypassed; a tenant admin's own-tenant scoping happens automatically via the EF global filter regardless
  of what `tenantId` they pass.
- `GetInvoiceByIdQueryHandler`, `GetInvoicePdfQueryHandler`, `SendInvoiceEmailCommandHandler` — all three
  independently confirmed to call `_permissionChecker.CanAccessTenantAsync(invoice.TenantId, ct)` before
  returning/emailing any data.
- `GetTenantCommissionsQueryHandler`, `GetTransactionsByTenantQueryHandler`,
  `GetCommissionLedgersQueryHandler`/`CommissionLedgerRepository.GetPagedAsync`,
  `GetSubscriptionByIdQueryHandler` — all ambient-filtered (`AsNoTracking()`/base `GetByIdAsync`, never
  `IgnoreQueryFilters()`), safe despite no explicit application-layer check.
- `GetCommissionDashboardQueryHandler`, `GetTopTenantsQueryHandler`, `GetAllCommissionsQueryHandler` —
  read as "platform-wide"/"across all tenants" in their own doc comments, but their repository methods
  (`PlatformCommissionRepository.GetPlatformStatsAsync/GetTopTenantsAsync/GetAllPagedAsync`) use plain
  `AsNoTracking()`, not `IgnoreQueryFilters()` — for a tenant-scoped caller the ambient EF filter silently
  narrows these to just their own tenant (a truthfulness/labeling bug, not a leak); for a platform admin
  without drill-down they'd see nothing. Different shape from NEW-FINDING-1/2, not currently exploitable
  for cross-tenant reads.
- `AssignPermissionsToRoleCommandHandler.cs:121-128` — confirmed a tenant cannot self-escalate to
  `billing.manage`/`subscriptions.assign` via custom-role permission assignment (the assigner must already
  hold the permission); this closes off a *third* potential path, leaving the edition-feature bridge
  (NEW-FINDING-1) as the sole legitimate-but-dangerous route.
- `PermissionChecker.CanAccessTenantAsync` — sound hierarchy-aware implementation, no bypass found.
- `WebhookRetryJob` fix (NEW-P0-4) — `IWebhookRepository.GetByIdIgnoreFiltersAsync` added, correctly wired
  at `WebhookRetryJob.cs:77`; `WebhookRepository.cs` implementation confirmed correct.
- `PermissionAuthorizationHandler` — the `PendingPayment` bypass is fully removed (confirmed by reading the
  current file in full, not just the diff); no wildcard/`"*"`-style permission matching exists anywhere in
  the handler that could reintroduce a similar bypass.

---

## Part D — Explicit pass/fail, all 10 named regression-checks

| Handler | Verdict |
|---|---|
| `GetBillingDashboardQueryHandler` | **FAIL** — permission-bypass path closed, but handler remains reachable via a legitimate, undocumented-as-risky permission grant (NEW-FINDING-1); still leaks platform-wide financials to ordinary self-service tenants |
| `GetRevenueAnalyticsQueryHandler` | PASS |
| `GetMrrMovementQueryHandler` | PASS |
| `GetRevenueForecastQueryHandler` | PASS |
| `GetTenantHealthByIdQueryHandler` | PASS |
| `ExportAnalyticsCommandHandler` | PASS (no 3rd leak found) |
| `GenerateAnalyticsReportCommandHandler` | PASS |
| `GetCohortAnalysisQueryHandler` | PASS |
| `GetTenantHealthScoresQueryHandler` | PASS |
| `RetryCommissionInvoiceChargeCommandHandler` | PASS |

9 of 10 pass cleanly. The one failure is severe and, per direct trace, also implicates 5 further handlers
outside the named list (`SubscriptionsController`'s ~11 mutation/list endpoints, `GetLtvByEditionQueryHandler`)
that share the identical root cause.

---

## VERDICT: NOT YET PASS
9 of 10 named regression-checks pass cleanly and the Stripe webhook/feature-gating/downgrade-denial mechanisms are all real; but `GetBillingDashboardQueryHandler` plus `SubscriptionsController`'s mutation/list endpoints and `GetLtvByEditionQueryHandler` remain live, P0-class cross-tenant confidentiality and integrity holes reachable by any ordinary self-service Pro/Ultra tenant via the edition-feature-to-permission bridge — a path Stage 4's fix did not check.
