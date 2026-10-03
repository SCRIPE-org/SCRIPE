# 零信任安全态势

SCRIPE 的多层级、纵深防御安全边界的全面解析，可从路由层一直保护到持久化层。

我们不信任网络，不信任客户端，也不信任有效载荷 (payload)。SCRIPE 建立在零信任架构方法论之上，在应用矩阵的每一个边界强制执行积极的安全协议。

## 严格的管道验证

每一个 API 请求都会被 FluentValidation 引擎立即评估。如果有效载荷违反了领域约束（例如，无效的电子邮件格式，数字超出范围），管道将在控制器被实例化之前立即以 400 错误请求 (Bad Request) 拒绝该有效载荷。

**9-Layer Security Architecture**

```mermaid
graph TD
    l1["L1: TLS 1.3 Transport Encryption"]
    l2(["L2: Rate Limiting & IP Filtering (7-tier)"])
    l3(["L3: JWT Authentication + 2FA"])
    l4{{"L4: CSRF Token Validation (timing-safe)"}}
    l5{{"L5: Input Sanitization (HTML stripping)"}}
    l6(["L6: RBAC + Field-Level Authorization"])
    l7{{"L7: Anti-Replay (Mandatory Nonce + Timestamp)"}}
    l8(["L8: Response Field Projection"])
    l9["L9: Comprehensive Audit Trail"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
    l8 --> l9
```

## 纵深防御矩阵

| Layer | Purpose | Technology |
| --- | --- | --- |
| Transport | Encrypt all data in transit | TLS 1.3, HSTS forced in production |
| Rate Limiting | Prevent brute force & DDoS | 7-tier ASP.NET Core Rate Limiting |
| Authentication | Verify user identity | JWT + refresh cookies, BCrypt-12, 2FA TOTP |
| CSRF Protection | Prevent cross-site request forgery | Double-submit cookie (timing-safe comparison) |
| Input Sanitization | Prevent XSS at backend level | HTML tag stripping on all JSON inputs |
| Authorization | Control resource access | Policy-based RBAC, field projections |
| Anti-Replay | Prevent request replay attacks | Mandatory nonce + timestamp validation |
| Field Projection | Hide sensitive fields per role | Custom middleware, per-entity config |
| Audit Trail | Record all security events | 4-source pipeline, SignalR streaming |

## 防御性 HTTP 标头

<!-- Security Headers Applied to Every Response -->
```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## 合规的基础

### shield SOX 合规触发器

在财务审计日志中提供数学意义上的不可变性 (Immutability)，以支持高度受监管的环境。

### globe GDPR 被遗忘权

开箱即用地支持严格的 PII（个人身份信息）匿名化和硬删除协议。

### building SOC 2 Type II 就绪

内置的法证级审计跟踪和严格的数据隔离机制可加速您成功通过 SOC 2 审计。

---

## See Also

- [身份验证与安全](../../commercial-docs/23-security)
- [数据保护与隐私](../../commercial-docs/23-security)

