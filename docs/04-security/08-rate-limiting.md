# Rate Limiting

> **Source**: `Extensions/RateLimitingConfiguration.cs` (13KB — one of the largest config files)
> **Depth**: All rate limiting policies with their thresholds and attack mitigation goals.

---

## Rate Limiting Architecture

```mermaid
graph TB
    REQ[Incoming Request] --> RL{Rate Limiter}
    
    RL -->|Under limit| PASS[Allow → Continue Pipeline]
    RL -->|Over limit| BLOCK[429 Too Many Requests]
    
    RL --> G[Global Policy<br/>100 req/min per IP]
    RL --> L[Login Policy<br/>5 req/min per IP]
    RL --> A[API Policy<br/>60 req/min per user]
    RL --> D[DDoS Policy<br/>1000 req/min global]
```

---

## Policies

### 1. Global Rate Limit
```csharp
options.AddFixedWindowLimiter("Global", opt =>
{
    opt.PermitLimit = 100;
    opt.Window = TimeSpan.FromMinutes(1);
    opt.QueueLimit = 0;              // No queuing — reject immediately
    opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
});
```

**Protects against**: General abuse, scraping, automated tools.

### 2. Login Rate Limit
```csharp
options.AddFixedWindowLimiter("Login", opt =>
{
    opt.PermitLimit = 5;
    opt.Window = TimeSpan.FromMinutes(1);
    opt.QueueLimit = 0;
});
```

**Protects against**: Brute force password attacks. Only 5 login attempts per minute per IP.

### 3. API Rate Limit (Per User)
```csharp
options.AddTokenBucketLimiter("API", opt =>
{
    opt.TokenLimit = 60;
    opt.ReplenishmentPeriod = TimeSpan.FromMinutes(1);
    opt.TokensPerPeriod = 60;
    opt.AutoReplenishment = true;
});
```

**Protects against**: API abuse by authenticated users.

### 4. DDoS Protection (Global)
```csharp
options.AddConcurrencyLimiter("DDoS", opt =>
{
    opt.PermitLimit = 1000;
    opt.QueueLimit = 100;
    opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
});
```

**Protects against**: Distributed denial of service.

---

## Policy Assignment

```csharp
// Applied in Program.cs
app.UseRateLimiter();

// On controllers
[HttpPost("login")]
[EnableRateLimiting("Login")]    // Strict limit for login
public async Task<IActionResult> Login(...)

[ApiController]
[EnableRateLimiting("API")]      // Standard limit for all API endpoints
public class AdminsController : ControllerBase
```

---

## Response on Rate Limit Hit

```json
// HTTP 429 Too Many Requests
{
  "type": "https://tools.ietf.org/html/rfc6585#section-4",
  "title": "Too Many Requests",
  "status": 429,
  "detail": "Rate limit exceeded. Try again later.",
  "retryAfter": 60
}
```

Headers included:
- `Retry-After: 60` — seconds until the client can retry
- `X-RateLimit-Limit: 100` — requests allowed per window
- `X-RateLimit-Remaining: 0` — requests remaining in current window

---

## Pipeline Position

```
... → CORS → BackgroundJobs → Rate Limiting → Response Caching → ...
```

Rate limiting runs BEFORE authentication because:
1. Login endpoint needs protection before any auth occurs
2. Rejecting early saves server resources
3. DDoS protection must work regardless of auth state
