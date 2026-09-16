# 系统维护、大屏数据及基础设施 API

主宰大盘数据透视、管理树状可折叠导航菜单、统管文件上传并对底层核心进行状态切脉。 

该节点覆盖了日常支撑功能的集成。这部分也是 SCRIPE 作为企业级总线的基石。

## 全维数据监视面板 (Dashboard)

提取底层运转记录，在经过租户隔离与授权确认后分发至图形化大屏。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | 生成核心卡片数据，快速聚合使用率、账单容量和人员盘点。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | 抽调时序数据生成登录活跃量变化与攻击拦截曲线。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | 喂给首页流 (Feed)：在数据库级别获取谁改动了哪项核心数据的实况日志列表。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | 按比例抽样，用于支撑页面饼图或甜甜圈图。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | 安全报警台。暴露系统所遭受的密码刺探与网络封禁行动记录。 | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | 提取速率限制系统在过去一段时间最高防阻的网络请求 IP 来源及频次。 | dashboard.view | -- |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## 高层业务月报系统导出

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | 直接将总看板整理印制成 CSV 数据与行政级 PDF 文件用以做为工作证明。 | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | 将趋势曲线制作为不可篡改的高精 PDF 文档。 | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | 向网络安防或审计单位（Blue teams / Compliance）递交合规证明。 | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## 全局可配置菜单树控制器

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | 拉取目前所有的挂载点并编排成深度的树状图结构。 | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | 自动结合 JWT 访问者的身份标签，对系统大目录进行修剪以发还仅可访问的前端左侧滑栏结构。 | Bearer Token | -- |
| `POST` | `/api/v1/menus` | 热插拔菜单新增。不需要去 React 改代码重新打包即可拓展功能菜单。 | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | 修正图标和外链路径。 | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | 消除整根树杈。系统将一并把下面的各个子页面链接隐藏消灭。 | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | 处理前端用户使用拖曳工具整理列表后抛回的矩阵，瞬间回写记录使顺序固定。 | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | 定义了哪个岗位的角色可以显示出此选项（控制菜单墙的根本）。 | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | 支持隔离自定义的覆盖机制，使得子公司 A 能把“产品”叫“车型”而其他公司依然还是显示为“产品”。 | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | 向页面请求属于本公司在配置上的特殊词条篡改列表。 | Bearer Token | -- |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## 亡者回收重塑站

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | 打破全局拦截器结界，直接读取打有软删除标记、留有存活时间的被丢弃的尸体记录。 | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | 拔出死者标签！以毫秒级时间还原所有的关系结构并在面板起死回生。 | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | 核爆处理。直接触及硬件存储实行不可复原的实体删除，主要应对法律数据消抹要求。 | recyclebin.purge | -- |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## 资产管理与云空间上载

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | 接收多路二进制流并丢向（Local, AWS S3, MinIO）云空间，随后返还受保护的物理路径。 | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | 下载端点。利用分段响应实现快速下载或媒体文件的边下边播 (Streaming)。 | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | 指令向远端发送彻底粉碎存储于空间文件的指令。 | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## 中控全局平台配置系统

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | 请求读取驱动所有内部发送组件和阈值的机密中心文件内容。 | settings.view | -- |
| `PUT` | `/api/v1/settings` | 支持随时在生产环境中无重启推送配置。 | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | 针对灾难的后手机制：清除一切内存或被人类搞乱的配置，退回默认出厂保护状态。 | settings.update | -- |

## [apiReference.systemApi.healthTitle]

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` | [apiReference.systemApi.healthCheckDesc] | None | -- |
| `GET` | `/health/ready` | 专门留给 K8s (Kubernetes)、IIS 集群监控用的生命体征探测器，它会在 1 秒内敲击所有依赖核心 (Redis、主 SQL)并宣告服务器处于能承接流量的 200 活体状态。 | None | -- |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [通讯流、通知及网关订阅 API](../../technical-docs/05-api-reference)

