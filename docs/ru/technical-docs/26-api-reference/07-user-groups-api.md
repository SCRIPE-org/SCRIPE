# API групп пользователей (User Groups)

Массовое назначение ролей и ограничений (Restrictions) множеству администраторов.

Управление большими командами администраторов (флотом) через единые группы политик.

## CRUD групп

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/UserGroups` | Список групп с пагинацией. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/myTenantGroups` | Облегченный запрос для выпадающих списков (Dropdowns). | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/{id}` | Глубокая загрузка группы (включая роли, ограничения полей и членов группы). | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/byTenantId/{tenantId}` | Фильтрация групп по ID тенанта (только для SuperAdmin). | user_groups.view | -- |
| `POST` | `/api/v1/UserGroups` | Создание новой группы. | user_groups.create | -- |
| `POST` | `/api/v1/UserGroups/createForMyTenant` | Создание группы в текущем тенанте. | user_groups.create | -- |
| `PUT` | `/api/v1/UserGroups/{id}` | Обновление метаданных и синхронизация ролей группы (Nuke & Pave). | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{id}` | Мягкое удаление группы (администраторы автоматически отвязываются). | user_groups.delete | -- |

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

## Участники группы (Members)

Управление связями (Junction table) администраторов с группой.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/{groupId}/members` | Добавление участников (идемпотентная операция). | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{groupId}/members/{adminId}` | Удаление участника из группы. | user_groups.update | -- |

<!-- POST /api/v1/UserGroups/{groupId}/members — Request -->
```json
{
  "adminIds": [
    "ENCRYPTED_ADMIN_ID_1",
    "ENCRYPTED_ADMIN_ID_2"
  ]
}
```

## Роли и ограничения группы

Управление матрицей прав, передаваемых всем членам группы.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/UserGroups/{groupId}/roles` | Полная синхронизация массива ролей группы (Nuke & Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/restrictions` | Синхронизация ограничений полей (JSON) для группы. | user_groups.update | -- |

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

## Массовые и каскадные операции

Операции с несколькими группами одновременно, с возможностью затронуть (каскадно) всех их членов.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/bulk/activate` | Массовая активация групп. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate` | Массовая деактивация групп. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete` | Массовое удаление (soft-delete) групп с каскадным удалением участников. | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate-all` | Массовая активация всех групп пользователей, соответствующих указанным критериям фильтрации (поддерживает cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate-all` | Массовая деактивация всех групп пользователей, соответствующих указанным критериям фильтрации (поддерживает cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete-all` | Массовое мягкое удаление (soft-delete) всех групп пользователей, соответствующих указанным критериям фильтрации (поддерживает cascadeAdmins). | user_groups.delete | -- |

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
> Каскадные операции безопасно пропускают администраторов с флагом Protected (владельцев тенанта).

---

## See Also

- [API ролей и прав (RBAC)](../../technical-docs/26-api-reference)
- [API управления администраторами](../../technical-docs/26-api-reference)

