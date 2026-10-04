# Middleware Pipeline

11 middleware components in execution order  from exception handling through tenant context to field projection.

SCRIPE's HTTP request pipeline consists of 11 middleware components executed in a specific order. Each middleware has a single responsibility and can short-circuit the pipeline on failure. Understanding the order is critical for debugging and extending the system.

## Pipeline Overview

Requests flow through the middleware pipeline from top to bottom. Each middleware can process the request, modify it, or short-circuit by returning a response directly. The order matters  tenant context must be established before any tenant-scoped operation.

**Full HTTP Request Middleware Execution Pipeline**

```mermaid
graph TD
    p1(["PHASE 1: Request Bootstrapping & Diagnostics"])
    m1["1. Forwarded Headers (Real IP)"]
    m2["2. Global Exception Middleware"]
    %% m2: Sanitizes stack traces
    m3["3. HSTS & Security Headers"]
    %% m3: HSTS in Prod, X-Frame-Options
    m4(["4. Correlation ID Middleware"])
    %% m4: Assigns X-Correlation-Id
    m5(["5. Observability Middleware"])
    %% m5: OpenTelemetry enrichment
    m6["6. HTTPS Redirection"]
    m7(["7. Response Compression"])
    m8["8. Request Localization"]
    %% m8: Culture selection
    p2(["PHASE 2: Routing, Gateway & Access Policies"])
    m9["9. Static Files (/api/files)"]
    m10["10. CORS Middleware"]
    %% m10: Origin checking
    m11["11. Cloudflare Origin Verification"]
    %% m11: Fail-closed check
    m12["12. Background Jobs Dashboard"]
    m13{{"13. Rate Limiter"}}
    %% m13: Tiered rate limiting
    m14(["14. Response Caching & Cache Headers"])
    p3(["PHASE 3: Authentication & Anti-CSRF"])
    m15(["15. Cookie Auth (Cookie-to-Bearer)"])
    m16(["16. Authentication (JWT)"])
    %% m16: Validates access token
    m17{{"17. CSRF Protection"}}
    %% m17: Double-submit validation
    m18(["18. Input Sanitization"])
    %% m18: Strips HTML tags
    p4(["PHASE 4: Authorization, Replay & Tenant Isolation"])
    m19(["19. Authorization (RBAC)"])
    %% m19: Permission checks
    m20["20. Must Change Password Gate"]
    %% m20: Blocks expired credentials
    m21["21. Replay Protection"]
    %% m21: Timestamp ±5m & Nonce unique
    m22{{"22. Tenant Context Validation"}}
    %% m22: Validates tenant context
    m23(["23. TenantContextMiddleware"])
    %% m23: IDataScopeService scoping
    m24(["24. Field Projection"])
    %% m24: Filters restricted fields
    m25(["25. Request Logging & Audit"])
    %% m25: Serilog audit trail creation
    p5(["PHASE 5: Endpoint Mapping & Execution"])
    m26(["26. Health Checks (/health)"])
    m27(["27. ETag Middleware"])
    %% m27: Calculates ETag hashes
    m28(["28. API Controllers / SignalR / YARP"])
    p1 --> m1
    m1 --> m2
    m2 --> m3
    m3 --> m4
    m4 --> m5
    m5 --> m6
    m6 --> m7
    m7 --> m8
    m8 --> p2
    p2 --> m9
    m9 --> m10
    m10 --> m11
    m11 --> m12
    m12 --> m13
    m13 --> m14
    m14 --> p3
    p3 --> m15
    m15 --> m16
    m16 --> m17
    m17 --> m18
    m18 --> p4
    p4 --> m19
    m19 --> m20
    m20 --> m21
    m21 --> m22
    m22 --> m23
    m23 --> m24
    m25 --> p5
    p5 --> m26
    m26 --> m27
    m27 --> m28
```

## 1. Global Exception Handler

Catches all unhandled exceptions and returns structured JSON error responses. In development, includes stack traces. In production, returns generic error messages to prevent information leakage.

