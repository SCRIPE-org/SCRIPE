# API ролей и прав (RBAC)

Управление профилями должностей (Ролями), распределение прав и переопределение видимости полей.

Система управления доступом на основе ролей (RBAC). Роли ограничены рамками тенанта.

## CRUD операций с ролями

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | Вывод списка ролей тенанта со статистикой. | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | Получение роли вместе со связанными правами и видимостью меню. | roles.view | -- |
| `POST` | `/api/v1/roles` | Создание новой кастомной роли. | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | Обновление описания роли. | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | Удаление роли (невозможно, если к роли привязаны активные администраторы). | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | Быстрое создание копии роли (клонирование). | roles.create | -- |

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

## Назначение прав (Permissions)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | Замена всех прав роли в формате Nuke & Pave (включая ограничения на уровне полей). | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | Получение назначенных прав. | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | Синхронизация ограничений от родительского тенанта. | roles.update | -- |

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

## Роли тенантов

Тенант не может использовать права, которые не предоставлены ему родительской компанией.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | Список ролей текущего тенанта. | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | Доступные для выдачи права (Pool). | Bearer Token | -- |

## Права в коде (Только чтение)

Права (Actions) создаются разработчиками в коде бэкенда (C# Attributes). Их нельзя создать через API.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | Список всех прав, зарегистрированных в системе. | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | Получение всех эффективных прав текущего администратора. | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | Детали конкретного права. | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | Группировка прав по категориям (для UI чекбоксов). | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | Доступные права при создании нового тенанта. | tenants.create | -- |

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
> Права инициализируются в БД автоматически при запуске приложения (Seeding).

---

## See Also

- [API управления администраторами](../../technical-docs/25-api-reference)
- [API управления тенантами (Мультитенантность)](../../technical-docs/25-api-reference)
- [Защита данных](../../technical-docs/22-security)

