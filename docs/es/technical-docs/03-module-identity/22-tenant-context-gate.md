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

### Capa 1: Filtro de Visibilidad en Menú Frontend

La canalización del menú inspecciona el indicador RequiresTenantContext. Si el usuario no tiene un inquilino activo, el nodo se elimina del árbol antes de enviarlo al cliente.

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

### Capa 2: Guardas de Enrutamiento en Cliente

El middleware de Vite + TanStack Router y los contenedores de página verifican el contexto de inquilino activo. Los intentos no autorizados redirigen al panel general.

### Capa 3: Firewall de Controladores y Middleware Backend

Los controladores y gestores CQRS validan de forma independiente el contexto, respondiendo con 401 o 403 ante solicitudes sin inquilino válido.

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
> El acceso de inmersión está restringido a administradores con el permiso 'tenants.drill_down' y genera registros de auditoría detallados.

## Ámbito de Suplantación de Usuarios

Durante la suplantación, la canalización de seguridad intercambia el token por uno acotado al inquilino, heredando estrictamente sus permisos.

| Mode | Who is the user? | Permissions | TenantId source |
| --- | --- | --- | --- |
| Normal (no context) | System Admin themselves | System admin bypass (all) | null — RequiresTenantContext blocked |
| Drill-Down | System Admin themselves | System admin bypass (all) | DrillDownTenantId from session |
| Impersonation | The impersonated admin | That admin's roles/permissions only | Impersonated admin's TenantId |

## Páginas Exclusivas de Inquilino Protegidas

Las siguientes vistas administrativas aplican estrictamente el filtro de inquilino:

- Planes de Suscripción y Facturación de Inquilinos
- Suscripciones de Usuarios y Permisos Individuales
- Estudio de Personalización Visual y Marca
- Configuración General y Dominios del Inquilino
- Plantillas de Notificaciones y Mensajes Propios
- Papelera de Reciclaje y Restauración de Datos

## Protección de Nuevas Páginas

Agregue RequiresTenantContext: true en la definición de navegación para restringir nuevas páginas a inquilinos activos.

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
> Verifique que el validador TenantContextBehavior esté activo en la canalización CQRS para bloquear accesos directos por API.

## Inicialización y Sembrado de Permisos

El sembrador de base de datos establece las banderas de protección para todos los elementos críticos durante el arranque inicial.

---

## See Also

- [Tenant Plans](../../technical-docs/08-module-entitlements)
- [User Subscriptions](../../technical-docs/08-module-entitlements)
- [Sistema de Menú](../../technical-docs/04-module-experience)