<!-- GlobalExceptionMiddleware.cs -->
<!-- highlight lines: 3, 4, 14, 23, 32, 37, 42, 43 -->
```csharp
/// <summary>
/// Top-level exception handler. Catches ALL unhandled exceptions
/// and returns a structured error response instead of exposing stack traces.
/// Must be FIRST in the pipeline to catch errors from all middleware.
/// </summary>
public class GlobalExceptionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ValidationException ex)
        {
            context.Response.StatusCode = 400;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "ValidationError",
                errors = ex.Errors.Select(e => new { e.PropertyName, e.ErrorMessage })
            });
        }
        catch (UnauthorizedAccessException)
        {
            context.Response.StatusCode = 401;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "Unauthorized",
                message = "Authentication required"
            });
        }
        catch (ForbiddenAccessException ex)
        {
            context.Response.StatusCode = 403;
            await context.Response.WriteAsJsonAsync(new { type = "Forbidden", ex.Message });
        }
        catch (NotFoundException ex)
        {
            context.Response.StatusCode = 404;
            await context.Response.WriteAsJsonAsync(new { type = "NotFound", ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception for {Path}", context.Request.Path);
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "InternalError",
                message = _env.IsDevelopment() ? ex.Message : "An error occurred",
                traceId = Activity.Current?.Id ?? context.TraceIdentifier
            });
        }
    }
}
```

## 2. Correlation ID

Generates or reads an X-Correlation-ID header for distributed tracing. The same ID is attached to all log entries, audit records, and downstream API calls for the request.

<!-- CorrelationIdMiddleware.cs -->
<!-- highlight lines: 15, 16, 18, 19, 21, 22, 23 -->
```csharp
/// <summary>
/// Assigns a unique correlation ID to every request for distributed tracing.
/// If the client sends X-Correlation-Id, it is reused; otherwise generated.
/// The correlation ID is:
///   1. Added to the response header
///   2. Stored in HttpContext.Items
///   3. Added to the logging scope (appears in all log entries)
/// </summary>
public class CorrelationIdMiddleware
{
    private const string HeaderName = "X-Correlation-Id";

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers[HeaderName].FirstOrDefault()
            ?? Guid.NewGuid().ToString();

        context.Items["CorrelationId"] = correlationId;
        context.Response.Headers[HeaderName] = correlationId;

        using (_logger.BeginScope(new Dictionary<string, object>
        {
            ["CorrelationId"] = correlationId
        }))
        {
            await _next(context);
        }
    }
}
```

## 3. Request Logging

Logs request metadata (method, path, status, duration) with Serilog structured logging. Sensitive paths (login, password) have their body masked to prevent credential leakage in logs.

<!-- RequestLoggingMiddleware.cs -->
<!-- highlight lines: 10, 25, 26, 27, 31, 32, 33, 34 -->
```csharp
/// <summary>
/// Logs every HTTP request with structured data:
/// Method, Path, StatusCode, Duration, UserId, TenantId, IP, UserAgent.
/// Also creates audit log entries for state-changing requests.
/// </summary>
public class RequestLoggingMiddleware
{
    public async Task InvokeAsync(HttpContext context, IAuditService auditService)
    {
        var stopwatch = Stopwatch.StartNew();
        var originalBody = context.Response.Body;

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var statusCode = context.Response.StatusCode;
            var method = context.Request.Method;
            var path = context.Request.Path;
            var userId = context.User.FindFirst("sub")?.Value;
            var tenantId = context.User.FindFirst("tenant_id")?.Value;

            _logger.LogInformation(
                "{Method} {Path} → {StatusCode} ({Duration}ms) | User:{UserId} Tenant:{TenantId} IP:{IP}",
                method, path, statusCode, stopwatch.ElapsedMilliseconds,
                userId, tenantId, context.Connection.RemoteIpAddress);

            // Create audit entry for non-GET requests
            if (method != "GET" && userId != null)
            {
                await auditService.LogAsync(new AuditEntry
                {
                    Action = $"{method} {path}",
                    UserId = userId,
                    TenantId = tenantId,
                    StatusCode = statusCode,
                    Duration = stopwatch.ElapsedMilliseconds,
                    IpAddress = context.Connection.RemoteIpAddress?.ToString(),
                    UserAgent = context.Request.Headers.UserAgent.ToString()
                });
            }
        }
    }
}
```

