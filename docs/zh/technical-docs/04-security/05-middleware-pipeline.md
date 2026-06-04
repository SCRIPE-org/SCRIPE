# 中间件管道 (Middleware Pipeline)

按特定顺序执行的 11 个中间件组件——从异常拦截到字段投影过滤。

SCRIPE 的 HTTP 请求管道以严谨的次序进行排列。每一步都可以短路失败以阻断攻击。

## 管道概述

请求自顶向下流动。顺序不容有错——例如租户上下文必须在身份验证之后建立。

**Full Middleware Pipeline (Order of Execution)**

```mermaid
graph TD
    m1(["1. ForwardedHeaders"])
    %% m1: Real client IP from proxy
    m2["2. GlobalExceptionMiddleware"]
    %% m2: Catches all unhandled exceptions
    m3["3. Security Headers"]
    %% m3: HSTS, CSP, clickjacking prevention
    m4(["4. CorrelationIdMiddleware"])
    %% m4: Request correlation ID
    m5(["5. ObservabilityMiddleware"])
    %% m5: Distributed tracing & metrics
    m6["6. HTTPS Redirection"]
    %% m6: Redirect HTTP to HTTPS
    m7(["7. Response Compression"])
    %% m7: Brotli/Gzip compression
    m8["8. Request Localization"]
    %% m8: Sets culture info from headers
    m9["9. Static Files"]
    %% m9: Serves physical files
    m10["10. CORS"]
    %% m10: Cross-origin validation
    m11["11. Background Jobs Dashboard"]
    %% m11: Dashboard access control
    m12{{"12. Rate Limiter"}}
    %% m12: Request throttling
    m13(["13. Response Caching"])
    %% m13: Caching GET responses
    m14(["14. CacheHeadersMiddleware"])
    %% m14: ETag freshness check (304)
    m15(["15. CookieAuthMiddleware"])
    %% m15: Injects cookie token to header
    m16(["16. Authentication"])
    %% m16: JWT validation
    m17{{"17. CsrfMiddleware"}}
    %% m17: CSRF double-submit token check
    m18(["18. InputSanitizationMiddleware"])
    %% m18: Strips HTML from JSON values
    m19(["19. Authorization"])
    %% m19: Permission & role checks
    m20{{"20. MustChangePasswordMiddleware"}}
    %% m20: Forces change on temporary pass
    m21{{"21. ReplayProtectionMiddleware"}}
    %% m21: Nonce-based replay prevention
    m22(["22. TenantContextValidation"])
    %% m22: Scopes database to current tenant
    m23(["23. FieldProjectionMiddleware"])
    %% m23: Restricts fields by role
    m24(["24. RequestLoggingMiddleware"])
    %% m24: Logs request metadata with user info
    m25(["25. HealthChecks"])
    %% m25: System health check endpoints
    m26(["26. ETagMiddleware"])
    %% m26: ETag wrapping of controller execution
    m27(["27. Controllers"])
    %% m27: Executes business logic
    m28(["28. Prometheus Metrics"])
    %% m28: Prometheus scraping endpoint
    m29(["29. SignalR Hubs"])
    %% m29: Real-time updates transport
    m30(["30. YARP Gateway"])
    %% m30: Microservice reverse proxy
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
    m16 --> m17
    m17 --> m18
    m18 --> m19
    m19 --> m20
    m20 --> m21
    m21 --> m22
    m22 --> m23
    m23 --> m24
    m24 --> m25
    m25 --> m26
    m26 --> m27
    m27 --> m28
    m28 --> m29
    m29 --> m30
```

## 1. 全局异常处理 (Global Exception Handler)

捕获 500 异常并在生产环境中隐蔽 Stack Trace，以防泄露系统内部结构。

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

## 2. 关联 ID (Correlation ID)

为所有分布式日志和审计附带 X-Correlation-ID 实现全链路追踪。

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

## 3. 请求日志记录

使用 Serilog 捕获元数据，并对登录、密码修改等敏感接口隐去 Body 参数。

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

## 4. Cookie 转 Bearer 令牌

抽取前端传来的 HttpOnly Cookie 注入到 Authorization 标头中供后续鉴权。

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

## 5. 租户上下文 (Tenant Context)

最关键的一步，提取租户 ID 确立全局数据的请求边界限制。

> [!NOTE]
> 此中间件如果先于验证中间件注册，将会因为无法获取令牌而导致整站崩溃。

## 7. 字段投影限制 (Field Projection)

清理响应 JSON，移除该用户角色无权访问的数据字段。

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

## 6. 缓存标头控制

针对 API 下发 no-cache；针对静态文件下发 max-age 和 ETag。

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

## 可观测性中间件 (Observability)

汇集 OpenTelemetry 链路与指标给 Prometheus 拉取使用。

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

## 注册顺序

由 Program.cs 控制的核心排列顺序。

