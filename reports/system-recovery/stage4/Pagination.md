# Stage 4 — Pagination Consistency Audit

> Cross-cutting pass verifying no further instances of the F-21/F-22 "page/pageNumber DTO-shape
> lie" bug class remain repo-wide, plus a broader pagination consistency check (request-shape
> parity, unbounded-list scan, UI wiring sample) across all 16 backend modules and their paired
> frontend consumers. Read-only investigation — nothing in this report was fixed.

**Method**: backend canonical shape established by direct read of `PagedResult.cs` and the API's
JSON serialization config; every one of the 118 backend controllers' `[HttpGet]` collection
actions traced from controller → Query → Handler → actual constructed response type (not the
`[ProducesResponseType]` attribute, which is sometimes stale); every paired frontend service's
wire-type interface read directly and diffed field-by-field against the real backend DTO; 5
parallel sub-agents covered the 16 modules by controller-file assignment, cross-checked against
9 personally-verified spot checks, with 2 follow-up rounds of personal direct verification on the
highest-value leads (the shared generic wrapper-type root cause, below). The existing
`pagination-dto-shape-guard.mjs` was re-run fresh (`0 violations, 108 scanned`) and is not
trusted at face value — see §2 for why it structurally cannot see this bug class.

---

## 0. Verdict

**NOT YET PASS.**

**New F-21/F-22-class instances found: 15 confirmed envelope-naming mismatches (backend sends
`pageNumber`, frontend wire-type interface claims `page`, or vice versa) + 2 partial
"phantom-field" cases.** One is confirmed **live** (visibly broken today, not just latent). This
is a larger count than the original F-22 sweep found (9). All 15 share **one of three root
causes**, all invisible to the existing automated guard (§2) — this is not 15 unrelated bugs, it
is 2-3 systemic gaps.

| # | Dimension | Result |
|---|---|---|
| 1 | Backend canonical response shape | `Core.Application.Common.PagedResult<T>` — `{items, totalCount, pageNumber, pageSize, totalPages, hasNextPage, hasPreviousPage}`, camelCase wire. **Universal** — every module's genuinely-paginated endpoint either uses this literal generic or a bespoke record; no ad-hoc field-order/shape found beyond the ones flagged below. |
| 2 | Backend canonical request shape | `[FromQuery] int page = 1, int pageSize = 20` (+ filters). **100% consistent** across all 118 controllers — zero deviations (no `pageNumber`, `pageIndex`, `offset`, `limit`-as-pagination found anywhere). |
| 3 | New page/pageNumber envelope mismatches (F-21/F-22 class) | **15 confirmed** (1 live, 14 dormant/latent) + **2 partial** (phantom extra fields). See §3. |
| 4 | Frontend service ↔ backend DTO cross-reference | Audited ~140 collection endpoints' paired frontend consumers across all 16 modules. 15 MISMATCH, 2 PARTIAL, ~8 UNPAGINATED-RISK, remainder MATCH. See §3–§5. |
| 5 | UI pagination wiring sample | 18 components sampled (exceeds the 8+ minimum), spread across 10 modules. **15 PASS, 3 confirmed ISSUE** (RecycleBinView, AppListingsView, DeadLetterQueue — all "page not reset/clamped when result set shrinks"), plus 1 more found independently (Resource Builder silent truncation). See §6. |
| 6 | Unbounded-list scan | **11 findings**, severity ranging from "external-caller-facing, zero cap anywhere" (Plugin Data Store) to "low, admin-curated" (Edition promotions). See §5. |

**Numbered blocking findings** (must be resolved, or explicitly accepted/allowlisted with a named
owner, before this dimension can PASS):

1. **F-P1** — Shared frontend type `core/interfaces/common.interface.ts`'s `PagedResult<T>`
   declares `page`, not `pageNumber`. Used as the literal wire type against **8 canonical backend
   endpoints** across Compliance and Entitlements (plus 2 more against *non-canonical* bespoke
   backends in Compliance, where it manifests as a lesser "phantom-field" lie — see §4). One is
   **live** (EditionCategories admin page).
2. **F-P2** — Sibling local type `stripe-connect/data/models/ConnectModels.ts`'s
   `PagedResultModel<T>` has the identical defect, used against **4 canonical backend endpoints**.
3. **F-P3** — Sibling local type `plugins/logs/data/models/LogsModels.ts`'s `PagedResult<T>` has
   the identical defect, used against **1 canonical backend endpoint**.
4. **F-P4** — Bespoke backend response `NotificationListResponse` (Communication) uses `Page` not
   `PageNumber` — already known (Stage 3 `Communication.md` finding B7), reconfirmed still open.
5. **F-P5** — Bespoke backend response `TenantHealthScoresPagedResponse` (Entitlements) uses
   `Page` not `PageNumber` — **new**, not caught by Stage 3's Entitlements spot-check.
