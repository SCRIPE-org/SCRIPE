# واجهة النظام

شاشات العرض المركزية، القوائم الديناميكية، الملفات وصحة البنية.

تُغطي العمليات التأسيسية التي تجعل المنصة متفاعلة ومتوازنة.

## تحليلات لوحة التحكم

مؤشرات حيوية وإحصائيات محدثة بشكل لحظي وفق نطاق الوحدة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | ملخص النشاط والاستهلاك. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | حركة المرور وتسجيل الدخول والخروج. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | أبرز التغيرات المدخلة مؤخراً. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | توزيع الأنشطة للمخطط الدائري. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | رصد هجمات تسجيل الدخول والأمان. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | أكثر عناوين الـ IP المحظورة محاولاتٍ. | dashboard.view | -- |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## تصدير لوحة التحكم

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | استخراج المؤشرات. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | استخراج الأرقام مع الرسومات (لـ PDF). | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | تصدير الهجمات لإدارة الامتثال والمراقبة الأجنبية. | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## إدارة قوائم النظام

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | شجرة القائمة الجانبية. | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | جلب القائمة المصفاة للمسؤول النشط. | Bearer Token | -- |
| `POST` | `/api/v1/menus` | إضافة عنوان ومسار للقائمة. | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | تحديث الأيقونة، النص أو المسار. | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | إزالة عنوان وما يتبعه. | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | إعادة ترتيب القائمة. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | تحديد الأدوار المخولة برؤية العنوان. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | تجاوز المسمى أو الترتيب للوحدة الفردي. | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | جلب التجاوزات الحالية למستأجري. | Bearer Token | -- |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## سلة المحذوفات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | العناصر المحذوفة مع أهلية الاسترجاع. | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | الاسترجاع لبر الأمان للكيان المفقود. | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | الحذف النهائي والصارم من قواعد البيانات. | recyclebin.purge | -- |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## إدارة الملفات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | رفع ملف. | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | تحميل أو بث الملف. | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | حذف ملف من التخزين السحابي/المحلي. | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## إعدادات النظام العامة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | جلب المتغيرات العامة للمنصة من إيميل وتكوين وغيرها. | settings.view | -- |
| `PUT` | `/api/v1/settings` | التحديث اللحظي للمتغيرات العامة. | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | إعادة ضبط المصنع (للإعدادات). | settings.update | -- |

## فحوصات صحة النظام والمسبارات التشخيصية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` | فحص حيوية الخدمة الذي يُرجع الحالة التشغيلية للنظام والطابع الزمني. | None | -- |
| `GET` | `/health/ready` | فحص الجاهزية للاتصال بقواعد البيانات ومزودات المهام الخلفية. | None | -- |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [واجهة إدارة المستخدمين](../../technical-docs/26-api-reference)
- [التدقيق والامتثال](../../technical-docs/22-security)
- [واجهة Webhooks, البريد والإشعارات](../../technical-docs/26-api-reference)

