# API групп пользователей (User Groups)

Массовое назначение ролей и ограничений (Restrictions) множеству администраторов.

Управление большими командами администраторов (флотом) через единые группы политик.

## CRUD групп

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | Список групп с пагинацией. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | Облегченный запрос для выпадающих списков (Dropdowns). | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | Глубокая загрузка группы (включая роли, ограничения полей и членов группы). | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | Фильтрация групп по ID тенанта (только для SuperAdmin). | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | Создание новой группы. | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | Создание группы в текущем тенанте. | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | Обновление метаданных и синхронизация ролей группы (Nuke & Pave). | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | Мягкое удаление группы (администраторы автоматически отвязываются). | user_groups.delete | -- |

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

## Участники группы (Members)

Управление связями (Junction table) администраторов с группой.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | Добавление участников (идемпотентная операция). | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | Удаление участника из группы. | user_groups.update | -- |

## Роли и ограничения группы

Управление матрицей прав, передаваемых всем членам группы.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | Полная синхронизация массива ролей группы (Nuke & Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | Синхронизация ограничений полей (JSON) для группы. | user_groups.update | -- |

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

## Массовые и каскадные операции

Операции с несколькими группами одновременно, с возможностью затронуть (каскадно) всех их членов.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | Массовая активация групп. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | Массовая деактивация групп. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | Массовое удаление (soft-delete) групп с каскадным удалением участников. | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> Каскадные операции безопасно пропускают администраторов с флагом Protected (владельцев тенанта).

---

## See Also

- [API ролей и прав (RBAC)](../../technical-docs/05-api-reference)
- [API управления администраторами](../../technical-docs/05-api-reference)

