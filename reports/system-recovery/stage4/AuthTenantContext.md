# Stage 4 — Horizontal Cross-Cutting Pass: Auth & Tenant-Context Propagation

**Date:** 2026-08-04
**Scope:** SCRIPE-Backend (`scaling/wave2`), `src/Host/API/Controllers/**` (118 controllers, ~784-788
actions) + `src/Core/**` authorization/tenant-context infrastructure + `src/Host/API/Extensions`
middleware pipeline + `reports/system-recovery/tools/*.mjs` guard scripts.

**Method:** Read-only. Built a Python static-analysis pass over all 118 controller files to extract
every class-level and method-level `[Authorize]`/`[AllowAnonymous]`/`[PermissionRequired]`/etc.
attribute and compute effective per-action protection (script + generated JSON preserved at
`C:\Users\SEIFMO~1\AppData\Local\Temp\claude\D--01-PROJECTS-SCRIPE\c15c88b3-473a-45ad-9466-0621f7aba42b\scratchpad\{audit_controllers.py,controller_audit.json,analyze_bare_authorize.py}`,
not part of the repo). Cross-checked every flagged action by reading the actual source file in full
— 20+ controller/handler files read end-to-end, including every "unprotected" and "bare-authenticated"
result the script produced. Cross-checked the existing `reports/system-recovery/tools/generate-manifests.mjs`
output (`reports/system-recovery/manifests/backend-api-routes.json`) as a second, independently-built
data source. This is a HORIZONTAL pass across all 16 modules + Host; it does not repeat Stage 3's
per-module 7-dimension audits (`reports/system-recovery/modules/*.md`), which already covered
tenant-isolation as one of their seven dimensions per module. Two Stage-3 findings are cross-referenced
below because they are direct, load-bearing evidence for this pass's own scope items — both are
clearly marked as *not* new findings of this pass.

---

## (a) Verdict table

| # | Finding | CLAUDE.md §10 class | Status |
|---|---|---|---|
| — | `AdminsController.ChangePassword` IDOR (any admin could target any other admin's `{id}`) | Would be **P0** (permission bypass) | **ALREADY FIXED**, independently re-verified against current source this session. Not a live finding — see §0. |
| — | Marketplace + Plugins permission-provider DI registration commented out, permission system inert for both modules | Would be **P0-adjacent** (permission system silently neutralized) | **Already tracked** by Stage 3 (`modules/Marketplace.md`, `modules/Plugins.md`), still open, NOT fixed. Cited here only as corroborating evidence for this pass's own items 2 and 5 — not counted as a new finding of this pass. |
| F-H1 | No automated guard enforces "every controller action carries an auth attribute or is on a reasoned allowlist" | **P1** (process/systemic gap) | NEW — open |
| F-H2 | `AccountSetupController.ResendSetupEmail` — bare `[Authorize]`, not permission/role-scoped, contradicts its own doc comment | **P1** (Important — under-permissioned mutation) | NEW — open |
| F-H3 | `UserAuthController`'s 7 self-service actions use bare `[Authorize]` where the parallel `AdminAuthController` actions use `[AdminOnly]` | **P2** (Minor — confirmed non-exploitable) | NEW — open |
| F-H4 | `AuditController.GetHubSummary` skips the `audit.view` permission its 3 sibling actions enforce | **P2** (Minor — stays tenant-scoped) | NEW — open |
| F-H5 | Two co-existing "intentionally anonymous" conventions, no `FallbackPolicy` safety net | **P2** (Minor — architecture/process) | NEW — open |
| F-H6 | `AdminAuthController` + `UserAuthController` read identity via raw claims instead of `ICurrentUser` | **P2** (Minor — consistency/maintenance risk) | NEW — open |
| F-H7 | `AdminsController`'s 3 self-service actions use raw claims despite `ICurrentUser` already injected in the same file | **P3** (cosmetic) | NEW — open |

**No live P0 was found by this pass.** See §0 for why the one candidate (`AdminsController.ChangePassword`)
is not counted.

---

## 0. Correction to Stage 3 tracking: `AdminsController.ChangePassword` is already fixed

`reports/system-recovery/modules/Identity.md` (§2.2, line 48, and its top-of-file punch list, line 145)
currently reads:

> **CRITICAL — NEW FINDING — `AdminsController.ChangePassword` has no `[PermissionRequired]` and the
> handler never checks `id == currentUser.Id`, despite the doc comment claiming self-service
> semantics.**

Because this is squarely inside this pass's scope (endpoint auth coverage + permission-pattern
consistency), I independently re-read both files against current source rather than trusting the
citation:

