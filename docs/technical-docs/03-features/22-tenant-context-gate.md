---
title: "Tenant Context Gate"
description: "RequiresTenantContext flag, multi-layer menu visibility defense, drill-down behavior, and impersonation scoping for tenant-only pages."
category: "features"
order: 22
last_updated: "2026-04-18"
---

# Tenant Context Gate

RequiresTenantContext flag, multi-layer menu visibility defense, drill-down behavior, and impersonation scoping for tenant-only pages.

The Tenant Context Gate is a security mechanism that prevents system admins from accidentally (or intentionally) accessing tenant-scoped pages when they have no active tenant context. Pages like Tenant Plans, User Subscriptions, and the Customizer Studio only make sense within a specific tenant's context – showing them to a system admin with no tenant would either show incorrect data or expose cross-tenant information.

## The Problem

System super-admins have a bypass flag (IsSystemProtectedAdmin) that normally grants them access to all pages. Without a gate, a super-admin with no tenant context could navigate to /tenant-plans and see data from all tenants, or crash the page because no TenantId is available.

## The Solution: RequiresTenantContext

We introduced the RequiresTenantContext boolean flag in the DocNavigationItem schema. When this flag is set to true, the frontend actively checks if the current user has a valid tenantId. If they do not, the item is completely stripped from the navigation menu and the route redirects to the overview page.

## Defense In Depth

The gate operates at three levels:

### features.tenantContextGate.layer1Title

features.tenantContextGate.layer1Intro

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

### features.tenantContextGate.layer2Title

features.tenantContextGate.layer2Intro

### features.tenantContextGate.layer3Title

features.tenantContextGate.layer3Intro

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

    var result = await _mediator.Send(new GetTenantPlansQuery(tenantId.Value, page, pageSize));
    return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
}
```

## Drill-Down and Impersonation

System admins can still access these pages, but only through explicit context-switching mechanisms:

**Flow Description:**

- System Admin (no TenantId in JWT) ➔ Opens Tenant list, clicks 'Drill Down'
- Opens Tenant list, clicks 'Drill Down' ➔ Backend adds DrillDownTenantId to JWT context
- Backend adds DrillDownTenantId to JWT context ➔ EffectiveTenantId = DrillDownTenantId ≠ null
- EffectiveTenantId = DrillDownTenantId ≠ null ➔ RequiresTenantContext pages now accessible
- RequiresTenantContext pages now accessible ➔ Admin sees tenant data with full permissions

```mermaid
graph TD
    A["System Admin (no TenantId in JWT)"]
    B["Opens Tenant list, clicks 'Drill Down'"]
    C["Backend adds DrillDownTenantId to JWT context"]
    D["EffectiveTenantId = DrillDownTenantId ≠ null"]
    E["RequiresTenantContext pages now accessible"]
    F["Admin sees tenant data with full permissions"]
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

> [!NOTE]
> features.tenantContextGate.drillDownNote

## features.tenantContextGate.impersonationTitle

features.tenantContextGate.impersonationIntro

| Mode | Who is the user? | Permissions | TenantId source |
| --- | --- | --- | --- |
| Normal (no context) | System Admin themselves | System admin bypass (all) | null — RequiresTenantContext blocked |
| Drill-Down | System Admin themselves | System admin bypass (all) | DrillDownTenantId from session |
| Impersonation | The impersonated admin | That admin's roles/permissions only | Impersonated admin's TenantId |

## features.tenantContextGate.flaggedPagesTitle

features.tenantContextGate.flaggedPagesIntro

- features.tenantContextGate.flaggedPage1
- features.tenantContextGate.flaggedPage2
- features.tenantContextGate.flaggedPage3
- features.tenantContextGate.flaggedPage4
- features.tenantContextGate.flaggedPage5
- features.tenantContextGate.flaggedPage6

## features.tenantContextGate.addingTitle

features.tenantContextGate.addingIntro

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
> features.tenantContextGate.addingTip

## features.tenantContextGate.seederTitle

features.tenantContextGate.seederIntro

