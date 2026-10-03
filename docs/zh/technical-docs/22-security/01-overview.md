# 安全概述

五层纵深防御策略、安全特性、CORS 配置、限流与密码策略。

SCRIPE 采用纵深防御 (Defense-in-depth) 策略，分为：网络保护、身份验证、授权、数据隔离和审计日志。

## 安全防御层

**Security Defense Layers**

```mermaid
graph TD
    l1["Layer 1: Network (CORS + HSTS + Rate Limiting)"]
    l2{{"Layer 2: Authentication (JWT + 2FA + Lockout)"}}
    l3(["Layer 3: Authorization (RBAC + Permissions)"])
    l4(["Layer 4: Data (Tenant Isolation + Encryption)"])
    l5(["Layer 5: Audit (Full Event Logging + Real-time)"])
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
```

## 安全特性

### lock JWT 认证

短期访问令牌自动刷新，使用 HMAC-SHA256 签名。

### shield 双因素认证 (2FA)

基于 TOTP 的 2FA 以及备用恢复代码。

### key RBAC 权限

基于策略的 PBAC 引擎，统一管理 RBAC、GBAC 和 ABAC，实现零延迟内存校验。

### clock 限流 (Rate Limiting)

四层限流防御：全局 DDoS、单 IP、特定端点以及登录重试限制。

### eye 审计日志

所有的增删改查都被持久化记录，支持 SignalR 实时广播。

### globe CORS 配置

生产环境严格校验来源，开发环境开放 Localhost。

## CORS 跨域配置

针对开发和生产环境提供截然不同的 CORS 策略保障安全。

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

## 限流策略

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## 密码策略

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> 部署到生产环境前，务必审查并修改默认的安全机密配置 (Secrets) 及 CORS 源。

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-module-identity)
- [角色与权限 (RBAC)](../../technical-docs/03-module-identity)

