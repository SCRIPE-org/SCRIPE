---
title: "API Security"
description: "Rate limiting, CORS configuration, input validation, CSRF protection, security headers, and replay attack prevention."
category: "security"
order: 4
last_updated: "2026-03-13"
lang: "en"
slug: "security/api-security"
health_score: 60
health_grade: "Good"
---

# API Security

Rate limiting, CORS configuration, input validation, CSRF protection, security headers, and replay attack prevention.

NEXORA applies multiple layers of API security: rate limiting prevents abuse, CORS restricts cross-origin access, input validation rejects malformed data, security headers protect against common web attacks, and anti-replay mechanisms prevent request replay attacks.

## Rate Limiting

NEXORA implements 4-tier rate limiting using ASP.NET Core's built-in rate limiter: global DDoS protection, per-IP limits, per-endpoint limits, and authentication-specific limits for login and token refresh.

<!-- RateLimitingConfiguration.cs -->
<!-- highlight lines: 7, 8, 9, 10, 15, 16, 17, 18, 24, 25, 26, 27 -->
```csharp
public static IServiceCollection AddRateLimitingConfiguration(
    this IServiceCollection services)
{
    services.AddRateLimiter(options =>
    {
        // 1. Global fixed window — 100 requests per minute per IP
        options.AddFixedWindowLimiter("global", opt =>
        {
            opt.PermitLimit = 100;
            opt.Window = TimeSpan.FromMinutes(1);
            opt.QueueLimit = 0; // Reject immediately
        });

        // 2. Auth endpoints — strict: 10 attempts per 5 minutes
        options.AddSlidingWindowLimiter("auth", opt =>
        {
            opt.PermitLimit = 10;
            opt.Window = TimeSpan.FromMinutes(5);
            opt.SegmentsPerWindow = 5;
            opt.QueueLimit = 0;
        });

        // 3. OTP/Verification — very strict: 5 per hour
        options.AddTokenBucketLimiter("otp", opt =>
        {
            opt.TokenLimit = 5;
            opt.ReplenishmentPeriod = TimeSpan.FromHours(1);
            opt.TokensPerPeriod = 5;
            opt.QueueLimit = 0;
        });

        // Custom response for rate-limited requests
        options.OnRejected = async (context, ct) =>
        {
            context.HttpContext.Response.StatusCode = 429;
            await context.HttpContext.Response.WriteAsJsonAsync(new
            {
                error = "Too many requests. Please try again later.",
                retryAfter = context.Lease.TryGetMetadata(
                    MetadataName.RetryAfter, out var retry) ? retry.TotalSeconds : 60
            }, ct);
        };
    });
    return services;
}
```

| Policy | Type | Limit | Window | Applied To |
| --- | --- | --- | --- | --- |
| global | Fixed Window | 100 req | 1 minute | All endpoints |
| auth | Sliding Window | 10 req | 5 minutes | Login, Register, Refresh |
| otp | Token Bucket | 5 req | 1 hour | Send Verification, Password Reset |
| upload | Concurrency | 3 concurrent | — | File/Image upload |
| export | Fixed Window | 5 req | 10 minutes | Dashboard export, CSV/PDF |

## CORS Configuration

Cross-Origin Resource Sharing policies differ between environments. Development allows all localhost origins. Production requires explicitly configured allowed origins, methods, and headers.

#### Development

<!-- CORS — Development Configuration -->
```csharp
// Development: Allow any origin for local testing
policy.WithOrigins(
    "http://localhost:3000",    // Next.js dev
    "http://localhost:5173",    // Vite dev
    "http://localhost:4200"     // Angular dev
)
.AllowAnyMethod()
.AllowAnyHeader()
.AllowCredentials()              // Required for cookies/SignalR
.WithExposedHeaders(
    "Content-Disposition",        // File downloads
    "X-Correlation-Id",           // Request tracing
    "X-Total-Count",              // Pagination
    "X-Request-Id"
);
```

#### Production

<!-- CORS — Production Configuration -->
```csharp
// Production: Whitelist specific origins only
var allowedOrigins = configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? Array.Empty<string>();

policy.WithOrigins(allowedOrigins)
    .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
    .WithHeaders(
        "Authorization",
        "Content-Type",
        "X-Correlation-Id",
        "X-CSRF-Token",
        "X-Request-Nonce"
    )
    .AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromHours(1));
```

## CSRF Protection

NEXORA uses the SameSite cookie attribute and anti-forgery tokens to prevent Cross-Site Request Forgery attacks. API endpoints rely on Bearer token authentication which is inherently CSRF-resistant.

<!-- CsrfMiddleware.cs -->
<!-- highlight lines: 19, 20, 32, 33, 34 -->
```csharp
/// <summary>
/// S0.15: Double-submit cookie pattern for CSRF protection.
/// Cookie: XSRF-TOKEN (NOT httpOnly — frontend JS reads it)
/// Header: X-CSRF-Token (frontend sends cookie value as header)
/// Uses CryptographicOperations.FixedTimeEquals for timing-attack safety.
/// </summary>
public class CsrfMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Skip safe methods, unauthenticated, SignalR/OIDC/SAML
        if (SafeMethod || !Authenticated || ExcludedPath)
        {
            EnsureCsrfCookie(context);
            await _next(context);
            return;
        }

        var cookieToken = context.Request.Cookies["XSRF-TOKEN"];
        var headerToken = context.Request.Headers["X-CSRF-Token"]
            .FirstOrDefault();

        if (string.IsNullOrEmpty(cookieToken) ||
            string.IsNullOrEmpty(headerToken))
        {
            // 403 CSRF_VALIDATION_FAILED
            return;
        }

        // Constant-time comparison — prevents timing attacks
        if (!CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(cookieToken),
            Encoding.UTF8.GetBytes(headerToken)))
        {
            // 403 CSRF_TOKEN_MISMATCH
            return;
        }

        await _next(context);
    }
}
```

