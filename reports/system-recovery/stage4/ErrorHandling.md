# Stage 4 — Cross-Cutting Pass: Error Handling Consistency

> Scope: backend `Result<T>`/`Error` pattern + global exception safety net; frontend shared
> error/toast helper call-site audit (verifying no further F-78/F-98/F-99-class bugs);
> localization of error-handling strings; network-failure surfacing consistency across
> billing/marketplace/hrms. Read-only investigation — no source files edited.
>
> Both repos verified clean at session start: `SCRIPE-Backend` and `SCRIPE-Frontend` on
> `scaling/wave2`, `git status --short` clean, matching the root ledger's Session 4/5
> snapshot. All findings below are evidence-cited (file:line); nothing is speculative.

## Headline answer to the specific ask

**Zero further instances of the F-78/F-98/F-99 wrong-argument-shape `operationError(...)` bug
remain.** All 17 call sites of `operationError(...)` across the entire `SCRIPE-Frontend/src/`
tree use the correct 3-argument shape (`operationError(operationLabel, itemNameOrUndefined,
realErrorMessage)`) with a real backend/caught-error message threaded into the 3rd slot. F-78,
F-98 and F-99's fixes are all still intact (independently re-verified by reading the current
source, not assumed from the ledger).

However, a fresh systemic pass found that the **same observable bug — a specific backend
rejection reason silently replaced by a generic, hardcoded message — still exists today, live,
via a different code path** (`useEnhancedDelete`, not `operationError`'s argument shape), plus
several new backend and frontend error-handling consistency gaps not previously recorded. See
verdict below.

---

## (a) Verdict table

| # | Severity | Area | Finding | Status |
|---|---|---|---|---|
| 1 | **P1** | Frontend | `useEnhancedDelete` (`use-enhanced-delete.ts`) never reads the real caught error; ~7 of 31 `GenericCrudView` list views (Admins, User Groups, Identity Providers config path, API Keys, Webhooks, Theme Management, Tenant User Groups) show only a generic "Failed to delete {itemType}" message on delete failure — real backend reason fully discarded. Same bug class as F-78/F-98/F-99, different mechanism, still open. | **OPEN, live** |
| 2 | **P1** | Backend | `DomainExceptionHandler<,,>`'s reflection lookup for a `Fail(string)` static method on `Result<T>` can never succeed — the real method is `Failure(Error)`, different name and parameter type. The handler logs a warning and returns without ever calling `state.SetHandled(...)`, so it **never** converts any domain exception into a Result failure — for any handler, even the query-only scope it's already restricted to. All such exceptions fall through to the generic 500 in `GlobalExceptionMiddleware`. | **OPEN, live, previously unrecorded** |
| 3 | **P1** | Backend | No consistent Result→HTTP translation layer is actually used. A shared `ErrorResponse.FromError(Error)` helper exists (RFC 9457/AIP-193-style, maps `ErrorType`→status code) but only 6 controllers call it; 51 controllers hand-roll their own inline `ErrorType => ActionResult` switch, producing at least 4 different response body shapes, plus one status-code drift (`ErrorType.Validation` → 422 via the shared helper vs. 400 via ~50 controllers' default arm). | **OPEN, live, previously unrecorded** |
| 4 | P2 | Frontend | ~24 of 31 `GenericCrudView` list views (all 7 Hrms entities, 7 PartyKernel entities, CustomFields, Editions/EditionCategories/TenantPlans/OnboardingQuestions/RecommendationRules, Facility, VenueProfile, WorkItem) wire `deleteService: (id) => vm.deleteItem(id)`. On failure this shows the **correct** real-error toast (from `useGenericMutations`'s own `onError`) immediately followed by a **redundant, generic** second toast from `useEnhancedDelete` — confusing double-messaging, not information loss. Likely double success-toast on the happy path too. | OPEN, live |
| 5 | P2 | Frontend/Backend | The global axios response interceptor hard-redirects (`window.location.href = "/not-authorized"`) on **any** 403, app-wide, with no distinction between a route-level permission gate and a scoped, single-row business-rule rejection. Confirmed reachable: `AdminsController.DeleteAdmin` returns `ErrorType.Forbidden` (403) for "cannot delete this admin" — a normal `GenericCrudView` row action — which would yank the user off the Admins list entirely instead of showing an inline reason. | OPEN, live |
| 6 | P2 | Frontend | Localization gap specific to error-handling: `use-enhanced-toast.ts`'s own `operationSuccess`/`operationError` templates (`"${operation} Failed"`, `"Operation failed."`, `"Failed to ${operation} ${itemName}."`) are 100% hardcoded English (zero `t()`/`useI18n` in the file); all 17 call sites also hardcode the `operation` label itself in English. `api.service.ts`'s timeout/network/unknown-error fallback strings are likewise hardcoded English and flow into `error.message` app-wide. | OPEN, live |
| 7 | P2 | Backend | `DomainExceptionHandler<,,>` and `ExceptionMetricsAction<,,>` are both constrained to `where TRequest : IQuery<TResponse>` — commands get neither exception→Result conversion nor exception-specific OpenTelemetry metrics/logging through this pipeline layer (HTTP-layer logging in `GlobalExceptionMiddleware` still catches everything as a backstop). | OPEN, live (already partially known — see note) |
| 8 | P3 | Frontend | `useBillingDashboardViewModel.downloadInvoicePdf` silently fails (logger-only, no toast) on error. Confirmed **dead code** — `BillingDashboardView.tsx` never calls it; the live sibling `useInvoiceViewModel.handleDownloadPdf` implements the same feature correctly (processing/success/error toasts). | OPEN but unreachable |
| 9 | P3 | Frontend | `useTreeViewModel`'s own Create/Update/Delete mutations discard the real error in favor of a generic translated string (`onError: () => toast({title: t("toast.xError"), ...})`, error argument never read). Confirmed **dead code** — zero live `.tsx` consumers. | OPEN but unreachable |
| 10 | P3 | Frontend | A handful of autocomplete/typeahead search handlers (e.g. Admin Transfer dialog's tenant/role search) resolve failures to an empty result list with only a logger call — user can't distinguish "no matches" from "search backend failed." Narrow, low-stakes pattern. | OPEN, live, low-impact |
| 11 | P3 | Backend | `DomainExceptionHandler.IsDomainException`'s allowlist (`InvalidOperationException`, `UnauthorizedAccessException`, `KeyNotFoundException`, `ArgumentException`) omits `FormatException`/`CryptographicException` — the exact types `IIdEncryptionService.Decrypt` throws. Moot in practice today since throwing-decrypt call sites have been largely remediated per the master ledger, but the structural gap remains. | OPEN, latent |
| 12 | Informational | Both | At least 5-6 parallel, semi-redundant "CRUD mutation + error toast" implementations exist in the frontend (`useGenericMutations`, `useCrudViewModel`, dead `use-crud-view-model.ts`, dead `use-generic-crud-viewmodel.ts`, `useEnhancedDelete`, ad-hoc direct `useMutation`+`showError` in Marketplace, plus an unrelated-scope `error-handler.ts` for React error boundaries) — plausibly why this bug class keeps recurring in new shapes. | Informational |

**Confirmed clean / PASS items** (stated for balance, not just failures):
- `GlobalExceptionMiddleware` is correctly positioned 2nd in the pipeline (wraps the entire
  remaining stack including controllers) and correctly gates exception message/stack-trace
  detail behind `IHostEnvironment.IsDevelopment()` — **no leak in production config**.
- Marketplace's mutation hooks (`useAppListingsViewModel` and siblings) correctly thread real
  `err.message` into user-visible toasts for publish/unpublish/toggleFeatured/delete.
- `api.service.ts`'s `extractErrorMessage` defensively reads both `data.message` and
  `data.error`, which happens to paper over most of finding #3's backend shape drift from the
  frontend's perspective.
- View-layer `.tsx` components never bypass the ViewModel layer with their own raw try/catch
  around a Repository/Service call — architecture boundary is respected.
- Only one genuinely empty `catch {}` block exists in the whole 3,075-file frontend tree
  (`app/global-error.tsx:56`), and it's a benign theme-flash-prevention script, unrelated to
  backend/API error handling.

---

## (b) Detailed findings

### Backend

#### B1 (P1). `DomainExceptionHandler` is dead code — its `Fail(string)` reflection lookup can never succeed

`SCRIPE-Backend/src/Core/Core.Application/Behaviors/DomainExceptionHandler.cs:72-94`:

```csharp
private static bool TryCreateFailureResult(string message, out TResponse? result)
{
    var responseType = typeof(TResponse);
    if (responseType.IsGenericType &&
        responseType.GetGenericTypeDefinition() == typeof(Result<>))
    {
        var failMethod = responseType.GetMethod(
            "Fail",
            System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Static,
            [typeof(string)]);
        if (failMethod is not null)
        {
            result = (TResponse?)failMethod.Invoke(null, [message]);
            return result is not null;
        }
    }
    result = null;
    return false;
}
```

The actual, only `Result`/`Result<T>` type in the codebase
(`Core.Application/Common/Result.cs:24-27`) exposes `Success()`, `Failure(Error)`,
`Success<TValue>(TValue)`, `Failure<TValue>(Error)` — **no method named `Fail` exists anywhere**
(verified: `grep -rn "static.*Fail(" src` across the whole backend returns zero matches). So
`GetMethod("Fail", ..., [typeof(string)])` always returns `null`, `TryCreateFailureResult`
always returns `false`, and `Handle()` (`DomainExceptionHandler.cs:41-64`) never calls
`state.SetHandled(...)` — it only logs a `LogWarning` and returns. The exception then propagates
normally to `GlobalExceptionMiddleware`'s generic 500 arm, for **every** domain exception on
**every** query handler (the handler's own `where TRequest : IQuery<TResponse>` constraint
already excludes commands entirely — see B3 below). There is no test file for
`DomainExceptionHandler` anywhere in the repo (`find . -iname "*DomainExceptionHandler*Test*"` —
zero matches), which is why this has gone unnoticed.

Contrast with the correctly-implemented sibling in `ValidationBehavior.cs:64-67`, which uses
`nameof(Result.Failure)` (a compiler-checked reference, immune to this class of drift) instead
of a hardcoded string literal — proof this is a stale-refactor bug (the method was probably
renamed `Fail`→`Failure` at some point and this one reflection call site was never updated),
not an intentional design.

**Practical effect:** any of the ~32 `throw new InvalidOperationException(...)`/`ArgumentException`
sites in the Application layer (list below) that fires during a *query* handling — the one case
this handler is even scoped to — still produces an uncontrolled, generically-shaped 500 instead
of a proper `Result`-shaped 4xx. Two are real, user-triggerable business rules, not just
defensive assertions:
- `Identity.Domain/Entities/Admin.cs:187` and `Identity.Domain/Entities/User.cs:88` —
  `EnableTwoFactor()` throws `InvalidOperationException("Two-factor authentication is already
  enabled.")`. Currently **not live** — its one caller,
  `Identity.Application/Commands/Auth/Enable2FACommandHandler.cs:51-56`, already pre-checks
  `admin.IsTwoFactorEnabled` and returns a proper `Error.Conflict(...)` Result before ever
  calling `EnableTwoFactor()`, so the throw is defensive-only today. Fragile: any *new* caller
  of `EnableTwoFactor()`/`EnableTwoFactor()`-equivalent that skips this pre-check would hit the
  bug live.
- `Entitlements.Application/Services/OnboardingRecommendationScorer.cs:40` — `throw new
  ArgumentException("At least one edition is required to score.", nameof(input))` if
  `input.Editions.Count == 0`. Not traced end-to-end to its caller in this pass.
- The remaining ~29 sites are all `throw new InvalidOperationException(...)` in `*MappingRule.cs`
  files (one per module: Analytics, CustomFields, Entitlements, FacilityOperations×2, Hrms×6,
  Identity, Integrations, Media, OrganizationCore×5, PartyKernel×6, ResourceSchedulingBooking,
  WorkManagement), all an "unrecognized destination type" fallback in a hand-rolled
  entity-to-DTO mapper (e.g. `PartyKernel.Application/Mapping/PartyMappingRule.cs:61-62`) — a
  programming-invariant guard, not reachable by ordinary user input. Low individual risk, but a
  repeated pattern worth being aware of.

#### B2 (P1). No consistent Result→HTTP translation layer; controllers hand-roll 4+ different response shapes

A shared, well-designed helper exists — `Core.Application/Common/ErrorResponse.cs:43-58`:

```csharp
public static ErrorResponse FromError(Error error) =>
    new(GetStatusCode(error.Type), error.Code, error.Message);

private static int GetStatusCode(ErrorType type) =>
    type switch
    {
        ErrorType.Validation => 422,
        ErrorType.NotFound => 404,
        ErrorType.Conflict => 409,
        ErrorType.Unauthorized => 401,
        ErrorType.Forbidden => 403,
        _ => 500,
    };
```

But only **6** controller files call `ErrorResponse.FromError(...)` (e.g.
`Identity/UsersController.cs:49`, `Auth/AdminAuthController.cs:367-368`,
`Auth/UserAuthController.cs:111-112`, `Customization/ThemesController.cs:136,191,245,293`).
**51** controller files instead hand-roll their own inline `result.Error.Type switch { ... }`,
and sampling them shows the response body shape is not consistent:

| Shape | Example | Count (approx.) |
|---|---|---|
| `new { error = result.Error.Message }` | `PartyKernel/PartiesController.cs:91`, and ~45 more controllers | dominant, ad-hoc |
| `new { message = result.Error.Message }` | `System/WorkspacesController.cs:103,154,182` | different key name — real drift from the `{error}` majority |
| `ErrorResponse.FromError(result.Error)` | `Identity/UsersController.cs:49` | the "intended" shape, rare |
| raw `Error` record body | `Entitlements/LeadsController.cs:259`: `_ => BadRequest(result.Error)` | serializes as `{code, message, type}` — a 4th distinct shape |
| bare `Forbid()`, no body | `Entitlements/UserSubscriptionsController.cs:352`: `ErrorType.Forbidden => Forbid()` | no error detail at all |

A client (or a developer writing frontend error-parsing code) branching on `.error` vs
`.message` vs `.errorCode` will get inconsistent results depending purely on which endpoint was
hit. `api.service.ts`'s `extractErrorMessage` (frontend) happens to read both `.message` and
`.error`, which masks most of this from end users today (see Frontend F5 below) — but it is
still a real inconsistency at the API contract level, and the raw-`Error`-body and bare-`Forbid()`
cases are not covered by that frontend fallback chain in the same way.

**Additional drift — `ErrorType.Validation` status code**: only **one** hand-rolled controller
switch explicitly handles it (`Identity/UserGroupsController.cs:442`, mapping it to 400 via
`BadRequestObjectResult`). Everywhere else among the 51 controllers, `ErrorType.Validation`
error results fall through the default arm to `BadRequest` (400) — e.g. every default arm
sampled (`PartyKernel/PartiesController.cs:92`, `Entitlements/StripeConnectController.cs:124`,
`OrganizationCore/BranchesController.cs:*`, etc.) is `_ => BadRequest(...)`. But
`ErrorResponse.FromError`'s own mapping (used by the 6 "correct" controllers) sends
`ErrorType.Validation` as **422**. Same `ErrorType`, two different status codes depending on
which controller handled the request — a real contract inconsistency for any frontend logic
that branches on status code (e.g. "422 → show field-level errors" vs "400 → generic toast").

(For completeness: `GlobalExceptionMiddleware` also has a dedicated arm for FluentValidation's
`ValidationException`, but it is dead code in this codebase — `ValidationBehavior.cs` intercepts
FluentValidation failures earlier and converts them to `Result.Failure(Error.Validation(...))`
before an exception is ever thrown; `grep -rn "ValidateAndThrow\|throw new ValidationException"
src` returns zero matches repo-wide.)

#### B3 (P2). `DomainExceptionHandler`/`ExceptionMetricsAction` are query-only by generic constraint

Both `Core.Application/Behaviors/DomainExceptionHandler.cs:29` and
`Core.Application/Behaviors/ExceptionMetricsAction.cs:21` declare `where TRequest :
IQuery<TResponse>`. Registered as open generics in
`Core.Application/DependencyInjection.cs:82-86`. Since command request types never satisfy
`IQuery<TResponse>`, the DI container cannot construct a closed instance for any command, so
**commands get neither exception-to-Result conversion (moot given B1) nor exception-specific
OpenTelemetry counters/structured logging** through this pipeline layer — only
`GlobalExceptionMiddleware`'s generic `LogError` at the HTTP layer. This was already flagged at
the module level in the Stage 3 audit wave (`FacilityOperations`/`Entitlements` docs: "root
cause: `DomainExceptionHandler` is generic-constrained to `IQuery<T>` only, never runs for
commands, of any exception type — an architectural gap wider than this one module") — this pass
confirms it repo-wide and adds the previously-unrecorded B1 (the handler doesn't even work for
the queries it's scoped to) and the `ExceptionMetricsAction` observability-parity gap.

#### B4. Global exception middleware — confirmed correctly positioned, no prod/dev leak (PASS)

`Host/API/Middleware/GlobalExceptionMiddleware.cs:53-86` branches the response body on
`_env.IsDevelopment()`:

```csharp
_ => new ErrorResponse(
    (int)HttpStatusCode.InternalServerError,
    Core.Application.Localization.ErrorCodes.InternalError,
    _env.IsDevelopment() ? exception.Message : "An internal error occurred.",
    _env.IsDevelopment() ? new[] { exception.StackTrace ?? "" } : null
),
```

Registered 2nd in the whole HTTP pipeline (`Host/API/Extensions/MiddlewarePipeline.cs:56`, right
after `UseForwardedHeadersConfiguration()`), explicitly commented `"ALL environments (prevents
stack trace leakage)"` — it wraps every downstream middleware and all controllers. Confirmed no
competing `UseDeveloperExceptionPage()`/`UseExceptionHandler()` registration exists anywhere
(`grep -rn "UseDeveloperExceptionPage\|UseExceptionHandler" src` — zero matches), and no
appsettings-driven `DetailedErrors`/`IncludeExceptionDetails` flag exists that could override
this at config level — the `IsDevelopment()` check is the sole gate. `appsettings.Production.json`
exists as the production config surface. **This is a clean, well-built safety net; no P0/P1
finding here.** (Historical corroboration, not a live bug: `Host/API/Logs/log-20260710_001.txt`
and `log-20260709.txt` contain a real captured `FormatException` from
`GetApiKeyByIdQuery`/`IdEncryptionService.FromUrlSafeBase64` hitting this exact generic-500 path
— but the current source at `Integrations.Application/Queries/GetApiKeyByIdQuery.cs:26` already
uses `TryDecrypt`, so this was fixed before this session and the logs are stale evidence from
before that fix, not a current gap. Included only as confirmation the middleware's generic-500
path is real and has actually fired.)

### Frontend

#### F1 (P1). `operationError(...)` — the literal F-78/F-98/F-99 bug class — is fully clean

All 17 call sites, verified by reading each in context:

```
core/crud/hooks/useGenericMutations.ts:64,81,118,122     (F-78's fixed file — intact)
core/hooks/use-crud-view-model.ts:201,214,233,263,291    (dead code, see F-drop-in note below)
core/hooks/use-enhanced-delete.ts:60
core/hooks/use-generic-crud-viewmodel.ts:178,189,200     (dead code)
modules/admin/identity/oauth-apps/.../useOAuthConsentViewModel.ts:157
modules/shared/auth/core/.../useAuthLogin.ts:108          (F-99's fixed file — intact)
modules/shared/auth/core/.../useAuthLogout.ts:50          (F-99's fixed file — intact)
modules/shared/profile/core/.../useForceChangePasswordViewModel.ts:95  (F-99's fixed file — intact)
```

Every call passes 3 arguments with a real error message in the 3rd slot (e.g.
`operationError("Create", undefined, error.message || t("common.messages.createFailed"))`).
F-98's optimistic-delete fix in `useGenericMutations.ts:113-120` is also confirmed intact — the
`onError` branch reads `(_ as Error)?.message` rather than discarding it.

Note: `use-crud-view-model.ts` and `use-generic-crud-viewmodel.ts` (both structurally correct)
are **dead code** — `use-crud-view-model.ts` has exactly one consumer
(`use-generic-crud-viewmodel.ts`), which itself has **zero** consumers anywhere in `src/`
(confirmed via `grep -rl`). Do not confuse this pair with the live, 41-consumer
`core/crud/hooks/useCrudViewModel.ts` (different directory, similar name — see F2).

#### F2 (P1, live). `useEnhancedDelete` discards the real error on delete failure — same bug class as F-78/98/99, different mechanism

`core/hooks/use-enhanced-delete.ts:54-63`:

```ts
} catch (error) {
  // Show error toast
  const errorMsg =
    deleteOptions.errorMessage ||
    `Failed to delete ${deleteOptions.itemType?.toLowerCase() || "item"}`;

  operationError("Delete", deleteOptions.itemName, errorMsg);

  // Call error callback
  deleteOptions.onError?.(error);
}
```

The caught `error` (the real thrown exception, carrying the real backend rejection reason via
`api.service.ts`'s `extractErrorMessage`) is **never read for its `.message`** — `errorMsg` is
built purely from a caller-supplied static override (`deleteOptions.errorMessage`) or a
hardcoded fallback string. `error` is only forwarded to `deleteOptions.onError`, if the caller
supplied one.

This hook is consumed by the shared `core/crud/components/generic-crud-view.tsx` (`useEnhancedDelete`
imported at line 29, instantiated at line 369), which is used by **43** list views repo-wide
(`grep -rl "<GenericCrudView" src | wc -l`), of which **31** wire a `deleteService`. Of those 31,
exactly **zero** ever set `deleteOptions.errorMessage` (`grep -rn "errorMessage:" src` — every
hit is an unrelated DTO field of the same name, e.g. webhook/email/audit-log models) and none of
the 4 `confirmDelete(...)` call sites in `generic-crud-view.tsx:381-482` pass an `onError`
callback either. The 31 split into two groups with different observable severity:

**Group B — real error fully discarded (7 views, confirmed by reading each `deleteService`):**

| View | `deleteService` definition |
|---|---|
| `modules/admin/identity/admin/.../AdminsView.tsx` | `useAdminsViewModel.ts:152-154`: `async (id) => { await adminRepository.delete(id); }` |
| `modules/admin/identity/user-groups/.../UserGroupsView.tsx` | `useUserGroupsViewModel.ts:273-275`: `async (id) => { await repo.delete(id); }` |
| `modules/admin/integrations/apikeys/.../ApiKeysView.tsx` | `useApiKeysViewModel.ts:207-209`: `async (id) => { await apiKeyRepository.revoke(id); }` |
| `modules/admin/integrations/webhooks/.../WebhooksView.tsx` | `useWebhooksViewModel.ts:191-193`: `async (id) => { await webhookRepository.remove(id); }` |
| `modules/admin/customization/branding/.../ThemeManagementView.tsx` | `useThemeManagementViewModel.ts:163-...`: raw repository call |
| `modules/billing/entitlements/tenant-plans/.../TenantFeatureDefinitionsView.tsx` | inline `async (id) => {...}` raw call, `TenantFeatureDefinitionsView.tsx:67` |
| `modules/admin/identity/tenants/.../TenantUserGroupsTab.tsx` | `vm.deleteService` → `useTenantUserGroupsViewModel.ts:180` → `configBase.deleteService` (not traced to its ultimate origin in this pass, but follows the identical raw-call convention as the other 6) |

For every one of these, a delete failure — regardless of real cause (permission denied,
protected-entity business rule, FK conflict, network error) — shows **only** the generic
`"Failed to delete {itemType}"` string. `AdminsView` is the sharpest example: the backend's
`DeleteAdmin` (`Host/API/Controllers/Identity/AdminsController.cs:375-390`) returns a specific,
localized `Error.Forbidden`/`Error.Conflict`-shaped reason for "cannot delete this admin" (e.g.
protected/super-admin), and the frontend throws that specific reason away.

**Group B is the direct, confirmed-live answer to "verify no further instances of the F-78/98/99
bug class remain" — this is a further instance, in a different helper.**

**Group A — real error shown, but alongside a redundant duplicate (24 views: all 7 Hrms entity
list views, all 7+ PartyKernel entity list views, CustomFields, Editions, EditionCategories,
TenantPlans, OnboardingQuestionsCatalog, RecommendationRulesCatalog, Facility, VenueProfile,
WorkItem)** wire `deleteService: (id) => vm.deleteItem(id)`, where `vm` comes from the live,
41-consumer `core/crud/hooks/useCrudViewModel.ts:158-160` (`deleteItem: mutations.remove`, from
`useGenericMutations`). `useGenericMutations`'s own `onError` (F1's already-fixed, correctly-shaped
call) fires **first** and shows the real error — then, because the awaited `deleteService(id)`
call still rejects (TanStack Query's `mutateAsync` re-throws), `useEnhancedDelete`'s catch
**also** fires and shows its generic message right after. Net effect: two toasts per delete
failure, one correct and one misleading/redundant (and almost certainly two success toasts on
the happy path, by the same mechanism — not independently confirmed in this pass). Filed as
Verdict #4 (P2) — a UX-consistency defect, not information loss, since the real message is shown
somewhere.

Confirmed this affects Hrms directly: `modules/hrms/hrms/staff-member/.../StaffMemberListView.tsx:200,227`
wires `deleteService: (id) => vm.deleteItem(id)` into `<GenericCrudView>` — i.e. even though
`useStaffMemberViewModel.ts` itself is correctly built on `useCrudViewModel`, the actual row-delete
UX a user experiences goes through this doubled/inconsistent path, not a clean single toast.

#### F3 (P2, live). Blanket 403 → hard page redirect, no distinction from scoped business-rule rejections

`core/services/api.service.ts:298-326`:

```ts
if (error.response?.status === 403) {
  const data = error.response.data as { error?: string; message?: string };
  if (data.error === "TENANT_CONTEXT_FORBIDDEN") { /* handled separately, clears context */ }

  // Case 2: Regular permission denied — navigate to /not-authorized
  appLogger.warn("Permission denied (403) — redirecting to /not-authorized");
  if (typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/not-authorized") &&
      !window.location.pathname.startsWith("/login")) {
    window.location.href = "/not-authorized";
  }
  return Promise.reject(new Error(data.message || "You do not have permission to perform this action"));
}
```

This fires for **every** 403 app-wide, unconditionally, via a full `window.location.href` hard
navigation — there is no way for a calling viewmodel's own try/catch or `onError` to intercept
it first and show an inline toast instead; navigation is already underway by the time
`Promise.reject` runs. The backend does not reserve `ErrorType.Forbidden`/403 for
route/page-level access control only — it is also used for scoped, single-action business rules,
confirmed via `Host/API/Controllers/Identity/AdminsController.cs:382-389` (`DeleteAdmin`) and
`:407-414` (`SetAdminActive`), both mapping `ErrorType.Forbidden => StatusCode(403, ...)` for
what are ordinary row-level actions inside the already-authorized Admins list page (e.g.
attempting to delete/deactivate a protected admin). A user clicking Delete on one row and hitting
this business rule would be redirected off the entire Admins page to `/not-authorized`, rather
than shown an inline "cannot delete this admin" message — worse UX than F2's generic-toast gap,
and inconsistent with how every other `ErrorType` (400/404/409/422/500) is surfaced (those all
flow back through `Promise.reject` into the calling code's own toast logic without a forced
navigation).

#### F4 (P2, live). Error-handling strings are not localized, in an otherwise fully-i18n'd codebase

`core/hooks/use-enhanced-toast.ts` — zero `t()`/`useI18n` usage in the entire file (confirmed via
grep). The shared helper every CRUD mutation across the app depends on hardcodes its own
scaffolding text:

```ts
// use-enhanced-toast.ts:234,237
title: `${operation} Failed`,
description: error || (itemName ? `Failed to ${operation.toLowerCase()} ${itemName}.` : `Operation failed.`),
```

And every one of the 17 call sites (F1's list) hardcodes the `operation` label itself in
English — `"Create"`, `"Update"`, `"Delete"`, `"Load"`, `"Login"`, `"Logout"`, `"Approve"`,
`"Change password"` — never `t(...)`. For an Arabic-locale user, the toast **title** ("Create
Failed", "Delete Successful", etc.) is always English even when the description underneath it is
correctly localized via `t("common.messages.createFailed")` etc.

Separately, `core/services/api.service.ts:379-385` (`extractErrorMessage`, the single shared
axios interceptor used by effectively all API calls) hardcodes:

```ts
if (error.code === "ECONNABORTED") return "Request timeout";
if (error.code === "ERR_NETWORK") return "Network error - please check your connection";
return error.message || "Unknown error";
```

These three strings become `error.message` for every timeout/connectivity/unknown failure
app-wide, and are never localized — no downstream call site, however correctly it threads
`error.message` into a toast, can produce an Arabic message for these specific failure classes,
because the string is already fixed in English before it leaves the interceptor. This is a
narrower, more precisely-scoped version of what a general i18n audit would find broadly; flagged
here specifically because it lives in the error-handling code path this task targets.

#### F5. `api.service.ts` partially mitigates backend B2's shape drift (positive finding)

`extractErrorMessage` (`api.service.ts:374-385`) reads `data.message || data.error || "HTTP
{status}"` from the backend response body — this happens to correctly extract the real message
from both of the two dominant backend shapes found in B2 (`{error: ...}` and `{message: ...}`),
and also from the `ErrorResponse` shape (`.message` field) and the raw `Error` record shape
(`.message` field, since the C# record's `Message` property serializes to JSON `"message"`). It
does **not** recover anything from the bare-`Forbid()`-with-no-body case
(`UserSubscriptionsController.cs:352`) — that falls to the `` `HTTP ${status}` `` fallback, which
is at least not silently empty. Net: backend B2 is real API-contract drift, but its frontend
impact is smaller than it would otherwise be, thanks to this defensive read.

#### F6 (P3, unreachable). Billing dashboard PDF download silently fails — dead code

`modules/billing/entitlements/billing/src/presentation/viewmodels/useBillingDashboardViewModel.ts:23-37`:

```ts
const downloadInvoicePdf = async (invoiceId: string, invoiceNumber: string) => {
  try {
    const blob = await billingRepository.downloadInvoicePdf(invoiceId);
    /* ...trigger browser download... */
  } catch (error) {
    appLogger.error("Failed to download invoice PDF:", error);
  }
};
```

On failure, this shows **nothing** to the user — no toast, no state change, the button just
appears to do nothing. Confirmed **not currently reachable**: the sole consumer,
`BillingDashboardView.tsx:231`, destructures only `{ dashboard, isLoading, isError, refetch }`
from the hook — `downloadInvoicePdf` is returned but never called anywhere in the view. The
properly-built, live sibling implementing the same feature —
`useInvoiceViewModel.ts:45-89` (`handleDownloadPdf`) — correctly shows a processing toast, a
success toast, and (via `DownloadInterceptedError`) a specific message when a download manager
intercepts the file; only the dashboard's unused duplicate is broken. Recorded as a landmine, not
a live bug.

#### F7 (P3, unreachable). `useTreeViewModel` discards mutation errors — dead code

`core/hooks/use-tree-view-model.ts:225-233,251-259,274-279` — all three of its own Create/Update/
Delete `useMutation`s ignore the error argument entirely (`onError: () => { toast({title:
t("toast.createError"), variant: "destructive"}); }`) rather than surfacing `error.message`.
Confirmed **zero live `.tsx` consumers** anywhere in `src/` — the only reference is a doc comment
in `TenantTreeService.ts:5`, which itself also has zero consumers. Recorded for completeness, not
a live bug.

#### F8 (P3, live, low-impact). Search/typeahead failures resolve to silent empty results

`modules/admin/identity/admin/src/presentation/viewmodels/useAdminTransferViewModel.ts:26-29,60-63` —
tenant/role search handlers `catch` and `appLogger.error(...)` then `return []`, giving the user
an indistinguishable "no matches" vs. "search backend failed" empty dropdown. Common,
lower-stakes pattern (typeahead, not a form submission); not deeply traced beyond this one file
given the narrow blast radius, but likely repeats in other autocomplete-style search handlers.

#### Spot-check: billing / marketplace / hrms mutation-failure consistency (task item 4)

- **Billing**: mixed. `useInvoiceViewModel.handleDownloadPdf` (live) is fully correct
  (processing/success/error toasts, localized, real message). `useBillingDashboardViewModel.downloadInvoicePdf`
  (dead) is fully silent (F6). Edition/EditionCategories/TenantPlans/TenantFeatureDefinitions
  list views inherit F2's Group A/B split depending on which `deleteService` pattern each uses
  (TenantFeatureDefinitionsView is Group B — real error discarded; Editions/EditionCategories/
  TenantPlans are Group A — real error shown + redundant duplicate).
- **Marketplace**: healthy. `useAppListingsViewModel.ts:85-127` and siblings use a direct,
  consistent `useMutation({ onError: (err: Error) => showError({title: t("common.error"),
  description: err.message}) })` pattern for publish/unpublish/toggleFeatured/delete — the real
  backend message is always threaded through. Marketplace viewmodels do not use `GenericCrudView`
  for these actions, so F2/F3/F4 mostly don't apply here (still subject to F4's `api.service.ts`
  timeout/network-string gap for those specific failure classes).
- **Hrms**: `useStaffMemberViewModel.ts` and its 6 siblings are correctly built on the live
  `useCrudViewModel`/`useGenericMutations` stack (Create/Update paths are clean) — but every
  Hrms list view's row-Delete action is wired through `GenericCrudView`'s `deleteService: (id) =>
  vm.deleteItem(id)`, i.e. **Group A** (F2) — real error shown, but always immediately followed
  by a confusing generic duplicate toast on failure.

**Conclusion for task item 4**: network/mutation failures do **not** get surfaced consistently
across pages. The spread ranges from "correct, single, localized toast" (Marketplace) to
"correct message plus a confusing redundant generic one" (Hrms, most of PartyKernel/Billing) to
"generic message only, real reason fully discarded" (Admins, User Groups, API Keys, Webhooks,
Theme Management) to "silent, no feedback at all" (billing dashboard PDF download — dead code
today) to "abrupt full-page redirect with no inline explanation" (any 403, including scoped
business-rule rejections).

---

## (c) Verdict

**NOT-YET-PASS.**

The specific, narrow question this task opened with — "verify no further instances of the
F-78/F-98/F-99 argument-shape bug remain" — is a clean **PASS**: all 17 `operationError(...)`
call sites are correctly shaped, and the 3 previously-fixed files show no regression.

The broader systemic pass requested alongside it (backend Result/Error consistency + frontend
error surfacing generally) found real, live, previously-unrecorded gaps that block a full PASS
for this cross-cutting dimension. None reach the P0 bar defined in this repo's governance
(no cross-tenant access, auth bypass, secret exposure, or data corruption was found or implied
by any finding here) — this is an error-handling **consistency and UX** sweep, not a new security
hole, and no dependent work needs to stop for it. Numbered blocking findings for a future fix
work package, in priority order:

1. **(Verdict #2, backend)** Fix or remove `DomainExceptionHandler`'s dead `Fail(string)`
   reflection call (`Core.Application/Behaviors/DomainExceptionHandler.cs:80-83`) — either
   correct it to call the real `Result.Failure(Error)`/`Result<T>.Failure(Error)` API (matching
   `ValidationBehavior.cs`'s `nameof()`-based pattern so it can't silently drift again), or
   remove the handler if it's decided the generic-500 fallback is acceptable for domain
   exceptions and make that explicit.
2. **(Verdict #1, frontend)** Fix `use-enhanced-delete.ts`'s `executeDelete` to read the real
   caught error's message (mirroring `useGenericMutations.ts`'s own `onError` pattern) instead of
   only ever using `deleteOptions.errorMessage`/a hardcoded fallback — this alone fixes Group B's
   7 confirmed views and, combined with #3, removes Group A's redundant double-toast.
3. **(Verdict #3, backend)** Decide and enforce one Result→HTTP translation convention
   (`ErrorResponse.FromError(...)` already exists and is the closest to a de-facto standard) and
   migrate the 51 hand-rolled controller switches onto it, closing both the body-shape drift
   (`{error}` vs `{message}` vs raw `Error` vs no body) and the `ErrorType.Validation` 400-vs-422
   status-code drift.
4. **(Verdict #4/#5, frontend)** Reconcile `GenericCrudView`'s delete flow with the underlying
   viewmodel's own mutation error handling so a failure produces exactly one toast, and scope the
   403 blanket-redirect in `api.service.ts` to route/page-level authorization failures only,
   leaving scoped action-level `ErrorType.Forbidden` results (like `AdminsController.DeleteAdmin`)
   to flow back to the calling component's own error handling instead of hijacking navigation.
5. **(Verdict #6, frontend)** Localize `use-enhanced-toast.ts`'s own templates and every call
   site's `operation` label, and localize `api.service.ts`'s timeout/network/unknown-error
   fallback strings.

Findings #7–#12 (query-only exception pipeline parity, dead-code silent failures, search-typeahead
silent-empty-results, the `FormatException`/`CryptographicException` allowlist gap, and the
proliferation of parallel CRUD-mutation implementations) are recorded for the same work package
but are not blocking on their own.
