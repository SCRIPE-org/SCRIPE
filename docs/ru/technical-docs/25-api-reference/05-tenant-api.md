# API управления тенантами (Мультитенантность)

CRUD тенантов, иерархия, настройки ограничений (квот) и брендирование.

Оркестрация мультитенантной архитектуры. Родительские тенанты могут управлять дочерними филиалами.

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/Tenants | All tenant management endpoints base path |
| Auth Required | Yes — Bearer Token | Requires authentication and relevant permissions |
| Permission Prefix | tenants.* | Standard actions map to tenants.view, tenants.create, tenants.update, tenants.delete |
| Tenant Gating | Enforced | Admins can only see/manage their own tenant and child/descendant tenants |

## CRUD тенанта

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants` | Вывод списка дочерних тенантов. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}` | Получение данных тенанта, включая его квоты и статистику. | tenants.view_details | -- |
| `POST` | `/api/v1/Tenants` | Создание нового дочернего тенанта. | tenants.create | -- |
| `PUT` | `/api/v1/Tenants/{id}` | Обновление слага (slug) и базовой информации. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}` | Мягкое удаление тенанта (все дочерние элементы и пользователи деактивируются). | tenants.delete | -- |

#### Get Tenant (GET)

<!-- GET /api/v1/Tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid-f8e7d6c5",
  "name": "Acme Corporation",
  "code": "ACME",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "description": "Acme Corporation global HQ",
  "address": "123 Main St, New York, NY",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Tenant (POST)

<!-- POST /api/v1/Tenants — Request & Response -->
```json
// Request Body
{
  "name": "Acme East Branch",
  "code": "ACME_EAST",
  "parentTenantId": "parent-tenant-uuid", // Optional
  "description": "Acme East region branch",
  "address": "456 East Ave, Boston, MA",
  "adminEmail": "east-admin@acme.com",
  "adminUsername": "eastadmin",
  "editionId": "edition-uuid-optional",
  "subscriptionType": "Monthly", // "Monthly" or "Annually" (Identity -> Entitlements bridge)
  "currency": "USD",
  "promotionId": null,
  "promoCode": null,
  "skipPayment": true
}

// Response (201 Created)
{
  "tenantId": "new-tenant-uuid",
  "adminId": "new-admin-uuid",
  "adminUsername": "eastadmin",
  "adminEmail": "east-admin@acme.com",
  "accountSetupUrl": "https://scripe.com/setup-account?token=setup-token-uuid",
  "subscriptionId": "subscription-uuid-from-entitlements",
  "editionAssignmentError": null
}
```

## Иерархия и статистика

Вывод древовидной структуры тенантов (дерева филиалов).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/tree` | Получение полного дерева тенантов (в формате JSON). | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myChildren` | Список прямых дочерних филиалов текущего тенанта администратора. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myTenantAndChildren` | Получение текущего арендатора и всех прямых дочерних арендаторов со структурой подчинения. | admins.transfer | -- |
| `GET` | `/api/v1/Tenants/{id}/children` | Список прямых дочерних филиалов конкретного тенанта. | tenants.view_subTenants | -- |
| `GET` | `/api/v1/Tenants/{id}/stats` | Статистика тенанта (счетчики пользователей, потребление хранилища). | tenants.view_details | -- |
| `GET` | `/api/v1/Tenants/{id}/descendant-count` | Получение суммарного количества всех вложенных рабочих областей арендаторов в поддереве. | tenants.view | -- |

#### Tenant Tree (GET /tree)

<!-- GET /api/v1/Tenants/tree — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "code": "HQ",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "code": "EAST",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "code": "EAST_SUB",
            "level": 2,
            "children": []
          }
        ]
      }
    ]
  }
]
```

#### Tenant Statistics (GET /stats)

<!-- GET /api/v1/Tenants/{id}/stats — Response -->
```json
{
  "adminCount": 12,
  "userCount": 342,
  "roleCount": 8,
  "subTenantCount": 3
}
```

## Эндпоинты управления администраторами

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/admins` | Список администраторов, принадлежащих тенанту. | tenants.view_admins | -- |
| `GET` | `/api/v1/Tenants/{id}/roles` | Список доступных ролей тенанта. | tenants.view_roles | -- |

