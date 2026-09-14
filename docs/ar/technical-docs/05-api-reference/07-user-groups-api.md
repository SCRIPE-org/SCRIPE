# واجهة مجموعات المستخدمين

التحكم في مجموعات المستخدمين وخصائص الدمج للحسابات.

أداة سريعة وقوية للتحكم بالآلاف من المستخدمين عبر خطوة واحدة.

## إدارة المجموعات (CRUD)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/UserGroups` | سرد الصفحات للمجموعات. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/myTenantGroups` | جلب المجموعات للنموذج المنسدل أو الاختصارات السريعة. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/{id}` | تفاصيل الأعضاء والأدوار للمجموعة. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/byTenantId/{tenantId}` | تصفية المجموعات للـ SuperAdmin. | user_groups.view | -- |
| `POST` | `/api/v1/UserGroups` | إنشاء مجموعة ضمن نطاق وحدة. | user_groups.create | -- |
| `POST` | `/api/v1/UserGroups/createForMyTenant` | إنشاء سريع للمجموعة ضمن الوحدة النشط. | user_groups.create | -- |
| `PUT` | `/api/v1/UserGroups/{id}` | التحديث العام مع الاستبدال الشامل. | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{id}` | حذف المجموعة وتجريد المستخدمين منها آلياً. | user_groups.delete | -- |

#### Group Detail

<!-- GET /api/v1/UserGroups/{id} — Response (200 OK) -->
```json
{
  "id": "ENCRYPTED_USER_GROUP_ID",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "tenantId": "ENCRYPTED_TENANT_ID",
  "isActive": true,
  "members": [
    {
      "adminId": "ENCRYPTED_ADMIN_ID",
      "firstName": "John",
      "lastName": "Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "isActive": true
    }
  ],
  "roles": [
    {
      "roleId": "ENCRYPTED_ROLE_ID",
      "nameEn": "Accountant",
      "nameAr": "محاسب",
      "code": "ACCOUNTANT",
      "permissionCount": 12
    }
  ],
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "ssn", "bankAccount"]
    }
  ]
}
```

#### Create Group

<!-- POST /api/v1/UserGroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_2"],
  "tenantId": "ENCRYPTED_TENANT_ID"
}
```

#### Update Group

<!-- PUT /api/v1/UserGroups/{id} — Request -->
```json
{
  "nameEn": "Updated Finance Team",
  "nameAr": "فريق المالية المحدث",
  "descriptionEn": "Updated description",
  "descriptionAr": "الوصف المحدث",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_3"],
  "isActive": true
}
```

## أعضاء المجموعة

إدارة المستخدمين في المجموعات.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/{groupId}/members` | إضافة المستخدمين. | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{groupId}/members/{adminId}` | إزالة مستخدم فردي من المجموعة. | user_groups.update | -- |

<!-- POST /api/v1/UserGroups/{groupId}/members — Request -->
```json
{
  "adminIds": [
    "ENCRYPTED_ADMIN_ID_1",
    "ENCRYPTED_ADMIN_ID_2"
  ]
}
```

## أدوار وقيود المجموعات

تخصيص الامتيازات الممنوحة لجميع منتسبي المجموعة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/UserGroups/{groupId}/roles` | الاستبدال الشامل للأدوار (Nuke and Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/restrictions` | الاستبدال الشامل للقيود على الحقول (Nuke and Pave). | user_groups.update | -- |

#### Set Roles

<!-- PUT /api/v1/UserGroups/{groupId}/roles — Request -->
```json
{
  "roleIds": [
    "ENCRYPTED_ROLE_ID_1",
    "ENCRYPTED_ROLE_ID_2"
  ]
}
```

#### Set Restrictions

<!-- PUT /api/v1/UserGroups/{groupId}/restrictions — Request -->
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
| `POST` | `/api/v1/UserGroups/bulk/activate` | التفعيل المجمع. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate` | التعطيل المجمع. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete` | الحذف المجمع الناعم (Soft delete). | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate-all` | تنشيط جميع مجموعات المستخدمين المطابقة لمعايير الفلترة المحددة دفعة واحدة (يدعم cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate-all` | إلغاء تنشيط جميع مجموعات المستخدمين المطابقة لمعايير الفلترة المحددة دفعة واحدة (يدعم cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete-all` | حذف جميع مجموعات المستخدمين المطابقة لمعايير الفلترة المحددة دفعة واحدة (حذف لطيف، يدعم cascadeAdmins). | user_groups.delete | -- |

#### Bulk Action (by IDs)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete} — Request -->
```json
{
  "ids": [
    "ENCRYPTED_GROUP_ID_1",
    "ENCRYPTED_GROUP_ID_2"
  ],
  "cascadeAdmins": true
}
```

#### Bulk Action (by Filter)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete}-all — Request -->
```json
{
  "tenantId": "ENCRYPTED_TENANT_ID",
  "search": "Finance",
  "isActive": true,
  "cascadeAdmins": true
}
```

> [!WARNING]
> الحذف المتتالي سيتجاوز مستخدم الوحدة الأولي لحماية هيكل الوحدة من الانهيار.

---

## See Also

- [واجهة الأدوار والصلاحيات](../../technical-docs/05-api-reference)
- [واجهة إدارة المستخدمين](../../technical-docs/05-api-reference)

