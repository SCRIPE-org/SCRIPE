# 审计与合规引擎

法证级审计管道，零数据丢失地捕获 HTTP 请求、实体快照和安全操作。

数据治理是不容妥协的。NEXORA 具有在后台线程运行的军用级审计日志系统，该系统可以在不降低 API 性能的情况下捕获整个单体应用中的每一次变更、身份验证尝试和关键读取。

## 异步捕获管道

审计管道构建在 Entity Framework Core 的拦截器约束模型之上，在数据变更前后拍摄实体的时态快照。变更会被序列化为 JSON 并不可变地存储。

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## 捕获的四大支柱

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## 为合规而生

NEXORA 提供了实现 ISO 27001、SOC 2、HIPAA 和 GDPR 合规性的统包方案。凭借不可变的事件捕获、有保证的归因和严格的隔离，审计人员可以立即验证您租户数据的完整性。

| Framework | Requirement | NEXORA Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## 实时可观测性

以透明的可观测性监控您的系统运行。Webhook 集成和 SignalR 流能即时传递法证级洞察，使您的 DevSecOps 团队能够主动而非被动地做出响应。

### zap 实时 SignalR 流

通过受保护的 WebSockets 实时监控整个平台上的管理和安全事件流。

### bar-chart 可视化仪表板

使用我们基于 Vue/Next.js 的高性能报告仪表板，立即深入分析数 GB 的审计数据。

### shield 实时警报

当特定的高权限审计阈值被突破时，通过 Webhooks 或 Slack 自动触发安全警报。

### database 自适应保留策略

配置冷存储策略，根据您特定的合规时间限制自动归档或清除审计日志。

## 法证导出与 SIEM

将海量审计数据集直接导出为加密的 CSV 或 Excel 格式，或者安全地将其流式传输到您现有的 SIEM 解决方案（如 Splunk 或 Datadog）。

---

## See Also

- [零信任安全态势](../../commercial-docs/13-security)
- [企业级多租户](../../commercial-docs/12-enterprise)

