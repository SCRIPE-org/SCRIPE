# نظام التدقيق (Audit System)

مسار بـ 4 مصادر، 35+ نوع حدث، بث لحظي عبر SignalR، وتصدير CSV/PDF.

تلتقط SCRIPE كل إجراء مهم في سجل التدقيق من خلال مسار بـ 4 مصادر (SCRIPE mediator، Interceptors، Middleware، وخدمات مباشرة). يتم بث الأحداث لحظياً عبر SignalR.

## بنية التدقيق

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

## أنواع الأحداث (35+ فئة)

### أحداث المصادقة

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### أحداث RBAC

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### أحداث المصادقة الثنائية (2FA)

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### أحداث الجلسات

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### أحداث إدارة المشرفين

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### أحداث العمليات المجمعة

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### أحداث المستأجرين

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## أحداث الحماية (Guardian)

يتم تسجيل أحداث Guardian عندما يحجب النظام عملية خطيرة (مثل محاولة حذف المشرف الرئيسي الأخير في مستأجر).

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
> يتم تسجيل أحداث Guardian عندما يحجب النظام عملية خطيرة (مثل محاولة حذف المشرف الرئيسي الأخير في مستأجر).

## طرق AuditService

واجهة IAuditService تكشف 5 طرق تسجيل متخصصة تعمل بشكل غير متزامن ولا تعيق مسار الطلب.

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

## البث اللحظي (Real-Time)

يتم بث كل حدث تدقيق لحظياً للمستخدمين المتصلين حسب نطاق المستأجر الخاص بهم عبر SignalR.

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

## تصدير التدقيق

يدعم النظام تصدير السجلات بتنسيق CSV و PDF مع احترام نطاق المستأجرين.

## نقاط نهاية واجهة برمجة تطبيقات التدقيق

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> يتم الاحتفاظ بسجلات التدقيق لكل مستأجر لفترة زمنية محددة أو إلى أجل غير مسمى.

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)

