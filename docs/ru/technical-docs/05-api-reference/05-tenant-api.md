# API управления тенантами (Мультитенантность)

CRUD тенантов, иерархия, настройки ограничений (квот) и брендирование.

Оркестрация мультитенантной архитектуры. Родительские тенанты могут управлять дочерними филиалами.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## CRUD тенанта

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | Вывод списка дочерних тенантов. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | Получение данных тенанта, включая его квоты и статистику. | tenants.view | -- |
| `POST` | `/api/v1/tenants` | Создание нового дочернего тенанта. | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | Обновление слага (slug) и базовой информации. | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | Мягкое удаление тенанта (все дочерние элементы и пользователи деактивируются). | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## Иерархия и статистика

Вывод древовидной структуры тенантов (дерева филиалов).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | Получение полного дерева тенантов (в формате JSON). | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | Список прямых дочерних филиалов конкретного тенанта. | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | Список прямых дочерних филиалов текущего тенанта администратора. | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | Статистика тенанта (счетчики пользователей, потребление хранилища). | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | Список администраторов, принадлежащих тенанту. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | Список доступных ролей тенанта. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | Список доступных разрешений. | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## Настройки тенанта

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | Получение полных настроек (TenantSettings). | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | Обновление политик, квот и языка. | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | Быстрое обновление настроек своего (текущего) тенанта. | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | Загрузка логотипа для white-label интерфейсов. | tenants.update | -- |

> [!NOTE]
> Дочерние тенанты наследуют настройки родителя по умолчанию, если не переопределено иное.

---

## See Also

- [API управления администраторами](../../technical-docs/05-api-reference)
- [API ролей и прав (RBAC)](../../technical-docs/05-api-reference)
- [Защита данных](../../technical-docs/04-security)

