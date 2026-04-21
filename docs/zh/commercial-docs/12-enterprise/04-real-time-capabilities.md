# 实时响应能力

最先进的 WebSockets 集成，可实现亚秒级实时仪表板、系统范围的广播以及协作式的在线状态跟踪。

现代企业级应用程序必须是“活的”。NEXORA 开箱即用，集成了高度优化的分布式 SignalR WebSocket 底板 (backplane)，向数以百万计的并发客户端提供双向实时通信。

## 分布式 WebSocket 底板

运行着多个 API 节点？没问题。我们预配置的 Redis 底板可透明地在整个 Kubernetes 集群中同步 WebSocket 消息，确保连接到节点 A 的用户能收到节点 B 生成的消息。

<!-- SignalR Real-Time Architecture -->
```text
┌──────────────────────────────────────────────────────┐
│                  SignalR Hub Layer                    │
│                                                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │Notification│ │   Audit    │ │  Dashboard │      │
│  │    Hub     │ │    Hub     │ │    Hub     │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │              │              │               │
│        └──────────────┼──────────────┘               │
│                       │                              │
│  ┌────────────────────▼──────────────────────┐      │
│  │       Tenant-Scoped Group Management      │      │
│  │  Users auto-join tenant group on connect  │      │
│  └───────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────┘
           │              │              │
     ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
     │  Browser  │ │  Mobile   │ │  Desktop  │
     │  Client   │ │  Client   │ │  Client   │
     └───────────┘ └───────────┘ └───────────┘
```

## 即时全局通知

该平台统一的通知中心可以立即将事务警报、审批请求和系统警告推送到 React UI 中，无需轮询服务器，大大降低了数据库负载和移动客户端的电池消耗。

| Feature | Description |
| --- | --- |
| Push notifications | Instant delivery via WebSocket — no polling required |
| Tenant isolation | Users only receive notifications for their tenant |
| Mark read/unread | Individual or bulk mark operations |
| Notification bell UI | Real-time count badge with dropdown |
| Offline queue | Missed notifications delivered on reconnect |
| Type-based channels | Subscribe to specific notification categories |

## 亚秒级实时仪表板

停止强迫您的用户刷新页面。在底层数据库指标发生改变的同一毫秒，运营仪表板即可动态重新渲染，为调度、交易和监控应用程序提供巨大的竞争优势。

### bar-chart 动态遥测渲染

在后端事件发布的瞬间，图表数据点即在屏幕上进行动画更新。

### zap 实时法证流

在关键的安全和审计日志于全球范围内发生时，将它们直接流式传输到管理员仪表板。

### users 在线状态和锁定跟踪

在同事正在积极编辑特定实体时给出视觉提示，防止逻辑覆盖冲突。

### shield 即时威胁广播

广播关键的安全协议更改，强制客户端立即重新认证。

## 由 Redis 支持的全球规模扩展

| Feature | Single Server | Redis Backplane | Azure SignalR |
| --- | --- | --- | --- |
| Concurrent connections | ~5,000 | ~50,000+ | ~100,000+ |
| Multi-server support | No | Yes | Yes |
| Sticky sessions needed | No | No | No |
| Infrastructure cost | Included | Redis server | Pay-per-unit |
| Best for | Small teams | Growing orgs | Enterprise scale |

---

## See Also

- [审计与合规引擎](../../commercial-docs/12-enterprise)
- [全球企业国际化 (i18n)](../../commercial-docs/12-enterprise)

