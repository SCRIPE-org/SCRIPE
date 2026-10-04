# 合规准备就绪

预配置的技控措施，实现 ISO 27001、SOC 2 和 GDPR 的极速认证。

监管框架要求严格的数据治理。SCRIPE 通过在应用程序架构深处嵌入军用级审计、加密和隐私控制措施，加速了您的认证之路。

## 加速框架支持

实现合规性通常会使工程路线图脱轨数月。SCRIPE 通过将最困难的技术控制措施直接内置到基础框架中，极大地缩短了这条曲线。

| Framework | Focus Area | SCRIPE Coverage | Ready |
| --- | --- | --- | --- |
| SOX | Financial controls & audit trail | Full audit pipeline, entity change tracking | ✓ |
| GDPR | Data privacy & right to be forgotten | Soft delete, data export, consent tracking | ✓ |
| SOC 2 Type II | Security, availability, integrity | 8-layer security, health checks, audit | ✓ |
| ISO 27001 | Information security management | Access control, encryption, monitoring | ✓ |
| HIPAA | Protected health information | Field-level security, audit trail, encryption | ✓ |
| PCI-DSS | Payment card data security | Encryption, access control, anti-replay | Partial |
| CCPA | California consumer privacy | Data export, deletion, consent management | ✓ |

## 即时证据工件

审计员不想要承诺；他们想要证据。SCRIPE 提供了关于每一次 API 调用、权限提升和数据突变的防篡改、可导出的日志，将需要 6 个月的 SOC 2 准备工作转化为只需 2 周的例行公事。

1. Every API request logged with user context, IP, timestamp, and response code
2. Every entity change tracked with before/after values and the user who made the change
3. Every security event (login, logout, failed auth, permission changes) recorded
4. Every business operation tagged with custom audit entries
5. All audit data tenant-scoped — no cross-tenant data leakage in audit trails
6. Real-time audit streaming via SignalR for immediate visibility
7. Configurable retention policies per tenant
8. Full audit export in PDF, CSV, and Excel formats

## 映射的安全控制

| Control Category | Controls Implemented | Evidence Available |
| --- | --- | --- |
| Access Control | RBAC, field-level restrictions, MFA | User access logs, permission audit |
| Data Protection | Encryption (transit + rest), field masking | Configuration, audit trail |
| Incident Response | Security event streaming, alerting | Real-time dashboard, export |
| Change Management | Entity versioning, soft delete | Before/after tracking, timestamps |
| Network Security | TLS, CORS, CSP, rate limiting | Security headers, config |
| Availability | Health checks, circuit breakers | Uptime logs, health endpoints |

## 原生支持 GDPR 和 CCPA

### shield 编排的被遗忘权

执行全平台范围的软删除或硬删除，这些删除会自动级联到所有关系表中。

### database 即时数据可移植性

允许用户安全地以机器可读的 JSON 格式下载其完整数据足迹的加密存档。

### users 高级同意管理

跨越多个隐私政策和服务条款迭代，以编程方式跟踪、进行版本控制并强制执行用户同意。

### bar-chart 智能数据最小化

当达到保留策略时，自动使数据库中的 PII (个人身份信息) 过期或对其进行脱敏。

## 合规性捷径

| Requirement | SCRIPE Feature | Status |
| --- | --- | --- |
| Encryption at rest | AES-256 database encryption | ✓ Built-in |
| Encryption in transit | TLS 1.3 enforced | ✓ Built-in |
| Access logging | 4-source audit pipeline | ✓ Built-in |
| Password policy | Configurable complexity, history, expiry | ✓ Built-in |
| Session management | JWT + refresh tokens, revocation | ✓ Built-in |
| Data backup | Automated backup configuration | ✓ Configurable |
| Incident alerting | SignalR real-time + webhook | ✓ Built-in |

> [!WARNING]
> 免责声明：SCRIPE 提供技术基础；对于程序上的合规性，请咨询法律顾问。

---

## See Also

- [零信任安全态势](../../commercial-docs/23-security)
- [审计与合规引擎](../../commercial-docs/22-enterprise)

