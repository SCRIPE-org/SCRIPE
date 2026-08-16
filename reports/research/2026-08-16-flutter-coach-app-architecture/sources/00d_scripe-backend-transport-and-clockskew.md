# SCRIPE Backend — Transport posture, JWT validation, and the ClockSkew=Zero consequence

- URL: n/a — local repository `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- Retrieved: 2026-08-16
- Type: repo-internal / primary source code
- Credibility (1-5): **5** — the deployed validation parameters, not documentation about them.
- Recency: current working tree
- Bias: none.

---

## 1. Exact error codes the client must branch on

`src/Core/Core.Application/Localization/ErrorCodes.cs`:

> ```csharp
> public const string SessionInvalidToken = "SESSION_INVALID_TOKEN";
> public const string SessionRevoked      = "SESSION_REVOKED";
> public const string SessionExpired      = "SESSION_EXPIRED";
> public const string AccountDeactivated  = "AUTH_ACCOUNT_DEACTIVATED";
> ```

These are the literal `errorCode` values in the `ErrorResponse` envelope. They give the client a
precise refresh policy that does not depend on guessing from a bare 401:

| Source of 401 | `errorCode` | Client action |
|---|---|---|
| Any normal endpoint, JWT middleware rejects expired bearer | (no custom envelope — plain 401 from the auth handler) | attempt refresh |
| `POST /auth/user/refresh` | `SESSION_EXPIRED` | hard logout — refresh token itself aged out |
| `POST /auth/user/refresh` | `SESSION_REVOKED` | hard logout — token already rotated or revoked |
| `POST /auth/user/refresh` | `SESSION_INVALID_TOKEN` | hard logout — unknown token |
| `POST /auth/user/refresh` | `AUTH_ACCOUNT_DEACTIVATED` | hard logout **+ purge local cache** — tenant suspended/cancelled or account deactivated |

This is exactly the "inspect the body, don't trust the status code" discipline that `fresh_dio`'s
README recommends (see source 29) — and here the discriminator is a stable machine-readable
constant, not a message string.

## 2. TLS is enforced server-side

`src/Host/API/Extensions/MiddlewarePipeline.cs`:
> ```csharp
> app.UseHsts();
> ...
> app.UseHttpsRedirection();
> ```
`src/Host/API/Extensions/SecurityConfiguration.cs`:
> ```csharp
> app.UseHsts();
> ```

HSTS + HTTPS redirection are present. This does **not** discharge the client-side baseline
control — MASTG-TEST-0237 `[L1, L2]` "Cross-Platform Framework Configurations Allowing Cleartext
Traffic" targets the *app's* configuration (see source 43). The app must still set
`android:usesCleartextTraffic="false"` / network security config and iOS ATS, regardless of what
the server does.

## 3. `ClockSkew = TimeSpan.Zero` — the load-bearing client consequence

`src/Core/Core.Infrastructure/DependencyInjection.cs`:
> ```csharp
> ValidateIssuer = true,
> ValidateAudience = true,
> ValidateLifetime = true,
> ValidateIssuerSigningKey = true,
> ...
> ClockSkew = TimeSpan.Zero,
> ```

.NET's `TokenValidationParameters.ClockSkew` **defaults to 5 minutes**. This backend sets it to
**zero**. Consequences the mobile client must design around:

1. **The 1-hour access token is exactly 1 hour.** There is no grace period. A request that arrives
   one second after `exp` is rejected.
2. **Device clock drift is now the client's problem.** If the handset clock runs fast, the client
   may consider a token still valid while the server has already expired it — and vice versa.
   Mobile clocks drift, and users can set them manually.
3. **Proactive refresh needs a real safety margin.** `fresh_dio`'s default proactive window is 30
   seconds before `expiresAt` (source 29). Against `ClockSkew = Zero` plus handset drift, 30s is
   thin. A 60-120s margin is the defensible setting.
4. **Prefer a locally-derived deadline over the raw server timestamp.** `TokenResponse.ExpiresAt`
   is absolute server UTC. Comparing it to `DateTime.now()` on the device imports the full device
   clock error. Deriving a monotonic local deadline at the moment of receipt
   (`stopwatch/clock at receipt + assumed lifetime`) removes the drift term.

Note the codebase already treats clock skew as a real threat elsewhere — both
`InternalServiceOnlyFilter` and `ReplayProtectionMiddleware` define
`MaxClockSkew = TimeSpan.FromMinutes(5)` for their own purposes. The zero-skew setting on JWT
validation is therefore a deliberate hardening choice, not an oversight, and should not be
"fixed" to accommodate a lazy client.

## What this supports / refutes

- **Supports:** a proactive, margin-based refresh strategy driven by `ExpiresAt` — not a purely
  reactive 401 handler. With zero clock skew and immediate refresh-token revocation (source 00),
  reactive-only handling maximises the number of 401 storms, which is exactly the condition that
  causes spurious logouts.
- **Supports:** body-inspection refresh policy keyed on the four `SESSION_*` / `AUTH_*` codes.
- **Refutes:** any assumption of a server-side grace window for slightly-late tokens.
- **Constrains:** the client cleartext-traffic configuration is still required at baseline even
  though the server enforces HTTPS.