- `Host/API/Controllers/Identity/AdminsController.cs:26` — class-level `[AdminOnly]` only (confirmed
  no `[PermissionRequired]` on the action itself, `AdminsController.cs:420-447`).
- `Modules/Identity/Identity.Application/Commands/Admin/ChangeAdminPasswordCommandHandler.cs:69-80` —
  the handler **does** enforce self-only access:

  ```csharp
  // SECURITY: this endpoint is "change YOUR OWN password" ... Without this check, the {id} route
  // parameter was trusted outright: any authenticated admin could target another admin's id here.
  if (id != _currentUser.Id)
  {
      return Error.Forbidden(ErrorCodes.Forbidden, _l["admin.canOnlyChangeOwnPassword"]);
  }
  ```

This fix is already on `scaling/wave2` — `git log` (checked at session start) shows
`f88d95c8 fix(identity): close SAML open redirect, role-sync escalation, and change-password IDOR`,
and the master ledger's own Stage-3-closing-summary (`SCRIPE_System_Recovery_Master_Ledger.md:2798-2801`)
lists "change-password IDOR" among "6 P0/Critical-severity findings... found and fixed in this wave."
`Identity.md`'s detailed body was never updated to strike the finding after the fix landed — a
documentation lag, not a live issue. **Recommend the ledger maintainers update `Identity.md` §2.2 and
its punch list to reflect FIXED**, consistent with CLAUDE.md §7 ("several prior-session 'FAIL'/'OPEN'
ledger rows turned out to be stale in the good direction"). No `[PermissionRequired]` was added — the
fix is the handler-level self-check, which is sufficient (the action is genuinely self-service; a
`[PermissionRequired]` would be the wrong fix here since there's no legitimate "change someone else's
password with a permission" use case on *this* endpoint — that already exists separately as
`ResetPassword` / `admins.reset_password`, correctly permission-gated at `AdminsController.cs:452-453`).

---

## 1. Endpoint auth-attribute coverage (scope item 1)

118 controllers, ~784-788 actions enumerated. Every `[AllowAnonymous]` action (71 total, explicit or
class-level) and every action the static-analysis pass could not match to *any* auth attribute
(12 candidates) was individually read in source. Full breakdown:

### 1.1 Explicit `[AllowAnonymous]` — 71 actions, all judged justified

Categories, with representative evidence:

- **Pre-authentication flows** (login, register, refresh, password reset, OTP, email/phone
  verification) — `Auth/AdminAuthController.cs:38,64,89,107,233,515,557,576`,
  `Auth/UserAuthController.cs:38,62,90,122,139,156,194,232,270,289,384`,
  `Auth/MagicLinkController.cs:38,58`, `Auth/PhoneOtpLoginController.cs:37,56`,
  `Auth/PasskeyController.cs:96,119` (authentication-only; registration correctly stays `[Authorize]`),
  `Auth/QrLoginController.cs:38,59`, `Auth/AccountSetupController.cs:38,57`. Necessarily anonymous —
  there is no session yet.
- **SSO/OIDC/SAML bridge/client endpoints** — `Auth/OidcClientController.cs:38,56,74,99,169`,
  `Auth/SamlClientController.cs:54,90,206`, `Auth/SamlServerController.cs:113` (metadata only).
  Standard IdP/SP protocol surface.
- **Self-service tenant signup** (pre-account, by definition unauthenticated) —
  `Auth/SelfServiceSignupController.cs` (12 actions, lines 79-468).
- **Internal service-to-service** — always paired with `[InternalServiceOnly]`, never bare —
  `Identity/PermissionsController.cs:129,142,155,165,175,185,195` (6 actions),
  `Entitlements/FeaturesController.cs:220,230,240` (3 actions). `[InternalServiceOnly]` is a real,
  independently-enforced HMAC-signed constant-time-compare + anti-replay MVC filter
  (`Core.Infrastructure.Security.InternalServiceOnlyFilter`, registered globally in
  `ServiceExtensions.cs:48`) — already verified in depth by Stage 3
  (`modules/Entitlements.md:244`); re-confirmed by reading `PermissionsController.cs` in full this
  session. Not a weaker mechanism — a deliberately different one for a different trust boundary
  (machine caller, not end-user), correctly never used as a substitute for end-user auth anywhere.
- **Tenant-domain resolution / public storefront / public platform stats** —
  `Customization/CustomizationController.cs:56`, `Entitlements/PublicStorefrontController.cs:53`,
  `System/PublicPlatformStatsController.cs:37`, `Entitlements/OnboardingController.cs:54,86,114,157`
  (pre-account onboarding wizard). Read-only, non-sensitive by design.
- **Plugin token exchange** — `Plugins/PluginAuthController.cs:21,36` — the plugin's own API key
  *is* the credential, verified inside `ExchangePluginTokenCommandHandler`; same shape as an OAuth
  token endpoint. `ExchangePluginTokenCommand` is in `FeatureGatePolicyRegistry.PublicAuthBootstrapCommands`
  (`Core.Application.Common/FeatureGatePolicyRegistry.cs:25`), confirming this is a recognized,
  intentional category.
- **Signed-session media download** — `Media/DownloadsController.cs:144` — session-token-scoped,
  not identity-scoped by design (already covered by Stage 3, `modules/Media.md`).

### 1.2 The 12 actions the static-analysis pass could not match to an attribute — all resolved

| Action | Resolution |
|---|---|
| `AccountSetupController.ResendSetupEmail` (`:87`) | **Parser false-negative** — has `[Authorize]` with a trailing inline comment (`// Require auth for resend`) that broke the line-anchored regex. Real attribute is bare `[Authorize]` — see finding **F-H2** below, this is where it comes from. |
| `OidcLoginController.Login`/`Logout` (`:45,120`) | Legitimate — OIDC login-bridge; manually checks its own refresh-token cookie since there is no session yet by definition. |
| `OidcServerController.Authorize`/`Exchange` (`:69,220`) | Legitimate — OpenIddict `/connect/authorize` and `/connect/token` endpoints, following the official OpenIddict "Velusia" sample pattern per the file's own doc comment; both authenticate via the separate `OidcSession` cookie scheme internally, not the primary JWT bearer scheme. |
| `SamlServerController.SingleSignOnService` (`:44`) | Legitimate — SAML IdP SSO endpoint; manually checks `User.Identity.IsAuthenticated` and redirects to login if not, since it must serve both the pre-auth redirect and post-auth assertion-generation cases from one route (mandated by the SAML protocol). |
| `PaymobWebhooksController.HandleWebhook` (`:44`), `PayPalWebhooksController.HandleWebhook` (`:44`), `StripeWebhooksController.HandleWebhook` (`:42`), `StripeConnectWebhooksController.HandleConnectWebhook` (`:50`) | Legitimate — external payment-provider webhooks; each file carries an explicit `SECURITY:` doc comment stating "NO [Authorize] — X sends anonymous POSTs" plus HMAC/provider-API signature verification inside the handler. All 4 handlers' signature verification was already independently verified as real (not decorative) by Stage 3 (`modules/Entitlements.md:250-252`, "All 4 webhook handlers verified to perform real signature verification before any processing"). |
| `SignupCheckoutController.CreateCheckoutSession`/`GetCheckoutStatus` (`:39,62`) | Legitimate — pre-account Stripe Checkout bootstrap, gated by `[RequireSignupRuntime]` (module-availability gate, not an auth gate) rather than end-user auth, matching `SelfServiceSignupController`'s pattern. |

**Net result for item 1: zero unjustified unprotected endpoints found.** Every anonymous or
attribute-less action traces to a real, evidenced, and (mostly) explicitly-documented design reason.
The two genuinely new gaps this pass surfaced are narrower — under-*scoped* rather than
under-*authenticated* (F-H2, F-H4 below).

---

## 2. Permission-attribute pattern consistency (scope item 2)

**The attribute family is a single, closed set** — `Core.Application/Authorization/AuthorizationAttributes.cs:11-60`
defines exactly four `AuthorizeAttribute`-derived types (`PermissionRequiredAttribute`, `AdminOnlyAttribute`,
`UserOnlyAttribute`, `AuthenticatedAttribute`), all in one file. Confirmed via repo-wide grep:

- Zero occurrences of raw `[Authorize(Roles = ...)]` anywhere in `src/Host/API/Controllers`.
- Zero other classes deriving from `AuthorizeAttribute` anywhere in `src/`.

No module has rolled its own auth attribute or used a materially different ASP.NET Core mechanism for
end-user authorization. `PermissionRequiredAttribute` policies are resolved dynamically by
`DynamicPermissionPolicyProvider.cs:27-60` (registered `AddSingleton<IAuthorizationPolicyProvider,
DynamicPermissionPolicyProvider>` at `Core.Infrastructure/DependencyInjection.cs:214`) and enforced by
`PermissionAuthorizationHandler.cs:25-72` (registered `AddScoped<IAuthorizationHandler,
PermissionAuthorizationHandler>` at `Core.Infrastructure/DependencyInjection.cs:215`) — a single
resolution/enforcement path for every module.

**Rigor is not perfectly uniform, though.** The dominant, correct pattern (confirmed by reading full
files across Identity/System/Hrms/Marketplace/OrganizationCore/PartyKernel) is: class-level bare
`[Authorize]` as an "is logged in" floor + `[PermissionRequired("resource.action")]` on every mutating
(and most read) action. `System/WorkspacesController.cs:29-35` even carries a code comment documenting
a *previous* real bug of exactly this class already fixed here ("They previously carried `[Authorize]`
alone, which let any authenticated end user rename, re-colour, disable, reorder or soft-delete platform
navigation") — good evidence the team already treats "bare-Authorize-only mutation" as a real bug
pattern, which makes the two live instances below worth fixing the same way.

**F-H2 (P1) — `AccountSetupController.ResendSetupEmail`** (`Host/API/Controllers/Auth/AccountSetupController.cs:86-96`):
class has no class-level auth attribute; the action carries only bare `[Authorize]` (`:87`). The
action's own doc comment (`:81-84`) says "Requires authentication — only system admins can trigger
this," but the code enforces neither `[AdminOnly]` nor any `[PermissionRequired]` — any authenticated
principal, including an ordinary client/end-user JWT (bare `[Authorize]`'s `DefaultPolicy` is
`RequireAuthenticatedUser()` only, no `admin` claim check — confirmed via
`DynamicPermissionPolicyProvider.cs:56`), can call `POST /api/v1/account-setup/resend` with an
arbitrary `AdminId` and force-regenerate (invalidating the prior one, per the handler's own doc
comment) that admin's account-activation token/email. Impact is availability/griefing against a
target admin's onboarding, not confidentiality (the new token is emailed to the target's own address,
not returned to the caller) — hence P1, not P0. Fix shape: match `WorkspacesController`'s precedent —
either `[AdminOnly]` or a dedicated `[PermissionRequired("admins.create")]`-class permission, per the
doc comment's actual intent.

**F-H3 (P2) — `UserAuthController` vs. `AdminAuthController` attribute asymmetry.** `AdminAuthController.cs`
gates its session/2FA/external-login self-service actions with `[AdminOnly]`
(`:123,150,168,192,213,253,274,299,329,351,383,414,484`, 13 sites) — i.e., only `admin=true` JWTs.
`UserAuthController.cs` gates the *structurally identical* set of actions
(`Logout:314`, `Enable2FA:329`, `Confirm2FA:357`, `Disable2FA:404`, `GetExternalLogins:436`,
`LinkExternalAccount:466`, `UnlinkExternalAccount:534`) with bare `[Authorize]` instead of the
symmetric `[UserOnly]` — meaning an admin-type JWT can also successfully call
`POST /api/v1/auth/user/2fa/enable` etc. Independently traced the practical impact: confirmed
**not exploitable today** — `EnableUser2FACommandHandler.cs:66-91` looks the caller's extracted id up
strictly against `IUserRepository` (the Users table, a separate ID space from Admins), so an admin's
`NameIdentifier` claim returns `NotFound`, and the handler additionally re-derives
`user.Id != _currentUser.Id` before trusting the target id at all. Recorded as a real but
defense-in-depth-backed attribute-choice inconsistency, not a live bypass. Fix shape: swap
`[Authorize]` → `[UserOnly]` on the 7 sites for symmetry with `AdminAuthController` and to remove the
reliance on incidental ID-space separation as the only real control.

**F-H4 (P2) — `AuditController.GetHubSummary` skips its siblings' permission check.**
`Host/API/Controllers/System/AuditController.cs:21` (class-level bare `[Authorize]`, doc comment "All
endpoints are tenant-scoped via IDataScopeService"); `GetLogs` (`:38`), `GetLogDetail` (`:99`), and
`ExportLogs` (`:122`) all correctly add `[PermissionRequired("audit.view")]` /
`[PermissionRequired("audit.export")]`, but `GetHubSummary` (`:85-93`) has no method-level attribute at
all, falling back to the bare class-level floor. Traced the handler
(`Identity.Application/Queries/Audit/GetHubActivitySummaryQueryHandler.cs:37-38,72`): it calls
`_dataScopeService.GetAccessibleTenantIdsAsync("audit.view", ct)` internally, which — per
`DataScopeService.cs:106-125` and `GetEffectiveScopeAsync`'s priority chain (`:27-83`) — for a caller
who does **not** hold `audit.view` at all falls through every priority check to "Default: own tenant
scope" (`:76-79`), returning exactly `[_currentUser.TenantId]`. Net effect: **any authenticated
principal (admin or plain client/end-user, regardless of holding `audit.view`) can see today's/
yesterday's action counts plus the last 4 recent entity changes (event type, entity type, module,
**username**, timestamp) for their own tenant** via the Hub side-panel widget — a real, if narrow,
least-privilege/permission-parity gap. **Not cross-tenant** (correctly capped to the caller's own
tenant even without the permission) — hence P2, not P1/P0. Fix shape: add
`[PermissionRequired("audit.view")]` to `GetHubSummary` for parity with its 3 siblings, or (if the
product intent is genuinely "any tenant member may see this widget") document that explicitly the way
`WorkspacesController.cs:29-35` documents its own bare-read exception.

---

## 3. `ICurrentUser` / tenant-context access pattern consistency (scope item 3)

**`ICurrentUser` (`Core.Application/Abstractions/ICurrentUser.cs`) is the single shared abstraction**,
with exactly one implementation (`Core.Infrastructure/Services/CurrentUserService.cs`), registered once
(`AddScoped<ICurrentUser, CurrentUserService>` at `Core.Infrastructure/DependencyInjection.cs:64`).
Repo-wide grep confirms no module defines a competing "ITenantContext"/"ICurrentUserContext"-shaped
interface, and no module outside the one exception class below reads `HttpContext.User.FindFirst("tenantId")`
or an `X-Tenant-*` header directly — every tenant-scoping call site in every module's Application/
Infrastructure layer goes through `ICurrentUser.TenantId`/`EffectiveTenantId`/`ContextTenantId`. This is
strong, consistent, and matches the assignment's expectation of a single, well-used abstraction.

**The one structural exception is the Auth controllers themselves (F-H6, P2).**
`AdminAuthController.cs` and `UserAuthController.cs` — the two controllers that issue the platform's own
JWTs — do not inject `ICurrentUser` at all (constructors take only `ISender mediator`); instead they
read `User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)` raw, 11 times in
`AdminAuthController.cs` (`:130,154,172,197,218,258,279,306,389,425,493`) and 7 times in
`UserAuthController.cs` (`:335,363,410,442,477,543`) — each time to obtain "my own id" for a
self-service command parameter. Functionally this is identical to `ICurrentUser.Id`
(`CurrentUserService.cs:44-51` resolves the exact same claim), so this is **not** a security bypass —
but it means these two files structurally diverge from every other controller/handler in the codebase's
convention, and would silently not pick up any future change to `ICurrentUser.Id`'s resolution logic
(e.g. impersonation-awareness, additional validation, claim-source change). Given these are the two
most security-sensitive files in the entire Host layer (they mint the tokens everything else trusts),
this is worth closing for consistency even though it is not exploitable today.

**F-H7 (P3) — same pattern, smaller/self-contradicting instance.**
`Host/API/Controllers/Identity/AdminsController.cs` *does* inject `ICurrentUser _currentUser`
(`:33,39,45`) and correctly uses it at `:309` (`CreateForMyTenant`) — but three of its own self-service
actions bypass the already-injected field and use raw claims instead:
`UpdateMyProfile` (`:82`), `UploadAvatar` (`:108`), `RemoveAvatar` (`:131`), each repeating
`var adminId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;` immediately
after which `_currentUser.Id` would have been a one-line drop-in replacement. Purely cosmetic/
maintainability — same file, same class, same DI container, zero behavioral difference — but it is the
clearest evidence in the codebase that this inconsistency is accidental rather than a deliberate
per-context choice, which is exactly the "maintenance risk even if not currently exploitable" the
assignment asks this pass to surface.

**Legitimate non-findings, checked and ruled out:** `Identity.Infrastructure/Services/{Fido2WebAuthnService,SamlClientService,SamlServerService}.cs`
use `IHttpContextAccessor`/raw `ClaimsPrincipal` construction, but only to build SAML/WebAuthn protocol
objects (assertions, `ClaimsIdentity` for a *different* authentication scheme) — not to resolve the
current platform user's identity/tenant for authorization decisions, so these are not instances of the
same anti-pattern. `OidcServerController`/`SamlServerController`/`SamlClientController` similarly read
claims off a `principal`/`User` that belongs to the separate `OidcSession` cookie scheme or an inbound
SAML assertion, not the primary JWT bearer identity — also not the same anti-pattern; `ICurrentUser`
would not even be meaningful in that code path.

---

## 4. Global middleware/filter registration (scope item 4)

**Single source of truth, no per-module divergence possible.** There is exactly one `Program.cs`
(`Host/API/Program.cs`) and one middleware configuration entry point
(`Host/API/Extensions/MiddlewarePipeline.cs:49-256`, `ConfigureMiddlewarePipeline`), shared by every
deployment shape the codebase supports (monolith, and every microservice "server role"). Verified the
ordering directly: `app.UseAuthentication()` (`:208`) → `UseCsrfProtection()` (`:211`) →
`UseInputSanitization()` (`:214`) → `app.UseAuthorization()` (`:216`) → `MustChangePasswordMiddleware`
(`:220`) → `UseReplayProtection()` (`:223`) → `UseTenantContextValidation()` (`:226`) →
`FieldProjectionMiddleware` (`:229`) → ... → `app.MapControllers()` (`:239`) — a single call that maps
every controller in the assembly through the identical pipeline. Two global MVC filters are added once,
for all controllers, in `ServiceExtensions.cs:47-48`
(`RestrictedFieldsAuthorizationFilter`, `InternalServiceOnlyFilter`) — no controller or module opts out.

**Module isolation ("server roles") only filters *which* controllers load, never the pipeline they run
through.** `ModuleControllerFeatureProvider.cs:29-75` removes controller types from the MVC
`ControllerFeature` based on `[BelongsToModule]` + `MODULE_NAME`/`Architecture:ServerRoles:*` config —
this runs at controller-discovery time, before any request; whichever controllers remain still go
through the one shared `ConfigureMiddlewarePipeline`. Gateway server-role mode is the one case that
looks different (`GatewayConfiguration.cs`, `ModuleControllerFeatureProvider.cs:36-40`) but it is
strictly *more* restrictive, not less: `MODULE_NAME=Gateway` clears **all** controllers (`feature.Controllers.Clear()`)
and maps only a YARP reverse proxy (`app.MapReverseProxy()`), which forwards to other server-role
processes that each independently run the same full `Program.cs`/pipeline — there is no code path where
a controller action is reachable without passing through `UseAuthentication`/`UseAuthorization` first.
Confirmed via `RuntimeArchitectureTests.cs:79-171` (existing automated tests already assert the
server-role controller-filtering behavior itself, e.g. `ModuleControllerFeatureProvider_FiltersControllersByServerRole`,
`GatewayConfiguration_RegistersYarpOnlyForGatewayServerRole`).

**No FallbackPolicy is configured** — `services.AddAuthorization()` is called with no arguments
(`Identity.Infrastructure/DependencyInjection.cs:415`), and `DynamicPermissionPolicyProvider.GetFallbackPolicyAsync`
(`:65-66`) just delegates to the untouched `DefaultAuthorizationPolicyProvider`, which returns `null`
without an explicit `FallbackPolicy`. This is an architecture fact, not a defect by itself (every live
endpoint was individually verified as intentionally gated or intentionally anonymous — see §1) — but it
means the platform's "secure by default" property rests entirely on 100% correct per-action attribute
discipline, with no framework-level safety net if a future action is added without one. This directly
motivates F-H1 and F-H5 below.

---

## 5. Is there an automated guard for auth-attribute coverage? (scope item 5)

**No — this is purely manual/audit-only today (F-H1, P1).** Stage 2 built exactly this kind of guard for
a different concern (`reports/system-recovery/tools/permission-parity-guard.mjs` +
`scan-permission-parity.mjs`, with a required-fields allowlist at
`manifests/permission-parity-allowlist.json`) — but that guard checks a different thing: it fails when
a backend `[PermissionRequired("x.y")]` string has **no matching frontend TypeScript constant** (a
defense-in-depth/UX parity concern, explicitly documented as "not a security boundary check — the
backend enforces the permission regardless," `permission-parity-guard.mjs:6-11`). It says nothing about
whether an action is gated *at all*.

The raw ingredient data for an equivalent auth-coverage guard already exists, unconsumed:
`generate-manifests.mjs`'s `parseControllers()` (`:75-179`) extracts, per action, into
`manifests/backend-api-routes.json` (regenerated `2026-08-02T23:41:49Z`, 118 controllers / 784 actions
at last generation): `permission`, `allowAnonymous`, `authorize`, `adminOnly`. I grepped every
`*-guard.mjs` script in the tools directory for `allowAnonymous`/`.authorize`/`adminOnly` — **zero
matches outside `generate-manifests.mjs` itself.** No script reads these fields to assert "every route
has `authorize: true` or `allowAnonymous: true`, or is on an explicit allowlist" the way
`permission-parity-guard.mjs` does for its own concern. `RuntimeArchitectureTests.cs:24-33`
(`ApiControllers_AllHaveBelongsToModule`) is the closest existing automated check in spirit — a
reflection-based test walking every controller type — but it only asserts the module-routing attribute
is present, not any auth attribute.

**Caveat found while verifying this:** the manifest's own `authorize` field is narrower than reality —
`generate-manifests.mjs:92,169` computes it as `classAuthorize && !methodAllowAnonymous`, i.e. it only
detects **class-level** `[Authorize]` and does not recognize method-level `[Authorize]`, `[AdminOnly]`,
`[UserOnly]`, or `[Authenticated]` as auth signals at all. Cross-checking `backend-api-routes.json`
directly, 48 routes show `authorize:false, allowAnonymous:false, adminOnly:false` — e.g. every
`AdminAuthController` session/2FA/impersonation action, despite each one genuinely carrying
`[AdminOnly]` at the method level (verified by direct read, §1/§2 above). **If a guard were built
directly on this manifest as-is, it would produce ~40+ false positives** on already-correctly-gated
actions; the manifest's extraction logic would need to be widened (recognize all four attribute types,
at both class and method level) before it could drive a reliable pass/fail gate. This is a concrete,
scoped starting point for whoever picks up F-H1.

**The sharpest illustration of why attribute-presence alone (mine or an automated guard's) is
insufficient:** Stage 3 already found, and left open, that **Marketplace and Plugins have their
permission-provider DI registrations commented out** —
`Marketplace.Infrastructure/DependencyInjection.cs:97-99` (independently re-confirmed by direct read
this session):

```csharp
// services.AddSingleton<IModulePermissionProvider, MarketplacePermissionProvider>();
// services.AddSingleton<IModuleMenuProvider, MarketplaceMenuProvider>();
// services.AddSingleton<IModuleFeatureProvider, MarketplaceFeatureProvider>();
```

(`modules/Plugins.md` documents the identical pattern for Plugins.) Every `[PermissionRequired(...)]`
attribute in both modules' controllers is textually present and indistinguishable, by source-text
scanning, from a correctly-wired module — but because the permission catalog rows are never seeded for
these two modules, `PermissionAuthorizationHandler`'s cache lookup can never contain those permission
codes for any admin, so every permission-gated action in both modules currently fail-closed for
everyone (safe today per `modules/Marketplace.md:624-633`, "no caller of any role can currently be
granted any Marketplace permission... none is reachable through the live product today" — but "one
line-of-code away from being fully exploitable with zero other safety net" once uncommented, per the
master ledger). **Any auth-coverage guard — including the one recommended by F-H1 — would not catch
this class of gap**, because it is invisible in the controller source; it would need to be paired with
either an integration test that seeds a real permission and asserts an actual 200/403 outcome per
protected route, or a DI-completeness check specifically for the module-provider registration pattern.
Not counted as a new finding of this pass; cited because it is direct, load-bearing evidence for this
exact scope item.

---

## (c) Verdict: NOT YET PASS

No live P0 was found in this horizontal pass — every endpoint's auth coverage, permission-attribute
choice, `ICurrentUser` usage, and middleware-pipeline placement was traced to real, mostly-correct,
mostly-intentional design. But the concern area cannot be marked PASS while these remain open:

1. **F-H1 (P1)** — No automated guard exists for "every controller action must carry an auth attribute
   or be on a reasoned allowlist"; the ingredient data exists (`backend-api-routes.json`) but is
   unconsumed, and its own `authorize` field needs widening before it's reliable. Today this invariant
   is enforced by manual audit only (this document is itself an instance of that manual process).
2. **F-H2 (P1)** — `AccountSetupController.ResendSetupEmail` is under-permissioned relative to its own
   documented intent (`AccountSetupController.cs:81-87`).
3. **F-H3 (P2)** — `UserAuthController` vs `AdminAuthController` attribute asymmetry (7 sites,
   `UserAuthController.cs:314,329,357,404,436,466,534`).
4. **F-H4 (P2)** — `AuditController.GetHubSummary` permission-parity gap (`AuditController.cs:85-93`).
5. **F-H5 (P2)** — No single, consistent marker for "intentionally public" (explicit `[AllowAnonymous]`
   vs. implicit anonymous-by-omission on ~11 actions), with no `FallbackPolicy` net underneath either
   convention.
6. **F-H6 (P2)** — `AdminAuthController`/`UserAuthController` bypass `ICurrentUser` entirely (18 raw-claim
   read sites across the two files).
7. **F-H7 (P3)** — `AdminsController`'s 3 self-service actions bypass its own already-injected
   `ICurrentUser` (`AdminsController.cs:82,108,131`).

Also carried forward, unresolved, and directly relevant to this concern area (not this pass's findings,
tracked separately, cited for completeness per the ledger's own standing practice of recording rather
than re-deriving): the Marketplace/Plugins permission-provider DI gap (§5) and — now corrected —
`Identity.md`'s stale `AdminsController.ChangePassword` entry (§0), which the ledger maintainers should
reconcile to FIXED.
