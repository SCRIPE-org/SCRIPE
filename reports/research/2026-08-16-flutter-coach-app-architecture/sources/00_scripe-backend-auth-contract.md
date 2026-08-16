# SCRIPE Backend — Actual Auth, Tenancy, Error and Localization Contract (repo-internal primary evidence)

- URL: n/a — local repository `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` (branch `scaling/wave2`)
- Retrieved: 2026-08-16
- Type: repo-internal / primary source code
- Credibility (1-5): **5** — this is the system the app must integrate with. It is not a report
  about the contract, it *is* the contract. Outranks every external blog on integration questions.
- Recency: current working tree at time of research
- Bias: none in the "incentivised to say" sense; risk is that the code changes after this date.
  See `refresh_targets.md`.

---

## 1. Refresh tokens ROTATE and the presented token is revoked immediately

`src/Modules/Identity/Identity.Application/Commands/Auth/RefreshTokenCommandHandler.cs`:

> ```csharp
> if (token.RevokedAt.HasValue)
>     return Error.Unauthorized(ErrorCodes.SessionRevoked, _l["session.revoked"]);
>
> if (token.ExpiresAt < DateTime.UtcNow)
>     return Error.Unauthorized(ErrorCodes.SessionExpired, _l["session.expired"]);
>
> token.RevokedAt = DateTime.UtcNow;
> token.RevokedReason = "Replaced by new token";
> ```

and

> ```csharp
> string newRefreshTokenValue = _jwtService.GenerateRefreshToken();
> ...
> token.ReplacedByToken = newRefreshTokenValue;
> ```

**Consequence (decisive for the networking verdict):** a second, concurrent refresh attempt that
presents the *same* refresh token receives `401 / SESSION_REVOKED`. There is no grace window and
no idempotent replay. Therefore the classic Dio "N parallel requests all 401 → all refresh"
race is not a cosmetic issue here — it **logs the user out**.

Note also what is *absent*: presenting an already-rotated token returns an error for that call
only; the handler does **not** walk `ReplacedByToken` to revoke the descendant token family.
So the failure mode is "spurious logout", not "entire session cascade-revoked".

## 2. Token lifetimes

> ```csharp
> ExpiresAt = token.StaySignedIn ? DateTime.UtcNow.AddDays(7) : DateTime.UtcNow.AddHours(24),
> ```

> ```csharp
> return new TokenResponse(
>     AccessToken: accessToken,
>     RefreshToken: newRefreshTokenValue,
>     ExpiresAt: DateTime.UtcNow.AddHours(1),
> ```

- Access token: **1 hour**
- Refresh token: **24 hours**, or **7 days** when `StaySignedIn`

A coach opening the app after a weekend without `StaySignedIn` will be logged out. The app must
treat "refresh failed" as a normal, frequent path, not an exceptional one.

## 3. Login is a multi-step state machine, not a single call

`src/Modules/Identity/Identity.Application/DTOs/Auth/TokenResponse.cs`:

> ```csharp
> public sealed record TokenResponse(
>     string AccessToken,
>     string RefreshToken,
>     DateTime ExpiresAt,
>     bool Requires2FA = false,
>     bool StaySignedIn = false,
>     bool MustChangePassword = false,
>     string? SubscriptionStatus = null,
>     string? GracePhase = null,
>     string? EditionName = null,
>     ...
>     bool RequiresWorkspaceSelection = false,
>     IReadOnlyList<WorkspaceChoiceDto>? AvailableWorkspaces = null,
> ```

> "When true, the email matches multiple tenant admins.
> No tokens are issued — the frontend should show a workspace picker.
> After the user selects a workspace, re-call login with the chosen tenantId."

Branches the client must model: `Requires2FA`, `RequiresWorkspaceSelection`,
`MustChangePassword`, plus degraded-subscription states (`SubscriptionStatus`, `GracePhase`
values documented in-source as "Warning, Reduced, Fallback, Expired").

`WorkspaceChoiceDto` further carries `IsActivated`, `IsDisabled`, `DisabledReason`,
`IsPasswordVerified`, `IsLocked`, `LockedUntil` — each a distinct UI state.

> "Encrypted tenant ID — used as the tenantId parameter for the second login call."

## 4. Endpoint shape and API versioning

`src/Host/API/Controllers/Auth/UserAuthController.cs`:

> ```csharp
> [Route("api/v{version:apiVersion}/auth/user")]
> ```
> ```csharp
> [HttpPost("login")]      [AllowAnonymous]
> [HttpPost("refresh")]    [AllowAnonymous]
> [HttpPost("logout")]     [Authorize]
> [HttpPost("2fa/verify")] [AllowAnonymous]
> ```

Version lives in the **URL path** (`[ApiVersion("1.0")]` on controllers). `refresh` is
`[AllowAnonymous]` and takes `RefreshTokenRequest([Required] string RefreshToken)` in the body —
so the refresh call must **not** carry the expired bearer token logic path, and must be
excluded from the auth interceptor's own retry logic to avoid infinite recursion.

