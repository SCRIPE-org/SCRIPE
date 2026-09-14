# نظام التدقيق (Audit System)

قناة متعددة المصادر، تخطيطات تعقب التغيير، فهارس قاعدة البيانات، البث الفعلي عبر SignalR، وتصدير CSV/Excel/PDF.

تلتقط SCRIPE كل إجراء مهم في سجل التدقيق من خلال قناة مفصولة للطلبات وقاعدة البيانات، تشمل تسجيل طلبات HTTP وتتبع طفرات كيان EF Core والتسجيل الأمني المباشر. يتم بث جميع الأحداث لحظيًا عبر SignalR إلى مجموعات محددة بنطاق الوحدات.

## بنية التدقيق

**Audit Pipeline & Persistence Architecture**

```mermaid
graph TD
    client(["Client Request / API Call"])
    %% client: Initiates HTTP transaction
    middleware(["RequestLoggingMiddleware"])
    %% middleware: Synchronously captures context, awaits next, Task.Run background write
    mediator["AstraFlow Mediator Behaviors"]
    %% mediator: LoggingBehavior & FeatureCheckBehavior pipeline execution
    handler(["Command / Query Handler"])
    %% handler: Processes request, triggers unit of work save changes
    interceptor{{"AuditableEntityInterceptor"}}
    %% interceptor: ChangeTracker inspection for CRUD & Soft Delete before saving
    service(["AuditService"])
    %% service: Orchestrates database writes & hub broadcasting
    db(["IdentityDbContext (AuditLogs Table)"])
    %% db: Multi-provider indexed persistent store
    signalr(["SignalR AuditHub"])
    %% signalr: Broadcasts events to tenant-scoped groups
    client --> middleware
    middleware -->|"Pipeline execution"| mediator
    middleware -.->|"Fire-and-forget (Task.Run)"| service
    mediator --> handler
    handler -->|"SaveChanges"| interceptor
    interceptor -.->|"LogEntityChangeAsync"| service
    service --> db
    service -->|"Broadcasting"| signalr
```

يتم معالجة تدقيق طلبات HTTP بواسطة RequestLoggingMiddleware. حيث يلتقط سياق الطلب (طريقة HTTP، المسار، عنوان IP البعيد، User-Agent، ادعاءات المستخدم، ومعرف الارتباط) بشكل متزامن على خيط الطلب قبل إعادة تدوير HttpContext، ثم يستدعي AuditService بشكل غير متزامن في مهمة خلفية Task.Run لتجنب حظر الطلبات. يتم تخطي العمليات التي تطابق مسارات بنية تحتية معينة، ويتم إخفاء طلبات GET الناجحة افتراضيًا ما لم يتم تكوينها خلاف ذلك.

## اعتراض تعديلات الكيانات

يتتبع معترض AuditableEntityInterceptor عمليات التدقيق على مستوى قاعدة البيانات قبل حفظ التغييرات. يعترض SaveChangesAsync ويمسح ChangeTracker للبحث عن الكيانات التي تطبق IAuditable أو ISoftDeletable. بالنسبة للكيانات المنشأة، يلتقط جميع الحقول. بالنسبة للكيانات المعدلة، يقوم بمقارنة الخصائص، وتخزين الحقول المعدلة فقط لتوفير مساحة التخزين. بالنسبة للحذف الصلب، يلتقط جميع القيم الأصلية. بالنسبة للحذف الناعم، يعترض الكيان قبل وضع علامة التعديل عليه بواسطة DbContext، ويسجل حدث حذف مخصص. كما يتحقق من نوع الكيان AuditLog نفسه لمنع التكرار اللانهائي وتجاوز سعة المكدس.

## مخطط قاعدة البيانات وفهارس موفري قواعد البيانات المتعددين

كيان AuditLog مدعوم بفهارس عالية الأداء على الطابع الزمني، ومعرف المستخدم، ونوع الحدث، ومعرف الارتباط، ومعرف الوحدة، والمفاتيح المركبة للاستعلامات الشائعة (المسار+الطابع الزمني، ونوع الحدث+الطابع الزمني، ومعرف الوحدة+الطابع الزمني). يتم تخطيط أنواع البيانات بشكل صحيح عبر SQL Server و PostgreSQL و Oracle (باستخدام bit/boolean/NUMBER(1) و Guid/uuid/RAW(16) على التوالي) لدعم عمليات قاعدة البيانات الأصلية.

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

### أحداث إدارة المستخدمين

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

### أحداث الوحدات

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## أحداث الحماية (Guardian)

يتم تسجيل أحداث Guardian عندما يحجب النظام عملية خطيرة (مثل محاولة حذف المستخدم الرئيسي الأخير في وحدة).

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
> يتم تسجيل أحداث Guardian عندما يحجب النظام عملية خطيرة (مثل محاولة حذف المستخدم الرئيسي الأخير في وحدة).

## طرق AuditService

واجهة IAuditService تكشف 3 طرق تسجيل متخصصة، تلتقط مقاييس الطلبات، وطفرات قاعدة البيانات، وسجلات الامتثال/الأمان بشكل غير متزامن لتجنب حظر مسار الطلبات.

<!-- IAuditService Interface -->
<!-- highlight lines: 4, 7, 17 -->
```csharp
public interface IAuditService
{
    // 1. HTTP request and general log writing (asynchronous background persistence)
    Task WriteLogAsync(AuditLog log);

    // 2. Entity mutation change tracking (with change tracker mapping & soft delete capture)
    Task LogEntityChangeAsync(
        string eventType,
        string entityType,
        string? entityId,
        string action,
        string? oldValues,
        string? newValues,
        CancellationToken ct = default);

    // 3. Security, authentication, and compliance logging
    Task LogSecurityEventAsync(
        string eventType,
        string description,
        Guid? userId = null,
        Dictionary<string, object>? metadata = null);
}
```

## البث اللحظي (Real-Time)

يتم بث كل حدث تدقيق لحظياً للمستخدمين المتصلين حسب نطاق الوحدة الخاص بهم عبر SignalR. يتم إرسال الأحداث إلى مجموعة الوحدة والمجموعة العالمية لمشرفي النظام.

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

يوفر AuditExportService عمليات تصدير متعددة التنسيقات. يستخدم تصدير CSV مكتبة CsvHelper مع فرض علامات الاقتباس حول جميع الحقول لمنع حقن CSV (RFC 4180) وبادئة UTF-8 BOM لـ Excel. يولد تصدير Excel دفتر عمل ClosedXML بثلاث أوراق عمل مفصلة: الملخص التنفيذي (إحصائيات/مؤشرات أداء رئيسية)، بيانات التدقيق (مع التصفية التلقائية، تجميد الصفوف العليا، وتنسيق شرطي باللون الأخضر/الأحمر)، وتحليل الأمان. يستخدم تصدير PDF محرك QuestPDF، والذي تم وضع علامة Obsolete عليه لمجموعات البيانات الكبيرة بسبب استهلاك الذاكرة. لحماية الموارد، يتم تحديد حد أقصى لجميع عمليات التصدير يبلغ 10,000 صف ويتم تحميلها في الذاكرة قبل الإرسال.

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
> يتم الاحتفاظ بسجلات التدقيق لكل وحدة لفترة زمنية محددة أو إلى أجل غير مسمى.

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)

