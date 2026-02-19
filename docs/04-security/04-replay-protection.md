# Replay Protection Middleware

> **Source**: `ReplayProtectionMiddleware.cs` (137 lines, 4.8KB)
> **Pipeline Position**: P6.3 — AFTER `UseAuthentication` / `UseAuthorization`
> **Depth**: Complete implementation with every code path, error codes, and cache strategy.

---

## Purpose

Prevents attackers from intercepting valid requests and re-sending them (replay attacks). Uses a two-factor validation: **timestamp freshness** + **nonce uniqueness**.

## Architecture

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant MW as ReplayProtectionMiddleware
    participant Cache as ICacheService
    participant API as Controller

    Client->>MW: POST /api/admins<br/>X-Request-Timestamp: 1707849600000<br/>X-Request-Nonce: uuid-v4
    MW->>MW: Is method safe? (GET/HEAD/OPTIONS → skip)
    MW->>MW: Is user authenticated? (No → skip)
    MW->>MW: Are headers present? (No → skip, gradual rollout)
    MW->>MW: Parse timestamp → valid long?
    MW->>MW: |server_time - timestamp| < 5 min?
    MW->>Cache: GET replay-nonce:{nonce}
    Cache-->>MW: null (first time)
    MW->>Cache: SET replay-nonce:{nonce} = "1" (TTL: 10min)
    MW->>API: Forward request
    
    Note right of Client: Same request replayed:
    Client->>MW: POST /api/admins (same nonce)
    MW->>Cache: GET replay-nonce:{nonce}
    Cache-->>MW: "1" (exists!)
    MW-->>Client: 409 Conflict - REQUEST_REPLAY_DETECTED
```

## Configuration Constants

```csharp
private static readonly TimeSpan MaxClockSkew = TimeSpan.FromMinutes(5);
private static readonly TimeSpan NonceCacheTtl = TimeSpan.FromMinutes(10);
```

| Constant | Value | Security Rationale |
|----------|-------|-------------------|
| `MaxClockSkew` | 5 minutes | Allows clock drift between client/server but rejects stale requests |
| `NonceCacheTtl` | 10 minutes | 2× the `MaxClockSkew` ensures nonces outlive valid timestamp windows |

## Skip Rules (In Order)

The middleware skips validation for these cases:

| Skip Rule | Condition | Reason |
|-----------|-----------|--------|
| 1. Safe HTTP methods | `GET`, `HEAD`, `OPTIONS` | No state changes — replay is harmless |
| 2. Unauthenticated | `Identity.IsAuthenticated != true` | No session to protect — CSRF middleware handles login |
| 3. Missing headers | `X-Request-Timestamp` or `X-Request-Nonce` absent | Gradual rollout — old clients still work (logged) |

> **⚠️ Gradual Rollout**: Missing headers don't block the request. This allows incremental frontend deployment without breaking existing clients. Once all frontends are updated, this can be changed to reject requests missing headers.

## Validation Steps

### Step 1: Timestamp Parsing

```csharp
if (!long.TryParse(timestampHeader, out var timestampMs))
{
    // 400 Bad Request — INVALID_TIMESTAMP
    // Malformed header, cannot parse as epoch milliseconds
}
```

### Step 2: Clock Drift Check

```csharp
var requestTime = DateTimeOffset.FromUnixTimeMilliseconds(timestampMs);
var serverTime = DateTimeOffset.UtcNow;
var drift = (serverTime - requestTime).Duration(); // Absolute difference

if (drift > MaxClockSkew)
{
    // 400 Bad Request — STALE_REQUEST
    // Request is older than 5 minutes
    _logger.LogWarning("stale request ({DriftSeconds}s drift) for {Method} {Path}");
}
```

### Step 3: Nonce Uniqueness

```csharp
var cacheKey = $"replay-nonce:{nonceHeader}";
var existingNonce = await cache.GetAsync<string>(cacheKey);

if (existingNonce is not null)
{
    // 409 Conflict — REQUEST_REPLAY_DETECTED
    // This exact nonce was already used
    _logger.LogWarning("duplicate nonce {Nonce} for {Method} {Path}");
}

// Store nonce to block future replays (TTL = 10 minutes)
await cache.SetAsync(cacheKey, "1", NonceCacheTtl);
```

## Error Response Format

All error responses use a consistent JSON structure:

```json
// 400 — Invalid timestamp
{"statusCode":400,"errorCode":"INVALID_TIMESTAMP","message":"Invalid request timestamp"}

// 400 — Stale request (clock drift > 5 min)
{"statusCode":400,"errorCode":"STALE_REQUEST","message":"Request timestamp is too old"}

// 409 — Replay detected (duplicate nonce)
{"statusCode":409,"errorCode":"REQUEST_REPLAY_DETECTED","message":"Duplicate request detected"}
```

## Frontend Implementation

The frontend must send two headers on every mutating request:

```typescript
// API interceptor
const headers = {
  'X-Request-Timestamp': Date.now().toString(),
  'X-Request-Nonce': crypto.randomUUID(),
};
```

## Cache Backend Implications

| Cache Provider | Behavior |
|---------------|----------|
| **In-Memory** | Nonces per-instance. In multi-instance deployments, same nonce can succeed on different instances |
| **Redis** | Shared nonces. True replay protection across all instances |

> **Production Requirement**: Redis cache is **required** for replay protection in multi-instance deployments. In-memory cache only protects against replays hitting the same server instance.

## Registration

```csharp
// Program.cs — must be AFTER UseAuthorization()
app.UseAuthorization();
app.UseReplayProtection(); // ← Extension method UseMiddleware<ReplayProtectionMiddleware>()
```
