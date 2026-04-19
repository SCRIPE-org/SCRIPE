---
title: "Middleware Pipeline"
description: "11 middleware components in execution order  from exception handling through tenant context to field projection."
category: "security"
order: 5
last_updated: "2026-02-20"
lang: "en"
slug: "security/middleware-pipeline"
health_score: 90
health_grade: "Excellent"
---

# Middleware Pipeline

11 middleware components in execution order  from exception handling through tenant context to field projection.

NEXORA's HTTP request pipeline consists of 11 middleware components executed in a specific order. Each middleware has a single responsibility and can short-circuit the pipeline on failure. Understanding the order is critical for debugging and extending the system.

## Pipeline Overview

Requests flow through the middleware pipeline from top to bottom. Each middleware can process the request, modify it, or short-circuit by returning a response directly. The order matters  tenant context must be established before any tenant-scoped operation.

**Full Middleware Pipeline (Order of Execution)**

```mermaid
graph TD
    m1["1. GlobalExceptionMiddleware"]
    %% m1: Catches all unhandled exceptions
    m2(["2. CorrelationIdMiddleware"])
    %% m2: Assigns X-Correlation-Id to every request
    m3(["3. RequestLoggingMiddleware"])
    %% m3: Structured logging with timing
    m4["4. CORS Middleware"]
    m5["5. HSTS Middleware"]
    %% m5: Production only
    m6{{"6. Rate Limiter"}}
    m7{{"7. CsrfMiddleware"}}
    %% m7: Double-submit cookie validation
    m8{{"8. ReplayProtectionMiddleware"}}
    %% m8: Nonce-based replay prevention
    m9(["9. Authentication"])
    m10(["10. CookieAuthMiddleware"])
    %% m10: Cookie-based auth fallback
    m11(["11. TenantContextMiddleware"])
    %% m11: Sets tenant scope from JWT
    m12(["12. Authorization"])
    m13(["13. FieldProjectionMiddleware"])
    %% m13: Restricted field filtering
    m14(["14. CacheHeadersMiddleware"])
    %% m14: ETag + Cache-Control
    m15(["15. ObservabilityMiddleware"])
    %% m15: Metrics + distributed tracing
    m16(["16. Response Compression"])
    controller(["Controller / Endpoint"])
    m1 --> m2
    m2 --> m3
    m3 --> m4
    m4 --> m5
    m5 --> m6
    m6 --> m7
    m7 --> m8
    m8 --> m9
    m9 --> m10
    m10 --> m11
    m11 --> m12
    m12 --> m13
    m13 --> m14
    m14 --> m15
    m15 --> m16
    m16 --> controller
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
    private const string CookieName = "nexora-auth";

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
<!-- highlight lines: 3, 4, 5, 6, 12, 13, 14, 16, 17, 18, 20, 21, 22, 23 -->
```csharp
var app = builder.Build();

// ─── Middleware Pipeline (ORDER MATTERS!) ───────────────
app.UseMiddleware<GlobalExceptionMiddleware>();      // 1. Catch all errors
app.UseMiddleware<CorrelationIdMiddleware>();         // 2. Request tracing
app.UseMiddleware<RequestLoggingMiddleware>();        // 3. Structured logging

app.UseCors(policyName);                             // 4. CORS
if (app.Environment.IsProduction())
    app.UseHsts();                                   // 5. HSTS

app.UseRateLimiter();                                // 6. Rate limiting
app.UseMiddleware<CsrfMiddleware>();                 // 7. CSRF protection
app.UseMiddleware<ReplayProtectionMiddleware>();      // 8. Replay protection

app.UseAuthentication();                             // 9. JWT validation
app.UseMiddleware<CookieAuthMiddleware>();            // 10. Cookie fallback
app.UseMiddleware<TenantContextMiddleware>();         // 11. Tenant scope

app.UseAuthorization();                              // 12. Permission checks
app.UseMiddleware<FieldProjectionMiddleware>();       // 13. Field filtering
app.UseMiddleware<CacheHeadersMiddleware>();          // 14. ETag/caching
app.UseMiddleware<ObservabilityMiddleware>();         // 15. Metrics/tracing

app.UseResponseCompression();                        // 16. Brotli+Gzip

app.MapControllers();
app.MapHub<AuditHub>("/hubs/audit");
app.MapHub<NotificationHub>("/hubs/notification");
app.Run();
```

> [!WARNING]
> Changing middleware registration order can cause cascading failures. Always test the full request pipeline after modifying middleware order.

## Middleware Summary

| # | Middleware | Purpose | Short-Circuits? | Scope |
| --- | --- | --- | --- | --- |
| 1 | GlobalExceptionMiddleware | Structured error responses | On exception | All requests |
| 2 | CorrelationIdMiddleware | Distributed tracing via X-Correlation-Id | No | All requests |
| 3 | RequestLoggingMiddleware | Structured request logging + audit trail | No | All requests |
| 4 | CORS | Cross-origin request validation | On invalid origin | Cross-origin |
| 5 | HSTS | Force HTTPS in production | No | Production only |
| 6 | Rate Limiter | Request throttling | On rate limit exceeded (429) | Configurable per policy |
| 7 | CsrfMiddleware | CSRF token validation | On invalid token (403) | State-changing methods |
| 8 | ReplayProtectionMiddleware | Nonce-based replay prevention | On duplicate nonce (409) | All with nonce header |
| 9 | Authentication | JWT token validation | No (sets User) | All requests |
| 10 | CookieAuthMiddleware | Cookie-to-Bearer fallback | No | Requests without Auth header |
| 11 | TenantContextMiddleware | Sets tenant scope for DB queries | No | Authenticated requests |
| 12 | Authorization | Permission/role checks | On denied (403) | Attributed endpoints |
| 13 | FieldProjectionMiddleware | Filters response fields by role | No | GET responses |
| 14 | CacheHeadersMiddleware | ETag + conditional 304 responses | On cache hit (304) | GET requests |
| 15 | ObservabilityMiddleware | Metrics + OpenTelemetry enrichment | No | All requests |
| 16 | Response Compression | Brotli + Gzip compression | No | Responses > threshold |

---

## See Also

- [API Security](../../technical-docs/04-security)
- [Backend Architecture](../../technical-docs/02-architecture)
- [Authentication Deep Dive](../../technical-docs/04-security)

