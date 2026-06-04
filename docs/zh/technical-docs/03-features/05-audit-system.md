# 审计系统 (Audit System)

4 源管道、35+ 种事件类型、7 种守护事件、实时 SignalR 广播以及 CSV/PDF 导出。

SCRIPE 通过 SCRIPE mediator 行为、EF Core 拦截器、中间件和安全服务显式调用来记录所有重大操作。

## 审计架构

**4-Source Audit Pipeline**

```mermaid
graph TD
    source1(["AstraFlow mediator AuditBehavior (CQRS commands)"])
    source2{{"EF Core AuditableEntityInterceptor"}}
    source3(["RequestLoggingMiddleware (HTTP)"])
    source4["Explicit IAuditService calls (security events)"]
    service["AuditService"]
    db(["AuditLogs Table"])
    hub(["SignalR AuditHub (real-time)"])
    source1 --> service
    source2 --> service
    source3 --> service
    source4 --> service
    service --> db
    service -->|"Broadcast"| hub
```

## 事件类型 (35+ 类别)

### 身份验证事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### 权限控制事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### 2FA 相关事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### 会话事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### 管理员管理事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### 批量操作事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### 租户事件

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## 守护者 (Guardian) 保护事件

当系统拦截并阻止危险操作时（例如：试图删除租户下的最后一个超级管理员），会生成此类审计记录。

| Guardian Event | Blocked Action | Why It's Blocked |
| --- | --- | --- |
| GuardianAdminDeleteBlocked | Deleting last super admin | Tenant would be orphaned with no admin access |
| GuardianTransferBlocked | Transferring last super admin out | Same as above  no admin left in source tenant |
| GuardianDemoteBlocked | Removing super admin role from last holder | Tenant needs at least one super admin |
| GuardianDeactivateBlocked | Deactivating last super admin | All remaining admins need active super admin |
| GuardianRoleDeleteBlocked | Deleting a system/super-admin role | System roles are protected from deletion |
| GuardianRolePermissionBlocked | Modifying locked role's permissions | IsPermissionLocked roles cannot be changed |
| GuardianTenantCreated | N/A (informational) | Logged when tenant auto-roles are created |

> [!WARNING]
> 当系统拦截并阻止危险操作时（例如：试图删除租户下的最后一个超级管理员），会生成此类审计记录。

## AuditService 方法

IAuditService 暴露了异步的日志记录方法，不阻塞主请求管道。

<!-- IAuditService Interface -->
<!-- highlight lines: 4, 7, 10, 14, 18 -->
```csharp
public interface IAuditService
{
    // 1. HTTP request logging (called from middleware)
    Task LogRequestAsync(HttpContext context, int statusCode, long durationMs);

    // 2. Authentication events
    Task LogLoginAttemptAsync(string username, bool success, string? ip, string? userAgent);

    // 3. Entity change tracking (called from EF interceptor)
    Task LogEntityChangeAsync(string entityType, string entityId,
        string action, object? oldValues, object? newValues);

    // 4. Security events (Guardian, escalation, 2FA)
    Task LogSecurityEventAsync(string eventType, string description,
        Guid? adminId = null, Dictionary<string, object>? metadata = null);

    // 5. Error logging
    Task LogErrorAsync(Exception ex, string context, Guid? adminId = null);
}
```

## 实时广播

每一个审计事件都通过 SignalR 实时广播。客户端按租户分组接收事件。

<!-- AuditHub  SignalR Broadcasting -->
<!-- highlight lines: 3, 15 -->
```csharp
// In AuditService.BroadcastAuditEventAsync:
await _hubContext.Clients
    .Group($"tenant-{tenantId}")     // Tenant-scoped group
    .SendAsync("ReceiveAuditEvent", new {
        Id = auditLog.Id,
        EventType = auditLog.EventType,
        Description = auditLog.Description,
        Timestamp = auditLog.CreatedAt,
        AdminName = auditLog.AdminName,
        Metadata = auditLog.Metadata
    });

// Also broadcast to super admin global group
await _hubContext.Clients
    .Group("global-audit")
    .SendAsync("ReceiveAuditEvent", auditEvent);
```

## 审计数据导出

支持将筛选后的审计日志导出为 CSV、Excel 和 PDF 格式。

## 审计 API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> 审计日志保留期可通过 TenantSettings 配置，Hangfire 会自动定期清理过期的日志。

---

## See Also

- [身份验证 (Authentication)](../../technical-docs/03-features)
- [角色与权限 (RBAC)](../../technical-docs/03-features)