## Эндпоинты ролей и прав (RBAC)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/creation-permissions` | Проверка административных прав на создание дочерних арендаторов и распределение квот. | tenants.create | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions` | Список доступных разрешений. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions/grouped` | Получение всех разрешений, сгруппированных по функциональным модулям для назначения ролей. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/permissions` | Обновление делегированных прав и назначенных политик функционала для арендатора. | tenants.update | -- |

## Настройки тенанта

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/settings` | Получение полных настроек (TenantSettings). | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/settings` | Обновление политик, квот и языка. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/logo` | Загрузка логотипа для white-label интерфейсов. | tenants.update | -- |

#### GET /settings Response

<!-- GET /api/v1/Tenants/{id}/settings — Response -->
```json
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 8,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 90,
  "loginLockoutThreshold": 5,
  "loginLockoutMinutes": 15,
  "require2FA": false,
  "auditRetentionDays": 90,
  "auditEnabled": true,
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "faviconUrl": "/uploads/tenants/favicon.ico",
  "primaryColor": "#1E40AF",
  "secondaryColor": "#1D4ED8",
  "companyName": "Acme Corporation",
  "loginHeadline": "Welcome to Acme Corp",
  "loginSubtitle": "Access the secure admin panel",
  "identityProviderMode": "Single",
  "loginBrandingJson": "{}",
  "dashboardThemeJson": "{}",
  "termsOfServiceUrl": "https://scripe.com/tos",
  "privacyPolicyUrl": "https://scripe.com/privacy"
}
```

#### PUT /settings Request

<!-- PUT /api/v1/Tenants/{id}/settings — Request -->
```json
// Body contains updated fields to override parent defaults or edit values
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 10,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 30,
  "loginLockoutThreshold": 3,
  "loginLockoutMinutes": 30,
  "require2FA": true,
  "companyName": "Acme Corp Extended",
  "primaryColor": "#1E3A8A"
}
```

## Базовая конфигурация

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/domains` | Список всех зарегистрированных пользовательских доменов и токенов верификации арендатора. | tenants.view | -- |
| `POST` | `/api/v1/Tenants/{id}/domains` | Регистрация нового пользовательского домена для white-label маршрутизации с проверкой DNS. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}/domains/{domainId}` | Удаление привязки пользовательского домена из конфигурации маршрутизации арендатора. | tenants.update | -- |
| `PUT` | `/api/v1/Tenants/{id}/domains/{domainId}/primary` | Назначение подтвержденного домена в качестве основного для коммуникаций арендатора. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/domains/{domainId}/verify` | Запуск асинхронной проверки записей DNS TXT/CNAME для подтверждения владения доменом. | tenants.update | -- |

#### GET /domains Response

<!-- GET /api/v1/Tenants/{id}/domains — Response -->
```json
{
  "tenantId": "tenant-uuid-f8e7d6c5",
  "domains": [
    {
      "id": "domain-uuid-1",
      "domainName": "acme.myplatform.com",
      "isPrimary": true,
      "isCustom": false,
      "isVerified": true
    },
    {
      "id": "domain-uuid-2",
      "domainName": "custom.acme.com",
      "isPrimary": false,
      "isCustom": true,
      "isVerified": false,
      "verificationToken": "scripe-verification-token-xyz123...",
      "dnsRecordType": "TXT",
      "dnsRecordValue": "scripe-verification-token-xyz123..."
    }
  ]
}
```

#### POST /domains Request

<!-- POST /api/v1/Tenants/{id}/domains — Request -->
```json
{
  "domain": "custom.acme.com"
}
```

> [!NOTE]
> Дочерние тенанты наследуют настройки родителя по умолчанию, если не переопределено иное.

---

## See Also

- [API управления администраторами](../../technical-docs/25-api-reference)
- [API ролей и прав (RBAC)](../../technical-docs/25-api-reference)
- [Защита данных](../../technical-docs/22-security)