`logout` is `[Authorize]` **and** takes the refresh token in the body — the client must call it
while it still holds a valid access token, i.e. logout cannot be deferred until after tokens expire.

## 5. Tenancy is carried in the JWT claim, not a client header

`X-Tenant-Context` exists but is a **system-admin drill-down** facility:

`src/Host/API/Middleware/TenantContextMiddleware.cs`:
> ```csharp
> private const string TenantContextHeader = "X-Tenant-Context";
> ```

`src/Core/Core.Infrastructure/Database/BaseDbContext.cs`:
> "IMPORTANT: System admins must use X-Tenant-Context (drill-down) to access tenant data."

`src/Modules/Identity/Identity.Domain/Entities/TenantMembership.cs`:
> "X-Tenant-Context drill-down header (system-admin, session-scoped, requires tenants.drill_down)"

**Consequence:** a coach-facing app needs **no tenant header**. Tenant identity rides in the
access token claim (`_jwtService.GenerateUserToken(user.Id, user.Username, user.TenantId)`).
This removes a whole class of client-side tenant-propagation bugs. Tenant switching = re-login.

## 6. Error envelope is custom, not stock ProblemDetails

`src/Core/Core.Application/Common/ErrorResponse.cs`:

> ```csharp
> public record ErrorResponse(
>     int StatusCode,
>     string ErrorCode,
>     string Message,
>     IEnumerable<string>? Errors = null
> )
> ```

> ```
> /// Example response:
> /// {
> ///   "statusCode": 404,
> ///   "errorCode": "ENTITY_NOT_FOUND",
> ///   "message": "Admin not found" (en) / "المشرف غير موجود" (ar),
> ///   "errors": null
> /// }
> ```

Status mapping:
> ```csharp
> ErrorType.Validation => 422,
> ErrorType.NotFound => 404,
> ErrorType.Conflict => 409,
> ErrorType.Unauthorized => 401,
> ErrorType.Forbidden => 403,
> _ => 500,
> ```

**Consequence:** validation failures are **422**, not 400. A client that only special-cases 400
for validation will mis-handle every form error. The envelope field names are `errorCode` /
`message` — *not* RFC 9457's `type`/`title`/`detail` — so a stock ProblemDetails parser will not
bind. Branch on the machine-readable `errorCode` string, never on the human `message`.

## 7. Server-side localization is driven solely by `Accept-Language`

`src/Host/API/Extensions/MiddlewarePipeline.cs`:
> ```csharp
> var supportedCultures = new[] { new CultureInfo("en"), new CultureInfo("ar") };
> new RequestLocalizationOptions
> {
>     DefaultRequestCulture = new RequestCulture("en"),
>     SupportedCultures = supportedCultures,
>     SupportedUICultures = supportedCultures,
>     RequestCultureProviders = [new AcceptLanguageHeaderRequestCultureProvider()],
> ```

`src/Core/Core.Infrastructure/DependencyInjection.cs`:
> ```csharp
> options.SupportedCultures = ["en", "ar"];
> ```

**Consequence:** `AcceptLanguageHeaderRequestCultureProvider` is the *only* provider — no cookie,
no query-string fallback. The Flutter app must attach `Accept-Language` on **every** request from
a Dio interceptor bound to app locale state, or every server error message arrives in English
regardless of UI language. Server messages for server-originated errors are already localised;
the client only needs its own strings for transport-layer failures that never reach the server.

## 8. Swagger is enabled, and can be split per module

`src/Host/API/Extensions/SwaggerExtensions.cs`:
> ```csharp
> var groupByModule = configuration.GetValue<bool>("Swagger:GroupByModule");
> services.AddSwaggerGen(c => { if (groupByModule) { ... c.SwaggerDoc("All", ...) ...
> foreach (var moduleName in moduleNames) { c.SwaggerDoc(moduleName, new OpenApiInfo { ... } ) }
> ```

> "Complete API surface across all modules"
> "API endpoints belonging to the {moduleName} module"

**Consequence:** a per-module OpenAPI document already exists as a config flag. This makes
generated Dart API clients (one per module) a live option, and the module split maps 1:1 onto
Flutter feature packages. No committed `swagger.json` artifact was found in the repo, so the
spec is runtime-generated — a CI step would need to emit it.

## What this supports / refutes

- **Supports:** single-flight (mutex/queued) refresh is *mandatory*, not best-practice garnish.
  Refutes any "simple `onError` retry interceptor is fine" recommendation.
- **Supports:** auth deserves a full Bloc (event-sourced state machine), not a bare Cubit —
  there are >= 6 discrete login outcomes with re-entrant transitions.
- **Supports:** Arabic is a first-class transport concern (`Accept-Language` interceptor), not
  only a UI concern.
- **Refutes:** any need for client-side tenant header plumbing in the coach app.
- **Constrains:** error model must key on `errorCode` and treat 422 as the validation status.
- **Enables:** OpenAPI-driven codegen of the data layer, per module.