<!-- Program.cs — Middleware Pipeline Registration -->
<!-- highlight lines: 4, 5, 14, 18, 19, 23, 24, 26, 27 -->
```csharp
var app = builder.Build();

// ─── Middleware Pipeline (ORDER MATTERS!) ───────────────
app.UseForwardedHeadersConfiguration();                // 1. Forwarded headers
app.UseMiddleware<GlobalExceptionMiddleware>();        // 2. Catch all errors
app.UseSecurityConfiguration(configuration);           // 3. Security headers (HSTS, etc.)
app.UseCorrelationId();                                // 4. Request tracing
app.UseObservabilityMiddleware();                      // 5. OpenTelemetry metrics/traces
app.UseResponseCompression();                          // 6. Response compression
app.UseRequestLocalization(locOptions);                // 7. Request localization
app.UseStaticFiles(staticFileOptions);                 // 8. Physical files host
app.UseCorsConfiguration(app.Environment);             // 9. CORS
app.UseBackgroundJobsConfiguration(configuration);      // 10. Hangfire/Quartz dashboard
app.UseRateLimitingConfiguration(configuration);       // 11. Rate limiting
app.UseResponseCaching();                              // 12. Response caching
app.UseMiddleware<CacheHeadersMiddleware>();           // 13. Cache headers
app.UseCookieAuth();                                   // 14. Cookie auth fallback
app.UseAuthentication();                               // 15. JWT authentication
app.UseCsrfProtection();                               // 16. CSRF validation
app.UseInputSanitization();                            // 17. HTML tag striping
app.UseAuthorization();                                // 18. RBAC validation
app.UseMiddleware<MustChangePasswordMiddleware>();     // 19. Force pass change
app.UseReplayProtection();                             // 20. Request replay protection
app.UseTenantContextValidation();                      // 21. Tenant context check
app.UseMiddleware<FieldProjectionMiddleware>();        // 22. Field-level security
app.UseRequestLogging();                               // 23. Request logging (after auth)
app.MapHealthCheckEndpoints();                         // 24. Health checks
app.UseMiddleware<ETagMiddleware>();                   // 25. ETag generation
app.MapControllers();                                  // 26. REST controllers
app.MapPrometheusScrapingEndpoint("/metrics");         // 27. Prometheus metrics
app.MapSignalRHubs();                                  // 28. SignalR hubs
app.UseGatewayConfiguration(configuration);            // 29. YARP Gateway proxy
app.Run();
```

> [!WARNING]
> 轻易更改中间件顺序将导致不可预知的安全真空或级联崩溃。

## 中间件清单摘要

| # | Middleware | Purpose | Short-Circuits? | Scope |
| --- | --- | --- | --- | --- |
| 1 | ForwardedHeaders | Reads client IP from reverse proxy headers | No | All requests |
| 2 | GlobalExceptionMiddleware | Structured error responses | On exception | All requests |
| 3 | Security Headers | HSTS, CSP, clickjacking prevention | No | All requests |
| 4 | CorrelationIdMiddleware | Distributed tracing via X-Correlation-Id | No | All requests |
| 5 | ObservabilityMiddleware | Metrics + OpenTelemetry enrichment | No | All requests |
| 6 | HTTPS Redirection | Forces HTTP to HTTPS redirection | On redirect | Production only |
| 7 | Response Compression | Brotli + Gzip compression | No | All requests |
| 8 | Request Localization | Sets culture info from Accept-Language | No | All requests |
| 9 | Static Files | Serves physical files from /api/files | On file match | Matching paths |
| 10 | CORS | Cross-origin request validation | On invalid origin | Cross-origin |
| 11 | Background Jobs Dashboard | Dashboard UI endpoint access control | On endpoint match | Dashboard path |
| 12 | Rate Limiter | Request throttling | On rate limit exceeded (429) | Configurable |
| 13 | Response Caching | GET query response caching | On cache hit | GET requests |
| 14 | CacheHeadersMiddleware | ETag conditional 304 checks | On cache hit (304) | GET requests |
| 15 | CookieAuthMiddleware | Cookie-to-Bearer fallback token injection | No | Without Auth header |
| 16 | Authentication | JWT token signature validation | No (sets User) | All requests |
| 17 | CsrfMiddleware | Double-submit cookie CSRF validation | On invalid token (403) | Mutations |
| 18 | InputSanitizationMiddleware | Strips HTML tags from JSON string properties | No | POST/PUT/PATCH/DELETE |
| 19 | Authorization | Permission/role checks | On denied (403) | Attributed endpoints |
| 20 | MustChangePasswordMiddleware | Blocks standard requests if mcp claim set | On restriction (403) | Needs password change |
| 21 | ReplayProtectionMiddleware | Nonce-based replay prevention | On duplicate nonce (409) | Mutations with nonce |
| 22 | TenantContextValidation | Scopes database context to current tenant ID | On invalid context (403) | Tenant-scoped |
| 23 | FieldProjectionMiddleware | Filters response fields by role permissions | No | GET responses |
| 24 | RequestLoggingMiddleware | Logs request metadata + audits (after auth) | No | All requests |
| 25 | HealthChecks | System health check endpoints | On match | Matching paths |
| 26 | ETagMiddleware | Computes and sets ETag headers | No | GET requests |
| 27 | Controllers | Executes endpoint business logic | Yes | Endpoint match |
| 28 | Prometheus Metrics | Exposes metrics for scraping | On match | Metrics path |
| 29 | SignalR Hubs | Real-time updates websocket hubs | On match | Hub paths |
| 30 | YARP Gateway | Microservice reverse proxy | On match | Gateway mode only |

---

## See Also

- [API 安全](../../technical-docs/04-security)
- [后端架构](../../technical-docs/02-architecture)
- [深入身份验证](../../technical-docs/04-security)

