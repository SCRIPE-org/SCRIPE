# Authentication Flow

> **Source**: `AdminAuthController.cs` (16KB), `UserAuthController.cs` (16KB), `CookieAuthMiddleware.cs` (13KB)
> **Depth**: JWT generation, refresh token rotation, httpOnly cookie strategy.

---

## Authentication Architecture

```mermaid
sequenceDiagram
    participant Client
    participant CookieAuth as CookieAuthMiddleware
    participant Controller as AdminAuthController
    participant Service as AdminSecurityService
    participant DB as Database
    
    Client->>CookieAuth: POST /api/admin/auth/login {email, password}
    CookieAuth->>Controller: Forward
    Controller->>Service: ValidateCredentials(email, password)
    Service->>DB: FindAdmin(email)
    Service->>Service: BCrypt.Verify(password, hash)
    Service->>Service: Generate JWT (AccessToken)
    Service->>Service: Generate RefreshToken
    Service->>DB: Save RefreshToken
    Controller->>CookieAuth: Response {accessToken, refreshToken}
    
    Note over CookieAuth: INTERCEPT! Extract refreshToken
    CookieAuth->>CookieAuth: Set httpOnly cookie
    CookieAuth->>CookieAuth: Remove refreshToken from body
    CookieAuth->>Client: {accessToken} + Set-Cookie: refreshToken=xxx
```

---

## JWT Token Structure

### Access Token (Short-lived: 15 minutes)

```json
{
  "sub": "admin-guid-here",         // ClaimTypes.NameIdentifier
  "email": "admin@company.com",     // ClaimTypes.Email
  "name": "John Doe",               // ClaimTypes.Name
  "tenant_id": "tenant-guid-here",  // Custom claim
  "admin": "true",                  // ⚠️ CRITICAL: Required for DynamicPermissionPolicyProvider
  "super_admin": "true",            // Optional: super admin flag
  "permissions": ["admins.view", "admins.create", ...], // Array claim
  "iss": "NEXORA",
  "aud": "NEXORA-Client",
  "exp": 1708531200,                // 15 min from issue
  "iat": 1708530300
}
```

### Refresh Token (Long-lived: 7 days)
- Stored as a random string in the database
- Set as httpOnly cookie by `CookieAuthMiddleware`
- JavaScript cannot access it (XSS protection)

---

## Token Refresh Flow

```mermaid
sequenceDiagram
    participant Client
    participant CookieAuth as CookieAuthMiddleware
    participant Controller as AdminAuthController
    participant DB as Database
    
    Client->>CookieAuth: POST /api/admin/auth/refresh
    Note over Client: Browser sends httpOnly cookie automatically
    CookieAuth->>Controller: Forward (cookie extracted)
    Controller->>DB: Find RefreshToken
    
    alt Token Valid
        Controller->>DB: Revoke old RefreshToken
        Controller->>DB: Create new RefreshToken
        Controller->>Controller: Generate new AccessToken
        CookieAuth->>Client: {accessToken} + Set-Cookie: newRefreshToken
    else Token Invalid/Expired/Revoked
        Controller->>Client: 401 Unauthorized
    end
```

### Token Rotation

Every refresh operation:
1. **Revokes** the used refresh token (`IsRevoked = true`)
2. **Creates** a new refresh token with fresh expiry
3. This prevents token reuse attacks — a stolen refresh token becomes useless after one use

---

## httpOnly Cookie Configuration

```csharp
new CookieOptions
{
    HttpOnly = true,                    // JavaScript cannot read
    Secure = true,                       // HTTPS only
    SameSite = SameSiteMode.Strict,     // No cross-site requests
    Path = "/api/auth",                  // Only sent to auth endpoints
    Expires = DateTimeOffset.UtcNow.AddDays(7)  // Matches refresh token expiry
}
```

---

## OTP (Two-Factor) Flow

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant Email
    participant DB
    
    Admin->>API: POST /login {email, password}
    API->>DB: Validate credentials
    API->>API: Generate 6-digit OTP
    API->>DB: Save OtpCode (5 min expiry)
    API->>Email: Send OTP to admin email
    API->>Admin: {requiresOtp: true}
    
    Admin->>API: POST /verify-otp {email, code}
    API->>DB: Find OtpCode, check expiry
    alt Valid OTP
        API->>DB: Mark OTP as used
        API->>Admin: {accessToken} + Set-Cookie
    else Invalid/Expired
        API->>Admin: 401 Unauthorized
    end
```

---

## Security Protections

| Attack | Protection | Mechanism |
|--------|-----------|-----------|
| XSS token theft | httpOnly cookies | JS can't read refresh token |
| CSRF | SameSite=Strict + CSRF middleware | Double-submit cookie |
| Token replay | Refresh token rotation | Used tokens are revoked |
| Brute force | Rate limiting on login | Per-IP + global limits |
| Session fixation | New token per refresh | Old tokens invalidated |
