# API управления администраторами

Полный CRUD-цикл, операции с аккаунтами, массовые (bulk) действия и имперсонация (Impersonation).

Управление жизненным циклом администраторов внутри тенанта.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## CRUD эндпоинты администраторов

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | Вывод списка администраторов с пагинацией, фильтрацией и сортировкой. | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | Получение полной карточки администратора. | admins.view | -- |
| `POST` | `/api/v1/admins` | Создание нового администратора и привязка к роли/тенанту. | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | Обновление данных профиля администратора. | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | Мягкое удаление (soft-delete) администратора. | admins.delete | -- |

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

## Действия над аккаунтами

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | Активация отключенного аккаунта. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | Деактивация аккаунта (запрет на вход). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | Блокировка аккаунта (немедленное закрытие доступа). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | Разблокировка аккаунта. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | Снятие временной 15-минутной блокировки (после брутфорса паролей). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | Принудительный сброс пароля (отправка нового временного пароля на email). | admins.update | -- |

## Массовые операции (Bulk)

Выполнение действий над массивом ID в рамках одной транзакции SQL.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | Массовая активация аккаунтов. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | Массовая деактивация аккаунтов. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | Массовое мягкое удаление. | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | Массовое удаление всех аккаунтов, соответствующих текущему фильтру (с поддержкой исключений ExcludeIds). | admins.delete | -- |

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

## Имперсонация (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | Войти в систему под именем другого администратора (с полным ведением двойного аудита). | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | Вернуться в свою учетную запись SuperAdmin. | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | Передача прав владельца (Owner) другому администратору. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | Включить флаг защиты от удаления (IsProtected). | SuperAdmin only | -- |

> [!WARNING]
> Все действия при имперсонации логируются с двойной идентичностью. Сессия ограничена по времени.

## Параметры запроса (Query Params)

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

- [API аутентификации (Админ)](../../technical-docs/26-api-reference)
- [API ролей и прав (RBAC)](../../technical-docs/26-api-reference)
- [API управления тенантами (Мультитенантность)](../../technical-docs/26-api-reference)

