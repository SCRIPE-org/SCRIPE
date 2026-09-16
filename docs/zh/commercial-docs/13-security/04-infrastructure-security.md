# 边界与基础设施安全

深入探究外部防御边界：速率限制、CORS、输入验证以及物理基础设施强化。

安全性不能是应用层事后才补上的附加品。SCRIPE 在基础设施层面强化了外围防线，建立起对抗大规模 DDoS 攻击、跨站脚本 (XSS) 和未经授权的网络穿透的强大盾牌。

## 严格的跨域策略 (CORS)

彻底阻止跨域泄漏。SCRIPE 的默认 CORS 策略已用严格的白名单范式锁定，立即拒绝任何来自不受信任域的未授权浏览器预检 (pre-flight) 请求。

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## 分布式节流

从容应对突发的流量激增和暴力扫描。SCRIPE 包含支持分布式的、由 Redis 支撑的速率限制功能，该功能在恶意 IP 地址或特定 JWT 耗尽数据库连接池之前就会对其进行动态节流 (throttling)。

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## 坚不可摧的 CSP 标头

我们预配置的 Content Security Policy (CSP) 标头在数学上消除了大量 XSS 漏洞，它精确规定了浏览器在法律上被允许执行哪些外部脚本、字体和样式表。

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## 拓扑屏蔽

### shield 强制执行 TLS 1.3

强制实施最高级别的加密套件，同时强烈拒绝 TLS 1.1 或 SSLv3 等过时且不安全的协议。

### server 代理标头验证

使用经过严格验证的 X-Forwarded-For 标头安全解析负载均衡器背后的原始客户端 IP，从而防止 IP 欺骗。

### zap 第 4 层 IP 白名单

将高度敏感的管理端点严格限制为仅源自您企业 VPN 或物理办公室子网的流量。

### building 微分段 (Micro-Segmentation)

将数据库和后台工作进程隔离在私有、不可路由且与公共互联网完全断开的子网中。

## 零信任密钥管理

硬编码的密码是灾难性的漏洞。SCRIPE 配置管道会在系统启动时原生拦截并从企业密钥管理器中动态注入安全字符串。

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> 警告：在未咨询您的 CISO（首席信息安全官）的情况下禁用这些默认防御机制将大幅增加您组织的攻击面。

---

## See Also

- [数据保护与隐私](../../commercial-docs/13-security)
- [合规准备就绪](../../commercial-docs/13-security)

