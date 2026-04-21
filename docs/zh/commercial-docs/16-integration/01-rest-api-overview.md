# RESTful API 表面

一个完美无瑕、有完整文档支持的 RESTful API 表面，支持动态过滤、基于游标的分页，以及丰富的 HATEOAS 响应。

后端不仅仅是数据库的包装器；它是一个精心设计的 HTTP 交互面。NEXORA 暴露了一个纯净的 RESTful API，严格遵守标准的 HTTP 谓词、状态码和超媒体约定。

## 严谨的控制器拓扑

| 控制器 | 端点数 | 描述 |
| --- | --- | --- |
| AuthController | 8 | 登录、注册、2FA、密码重置、会话管理 |
| UserController | 27 | CRUD、批量操作、企业级管理 |
| RoleController | 12 | 角色管理、权限分配 |
| TenantController | 10 | 租户生命周期、配置、激活 |
| AuditController | 6 | 审计日志查询、导出、数据流传输 |
| NotificationController | 5 | 推送通知、标记已读、偏好设置 |
| FileController | 4 | 文件上传、下载、删除、元数据获取 |
| TemplateController | 5 | 邮件/消息模板的 CRUD 操作及预览 |
| MenuController | 6 | 动态菜单管理及覆盖设置 |
| SettingsController | 4 | 系统全局设置与租户专用设置 |
| DashboardController | 3 | KPI 数据、图表数据及数据汇总 |
| WebhookController | 5 | 订阅管理与事件目录 |
| RecycleBinController | 4 | 软删除项的管理、恢复与彻底清除 (Purge) |
| EditionsController | 11 | 版本 CRUD、功能、版本控制、发布 |
| FeaturesController | 5 | 功能 CRUD、值类型、系统功能 |
| SubscriptionsController | 12 | 分配、升级、降级、生命周期、影响分析 |
| TenantFeaturesController | 4 | 基于租户的覆盖、已解析功能 |

## 标准化且可预测的有效载荷

无需再解析随机错误字符串了。每一个 API 响应——无论是成功还是灾难性失败——都被封装在我们标准化的 `Result<T>` Problem Details 结构中，确保前端和第三方消费者拥有绝对的可预测性。

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## 游标 (Cursor) 与偏移量 (Offset) 分页

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## 严格的加密授权

每一个控制器在默认情况下都是被锁定的。NEXORA 采用强健的 JWT 令牌验证，在返回哪怕一个字节的 JSON 数据之前，都需要精确的细粒度权限和经过验证的租户声明 (claims)。

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## 交互式 OpenAPI 门户

我们在运行时直接从 C# 源代码生成全面、带有深度注释的 Swagger (OpenAPI 3.0) 文档。在系统启动的瞬间，开发人员就可以在浏览器中交互式地测试经过身份验证的负载请求。

- 自动从控制器特性 (Attributes) 和 XML 文档生成
- “Try-it-out” 模式，用于直接测试端点
- 在 Swagger UI 中支持 JWT 身份验证
- 带有示例的请求/响应模式文档
- 按控制器分组，方便快速导航
- 在开发模式下通过 /swagger 访问

---

## See Also

- [高容量 Webhook 调度](../../commercial-docs/16-integration)
- [API 设计与架构](../../commercial-docs/15-developer)

