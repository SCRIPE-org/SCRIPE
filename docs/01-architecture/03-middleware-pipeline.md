# Middleware Pipeline — The 10 Guards of NEXORA

> **Source**: `Host/API/Middleware/` — 10 files, ~52KB total
> **Depth**: Every middleware dissected with flow diagrams, edge cases, and ordering constraints.

---

## Pipeline Overview

NEXORA uses **10 custom middleware** components arranged in a precise order. Each middleware is a "guard" that inspects, modifies, or rejects HTTP requests.

```mermaid
graph TB
    REQ[HTTP Request] --> GE[GlobalException<br/>3KB]
    GE --> SEC[Security Headers]
    SEC --> CID[CorrelationId<br/>2KB]
    CID --> OBS[Observability<br/>6KB]
    OBS --> COMP[Compression]
    COMP --> LOC[Localization]
    LOC --> SF[Static Files]
    SF --> CORS[CORS]
    CORS --> RL[Rate Limiting<br/>13KB]
    RL --> CH[CacheHeaders<br/>2KB]
    CH --> CA[CookieAuth<br/>13KB]
    CA --> AUTH[Authentication]
    AUTH --> AUTHZ[Authorization]
    AUTHZ --> CSRF[CSRF<br/>5KB]
    CSRF --> RP[ReplayProtection<br/>5KB]
    RP --> TCV[TenantContext<br/>3KB]
    TCV --> FP[FieldProjection<br/>8KB]
    FP --> RLOG[RequestLogging<br/>8KB]
    RLOG --> ETAG[ETag<br/>3KB]
    ETAG --> CTRL[Controllers]

    style CA fill:#ff6b6b,color:#fff
    style CSRF fill:#ff6b6b,color:#fff
    style GE fill:#4ecdc4,color:#fff
    style FP fill:#ffe66d,color:#333
```

---

## 1. GlobalExceptionMiddleware (3KB)

**File**: `Middleware/GlobalExceptionMiddleware.cs`
**Position**: FIRST — wraps everything
**Security Tag**: `S0.20`

### What It Does
Catches **ALL** unhandled exceptions and converts them to standardized `ProblemDetails` responses. Prevents stack trace leakage in production.

### Behavior
```
Exception thrown anywhere in pipeline
    ↓
GlobalExceptionMiddleware catches it
    ↓
Logs the exception with full context
    ↓
Returns RFC 7807 ProblemDetails JSON
    ↓
Client receives clean error, no stack trace
```

### Why First
If any other middleware throws (e.g., a malformed JWT causes `Authentication` to crash), this catches it. No exception escapes to the raw Kestrel handler.

---

## 2. CorrelationIdMiddleware (2KB)

**File**: `Middleware/CorrelationIdMiddleware.cs`
**Position**: Before logging — ensures all logs have a correlation ID

### What It Does
1. Reads `X-Correlation-Id` header from the request (if present)
2. Generates a new `Guid` if not present
3. Stores it in `HttpContext.Items` for downstream access
4. Adds `X-Correlation-Id` to the response headers
5. Pushes it to Serilog's `LogContext` so every log line includes it

### Why This Position
Must run before `ObservabilityMiddleware` and `RequestLogging` so that all tracing and audit logs are tagged with the same correlation ID.

---

## 3. CacheHeadersMiddleware (2KB)

**File**: `Middleware/CacheHeadersMiddleware.cs`

### What It Does
Sets appropriate `Cache-Control` headers on responses based on content type and route patterns. Works in conjunction with the `[ResponseCache]` attribute on controllers.

---

## 4. CookieAuthMiddleware (13KB — 2nd Largest)

**File**: `Middleware/CookieAuthMiddleware.cs`
**Security Tag**: `P5.2`

### What It Does
Intercepts authentication responses (login/refresh) to:
1. Extract the `refreshToken` from the JSON response body
2. Set it as an **httpOnly, Secure, SameSite=Strict** cookie
3. Remove the refresh token from the response body (client never sees it in JS)

### The Interception Flow

```mermaid
sequenceDiagram
    participant Client
    participant CookieAuth
    participant AuthController
    
    Client->>CookieAuth: POST /api/auth/login
    CookieAuth->>AuthController: Forward request
    AuthController->>CookieAuth: Response { accessToken, refreshToken }
    
    Note over CookieAuth: Intercept response!
    CookieAuth->>CookieAuth: Extract refreshToken
    CookieAuth->>CookieAuth: Set httpOnly cookie
    CookieAuth->>CookieAuth: Remove refreshToken from body
    CookieAuth->>Client: Response { accessToken } + Set-Cookie header
```

### Why BEFORE Authentication
The `CookieAuth` middleware uses `Response.OnStarting()` to intercept the response before it's sent. If it ran after `Authentication`, the response might already be committed, and cookie headers can't be added.

### Cookie Properties
```csharp
new CookieOptions
{
    HttpOnly = true,    // JavaScript can't read it
    Secure = true,      // HTTPS only
    SameSite = SameSiteMode.Strict,  // No cross-site requests
    Path = "/api/auth", // Only sent to auth endpoints
    Expires = DateTimeOffset.UtcNow.AddDays(7)
}
```