## 4. Cookie-to-Bearer Conversion

Reads the access_token cookie and injects it as a Bearer token in the Authorization header. This allows the frontend to use HttpOnly cookies while maintaining JWT-based authentication.

<!-- CookieAuthMiddleware.cs -->
<!-- highlight lines: 14, 15, 17, 18, 20 -->
```csharp
/// <summary>
/// Fallback authentication middleware that reads JWT from HttpOnly cookie
/// when the Authorization header is missing.
/// This supports browser-based flows where cookies are more secure than
/// storing tokens in localStorage.
/// </summary>
public class CookieAuthMiddleware
{
    private const string CookieName = "scripe-auth";

    public async Task InvokeAsync(HttpContext context)
    {
        // Only activate if no Authorization header present
        if (!context.Request.Headers.ContainsKey("Authorization"))
        {
            var token = context.Request.Cookies[CookieName];
            if (!string.IsNullOrEmpty(token))
            {
                // Set Authorization header from cookie
                context.Request.Headers.Authorization = $"Bearer {token}";
            }
        }
        await _next(context);
    }
}
```

## 5. Tenant Context

Extracts the tenant_id claim from the JWT token and sets the current tenant in IDataScopeService. All subsequent database queries are automatically scoped to this tenant via EF Core global query filters.

> [!NOTE]
> The Tenant Context middleware must run AFTER authentication but BEFORE any database access. If a request has no tenant claim (e.g., SuperAdmin without tenant), the middleware allows tenant-less operations for global endpoints.

## 7. Field Projection

Removes restricted fields from JSON responses based on the current user's role permissions. Uses the restrictedFields configuration to filter out sensitive properties before the response is sent to the client.

<!-- FieldProjectionMiddleware.cs -->
<!-- highlight lines: 21, 22, 23, 24, 25 -->
```csharp
/// <summary>
/// Filters response JSON to only include fields the user's role permits.
/// Uses RestrictedFields from role configuration.
/// Runs AFTER the controller has produced the response.
/// </summary>
public class FieldProjectionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Capture the response body
        var originalBodyStream = context.Response.Body;
        using var memoryStream = new MemoryStream();
        context.Response.Body = memoryStream;

        await _next(context);

        // Read the response
        memoryStream.Seek(0, SeekOrigin.Begin);
        var responseBody = await new StreamReader(memoryStream).ReadToEndAsync();

        // Apply field filtering if restricted fields are set
        if (context.Items.TryGetValue("RestrictedFields", out var fields)
            && fields is HashSet<string> restrictedFields)
        {
            responseBody = FilterJsonFields(responseBody, restrictedFields);
        }

        // Write filtered response
        var bytes = Encoding.UTF8.GetBytes(responseBody);
        await originalBodyStream.WriteAsync(bytes);
    }
}
```

## 6. Cache Headers

Sets appropriate Cache-Control headers based on response type. API responses use no-cache, no-store. Static files use max-age with ETag validation. Uploaded files use tenant-specific cache keys.

<!-- CacheHeadersMiddleware.cs -->
<!-- highlight lines: 13, 14, 17, 21, 22, 23, 24 -->
```csharp
/// <summary>
/// Implements conditional caching with ETag support:
/// 1. Computes ETag (MD5 hash of response body)
/// 2. Handles If-None-Match → returns 304 Not Modified
/// 3. Sets Cache-Control headers based on endpoint configuration
/// </summary>
public class CacheHeadersMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        await _next(context);

        if (context.Request.Method == "GET" &&
            context.Response.StatusCode == 200)
        {
            // Compute ETag from response body
            var etag = ComputeETag(context.Response);
            context.Response.Headers.ETag = etag;

            // Check If-None-Match from client
            var clientETag = context.Request.Headers.IfNoneMatch.FirstOrDefault();
            if (clientETag == etag)
            {
                context.Response.StatusCode = 304; // Not Modified
                context.Response.ContentLength = 0;
                return;
            }
        }
    }
}
```

## Observability Middleware

