# 从开发者环境到企业入驻

完整引导指南：从运行 SCRIPE CLI 与开发者工具到首个租户配置与企业品牌定制。

欢迎体验 SCRIPE 从开发到生产的完整旅程。本教程将引导您完成本地环境搭建、OpenAPI 接口检查、平台启动及首个租户的配置。

> [!TIP]
> **企业级开发者技术栈**
> 
> 所有 SCRIPE 服务开箱即用支持严格多租户隔离、零信任鉴权与不可篡改审计日志。

## 步骤 1：开发者 CLI 与本地平台启动

使用 Docker 初始化本地基础设施，导入初始租户数据，并启动前端与后端服务。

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

## 步骤 2：探索 Swagger、API 演练场与 CLI 工具

充分利用开发者实用工具，包括 Swagger 文档、OpenAPI 规范及系统健康检查端点。

### Terminal 开发者命令行工具

功能强大的命令行工具，用于数据库迁移、数据播种与租户状态检查。

### Code Swagger 交互界面

覆盖所有 REST API 端点的交互式 OpenAPI 3.0 文档。

### Activity 系统健康检查

针对 PostgreSQL、Redis 和 RabbitMQ 的深度存活与就绪状态探针。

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

## 步骤 3：超级管理员首次登录与多因素认证

使用默认凭据登录并配置强制性多因素身份验证（MFA）。

> [!WARNING]
> **安全硬性要求**
> 
> 超级管理员账户必须在绑定 TOTP 硬件或验证器应用后，方可访问租户设置。

<!-- SuperAdmin Initial Setup CLI -->
```bash
# Create or verify the root SuperAdmin identity with mandatory MFA
scripe admin create \
  --email="superadmin@scripe.internal" \
  --role="PlatformSuperAdmin" \
  --require-mfa=true
```

## 前置必备条件：创建商业订阅版本与功能特性矩阵

在创建任何租户之前，Entitlements 权益模块必须预先定义至少一个版本（Edition）。版本定义了租户的功能开关准入、配额上限和订阅价格。租户在数据库中必须关联有效的版本外键，无法脱离版本独立存在。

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

## 步骤 4：配置首个组织机构与租户

创建根租户，配置路由别名（slug）、自定义域名并确立租户数据隔离边界。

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

## 第 5 步：构建企业级 5 级组织架构拓扑

使用 Organization Core 核心组织模块，将租户的运营治理层级划分为：全局组织、事业群、部门、成本中心与基层执行团队。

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

## 第 6 步：企业视觉品牌定制与 Studio 登录设计器

配置企业官方 Logo、自定义调色板设计令牌，并通过内置的 Studio 主题构建器实时发布个性化登录页排版。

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