6. **F-P6** — The existing `pagination-dto-shape-guard.mjs` has two structural blind spots (§2)
   that let all of F-P1–F-P3 through with a `0 violations` PASS. The guard itself needs a fix
   before it can be trusted as a regression gate for this bug class.
7. **F-P7** — 3 confirmed UI pagination-state bugs (RecycleBinView, AppListingsView,
   DeadLetterQueue) where the page number is never reset/clamped after the result set shrinks,
   silently hiding the pagination nav with no on-screen recovery control (§6).
8. **F-P8** — Resource Builder (ResourceSchedulingBooking) requests `pageSize: 500` against a
   backend hard-cap of 100, with zero truncation detection — silently drops resources past #100
   for any facility with more than 100 schedulable resources (§6.4).

---

## 1. Canonical shapes (ground truth, established by direct read)

**Response** — `SCRIPE-Backend/src/Core/Core.Application/Common/PagedResult.cs:7-29`:

```csharp
public sealed class PagedResult<T>
{
    public IReadOnlyList<T> Items { get; }
    public int TotalCount { get; }
    public int PageNumber { get; }
    public int PageSize { get; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
    public bool HasPreviousPage => PageNumber > 1;
    public bool HasNextPage => PageNumber < TotalPages;
    public const int MaxPageSize = 100;
    ...
}
```

Serialized camelCase (`Host/API/Serialization/AppJsonContext.cs:19`,
`PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase`) → wire JSON:

```json
{ "items": [...], "totalCount": 0, "pageNumber": 1, "pageSize": 20,
  "totalPages": 0, "hasNextPage": false, "hasPreviousPage": false }
```

**Request** — confirmed identical across every one of the 118 controllers checked (e.g.
`PartiesController.cs:38-42`, `NotificationsController.cs:52-57`, `AuditController.cs:40-51`):

```csharp
[HttpGet]
public async Task<IActionResult> GetAll(
    [FromQuery] int page = 1,
    [FromQuery] int pageSize = 20,
    [FromQuery] string? search = null, ...)
```

No controller anywhere uses a bound complex request-DTO object for pagination (verified: zero
matches for `[FromQuery] SomeRequest request` on any GET action); no controller's request side
uses `pageNumber`, `pageIndex`, `offset`, or `limit` as a pagination parameter (a few `limit`-only
"top N" endpoints exist — `GetFeaturedThemes`, `AppCatalogController.GetFeatured`,
`DashboardController`'s widgets — but these are deliberately un-paginated "give me the top N"
endpoints, not paginated browsing, and are not part of the defect class).

---

## 2. Why the existing automated guard reports 0 violations (root-cause, not a guard bug report)

`reports/system-recovery/tools/scan-pagination-dto-shape.mjs` / `pagination-dto-shape-guard.mjs`
(Stage 2.2, built after F-21/F-22) currently reports:

```
pagination DTO-shape scan: 108 pagination-shaped interfaces found
  used as a wire type (passed to api.<verb><T>): 44
  of those, declaring the wrong field ("page" instead of "pageNumber"): 0
pagination DTO-shape guard: scanned 108 pagination-shaped interfaces, 0 allowlisted
PASS — no unjustified page/pageNumber wire-shape mismatch
```

This PASS is a **false negative** for the entire class of bug in §3, for two independent,
structural reasons — confirmed by reading the scanner's own source
(`scan-pagination-dto-shape.mjs:52-59`):

**(a) The wire-usage detector cannot see nested-generic call sites.**
`WIRE_CALL_RE = /\.(get|post|put|patch|delete)\s*<\s*(\w+)\s*>\s*\(/g` requires the generic type
argument to be a single `\w+` token. Every one of the 15 confirmed mismatches in §3 is called
exactly like `this.api.get<PagedResult<ConnectAccountListResponseModel>>(url)` —a generic
wrapper parameterized with the item type. Empirically confirmed by running the exact regex
against `ConnectService.ts`: it matches all 7 simple-type calls in that file (`.get<
ConnectAccountResponseModel>`, etc.) but **zero** of the 3 `.get<PagedResultModel<...>>` calls
in the same file. Because the scanner never records these as "used as a wire type," it
misclassifies every one of them as an internal/output-only type and never runs the violation
check on them at all.

**(b) The scanner's design explicitly assumes `common.interface.ts`'s `PagedResult<T>` is always
safe.** The scanner's own doc comment (lines 11-13, 19) names `common.interface.ts`'s
`PagedResult<T>` as one of the "legitimate, correctly-named, internal-only shapes that must never
be flagged." This audit disproves that assumption directly: `DsrService.ts:32`,
`EditionCategoryService.ts:25`, `EditionService.ts:32`, `FeatureService.ts:29`,
`TenantPlanService.ts:42,81,128`, and `UserSubscriptionService.ts:38` all import this exact type
and pass it as the literal wire-response generic argument — 8 genuine wire-type usages against a
canonical backend (plus 2 more, `InventoryService.ts`/`ReportService.ts`, against non-canonical
backends — §4) — of a type the scanner's design treats as categorically exempt.

