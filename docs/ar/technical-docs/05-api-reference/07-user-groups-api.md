# واجهة مجموعات المستخدمين

التحكم في المجموعات الإدارية وخصائص الدمج للحسابات.

أداة سريعة وقوية للتحكم بالآلاف من المشرفين عبر خطوة واحدة.

## إدارة المجموعات (CRUD)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | سرد الصفحات للمجموعات. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | جلب المجموعات للنموذج المنسدل أو الاختصارات السريعة. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | تفاصيل الأعضاء والأدوار للمجموعة. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | تصفية المجموعات للـ SuperAdmin. | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | إنشاء مجموعة ضمن نطاق مستأجر. | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | إنشاء سريع للمجموعة ضمن المستأجر النشط. | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | التحديث العام مع الاستبدال الشامل. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | حذف المجموعة وتجريد المشرفين منها آلياً. | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## أعضاء المجموعة

إدارة المشرفين في المجموعات.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | إضافة المشرفين. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | إزالة مشرف فردي من المجموعة. | user_groups.update | -- |

## أدوار وقيود المجموعات

تخصيص الامتيازات الممنوحة لجميع منتسبي المجموعة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | الاستبدال الشامل للأدوار (Nuke and Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | الاستبدال الشامل للقيود على الحقول (Nuke and Pave). | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## العمليات المجمعة والمتتالية

إجراءات ضخمة تتضمن خيارات للحذف أو التعطيل المتتالي لجميع الأعضاء المنتسبين بشكل حصري.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | التفعيل المجمع. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | التعطيل المجمع. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | الحذف المجمع الناعم (Soft delete). | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> الحذف المتتالي سيتجاوز مشرف المستأجر الأولي لحماية هيكل المستأجر من الانهيار.

---

## See Also

- [واجهة الأدوار والصلاحيات](../../technical-docs/05-api-reference)
- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)