---

## 5. CsrfMiddleware (5KB)

**File**: `Middleware/CsrfMiddleware.cs`
**Security Tag**: `P6.1`

### What It Does
Implements **double-submit cookie** CSRF protection:
1. On GET requests: Sets a CSRF token cookie
2. On mutating requests (POST/PUT/DELETE): Validates that the `X-CSRF-Token` header matches the cookie value

### Why AFTER Authorization
The CSRF middleware needs `HttpContext.User` to be populated to determine if the request is authenticated. For unauthenticated requests (public endpoints), CSRF validation is skipped.

---

## 6. ReplayProtectionMiddleware (5KB)

**File**: `Middleware/ReplayProtectionMiddleware.cs`
**Security Tag**: `P6.3`

### What It Does
Prevents request replay attacks by validating:
1. **Timestamp**: Request must have `X-Timestamp` header within acceptable drift (e.g., ±5 minutes)
2. **Nonce**: `X-Nonce` header must be unique (checked against a cache)

### Attack Prevention
```
Attacker captures: POST /api/users { ... }
Attacker replays same request
    ↓
ReplayProtection checks nonce
    ↓
Nonce already used → 403 Forbidden
```

---

## 7. TenantContextMiddleware (3KB)

**File**: `Middleware/TenantContextMiddleware.cs`

### What It Does
Validates that the authenticated user has permission to access the requested tenant context. If an admin tries to switch to a tenant they don't belong to, returns `403 Forbidden`.

### Why After Auth
Needs `HttpContext.User` claims to determine the user's tenant and super-admin status.

---

## 8. FieldProjectionMiddleware (8KB — Complex)

**File**: `Middleware/FieldProjectionMiddleware.cs`

### What It Does
Filters response JSON fields based on the authenticated user's role permissions. If a role has `restrictedFields` defined, those fields are removed from API responses.

### The Interception Flow
```mermaid
sequenceDiagram
    participant Client
    participant FieldProjection
    participant Controller
    
    Client->>FieldProjection: GET /api/users
    FieldProjection->>Controller: Forward request
    Controller->>FieldProjection: Response { id, email, salary, ssn }
    
    Note over FieldProjection: Check user's restrictedFields
    Note over FieldProjection: Role restricts: [salary, ssn]
    FieldProjection->>FieldProjection: Remove restricted fields
    FieldProjection->>Client: Response { id, email }
```

### How It Works
1. Captures the response body into a `MemoryStream`
2. Deserializes the JSON
3. Reads the user's `restrictedFields` from their role
4. Recursively removes restricted properties from the JSON tree
5. Writes the filtered JSON back to the response

### Performance Note
This middleware adds overhead because it buffers the entire response. It only activates when the user's role has `restrictedFields` configured.

---

## 9. RequestLoggingMiddleware (8KB)

**File**: `Middleware/RequestLoggingMiddleware.cs`

### What It Does
Creates detailed audit log entries for every HTTP request, including:
- HTTP method, path, query string
- User ID, tenant ID (from JWT claims)
- Request/response body (configurable, sensitive fields redacted)
- Duration in milliseconds
- IP address, user agent

### Configurable Behavior
```json
{
  "AuditOptions": {
    "LogGetRequests": false  // Toggle GET request logging per environment
  }
}
```

### Why After Auth
Needs the authenticated user's identity to attribute the audit log entry.

---

## 10. ETagMiddleware (3KB)

**File**: `Middleware/ETagMiddleware.cs`

### What It Does
Generates `ETag` headers for GET responses by hashing the response body. On subsequent requests with `If-None-Match`, returns `304 Not Modified` if the content hasn't changed.

### Why Near the End
Must wrap controller execution to access the response body for hashing.

---

## File Size Summary

| Middleware | File Size | Complexity |
|-----------|-----------|------------|
| `CookieAuthMiddleware.cs` | **13KB** | 🔴 Very High — response interception, cookie management |
| `RateLimitingConfiguration.cs` | **13KB** | 🔴 Very High — multiple policy definitions |
| `RequestLoggingMiddleware.cs` | **8KB** | 🟡 High — full request/response capture |
| `FieldProjectionMiddleware.cs` | **8KB** | 🟡 High — JSON tree manipulation |
| `ReplayProtectionMiddleware.cs` | **5KB** | 🟡 Medium — nonce caching |
| `CsrfMiddleware.cs` | **5KB** | 🟡 Medium — double-submit cookie |
| `GlobalExceptionMiddleware.cs` | **3KB** | 🟢 Low — catch + format |
| `ETagMiddleware.cs` | **3KB** | 🟢 Low — hash + compare |
| `TenantContextMiddleware.cs` | **3KB** | 🟢 Low — permission check |
| `CorrelationIdMiddleware.cs` | **2KB** | 🟢 Low — header read/write |
| `CacheHeadersMiddleware.cs` | **2KB** | 🟢 Low — header set |
