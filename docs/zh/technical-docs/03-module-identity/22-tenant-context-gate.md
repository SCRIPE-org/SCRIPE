# Tenant Context Gate

RequiresTenantContext flag, multi-layer menu visibility defense, drill-down behavior, and impersonation scoping for tenant-only pages.

The Tenant Context Gate is a security mechanism that prevents system admins from accidentally (or intentionally) accessing tenant-scoped pages when they have no active tenant context. Pages like Tenant Plans, User Subscriptions, and the Customizer Studio only make sense within a specific tenant's context – showing them to a system admin with no tenant would either show incorrect data or expose cross-tenant information.

## The Problem

System super-admins have a bypass flag (IsSystemProtectedAdmin) that normally grants them access to all pages. Without a gate, a super-admin with no tenant context could navigate to /tenant-plans and see data from all tenants, or crash the page because no TenantId is available.

## The Solution: RequiresTenantContext

We introduced the RequiresTenantContext boolean flag in the DocNavigationItem schema. When this flag is set to true, the frontend actively checks if the current user has a valid tenantId. If they do not, the item is completely stripped from the navigation menu and the route redirects to the overview page.

**Routing Context & Middleware Validation Gate**

```mermaid
graph TD
    request["User Requests Route (e.g., /tenant-plans)"]
    navGate(["Vite + TanStack Router Sidebar / Navigation checks RequiresTenantContext flag"])
    clientVerify(["Client verification: useAppStore checks if tenantId !== null"])
    headerInject(["Axios Request: injects X-Tenant-Context header into API call"])
    middleware{{"TenantContextMiddleware: checks X-Tenant-Context header presence"}}
    permissionGate{{"Middleware checks user HasPermission('tenants.drill_down')"}}
    handlerCheck{{"GetMyMenuQuery / Controller checks currentUser.EffectiveTenantId"}}
    allowDeny(["Authorized -> Serve Page | Unauthorized -> 403 Forbidden Response"])
    request --> navGate
    navGate --> clientVerify
    clientVerify --> headerInject
    headerInject --> middleware
    middleware --> permissionGate
    permissionGate --> handlerCheck
    handlerCheck --> allowDeny
```

## Defense In Depth

The gate operates at three levels:

### 第 1 层：前端菜单可见性安全过滤器

菜单生成管线严格检查每一项的 RequiresTenantContext 标识。若当前登录用户未处于有效租户上下文中，该节点将在组装时从导航树中彻底剥离。

<!-- GetMyMenuQueryHandler.cs -->
```csharp
// Applied BEFORE system-admin bypass — it's an absolute gate
if (menuItem.RequiresTenantContext && currentUser.EffectiveTenantId == null)
{
    continue; // Exclude this menu item — no tenant context available
}

// System admin bypass is evaluated AFTER RequiresTenantContext
if (currentUser.IsSystemProtectedAdmin)
{
    authorizedItems.Add(menuItem);
    continue;
}
```

### 第 2 层：客户端路由前置守卫 (Route Guards)

Vite + TanStack Router 路由中间件及页面顶层包裹组件挂载前自动检查应用状态机。任何无租户越权访问将自动平滑重定向至工作区概览页。

### 第 3 层：后端控制器与 CQRS 管道上下文防火墙

后端 API 控制器与 CQRS 处理器双重独立校验租户上下文，对未携带有效租户凭证的请求一律硬性驳回 401 未授权或 403 禁止访问。

<!-- TenantPlansController.cs -->
```csharp
[HttpGet]
[Authorize]
[PermissionRequired("tenant_plans.view")]
public async Task<IActionResult> GetAll(int page = 1, int pageSize = 20)
{
    // Layer 3 fail-safe — controller validates tenant context independently
    var tenantId = _currentUser.EffectiveTenantId;
    if (tenantId == null)
        return Unauthorized("Tenant context required for this endpoint.");

    var result = await _sender.Send(new GetTenantPlansQuery(tenantId.Value, page, pageSize));
    return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
}
```

