# Security Headers

> **Source**: `SecurityHeadersMiddleware.cs`, `Program.cs` HSTS configuration
> **Pipeline Position**: P1 — First in middleware pipeline (before everything)
> **Depth**: Every header, its value, attack vector it prevents, and browser support.

---

## Headers Applied to Every Response

| Header | Value | Attack Prevented | Browser Support |
|--------|-------|-----------------|----------------|
| `X-Content-Type-Options` | `nosniff` | MIME type sniffing — browser guessing content type can execute uploaded files as scripts | All modern |
| `X-Frame-Options` | `DENY` | Clickjacking — embedding NEXORA in an `<iframe>` on a malicious site to trick users | All modern |
| `X-XSS-Protection` | `1; mode=block` | Reflected XSS — legacy browsers that don't support CSP | IE, older Chrome |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Information leakage — full URL (including query params) sent to external sites | All modern |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Feature abuse — malicious script accessing camera/mic/location | All modern |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'` | XSS — injecting external scripts via DOM manipulation | All modern |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | SSL stripping — downgrading HTTPS connections to HTTP | All modern |
| `Cache-Control` | `no-store` (on API responses) | Data leakage — cached sensitive API responses in browser/proxy | All |

---

## HSTS Configuration

```csharp
// Program.cs
app.UseHsts(); // Adds Strict-Transport-Security header

builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(365);  // 1 year
    options.IncludeSubDomains = true;
    options.Preload = false; // Set to true only when ready for HSTS preload list
});
```

### HSTS Behavior

```mermaid
sequenceDiagram
    participant Browser
    participant Server

    Browser->>Server: HTTP request (first visit)
    Server-->>Browser: 301 Redirect to HTTPS<br/>+ Strict-Transport-Security: max-age=31536000
    
    Note over Browser: Browser remembers HSTS for 1 year
    
    Browser->>Server: All future requests go directly to HTTPS
    Note over Browser: Even if user types http://, browser auto-upgrades
```

> **Warning**: Once HSTS is enabled with a long `max-age`, you **cannot** downgrade to HTTP without waiting for the TTL to expire. Start with a short max-age (e.g., 5 minutes) during testing.

---

## Implementation

```csharp
public class SecurityHeadersMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        context.Response.Headers["X-Content-Type-Options"] = "nosniff";
        context.Response.Headers["X-Frame-Options"] = "DENY";
        context.Response.Headers["X-XSS-Protection"] = "1; mode=block";
        context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
        context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
        
        // CSP is intentionally lenient for development
        // Tighten for production by removing 'unsafe-inline'
        context.Response.Headers["Content-Security-Policy"] = 
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'";

        await _next(context);
    }
}
```

---

## Attack Vectors Prevented

| Attack | Without Header | With Header |
|--------|---------------|-------------|
| **Clickjacking** | Attacker embeds `/api/admins/delete/123` in hidden iframe | `X-Frame-Options: DENY` blocks all iframe embedding |
| **MIME Sniffing** | Uploaded `.txt` file with JS content executed as script | `nosniff` forces browser to trust `Content-Type` header |
| **SSL Stripping** | Man-in-the-middle downgrades HTTPS → HTTP | HSTS forces HTTPS for 1 year, even on first character typed |
| **Information Leakage** | Full URL with tokens sent to third-party analytics | `Referrer-Policy` sends only origin (e.g., `https://nexora.com`) |
| **Feature Abuse** | Injected script accesses user's webcam | `Permissions-Policy` disables camera/mic/location APIs entirely |
