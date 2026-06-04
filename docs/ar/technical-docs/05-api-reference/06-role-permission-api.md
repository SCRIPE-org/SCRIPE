# واجهة الأدوار والصلاحيات

تعيينات دقيقة للصلاحيات عبر واجهات النظام.

نظام الـ RBAC يتم إدارته من هنا، والأدوار مخصصة لكل مستأجر على حدة.

## العمليات للأدوار

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | سرد الأدوار لمستأجر. | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | التفاصيل والصلاحيات المرتبطة. | roles.view | -- |
| `POST` | `/api/v1/roles` | إنشاء دور جديد بصلاحيات ورؤية محددة للقائمة. | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | تحديث بيانات الدور. | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | حذف دور (يرفض الحذف إذا كان متصلاً بمشرفين). | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | نسخ دور للبدء والتعديل عليه كمشروع مبدئي. | roles.create | -- |

#### Role Detail

<!-- GET /roles/{id} — Response -->
```json
{
  "id": "role-uuid",
  "name": "Branch Manager",
  "description": "Manager for branch offices",
  "isDefault": false,
  "isSystem": false,
  "adminCount": 5,
  "permissions": [
    {
      "id": "perm-uuid",
      "name": "admins.view",
      "category": "Admin Management",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ],
  "menuItems": [
    { "id": "menu-uuid", "title": "Dashboard", "isVisible": true }
  ],
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Role

<!-- POST /roles — Request -->
```json
{
  "name": "Content Editor",
  "description": "Can manage content but not users",
  "permissionIds": ["perm-uuid-1", "perm-uuid-2"],
  "menuItemIds": ["menu-uuid-1", "menu-uuid-2"],
  "restrictedFields": {
    "admins.view": ["phoneNumber", "lastLoginAt"],
    "users.view": ["email", "phoneNumber"]
  }
}
```

## إسناد الصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | إسناد الصلاحيات والقيود الميدانية التابعة لها. | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | عرض الصلاحيات المعينة حاليًا لدور. | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | تزامن نطاقات وحقول الأب للاستخدام الداخلي. | roles.update | -- |

<!-- PUT /roles/{id}/permissions — Assign Permissions -->
```json
// Request: Replace all permissions for this role
{
  "permissionIds": [
    "perm-admins-view",
    "perm-admins-create",
    "perm-users-view",
    "perm-dashboard-view"
  ],
  "restrictedFields": {
    "perm-admins-view": ["email", "phoneNumber", "lastLoginIp"],
    "perm-users-view": ["email"]
  }
}

// Response (200)
{
  "message": "Permissions updated",
  "totalPermissions": 4,
  "restrictedFieldsCount": 2
}
```

## أدوار المستأجرين

المستأجر لا يمكنه تخطي الصلاحيات المعطاة له من الوالد.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | أدوار المستأجر النشط للمسؤول. | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | الصلاحيات המتاحة للتوزيع في هذا المستأجر. | Bearer Token | -- |

## الصلاحيات المقروءة فقط

تتولد الصلاحيات في النظام برمجياً ولا تُضاف من الـ API.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | سرد كل الصلاحيات. | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | عرض صلاحياتي الحالية. | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | الحصول على تفصيل لصلاحية برقمها. | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | التصنيفات للصلاحيات (الفئات). | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | عرض ما يمكن إعطاؤه למستأجر عند التعديل أو الانشاء. | tenants.create | -- |

<!-- GET /permissions/categories — Response -->
```json
[
  {
    "name": "Admin Management",
    "slug": "admins",
    "permissions": [
      { "id": "p1", "name": "admins.view", "description": "View admin list" },
      { "id": "p2", "name": "admins.create", "description": "Create new admins" },
      { "id": "p3", "name": "admins.update", "description": "Update admin details" },
      { "id": "p4", "name": "admins.delete", "description": "Delete admins" }
    ]
  },
  {
    "name": "User Management",
    "slug": "users",
    "permissions": [
      { "id": "p5", "name": "users.view", "description": "View user list" },
      { "id": "p6", "name": "users.create", "description": "Register users" }
    ]
  }
]
```

> [!NOTE]
> يتم زرع الصلاحيات في قاعدة البيانات بمجرد إضافتها كمتطلبات في الـ API.

---

## See Also

- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)
- [واجهة إدارة المستأجرين](../../technical-docs/05-api-reference)
- [حماية البيانات](../../technical-docs/04-security)

