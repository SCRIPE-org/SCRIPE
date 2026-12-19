# 基础设施与系统要求

在各种部署规模下托管 SCRIPE 所需的基准硬件配置文件、必要的软件工具链和确切的网络配置。

SCRIPE 的设计极其注重资源效率。尽管它可以动态扩展以消费庞大的云集群，但它也可以在标准开发人员笔记本电脑上舒适地启动并执行其整个测试套件。

## 本地开发工作站

| 组件 | 最低配置 | 推荐配置 |
| --- | --- | --- |
| CPU | 4 核 (Intel i5 / AMD Ryzen 5) | 8 核 (Intel i7+ / AMD Ryzen 7+) |
| 内存 (RAM) | 8 GB | 16 GB+ |
| 磁盘 | 20 GB 可用空间 (SSD) | 50 GB 可用空间 (NVMe SSD) |
| 操作系统 (OS) | Windows 10/11, macOS 13+, Ubuntu 22.04+ | Windows 11, macOS 14+ |
| .NET SDK | 10.0+ | 最新的 10.x 版本 |
| Node.js | 20 LTS | 22 LTS |
| Docker | 24+ (可选) | 最新稳定版 |
| IDE 开发工具 | VS Code + 相关插件 | Rider / VS 2022 + VS Code |

## 生产环境单体服务器

| 组件 | 最低配置 | 推荐配置 (100+ 用户) |
| --- | --- | --- |
| CPU | 2 vCPUs | 4+ vCPUs |
| 内存 (RAM) | 4 GB | 8-16 GB |
| 磁盘 | 40 GB SSD | 100 GB SSD |
| 数据库 | 同一台服务器 (小型) | 专用的 DB 服务器 |
| 网络带宽 | 100 Mbps | 1 Gbps |
| 操作系统 (OS) | Windows Server 2022 / Ubuntu 22.04 | 同左 |
| SSL 证书 | 必需 (支持 Let's Encrypt) | CA 颁发的正式证书 |

## 全球微服务拓扑

| 组件 | 每个服务 | 共享服务 (Shared) |
| --- | --- | --- |
| 每个容器的 CPU | 1-2 vCPUs | N/A |
| 每个容器的内存 | 512 MB - 2 GB | N/A |
| 数据库 | 共享或专用 | 集群架构 (高可用 HA) |
| Redis | N/A | 2+ GB RAM，集群 |
| 负载均衡器 | N/A | 应用负载均衡 (YARP / Nginx) |
| 容器编排 | N/A | Docker Compose / Kubernetes |
| 监控系统 | N/A | Prometheus + Grafana / App Insights |

## 数据库硬件基准线

| 数据库系统 | 最低 RAM | 最低磁盘 | 备注 |
| --- | --- | --- | --- |
| SQL Server 2022 | 4 GB | 50 GB | 数据量小于 10GB 时可免费使用 Express 版 |
| PostgreSQL 16 | 2 GB | 30 GB | 开源，拥有最佳的性价比 |
| Oracle 21c | 8 GB | 100 GB | 需要企业级许可 |
| SQLite | N/A | 1 GB | 仅限开发/测试环境，基于文件存储 |

## 网络拓扑与端口

- 端口 443 (HTTPS) — 所有的生产环境部署都必须启用
- 端口 80 (HTTP) — 仅用于重定向到 HTTPS
- 端口 5000/5001 — Kestrel 后端 (位于反向代理之后)
- 端口 3000 — Vite + TanStack Router 前端 (位于反向代理之后)
- 端口 6379 — Redis (仅限内部网络)
- 端口 1433/5432/1521 — 数据库 (仅限内部网络)
- WebSocket 支持 — 对于 SignalR 实时功能是必须的

> [!TIP]
> 云迁移提示：SCRIPE 完全不受云平台的限制 (Cloud-agnostic)。使用我们提供的基础设施即代码 (IaC) 模板部署到 AWS ECS、Azure App Services 或 Google Kubernetes Engine (GKE)。

---

## See Also

- [部署架构](../../commercial-docs/21-platform)
- [企业级技术栈](../../commercial-docs/21-platform)

