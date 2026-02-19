# CSRF Protection Middleware

> **Source**: `CsrfMiddleware.cs` (134 lines, 4.7KB)
> **Pipeline Position**: P6.1 — AFTER `UseAuthentication` / `UseAuthorization`
> **Depth**: Double-submit cookie, timing-safe comparison, GenerateToken, skip paths.

---

## Double-Submit Cookie Pattern

```mermaid
sequenceDiagram
    participant Browser
    participant CookieAuth as CookieAuthMiddleware (Login)
    participant CSRF as CsrfMiddleware
    participant API as Controller

    Note over Browser,CookieAuth: Step 1 — Login
    Browser->>CookieAuth: POST /api/auth/login
    CookieAuth->>CookieAuth: Generate CSRF token<br/>CsrfMiddleware.GenerateToken()
    CookieAuth-->>Browser: Set-Cookie: csrf_token=abc123 (JS-readable)<br/>Set-Cookie: access_token=xyz (httpOnly)

    Note over Browser,API: Step 2 — Subsequent API Call
    Browser->>Browser: Read csrf_token cookie via JS
    Browser->>CSRF: POST /api/admins<br/>Cookie: csrf_token=abc123<br/>X-CSRF-Token: abc123
    CSRF->>CSRF: Compare cookie vs header<br/>(timing-safe)
    CSRF->>API: Forward request ✅

    Note over Browser,CSRF: Step 3 — Attack (malicious site)
    Browser->>CSRF: POST /api/admins (from evil.com)<br/>Cookie: csrf_token=abc123 (auto-sent)<br/>❌ No X-CSRF-Token header
    CSRF-->>Browser: 403 — CSRF_VALIDATION_FAILED
```

## Constants

```csharp
private const string CookieName = "csrf_token";
private const string HeaderName = "X-CSRF-Token";
```

## Skip Rules

| # | Condition | Reason | Code |
|---|-----------|--------|------|
| 1 | Safe HTTP methods | `GET`, `HEAD`, `OPTIONS` — no state change | `HttpMethods.IsGet(method)` |
| 2 | SignalR negotiate | POST but JS client can't send custom headers | `path.StartsWith("/hubs/")` |
| 3 | Auth endpoints | Called before CSRF token exists | `path.StartsWith("/api/auth/")` |
| 4 | Unauthenticated | CSRF only matters for cookie sessions | `Identity.IsAuthenticated != true` |

## Validation Logic

### Missing Token Detection

```csharp
var cookieToken = context.Request.Cookies[CookieName];
var headerToken = context.Request.Headers[HeaderName].FirstOrDefault();

if (string.IsNullOrEmpty(cookieToken) || string.IsNullOrEmpty(headerToken))
{
    _logger.LogWarning("CSRF validation failed: missing {Detail} for {Method} {Path}",
        string.IsNullOrEmpty(cookieToken) ? "cookie" : "header", ...);
    // 403 Forbidden — CSRF_VALIDATION_FAILED
}
```

### Timing-Safe Comparison

```csharp
// CryptographicOperations.FixedTimeEquals prevents timing attacks
// where attacker measures response time to deduce token characters
if (!CryptographicOperations.FixedTimeEquals(
    System.Text.Encoding.UTF8.GetBytes(cookieToken),
    System.Text.Encoding.UTF8.GetBytes(headerToken)))
{
    // 403 Forbidden — CSRF_VALIDATION_FAILED (token mismatch)
}
```

> **Why FixedTimeEquals?** A naive `==` comparison short-circuits on first mismatch. If the header starts with "a" and the cookie starts with "b", the comparison takes ~1ns. If both start with "a", it takes ~2ns. An attacker could measure this difference to brute-force the token one character at a time. `FixedTimeEquals` always takes the same time regardless of how many characters match.

## Token Generation

```csharp
public static string GenerateToken()
{
    return Convert
        .ToBase64String(RandomNumberGenerator.GetBytes(32))  // 256 bits of entropy
        .Replace("+", "-")    // URL-safe base64
        .Replace("/", "_")    // URL-safe base64
        .TrimEnd('=');        // Remove padding
}
```

| Property | Value | Rationale |
|----------|-------|-----------|
| Entropy | 32 bytes (256 bits) | Cryptographically secure, same entropy as AES-256 keys |
| Encoding | Base64url | Safe for cookies and headers |
| Generator | `RandomNumberGenerator` | OS-level CSPRNG, not `Random` |

## Error Response

```json
{"statusCode":403,"errorCode":"CSRF_VALIDATION_FAILED","message":"CSRF token validation failed"}
```

## Frontend Implementation

```typescript
// Read CSRF cookie and attach as header
const csrfToken = document.cookie
  .split('; ')
  .find(row => row.startsWith('csrf_token='))
  ?.split('=')[1];

// API interceptor
if (csrfToken) {
  headers['X-CSRF-Token'] = csrfToken;
}
```

## Why Not ASP.NET Built-in AntiForgery?

The built-in `[ValidateAntiForgeryToken]` is designed for server-rendered MVC views (hidden form fields). NEXORA uses a SPA frontend with JWT, making the double-submit cookie pattern more appropriate for API-based architectures.
