# واجهة إدارة المستخدمين

عمليات الـ CRUD، حظر الحسابات، العمليات المجمعة، وانتحال الشخصية.

إدارة دورة حياة حساب المستخدم بشكل كامل داخل الوحدة.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## نقاط نهاية العمليات الرئيسية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | سرد المستخدمين مع فرز متقدم، صفحات، وبحث. | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | الحصول على بيانات مستخدم واحد. | admins.view | -- |
| `POST` | `/api/v1/admins` | إنشاء مستخدم جديد بالدور والوحدة المحدد. | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | تحديث بيانات المستخدمين. | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | حذف المستخدمين مؤقتًا لتمكين الاسترداد. | admins.delete | -- |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## إجراءات الحسابات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | تفعيل المستخدم. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | تعطيل حساب المستخدم لمنعه من الدخول. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | حظر الدخول الفوري. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | فك الحظر عن الحساب. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | إلغاء قفل الحساب الموصد لكثرة محاولات الاختراق. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | إجبار إعادة التعيين بكلمة مؤقتة ترسل للبريد. | admins.update | -- |

## العمليات المجمعة

تنفيذ العمليات على مجموعة حسابات في خطوة واحدة كالحظر والتفعيل.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | تفعيل مجموعة. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | تعطيل مجموعة. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | حذف مجموعة. | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | حذف الكل باختيارات الحماية عبر الـ filter. | admins.delete | -- |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## انتحال الشخصية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | الدخول نيابة عن المستخدم بهوية متتبعة أمنياً. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | العودة لحسابك الأصلي. | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | نقل ملكية الصلاحيات الكبرى لمستخدم آخر والتنازل عنها. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | حماية حساب مستخدم من الحذف. | SuperAdmin only | -- |

> [!WARNING]
> يتم توثيق كل خطوة باسم المنتحل الحقيقي والأصلي لضمان المساءلة الكاملة.

## متغيرات استعلام الرابط (Query Params)

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [واجهة المصادقة (للمستخدمين)](../../technical-docs/25-api-reference)
- [واجهة الأدوار والصلاحيات](../../technical-docs/25-api-reference)
- [واجهة إدارة الوحدات](../../technical-docs/25-api-reference)