## Replay Attack Prevention

Short-lived access tokens (15 minutes), single-use refresh tokens with rotation, and TOTP time-step validation prevent replay attacks across all authentication flows.

<!-- ReplayProtectionMiddleware.cs -->
<!-- highlight lines: 4, 16, 17, 24, 25, 32, 33 -->
```csharp
/// <summary>
/// P6.3: Request replay protection — MANDATORY on all authenticated mutations.
/// Frontend must send X-Request-Timestamp (epoch ms) + X-Request-Nonce (UUID).
/// Missing headers → 400 MISSING_REPLAY_HEADERS (no gradual rollout).
/// SignalR /hubs/ paths are excluded (library can't inject headers).
/// </summary>
public class ReplayProtectionMiddleware
{
    public async Task InvokeAsync(HttpContext context, ICacheService cache)
    {
        // Skip safe methods, /hubs/ paths, unauthenticated
        var timestamp = context.Request.Headers["X-Request-Timestamp"];
        var nonce = context.Request.Headers["X-Request-Nonce"];

        // MANDATORY — reject if missing
        if (string.IsNullOrEmpty(timestamp) || string.IsNullOrEmpty(nonce))
        {
            // 400 MISSING_REPLAY_HEADERS
            return;
        }

        // Validate timestamp freshness (±5 min clock skew)
        var drift = DateTimeOffset.UtcNow - requestTime;
        if (drift > TimeSpan.FromMinutes(5))
        {
            // 400 STALE_REQUEST
            return;
        }

        // Validate nonce uniqueness (cache TTL = 10 min)
        var exists = await cache.GetAsync<string>($"replay-nonce:{nonce}");
        if (exists is not null)
        {
            // 409 REQUEST_REPLAY_DETECTED
            return;
        }

        await cache.SetAsync(cacheKey, "1", TimeSpan.FromMinutes(10));
        await _next(context);
    }
}
```

## Input Validation

All incoming requests are validated through FluentValidation at the MediatR pipeline level. The ValidationBehavior runs before the command handler and returns structured validation errors with field-level messages.

| Attack Vector | Protection | Implementation |
| --- | --- | --- |
| SQL Injection | Parameterized queries (EF Core) | All queries go through LINQ → SQL — no raw SQL |
| XSS (Cross-Site Scripting) | HTML sanitization + output encoding | EmailHtmlSanitizer strips dangerous tags/attributes |
| Path Traversal | Path normalization + validation | DownloadService blocks ../ sequences |
| File Upload Attacks | Type, size, dimension validation | ImageService + FileService validate all uploads |
| Mass Assignment | DTO binding — no direct entity binding | Only explicitly mapped fields are accepted |
| JSON Injection | System.Text.Json (safe by default) | No Newtonsoft JsonConvert with TypeNameHandling |
| Backend Input Sanitization | InputSanitizationMiddleware | Strips HTML tags from ALL JSON string values on POST/PUT/PATCH/DELETE |
| Header Injection | ASP.NET Core built-in protection | Framework sanitizes response headers |
| Request Smuggling | Kestrel strict parsing | Rejects ambiguous Content-Length/Transfer-Encoding |

<!-- EmailHtmlSanitizer.cs — XSS Prevention -->
```csharp
/// <summary>
/// Sanitizes HTML content in email bodies to prevent XSS.
/// Uses allowlist approach — only safe tags/attributes permitted.
/// </summary>
public static class EmailHtmlSanitizer
{
    private static readonly HashSet<string> AllowedTags = new()
    {
        "p", "br", "b", "i", "u", "strong", "em", "a", "ul", "ol", "li",
        "h1", "h2", "h3", "h4", "h5", "h6", "table", "tr", "td", "th",
        "span", "div", "img"
    };

    private static readonly HashSet<string> AllowedAttributes = new()
    {
        "href", "src", "alt", "class", "style", "target"
    };

    // Strips all tags/attributes not in allowlists
    // Removes: <script>, onclick=, javascript:, data:, etc.
}
```

## Security Headers

Production responses include security headers: X-Content-Type-Options (nosniff), X-Frame-Options (DENY), X-XSS-Protection, Referrer-Policy, and Content-Security-Policy.

| Header | Value | Purpose |
| --- | --- | --- |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Force HTTPS for 1 year |
| X-Content-Type-Options | nosniff | Prevent MIME-type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| X-XSS-Protection | 1; mode=block | Legacy XSS filter |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Restrict resource origins |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer leakage |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Disable unused browser features |
| Cache-Control | no-store, no-cache, must-revalidate | Prevent sensitive data caching |

> [!TIP]
> Test your security headers using securityheaders.com. NEXORA's default configuration scores A+ when properly configured.

---

## See Also

- [Security Overview](../../technical-docs/04-security)
- [Authentication Deep Dive](../../technical-docs/04-security)
- [Middleware Pipeline](../../technical-docs/04-security)

