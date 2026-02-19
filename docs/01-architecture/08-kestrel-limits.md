# Kestrel Server Limits

> **Source**: `Program.cs` Lines 20-26
> **Depth**: Every limit value, its security purpose, and tuning guidelines.

---

## Configured Limits

```csharp
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 30 * 1024 * 1024; // 30 MB
    options.Limits.MaxConcurrentConnections = 1000;
    options.Limits.RequestHeadersTimeout = TimeSpan.FromSeconds(30);
});
```

---

## Limit Details

### MaxRequestBodySize: 30 MB

| Aspect | Detail |
|--------|--------|
| **Value** | 31,457,280 bytes (30 × 1024 × 1024) |
| **Purpose** | Allow file uploads (tenant logos, admin images, exports) |
| **Attack Prevention** | Prevents memory exhaustion from oversized request bodies |
| **Default (ASP.NET)** | 28.6 MB — we increase slightly for larger image uploads |

**Affected Endpoints**:
- `POST /api/uploads` — General file uploads
- `POST /api/admin-images` — Admin profile images
- `POST /api/tenant-logos` — Tenant branding logos

**Tuning**: If you need to support larger files (e.g., document management), increase this value. Consider using chunked uploads for files > 100MB.

### MaxConcurrentConnections: 1000

| Aspect | Detail |
|--------|--------|
| **Value** | 1000 simultaneous connections |
| **Purpose** | Prevents connection exhaustion DDoS attacks |
| **Default (ASP.NET)** | Unlimited — this is a security hardening |
| **Includes** | HTTP + WebSocket (SignalR) connections |

**Tuning**: For high-traffic deployments, scale horizontally (multiple instances behind a load balancer) rather than increasing this limit.

### RequestHeadersTimeout: 30 seconds

| Aspect | Detail |
|--------|--------|
| **Value** | 30 seconds |
| **Purpose** | Kills slowloris attacks (attacker sends headers very slowly) |
| **Default (ASP.NET)** | 30 seconds (same as our config — explicit for documentation) |

**Attack Scenario**:
```
Attacker opens connection
Sends 1 byte per second
Without timeout: connection held indefinitely
With 30s timeout: connection killed after 30 seconds
```

---

## Limits NOT Configured (Using Defaults)

| Limit | Default Value | Notes |
|-------|---------------|-------|
| `MinRequestBodyDataRate` | 240 bytes/sec | Kills slow-read attacks |
| `MinResponseDataRate` | 240 bytes/sec | Kills slow-write attacks |
| `MaxConcurrentUpgradedConnections` | Unlimited | WebSocket connections |
| `KeepAliveTimeout` | 2 minutes | HTTP keep-alive duration |
| `MaxRequestHeadersTotalSize` | 32 KB | Max total header size |
| `MaxRequestLineSize` | 8 KB | Max URL length |

---

## Production Recommendations

For production deployments behind a reverse proxy (IIS, Nginx, Azure App Service):

1. The reverse proxy should enforce its own limits
2. Kestrel limits act as a **second line of defense**
3. Consider reducing `MaxConcurrentConnections` if behind a load balancer that manages connection pooling
