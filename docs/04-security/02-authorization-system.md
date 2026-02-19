# Authorization System

> **Source**: `DynamicPermissionPolicyProvider.cs` (68 lines), `PermissionRequiredAttribute.cs`, `IAdminPermissionCache`
> **Depth**: The `admin:true` claim trap, dynamic policy generation, permission caching.

---

## Authorization Architecture

```mermaid
graph TB
    REQ[Request with JWT] --> AUTH[Authentication Middleware]
    AUTH --> AUTHZ[Authorization Middleware]
    AUTHZ --> POLICY{Which Policy?}
    
    POLICY -->|"AdminOnly"| ADMIN["RequireClaim('admin', 'true')"]
    POLICY -->|"UserOnly"| USER["RequireClaim('user', 'true')"]
    POLICY -->|"Authenticated"| ANY[Any valid JWT]
    POLICY -->|"Permission:admins.view"| DYN[DynamicPermissionPolicyProvider]
    
    DYN --> CHECK1["RequireClaim('admin', 'true')"]
    DYN --> CHECK2["RequireClaim('permission', 'admins.view')"]
    
    style DYN fill:#ff6b6b,color:#fff
```

---

## DynamicPermissionPolicyProvider

**File**: `Core.Application/Authorization/DynamicPermissionPolicyProvider.cs` — 68 lines

This is the **most security-critical** application-layer class. It dynamically generates authorization policies at runtime.

```csharp
public class DynamicPermissionPolicyProvider : IAuthorizationPolicyProvider
{
    private const string PREFIX = "Permission:";

    public Task<AuthorizationPolicy?> GetPolicyAsync(string policyName)
    {
        if (policyName == "AdminOnly")
            return Task.FromResult<AuthorizationPolicy?>(
                new AuthorizationPolicyBuilder()
                    .RequireClaim("admin", "true")
                    .Build());

        if (policyName == "UserOnly")
            return Task.FromResult<AuthorizationPolicy?>(
                new AuthorizationPolicyBuilder()
                    .RequireClaim("user", "true")
                    .Build());

        if (policyName.StartsWith(PREFIX))
        {
            var permission = policyName[PREFIX.Length..];
            var policy = new AuthorizationPolicyBuilder()
                .RequireClaim("admin", "true")   // ⚠️ THE TRAP: admin claim required!
                .RequireClaim("permission", permission)
                .Build();
            return Task.FromResult<AuthorizationPolicy?>(policy);
        }

        return new DefaultAuthorizationPolicyProvider(...)
            .GetPolicyAsync(policyName);
    }
}
```

### ⚠️ The `admin:true` Claim Trap

**Every dynamically generated permission policy requires BOTH**:
1. `admin:true` claim (must be an admin)
2. The specific permission claim

**Why this matters**: Even if a user somehow obtains a valid JWT with a `permission` claim, they CANNOT access admin endpoints because they lack the `admin:true` claim. This is a **defense-in-depth** measure.

---

## PermissionRequiredAttribute

```csharp
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class PermissionRequiredAttribute : AuthorizeAttribute
{
    public PermissionRequiredAttribute(string permission)
        : base($"Permission:{permission}")
    {
    }
}
```

### Usage on Controllers

```csharp
[HttpPost]
[PermissionRequired("admins.create")]
public async Task<IActionResult> Create([FromBody] CreateAdminCommand command)
{
    // Only admins with "admins.create" permission can reach here
}
```

---

## IAdminPermissionCache

In-memory cache of admin permissions to avoid repeated database queries:

```csharp
public interface IAdminPermissionCache
{
    Task<IEnumerable<string>> GetPermissionsAsync(Guid adminId);
    Task InvalidateAsync(Guid adminId);
}
```

**Cache invalidation occurs when**:
- Admin's role permissions are modified
- Admin is assigned to/removed from a role
- Permissions are added/removed from the system

---

## Authorization Decision Flow

```
1. Request arrives with JWT
2. Authentication middleware validates JWT signature and expiry
3. HttpContext.User is populated with claims from JWT
4. Authorization middleware checks [Authorize] or [PermissionRequired] attribute
5. DynamicPermissionPolicyProvider generates the policy
6. Policy requirements are checked against User.Claims
7. If ALL requirements pass → 200 OK
8. If ANY requirement fails → 403 Forbidden
```