Blind spot (a) alone would already hide all 15; (b) compounds it for the single largest root
cause (F-P1, 8 of the 15). **Recommendation**: fix `WIRE_CALL_RE` to match nested angle brackets
(e.g. balanced-bracket matching or a looser `<\s*([\w<>]+)\s*>` with post-processing to extract
the outer+inner names), and remove the blanket `common.interface.ts` exemption in favor of
verifying actual per-file usage, the same way every other type is checked.

---

## 3. Confirmed page/pageNumber envelope mismatches — the F-21/F-22 bug class

All field names below are the JSON wire keys (backend C# `PascalCase` → camelCase). "Dormant"
means: traced every current call site of the affected field and confirmed nothing in the shipped
UI currently reads/renders it (so no visible break today, but the type is a lie and will silently
misbehave the moment any future code trusts it — the exact "silently breaking pagination" pattern
this task was scoped to find). "Live" means a currently-shipped page confirmed to render
incorrectly today.

### 3.1 Root cause F-P1 — `core/interfaces/common.interface.ts` `PagedResult<T>` (8 endpoints)

Frontend, `SCRIPE-Frontend/src/core/interfaces/common.interface.ts:12-20`:
```typescript
export interface PagedResult<T> {
  items: T[]; totalCount: number;
  page: number;          // WRONG — real backend key is pageNumber
  pageSize: number; totalPages: number; hasNextPage: boolean; hasPreviousPage: boolean;
}
```

| # | Endpoint | Backend (canonical, confirmed) | Frontend wire call | Status |
|---|---|---|---|---|
| 1 | `GET /api/v1/compliance/dsr` | `GetDsrListQueryHandler.cs:15,45-46` → `PagedResult<DsrListResponse>` | `admin/compliance/dsr/src/data/services/DsrService.ts:24,32` — `this.api.get<PagedResult<DsrModel>>(url)` | Dormant — `useDsrViewModel.tsx:79-96` reads `res.items`/`res.totalCount` only; page comes from local `params.page`. |
| 2 | `GET /api/v1/editioncategories` | `GetEditionCategoriesQueryHandler.cs:28` → `PagedResult<EditionCategoryListResponse>` | `billing/entitlements/edition-categories/src/data/services/EditionCategoryService.ts:19-25` — `this.api.get<PagedResult<EditionCategoryModel>>(url)` | **LIVE.** Traced full chain myself: `EditionCategoryRepository.ts:23` does `page: result.page` (not `params.page` — breaks the codebase's normal safe pattern), `useEditionCategoriesViewModel.ts:30` does `page: result.page` again, unchanged, into `useCrudViewModel` → `GenericCrudView:947` (`currentPage: pagination.page`) → `GenericTable`. Since `.page` is always `undefined`: "Showing X-Y of Z" renders `NaN`-based text, the page-jump input placeholder renders the literal string `"undefined"`, and Previous/First are **never disabled**, even on page 1 (`pagination.currentPage === 1` is `undefined === 1` → always `false`). |
| 3 | `GET /api/v1/editions` (admin CRUD list) | `EditionsController.GetEditions` → `PagedResult<EditionListResponse>` (same endpoint the tenant-facing `TenantService.ts` correctly consumes via a *different*, correctly-typed `PagedEditionResult`) | `billing/entitlements/editions/src/data/services/EditionService.ts:29-38` — `this.api.get<PagedResult<EditionModel>>(EDITIONS_ENDPOINTS.LIST, ...)` | Dormant — confirmed myself: `useEditionsViewModel.ts:42,51` uses `params.page`, not `res.page`. **New finding** — missed by both the original F-21/F-22 sweep and this session's Entitlements sub-agent, because Editions was excluded from both as "already verified" (true only for the *tenant-facing* consumer of the same endpoint; the *admin* consumer is a separate, un-checked code path hitting the same route). |
| 4 | `GET /api/v1/features` | `GetFeaturesQueryHandler.cs:35` → `PagedResult<FeatureListResponse>` | `billing/entitlements/features/src/data/services/FeatureService.ts:28-29` | Dormant — `FeatureRepository.getAllFeatures()` auto-paginates via `.hasNextPage` (never reads `.page`); the list-view caller hardcodes `page:1`. |
| 5 | `GET /api/v1/tenant-plans` | `GetTenantPlansQueryHandler.cs:84` → `PagedResult<TenantPlanListResponse>` | `billing/entitlements/tenant-plans/src/data/services/TenantPlanService.ts:36-42` | Dormant — `useTenantPlansViewModel.ts:33-48` builds pagination from request params. |
| 6 | `GET /api/v1/tenant-feature-definitions` | `GetTenantFeatureDefinitionsQueryHandler.cs:29` → `PagedResult<TenantFeatureDefinitionListResponse>` | `TenantPlanService.ts:74-81` | Dormant — `useTenantFeatureDefinitionsViewModel.tsx:39,48` same pattern. |
| 7 | `GET /api/v1/tenant-plan-promotions` | `GetTenantPlanPromotionsQueryHandler.cs:51` → `PagedResult<TenantPlanPromotionListResponse>` | `TenantPlanService.ts:121-128` | Dormant — `PromotionsTab.tsx:412-435` pager keys off local `vm.page`. |
| 8 | `GET /api/v1/user-subscriptions` | `GetUserSubscriptionsQueryHandler.cs:90` → `PagedResult<UserSubscriptionListResponse>` | `billing/entitlements/user-subscriptions/src/data/services/UserSubscriptionService.ts:28-38` | Dormant at UI (`useUserSubscriptionsViewModel.ts:47` uses request-echoed page) but more fragile than the others: `UserSubscriptionRepository.ts:33` literally executes `page: result.page` (assigns `undefined` into a field TypeScript promises is `number`), one call away from a live break. |

**Two of the same root-cause file's usages are not a `page` lie but a lesser "phantom fields"
lie** — see §4.

### 3.2 Root cause F-P2 — `stripe-connect/data/models/ConnectModels.ts` `PagedResultModel<T>` (4 endpoints)

```typescript
export interface PagedResultModel<T> {
  items: T[]; totalCount: number;
  page: number;      // WRONG — real backend key is pageNumber
  pageSize: number;
}
```

| # | Endpoint | Backend (canonical, confirmed) | Frontend wire call | Status |
|---|---|---|---|---|
| 9 | `GET /api/v1/stripe-connect/accounts` | `GetConnectAccountsQueryHandler.cs:81` → `PagedResult<ConnectAccountListResponse>` | `stripe-connect/src/data/services/ConnectService.ts:36-48` | Dormant — `ConnectRepository.ts` only copies `.items`/`.totalCount`; `useConnectViewModel.tsx:56,63,65-66` uses `params.page`. |
| 10 | `GET /api/v1/commissions` | `GetAllCommissionsQueryHandler.cs:67` → `PagedResult<CommissionResponse>` | `ConnectService.ts:113-127` | Dormant, and this specific method (`getCommissions`) currently has **zero frontend callers at all** (double-dormant). |
| 11 | `GET /api/v1/commissions/tenants/{tenantId}` | `GetTenantCommissionsQueryHandler.cs:59` → `PagedResult<CommissionResponse>` | `ConnectService.ts:130-147` | Dormant — `usePayoutsViewModel.ts:46,131` tracks its own local page state. |
| 12 | `GET /api/v1/tenant-stripe-connect/transactions` | `GetMyTransactionsQueryHandler.cs:126-129` → nested `PagedResult<TenantTransactionItem>` inside `TenantTransactionsResponse` | `ConnectService.ts:174-191` | Dormant — `ConnectMapper.ts:128-138` only reads `.items`/`.totalCount`; `useTenantConnectViewModel.tsx:34` tracks `txnPage` locally. |

### 3.3 Root cause F-P3 — `plugins/logs/data/models/LogsModels.ts` `PagedResult<T>` (1 endpoint)

```typescript
export interface PagedResult<T> {
  items: T[]; totalCount: number;
  page: number;      // WRONG — real backend key is pageNumber
  pageSize: number;
}
```

| # | Endpoint | Backend (canonical, confirmed) | Frontend wire call | Status |
|---|---|---|---|---|
| 13 | `GET /api/v1/plugins/installed/{id}/logs` | `PluginQueryHandlers.cs:182` — `new PagedResult<PluginExecutionLogResponse>(dtos, total, request.Page, request.PageSize)` | `plugins/plugins/logs/src/data/services/LogsService.ts:13-21` — `this.api.get<PagedResult<PluginExecutionLogModel>>(...)` | Dormant — `useLogsViewModel.ts:15,27` drives pagination entirely from local `useState(1)`; `totalPages` computed client-side from `totalCount`. |

### 3.4 Standalone bespoke-DTO mismatches (not the shared-type pattern — the backend record itself deviates)

| # | Endpoint | Backend record (non-canonical) | Frontend claim | Status |
|---|---|---|---|---|
| 14 | `GET /api/v1/notifications` | `Core.Application/DTOs/NotificationDTOs.cs:41-46` — `NotificationListResponse(Items, TotalCount, Page, PageSize)`, constructed at `GetNotificationsQueryHandler.cs:57` with `request.Page` | `core/notification/entities/NotificationItem.ts:21-26` claims `pageNumber` | Dormant — `useNotificationViewModel.ts:82-83` (the bell dropdown, the only caller) reads `data.items` only. **Already known** — recorded as Stage 3 finding B7 in `reports/system-recovery/modules/Communication.md:497-513`, not yet fixed; independently reconfirmed here by fresh direct read, not taken on the doc's word. |
| 15 | `GET /api/v1/analytics/health-scores` (Entitlements tenant-health dashboard) | `Entitlements.Application/DTOs/AnalyticsDTOs.cs:166-175` — `TenantHealthScoresPagedResponse` with `public int Page { get; init; }`, constructed at `GetTenantHealthScoresQueryHandler.cs:45,86` with `Page = request.Page` | `billing/entitlements/analytics/src/data/models/AnalyticsModels.ts:167-175` (`TenantHealthScoresResponseModel`) claims `pageNumber` | Dormant-but-assigned — `AnalyticsMapper.ts:222` does `page: dto.pageNumber ?? 1`, which **always** evaluates to the `?? 1` fallback (silently discards the real page every time), but `HealthTab.tsx`'s own Prev/Next controls use independent local `healthPage` state (`useAnalyticsViewModel.ts:47`), so the wrong mapped value is currently never rendered. **New** — not caught by Stage 3 (`Entitlements.md:303` spot-checked "analytics" but a different, simpler analytics area — not this specific paginated DTO). |

**Tally: 15 confirmed mismatches. 1 live (#2, EditionCategories). 14 dormant/latent.**

---

## 4. Partial "phantom-field" cases (lesser degree of the same lie)

Both use `common.interface.ts`'s `PagedResult<T>` (§3.1) against a **bespoke, non-canonical**
backend response that also happens to name its page field `page` — so the `page` key itself is
not a lie here, but 3 other claimed fields are.

| Endpoint | Backend (bespoke, confirmed) | Frontend claim | Phantom fields |
|---|---|---|---|
| `GET /api/v1/compliance/data-inventory` | `GetDataInventoryQueryHandler.cs:16-37` — hand-rolled anonymous `{ items, totalCount, page = request.Page, pageSize }`, `Result<object>` | `admin/compliance/inventory/src/domain/interfaces/IInventoryService.ts:22` types the response as `common.interface.ts`'s full 7-field `PagedResult<T>` | `totalPages`, `hasNextPage`, `hasPreviousPage` are claimed but **never sent** — real backend response has only 4 keys. |
| `GET /api/v1/compliance/reports` | `GetComplianceReportsQueryHandler.cs:15-47` — identical anonymous-object pattern | `admin/compliance/reports/src/domain/interfaces/IReportService.ts:18` — same shared type | Same 3 phantom fields. A separate, correctly-shaped `ReportListResponse` type exists in `ReportModels.ts:23-28` but is dead code — never imported anywhere. |

Both dormant — `useInventoryViewModel.ts:36-51` and `useReportViewModel.ts:19-56` only read
`.items`/`.totalCount`, computing everything else client-side.

---

## 5. Unbounded-list findings (dimension 4 — "should be paginated but isn't")

| # | Endpoint | Severity | Evidence |
|---|---|---|---|
| 1 | `GET /api/v1/plugins/installed/{installationId}/data/{ns}` (Plugin Data Store) | **High** | `PluginDataStoreController.cs:34-47` has no `page`/`pageSize` params at all; handler (`PluginQueryHandlers.cs:196-212`) runs `.Where(...).OrderBy(...).ToListAsync()` with no `Skip`/`Take`. Only a total-**bytes** quota exists on writes, never a row-count cap. Reachable directly by external Tier-2 plugin servers with their own API key — not gated by the SCRIPE admin UI at all. |
| 2 | `GET /api/v1/subscriptions` (platform-wide, all tenants) | **High** | `GetAllSubscriptionsQueryHandler.cs:36` takes no page/size argument; materializes every subscription across every tenant on the platform. Controller accepts no query parameters. Grows linearly with total platform tenant count, unbounded, and is a live, reachable admin endpoint. |
| 3 | `GET /api/v1/recycle-bin` (Identity/System) | **Medium** | `GetDeletedItemsQueryHandler.cs:40-127` returns all soft-deleted Tenants/Admins/Users/Roles/UserGroups with zero pagination — bounded only by a `BackgroundJobs:SoftDeleteCleanup:RetentionDays` config (default 30), not by row count. Platform-wide (`[AdminOnly]`), not per-tenant. |
| 4 | `GET /api/v1/usergroups/byTenantId/{tenantId}` | Medium (currently dormant) | `UserGroupRepository.cs:103-114` — `GetByTenantIdAsync` has no `Skip`/`Take`, each row includes nested `AdminUserGroups`/`UserGroupRoles` collections. No current frontend caller (the shipped UI uses the paginated `/usergroups?tenantId=` route instead), but it is a live, callable, permission-gated (not further access-limited) API surface. |
| 5 | `GET /api/v1/compliance/retention/executions` | Medium (currently dormant) | `GetRetentionExecutionsQueryHandler.cs:18-40` — two compounding defects: (a) returns a bare `List<T>` with **no total count**, so a client can never know how many records exist; (b) paginates **per retention policy** then flattens and re-`Take`s the merged set, so for a tenant with multiple policies, `page=2` does not mean "records 21-40 globally" — it silently returns a different, incorrect slice. No frontend route currently calls it. |
| 6 | `GET /api/v1/tenants/{tenantId}/subscriptions` | Low-Medium | `GetTenantSubscriptionsQueryHandler.cs:41` — no `Take`/cap, returns full per-tenant subscription history. Bounded to one tenant's event count, but exactly the "subscription/transaction history" shape this task named as an example. |
| 7 | `GET /api/v1/analytics/daily-metrics` | Low (currently dormant) | `GetDailyMetricsQueryHandler.cs:31-33` only validates `from <= to`, no cap on span width; repository runs an unbounded date-range query. No current frontend caller. |
| 8 | `GET /api/v1/plugins/catalog`, `GET /api/v1/plugins/definitions` | Low | Both bare `List<T>`, zero pagination, zero limit param — `definitions`' own doc comment states it returns "**ALL** plugin definitions... regardless of status." Contrasted directly against the sibling `AppCatalogController.GetAll` (Marketplace), which solves the identical "browse a catalog" problem and *does* paginate — a real internal inconsistency, though slower-growing (platform-admin-authored only) than user-generated lists. |
| 9 | `GET /api/v1/stripe-connect/accounts/eligible-tenants` | Low | Hard-capped at 50 server-side (`GetEligibleTenantsForConnectQueryHandler.cs:42`), but the response carries no `hasMore`/`totalCount` signal — tenants past #50 are silently invisible with no on-screen indication more exist. |
| 10 | `GET /api/v1/editions/{editionId}/promotions` | Low | `GetEditionPromotionsQueryHandler.cs:35` has no cap. Realistically bounded (admin-curated coupon codes), contrasted against the sibling `PlatformStripeController` dashboard in the same module, which deliberately caps its embedded lists. |
| 11 | 4 payment-webhook controllers (PayPal/Paymob/StripeConnect/Stripe) | Informational | None of `PayPalWebhooksController`/`PaymobWebhooksController`/`StripeConnectWebhooksController`/`StripeWebhooksController` expose any `GET` action at all — there is no way to list or audit historical inbound webhook deliveries for any of these 4 integrations via the API. Not a pagination-shape bug, an observability gap; noted because it's directly adjacent to "should this be paginated."

**Confirmed NOT a risk** (checked and explicitly bounded): `medias`/`custom-fields/entity-types` (small system-curated sets), `marketplace/categories` (~10-20 item taxonomy), `plugins/installed` (tenant-scoped, naturally small), `GetFeaturedThemes`/`AppCatalogController.GetFeatured`/dashboard widgets (deliberately capped top-N, not pagination).

Two related, non-pagination-shape scalability findings surfaced while tracing Entitlements
handlers, included for completeness since they were incidental discoveries of the same read:
`GetCommissionLedgersQueryHandler.cs:86,120` fetches up to 10,000 rows from each of 2 sources
before merging+paginating in-memory (silent miscount risk if either source ever exceeds 10k for
one tenant/date-range); `GetBillingDashboardQueryHandler.cs:69-70` calls
`GetPagedByTenantAsync(tenantId: null, ..., pageSize: int.MaxValue, ...)`, loading every paid
invoice platform-wide into memory, contradicting its own doc-comment's claim that all metrics use
SQL aggregates.

---

## 6. UI pagination-wiring sample (dimension 3)

18 components sampled (exceeds the 8+ minimum): 8 through the shared `GenericCrudView`/
`useCrudViewModel` pipeline, 10 fully bespoke/hand-rolled. **15 PASS, 3 ISSUE.**

The shared pipeline itself (`useCrudViewModel.ts` → `generic-crud-view.tsx:943-950`'s explicit
`currentPage: pagination.page` mapping → `generic-table.tsx`'s render logic) was read in full and
confirmed correct: proper 1-based paging, correct Prev/Next/First/Last disabled-state logic,
correct "showing X-Y of Z" math, `handleSearchChange` resets page to 1. Every one of the 8
per-entity `getAll()` mappings sampled through this pipeline correctly maps `res.totalCount` →
`itemsCount` (except EditionCategories, §3.1 row 2, which is broken one level upstream at the DTO
layer, not in the pipeline itself).

### 6.1 RecycleBinView — page not reset after a restore shrinks the active tab

`admin/ecosystem/recycle-bin/src/presentation/viewmodels/useRecycleBinViewModel.ts` — per-tab
page state (`tabPages[activeTab]`) is never touched by the restore mutation's `onSuccess` (only
`invalidateQueries` runs). Client-side-paginated (`filteredItems.slice(...)`). **Observed
behavior**: a tab with 11 items at page size 10 → user pages to page 2 (1 item) → restores it →
`pagesCount` recomputes to 1 but `currentPage` stays 2 → `paginatedItems` slices out of range,
empty → `GenericTable` shows "No data" despite 10 valid items existing, and because the Prev/Next
nav is wrapped in `{pagination.pagesCount > 1 && (...)}`, it **disappears entirely** — no
on-screen control to get back to page 1 (only a full navigate-away-and-back or search-then-clear
recovers it).

### 6.2 AppListingsView (Marketplace) — filter/search changes never reset page

`marketplace/marketplace/app-listings/src/presentation/viewmodels/useAppListingsViewModel.ts` —
all 5 filter setters (`setSearch`, `setCategoryFilter`, `setPublishedFilter`, `setSortBy`,
`setPricingModel`) are raw `useState` setters with no page-reset side effect. **Observed
behavior**: on page 2+, applying a filter that narrows results to 1 page still requests the old
page number, gets an empty response, shows "No apps found" though matching listings exist on page
1, and the pagination block (gated on `totalPages > 1`) disappears with no recovery control.
Secondary bug found in the same file: the search input is wired to a hardcoded literal `search=""`
instead of `vm.search`, so the toolbar never reflects the actually-applied query.

### 6.3 DeadLetterQueue (Integrations/Webhooks) — same shape as 6.1, narrower trigger

`admin/integrations/webhooks/src/presentation/viewmodels/useWebhookDetailViewModel.ts` —
`dlqPage` is never reset by the replay mutation's success handler. Same "pagesCount shrinks,
currentPage doesn't, nav disappears" failure as RecycleBinView, triggered specifically by
replaying the last item on a page ≥2.

**Root-cause note**: all 3 reimplemented their own page/filter state by hand instead of using
`useCrudViewModel` (which resets page to 1 on search via `handleSearchChange`, confirmed at
`useCrudViewModel.ts:70-73`) — and the sibling `DeliveryLogTable.tsx` in the same Webhooks feature
*does* call `onPageChange(1)` alongside its filter handler and has no bug, proving this is
inconsistent implementation, not a missing capability.

### 6.4 Resource Builder (ResourceSchedulingBooking) — assumed-unbounded fetch, silently capped

Found independently, outside the sampled-18. `venue/schedulable-resource/src/presentation/
viewmodels/useResourceBuilderViewModel.ts:8,20`:

```typescript
const LARGE_PAGE_SIZE = 500;
...
const result = await schedulableResourceRepository.getAll({ page: 1, pageSize: LARGE_PAGE_SIZE });
setTree(buildResourceTree(result.items));
```

Backend hard cap, confirmed at `SchedulableResourcesController.cs:47`:
`pageSize = Math.Min(pageSize, 100);`. **Any facility with more than 100 schedulable resources
gets a silently-truncated tree** — no error, no warning, `result.totalCount` is fetched but never
compared against `result.items.length` to detect truncation. This is a regression of an
already-recognized-and-fixed anti-pattern: `FeatureRepository.ts:72-91`'s
`getAllFeatures()` has a code comment explicitly stating it "*Replaces the dangerous
pageSize:1000 pattern that was silently truncated by the backend's Math.Min(pageSize, 100)
guard*" and implements the correct fix (loop using `hasNextPage`). A repo-wide grep for other
large hardcoded `pageSize` literals found no other live instance of this specific anti-pattern.
Already recorded as a "Minor" item in the Stage 3 `ResourceSchedulingBooking` module audit
(verdict table: *"frontend requests pageSize:500 against a backend hard-cap of 100 (silent tree
truncation past 100 resources)"*) — independently reconfirmed here still present, with the exact
code-level fix pattern (`getAllFeatures`) already sitting in the same codebase.

---

## 7. Adjacent item-level DTO mismatches (bonus findings — outside the page/pageNumber mandate)

Found opportunistically while reading the full DTO/interface pairs required for §3 — these are
**not** pagination-envelope bugs (the `page`/`pageNumber` fields are unaffected), but are the same
"frontend claims a field the backend doesn't send" shape, on item-level fields, and several are
live. Included for completeness; not counted toward the §0 pagination-defect tally.

- **`TenantGatewayModel` (Entitlements) — most severe, confirmed live.** Backend
  `TenantGatewayResponse.cs:9-19` sends `GatewayType, IsActive, UpdatedAt` (+ `IsDefault`);
  frontend `TenantGatewayModels.ts:6-17` claims `gateway` (wrong name), `isEnabled` (wrong name),
  `modifiedAt` (wrong name), a fully fabricated `lastVerifiedAt`, and silently drops `isDefault`.
  Traced into `TenantPaymentGatewaysView.tsx`: Edit renders nothing (empty `gateway` string
  can't match any gateway definition), Verify posts to a malformed URL, Delete is a **complete
  no-op** (falsy empty-string check), and every gateway's status stripe always displays
  "disabled" regardless of real state.
- **`TenantPlanListModel` fabricates 8 fields** not present on `TenantPlanListResponse` (only on
  the separate by-id DTO). Live for 3 of 8: every plan row shows only a "Monthly" billing badge,
  "∞" Max Users, and "—" Trial Days regardless of real configuration (`TenantPlanMapper.ts:72-94`
  zod-defaults the missing fields).
- **`FeatureModel` on `/features`** claims `description`/`modifiedAt`, neither sent by
  `FeatureListResponse`. Live: description search silently no-ops, every row shows the "no
  description" placeholder even when one exists server-side.
- **`EditionCategoryModel.description`** claimed, not sent by `EditionCategoryListResponse`.
  Live, deterministic: the Description column shows `"—"` for every row, always.
- **`AnalyticsEventModel`** claims `associatedNumericValue`/`tenantId`; real wire keys are `value`
  (tenantId doesn't exist on this DTO at all). Live: the "Numeric Value" column in the Analytics
  Event Stream admin view is permanently blank on every row.
- **`PluginExecutionLogModel`** claims `installationId`/`pluginKey` (neither on the wire;
  Zod-required, so every row fails validation) and `statusCode` (real key `httpStatusCode`).
  Live: `LogRow.tsx:28-30`'s `log.statusCode != null` guard is always false, so the actual HTTP
  status code a failing plugin call returned is permanently hidden from admins debugging it.
- Dormant/dead-code-only: `CommissionInvoiceModel.modifiedAt` (real: `updatedAt`);
  `FeatureService.getTenantResolvedFeatures()` typed against the wrong sibling model (dead code,
  no callers); `AnalyticsDailyMetricJson`'s `date`/`sum` (real: `bucketDateUtc`/`valueSum`, dead
  code, `getDailyMetrics` has no caller).

---

## 8. Modules confirmed clean for the pagination-envelope defect class

Full-coverage confirmation (every collection endpoint read, backend and frontend both) with
**zero** page/pageNumber mismatches and **zero** unpaginated-risk findings:

- **PartyKernel** (all 7 entities, including the previously-fixed `Parties` reference
  implementation used as the "known-good" template for this audit)
- **Hrms** (all 7 entities)
- **WorkManagement** (1 entity)
- **OrganizationCore** (6 entities, backend-only — confirmed no frontend CRUD module exists for
  Branches/BusinessUnits/Departments/LegalEntities/Teams; one narrow, correctly-typed, read-only
  `SitePickerService.ts` exists for Sites specifically, not a defect)
- **FacilityOperations** (3 entities)
- **ResourceSchedulingBooking** (1 entity — the envelope itself is clean; §6.4's finding is a
  separate frontend-only silent-truncation bug, not an envelope-shape lie)
- **Media** (no page/pageNumber issue; `medias` list has no frontend consumer at all currently)
- **CustomFields** (1 entity, the module that originally seeded F-21)
- **Analytics** (`analytics/events` envelope is clean — see §7 for its separate item-level bug)
- **Marketplace** (all 6 sub-areas — catalog, categories, financials/purchases,
  financials/payouts, reviews, submissions, developers)
- **Integrations** (API keys + activity log; Webhooks — both list and delivery-log envelopes
  intentionally omit page fields rather than lying about them, confirmed safe)
- **Identity** (Users, Roles, UserGroups, OAuthApplications, IdentityProviders, Permissions,
  Tenants — all correct; Admins was the original hand-verified reference point)

---

## 9. Recommendations (not executed — read-only audit)

1. Fix `core/interfaces/common.interface.ts:15` (`page` → `pageNumber`) — resolves 8 of the 9
   F-P1 endpoints in one edit (EditionCategories' extra repository/viewmodel-layer bug at §3.1
   row 2 needs its own follow-up since two files there also propagate the wrong field instead of
   the safe local-state pattern every sibling viewmodel uses).
2. Fix `stripe-connect/ConnectModels.ts:9` and `plugins/logs/LogsModels.ts` similarly (F-P2, F-P3).
3. Fix the 2 bespoke backend records (`NotificationListResponse`, `TenantHealthScoresPagedResponse`)
   to use `PageNumber`, or migrate them onto the literal generic `PagedResult<T>` outright (also
   picks up `TotalPages`/`HasNextPage`/`HasPreviousPage` for free, closing §4's phantom-field gap
   pattern too if applied to Data Inventory/Reports).
4. Patch `scan-pagination-dto-shape.mjs`'s `WIRE_CALL_RE` to detect nested-generic wire calls, and
   drop the blanket `common.interface.ts` exemption (§2) — otherwise this exact defect class can
   recur invisibly again.
5. Fix the 3 UI page-reset bugs (§6.1-6.3) by routing them through `useCrudViewModel` or manually
   replicating its page-reset-on-filter-change behavior (proven pattern: `DeliveryLogTable.tsx`).
6. Fix Resource Builder (§6.4) using the exact pattern already proven in
   `FeatureRepository.getAllFeatures()` (auto-paginate via `hasNextPage` instead of requesting an
   oversized single page).
7. Add pagination (or an explicit, reviewed size cap) to the 3 highest-severity unbounded
   endpoints (§5 #1-3): Plugin Data Store, platform-wide Subscriptions list, Recycle Bin.