Collects request metrics (duration, status codes, error rates) and exposes them via a /metrics endpoint for Prometheus scraping. Includes distributed tracing with OpenTelemetry integration.

<!-- ObservabilityMiddleware.cs -->
<!-- highlight lines: 9, 10, 12, 13, 20, 21, 36, 37 -->
```csharp
/// <summary>
/// Enriches distributed traces and metrics for monitoring:
/// 1. Adds custom tags to Activity (OpenTelemetry span)
/// 2. Records request duration histogram
/// 3. Increments request counter by status code
/// </summary>
public class ObservabilityMiddleware
{
    private static readonly Histogram<double> RequestDuration =
        Meters.Default.CreateHistogram<double>("http.request.duration", "ms");

    private static readonly Counter<long> RequestCount =
        Meters.Default.CreateCounter<long>("http.request.count");

    public async Task InvokeAsync(HttpContext context)
    {
        var stopwatch = Stopwatch.StartNew();
        var activity = Activity.Current;

        activity?.SetTag("tenant.id", context.User.FindFirst("tenant_id")?.Value);
        activity?.SetTag("user.id", context.User.FindFirst("sub")?.Value);

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var tags = new TagList
            {
                { "http.method", context.Request.Method },
                { "http.status_code", context.Response.StatusCode },
                { "http.route", context.GetEndpoint()?.DisplayName }
            };

            RequestDuration.Record(stopwatch.Elapsed.TotalMilliseconds, tags);
            RequestCount.Add(1, tags);
        }
    }
}
```

## Middleware Registration Order

The middleware registration order in Program.cs determines execution order. Changing the order can break functionality  for example, registering TenantContext before Authentication would fail because the JWT hasn't been validated yet.

<!-- Program.cs — Middleware Pipeline Registration -->
```csharp
var app = builder.Build();

// ─── Middleware Pipeline (ORDER MATTERS!) ───────────────
app.UseForwardedHeaders();                           // 1. Resolve client IP
app.UseMiddleware<GlobalExceptionMiddleware>();      // 2. Catch all errors
if (!app.Environment.IsDevelopment())
    app.UseHsts();                                   // 3. Enable HSTS
app.UseSecurityHeaders();                            // 4. Set secure response headers
app.UseCorrelationId();                              // 5. Trace logging correlation
app.UseObservabilityMiddleware();                    // 6. Trace enrichment
if (!app.Environment.IsDevelopment())
    app.UseHttpsRedirection();                       // 7. Enforce SSL
app.UseResponseCompression();                        // 8. Brotli/Gzip compression
app.UseRequestLocalization();                        // 9. Multi-lingual context
app.UseStaticFiles();                                // 10. Serve static files
app.UseCorsConfiguration();                          // 11. CORS policies
app.UseCloudflareOriginVerification();               // 12. Cloudflare gate
app.UseBackgroundJobsDashboard();                    // 13. Hangfire dashboard
app.UseRateLimiting();                               // 14. Throttling limiters
app.UseResponseCaching();                            // 15. Response caching
app.UseMiddleware<CacheHeadersMiddleware>();          // 16. Cache headers
app.UseCookieAuth();                                 // 17. Cookie auth fallback
app.UseAuthentication();                             // 18. Authenticate JWT token
app.UseCsrfProtection();                             // 19. CSRF double-submit
app.UseInputSanitization();                          // 20. Input sanitization
app.UseAuthorization();                              // 21. Check RBAC permissions
app.UseMiddleware<MustChangePasswordMiddleware>();   // 22. MCP flag check
app.UseReplayProtection();                           // 23. Timestamp & Nonce check
app.UseTenantContextValidation();                    // 24. Switch-tenant checks
app.UseMiddleware<FieldProjectionMiddleware>();       // 25. Field level security
app.UseRequestLogging();                             // 26. Log HTTP audits (after auth)

app.MapHealthChecks("/health");                      // 27. Health endpoint
app.UseMiddleware<ETagMiddleware>();                 // 28. Client ETag validation
app.MapControllers();                                // 29. Route to controllers
app.Run();
```

> [!WARNING]
> Changing middleware registration order can cause cascading failures. Always test the full request pipeline after modifying middleware order.