<!-- TenantContextMiddleware.cs -->
```csharp
public class TenantContextMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<TenantContextMiddleware> _logger;
    private const string TenantContextHeader = "X-Tenant-Context";
    private const string DrillDownPermission = "tenants.drill_down";

    public TenantContextMiddleware(RequestDelegate next, ILogger<TenantContextMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context, ICurrentUser currentUser)
    {
        var tenantContextHeader = context.Request.Headers[TenantContextHeader].FirstOrDefault();

        if (!string.IsNullOrEmpty(tenantContextHeader))
        {
            // Validate that the user switching context has tenants.drill_down permission
            if (!currentUser.HasPermission(DrillDownPermission))
            {
                _logger.LogWarning("User {UserId} attempted context switch without {Permission} permission", currentUser.Id, DrillDownPermission);
                context.Response.StatusCode = (int)HttpStatusCode.Forbidden;
                context.Response.ContentType = "application/json";

                var error = new { error = "TENANT_CONTEXT_FORBIDDEN", message = "Missing permission: tenants.drill_down", code = 403 };
                await context.Response.WriteAsJsonAsync(error);
                return;
            }
        }
        await _next(context);
    }
}
```

## Drill-Down and Impersonation

System admins can still access these pages, but only through explicit context-switching mechanisms:

**Drill-Down Behavior**

```mermaid
graph TD
    A["System Admin (no TenantId in JWT)"]
    B["Opens Tenant list, clicks 'Drill Down'"]
    C(["Backend adds DrillDownTenantId to JWT context"])
    D(["EffectiveTenantId = DrillDownTenantId ≠ null"])
    E(["RequiresTenantContext pages now accessible"])
    F(["Admin sees tenant data with full permissions"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

> [!NOTE]
> 下钻管理访问权仅限拥有 'tenants.drill_down' 特权的平台超级管理员使用，且所有下钻操作均双向落盘审计留痕。

## 用户身份模拟的租户作用域约束

在执行用户身份模拟期间，安全管道将主体 Claims 替换为附带严格租户作用域的会话 Token，精准继承所属租户的权限边界。

| Mode | Who is the user? | Permissions | TenantId source |
| --- | --- | --- | --- |
| Normal (no context) | System Admin themselves | System admin bypass (all) | null — RequiresTenantContext blocked |
| Drill-Down | System Admin themselves | System admin bypass (all) | DrillDownTenantId from session |
| Impersonation | The impersonated admin | That admin's roles/permissions only | Impersonated admin's TenantId |

## 受租户上下文防火墙保护的核心专属页面

以下管理功能界面强制启用租户上下文安全卡口保护：

- 企业租户专属订阅版本与计费策略配置
- 用户独立订阅分配与细粒度特权管理
- 企业品牌化视觉主题定制与外观工作室
- 企业全局参数配置与独立域名解析绑定
- 企业级专属消息推送与邮件通知动态模板
- 生态系统数据回收站与安全恢复控制中心

## 安全接入全新的租户专属管理页面

在文档导航模型与前端页面路由中声明 RequiresTenantContext: true，即可全面激活三层立体化纵深防御。

<!-- MenuItemSeeder.cs -->
```csharp
new MenuItem
{
    Slug = "my-tenant-module",
    Name = "My Tenant Module",
    Icon = "Building",
    Order = 15,
    ParentSlug = null,
    RequiredPermission = "my_module.view",
    RequiresTenantContext = true,  // ← This is the gate
},
```

> [!TIP]
> 务必确保在后端 MediatR 管道中挂载 TenantContextBehavior 校验切面，从根源切断绕过前端直接调用 API 的越权可能。

## 安全基线与初始数据播种

数据播种引擎在初次部署时将自动为所有企业级敏感菜单项写入对应的租户保护标识。

---

## See Also

- [Tenant Plans](../../technical-docs/08-module-entitlements)
- [User Subscriptions](../../technical-docs/08-module-entitlements)
- [菜单系统](../../technical-docs/04-module-experience)

