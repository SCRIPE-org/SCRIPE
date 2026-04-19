---
title: "Security Overview"
description: "5-layer defense strategy, security features, CORS configuration, rate limiting, and password policies."
category: "security"
order: 1
last_updated: "2026-02-19"
---

# Security Overview

5-layer defense strategy, security features, CORS configuration, rate limiting, and password policies.

NEXORA implements a defense-in-depth security strategy with five layers: network protection, authentication, authorization, data isolation, and audit logging. Every request passes through multiple security checks before reaching business logic.

## Security Defense Layers

**Flow Description:**

- Layer 1: Network (CORS + HSTS + Rate Limiting) ➔ Layer 2: Authentication (JWT + 2FA + Lockout)
- Layer 2: Authentication (JWT + 2FA + Lockout) ➔ Layer 3: Authorization (RBAC + Permissions)
- Layer 3: Authorization (RBAC + Permissions) ➔ Layer 4: Data (Tenant Isolation + Encryption)
- Layer 4: Data (Tenant Isolation + Encryption) ➔ Layer 5: Audit (Full Event Logging + Real-time)

```mermaid
graph TD
    l1["Layer 1: Network (CORS + HSTS + Rate Limiting)"]
    l2["Layer 2: Authentication (JWT + 2FA + Lockout)"]
    l3["Layer 3: Authorization (RBAC + Permissions)"]
    l4["Layer 4: Data (Tenant Isolation + Encryption)"]
    l5["Layer 5: Audit (Full Event Logging + Real-time)"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
```

## Security Features

### 🔑 JWT Authentication
Short-lived access tokens (15 min) with automatic refresh. HMAC-SHA256 signing with configurable secret.

### 🔑 Two-Factor Auth
TOTP-based 2FA with QR code setup. Optional per-user, enforceable per-tenant or globally.

### 🔑 RBAC Permissions
A complete PBAC enforcement engine executing Role-Based (RBAC), Group-Based (GBAC), and Attribute/Field-Based (ABAC) rules instantly via zero-latency server-side JWT caching.

### 🔑 Rate Limiting
4-tier rate limiting: global DDoS, per-IP, per-endpoint, and authentication-specific.

### 🔑 Audit Logging
Every action logged with who, what, when, where. Real-time SignalR broadcasting.

### 🔑 CORS Configuration
Strict origin validation in production. Open CORS for localhost in development.

## CORS Configuration

CORS policies differ between development and production environments. In development, all localhost origins are allowed. In production, only explicitly configured origins are accepted.

#### Development

```csharp
// Development: Open CORS for local testing
policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials();
```

#### Production

```csharp
// Production: Strict CORS with specific origins
var allowedOrigins = configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>();

policy.WithOrigins(allowedOrigins)
      .WithMethods("GET", "POST", "PUT", "DELETE")
      .WithHeaders("Content-Type", "Authorization")
      .AllowCredentials();
```

## Rate Limiting Policies

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## Password Policies

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> Always review security settings before deploying to production. Change default secrets, configure CORS origins, and set appropriate rate limits. Enable 2FA for all admin accounts.

