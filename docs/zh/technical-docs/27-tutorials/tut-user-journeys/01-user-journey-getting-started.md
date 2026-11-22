# 快速上手旅程

从最初克隆代码仓库到启动多租户基础设施并登录 SCRIPE Studio 的端到端旅程。

体验引导整个 SCRIPE 生态系统、验证健康检查并配置第一个租户的全面演练。

> [!TIP]
> **快速入门提示**
> 
> 在启动开发基础设施服务之前，请确保 Docker Desktop 正在运行。

## 步骤 1：开发者 CLI 与本地平台启动

克隆代码仓库，启动 PostgreSQL、Redis、MinIO、RabbitMQ 并运行开发服务器。

<!-- Terminal -->
```bash
# 1. Clone the repository and initialize environment configurations
git clone https://github.com/scripe/scripe.git && cd scripe

# 2. Run developer bootstrap to spin up PostgreSQL, Redis, MinIO & RabbitMQ
scripe dev init --with-infrastructure

# 3. Apply baseline database schema migrations across all modular monolith layers
scripe dev db migrate

# 4. Start frontend and backend concurrently with hot reloading
scripe dev start
```

## 步骤 2：探索 Swagger、API 测试台与 CLI 工具

访问 Swagger 文档，验证集群就绪探针，并与 CLI 工具套件进行交互。

### Terminal SCRIPE CLI

用于模块生成、数据库迁移和开发者工作流的高效命令行工具。

### Code Swagger 与 OpenAPI

交互式 REST API 资源管理器，详细说明端点、身份验证与请求架构。

### Activity 就绪探针

实时监控 PostgreSQL、Redis、RabbitMQ 和 MinIO 可用性的健康检查。

<!-- Health Verification Probe -->
```bash
# Inspect cluster readiness and individual component health
curl -X GET http://localhost:5000/health/ready

# Response:
# {
#   "status": "Healthy",
#   "totalDuration": "00:00:00.0124",
#   "entries": {
#     "postgres": { "status": "Healthy", "duration": "00:00:00.003" },
#     "redis": { "status": "Healthy", "duration": "00:00:00.001" },
#     "rabbitmq": { "status": "Healthy", "duration": "00:00:00.002" },
#     "minio": { "status": "Healthy", "duration": "00:00:00.004" }
#   }
# }
```

## 步骤 3：超级管理员首次登录与安全设置

创建或验证具有强制双重身份验证（2FA）的根平台超级管理员账户。

> [!WARNING]
> **MFA 安全要求**
> 
> 平台超级管理员角色对所有写操作严格强制要求基于时间的一次性密码（TOTP）验证。

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## 先决条件：定义商业版本与权益

通过 Entitlements 模块建立商业版本、功能开关和资源配额约束。

<!-- Create Commercial Edition (POST /api/v1/entitlements/editions) -->
```json
{
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "description": "Full access to multi-campus venue operations, dynamic surge pricing, double-entry ledger, and workforce HRMS.",
  "monthlyPrice": 599.00,
  "annualPrice": 5990.00,
  "currency": "USD",
  "features": [
    { "key": "venue.operations", "isEnabled": true },
    { "key": "catalog.pricing", "isEnabled": true },
    { "key": "finance.ledger", "isEnabled": true },
    { "key": "hrms.workforce", "isEnabled": true },
    { "key": "customfields.encrypted", "isEnabled": true },
    { "key": "compliance.dsr", "isEnabled": true }
  ],
  "quotas": {
    "maxVenues": 50,
    "maxCoaches": 500,
    "maxMonthlyBookings": 50000,
    "storageGb": 500
  }
}
```

<!-- Edition Response Output (Copy editionId for Step 4) -->
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Enterprise Athletics Tier",
  "slug": "enterprise-athletics",
  "status": "Active",
  "createdAt": "2026-10-03T12:00:00Z"
}
```

## 步骤 4：多租户配置与域名绑定

配置租户组织，分配商业层级，配置自定义子域名并隔离数据模式。

<!-- Tenant Provisioning Payload (POST /api/v1/tenancy/tenants) -->
```json
{
  "name": "Acme Athletics Worldwide",
  "identifier": "acme-athletics",
  "customDomain": "portal.acmeathletics.com",
  "editionId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "adminEmail": "director@acmeathletics.com",
  "timeZone": "America/New_York",
  "currency": "USD",
  "isolationMode": "SharedDatabaseTenantSchema"
}
```

## 步骤 5：五级组织架构体系

在 Organization Core 中建模业务单元、区域分支、部门、成本中心和团队。

<!-- Organization Core Topology (POST /api/v1/organization-core/topology) -->
```json
{
  "organization": {
    "name": "Acme Global Sports Corporation",
    "businessUnits": [
      {
        "name": "North American Athletics",
        "code": "BU-NA",
        "departments": [
          {
            "name": "East Coast Facilities",
            "costCenters": [
              {
                "code": "CC-NY-ARENA",
                "budgetAmount": 1500000.00,
                "teams": [
                  { "name": "Facility Maintenance Team", "leadEmail": "ops.lead@acmeathletics.com" },
                  { "name": "Coaching & Training Staff", "leadEmail": "coaching.head@acmeathletics.com" }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## 步骤 6：视觉品牌设计与 Studio 登录定制

自定义调色板、字体排版、组织徽标和分屏身份验证布局。

<!-- Tenant Studio Branding (PUT /api/v1/tenancy/branding) -->
```json
{
  "primaryColorHex": "#0ea5e9",
  "accentColorHex": "#f59e0b",
  "logoLightUrl": "https://assets.acmeathletics.com/brand/logo-light.svg",
  "logoDarkUrl": "https://assets.acmeathletics.com/brand/logo-dark.svg",
  "fontFamily": "Inter, system-ui, sans-serif",
  "borderRadius": "0.5rem",
  "loginLayout": "SplitPanelWithHeroImage",
  "customCssTokens": {
    "--brand-gradient": "linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)"
  }
}
```

---

## See Also

- [快速入门](../../technical-docs/01-get-started)
- [身份验证 (Authentication)](../../technical-docs/03-module-identity)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-module-identity)
- [企业级平台配置规范 (appsettings.json)](../../technical-docs/23-infrastructure)