## Middleware Summary

| # | Middleware | Purpose & Responsibility | Short-Circuits? | Scope & Conditions |
| --- | --- | --- | --- | --- |
| 1 | Forwarded Headers | Resolves client IP/Host headers behind reverse proxies | No | All incoming requests |
| 2 | GlobalExceptionMiddleware | Catches all unhandled exceptions and returns structured errors | On exception | All requests (top handler) |
| 3 | HSTS | Enforces Strict Transport Security header in production | No | Production requests only |
| 4 | Security Headers | Injects anti-clickjacking, nosniff, and CSP headers | No | All responses |
| 5 | Correlation ID | Generates or extracts X-Correlation-Id for distributed tracing | No | All requests |
| 6 | Observability Middleware | Enriches trace spans with tenant and user ID metadata | No | All requests |
| 7 | HTTPS Redirection | Redirects unencrypted HTTP requests to secure HTTPS | Yes (Redirects 301) | Non-development requests |
| 8 | Response Compression | Compresses HTTP payload using Brotli/Gzip | No | Responses exceeding threshold |
| 9 | Request Localization | Sets request culture context based on Accept-Language | No | All requests |
| 10 | Static Files | Serves secure files from FileHost folder under /api/files | Yes (200 / 304) | Requests to RequestPath |
| 11 | CORS | Validates cross-origin requests against whitelisted origins | Yes (400 / Preflight 204) | Cross-origin requests |
| 12 | Cloudflare Origin Verification | Blocks non-health requests that bypass Cloudflare proxies | Yes (403 Forbidden) | Non-health requests in Prod |
| 13 | Background Jobs Dashboard | Provides secure access dashboard for Hangfire or Quartz | Yes (UI pages / 401) | /hangfire or dashboard routes |
| 14 | Rate Limiting | Enforces request throttling based on IP/User policies | Yes (429 Too Many Requests) | All endpoints (configured) |
| 15 | Response Caching | Serves cached responses directly when available | Yes (Cache hit 200) | Configured GET requests |
| 16 | CacheHeadersMiddleware | Injects cache-control headers and computes ETag hashes | Yes (304 Not Modified) | All GET requests |
| 17 | CookieAuthMiddleware | Reads JWT from httpOnly cookie as Authorization header fallback | No | Authorization header missing |
| 18 | Authentication | Validates JWT signature, validity, and extracts identity claims | Yes (401 Unauthorized on invalid) | All requests |
| 19 | CSRF Protection | Validates double-submit cookie signature for state mutation | Yes (403 CSRF Mismatch) | POST/PUT/DELETE non-Bearer |
| 20 | Input Sanitization | Strips dangerous HTML/script tags from incoming JSON models | No | Mutating requests (JSON bodies) |
| 21 | Authorization | Validates user permissions and roles against endpoint targets | Yes (403 Forbidden) | Endpoints with auth attributes |
| 22 | MustChangePasswordMiddleware | Blocks resource access when password needs rotation | Yes (403 Force Change) | JWT contains mcp=true claim |
| 23 | Replay Protection | Validates uniqueness of request UUID nonces within skew window | Yes (409 Conflict / 400) | Mutating authenticated requests |
| 24 | Tenant Context Validation | Ensures request tenant matches user bounds or drill-downs | Yes (403 Forbidden) | Tenant-scoped requests |
| 25 | TenantContextMiddleware | Binds the active tenant context to IDataScopeService | No | Tenant-scoped requests |
| 26 | FieldProjectionMiddleware | Removes unauthorized restricted fields from JSON responses | No | GET requests with active policies |
| 27 | Request Logging | Logs request auditing data including user and tenant IDs | No | All requests (post-auth context) |
| 28 | Health Checks | Exposes system health, database, and readiness probes | Yes (200 / 503) | /health and /health/ready |
| 29 | ETag Middleware | Validates If-None-Match header against response MD5 hash | Yes (304 Not Modified) | GET requests |

---

## See Also

- [API Security](../../technical-docs/22-security)
- [Backend Architecture](../../technical-docs/02-architecture)
- [Authentication Deep Dive](../../technical-docs/03-module-identity)

